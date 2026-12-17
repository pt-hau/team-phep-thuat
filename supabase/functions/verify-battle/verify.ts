/**
 * Xác minh kết quả trận đấu online phía máy chủ (Edge Function).
 *
 * Vấn đề cũ: client chỉ gửi "tôi thắng" lên RPC record_arena_result /
 * record_live_result, máy chủ tin luôn — ai cũng có thể mở console gọi RPC
 * để tự cộng danh vọng. Từ nay máy chủ chạy lại trận đấu từ log nước đi
 * (replay.ts) bằng đúng engine của game và chỉ cộng điểm khi:
 *   1. Đội hình trong log khớp với dữ liệu đã lưu của chính người chơi
 *      (team/cường hóa/tiến hóa/thủ lĩnh/tem tự tạo — chống bịa đội mạnh).
 *   2. Mọi nước đi đều hợp lệ (đúng lượt, đủ năng lượng dùng kỹ năng,
 *      đổi tem đúng luật, mục tiêu hợp lệ).
 *   3. Chạy lại từ đầu ra đúng người thắng như client khai báo.
 *   4. Không vượt giới hạn chống spam (async: tối đa 30 trận/giờ,
 *      live: tối đa 5 trận/10 phút; async cùng một đối thủ cách nhau 30 giây).
 * Nước của đội thủ (async) do máy chủ tự tính bằng aiChoose, không tin log.
 */
import { collKey } from './types.ts'
import { battleSeedFromString } from './engine.ts'
import { buildVerifiedUnits, leaderInfoOf, replayBattle } from './replay.ts'
import type { TeamSnapshotInput, VerifiedAction } from './replay.ts'
import type { EquipItem, GameState, TeamSlot } from './types.ts'

export interface VerifyInput {
  kind: 'async' | 'live'
  /** async: id người bị thách đấu. */
  defenderId?: string
  /** live: id trận trong bảng live_matches. */
  matchId?: string
  /** Id người thắng theo lời người gửi. */
  winnerId: string
  /** async: đội Công người gửi đã dùng (máy chủ đối chiếu với save đám mây). */
  attackTeam?: (TeamSlot | null)[]
  /** Log nước đi theo thứ tự (async: chỉ nước của người tấn công). */
  actions: VerifiedAction[]
  /** Hạt giống trận (v99, async): chạy lại rút cùng dãy chí mạng/trượt như
   *  client. Live bỏ qua — máy chủ suy seed từ id trận. Thiếu (client cũ
   *  trước v99) = replay không chí mạng/trượt như luật cũ. */
  seed?: number
  /** live: thắng do đối thủ bỏ cuộc ('opponent') / mình bỏ cuộc ('me'). */
  forfeit?: 'opponent' | 'me'
}

export interface DefenderProfile {
  id: string
  displayName: string
  honour: number
  arenaWins: number
  arenaLosses: number
  defenseTeam: (TeamSlot | null)[]
  enhance: Record<string, number>
  evolved: Record<string, boolean>
  leader: TeamSlot | null
  customStamps: TeamSnapshotInput['customStamps']
  /** Trang bị đội thủ (v41) — CHỈ lấy từ cột profiles.equipment, cùng nguồn
   *  client nhìn thấy khi thách đấu; không lấy từ save_data để 2 bên không lệch. */
  equipment?: TeamSnapshotInput['equipment']
  /** Bậc tiến hóa đội thủ (v97) — lấy từ cột profiles.rarity_up như trang bị. */
  rarityUp?: TeamSnapshotInput['rarityUp']
}

export interface LiveMatchRowInput {
  id: string
  player1Id: string
  player2Id: string
  player1Snapshot: TeamSnapshotInput
  player2Snapshot: TeamSnapshotInput
  status: string
  createdAt: string
}

export interface VerifyDeps {
  callerId: string
  getSave(userId: string): Promise<GameState | null>
  getDefender(defenderId: string): Promise<DefenderProfile | null>
  getMatch(matchId: string): Promise<LiveMatchRowInput | null>
  getCallerHonour(): Promise<number>
  countAsyncBattlesLastHour(attackerId: string): Promise<number>
  countLiveMatchesLast10Min(userId: string): Promise<number>
  recentAsyncVs(defenderId: string, attackerId: string, seconds: number): Promise<boolean>
  writeAsyncResult(defenderId: string, attackerWon: boolean): Promise<number>
  writeLiveResult(matchId: string, winnerId: string): Promise<number>
}

