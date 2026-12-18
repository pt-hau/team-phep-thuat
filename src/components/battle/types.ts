import type { BattleUnit, Element, Rarity, SkillEffect } from '../../game/types'
import type { LeaderSkillInfo } from '../../game/engine'
import { isQuoteFxEnabled, isVoiceAudible } from '../../game/sound'

export interface BattleState {
  stageId: number
  units: BattleUnit[]
  round: number
  log: string[]
  winner: 'player' | 'enemy' | null
  /** Hạt giống trận (v99): quyết định trượt/chí mạng tất định theo thứ tự
   *  nước đánh (rollForAction). Trận live suy từ id trận nên 2 máy giống
   *  nhau; trận async gửi kèm seed khi verify để máy chủ chạy lại khớp. */
  seed: number
  /** Số nước đánh đã rút roll trong trận (cả 2 bên, không tính đổi tem/
   *  thủ lĩnh) — nước tiếp theo rút rollForAction(seed, rollCount). */
  rollCount: number
  /** Tran dau truong: khong tinh vao tien trinh man, thuong danh vong. */
  arena?: { rivalIdx: number; rivalName: string; honour: number; coins: number; online?: { defenderId: string; defenderName: string } }
  /** Trận Rừng huyền bí (v102): thưởng nguyên liệu theo tầng, không tính
   *  vào tiến trình màn. stageId = 0 như đấu trường. */
  forest?: { floorId: number; floorName: string }
  /** Kỹ năng thủ lĩnh (v41): thông tin mỗi bên + đã dùng chưa (1 lần/trận). */
  leaderSkill: Record<'player' | 'enemy', LeaderSkillInfo | null>
  leaderSkillUsed: Record<'player' | 'enemy', boolean>
}

/**
 * Trình tự tung chiêu v43: banner câu nói hiện trước, xong mới tới hiệu
 * ứng MOBA. v71: banner mặc định 1.500ms ở 1x; nếu giọng đọc đang bật
 * (💬 + 🗣️ + tiếng chung) thì 3.000ms cho nghe hết câu. Hiệu ứng MOBA
 * 900ms; x2 chia đôi cả hai giai đoạn (banner 750/1.500ms).
 * v50: tắt "hiệu ứng câu nói" thì bỏ hẳn giai đoạn banner (không hiện
 * câu, không đọc giọng), chuỗi chỉ còn hiệu ứng MOBA 900ms ở 1x — mọi
 * mốc thời gian phải lấy qua 3 hàm dưới đây để khớp lựa chọn hiện tại,
 * không dùng hằng số trực tiếp.
 */
export const SKILL_BANNER_MS = 1500
export const SKILL_BANNER_VOICE_MS = 3000
export const SKILL_EFFECT_MS = 900
/** Thời lượng giai đoạn banner: 0 khi tắt 💬, 3s khi giọng sẽ kêu, còn lại 1,5s. */
export function skillBannerMs() {
  if (!isQuoteFxEnabled()) return 0
  return isVoiceAudible() ? SKILL_BANNER_VOICE_MS : SKILL_BANNER_MS
}
/** Tổng chuỗi chiêu = banner (nếu bật) + hiệu ứng MOBA. */
export function skillFxTotalMs() { return skillBannerMs() + SKILL_EFFECT_MS }
/** Số sát thương/rung sân xuất hiện sau khi hiệu ứng đã chạm mục tiêu. */
export function skillImpactMs() { return skillBannerMs() + 250 }

/**
 * Đòn thường v136: hoạt ảnh đánh chạy TRƯỚC, sát thương mới áp lúc đòn
 * chạm. GIF attack dài 38 khung × 50ms = 1.900ms, đỉnh chưởng (lúc chạm)
 * ở ~900ms. Tem không GIF dùng cùng nhịp: lao tới ngay khi bắt đầu,
 * máu/số sát thương/rung sân/tiếng trúng đòn chỉ xuất hiện ở mốc chạm,
 * nút đánh/chiêu/đổi tem/thủ lĩnh khóa tới khi hoạt ảnh chạy hết.
 * x2 chia đôi cả hai mốc.
 */
export const ATTACK_ANIM_MS = 1900
export const ATTACK_IMPACT_MS = 900
/** Đòn thường đang chạy: tem nào đang đánh + id để phân biệt từng đòn. */
export type AttackFx = {
  actorUid: string
  id: number
} | null

/**
 * Số sát thương/hồi máu bay trên thẻ mục tiêu (lớp overlay z-30).
 * v99: `kind` phân biệt chí mạng (chữ CRIT vàng to) / trượt (MISS xám,
 * tem né) / hồi máu / thường.
 */
export type BattleFx = {
  uid: string
  text: string
  id: number
  kind?: 'crit' | 'miss' | 'heal' | 'hit'
} | null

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
  /** v78: chiêu 1 hay chiêu 2 (SSR/UR) để chọn hiệu ứng riêng. */
  skillIndex?: 1 | 2
  /** Bậc của tem nói câu (v49: cao độ giọng đọc theo bậc). */
  rarity?: Rarity
} | null
