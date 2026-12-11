import type { Grade, Rarity, Role, StampDef, Element } from '../game/types'

/**
 * 28 tem MẪU tự tạo, không dùng art/tên của game gốc.
 * Muốn thay tem: sửa bảng này, hoặc thêm tem mới theo đúng mẫu dưới.
 * `emoji` + `gradient` là art tạm. 6 tem có ảnh mẫu trong
 * `public/placeholders/` qua trường `art` — ảnh mẫu chỉ để xem bố cục,
 * thay bằng art của bạn trước khi chia sẻ game (xem README trong thư mục đó).
 * Chi phí năng lượng tung chiêu (`energyCost`, = năng lượng tối đa của tem):
 * trắng 2 · xanh lá 3 · xanh dương 3–4 · tím 4–5 · cam 5. Kỹ năng càng mạnh
 * (hệ số cao, choáng/đốt/hút máu) càng tốn nhiều. Năng lượng tích bằng đánh
 * thường trúng (+1) và hạ địch bằng đòn thường (+2), tung chiêu xong về 0.
 */
export const STAMPS: StampDef[] = [
  { key: 'thuy-binh', name: 'Thủy Binh', element: 'water', role: 'tanker', rarity: 'white', emoji: '🛡️', gradient: 'from-sky-400 to-blue-700', hp: 340, atk: 34, def: 30, spd: 8, skillName: 'Sóng Chắn', skillDesc: 'Tạo khiên bằng 60% ATK cho bản thân.', skillEffect: 'shield', energyCost: 2, skillMult: 0.6, evolvedSkillName: 'Thành Thủy', evolvedSkillDesc: 'Tạo khiên lớn bằng 1.0x ATK.', evolvedSkillEffect: 'shield', evolvedSkillMult: 1.0, evolvedEmoji: '🏰' },
  { key: 'hoa-tieu-quy', name: 'Hỏa Tiểu Quỷ', element: 'fire', role: 'demon', rarity: 'white', emoji: '😈', gradient: 'from-orange-400 to-red-600', hp: 220, atk: 52, def: 14, spd: 12, skillName: 'Lửa Quỷ', skillDesc: 'Gây 1.8x sát thương và đốt 2 lượt.', skillEffect: 'burn', energyCost: 2, skillMult: 1.8, evolvedSkillName: 'Ngục Lửa', evolvedSkillDesc: 'Gây 2.4x sát thương, đốt 3 lượt.', evolvedSkillEffect: 'burn', evolvedSkillMult: 2.4, evolvedEmoji: '👺' },
  { key: 'loi-tinh-linh', name: 'Lôi Tinh Linh', element: 'lightning', role: 'healer', rarity: 'white', emoji: '🧚', gradient: 'from-yellow-300 to-amber-500', art: 'placeholders/loi-tinh-linh.png', hp: 240, atk: 38, def: 16, spd: 13, skillName: 'Tia Hồi Phục', skillDesc: 'Hồi máu bản thân bằng 2.0x ATK.', skillEffect: 'heal', energyCost: 2, skillMult: 2.0, evolvedSkillName: 'Thần Quang Hồi Phục', evolvedSkillDesc: 'Hồi máu bản thân bằng 2.8x ATK.', evolvedSkillEffect: 'heal', evolvedSkillMult: 2.8, evolvedEmoji: '🧝' },
  { key: 'thuy-phap-su', name: 'Thủy Pháp Sư', element: 'water', role: 'human', rarity: 'green', emoji: '🧙', gradient: 'from-cyan-400 to-blue-600', art: 'placeholders/thuy-phap-su.png', hp: 260, atk: 58, def: 18, spd: 11, skillName: 'Vòi Rồng Nước', skillDesc: 'Gây 2.0x sát thương hệ Nước.', skillEffect: 'damage', energyCost: 3, skillMult: 2.0, evolvedSkillName: 'Hải Thần Nộ', evolvedSkillDesc: 'Gây 2.6x sát thương hệ Nước, bỏ qua 50% thủ.', evolvedSkillEffect: 'damage', evolvedSkillMult: 2.6, evolvedEmoji: '🌊' },
  { key: 'hoa-ky-si', name: 'Hỏa Kỵ Sĩ', element: 'fire', role: 'tanker', rarity: 'green', emoji: '🔥', gradient: 'from-red-400 to-orange-700', art: 'placeholders/hoa-ky-si.png', hp: 360, atk: 44, def: 32, spd: 9, skillName: 'Khiên Lửa', skillDesc: 'Tạo khiên bằng 80% ATK.', skillEffect: 'shield', energyCost: 3, skillMult: 0.8, evolvedSkillName: 'Hỏa Diệm Khiên', evolvedSkillDesc: 'Tạo khiên bằng 1.4x ATK cho bản thân.', evolvedSkillEffect: 'shield', evolvedSkillMult: 1.4, evolvedEmoji: '🐎' },
  { key: 'loi-lang', name: 'Lôi Lang', element: 'lightning', role: 'demon', rarity: 'green', emoji: '🐺', gradient: 'from-amber-300 to-yellow-600', art: 'placeholders/loi-lang.png', hp: 250, atk: 62, def: 16, spd: 15, skillName: 'Vuốt Sét', skillDesc: 'Gây 2.1x sát thương, có thể làm choáng.', skillEffect: 'stun', energyCost: 3, skillMult: 2.1, evolvedSkillName: 'Lôi Lang Thần', evolvedSkillDesc: 'Gây 2.7x sát thương, choáng 1 lượt.', evolvedSkillEffect: 'stun', evolvedSkillMult: 2.7, evolvedEmoji: '🌪️' },
  { key: 'bang-ve', name: 'Băng Vệ', element: 'water', role: 'god', rarity: 'blue', emoji: '❄️', gradient: 'from-sky-200 to-cyan-600', art: 'placeholders/bang-ve.png', hp: 420, atk: 48, def: 40, spd: 8, skillName: 'Băng Giáp', skillDesc: 'Tạo khiên lớn bằng 1.2x ATK.', skillEffect: 'shield', energyCost: 3, skillMult: 1.2, evolvedSkillName: 'Băng Phong Giáp', evolvedSkillDesc: 'Tạo khiên lớn bằng 1.8x ATK.', evolvedSkillEffect: 'shield', evolvedSkillMult: 1.8, evolvedEmoji: '🧊' },
  { key: 'hoa-long', name: 'Hỏa Long', element: 'fire', role: 'demon', rarity: 'blue', emoji: '🐉', gradient: 'from-orange-500 to-red-700', hp: 300, atk: 74, def: 20, spd: 12, skillName: 'Hơi Thở Rồng', skillDesc: 'Gây 2.3x sát thương và đốt 2 lượt.', skillEffect: 'burn', energyCost: 4, skillMult: 2.3, evolvedSkillName: 'Long Vương Diệm', evolvedSkillDesc: 'Gây 2.9x sát thương và đốt 3 lượt.', evolvedSkillEffect: 'burn', evolvedSkillMult: 2.9, evolvedEmoji: '🐲' },
  { key: 'loi-than', name: 'Lôi Thần', element: 'lightning', role: 'god', rarity: 'blue', emoji: '⚡', gradient: 'from-yellow-300 to-violet-600', hp: 280, atk: 70, def: 20, spd: 14, skillName: 'Sấm Thiên', skillDesc: 'Gây 2.2x sát thương và làm choáng 1 lượt.', skillEffect: 'stun', energyCost: 4, skillMult: 2.2, evolvedSkillName: 'Lôi Kiếp', evolvedSkillDesc: 'Gây 2.8x sát thương và choáng 1 lượt.', evolvedSkillEffect: 'stun', evolvedSkillMult: 2.8, evolvedEmoji: '🔱' },
  { key: 'quy-vuc-sau', name: 'Quỷ Vực Sâu', element: 'water', role: 'demon', rarity: 'purple', emoji: '👹', gradient: 'from-violet-500 to-slate-800', hp: 330, atk: 80, def: 22, spd: 11, skillName: 'Hút Hồn', skillDesc: 'Gây 2.0x sát thương và hồi máu bằng 50% sát thương gây ra.', skillEffect: 'drain', energyCost: 4, skillMult: 2.0, evolvedSkillName: 'Vực Sâu Thôn Phệ', evolvedSkillDesc: 'Gây 2.6x sát thương, hồi 70% sát thương gây ra.', evolvedSkillEffect: 'drain', evolvedSkillMult: 2.6, evolvedEmoji: '👿' },
  { key: 'phuong-hoang', name: 'Phượng Hoàng Lửa', element: 'fire', role: 'healer', rarity: 'purple', emoji: '🦅', gradient: 'from-rose-400 to-orange-600', hp: 320, atk: 60, def: 24, spd: 13, skillName: 'Lửa Tái Sinh', skillDesc: 'Hồi máu bản thân bằng 1.5x ATK.', skillEffect: 'heal', energyCost: 4, skillMult: 1.5, evolvedSkillName: 'Phượng Hoàng Bất Tử', evolvedSkillDesc: 'Hồi máu bản thân bằng 2.2x ATK.', evolvedSkillEffect: 'heal', evolvedSkillMult: 2.2, evolvedEmoji: '🕊️' },
  { key: 'nham-thach-binh', name: 'Nham Thạch Binh', element: 'fire', role: 'tanker', rarity: 'white', emoji: '🪨', gradient: 'from-stone-400 to-red-700', hp: 330, atk: 36, def: 32, spd: 7, skillName: 'Vỏ Nham Thạch', skillDesc: 'Tạo khiên bằng 70% ATK cho bản thân.', skillEffect: 'shield', energyCost: 2, skillMult: 0.7, evolvedSkillName: 'Núi Lửa Sống', evolvedSkillDesc: 'Tạo khiên lớn bằng 1.2x ATK.', evolvedSkillEffect: 'shield', evolvedSkillMult: 1.2, evolvedEmoji: '🌋' },
  { key: 'sua-dien', name: 'Sứa Điện', element: 'lightning', role: 'healer', rarity: 'white', emoji: '🪼', gradient: 'from-cyan-300 to-violet-500', hp: 230, atk: 40, def: 15, spd: 14, skillName: 'Điện Sinh Học', skillDesc: 'Hồi máu bản thân bằng 2.1x ATK.', skillEffect: 'heal', energyCost: 2, skillMult: 2.1, evolvedSkillName: 'Lưới Điện Sinh Học', evolvedSkillDesc: 'Hồi máu bản thân bằng 2.9x ATK.', evolvedSkillEffect: 'heal', evolvedSkillMult: 2.9, evolvedEmoji: '💠' },
  { key: 'kiem-si-bang', name: 'Kiếm Sĩ Băng', element: 'water', role: 'human', rarity: 'green', emoji: '🗡️', gradient: 'from-sky-200 to-blue-600', hp: 270, atk: 56, def: 20, spd: 12, skillName: 'Chém Băng', skillDesc: 'Gây 2.0x sát thương hệ Nước.', skillEffect: 'damage', energyCost: 3, skillMult: 2.0, evolvedSkillName: 'Băng Kiếm Vô Song', evolvedSkillDesc: 'Gây 2.6x sát thương hệ Nước.', evolvedSkillEffect: 'damage', evolvedSkillMult: 2.6, evolvedEmoji: '❄️' },
  { key: 'hoa-ho-ly', name: 'Hỏa Hồ Ly', element: 'fire', role: 'demon', rarity: 'green', emoji: '🦊', gradient: 'from-amber-400 to-rose-600', hp: 240, atk: 64, def: 15, spd: 15, skillName: 'Lửa Hồ Ly', skillDesc: 'Gây 1.9x sát thương và đốt 2 lượt.', skillEffect: 'burn', energyCost: 3, skillMult: 1.9, evolvedSkillName: 'Cửu Vĩ Hỏa', evolvedSkillDesc: 'Gây 2.5x sát thương và đốt 3 lượt.', evolvedSkillEffect: 'burn', evolvedSkillMult: 2.5, evolvedEmoji: '🧨' },
  { key: 'thuy-long', name: 'Thủy Long', element: 'water', role: 'god', rarity: 'blue', emoji: '🐋', gradient: 'from-cyan-400 to-blue-800', hp: 400, atk: 52, def: 38, spd: 9, skillName: 'Sóng Thần', skillDesc: 'Gây 2.2x sát thương hệ Nước.', skillEffect: 'damage', energyCost: 3, skillMult: 2.2, evolvedSkillName: 'Hải Long Thần', evolvedSkillDesc: 'Gây 2.8x sát thương hệ Nước.', evolvedSkillEffect: 'damage', evolvedSkillMult: 2.8, evolvedEmoji: '🐳' },
  { key: 'loi-bao', name: 'Lôi Báo', element: 'lightning', role: 'demon', rarity: 'blue', emoji: '🐆', gradient: 'from-yellow-300 to-orange-600', hp: 270, atk: 72, def: 18, spd: 16, skillName: 'Mỏ Sét', skillDesc: 'Gây 2.2x sát thương và làm choáng 1 lượt.', skillEffect: 'stun', energyCost: 4, skillMult: 2.2, evolvedSkillName: 'Ưng Thần Sét', evolvedSkillDesc: 'Gây 2.8x sát thương và choáng 1 lượt.', evolvedSkillEffect: 'stun', evolvedSkillMult: 2.8, evolvedEmoji: '🌩️' },
  { key: 'bang-ma', name: 'Băng Ma', element: 'water', role: 'god', rarity: 'purple', emoji: '👻', gradient: 'from-slate-200 to-cyan-700', hp: 380, atk: 70, def: 36, spd: 10, skillName: 'Bão Tuyết', skillDesc: 'Gây 2.4x sát thương và làm choáng 1 lượt.', skillEffect: 'stun', energyCost: 5, skillMult: 2.4, evolvedSkillName: 'Long Băng Vực', evolvedSkillDesc: 'Gây 3.0x sát thương và choáng 1 lượt.', evolvedSkillEffect: 'stun', evolvedSkillMult: 3.0, evolvedEmoji: '🧊' },
  { key: 'thuy-than', name: 'Thủy Thần', element: 'water', role: 'god', rarity: 'orange', emoji: '🧜', gradient: 'from-cyan-300 to-indigo-700', hp: 400, atk: 90, def: 30, spd: 14, skillName: 'Đại Hồng Thủy', skillDesc: 'Gây 2.7x sát thương hệ Nước.', skillEffect: 'damage', energyCost: 5, skillMult: 2.7, evolvedSkillName: 'Thủy Thần Nộ', evolvedSkillDesc: 'Gây 3.3x sát thương hệ Nước.', evolvedSkillEffect: 'damage', evolvedSkillMult: 3.3, evolvedEmoji: '🌊' },
  { key: 'cua-da', name: 'Cua Đá', element: 'water', role: 'tanker', rarity: 'white', emoji: '🦀', gradient: 'from-sky-300 to-slate-600', hp: 350, atk: 36, def: 32, spd: 7, skillName: 'Vỏ Cứng', skillDesc: 'Tạo khiên bằng 70% ATK.', skillEffect: 'shield', energyCost: 2, skillMult: 0.7, evolvedSkillName: 'Vỏ Kim Cương', evolvedSkillDesc: 'Tạo khiên lớn bằng 1.2x ATK.', evolvedSkillEffect: 'shield', evolvedSkillMult: 1.2, evolvedEmoji: '🛡️' },
  { key: 'ong-vang', name: 'Ong Vàng', element: 'lightning', role: 'demon', rarity: 'white', emoji: '🐝', gradient: 'from-yellow-300 to-amber-600', hp: 210, atk: 54, def: 12, spd: 16, skillName: 'Chích Độc', skillDesc: 'Gây 1.9x sát thương hệ Sét.', skillEffect: 'damage', energyCost: 2, skillMult: 1.9, evolvedSkillName: 'Ong Chúa Vàng', evolvedSkillDesc: 'Gây 2.5x sát thương hệ Sét.', evolvedSkillEffect: 'damage', evolvedSkillMult: 2.5, evolvedEmoji: '👑' },
  { key: 'ran-luc', name: 'Rắn Lục', element: 'water', role: 'demon', rarity: 'green', emoji: '🐍', gradient: 'from-emerald-400 to-green-700', hp: 250, atk: 60, def: 16, spd: 13, skillName: 'Nọc Độc', skillDesc: 'Gây 1.9x sát thương và đốt 2 lượt.', skillEffect: 'burn', energyCost: 3, skillMult: 1.9, evolvedSkillName: 'Xà Vương Lục', evolvedSkillDesc: 'Gây 2.5x sát thương, đốt 3 lượt.', evolvedSkillEffect: 'burn', evolvedSkillMult: 2.5, evolvedEmoji: '🐉' },
  { key: 'gau-bang', name: 'Gấu Băng', element: 'water', role: 'tanker', rarity: 'green', emoji: '🐻‍❄️', gradient: 'from-sky-200 to-cyan-700', hp: 390, atk: 42, def: 34, spd: 7, skillName: 'Vòng Băng', skillDesc: 'Tạo khiên bằng 90% ATK.', skillEffect: 'shield', energyCost: 3, skillMult: 0.9, evolvedSkillName: 'Gấu Bắc Cực', evolvedSkillDesc: 'Tạo khiên lớn bằng 1.5x ATK.', evolvedSkillEffect: 'shield', evolvedSkillMult: 1.5, evolvedEmoji: '❄️' },
  { key: 'hac-trang', name: 'Hạc Trắng', element: 'water', role: 'healer', rarity: 'blue', emoji: '🦢', gradient: 'from-slate-100 to-sky-400', hp: 280, atk: 44, def: 20, spd: 14, skillName: 'Lông Vũ Hồi', skillDesc: 'Hồi máu bản thân bằng 1.8x ATK.', skillEffect: 'heal', energyCost: 3, skillMult: 1.8, evolvedSkillName: 'Hạc Tiên', evolvedSkillDesc: 'Hồi máu bản thân bằng 2.5x ATK.', evolvedSkillEffect: 'heal', evolvedSkillMult: 2.5, evolvedEmoji: '🕊️' },
  { key: 'bo-cap-lua', name: 'Bọ Cạp Lửa', element: 'fire', role: 'demon', rarity: 'blue', emoji: '🦂', gradient: 'from-red-500 to-orange-700', hp: 290, atk: 72, def: 18, spd: 13, skillName: 'Kẹp Lửa', skillDesc: 'Gây 2.2x sát thương, choáng 1 lượt.', skillEffect: 'stun', energyCost: 4, skillMult: 2.2, evolvedSkillName: 'Cạp Quỷ Lửa', evolvedSkillDesc: 'Gây 2.8x sát thương, choáng 1 lượt.', evolvedSkillEffect: 'stun', evolvedSkillMult: 2.8, evolvedEmoji: '🔥' },
  { key: 'ky-lan-bong-toi', name: 'Kỳ Lân Bóng Tối', element: 'lightning', role: 'god', rarity: 'purple', emoji: '🦄', gradient: 'from-violet-500 to-slate-800', hp: 360, atk: 84, def: 26, spd: 14, skillName: 'Sừng Tối', skillDesc: 'Gây 2.4x sát thương hệ Sét.', skillEffect: 'damage', energyCost: 4, skillMult: 2.4, evolvedSkillName: 'Kỳ Lân Diệt Thế', evolvedSkillDesc: 'Gây 3.0x sát thương hệ Sét.', evolvedSkillEffect: 'damage', evolvedSkillMult: 3.0, evolvedEmoji: '🌑' },
  { key: 'than-ho-loi', name: 'Thần Hổ Lôi', element: 'lightning', role: 'god', rarity: 'orange', emoji: '🐯', gradient: 'from-amber-300 to-orange-600', hp: 410, atk: 94, def: 30, spd: 15, skillName: 'Gầm Sấm', skillDesc: 'Gây 2.7x sát thương, choáng 1 lượt.', skillEffect: 'stun', energyCost: 5, skillMult: 2.7, evolvedSkillName: 'Hổ Thần Sấm', evolvedSkillDesc: 'Gây 3.3x sát thương, choáng 1 lượt.', evolvedSkillEffect: 'stun', evolvedSkillMult: 3.3, evolvedEmoji: '⚡' },
  { key: 'de-vuong-sam', name: 'Đế Vương Sấm Sét', element: 'lightning', role: 'god', rarity: 'orange', emoji: '👑', gradient: 'from-amber-300 to-orange-600', art: 'placeholders/de-vuong-sam-set.png', hp: 380, atk: 96, def: 28, spd: 16, skillName: 'Thiên Lôi Diệt Thế', skillDesc: 'Gây 2.6x sát thương và làm choáng 1 lượt.', skillEffect: 'stun', energyCost: 5, skillMult: 2.6, evolvedSkillName: 'Đế Lôi Diệt Thế', evolvedSkillDesc: 'Gây 3.2x sát thương và choáng 1 lượt.', evolvedSkillEffect: 'stun', evolvedSkillMult: 3.2, evolvedEmoji: '🌩️' },
]

