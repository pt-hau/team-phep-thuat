import type { Element, SkillEffect } from '../game/types'

/**
 * Icon chiêu từ itch.io (xem CREDITS.md): "RPG Skill Icons Pack" của
 * bobkingg (CC0), file ở public/icons, thiếu file thì fallback emoji.
 * Hiệu ứng tung chiêu từ v76 là pixelfx vẽ bằng code
 * (src/components/battle/PixelfxCanvas.tsx), không còn spritesheet.
 */

/** 19 tem chiến đấu: mỗi tem 1 icon riêng theo chiêu (public/icons/<key>.png). */
export const SKILL_ICON_KEYS = new Set([
  'thuy-phap-su', 'hoa-long', 'loi-than', 'quy-vuc-sau', 'phuong-hoang',
  'kiem-si-bang', 'hoa-ho-ly', 'thuy-long', 'loi-bao', 'triet-huy-song-kiem',
  'bang-ma', 'thuy-than', 'cua-da', 'ong-vang', 'ran-luc', 'gau-bang',
  'hac-trang', 'ky-lan-bong-toi', 'than-ho-loi',
])

/** Đường dẫn icon chiêu của 1 tem; tem tự tạo (key lạ) dùng icon theo loại chiêu/hệ. */
export function skillIconSrc(key: string | undefined, element: Element, effect: SkillEffect): string {
  if (key && SKILL_ICON_KEYS.has(key)) return `icons/${key}.png`
  return effect === 'damage' ? `icons/fallback-damage-${element}.png` : `icons/fallback-${effect}.png`
}

/** Icon kỹ năng thủ lĩnh theo hệ. */
export function leaderSkillIconSrc(element: Element): string {
  return `icons/leader-${element}.png`
}