export type VerifyResult = { ok: true; honour: number } | { ok: false; error: string }

const ASYNC_HOURLY_CAP = 30
const LIVE_10MIN_CAP = 5
const SAME_DEFENDER_SECONDS = 30
const FORFEIT_MIN_AGE_SECONDS = 60

function sameTeam(a: (TeamSlot | null)[], b: (TeamSlot | null)[]): boolean {
  if (a.length !== b.length) return false
  return a.every((s, i) => {
    const t = b[i]
    if (!s && !t) return true
    if (!s || !t) return false
    return s.key === t.key && s.grade === t.grade
  })
}

/** Snapshot đội hình có khớp với save đám mây của người đó không? */
function snapshotMatchesSave(snap: TeamSnapshotInput, save: GameState): string | null {
  if (!sameTeam(snap.team, save.team)) return 'Đội hình trong trận không khớp với đội đã lưu trên đám mây.'
  for (const slot of snap.team) {
    if (!slot) continue
    const ck = collKey(slot.key, slot.grade)
    if ((save.collection[ck] ?? 0) <= 0) return `Không sở hữu tem ${slot.key} bậc ${slot.grade}.`
    if ((snap.enhance[ck] ?? 0) !== (save.enhance[ck] ?? 0)) return 'Cấp cường hóa không khớp dữ liệu đã lưu.'
    if (!!snap.evolved[ck] !== !!save.evolved[ck]) return 'Trạng thái tiến hóa không khớp dữ liệu đã lưu.'
    if ((snap.rarityUp?.[slot.key] ?? null) !== ((save.rarityUp ?? {})[slot.key] ?? null)) return 'Bậc tiến hóa không khớp dữ liệu đã lưu.'
  }
  const leaderSame =
    (!snap.leader && !save.leader) ||
    (!!snap.leader && !!save.leader && snap.leader.key === save.leader.key && snap.leader.grade === save.leader.grade)
  if (!leaderSame) return 'Thủ lĩnh không khớp dữ liệu đã lưu.'
  const ownedCustom = new Set(save.customStamps.map((c) => c.key))
  for (const c of snap.customStamps) {
    if (!ownedCustom.has(c.key)) return `Tem tự tạo ${c.key} không có trong dữ liệu đã lưu.`
  }
  // Trang bị (v41): mỗi món trong snapshot phải là món đang gắn thật trong
  // save (đúng id/bậc/cấp/ô) — chống bịa trang bị sử thi +5.
  const saveItems = new Map((save.equipment ?? []).map((i) => [i.id, i]))
  for (const [key, pair] of Object.entries(snap.equipment ?? {})) {
    for (const slot of ['weapon', 'armor'] as const) {
      const item: EquipItem | undefined = pair?.[slot]
      if (!item) continue
      if (item.slot !== slot) return 'Trang bị sai ô (vũ khí/giáp).'
      if ((save.equipped ?? {})[key]?.[slot] !== item.id) return 'Trang bị không khớp dữ liệu đã lưu.'
      const real = saveItems.get(item.id)
      if (!real || real.rarity !== item.rarity || real.level !== item.level) {
        return 'Trang bị không khớp dữ liệu đã lưu.'
      }
    }
  }
  return null
}

function toSnapshot(state: GameState): TeamSnapshotInput {
  // Trang bị đang gắn cho tem trong đội + thủ lĩnh (v41), lấy từ save thật.
  const equipment: NonNullable<TeamSnapshotInput['equipment']> = {}
  const keys = new Set([...state.team.filter(Boolean).map((s) => s!.key), ...(state.leader ? [state.leader.key] : [])])
  for (const key of keys) {
    const pair = (state.equipped ?? {})[key]
    if (!pair) continue
    const out: { weapon?: EquipItem; armor?: EquipItem } = {}
    for (const slot of ['weapon', 'armor'] as const) {
      const item = (state.equipment ?? []).find((i) => i.id === pair[slot] && i.slot === slot)
      if (item) out[slot] = item
    }
    if (out.weapon || out.armor) equipment[key] = out
  }
  return {
    team: state.team,
    enhance: state.enhance,
    evolved: state.evolved,
    leader: state.leader,
    customStamps: state.customStamps,
    equipment,
    rarityUp: state.rarityUp ?? {},
  }
}