export const STAMP_MAP: Record<string, StampDef> = Object.fromEntries(STAMPS.map((s) => [s.key, s]))

/* ---------- Tem Nguyên liệu (chỉ để hiến, không ra trận) ---------- */
export type MaterialElement = 'water' | 'fire' | 'lightning' | 'chaos'
export interface MaterialStampDef {
  key: string
  name: string
  materialElement: MaterialElement
  emoji: string
  gradient: string
  rarity: Rarity
}
/** 4 tem nguyên liệu: hiến 1 tem cùng hệ (hoặc Hỗn Mang) để +1 cấp cường hóa. */
export const MATERIAL_STAMPS: MaterialStampDef[] = [
  { key: 'ngoc-nuoc', name: 'Ngọc Nước', materialElement: 'water', emoji: '💧', gradient: 'from-sky-400 to-blue-600', rarity: 'green' },
  { key: 'ngoc-lua', name: 'Ngọc Lửa', materialElement: 'fire', emoji: '🔥', gradient: 'from-orange-400 to-red-600', rarity: 'green' },
  { key: 'ngoc-set', name: 'Ngọc Sét', materialElement: 'lightning', emoji: '⚡', gradient: 'from-yellow-300 to-amber-500', rarity: 'green' },
  { key: 'ngoc-hon-mang', name: 'Ngọc Hỗn Mang', materialElement: 'chaos', emoji: '🌀', gradient: 'from-violet-500 to-fuchsia-600', rarity: 'purple' },
]
export const MATERIAL_STAMP_MAP: Record<string, MaterialStampDef> = Object.fromEntries(MATERIAL_STAMPS.map((m) => [m.key, m]))
/** Khóa lưu tem nguyên liệu trong collection, tách khỏi khóa tem chiến đấu `key|bậc`. */
export const matKey = (key: string) => `mat|${key}`
export function materialCount(collection: Record<string, number>, key: string): number {
  return collection[matKey(key)] ?? 0
}
/** Tem nguyên liệu nào dùng được cho tem hệ `element`: cùng hệ, hoặc Hỗn Mang dùng cho mọi hệ. */
export function materialFor(element: Element): MaterialStampDef {
  return MATERIAL_STAMPS.find((m) => m.materialElement === element)!
}
/** Chi phí hiến tem nguyên liệu để tiến hóa: 2 tem cùng hệ + 1 tem Hỗn Mang. */
export const EVOLVE_MAT_SAME = 2
export const EVOLVE_MAT_CHAOS = 1
/** Giá hiến 1 tem nguyên liệu để +1 cấp cường hóa. */
export const SACRIFICE_COINS = 20

