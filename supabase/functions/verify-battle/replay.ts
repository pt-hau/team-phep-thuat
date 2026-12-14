/**
 * Chạy lại một trận đấu từ đầu bằng đúng engine của game (engine.ts copy),
 * để kiểm chứng nước đi của người chơi. Không dùng Math.random nên 2 bên
 * chạy cùng một log sẽ ra cùng một kết quả — đó là cơ sở chống gian lận.
 *
 * Luồng lượt đi mô phỏng y hệt App.tsx:
 * - Chỉ 2 tem đang ra trận được đánh (mỗi bên 1 tem còn sống đầu tiên),
 *   xếp theo tốc độ giảm dần; tem chưa đánh (acted=false) đánh trước.
 * - Đầu lượt của mỗi tem: startTurn (đốt gây 8% HP tối đa, choáng thì mất lượt).
 * - Hết lượt cả 2 bên: vòng mới — 2 tem đang đánh được acted=false
 *   (năng lượng không cộng theo vòng, chỉ tích khi đánh thường/hạ địch).
 * - Đổi tem tốn 1 lượt (tem vào sân bị acted=true ngay).
 */
import { aiChoose, applyAction, applySwapUnits, battleWinner, makeUnit, startTurn } from './engine.ts'
import { activeUnit, collKey } from './types.ts'
import { stampMapWith } from './stamps.ts'
import type { BattleUnit, StampDef, TeamSlot } from './types.ts'

/** Một nước đi trong log trận đấu (client gửi lên để xác minh). */
export type VerifiedAction =
  | { kind: 'act'; actorUid: string; targetUid: string | null; useSkill: boolean }
  | { kind: 'swap'; targetUid: string }

/** Ảnh đội hình (snapshot) — cùng dạng với TeamSnapshot bên client. */
export interface TeamSnapshotInput {
  team: (TeamSlot | null)[]
  enhance: Record<string, number>
  evolved: Record<string, boolean>
  leader: TeamSlot | null
  customStamps: StampDef[]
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
  const defs = stampMapWith(snap.customStamps)
  const leaderElement = snap.leader ? defs[snap.leader.key]?.element ?? null : null
  const team = snap.team.filter((s): s is NonNullable<typeof s> => !!s)
  const raw = team.map((slot, i) =>
    makeUnit(side, slot, i, {
      uid: `${tag}-${i}`,
      enhanceLevel: snap.enhance[collKey(slot.key, slot.grade)] ?? 0,
      evolved: !!snap.evolved[collKey(slot.key, slot.grade)],
      leaderElement,
      isLeader: !!snap.leader && snap.leader.key === slot.key && snap.leader.grade === slot.grade,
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

/**
 * Chạy lại trận đấu từ log.
 * - aiSide: bên nào do máy đánh (async: 'enemy' — máy chủ tự tính nước của
 *   đội thủ bằng aiChoose, bỏ qua nước địch trong log vì client có thể bịa;
 *   live: null — cả 2 bên đều là người, nước nào cũng phải có trong log).
 */
export function replayBattle(
  playerUnits: BattleUnit[],
  enemyUnits: BattleUnit[],
  actions: VerifiedAction[],
  opts: { aiSide: 'enemy' | null },
): { winner: 'player' | 'enemy' | null; error?: string } {
  let units = [...playerUnits, ...enemyUnits]
  const queue = [...actions]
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
      continue
    }
    // Đầu lượt: đốt / choáng.
    const st = startTurn(units, actor.uid)
    units = st.units
    if (st.stunned) continue
    const now = units.find((u) => u.uid === actor.uid)!
    if (now.hp <= 0) continue // Chết vì đốt: tem tiếp theo lên thay.
    // Bên do máy đánh: máy chủ tự tính, không tin log của client.
    if (opts.aiSide && actor.side === opts.aiSide) {
      const choice = aiChoose(units, actor.uid)
      units = applyAction(units, actor.uid, choice.targetUid, choice.useSkill).units
      continue
    }
    const next = queue.shift()
    if (!next) return { winner: null, error: 'Thiếu nước đi trong log — trận chưa đánh xong.' }
    if (next.kind === 'swap') {
      const target = units.find((u) => u.uid === next.targetUid)
      if (!target || target.side !== actor.side || target.hp <= 0) {
        return { winner: null, error: 'Đổi tem không hợp lệ.' }
      }
      const after = applySwapUnits(units, actor.side, next.targetUid)
      if (after === units) return { winner: null, error: 'Đổi tem không hợp lệ.' }
      units = after
      continue
    }
    if (next.actorUid !== actor.uid) {
      return { winner: null, error: `Nước đi sai lượt: tới lượt ${actor.uid}, log ghi ${next.actorUid}.` }
    }
    if (next.useSkill && now.energy < now.maxEnergy) {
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
    units = applyAction(units, actor.uid, next.targetUid, next.useSkill).units
  }
  return { winner: null, error: 'Trận đấu quá dài (vượt 500 lượt).' }
}
