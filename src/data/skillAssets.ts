import type { Element, SkillEffect } from '../game/types'

/**
 * v75 — icon chiêu + VFX spritesheet từ itch.io (xem CREDITS.md).
 * File nhị phân nằm ở public/icons + public/vfx, user tự đẩy lên repo;
 * chưa đẩy thì giao diện tự fallback emoji + hiệu ứng MOBA CSS như cũ.
 * Icon: "RPG Skill Icons Pack" của bobkingg (CC0). VFX: "Free VFX Asset
 * Pack" của CodeManu (public domain/CC BY) + "Explosion Animations Pack"
 * của ansimuz (CC0) cho kỹ năng thủ lĩnh hệ Lửa.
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

export interface VfxSheet {
  src: string
  /** Số khung hình trong dải ngang. */
  frames: number
  /** Tỉ lệ rộng/cao của 1 khung. */
  aspect: number
}

/** Spritesheet VFX theo loại hiệu ứng MOBA (public/vfx/<kind>.png). */
export const VFX_SHEETS: Record<string, VfxSheet> = {
  meteor: { src: 'vfx/fire.png', frames: 15, aspect: 0.896 },
  wave: { src: 'vfx/water.png', frames: 15, aspect: 1 },
  lightning: { src: 'vfx/lightning.png', frames: 21, aspect: 0.865 },
  burn: { src: 'vfx/burn.png', frames: 15, aspect: 1.344 },
  stun: { src: 'vfx/stun.png', frames: 21, aspect: 1.099 },
  heal: { src: 'vfx/heal.png', frames: 15, aspect: 0.953 },
  shield: { src: 'vfx/shield.png', frames: 15, aspect: 1 },
  drain: { src: 'vfx/drain.png', frames: 15, aspect: 0.99 },
}

/** Spritesheet riêng cho kỹ năng thủ lĩnh theo hệ (bản phóng đại). */
export const LEADER_VFX_SHEETS: Record<Element, VfxSheet> = {
  fire: { src: 'vfx/leader-fire.png', frames: 22, aspect: 1 },
  water: { src: 'vfx/leader-water.png', frames: 15, aspect: 1.005 },
  lightning: { src: 'vfx/leader-lightning.png', frames: 15, aspect: 1.005 },
}

/** Mọi file VFX để nạp trước khi vào trận (tránh khung đầu bị trống). */
export const ALL_VFX_SRCS = [...Object.values(VFX_SHEETS), ...Object.values(LEADER_VFX_SHEETS)].map((s) => s.src)