export const RARITY_LABEL: Record<Rarity, string> = {
  white: 'Trắng', green: 'Xanh lá', blue: 'Xanh dương', purple: 'Tím', orange: 'Cam (VIP)',
}
export const RARITY_BORDER: Record<Rarity, string> = {
  white: '#e2e8f0', green: '#22c55e', blue: '#3b82f6', purple: '#a855f7', orange: '#f97316',
}
/** Huy hiệu cấp bậc như ảnh mẫu: N / R / SR / SSR / UR. */
export const RANK_LABEL: Record<Rarity, string> = {
  white: 'N', green: 'R', blue: 'SR', purple: 'SSR', orange: 'UR',
}
export const RANK_NAME: Record<Rarity, string> = {
  white: 'Thường', green: 'Hiếm', blue: 'Siêu hiếm', purple: 'Cực hiếm', orange: 'Tối thượng',
}
/** Thứ tự hiển thị trong danh sách: VIP nhất lên đầu. */
export const RARITY_ORDER: Rarity[] = ['orange', 'purple', 'blue', 'green', 'white']

export const ELEMENT_LABEL: Record<Element, string> = { water: 'Nước', fire: 'Lửa', lightning: 'Sét' }
export const ELEMENT_ICON: Record<Element, string> = { water: '💧', fire: '🔥', lightning: '⚡' }
export const ELEMENT_COLOR: Record<Element, string> = { water: '#38bdf8', fire: '#f97316', lightning: '#eab308' }