function defenderToSnapshot(d: DefenderProfile): TeamSnapshotInput {
  return {
    team: d.defenseTeam,
    enhance: d.enhance,
    evolved: d.evolved,
    leader: d.leader,
    customStamps: d.customStamps,
    equipment: d.equipment,
    rarityUp: d.rarityUp,
  }
}

export async function verifyBattle(input: VerifyInput, deps: VerifyDeps): Promise<VerifyResult> {
  if (!input || !Array.isArray(input.actions)) return { ok: false, error: 'Thiếu log nước đi.' }
  if (input.actions.length > 500) return { ok: false, error: 'Log nước đi quá dài.' }

  // ---------------- PvP bất đồng bộ ----------------
  if (input.kind === 'async') {
    if (!input.defenderId) return { ok: false, error: 'Thiếu defenderId.' }
    if (input.defenderId === deps.callerId) return { ok: false, error: 'Không được tự đánh chính mình.' }
    if (!input.attackTeam) return { ok: false, error: 'Thiếu đội Công đã dùng.' }
    if (await deps.recentAsyncVs(input.defenderId, deps.callerId, SAME_DEFENDER_SECONDS)) {
      return { ok: false, error: 'Đánh cùng một đối thủ phải cách nhau 30 giây.' }
    }
    if ((await deps.countAsyncBattlesLastHour(deps.callerId)) >= ASYNC_HOURLY_CAP) {
      return { ok: false, error: 'Bạn đã đánh quá 30 trận online trong 1 giờ qua.' }
    }
    const save = await deps.getSave(deps.callerId)
    if (!save) return { ok: false, error: 'Chưa có dữ liệu đã lưu trên đám mây — hãy chơi vài giây để đồng bộ rồi thử lại.' }
    if (!sameTeam(input.attackTeam, save.team)) {
      return { ok: false, error: 'Đội Công chưa đồng bộ lên đám mây — hãy chờ vài giây rồi đánh lại.' }
    }
    const defender = await deps.getDefender(input.defenderId)
    if (!defender) return { ok: false, error: 'Không tìm thấy đối thủ.' }
    if (defender.defenseTeam.filter(Boolean).length < 5) {
      return { ok: false, error: 'Đối thủ chưa xếp đủ đội thủ.' }
    }
    const mySnap = toSnapshot(save)
    const defSnap = defenderToSnapshot(defender)
    const attackerUnits = buildVerifiedUnits(mySnap, 'player', 'a', save.defenseTeam.filter(Boolean).length >= 5)
    const defenderUnits = buildVerifiedUnits(defSnap, 'enemy', 'd')
    const replay = replayBattle(attackerUnits, defenderUnits, input.actions, {
      aiSide: 'enemy',
      leaderSkill: { player: leaderInfoOf(mySnap), enemy: leaderInfoOf(defSnap) },
      seed: Number.isFinite(input.seed) ? input.seed : undefined,
    })
    if (replay.error) return { ok: false, error: replay.error }
    const attackerWon = replay.winner === 'player'
    const claimedWon = input.winnerId === deps.callerId
    if (attackerWon !== claimedWon) {
      return { ok: false, error: 'Kết quả chạy lại không khớp với kết quả đã báo.' }
    }
    const honour = await deps.writeAsyncResult(input.defenderId, attackerWon)
    return { ok: true, honour }
  }

  // ---------------- Đấu trực tiếp ----------------
  if (input.kind === 'live') {
    if (!input.matchId) return { ok: false, error: 'Thiếu matchId.' }
    const match = await deps.getMatch(input.matchId)
    if (!match) return { ok: false, error: 'Không tìm thấy trận đấu.' }
    if (match.player1Id !== deps.callerId && match.player2Id !== deps.callerId) {
      return { ok: false, error: 'Bạn không phải người chơi của trận này.' }
    }
    if (match.status === 'finished') {
      // Ghi trùng: trả danh vọng hiện tại, không cộng lần nữa.
      return { ok: true, honour: await deps.getCallerHonour() }
    }
    if (input.winnerId !== match.player1Id && input.winnerId !== match.player2Id) {
      return { ok: false, error: 'Người thắng không phải người chơi của trận này.' }
    }
    const myTag = match.player1Id === deps.callerId ? 'p1' : 'p2'
    const mySnap = myTag === 'p1' ? match.player1Snapshot : match.player2Snapshot
    const oppSnap = myTag === 'p1' ? match.player2Snapshot : match.player1Snapshot
    const oppId = myTag === 'p1' ? match.player2Id : match.player1Id
    const mySave = await deps.getSave(deps.callerId)
    if (!mySave) return { ok: false, error: 'Chưa có dữ liệu đã lưu trên đám mây.' }
    const mismatch = snapshotMatchesSave(mySnap, mySave)
    if (mismatch) return { ok: false, error: mismatch }
    // Đối chiếu cả đội hình của đối thủ (nếu họ đã từng đồng bộ save).
    const oppSave = await deps.getSave(oppId)
    if (oppSave) {
      const oppMismatch = snapshotMatchesSave(oppSnap, oppSave)
      if (oppMismatch) return { ok: false, error: `Đội hình đối thủ không khớp dữ liệu đã lưu: ${oppMismatch}` }
    }
    const p1Units = buildVerifiedUnits(match.player1Snapshot, 'player', 'p1')
    const p2Units = buildVerifiedUnits(match.player2Snapshot, 'enemy', 'p2')
    const ageSeconds = (Date.now() - new Date(match.createdAt).getTime()) / 1000

    if (input.forfeit) {
      // Thắng/thua do bỏ cuộc: không có nước kết liễu để chạy lại, nên chỉ
      // kiểm tra log là tiền tố hợp lệ của một trận thật (chưa có người thắng)
      // và trận đã diễn ra đủ lâu. Rủi ro còn lại: người chơi có thể bịa
      // "đối thủ bỏ cuộc" — giảm thiểu bằng điều kiện 60 giây + log hợp lệ.
      if (input.forfeit === 'opponent' && ageSeconds < FORFEIT_MIN_AGE_SECONDS) {
        return { ok: false, error: 'Trận chưa đủ 60 giây để tính thắng bỏ cuộc.' }
      }
      const replay = replayBattle(p1Units, p2Units, input.actions, {
        aiSide: null,
        leaderSkill: { player: leaderInfoOf(match.player1Snapshot), enemy: leaderInfoOf(match.player2Snapshot) },
        seed: battleSeedFromString(match.id),
      })
      if (replay.winner) return { ok: false, error: 'Trận đã có người thắng trước khi bỏ cuộc.' }
      if (replay.error && !replay.error.startsWith('Thiếu nước đi')) {
        return { ok: false, error: replay.error }
      }
      const honour = await deps.writeLiveResult(match.id, input.winnerId)
      return { ok: true, honour }
    }

    if ((await deps.countLiveMatchesLast10Min(deps.callerId)) >= LIVE_10MIN_CAP) {
      return { ok: false, error: 'Bạn đã đánh quá 5 trận trực tiếp trong 10 phút qua.' }
    }
    const replay = replayBattle(p1Units, p2Units, input.actions, {
      aiSide: null,
      leaderSkill: { player: leaderInfoOf(match.player1Snapshot), enemy: leaderInfoOf(match.player2Snapshot) },
      seed: battleSeedFromString(match.id),
    })
    if (replay.error) return { ok: false, error: replay.error }
    const p1Won = replay.winner === 'player'
    const claimedP1Won = input.winnerId === match.player1Id
    if (p1Won !== claimedP1Won) {
      return { ok: false, error: 'Kết quả chạy lại không khớp với kết quả đã báo.' }
    }
    const honour = await deps.writeLiveResult(match.id, input.winnerId)
    return { ok: true, honour }
  }

  return { ok: false, error: 'Loại trận không hợp lệ.' }
}
