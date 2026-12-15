import type { BattleUnit, Element, Rarity, SkillEffect } from '../../game/types'
import type { LeaderSkillInfo } from '../../game/engine'
import { isQuoteFxEnabled } from '../../game/sound'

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
 * ứng MOBA. Ở tốc độ 1x banner 1.500ms (v61: giọng đọc mặc định tắt
 * nên rút từ 3 giây xuống 1,5 giây) + hiệu ứng 900ms; x2 chia đôi cả
 * hai giai đoạn. Tổng 2.400ms ở 1x, x2 banner 750ms + tổng 1.200ms.
 * v50: tắt "hiệu ứng câu nói" trong modal tài khoản thì bỏ hẳn giai đoạn
 * banner (không hiện câu, không đọc giọng), chuỗi chỉ còn hiệu ứng MOBA
 * 900ms ở 1x — mọi mốc thời gian phải lấy qua 3 hàm dưới đây để khớp
 * lựa chọn hiện tại, không dùng hằng số trực tiếp.
 */
export const SKILL_BANNER_MS = 1500
export const SKILL_EFFECT_MS = 900
/** Thời lượng giai đoạn banner theo công tắc câu nói (0 khi tắt). */
export function skillBannerMs() { return isQuoteFxEnabled() ? SKILL_BANNER_MS : 0 }
/** Tổng chuỗi chiêu = banner (nếu bật) + hiệu ứng MOBA. */
export function skillFxTotalMs() { return skillBannerMs() + SKILL_EFFECT_MS }
/** Số sát thương/rung sân xuất hiện sau khi hiệu ứng đã chạm mục tiêu. */
export function skillImpactMs() { return skillBannerMs() + 250 }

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
  /** Bậc của tem nói câu (v49: cao độ giọng đọc theo bậc). */
  rarity?: Rarity
} | null
