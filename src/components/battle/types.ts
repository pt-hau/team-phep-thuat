import type { BattleUnit, Element, SkillEffect } from '../../game/types'
import type { LeaderSkillInfo } from '../../game/engine'

export interface BattleState {
  stageId: number
  units: BattleUnit[]
  round: number
  log: string[]
  winner: 'player' | 'enemy' | null
  /** Tran dau truong: khong tinh vao tien trinh man, thuong danh vong. */
  arena?: { rivalIdx: number; rivalName: string; honour: number; coins: number; online?: { defenderId: string; defenderName: string } }
  /** Kỹ năng thủ lĩnh (v41): thông tin mỗi bên + đã dùng chưa (1 lần/trận). */
  leaderSkill: Record<'player' | 'enemy', LeaderSkillInfo | null>
  leaderSkillUsed: Record<'player' | 'enemy', boolean>
}

export type SkillFx = { actorUid: string; targetUid: string | null; skillName: string; element: Element; effect: SkillEffect; id: number } | null
