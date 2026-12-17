import type { RealtimeChannel } from '@supabase/supabase-js'
import type { BattleUnit, EquipItem, GameState, Rarity, StampDef, TeamSlot } from '../game/types'
import { activeUnit, collKey } from '../game/types'
import { equipBonusFromPair, stampMapWithRarity } from '../data/stamps'
import { makeUnit } from '../game/engine'
import { supabase } from './supabase'

// ---------------------------------------------------------------------------
// Đấu trực tiếp (realtime): phòng chờ + ghép trận qua Postgres,
// nước đi qua Supabase Realtime Broadcast, trạng thái online qua Presence.
// Trận đấu không có ngẫu nhiên (xem engine.ts) nên 2 máy áp cùng nước đi
// theo cùng thứ tự sẽ ra cùng một trạng thái — không cần máy chủ tính lại.
// ---------------------------------------------------------------------------

export const TURN_SECONDS = 30
export const DISCONNECT_GRACE_SECONDS = 15
export const LIVE_WIN_HONOUR = 10
export const LIVE_LOSE_HONOUR = 2

/** Ảnh chụp đội hình của một người chơi, lưu trong hàng chờ / trận đấu. */
export interface TeamSnapshot {
  team: (TeamSlot | null)[]
  enhance: Record<string, number>
  evolved: Record<string, boolean>
  leader: TeamSlot | null
  customStamps: StampDef[]
  displayName: string
  /** Trang bị đang gắn theo key tem (v41): chụp món thật để 2 máy dựng unit
   *  giống hệt nhau; máy chủ đối chiếu với save khi xác minh. */
  equipment?: Record<string, { weapon?: EquipItem; armor?: EquipItem }>
  /** Bậc độ hiếm đã tiến hóa (v97) theo key tem. Snapshot cũ thiếu = {}. */
  rarityUp?: Record<string, Rarity>
}

export type LiveTag = 'p1' | 'p2'

export interface LiveMatchRow {
  id: string
  player1_id: string
  player2_id: string
  player1_snapshot: TeamSnapshot
  player2_snapshot: TeamSnapshot
  status: 'playing' | 'finished'
  winner_id: string | null
  created_at: string
}

export function buildTeamSnapshot(state: GameState, displayName: string): TeamSnapshot {
  // Chụp trang bị đang gắn cho các tem trong đội + thủ lĩnh (v41).
  const equipment: NonNullable<TeamSnapshot['equipment']> = {}
  const keys = new Set([...state.team.filter(Boolean).map((s) => s!.key), ...(state.leader ? [state.leader.key] : [])])
  for (const key of keys) {
    const pair = state.equipped[key]
    if (!pair) continue
    const out: { weapon?: EquipItem; armor?: EquipItem } = {}
    for (const slot of ['weapon', 'armor'] as const) {
      const item = state.equipment.find((i) => i.id === pair[slot] && i.slot === slot)
      if (item) out[slot] = { ...item }
    }
    if (out.weapon || out.armor) equipment[key] = out
  }
  return {
    team: state.team.map((s) => (s ? { ...s } : null)),
    enhance: { ...state.enhance },
    evolved: { ...state.evolved },
    leader: state.leader ? { ...state.leader } : null,
    customStamps: state.customStamps.map((d) => ({ ...d })),
    displayName,
    equipment,
    rarityUp: { ...state.rarityUp },
  }
}

/** Gọi find_live_match: ghép trận nếu có người chờ, không thì vào hàng chờ. */
export async function findLiveMatch(snapshot: TeamSnapshot): Promise<LiveMatchRow | null> {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('find_live_match', { p_snapshot: snapshot })
  if (error) throw error
  if (!data) return null
  const row = data as unknown as LiveMatchRow
  // row_to_json trả về snapshot dạng object; nếu là chuỗi thì parse lại.
  const parseSnap = (v: unknown): TeamSnapshot =>
    typeof v === 'string' ? (JSON.parse(v) as TeamSnapshot) : (v as TeamSnapshot)
  return { ...row, player1_snapshot: parseSnap(row.player1_snapshot), player2_snapshot: parseSnap(row.player2_snapshot) }
}

export async function leaveLiveQueue(): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.rpc('leave_live_queue')
  if (error) throw error
}

/** Ghi kết quả trận trực tiếp (chỉ lần đầu có hiệu lực). Trả về danh vọng mới của mình. */
export async function recordLiveResult(matchId: string, winnerId: string): Promise<number | null> {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('record_live_result', { p_match_id: matchId, p_winner_id: winnerId })
  if (error) throw error
  return (data as number | null) ?? null
}

// ---------------------------------------------------------------------------
// Kênh trận đấu (Broadcast + Presence)
// ---------------------------------------------------------------------------

