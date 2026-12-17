/**
 * Chạy lại một trận đấu từ đầu bằng đúng engine của game (engine.ts copy),
 * để kiểm chứng nước đi của người chơi. Không dùng Math.random nên 2 bên
 * chạy cùng một log sẽ ra cùng một kết quả — đó là cơ sở chống gian lận.
 *
 * Luồng lượt đi mô phỏng y hệt App.tsx:
 * - Chỉ 2 tem đang ra trận được đánh (mỗi bên 1 tem còn sống đầu tiên),
 *   xếp theo tốc độ giảm dần; tem chưa đánh (acted=false) đánh trước.
 * - Đầu lượt của mỗi tem: startTurn (đốt gây 5% HP tối đa, choáng thì mất lượt).
 * - Hết lượt cả 2 bên: vòng mới — 2 tem đang đánh được acted=false
 *   (năng lượng không cộng theo vòng, chỉ tích khi đánh thường/hạ địch).
 * - Đổi tem tốn 1 lượt (tem vào sân bị acted=true ngay).
 * - Kỹ năng thủ lĩnh (v41): 1 lần/trận mỗi bên, không tốn lượt, dùng đầu
 *   lượt của bên mình; log ghi { kind: 'leader', side }. Bên AI (async)
 *   máy chủ tự tính theo cùng luật aiShouldUseLeaderSkill như client.
 * - Trang bị (v41): snapshot mang món đang gắn theo key tem, dựng unit
 *   cộng bonus y hệt client.
 */
import { aiChoose, aiShouldUseLeaderSkill, applyAction, applyLeaderSkill, applySwapUnits, battleWinner, leaderSkillInfo, makeUnit, rollForAction, startTurn } from './engine.ts'
import type { LeaderSkillInfo } from './engine.ts'
import { activeUnit, collKey } from './types.ts'
import { equipBonusFromPair, stampMapWithRarity } from './stamps.ts'
import type { BattleUnit, EquipItem, Rarity, StampDef, TeamSlot } from './types.ts'

/** Một nước đi trong log trận đấu (client gửi lên để xác minh). */
export type VerifiedAction =
  | { kind: 'act'; actorUid: string; targetUid: string | null; useSkill: boolean; skillIndex?: 1 | 2 }
  | { kind: 'swap'; targetUid: string }
  | { kind: 'leader'; side: 'player' | 'enemy' }

/** Ảnh đội hình (snapshot) — cùng dạng với TeamSnapshot bên client. */
export interface TeamSnapshotInput {
  team: (TeamSlot | null)[]
  enhance: Record<string, number>
  evolved: Record<string, boolean>
  leader: TeamSlot | null
  customStamps: StampDef[]
  equipment?: Record<string, { weapon?: EquipItem; armor?: EquipItem }>
  /** Bậc độ hiếm đã tiến hóa (v97) theo key tem. Snapshot cũ thiếu = {}. */
  rarityUp?: Record<string, Rarity>
}

/**
 * Dựng đội hình từ snapshot, uid cố định theo vị trí (a-0…/d-0…/p1-0…/p2-0…)
 * để log nước đi của client khớp với unit phía máy chủ dựng lại.
 */
export function buildVerifiedUnits(
  snap: TeamSnapshotInput,
  side: 'player' | 'enemy',
  tag: string,
  defenseFullHpBuff = false,
): BattleUnit[] {
  const defs = stampMapWithRarity(snap.customStamps, snap.rarityUp)
  const leaderElement = snap.leader ? defs[snap.leader.key]?.element ?? null : null
  const team = snap.team.filter((s): s is NonNullable<typeof s> => !!s)
  const raw = team.map((slot, i) =>
    makeUnit(side, slot, i, {
      uid: `${tag}-${i}`,
      enhanceLevel: snap.enhance[collKey(slot.key, slot.grade)] ?? 0,
      evolved: !!snap.evolved[collKey(slot.key, slot.grade)],
      leaderElement,
      isLeader: !!snap.leader && snap.leader.key === slot.key && snap.leader.grade === slot.grade,
      equip: equipBonusFromPair(snap.equipment?.[slot.key]),
    }, defs),
  )
  const buffed = defenseFullHpBuff
    ? raw.map((u) => ({ ...u, maxHp: Math.round(u.maxHp * 1.1), hp: Math.round(u.hp * 1.1) }))
    : raw
  const firstUids = new Set(
    [activeUnit(buffed, 'player')?.uid, activeUnit(buffed, 'enemy')?.uid].filter(Boolean),
  )
  return buffed.map((u) => (firstUids.has(u.uid) ? u : { ...u, acted: true }))
}

/** Thông tin kỹ năng thủ lĩnh của 1 snapshot (v41) — cùng cách client tính. */
export function leaderInfoOf(snap: TeamSnapshotInput): LeaderSkillInfo | null {
  return leaderSkillInfo(
    snap.team, snap.leader, snap.enhance, snap.evolved,
    (k) => equipBonusFromPair(snap.equipment?.[k]),
    stampMapWithRarity(snap.customStamps, snap.rarityUp),
  )
}

/**
 * Chạy lại trận đấu từ log.
 * - aiSide: bên nào do máy đánh (async: 'enemy' — máy chủ tự tính nước của
 *   đội thủ bằng aiChoose + luật kỹ năng thủ lĩnh, bỏ qua nước địch trong
 *   log vì client có thể bịa; live: null — cả 2 bên đều là người, nước nào
 *   cũng phải có trong log).
 * - leaderSkill: thông tin kỹ năng thủ lĩnh 2 bên (từ snapshot/save).
 */