export const ROLE_LABEL: Record<Role, string> = {
  human: 'Người', tanker: 'Tanker', demon: 'Quỷ', god: 'Thần', healer: 'Hồi sức', material: 'Nguyên liệu',
}
/** Nội tại lớp: Tanker trâu máu, Quỷ công cao máu thấp, Thần thủ cao, Người cân bằng, Hồi sức hồi chiêu mạnh hơn. */
export function classStatMult(role: Role): { hp: number; atk: number; def: number } {
  switch (role) {
    case 'tanker': return { hp: 1.2, atk: 1, def: 1.05 }
    case 'demon': return { hp: 0.9, atk: 1.2, def: 1 }
    case 'god': return { hp: 1.05, atk: 1.05, def: 1.15 }
    case 'human': return { hp: 1.05, atk: 1.05, def: 1.05 }
    case 'healer': return { hp: 1, atk: 1, def: 1 }
    default: return { hp: 1, atk: 1, def: 1 }
  }
}
export const CLASS_DESC: Record<Role, string> = {
  human: 'Cân bằng mọi chỉ số.', tanker: 'Máu trâu, xông pha đầu trận.', demon: 'Sát thương lớn nhất, máu thấp.',
  god: 'Phòng thủ cao, giảm tối đa sát thương.', healer: 'Hồi máu mạnh hơn 25%.', material: 'Chỉ dùng để cường hóa / tiến hóa.',
}

/* ---------- Cường hóa & tiến hóa ---------- */
export const ENHANCE_MAX = 10
export const EVOLVE_MIN_ENHANCE = 5
/** Mỗi cấp cường hóa: +7% HP/Công/Thủ. */
export function enhanceMult(level: number): number { return 1 + 0.07 * level }
export function enhanceCost(level: number): { coins: number; chaos: number } {
  return { coins: 40 + 20 * level, chaos: level >= 5 ? 1 : 0 }
}
export function evolveCost(): { coins: number; gems: number; chaos: number } {
  return { coins: 500, gems: 5, chaos: 3 }
}
export const MATERIAL_LABEL = { water: 'Đá Nước', fire: 'Đá Lửa', lightning: 'Đá Sét', chaos: 'Đá Hỗn Mang' } as const

/** Hệ khắc: Nước > Lửa > Sét > Nước. */
export function elementMult(att: Element, def: Element): number {
  if (att === def) return 1
  if (att === 'water' && def === 'fire') return 1.4
  if (att === 'fire' && def === 'lightning') return 1.4
  if (att === 'lightning' && def === 'water') return 1.4
  return 0.7
}

export function gradeMult(grade: Grade): number {
  return grade === 3 ? 2.2 : grade === 2 ? 1.5 : 1
}
export function gradeStars(grade: Grade): string {
  return '★'.repeat(grade) + '☆'.repeat(3 - grade)
}