/** Một nước đi trong trận trực tiếp. seq chống áp trùng khi mạng gửi lặp. */
export type LiveActionMsg =
  | { kind: 'act'; seq: number; sender: LiveTag; actorUid: string; targetUid: string | null; useSkill: boolean; skillIndex?: 1 | 2 }
  | { kind: 'swap'; seq: number; sender: LiveTag; targetUid: string }
  /** Kỹ năng thủ lĩnh (v41): 1 lần/trận, không tốn lượt. */
  | { kind: 'leader'; seq: number; sender: LiveTag }

export function liveChannelName(matchId: string): string {
  return `live-match-${matchId}`
}

/**
 * Mở kênh trận đấu: nhận nước đi của đối thủ qua Broadcast, theo dõi
 * đối thủ còn online không qua Presence. Trả về kênh để gửi + đóng.
 */
export function openLiveChannel(
  matchId: string,
  userId: string,
  displayName: string,
  onAction: (msg: LiveActionMsg) => void,
  onOpponentPresence: (online: boolean) => void,
): RealtimeChannel | null {
  if (!supabase) return null
  const channel = supabase.channel(liveChannelName(matchId), {
    config: { broadcast: { self: false }, presence: { key: userId } },
  })
  channel.on('broadcast', { event: 'action' }, ({ payload }) => {
    onAction(payload as LiveActionMsg)
  })
  channel.on('presence', { event: 'sync' }, () => {
    const state = channel.presenceState()
    const others = Object.entries(state).filter(([key]) => key !== userId)
    onOpponentPresence(others.length > 0)
  })
  channel.on('presence', { event: 'join' }, ({ key }) => {
    if (key !== userId) onOpponentPresence(true)
  })
  channel.on('presence', { event: 'leave' }, ({ key }) => {
    if (key !== userId) onOpponentPresence(false)
  })
  channel.subscribe(async (status) => {
    if (status === 'SUBSCRIBED') {
      await channel.track({ user_id: userId, name: displayName, online_at: new Date().toISOString() })
    }
  })
  return channel
}

export async function sendLiveAction(channel: RealtimeChannel, msg: LiveActionMsg): Promise<void> {
  await channel.send({ type: 'broadcast', event: 'action', payload: msg })
}


/**
 * Dựng bộ unit trận trực tiếp: 2 máy cùng dựng từ cùng 2 snapshot nên unit
 * giống hệt nhau (uid xác định theo phe p1/p2 + vị trí, không dùng Date.now()).
 * Phe của mình là 'player', phe đối thủ là 'enemy' (theo góc nhìn máy này).
 */
export function buildLiveUnits(match: LiveMatchRow, myTag: LiveTag): BattleUnit[] {
  const p1 = match.player1_snapshot
  const p2 = match.player2_snapshot
  const customsAll = [...p1.customStamps, ...p2.customStamps]
  const mk = (snap: TeamSnapshot, tag: LiveTag, side: 'player' | 'enemy') => {
    // v97: bậc tiến hóa của từng người chơi riêng (cùng tem, 2 người có thể
    // ở 2 bậc khác nhau) nên dựng bảng tra cứu riêng cho mỗi snapshot.
    const defs = stampMapWithRarity(customsAll, snap.rarityUp)
    // v52: snapshot cũ có thể chứa tem đã gỡ khỏi roster — bỏ qua ô đó.
    return snap.team.filter((slot): slot is NonNullable<typeof slot> => !!slot && !!defs[slot.key]).map((slot, i) => {
      const ck = collKey(slot.key, slot.grade)
      return makeUnit(side, slot, i, {
        uid: `${tag}-${i}`,
        enhanceLevel: snap.enhance[ck] ?? 0,
        evolved: !!snap.evolved[ck],
        leaderElement: snap.leader ? defs[snap.leader.key]?.element : undefined,
        isLeader: !!snap.leader && snap.leader.key === slot.key && snap.leader.grade === slot.grade,
        equip: equipBonusFromPair(snap.equipment?.[slot.key]),
      }, defs)
    })
  }
  const mySnap = myTag === 'p1' ? p1 : p2
  const oppSnap = myTag === 'p1' ? p2 : p1
  const oppTag: LiveTag = myTag === 'p1' ? 'p2' : 'p1'
  const raw = [...mk(mySnap, myTag, 'player'), ...mk(oppSnap, oppTag, 'enemy')]
  const firstUids = new Set([activeUnit(raw, 'player')?.uid, activeUnit(raw, 'enemy')?.uid].filter(Boolean))
  return raw.map((u) => (firstUids.has(u.uid) ? u : { ...u, acted: true }))
}