export function replayBattle(
  playerUnits: BattleUnit[],
  enemyUnits: BattleUnit[],
  actions: VerifiedAction[],
  opts: {
    aiSide: 'enemy' | null
    leaderSkill?: Record<'player' | 'enemy', LeaderSkillInfo | null>
    /** Hạt giống trận (v99): mỗi nước đánh (cả AI lẫn người) rút
     *  rollForAction(seed, thứ tự) — cùng dãy với client. Thiếu = luật cũ
     *  không chí mạng/trượt (log trước v99). */
    seed?: number
  },
): { winner: 'player' | 'enemy' | null; error?: string } {
  let units = [...playerUnits, ...enemyUnits]
  const queue = [...actions]
  let rollCount = 0
  const nextRoll = () => (opts.seed === undefined ? undefined : rollForAction(opts.seed, rollCount++))
  const leaderUsed: Record<'player' | 'enemy', boolean> = { player: false, enemy: false }
  // Tem đã chạy startTurn trong lượt hiện tại: nước thủ lĩnh không tốn lượt
  // nên sau khi dùng, cùng tem đó đánh tiếp — không được đốt/choáng 2 lần.
  let startedUid: string | null = null
  let steps = 0
  while (steps++ < 500) {
    const w = battleWinner(units)
    if (w) {
      if (queue.length > 0) return { winner: w, error: 'Log còn nước đi sau khi trận đã kết thúc.' }
      return { winner: w }
    }
    const actives = [activeUnit(units, 'player'), activeUnit(units, 'enemy')].filter(Boolean) as BattleUnit[]
    const sorted = [...actives].sort((a, b) => b.spd - a.spd)
    const actor = sorted.find((u) => !u.acted)
    if (!actor) {
      // Vòng mới — y hệt App: 2 tem đang đánh được đánh tiếp (năng lượng
      // không cộng theo vòng, chỉ tích khi đánh thường/hạ địch).
      const activeIds = new Set(actives.map((u) => u.uid))
      units = units.map((u) =>
        activeIds.has(u.uid)
          ? { ...u, acted: false }
          : { ...u, acted: true },
      )
      startedUid = null
      continue
    }
    // Đầu lượt: đốt / choáng (mỗi tem 1 lần cho 1 lượt).
    if (startedUid !== actor.uid) {
      const st = startTurn(units, actor.uid)
      units = st.units
      startedUid = actor.uid
      if (st.stunned) { startedUid = null; continue }
      const afterStart = units.find((u) => u.uid === actor.uid)!
      if (afterStart.hp <= 0) { startedUid = null; continue } // Chết vì đốt: tem tiếp theo lên thay.
    }
    const now = units.find((u) => u.uid === actor.uid)!
    // Bên do máy đánh: máy chủ tự tính, không tin log của client.
    if (opts.aiSide && actor.side === opts.aiSide) {
      const info = opts.leaderSkill?.[actor.side]
      if (info && !leaderUsed[actor.side] && aiShouldUseLeaderSkill(units, actor.side, info.element)) {
        units = applyLeaderSkill(units, actor.side, info).units
        leaderUsed[actor.side] = true
        continue // không tốn lượt: vòng lặp sau vẫn lượt tem này (startedUid giữ nguyên)
      }
      const choice = aiChoose(units, actor.uid)
      units = applyAction(units, actor.uid, choice.targetUid, choice.useSkill, choice.skillIndex, nextRoll()).units
      startedUid = null
      continue
    }
    const next = queue.shift()
    if (!next) return { winner: null, error: 'Thiếu nước đi trong log — trận chưa đánh xong.' }
    if (next.kind === 'leader') {
      // Kỹ năng thủ lĩnh: đúng bên đang tới lượt, chưa dùng, có thủ lĩnh.
      if (next.side !== actor.side) {
        return { winner: null, error: 'Kỹ năng thủ lĩnh dùng sai lượt.' }
      }
      const info = opts.leaderSkill?.[next.side]
      if (!info) return { winner: null, error: 'Đội không có kỹ năng thủ lĩnh.' }
      if (leaderUsed[next.side]) return { winner: null, error: 'Kỹ năng thủ lĩnh dùng quá 1 lần/trận.' }
      units = applyLeaderSkill(units, next.side, info).units
      leaderUsed[next.side] = true
      continue // không tốn lượt
    }
    if (next.kind === 'swap') {
      const target = units.find((u) => u.uid === next.targetUid)
      if (!target || target.side !== actor.side || target.hp <= 0) {
        return { winner: null, error: 'Đổi tem không hợp lệ.' }
      }
      const after = applySwapUnits(units, actor.side, next.targetUid)
      if (after === units) return { winner: null, error: 'Đổi tem không hợp lệ.' }
      units = after
      startedUid = null
      continue
    }
    if (next.actorUid !== actor.uid) {
      return { winner: null, error: `Nước đi sai lượt: tới lượt ${actor.uid}, log ghi ${next.actorUid}.` }
    }
    const skillCost = next.skillIndex === 2 && now.skill2 ? now.skill2.energyCost : now.skillEnergyCost
    if (next.useSkill && now.energy < skillCost) {
      return { winner: null, error: 'Dùng kỹ năng khi chưa đủ năng lượng (chưa đầy thanh).' }
    }
    if (next.targetUid) {
      const target = units.find((u) => u.uid === next.targetUid)
      if (!target) return { winner: null, error: 'Mục tiêu không tồn tại.' }
      const selfSkill = now.skillEffect === 'heal' || now.skillEffect === 'shield'
      if (!selfSkill && (target.side === actor.side || target.hp <= 0)) {
        return { winner: null, error: 'Mục tiêu không hợp lệ.' }
      }
    }
    units = applyAction(units, actor.uid, next.targetUid, next.useSkill, next.skillIndex ?? 1, nextRoll()).units
    startedUid = null
  }
  return { winner: null, error: 'Trận đấu quá dài (vượt 500 lượt).' }
}