/** Đội địch: mỗi màn 5 địch, đánh tuần tự như đội bạn. `map` là vị trí nút trên bản đồ (%). */
export interface EnemyTeamDef { key: string; grade: Grade }
export interface StageDef {
  id: number; name: string; team: EnemyTeamDef[]; rewardCoins: number; rewardGems: number
  materialReward?: Partial<Record<'water' | 'fire' | 'lightning' | 'chaos', number>>
  boss?: boolean
  /** Sự kiện hằng ngày, không tính vào tiến trình mở màn. */
  event?: 'siege'
  map: { x: number; y: number }; icon: string
}
const HAND_STAGES: StageDef[] = [
  { id: 1, name: 'Màn 1 · Rừng Sương', team: [{ key: 'thuy-binh', grade: 1 }, { key: 'hoa-tieu-quy', grade: 1 }, { key: 'loi-tinh-linh', grade: 1 }, { key: 'thuy-phap-su', grade: 1 }, { key: 'hoa-ky-si', grade: 1 }], rewardCoins: 80, rewardGems: 1, map: { x: 18, y: 72 }, icon: '🌲' },
  { id: 2, name: 'Màn 2 · Hang Lửa', team: [{ key: 'loi-lang', grade: 1 }, { key: 'bang-ve', grade: 1 }, { key: 'hoa-long', grade: 1 }, { key: 'loi-than', grade: 1 }, { key: 'thuy-phap-su', grade: 2 }], rewardCoins: 120, rewardGems: 1, map: { x: 38, y: 52 }, icon: '🔥' },
  { id: 3, name: 'Màn 3 · Tháp Sét', team: [{ key: 'bang-ve', grade: 2 }, { key: 'hoa-long', grade: 2 }, { key: 'loi-than', grade: 2 }, { key: 'quy-vuc-sau', grade: 1 }, { key: 'phuong-hoang', grade: 1 }], rewardCoins: 180, rewardGems: 2, map: { x: 58, y: 62 }, icon: '⚡' },
  { id: 4, name: 'Màn 4 · Vực Quỷ', team: [{ key: 'quy-vuc-sau', grade: 2 }, { key: 'phuong-hoang', grade: 2 }, { key: 'loi-than', grade: 2 }, { key: 'hoa-long', grade: 2 }, { key: 'de-vuong-sam', grade: 1 }], rewardCoins: 260, rewardGems: 2, map: { x: 74, y: 38 }, icon: '👹' },
  { id: 5, name: 'Màn 5 · Đế Vương', team: [{ key: 'de-vuong-sam', grade: 2 }, { key: 'quy-vuc-sau', grade: 2 }, { key: 'phuong-hoang', grade: 2 }, { key: 'loi-than', grade: 3 }, { key: 'hoa-long', grade: 3 }], rewardCoins: 400, rewardGems: 4, materialReward: { chaos: 1 }, map: { x: 86, y: 58 }, icon: '🌋' },
  { id: 6, name: 'Màn 6 · Rừng Huyền Bí', team: [{ key: 'bang-ve', grade: 3 }, { key: 'hoa-long', grade: 3 }, { key: 'loi-than', grade: 3 }, { key: 'quy-vuc-sau', grade: 2 }, { key: 'phuong-hoang', grade: 3 }], rewardCoins: 550, rewardGems: 5, materialReward: { water: 2, fire: 1, lightning: 1, chaos: 1 }, map: { x: 55, y: 28 }, icon: '🌲' },
  { id: 7, name: 'Màn 7 · Chinh Phạt Huyền Thoại', team: [{ key: 'de-vuong-sam', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'phuong-hoang', grade: 3 }, { key: 'loi-than', grade: 3 }, { key: 'hoa-long', grade: 3 }], rewardCoins: 750, rewardGems: 6, materialReward: { water: 2, fire: 2, lightning: 2, chaos: 2 }, map: { x: 76, y: 20 }, icon: '⚔️' },
  { id: 10, name: 'Màn 10 · Cánh Đồng Gió', team: [{ key: 'nham-thach-binh', grade: 2 }, { key: 'sua-dien', grade: 2 }, { key: 'kiem-si-bang', grade: 1 }, { key: 'hoa-ho-ly', grade: 1 }, { key: 'loi-bao', grade: 1 }], rewardCoins: 500, rewardGems: 4, materialReward: { water: 1, fire: 1 }, map: { x: 10, y: 44 }, icon: '🌾' },
  { id: 11, name: 'Màn 11 · Hồ Pha Lê', team: [{ key: 'bang-ma', grade: 2 }, { key: 'thuy-long', grade: 2 }, { key: 'kiem-si-bang', grade: 2 }, { key: 'sua-dien', grade: 2 }, { key: 'bang-ve', grade: 3 }], rewardCoins: 650, rewardGems: 5, materialReward: { water: 2, lightning: 1 }, map: { x: 24, y: 18 }, icon: '💎' },
  { id: 12, name: 'Màn 12 · Đỉnh Lôi Vân', team: [{ key: 'loi-bao', grade: 3 }, { key: 'thuy-than', grade: 1 }, { key: 'loi-than', grade: 3 }, { key: 'de-vuong-sam', grade: 2 }, { key: 'hoa-long', grade: 3 }], rewardCoins: 800, rewardGems: 6, materialReward: { lightning: 2, chaos: 1 }, map: { x: 36, y: 82 }, icon: '⛅' },
  { id: 13, name: 'Màn 13 · Thành Băng Vĩnh Cửu', team: [{ key: 'bang-ma', grade: 3 }, { key: 'thuy-long', grade: 3 }, { key: 'thuy-than', grade: 2 }, { key: 'bang-ve', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }], rewardCoins: 1000, rewardGems: 7, materialReward: { water: 2, fire: 1, chaos: 1 }, map: { x: 64, y: 86 }, icon: '🏰' },
  { id: 14, name: 'Màn 14 · Vương Quốc Thủy Thần (Boss)', team: [{ key: 'thuy-than', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'bang-ma', grade: 3 }, { key: 'thuy-long', grade: 3 }, { key: 'de-vuong-sam', grade: 3 }], rewardCoins: 1300, rewardGems: 10, materialReward: { water: 2, chaos: 2 }, boss: true, map: { x: 86, y: 82 }, icon: '👑' },
  { id: 15, name: 'Màn 15 · Thung Lũng Sương Mù', team: [{ key: 'cua-da', grade: 1 }, { key: 'ong-vang', grade: 1 }, { key: 'ran-luc', grade: 1 }, { key: 'gau-bang', grade: 1 }, { key: 'hac-trang', grade: 1 }], rewardCoins: 520, rewardGems: 4, materialReward: { water: 1, fire: 1 }, map: { x: 14, y: 60 }, icon: '🌫️' },
  { id: 16, name: 'Màn 16 · Sa Mạc Lửa', team: [{ key: 'bo-cap-lua', grade: 1 }, { key: 'hoa-ho-ly', grade: 2 }, { key: 'hoa-long', grade: 2 }, { key: 'loi-bao', grade: 2 }, { key: 'nham-thach-binh', grade: 2 }], rewardCoins: 580, rewardGems: 4, materialReward: { fire: 2, lightning: 1 }, map: { x: 32, y: 36 }, icon: '🏜️' },
  { id: 17, name: 'Màn 17 · Vực Sâu Bóng Tối', team: [{ key: 'ky-lan-bong-toi', grade: 1 }, { key: 'quy-vuc-sau', grade: 2 }, { key: 'bang-ma', grade: 2 }, { key: 'loi-than', grade: 2 }, { key: 'thuy-long', grade: 2 }], rewardCoins: 650, rewardGems: 5, materialReward: { water: 1, lightning: 2, chaos: 1 }, map: { x: 48, y: 74 }, icon: '🕳️' },
  { id: 18, name: 'Màn 18 · Đỉnh Thiên Đường', team: [{ key: 'hac-trang', grade: 2 }, { key: 'than-ho-loi', grade: 1 }, { key: 'thuy-than', grade: 2 }, { key: 'de-vuong-sam', grade: 2 }, { key: 'phuong-hoang', grade: 2 }], rewardCoins: 720, rewardGems: 5, materialReward: { water: 2, fire: 1, lightning: 2 }, map: { x: 68, y: 44 }, icon: '🌤️' },
  { id: 19, name: 'Màn 19 · Vương Quốc Bóng Tối (Boss)', team: [{ key: 'than-ho-loi', grade: 2 }, { key: 'ky-lan-bong-toi', grade: 2 }, { key: 'de-vuong-sam', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'thuy-than', grade: 3 }], rewardCoins: 1000, rewardGems: 8, materialReward: { chaos: 3 }, boss: true, map: { x: 88, y: 66 }, icon: '👑' },
  { id: 9, name: 'Sự kiện · Chinh Phạt Siêu Siêu Hiếm', team: [{ key: 'de-vuong-sam', grade: 3 }, { key: 'de-vuong-sam', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'loi-than', grade: 3 }, { key: 'hoa-long', grade: 3 }], rewardCoins: 800, rewardGems: 10, materialReward: { chaos: 2 }, boss: true, event: 'siege', map: { x: 50, y: 88 }, icon: '🎁' },
  { id: 8, name: 'Màn 8 · Tử Thần Trận (Boss)', team: [{ key: 'de-vuong-sam', grade: 3 }, { key: 'de-vuong-sam', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'loi-than', grade: 3 }, { key: 'hoa-long', grade: 3 }], rewardCoins: 1000, rewardGems: 8, materialReward: { chaos: 3 }, boss: true, map: { x: 92, y: 36 }, icon: '💀' },
]

