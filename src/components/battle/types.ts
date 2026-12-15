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

/**
 * Trình tự tung chiêu v43: banner câu nói hiện trước, xong mới tới hiệu
 * ứng MOBA. Ở tốc độ 1x banner 750ms (đọc kịp câu) + hiệu ứng 900ms;
 * x2 chia đôi cả hai giai đoạn. Tổng 1.650ms ở 1x — dài hơn bản chồng
 * lấp cũ 450ms nhưng hiệu ứng được nén nhanh hơn để không kéo chậm trận.
 */
export const SKILL_BANNER_MS = 750
export const SKILL_EFFECT_MS = 900
export const SKILL_FX_TOTAL_MS = SKILL_BANNER_MS + SKILL_EFFECT_MS
/** Số sát thương/rung sân xuất hiện sau khi hiệu ứng đã chạm mục tiêu. */
export const SKILL_IMPACT_MS = SKILL_BANNER_MS + 250

/**
 * Dữ liệu kích hoạt lớp hiệu ứng tung chiêu (v42/v43).
 * `leader` phân biệt kỹ năng thủ lĩnh với chiêu thường của tem đang đánh:
 * cùng hệ/loại hiệu ứng nhưng thủ lĩnh luôn dùng bản phóng đại kiểu MOBA.
 * `quote` + `actorName` là câu nói độc quyền + tên người nói trên banner;
 * với kỹ năng thủ lĩnh đây là câu/tên của tem thủ lĩnh (không phải tem
 * đang đánh nếu thủ lĩnh không còn trên sân).
 */
export type SkillFx = {
  actorUid: string
  targetUid: string | null
  skillName: string
  quote: string
  actorName: string
  element: Element
  effect: SkillEffect
  id: number
  leader?: boolean
} | null
