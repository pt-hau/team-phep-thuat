import type { BattleUnit, Element, SkillEffect } from '../../game/types'

export interface BattleState {
  stageId: number
  units: BattleUnit[]
  round: number
  log: string[]
  winner: 'player' | 'enemy' | null
  /** Tran dau truong: khong tinh vao tien trinh man, thuong danh vong. */
  arena?: { rivalIdx: number; rivalName: string; honour: number; coins: number; online?: { defenderId: string; defenderName: string } }
}

export type SkillFx = { actorUid: string; targetUid: string | null; skillName: string; element: Element; effect: SkillEffect; id: number } | null