/* ---------- Chương (để lọc bản đồ + danh sách màn khi đã có 70 màn) ---------- */
export interface ChapterDef { id: number; label: string; from: number; to: number }
export const CHAPTERS: ChapterDef[] = [
  { id: 1, label: 'Chương 1', from: 1, to: 8 },
  { id: 2, label: 'Chương 2', from: 10, to: 14 },
  { id: 3, label: 'Chương 3', from: 15, to: 19 },
  { id: 4, label: 'Chương 4', from: 20, to: 29 },
  { id: 5, label: 'Chương 5', from: 30, to: 39 },
  { id: 6, label: 'Chương 6', from: 40, to: 49 },
  { id: 7, label: 'Chương 7', from: 50, to: 59 },
  { id: 8, label: 'Chương 8', from: 60, to: 70 },
]
export function chapterOf(stageId: number): number {
  const c = CHAPTERS.find((c) => stageId >= c.from && stageId <= c.to)
  return c ? c.id : 1
}

/** Sinh màn 20–70 theo mẫu cố định (không ngẫu nhiên mỗi lần mở game):
 *  đội địch xáo từ 28 tem bằng hạt giống = id màn, bậc tăng dần theo màn,
 *  boss mỗi 10 màn (20/30/.../70) lấy 5 tem mạnh nhất bậc 3.
 *  Thêm/sửa màn tay thì sửa HAND_STAGES; muốn đổi quy tắc màn sau thì sửa hàm này. */
function seededRand(seed: number): () => number {
  let t = seed + 0x6D2B79F5
  return () => {
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const RARITY_RANK: Record<Rarity, number> = { white: 0, green: 1, blue: 2, purple: 3, orange: 4 }
const LATER_THEMES: { name: string; icon: string }[] = [
  { name: 'Rừng Ma Thuật', icon: '🌲' }, { name: 'Hồ Nguyệt', icon: '🌙' }, { name: 'Núi Lửa Ngủ', icon: '🌋' },
  { name: 'Thành Cát', icon: '🏜️' }, { name: 'Đầm Lầy Độc', icon: '🐸' }, { name: 'Hang Pha Lê', icon: '💎' },
  { name: 'Cánh Đồng Sét', icon: '⚡' }, { name: 'Lâu Đài Mây', icon: '🏰' }, { name: 'Vực Gió', icon: '🌪️' },
  { name: 'Đảo Hoang', icon: '🏝️' }, { name: 'Tháp Cổ', icon: '🗼' }, { name: 'Suối Tiên', icon: '💧' },
  { name: 'Biển Chết', icon: '🌊' }, { name: 'Rừng Tre', icon: '🎋' }, { name: 'Núi Tuyết', icon: '❄️' },
  { name: 'Sa Mạc Vàng', icon: '☀️' }, { name: 'Vườn Quỷ', icon: '👹' },
]
function buildLaterStages(): StageDef[] {
  const out: StageDef[] = []
  const pool = STAMPS.map((s) => s.key)
  const bossPool = [...STAMPS].sort((a, b) => RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity]).slice(0, 12).map((s) => s.key)
  const gradeSets: Grade[][] = [[2, 2, 2, 1, 2], [3, 2, 3, 2, 3], [3, 3, 3, 2, 3], [3, 3, 3, 3, 3]]
  for (let id = 20; id <= 70; id++) {
    const rand = seededRand(id * 7919)
    const isBoss = id % 10 === 0
    const theme = LATER_THEMES[(id - 20) % LATER_THEMES.length]
    const part = Math.floor((id - 20) / LATER_THEMES.length)
    const themeName = part === 0 ? theme.name : part === 1 ? `${theme.name} II` : `${theme.name} III`
    const from = isBoss ? [...bossPool] : [...pool]
    for (let i = from.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [from[i], from[j]] = [from[j], from[i]] }
    const grades = isBoss ? [3, 3, 3, 3, 3] as Grade[] : gradeSets[id < 30 ? 0 : id < 40 ? 1 : id < 50 ? 2 : 3]
    const team = from.slice(0, 5).map((key, i) => ({ key, grade: grades[i] }))
    const ch = CHAPTERS.find((c) => id >= c.from && id <= c.to) ?? CHAPTERS[CHAPTERS.length - 1]
    const idx = id - ch.from
    const x = Math.min(92, Math.max(6, 10 + (idx % 5) * 19 + (rand() * 10 - 5)))
    const y = Math.min(86, Math.max(12, 18 + Math.floor(idx / 5) * 30 + (rand() * 10 - 5)))
    out.push({
      id, name: `Màn ${id} · ${themeName}`, team,
      rewardCoins: 400 + id * 45, rewardGems: 8 + Math.floor((id - 20) / 10),
      materialReward: { water: 1 + (id % 2), fire: 1 + ((id + 1) % 2), lightning: 1, chaos: isBoss ? 2 : 1 },
      boss: isBoss, map: { x: Math.round(x), y: Math.round(y) }, icon: theme.icon,
    })
  }
  return out
}

/** Toàn bộ màn: 19 màn viết tay + 51 màn sinh tự động (20–70). */
export const STAGES: StageDef[] = [...HAND_STAGES, ...buildLaterStages()]


/** Màn thường cao nhất (không tính sự kiện) — dùng làm giới hạn mở màn và hiển thị tiến trình. */
export const MAX_STAGE_ID = Math.max(...STAGES.filter((s) => !s.event).map((s) => s.id))

/* ---------- Nhiệm vụ tuần (reset vào thứ Hai) + Thành tích ---------- */
export interface WeeklyMissionDef { id: string; label: string; target: number; rewardCoins: number; rewardGems: number }
/** 5 nhiệm vụ tuần: đếm số lần làm trong tuần, nhận thưởng 1 lần/tuần. */
export const WEEKLY_MISSIONS: WeeklyMissionDef[] = [
  { id: 'w-win-battles', label: 'Thắng 5 trận (màn hoặc đấu trường)', target: 5, rewardCoins: 200, rewardGems: 0 },
  { id: 'w-arena-wins', label: 'Thắng 3 trận đấu trường', target: 3, rewardCoins: 300, rewardGems: 3 },
  { id: 'w-open-packs', label: 'Mở 3 gói tem', target: 3, rewardCoins: 150, rewardGems: 2 },
  { id: 'w-enhance', label: 'Cường hóa 3 lần', target: 3, rewardCoins: 200, rewardGems: 0 },
  { id: 'w-merge', label: 'Ghép tem 2 lần', target: 2, rewardCoins: 150, rewardGems: 0 },
]

export interface AchievementDef { id: string; label: string; desc: string; rewardCoins: number; rewardGems: number }
/** Thành tích: đạt điều kiện là nhận thưởng được, mỗi thành tích 1 lần duy nhất. */
export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'a-first-win', label: 'Trận thắng đầu tiên', desc: 'Thắng 1 trận bất kỳ.', rewardCoins: 100, rewardGems: 0 },
  { id: 'a-collector-20', label: 'Nhà sưu tầm', desc: 'Sở hữu 20 loại tem khác nhau.', rewardCoins: 200, rewardGems: 2 },
  { id: 'a-stage-10', label: 'Chinh phục màn 10', desc: 'Qua màn 10.', rewardCoins: 300, rewardGems: 0 },
  { id: 'a-stage-19', label: 'Vua Bóng Tối', desc: 'Qua màn 19 (boss).', rewardCoins: 500, rewardGems: 5 },
  { id: 'a-stage-70', label: 'Chinh phục màn 70', desc: 'Qua màn 70 (boss cuối).', rewardCoins: 1000, rewardGems: 10 },
  { id: 'a-honour-100', label: 'Danh vọng 100', desc: 'Đạt 100 danh vọng đấu trường.', rewardCoins: 300, rewardGems: 5 },
  { id: 'a-enhance-10', label: 'Cường hóa tối đa', desc: 'Cường hóa 1 tem lên +10.', rewardCoins: 300, rewardGems: 3 },
  { id: 'a-evolve', label: 'Tiến hóa đầu tiên', desc: 'Tiến hóa 1 tem.', rewardCoins: 200, rewardGems: 2 },
]

export const PACK_COST = 100
/** Tỉ lệ mở 1 lượt trong gói tem: 12% ra tem Nguyên liệu (3% mỗi loại), còn lại ra tem chiến đấu. */
export function rollPackItem(): { kind: 'stamp'; def: StampDef } | { kind: 'material'; def: MaterialStampDef } {
  if (Math.random() < 0.12) return { kind: 'material', def: MATERIAL_STAMPS[Math.floor(Math.random() * MATERIAL_STAMPS.length)] }
  return { kind: 'stamp', def: rollPackStamp() }
}

/** Tỉ lệ mở tem: trắng 50%, xanh lá 30%, xanh dương 12%, tím 6%, cam 2%. */
export function rollPackStamp(): StampDef {
  const r = Math.random() * 100
  const rarity: Rarity = r < 50 ? 'white' : r < 80 ? 'green' : r < 92 ? 'blue' : r < 98 ? 'purple' : 'orange'
  const pool = STAMPS.filter((s) => s.rarity === rarity)
  return pool[Math.floor(Math.random() * pool.length)]
}

/* ---------- Quân trại ---------- */
export interface BuildingDef {
  key: 'tower' | 'mine' | 'camp'
  name: string
  emoji: string
  desc: string
  /** Loại tài nguyên tích lũy. */
  produces: 'coins' | 'gems' | 'materialStamps'
  buildCoins: number
  buildGems: number
}
/** 3 công trình: Tháp Năng Lượng đẻ xu, Mỏ Ngọc đẻ ngọc, Trại Tem đẻ tem Nguyên liệu. */
export const BUILDINGS: BuildingDef[] = [
  { key: 'tower', name: 'Tháp Năng Lượng', emoji: '🗼', desc: 'Tích xu theo thời gian.', produces: 'coins', buildCoins: 200, buildGems: 0 },
  { key: 'mine', name: 'Mỏ Ngọc Tím', emoji: '⛏️', desc: 'Tích ngọc theo thời gian.', produces: 'gems', buildCoins: 500, buildGems: 2 },
  { key: 'camp', name: 'Trại Tem', emoji: '🏕️', desc: 'Tích tem Nguyên liệu theo thời gian.', produces: 'materialStamps', buildCoins: 300, buildGems: 0 },
]
export const BUILDING_MAP: Record<string, BuildingDef> = Object.fromEntries(BUILDINGS.map((b) => [b.key, b]))
export const BUILDING_MAX_LEVEL = 5
/** Tốc độ tích theo cấp: xu/giờ, ngọc/giờ, tem/giờ. */
export function buildingRate(key: string, level: number): number {
  if (level <= 0) return 0
  if (key === 'tower') return 60 * level
  if (key === 'mine') return 1 + level
  return 1 / (5 - level * 0.5) // trại: cấp 1 = 1 tem/4.5h ... cấp 5 = 1 tem/2.5h
}
/** Tích tối đa: xu/ngọc 8 giờ, tem 3 tem. */
export function buildingCap(key: string, level: number): number {
  if (key === 'camp') return 3
  return buildingRate(key, level) * 8
}
/** Số tài nguyên đang chờ thu hoạch (chưa làm tròn), tính từ mốc thu hoạch trước. */
export function buildingPending(key: string, level: number, lastCollected: number, now: number): number {
  if (level <= 0) return 0
  const hours = Math.max(0, (now - lastCollected) / 3600000)
  return Math.min(buildingCap(key, level), buildingRate(key, level) * hours)
}
/** Giá nâng cấp lên `level` (level mới, từ 2 đến 5). */
export function buildingUpgradeCost(level: number): { coins: number; gems: number } {
  return { coins: 200 * level, gems: level >= 4 ? level - 3 : 0 }
}

/* ---------- Đấu trường giả lập ---------- */
export interface RivalDef {
  name: string
  title: string
  emoji: string
  team: EnemyTeamDef[]
  honour: number
  coins: number
}
const RIVAL_POOL: RivalDef[] = [
  { name: 'Bóng Ma Rừng', title: 'Tân thủ', emoji: '🌲', team: [{ key: 'thuy-binh', grade: 1 }, { key: 'hoa-tieu-quy', grade: 1 }, { key: 'loi-tinh-linh', grade: 1 }, { key: 'thuy-phap-su', grade: 1 }, { key: 'hoa-ky-si', grade: 1 }], honour: 10, coins: 60 },
  { name: 'Kỵ Sĩ Lửa', title: 'Lính mới', emoji: '🔥', team: [{ key: 'loi-lang', grade: 1 }, { key: 'bang-ve', grade: 1 }, { key: 'hoa-long', grade: 1 }, { key: 'loi-than', grade: 1 }, { key: 'thuy-phap-su', grade: 2 }], honour: 14, coins: 90 },
  { name: 'Nữ Hoàng Băng', title: 'Pháp sư', emoji: '❄️', team: [{ key: 'bang-ve', grade: 2 }, { key: 'hoa-long', grade: 2 }, { key: 'loi-than', grade: 2 }, { key: 'quy-vuc-sau', grade: 1 }, { key: 'phuong-hoang', grade: 1 }], honour: 18, coins: 130 },
  { name: 'Chúa Tể Sét', title: 'Cao thủ', emoji: '⚡', team: [{ key: 'quy-vuc-sau', grade: 2 }, { key: 'phuong-hoang', grade: 2 }, { key: 'loi-than', grade: 2 }, { key: 'hoa-long', grade: 2 }, { key: 'de-vuong-sam', grade: 1 }], honour: 22, coins: 180 },
  { name: 'Quỷ Vương', title: 'Bậc thầy', emoji: '👹', team: [{ key: 'de-vuong-sam', grade: 2 }, { key: 'quy-vuc-sau', grade: 2 }, { key: 'phuong-hoang', grade: 2 }, { key: 'loi-than', grade: 3 }, { key: 'hoa-long', grade: 3 }], honour: 26, coins: 240 },
  { name: 'Đế Vương Bóng Tối', title: 'Huyền thoại', emoji: '👑', team: [{ key: 'de-vuong-sam', grade: 3 }, { key: 'de-vuong-sam', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'loi-than', grade: 3 }, { key: 'hoa-long', grade: 3 }], honour: 30, coins: 320 },
]
/** 3 đối thủ mỗi ngày, xoay theo ngày để danh sách không trùng hoài. */
export function rivalsForDay(dateKey: string): RivalDef[] {
  let h = 0
  for (const c of dateKey) h = (h * 31 + c.charCodeAt(0)) % 997
  const start = h % RIVAL_POOL.length
  return [0, 1, 2].map((i) => RIVAL_POOL[(start + i) % RIVAL_POOL.length])
}
/** Mốc danh vọng: 50 và 100. Mốc 100 mở Tử Thần Trận (màn 8). */
export const HONOUR_MILESTONES: { at: number; coins: number; gems: number; chaos: number; label: string }[] = [
  { at: 50, coins: 300, gems: 5, chaos: 0, label: 'Mốc 50 danh vọng' },
  { at: 100, coins: 800, gems: 10, chaos: 2, label: 'Mốc 100 danh vọng · Mở Tử Thần Trận (màn 8)' },
]
export const HONOUR_TO_UNLOCK_STAGE8 = 100

/* ---------- Bảo hiểm mở gói (pity) ---------- */
/** Sau 9 gói không ra Tím/Cam, gói tiếp theo chắc chắn có 1 tem Tím/Cam. */
export const PITY_THRESHOLD = 9
export function rollRareStamp(): StampDef {
  const pool = STAMPS.filter((s) => s.rarity === 'purple' || s.rarity === 'orange')
  return pool[Math.floor(Math.random() * pool.length)]
}

/* ---------- Tự tạo tem ---------- */
export const CUSTOM_CREATE_COINS = 300
export const CUSTOM_MAX = 20
/** Chỉ số gốc theo độ hiếm cho tem tự tạo (trước nội tại lớp và bậc). */
export const CUSTOM_RARITY_STATS: Record<Rarity, { hp: number; atk: number; def: number; spd: number }> = {
  white: { hp: 240, atk: 40, def: 18, spd: 10 },
  green: { hp: 280, atk: 52, def: 20, spd: 11 },
  blue: { hp: 320, atk: 62, def: 24, spd: 12 },
  purple: { hp: 360, atk: 76, def: 26, spd: 13 },
  orange: { hp: 400, atk: 92, def: 30, spd: 15 },
}
export const CUSTOM_SKILL_MULT: Record<string, number> = {
  damage: 2.0, heal: 1.8, shield: 1.0, stun: 2.1, burn: 2.0, drain: 2.0,
}
export const CUSTOM_SKILL_DESC: Record<string, string> = {
  damage: 'Gây 2.0x sát thương.',
  heal: 'Hồi máu bản thân bằng 1.8x ATK.',
  shield: 'Tạo khiên bằng 1.0x ATK.',
  stun: 'Gây 2.1x sát thương, làm choáng 1 lượt.',
  burn: 'Gây 2.0x sát thương, đốt 2 lượt.',
  drain: 'Gây 2.0x sát thương, hồi 50% sát thương gây ra.',
}
export const CUSTOM_EMOJIS = ['🧙', '🧝', '🦸', '🧛', '🧞', '🦄', '🐲', '🦊', '🐺', '🦅', '🔥', '❄️', '⚡', '🌊', '🗡️', '🛡️', '🏹', '🔮', '💎', '👑', '😈', '👹', '🤖', '👽']
export const CUSTOM_GRADIENTS = ['from-sky-400 to-blue-700', 'from-orange-400 to-red-600', 'from-yellow-300 to-amber-500', 'from-violet-500 to-slate-800', 'from-emerald-400 to-teal-700', 'from-rose-400 to-orange-600']
/** Gộp tem gốc + tem tự tạo thành một bảng tra cứu. */
export function stampMapWith(customs: StampDef[]): Record<string, StampDef> {
  return { ...STAMP_MAP, ...Object.fromEntries(customs.map((s) => [s.key, s])) }
}
export function allStampsWith(customs: StampDef[]): StampDef[] {
  return [...STAMPS, ...customs]
}
