import type { Grade, Rarity, Role, SkillChannelKind, SkillEffect, SkillMeta, StampDef, Element, EquipBonus, EquipItem, EquipRarity, EquipSlot, EquippedPair } from '../game/types'

/**
 * 20 tem chiến đấu (19 tem người + Nữ Hoàng Băng Giá), không dùng art/tên của game gốc.
 * `quote` là câu nói độc quyền hiện chữ lớn trên banner khi tung chiêu (v43):
 * bậc thấp hài hài, càng VIP càng ngầu, tối đa khoảng 10 chữ để vừa banner.
 * Câu cửa miệng thật của user (14/12/2026): Triết — "im đi", "tào lao";
 * Khoa — "tui sao cũng được"; các tem của 2 người này biến tấu theo bậc
 * nhưng giữ câu cửa miệng. Nhân vật khác user sẽ cập nhật dần.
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
  { key: 'thuy-phap-su', name: 'Uyên Khóc Nhè', quote: 'Cho em xin cục nước đá!', element: 'water', role: 'human', rarity: 'green', emoji: '🧙', gradient: 'from-cyan-400 to-blue-600', art: 'placeholders/uyen-r.jpg', hp: 260, atk: 58, def: 18, spd: 11, skillName: 'Vòi Rồng Nước', skillDesc: 'Gây 2.0x sát thương hệ Nước.', skillEffect: 'damage', energyCost: 3, skillMult: 2.0, evolvedSkillName: 'Hải Thần Nộ', evolvedSkillDesc: 'Gây 2.6x sát thương hệ Nước, bỏ qua 50% thủ.', evolvedSkillEffect: 'damage', evolvedSkillMult: 2.6, evolvedEmoji: '🌊' },
  { key: 'hoa-long', name: 'Phương Chiến', quote: 'Em nghỉ là mình nên làm đơn giản thoi', element: 'fire', role: 'demon', rarity: 'blue', emoji: '🐉', gradient: 'from-orange-500 to-red-700', art: 'placeholders/phuong-sr.jpg', hp: 300, atk: 74, def: 20, spd: 12, skillName: 'Hơi Thở Rồng', skillDesc: 'Gây 2.3x sát thương và đốt 2 lượt.', skillEffect: 'burn', energyCost: 4, skillMult: 2.3, evolvedSkillName: 'Long Vương Diệm', evolvedSkillDesc: 'Gây 2.9x sát thương và đốt 3 lượt.', evolvedSkillEffect: 'burn', evolvedSkillMult: 2.9, evolvedEmoji: '🐲' },
  { key: 'loi-than', name: 'Khoa Hack Não', quote: 'Tui sao cũng được!', element: 'lightning', role: 'god', rarity: 'blue', emoji: '⚡', gradient: 'from-yellow-300 to-violet-600', art: 'placeholders/khoa-sr.jpg', hp: 280, atk: 70, def: 20, spd: 14, skillName: 'Sấm Thiên', skillDesc: 'Gây 2.2x sát thương và làm choáng 1 lượt.', skillEffect: 'stun', energyCost: 4, skillMult: 2.2, evolvedSkillName: 'Lôi Kiếp', evolvedSkillDesc: 'Gây 2.8x sát thương và choáng 1 lượt.', evolvedSkillEffect: 'stun', evolvedSkillMult: 2.8, evolvedEmoji: '🔱' },
  { key: 'quy-vuc-sau', name: 'Lũy Bất Tử', quote: 'Nay mọi người muốn uống gì?', element: 'water', role: 'demon', rarity: 'purple', emoji: '👹', gradient: 'from-violet-500 to-slate-800', art: 'placeholders/luy-ssr.jpg', hp: 330, atk: 80, def: 22, spd: 11, skillName: 'Hút Hồn', skillDesc: 'Chiêu 1 · 2⚡: gây 1.44x sát thương và hồi máu bằng 50% sát thương gây ra.', skillEffect: 'drain', energyCost: 4, skillMult: 2.0, evolvedSkillName: 'Vực Sâu Thôn Phệ', evolvedSkillDesc: 'Chiêu 1 · 2⚡: gây 1.87x sát thương, hồi 70% sát thương gây ra.', evolvedSkillEffect: 'drain', evolvedSkillMult: 2.6, element2: 'lightning', energyCost1: 2, skill2Name: 'Bất Tử Giật Điện', skill2Desc: 'Chiêu 2 · 4⚡ hệ Sét: gây 2.1x sát thương và choáng 1 lượt.', skill2Effect: 'stun', skill2Mult: 2.1, evolvedEmoji: '👿' },
  { key: 'phuong-hoang', name: 'Phương Ẩn Thân', quote: 'Ban đầu em có thiết kế như vầy đâu', element: 'fire', role: 'healer', rarity: 'purple', emoji: '🦅', gradient: 'from-rose-400 to-orange-600', art: 'placeholders/phuong-ssr-giau-mat.jpg', hp: 330, atk: 68, def: 24, spd: 13, skillName: 'Lửa Tái Sinh', skillDesc: 'Chiêu 1 · 2⚡: hồi máu bản thân bằng 1.37x ATK.', skillEffect: 'heal', energyCost: 4, skillMult: 1.9, evolvedSkillName: 'Phượng Hoàng Bất Tử', evolvedSkillDesc: 'Chiêu 1 · 2⚡: hồi máu bản thân bằng 1.87x ATK.', evolvedSkillEffect: 'heal', evolvedSkillMult: 2.6, element2: 'water', energyCost1: 2, skill2Name: 'Ẩn Thân Tắm Mát', skill2Desc: 'Chiêu 2 · 4⚡ hệ Nước: tạo khiên bằng 2.1x ATK.', skill2Effect: 'shield', skill2Mult: 2.1, evolvedEmoji: '🕊️' },
  { key: 'kiem-si-bang', name: 'Hòa Nổ', quote: 'Nhưng mà hồi nảy nó lỗi á!', element: 'water', role: 'human', rarity: 'green', emoji: '🗡️', gradient: 'from-sky-200 to-blue-600', art: 'placeholders/hoa-r.jpg', hp: 270, atk: 56, def: 20, spd: 12, skillName: 'Chém Băng', skillDesc: 'Gây 2.0x sát thương hệ Nước.', skillEffect: 'damage', energyCost: 3, skillMult: 2.0, evolvedSkillName: 'Băng Kiếm Vô Song', evolvedSkillDesc: 'Gây 2.6x sát thương hệ Nước.', evolvedSkillEffect: 'damage', evolvedSkillMult: 2.6, evolvedEmoji: '❄️' },
  { key: 'hoa-ho-ly', name: 'Huy Ăn Sập', quote: 'Hết tháng này em báo cáo!', element: 'fire', role: 'demon', rarity: 'green', emoji: '🦊', gradient: 'from-amber-400 to-rose-600', art: 'placeholders/huy-r.jpg', hp: 240, atk: 62, def: 15, spd: 15, skillName: 'Lửa Hồ Ly', skillDesc: 'Gây 1.9x sát thương và đốt 2 lượt.', skillEffect: 'burn', energyCost: 3, skillMult: 1.9, evolvedSkillName: 'Cửu Vĩ Hỏa', evolvedSkillDesc: 'Gây 2.5x sát thương và đốt 3 lượt.', evolvedSkillEffect: 'burn', evolvedSkillMult: 2.5, evolvedEmoji: '🧨' },
  { key: 'thuy-long', name: 'Trang Máu Chiến', quote: 'Thả tim ngón giữa!', element: 'water', role: 'god', rarity: 'blue', emoji: '🐋', gradient: 'from-cyan-400 to-blue-800', art: 'placeholders/trang-sr.jpg', hp: 400, atk: 52, def: 38, spd: 9, skillName: 'Sóng Thần', skillDesc: 'Gây 2.2x sát thương hệ Nước.', skillEffect: 'damage', energyCost: 3, skillMult: 2.2, evolvedSkillName: 'Hải Long Thần', evolvedSkillDesc: 'Gây 2.8x sát thương hệ Nước.', evolvedSkillEffect: 'damage', evolvedSkillMult: 2.8, evolvedEmoji: '🐳' },
  { key: 'loi-bao', name: 'Huy Gánh Team', quote: 'Anh Hậu ơi, xcsdf sdfsf werww', element: 'lightning', role: 'demon', rarity: 'blue', emoji: '🐆', gradient: 'from-yellow-300 to-orange-600', art: 'placeholders/huy-pham-sr.jpg', hp: 270, atk: 72, def: 18, spd: 16, skillName: 'Mỏ Sét', skillDesc: 'Gây 2.2x sát thương và làm choáng 1 lượt.', skillEffect: 'stun', energyCost: 4, skillMult: 2.2, evolvedSkillName: 'Ưng Thần Sét', evolvedSkillDesc: 'Gây 2.8x sát thương và choáng 1 lượt.', evolvedSkillEffect: 'stun', evolvedSkillMult: 2.8, evolvedEmoji: '🌩️' },
  { key: 'triet-huy-song-kiem', name: 'Triết Huy Song Kiếm', quote: 'Tối ngày AI AI!', element: 'fire', role: 'demon', rarity: 'orange', emoji: '⚔️', gradient: 'from-red-500 to-orange-600', art: 'placeholders/triet-huy-ur.jpg', hp: 395, atk: 95, def: 28, spd: 15, skillName: 'Song Kiếm Diệt Thế', skillDesc: 'Chiêu 1 · 3⚡: gây 2.02x sát thương hệ Lửa.', skillEffect: 'damage', energyCost: 5, skillMult: 2.8, evolvedSkillName: 'Song Kiếm Thần Uy', evolvedSkillDesc: 'Chiêu 1 · 3⚡: gây 2.45x sát thương hệ Lửa.', evolvedSkillEffect: 'damage', evolvedSkillMult: 3.4, element2: 'lightning', energyCost1: 3, skill2Name: 'Song Kiếm Chém Sét', skill2Desc: 'Chiêu 2 · 5⚡ hệ Sét: gây 3.0x sát thương hệ Sét.', skill2Effect: 'damage', skill2Mult: 3.0, evolvedEmoji: '🗡️' },
  { key: 'bang-ma', name: 'Khoa Boss', quote: 'Tui sao cũng được!', element: 'water', role: 'god', rarity: 'purple', emoji: '👻', gradient: 'from-slate-200 to-cyan-700', art: 'placeholders/khoa.jpg', hp: 380, atk: 70, def: 36, spd: 10, skillName: 'Bão Tuyết', skillDesc: 'Chiêu 1 · 3⚡: gây 1.84x sát thương và làm choáng 1 lượt.', skillEffect: 'stun', energyCost: 5, skillMult: 2.55, evolvedSkillName: 'Long Băng Vực', evolvedSkillDesc: 'Chiêu 1 · 3⚡: gây 2.27x sát thương và choáng 1 lượt.', evolvedSkillEffect: 'stun', evolvedSkillMult: 3.15, element2: 'fire', energyCost1: 3, skill2Name: 'Boss Nóng Tính', skill2Desc: 'Chiêu 2 · 5⚡ hệ Lửa: gây 2.8x sát thương và đốt 2 lượt.', skill2Effect: 'burn', skill2Mult: 2.6, evolvedEmoji: '🧊' },
  { key: 'thuy-than', name: 'Phương Top Server', quote: 'Anh Lũy, nay họp với bà Anna, anh nói gì với bả', element: 'water', role: 'god', rarity: 'orange', emoji: '🧜', gradient: 'from-cyan-300 to-indigo-700', art: 'placeholders/phuong-ur.jpg', hp: 410, atk: 95, def: 30, spd: 14, skillName: 'Đại Hồng Thủy', skillDesc: 'Chiêu 1 · 3⚡: gây 2.05x sát thương hệ Nước.', skillEffect: 'damage', energyCost: 5, skillMult: 2.85, evolvedSkillName: 'Thủy Thần Nộ', evolvedSkillDesc: 'Chiêu 1 · 3⚡: gây 2.48x sát thương hệ Nước.', evolvedSkillEffect: 'damage', evolvedSkillMult: 3.45, element2: 'lightning', energyCost1: 3, skill2Name: 'Top Giật Điện', skill2Desc: 'Chiêu 2 · 5⚡ hệ Sét: gây 2.6x sát thương và choáng 1 lượt.', skill2Effect: 'stun', skill2Mult: 2.6, evolvedEmoji: '🌊' },
  { key: 'cua-da', name: 'Phương Ngơ', quote: 'Ựmmm......ừm.........', element: 'water', role: 'tanker', rarity: 'white', emoji: '🦀', gradient: 'from-sky-300 to-slate-600', art: 'placeholders/phuong.jpg', hp: 350, atk: 36, def: 32, spd: 7, skillName: 'Vỏ Cứng', skillDesc: 'Tạo khiên bằng 90% ATK.', skillEffect: 'shield', energyCost: 2, skillMult: 0.9, evolvedSkillName: 'Vỏ Kim Cương', evolvedSkillDesc: 'Tạo khiên lớn bằng 1.4x ATK.', evolvedSkillEffect: 'shield', evolvedSkillMult: 1.4, evolvedEmoji: '🛡️' },
  { key: 'ong-vang', name: 'Huy Lag', quote: 'Hết tháng này em báo cáo!', element: 'lightning', role: 'demon', rarity: 'white', emoji: '🐝', gradient: 'from-yellow-300 to-amber-600', art: 'placeholders/huy.jpg', hp: 220, atk: 50, def: 12, spd: 16, skillName: 'Chích Độc', skillDesc: 'Gây 1.9x sát thương hệ Sét.', skillEffect: 'damage', energyCost: 2, skillMult: 1.9, evolvedSkillName: 'Ong Chúa Vàng', evolvedSkillDesc: 'Gây 2.5x sát thương hệ Sét.', evolvedSkillEffect: 'damage', evolvedSkillMult: 2.5, evolvedEmoji: '👑' },
  { key: 'ran-luc', name: 'Phương Ngủ Nướng', quote: 'Đi lazer hong?', element: 'water', role: 'demon', rarity: 'green', emoji: '🐍', gradient: 'from-emerald-400 to-green-700', art: 'placeholders/phuong-r.jpg', hp: 250, atk: 60, def: 16, spd: 13, skillName: 'Nọc Độc', skillDesc: 'Gây 1.9x sát thương và đốt 2 lượt.', skillEffect: 'burn', energyCost: 3, skillMult: 1.9, evolvedSkillName: 'Xà Vương Lục', evolvedSkillDesc: 'Gây 2.5x sát thương, đốt 3 lượt.', evolvedSkillEffect: 'burn', evolvedSkillMult: 2.5, evolvedEmoji: '🐉' },
  { key: 'gau-bang', name: 'Triết Bay', quote: 'Tào lao, im đi!', element: 'water', role: 'tanker', rarity: 'green', emoji: '🐻‍❄️', gradient: 'from-sky-200 to-cyan-700', art: 'placeholders/triet-r.jpg', hp: 390, atk: 42, def: 34, spd: 7, skillName: 'Vòng Băng', skillDesc: 'Tạo khiên bằng 1.05x ATK.', skillEffect: 'shield', energyCost: 3, skillMult: 1.05, evolvedSkillName: 'Gấu Bắc Cực', evolvedSkillDesc: 'Tạo khiên lớn bằng 1.7x ATK.', evolvedSkillEffect: 'shield', evolvedSkillMult: 1.7, evolvedEmoji: '❄️' },
  { key: 'hac-trang', name: 'Mi Slay', quote: 'Ê nha bà!', element: 'water', role: 'healer', rarity: 'blue', emoji: '🦢', gradient: 'from-slate-100 to-sky-400', art: 'placeholders/mi-sr.jpg', hp: 290, atk: 52, def: 20, spd: 14, skillName: 'Lông Vũ Hồi', skillDesc: 'Hồi máu bản thân bằng 2.2x ATK.', skillEffect: 'heal', energyCost: 3, skillMult: 2.2, evolvedSkillName: 'Hạc Tiên', evolvedSkillDesc: 'Hồi máu bản thân bằng 2.9x ATK.', evolvedSkillEffect: 'heal', evolvedSkillMult: 2.9, evolvedEmoji: '🕊️' },
  { key: 'ky-lan-bong-toi', name: 'Trang Queen', quote: 'Thả tim ngón giữa!', element: 'lightning', role: 'god', rarity: 'purple', emoji: '🦄', gradient: 'from-violet-500 to-slate-800', art: 'placeholders/trang-ssr.jpg', hp: 360, atk: 84, def: 26, spd: 14, skillName: 'Sừng Tối', skillDesc: 'Chiêu 1 · 2⚡: gây 1.73x sát thương hệ Sét.', skillEffect: 'damage', energyCost: 4, skillMult: 2.4, evolvedSkillName: 'Kỳ Lân Diệt Thế', evolvedSkillDesc: 'Chiêu 1 · 2⚡: gây 2.16x sát thương hệ Sét.', evolvedSkillEffect: 'damage', evolvedSkillMult: 3.0, element2: 'water', energyCost1: 2, skill2Name: 'Queen Tạt Nước', skill2Desc: 'Chiêu 2 · 4⚡ hệ Nước: gây 2.6x sát thương hệ Nước.', skill2Effect: 'damage', skill2Mult: 2.6, evolvedEmoji: '🌑' },
  { key: 'nu-hoang-bang', name: 'Nữ Hoàng Băng Giá', quote: 'Lạnh chưa?', element: 'water', role: 'god', rarity: 'purple', emoji: '❄️', gradient: 'from-sky-200 to-blue-800', art: 'placeholders/nu-hoang-bang-cover.jpg', artByRarity: { purple: 'placeholders/nu-hoang-bang-cover.jpg', orange: 'placeholders/nu-hoang-bang-cover-ur.jpg' }, animated: true, hp: 340, atk: 78, def: 25, spd: 12, skillName: 'Trận Pháp Băng Giá', skillDesc: 'Chiêu 1 · 2⚡: gây 1.76x sát thương hệ Nước và làm choáng 1 lượt.', skillEffect: 'stun', energyCost: 4, skillMult: 2.45, evolvedSkillName: 'Băng Vực Nữ Hoàng', evolvedSkillDesc: 'Chiêu 1 · 2⚡: gây 2.20x sát thương hệ Nước, choáng 1 lượt.', evolvedSkillEffect: 'stun', evolvedSkillMult: 3.05, element2: 'lightning', energyCost1: 2, skill2Name: 'Thánh Lôi Giáng Thế', skill2Desc: 'Chiêu 2 · 4⚡ hệ Sét: gây 2.3x sát thương hệ Sét và choáng 1 lượt.', skill2Effect: 'stun', skill2Mult: 2.3, evolvedEmoji: '👑' },
  { key: 'than-ho-loi', name: 'Triết Trùm Server', quote: 'Tào lao, im đi!', element: 'lightning', role: 'god', rarity: 'orange', emoji: '🐯', gradient: 'from-amber-300 to-orange-600', art: 'placeholders/triet-ur.jpg', hp: 410, atk: 94, def: 30, spd: 15, skillName: 'Gầm Sấm', skillDesc: 'Chiêu 1 · 3⚡: gây 1.94x sát thương, choáng 1 lượt.', skillEffect: 'stun', energyCost: 5, skillMult: 2.7, evolvedSkillName: 'Hổ Thần Sấm', evolvedSkillDesc: 'Chiêu 1 · 3⚡: gây 2.38x sát thương, choáng 1 lượt.', evolvedSkillEffect: 'stun', evolvedSkillMult: 3.3, element2: 'fire', energyCost1: 3, skill2Name: 'Trùm Nổ Tung', skill2Desc: 'Chiêu 2 · 5⚡ hệ Lửa: gây 2.6x sát thương và đốt 2 lượt.', skill2Effect: 'burn', skill2Mult: 2.8, evolvedEmoji: '⚡' },
]

export const STAMP_MAP: Record<string, StampDef> = Object.fromEntries(STAMPS.map((s) => [s.key, s]))

/* ---------- v100: nền tảng chỉ số chiêu cho chế độ 5v5 ----------
 * Mỗi tem có tốc độ đánh thường (đòn/giây) + chỉ số chiêu 1/chiêu 2:
 * mục tiêu/phạm vi, thời gian rặn chiêu, số đợt + thời gian duy trì
 * (channeling), miễn khống chế khi tung. Gán theo lớp/hệ/chiêu hiện có:
 * Tanker chậm mà trâu, Quỷ đánh nhanh, Thần chiêu diện rộng rặn lâu,
 * Hồi sức nhắm đồng đội yếu nhất/cả đội. Luật đầy đủ: docs/5v5-design.md.
 * Chế độ tuần tự hiện tại: tốc độ đánh làm tiêu chí phụ thứ tự lượt khi
 * Tốc bằng nhau; mục tiêu/rặn/channel chỉ hiển thị, chờ 5v5 (áp ngay sẽ
 * phá cân bằng tuần tự: hồi/khiên trúng dự bị thay vì tem đang đánh). */
export const SKILL_TARGET_LABEL: Record<SkillMeta['target'], string> = {
  'single-enemy': '1 mục tiêu',
  'multi-enemy': 'Nhiều mục tiêu',
  'all-enemy': 'Cả đội địch',
  'area-enemy': 'Vùng phạm vi',
  self: 'Bản thân',
  'weakest-ally': 'Đồng đội yếu nhất',
  'all-ally': 'Cả đội',
}
/** Nhãn phân loại chiêu nhiều đợt (v101) hiện trong chi tiết thẻ. */
export const SKILL_CHANNEL_LABEL: Record<SkillChannelKind, string> = {
  caster: 'Duy trì · bị ngắt mất đợt còn lại',
  deployed: 'Trận pháp tự hoạt động',
}
/** Phân loại chiêu nhiều đợt: trường khai báo thắng; thiếu (save cũ) thì
 *  suy theo phạm vi — chiêu vùng/cả đội địch là trận pháp tự hoạt động,
 *  chiêu 1/nhiều mục tiêu là tướng lao vào duy trì. */
export function channelKindOf(meta: SkillMeta): SkillChannelKind | undefined {
  if (!meta.hits || meta.hits <= 1) return undefined
  return meta.channelKind
    ?? (meta.target === 'area-enemy' || meta.target === 'all-enemy' ? 'deployed' : 'caster')
}
/** Khoảng cách giữa 2 đợt (giây): trường khai báo thắng; thiếu thì suy
 *  tổng thời gian hoạt động chia số đợt. */
export function hitIntervalOf(meta: SkillMeta): number | undefined {
  if (!meta.hits || meta.hits <= 1) return undefined
  return meta.hitInterval ?? (meta.channelTime ? meta.channelTime / meta.hits : undefined)
}
/** Hệ số sát thương mỗi đợt, suy từ tổng hệ số chiêu chia đều số đợt. */
export function hitMultOf(totalMult: number, meta: SkillMeta): number {
  return totalMult / Math.max(1, meta.hits ?? 1)
}
/** Tốc độ đánh thường (đòn/giây) của 20 tem. */
const ATK_SPEED_BY_KEY: Record<string, number> = {
  'thuy-phap-su': 1.0, 'hoa-long': 0.95, 'loi-than': 1.1, 'quy-vuc-sau': 0.9,
  'phuong-hoang': 1.05, 'kiem-si-bang': 1.1, 'hoa-ho-ly': 1.2, 'thuy-long': 0.75,
  'loi-bao': 1.25, 'triet-huy-song-kiem': 1.15, 'bang-ma': 0.85, 'thuy-than': 1.0,
  'cua-da': 0.7, 'ong-vang': 1.3, 'ran-luc': 1.05, 'gau-bang': 0.7,
  'hac-trang': 1.1, 'ky-lan-bong-toi': 1.1, 'than-ho-loi': 1.05, 'nu-hoang-bang': 0.95,
}
/** Chỉ số chiêu 1 (+ chiêu 2 nếu có) của 20 tem cho 5v5.
 *  Chiêu nhiều đợt (v101): lao vào chém/đánh liên tục/phun lửa là `caster`
 *  (Phương Chiến, Huy Ăn Sập, Triết Huy Song Kiếm cả 2 chiêu — tướng duy
 *  trì, bị khống chế mất đợt còn lại); bão/sóng/hồng thủy/vùng nổ là
 *  `deployed` (Trang Máu Chiến, Khoa Boss, Phương Top Server, Triết Trùm
 *  Server chiêu 2 — gọi ra là trận pháp tự hoạt động). */
const SKILL_META_BY_KEY: Record<string, { skill: SkillMeta; skill2?: SkillMeta }> = {
  'thuy-phap-su': { skill: { target: 'single-enemy', castTime: 0.6 } },
  'hoa-long': { skill: { target: 'area-enemy', castTime: 0.8, hits: 3, channelTime: 1.5, channelKind: 'caster', hitInterval: 0.5 } },
  'loi-than': { skill: { target: 'single-enemy', castTime: 0.5 } },
  'quy-vuc-sau': {
    skill: { target: 'single-enemy', castTime: 0.7 },
    skill2: { target: 'multi-enemy', castTime: 0.8, ccImmune: true },
  },
  'phuong-hoang': {
    skill: { target: 'all-ally', castTime: 0.9 },
    skill2: { target: 'weakest-ally', castTime: 0.6 },
  },
  'kiem-si-bang': { skill: { target: 'single-enemy', castTime: 0.4 } },
  'hoa-ho-ly': { skill: { target: 'single-enemy', castTime: 0.4, hits: 2, channelTime: 0.8, channelKind: 'caster', hitInterval: 0.4 } },
  'thuy-long': { skill: { target: 'all-enemy', castTime: 1.2, hits: 2, channelTime: 1.6, channelKind: 'deployed', hitInterval: 0.8, ccImmune: true } },
  'loi-bao': { skill: { target: 'single-enemy', castTime: 0.4 } },
  'triet-huy-song-kiem': {
    skill: { target: 'multi-enemy', castTime: 0.6, hits: 2, channelTime: 1.0, channelKind: 'caster', hitInterval: 0.5 },
    skill2: { target: 'multi-enemy', castTime: 0.7, hits: 3, channelTime: 1.4, channelKind: 'caster', hitInterval: 0.47, ccImmune: true },
  },
  'bang-ma': {
    skill: { target: 'all-enemy', castTime: 1.0, hits: 3, channelTime: 2.0, channelKind: 'deployed', hitInterval: 0.67, ccImmune: true },
    skill2: { target: 'area-enemy', castTime: 0.8 },
  },
  'thuy-than': {
    skill: { target: 'all-enemy', castTime: 1.1, hits: 3, channelTime: 2.0, channelKind: 'deployed', hitInterval: 0.67, ccImmune: true },
    skill2: { target: 'multi-enemy', castTime: 0.7 },
  },
  'cua-da': { skill: { target: 'self', castTime: 0.5, ccImmune: true } },
  'ong-vang': { skill: { target: 'single-enemy', castTime: 0.3 } },
  'ran-luc': { skill: { target: 'single-enemy', castTime: 0.5 } },
  'gau-bang': { skill: { target: 'weakest-ally', castTime: 0.7, ccImmune: true } },
  'hac-trang': { skill: { target: 'weakest-ally', castTime: 0.6 } },
  'ky-lan-bong-toi': {
    skill: { target: 'single-enemy', castTime: 0.5 },
    skill2: { target: 'area-enemy', castTime: 0.7 },
  },
  'nu-hoang-bang': {
    skill: { target: 'all-enemy', castTime: 1.0, hits: 3, channelTime: 2.0, channelKind: 'deployed', hitInterval: 0.67 },
    skill2: { target: 'multi-enemy', castTime: 0.8, ccImmune: true },
  },
  'than-ho-loi': {
    skill: { target: 'multi-enemy', castTime: 0.8 },
    skill2: { target: 'all-enemy', castTime: 1.0, hits: 2, channelTime: 1.6, channelKind: 'deployed', hitInterval: 0.8, ccImmune: true },
  },
}
/** Tốc độ đánh mặc định theo lớp + Tốc (tem tự tạo / tem chưa gán). */
export function defaultAtkSpeed(role: Role, spd: number): number {
  const base = { tanker: 0.75, healer: 1.05, demon: 1.15, god: 0.95, human: 1.0, material: 0.8 }[role]
  return Math.round(Math.min(1.4, Math.max(0.6, base + (spd - 11) * 0.01)) * 100) / 100
}
/** Tốc độ đánh thường của 1 tem (đòn/giây). */
export function atkSpeedOf(def: Pick<StampDef, 'key' | 'role' | 'spd' | 'atkSpeed'>): number {
  return def.atkSpeed ?? ATK_SPEED_BY_KEY[def.key] ?? defaultAtkSpeed(def.role, def.spd)
}
/** Chỉ số chiêu mặc định theo lớp + hiệu ứng (tem tự tạo, chiêu 2 mở khi
 *  tiến hóa lên SSR/UR): Hồi sức hồi đồng đội yếu nhất, Tanker khiên đồng
 *  đội yếu nhất, Thần đánh vùng, còn lại 1 mục tiêu/bản thân. */
export function defaultSkillMeta(role: Role, effect: SkillEffect, rarity: Rarity): SkillMeta {
  const target: SkillMeta['target'] = effect === 'heal'
    ? (role === 'healer' ? 'weakest-ally' : 'self')
    : effect === 'shield'
      ? (role === 'tanker' ? 'weakest-ally' : 'self')
      : role === 'god' ? 'area-enemy' : 'single-enemy'
  const castTime = ({ heal: 0.7, shield: 0.6, stun: 0.6, burn: 0.7, drain: 0.7, damage: 0.5 } as Record<SkillEffect, number>)[effect]
    + (rarity === 'purple' || rarity === 'orange' ? 0.2 : 0)
  return {
    target,
    castTime: Math.round(castTime * 10) / 10,
    ccImmune: role === 'tanker' || rarity === 'orange' ? true : undefined,
  }
}
/** Chỉ số chiêu 1/chiêu 2 của 1 tem cho 5v5 (bảng gán → trường riêng →
 *  mặc định theo lớp/hiệu ứng). */
export function skillMetaOf(def: StampDef, which: 1 | 2): SkillMeta {
  const table = SKILL_META_BY_KEY[def.key]
  const meta = which === 1
    ? def.skillMeta ?? table?.skill ?? defaultSkillMeta(def.role, def.skillEffect, def.rarity)
    : def.skill2Meta ?? table?.skill2
      ?? defaultSkillMeta(def.role, def.skill2Effect ?? def.skillEffect, def.rarity)
  // Chiêu nhiều đợt từ save cũ chưa có phân loại/khoảng đợt (v101): suy bổ
  // sung để hiển thị + engine 5v5 luôn đủ trường, không đổi save gốc.
  if (meta.hits && meta.hits > 1 && (!meta.channelKind || !meta.hitInterval)) {
    return { ...meta, channelKind: channelKindOf(meta), hitInterval: hitIntervalOf(meta) }
  }
  return meta
}

/* ---------- Kho câu nói theo nhân vật (v45) ----------
 * Thêm câu mới cho 1 người: chỉ cần thêm 1 dòng vào mảng của người đó trong
 * PERSON_QUOTES. Mọi tem của người đó tự dùng chung kho; mỗi lần tung chiêu
 * (kể cả kỹ năng thủ lĩnh và chiêu địch) bốc ngẫu nhiên 1 câu trong kho.
 * Huy Gánh Team là Huy Phạm (người riêng), Triết Huy Song Kiếm là nhân vật
 * riêng — 2 kho này không gộp với kho Huy/Triết. */
export const PERSON_QUOTES = {
  phuong: [
    'Ựmmm......ừm.........',
    'Đi lazer hong?',
    'Em nghỉ là mình nên làm đơn giản thoi',
    'Ban đầu em có thiết kế như vầy đâu',
    'Anh Lũy, nay họp với bà Anna, anh nói gì với bả',
  ],
  triet: ['Tào lao, im đi!'],
  khoa: ['Tui sao cũng được!'],
  luy: ['Nay mọi người muốn uống gì?'],
  huy: ['Hết tháng này em báo cáo!'],
  'huy-pham': ['Anh Hậu ơi, xcsdf sdfsf werww'],
  hoa: ['Nhưng mà hồi nảy nó lỗi á!'],
  mi: ['Ê nha bà!'],
  trang: ['Thả tim ngón giữa!'],
  uyen: ['Cho em xin cục nước đá!'],
  'triet-huy': ['Tối ngày AI AI!'],
} as const
export type PersonKey = keyof typeof PERSON_QUOTES
/** Tem nào thuộc nhân vật nào (tem không có trong bảng này dùng câu `quote` riêng của tem). */
export const STAMP_PERSON: Record<string, PersonKey> = {
  'hoa-long': 'phuong', 'phuong-hoang': 'phuong', 'thuy-than': 'phuong', 'cua-da': 'phuong', 'ran-luc': 'phuong',
  'gau-bang': 'triet', 'than-ho-loi': 'triet',
  'loi-than': 'khoa', 'bang-ma': 'khoa',
  'quy-vuc-sau': 'luy',
  'hoa-ho-ly': 'huy', 'ong-vang': 'huy',
  'loi-bao': 'huy-pham',
  'kiem-si-bang': 'hoa',
  'hac-trang': 'mi',
  'thuy-long': 'trang', 'ky-lan-bong-toi': 'trang',
  'thuy-phap-su': 'uyen',
  'triet-huy-song-kiem': 'triet-huy',
}

/** Kho câu mặc định cho tem tự tạo, theo hệ (v45: 3 câu mỗi hệ). */
export const DEFAULT_ELEMENT_QUOTE_POOLS: Record<Element, string[]> = {
  water: ['Sóng nước, cuốn phăng tất cả!', 'Thủy triều đã tới, đừng đứng đó nữa!', 'Nước lặng thì sâu, sóng này thì đau!'],
  fire: ['Ngọn lửa này không thể tắt!', 'Cháy lên đi, đừng có nguội giữa chừng!', 'Lửa đã nhóm, giờ tới lượt ngươi!'],
  lightning: ['Sấm sét, xé toạc bầu trời!', 'Nghe tiếng sấm chưa? Tới rồi đó!', 'Một tia sét thôi, đủ sáng cả sân!'],
}
/** Câu nói mặc định cho tem tự tạo / tem cũ chưa có `quote`, theo hệ (v43). */
export const DEFAULT_ELEMENT_QUOTES: Record<Element, string> = {
  water: DEFAULT_ELEMENT_QUOTE_POOLS.water[0],
  fire: DEFAULT_ELEMENT_QUOTE_POOLS.fire[0],
  lightning: DEFAULT_ELEMENT_QUOTE_POOLS.lightning[0],
}

/** Kho câu của 1 tem: theo nhân vật nếu có, tem tự tạo theo hệ,
 *  tem còn lại dùng câu `quote` riêng của tem. */
export function quotePoolForStamp(def: Pick<StampDef, 'key' | 'element' | 'quote' | 'isCustom'>): string[] {
  const person = STAMP_PERSON[def.key]
  if (person) return [...PERSON_QUOTES[person]]
  if (def.isCustom) return [...DEFAULT_ELEMENT_QUOTE_POOLS[def.element]]
  return [def.quote?.trim() || DEFAULT_ELEMENT_QUOTES[def.element]]
}
/** Bốc ngẫu nhiên 1 câu trong kho (chỉ để hiển thị banner, không vào log/verify). */
export function randomQuoteFromPool(pool: readonly string[]): string {
  return pool[Math.floor(Math.random() * pool.length)] ?? ''
}
export function randomQuoteForStamp(def: Pick<StampDef, 'key' | 'element' | 'quote' | 'isCustom'>): string {
  return randomQuoteFromPool(quotePoolForStamp(def))
}

/** Câu nói đầu kho của 1 tem (dùng khi cần 1 câu cố định, không bốc ngẫu nhiên). */
export function quoteForStamp(def: Pick<StampDef, 'key' | 'element' | 'quote' | 'isCustom'>): string {
  return quotePoolForStamp(def)[0]
}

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
/** Khắc hệ v38: 1,3 / 0,8 (trước 1,4 / 0,7 — chênh 2,0 lần quá gắt, xem balance-audit-v38.md §6.2). */
export function elementMult(att: Element, def: Element): number {
  if (att === def) return 1
  if (att === 'water' && def === 'fire') return 1.3
  if (att === 'fire' && def === 'lightning') return 1.3
  if (att === 'lightning' && def === 'water') return 1.3
  return 0.8
}

/** Hệ số bậc ghép v38: 1 / 1,45 / 2,0 (trước 1 / 1,5 / 2,2 — bậc nuốt độ hiếm, audit §6.2). */
export function gradeMult(grade: Grade): number {
  return grade === 3 ? 2.0 : grade === 2 ? 1.45 : 1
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
  /** Hệ số HP/Công của địch đầu game (v44): giảm dần theo màn để người mới
   *  thắng nhanh hơn, từ màn 20 trở đi = 1 (giữ nguyên đường cong v38). */
  enemyHpMult?: number
  enemyAtkMult?: number
  /** Cường hóa của đội địch (v38: địch cuối game có cường hóa theo chương). */
  enhance?: number
  /** Đội địch đã tiến hóa (v38: boss từ màn 50). */
  evolved?: boolean
  /** Sự kiện hằng ngày, không tính vào tiến trình mở màn. */
  event?: 'siege'
  map: { x: number; y: number }; icon: string
}
/* ---------- Rừng huyền bí (v102, đợt 3 theo cơ chế gốc) ----------
 * Khu cày nguyên liệu riêng: 5 tầng độ khó tăng dần, mở dần theo màn đã
 * qua, giới hạn lượt vào mỗi ngày. Thắng nhận Ngọc nguyên liệu (tem Ngọc
 * để hiến/ép/tiến hóa bậc) + bình cường hóa (điểm ép tem) + xu. Đội hình
 * dùng đội đang chọn, trận dùng engine tuần tự hiện tại. */
export const FOREST_DAILY_LIMIT = 5
/** Điểm kinh nghiệm 1 bình cường hóa khi ép vào tem (mọi hệ, miễn phí xu). */
export const ENHANCE_BOTTLE_POINTS = 60
export interface ForestFloorDef {
  id: number; name: string; desc: string
  /** Qua màn này thì mở tầng. */
  unlockStage: number
  team: EnemyTeamDef[]; enhance: number; evolved?: boolean
  enemyHpMult: number; enemyAtkMult: number
  rewardCoins: number
  /** Ngọc nguyên liệu nhận được: key tem Ngọc -> số lượng. */
  rewardMaterials: Record<string, number>
  rewardBottles: number
}
export const FOREST_FLOORS: ForestFloorDef[] = [
  { id: 1, name: 'Tầng 1 · Bìa Rừng Sương', desc: 'Quái rừng yếu, hợp đội mới.', unlockStage: 1,
    team: [{ key: 'cua-da', grade: 1 }, { key: 'ong-vang', grade: 1 }, { key: 'ran-luc', grade: 1 }, { key: 'thuy-phap-su', grade: 1 }, { key: 'gau-bang', grade: 1 }],
    enhance: 0, enemyHpMult: 0.55, enemyAtkMult: 0.7, rewardCoins: 120,
    rewardMaterials: { 'ngoc-nuoc': 1, 'ngoc-lua': 1 }, rewardBottles: 1 },
  { id: 2, name: 'Tầng 2 · Suối Ngọc', desc: 'Ngọc Nước và Ngọc Sét dồi dào.', unlockStage: 4,
    team: [{ key: 'thuy-long', grade: 2 }, { key: 'loi-bao', grade: 1 }, { key: 'hac-trang', grade: 1 }, { key: 'kiem-si-bang', grade: 2 }, { key: 'hoa-ho-ly', grade: 2 }],
    enhance: 2, enemyHpMult: 0.8, enemyAtkMult: 0.85, rewardCoins: 220,
    rewardMaterials: { 'ngoc-nuoc': 2, 'ngoc-set': 1 }, rewardBottles: 2 },
  { id: 3, name: 'Tầng 3 · Hang Lửa Ngủ', desc: 'Ngọc Lửa và bình cường hóa khá.', unlockStage: 8,
    team: [{ key: 'hoa-long', grade: 2 }, { key: 'hoa-ho-ly', grade: 3 }, { key: 'loi-than', grade: 2 }, { key: 'quy-vuc-sau', grade: 1 }, { key: 'ran-luc', grade: 3 }],
    enhance: 4, enemyHpMult: 0.95, enemyAtkMult: 0.95, rewardCoins: 360,
    rewardMaterials: { 'ngoc-lua': 2, 'ngoc-set': 1, 'ngoc-hon-mang': 1 }, rewardBottles: 3 },
  { id: 4, name: 'Tầng 4 · Rừng Cổ Thụ', desc: 'Quái cổ thụ giữ Ngọc Hỗn Mang.', unlockStage: 14,
    team: [{ key: 'nu-hoang-bang', grade: 2 }, { key: 'thuy-than', grade: 1 }, { key: 'ky-lan-bong-toi', grade: 2 }, { key: 'loi-than', grade: 3 }, { key: 'hac-trang', grade: 3 }],
    enhance: 6, enemyHpMult: 1.05, enemyAtkMult: 1.0, rewardCoins: 550,
    rewardMaterials: { 'ngoc-nuoc': 2, 'ngoc-lua': 2, 'ngoc-hon-mang': 2 }, rewardBottles: 4 },
  { id: 5, name: 'Tầng 5 · Lõi Rừng Huyền Bí', desc: 'Sâu nhất rừng, thưởng lớn nhất.', unlockStage: 20,
    team: [{ key: 'than-ho-loi', grade: 2 }, { key: 'triet-huy-song-kiem', grade: 2 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'phuong-hoang', grade: 3 }, { key: 'hoa-long', grade: 3 }],
    enhance: 8, evolved: true, enemyHpMult: 1.1, enemyAtkMult: 1.05, rewardCoins: 850,
    rewardMaterials: { 'ngoc-nuoc': 2, 'ngoc-lua': 2, 'ngoc-set': 2, 'ngoc-hon-mang': 3 }, rewardBottles: 6 },
]
/** Lượt vào rừng còn lại hôm nay. */
export function forestRunsLeft(forestDate: string | null, forestUsed: number, today: string): number {
  return forestDate === today ? Math.max(0, FOREST_DAILY_LIMIT - forestUsed) : FOREST_DAILY_LIMIT
}
const HAND_STAGES: StageDef[] = [
  { id: 1, name: 'Màn 1 · Rừng Sương', team: [{ key: 'cua-da', grade: 1 }, { key: 'ong-vang', grade: 1 }, { key: 'kiem-si-bang', grade: 1 }, { key: 'thuy-phap-su', grade: 1 }, { key: 'gau-bang', grade: 1 }], rewardCoins: 80, rewardGems: 1, map: { x: 18, y: 72 }, icon: '🌲' },
  { id: 2, name: 'Màn 2 · Hang Lửa', team: [{ key: 'hoa-ho-ly', grade: 1 }, { key: 'thuy-long', grade: 1 }, { key: 'hoa-long', grade: 1 }, { key: 'loi-than', grade: 1 }, { key: 'thuy-phap-su', grade: 2 }], rewardCoins: 120, rewardGems: 1, map: { x: 38, y: 52 }, icon: '🔥' },
  { id: 3, name: 'Màn 3 · Tháp Sét', team: [{ key: 'thuy-long', grade: 2 }, { key: 'hoa-long', grade: 2 }, { key: 'loi-than', grade: 2 }, { key: 'quy-vuc-sau', grade: 1 }, { key: 'phuong-hoang', grade: 1 }], rewardCoins: 180, rewardGems: 2, map: { x: 58, y: 62 }, icon: '⚡' },
  { id: 4, name: 'Lũy Bất Tử', team: [{ key: 'quy-vuc-sau', grade: 2 }, { key: 'phuong-hoang', grade: 2 }, { key: 'loi-than', grade: 2 }, { key: 'hoa-long', grade: 2 }, { key: 'than-ho-loi', grade: 1 }], rewardCoins: 260, rewardGems: 2, map: { x: 74, y: 38 }, icon: '👹' },
  { id: 5, name: 'Màn 5 · Thành Lửa', team: [{ key: 'than-ho-loi', grade: 2 }, { key: 'quy-vuc-sau', grade: 2 }, { key: 'phuong-hoang', grade: 2 }, { key: 'loi-than', grade: 3 }, { key: 'hoa-long', grade: 3 }], rewardCoins: 400, rewardGems: 4, materialReward: { chaos: 1 }, map: { x: 86, y: 58 }, icon: '🌋' },
  { id: 6, name: 'Màn 6 · Rừng Huyền Bí', team: [{ key: 'thuy-long', grade: 3 }, { key: 'hoa-long', grade: 3 }, { key: 'loi-than', grade: 3 }, { key: 'quy-vuc-sau', grade: 2 }, { key: 'phuong-hoang', grade: 3 }], rewardCoins: 550, rewardGems: 5, materialReward: { water: 2, fire: 1, lightning: 1, chaos: 1 }, map: { x: 55, y: 28 }, icon: '🌲' },
  { id: 7, name: 'Màn 7 · Chinh Phạt Huyền Thoại', team: [{ key: 'than-ho-loi', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'phuong-hoang', grade: 3 }, { key: 'loi-than', grade: 3 }, { key: 'hoa-long', grade: 3 }], rewardCoins: 750, rewardGems: 6, materialReward: { water: 2, fire: 2, lightning: 2, chaos: 2 }, map: { x: 76, y: 20 }, icon: '⚔️' },
  { id: 10, name: 'Màn 10 · Cánh Đồng Gió', team: [{ key: 'cua-da', grade: 2 }, { key: 'ong-vang', grade: 2 }, { key: 'kiem-si-bang', grade: 1 }, { key: 'hoa-ho-ly', grade: 1 }, { key: 'loi-bao', grade: 1 }], rewardCoins: 500, rewardGems: 4, materialReward: { water: 1, fire: 1 }, map: { x: 10, y: 44 }, icon: '🌾' },
  { id: 11, name: 'Khoa Boss', team: [{ key: 'bang-ma', grade: 2 }, { key: 'thuy-long', grade: 2 }, { key: 'kiem-si-bang', grade: 2 }, { key: 'ong-vang', grade: 2 }, { key: 'hac-trang', grade: 3 }], rewardCoins: 650, rewardGems: 5, materialReward: { water: 2, lightning: 1 }, map: { x: 24, y: 18 }, icon: '💎' },
  { id: 12, name: 'Phương Top Server', team: [{ key: 'loi-bao', grade: 3 }, { key: 'thuy-than', grade: 1 }, { key: 'loi-than', grade: 3 }, { key: 'than-ho-loi', grade: 2 }, { key: 'hoa-long', grade: 3 }], rewardCoins: 800, rewardGems: 6, materialReward: { lightning: 2, chaos: 1 }, map: { x: 36, y: 82 }, icon: '⛅' },
  { id: 13, name: 'Khoa Boss', team: [{ key: 'bang-ma', grade: 3 }, { key: 'thuy-long', grade: 3 }, { key: 'thuy-than', grade: 2 }, { key: 'hac-trang', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }], rewardCoins: 1000, rewardGems: 7, materialReward: { water: 2, fire: 1, chaos: 1 }, map: { x: 64, y: 86 }, icon: '🏰' },
  { id: 14, name: 'Khoa Boss', team: [{ key: 'thuy-than', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'bang-ma', grade: 3 }, { key: 'thuy-long', grade: 3 }, { key: 'than-ho-loi', grade: 3 }], rewardCoins: 1300, rewardGems: 10, materialReward: { water: 2, chaos: 2 }, boss: true, map: { x: 86, y: 82 }, icon: '👑' },
  { id: 15, name: 'Phương Ngơ', team: [{ key: 'cua-da', grade: 1 }, { key: 'ong-vang', grade: 1 }, { key: 'ran-luc', grade: 1 }, { key: 'gau-bang', grade: 1 }, { key: 'hac-trang', grade: 1 }], rewardCoins: 520, rewardGems: 4, materialReward: { water: 1, fire: 1 }, map: { x: 14, y: 60 }, icon: '🌫️' },
  { id: 16, name: 'Màn 16 · Sa Mạc Lửa', team: [{ key: 'loi-than', grade: 1 }, { key: 'hoa-ho-ly', grade: 2 }, { key: 'hoa-long', grade: 2 }, { key: 'loi-bao', grade: 2 }, { key: 'cua-da', grade: 2 }], rewardCoins: 580, rewardGems: 4, materialReward: { fire: 2, lightning: 1 }, map: { x: 32, y: 36 }, icon: '🏜️' },
  { id: 17, name: 'Khoa Boss', team: [{ key: 'ky-lan-bong-toi', grade: 1 }, { key: 'quy-vuc-sau', grade: 2 }, { key: 'bang-ma', grade: 2 }, { key: 'loi-than', grade: 2 }, { key: 'thuy-long', grade: 2 }], rewardCoins: 650, rewardGems: 5, materialReward: { water: 1, lightning: 2, chaos: 1 }, map: { x: 48, y: 74 }, icon: '🕳️' },
  { id: 18, name: 'Phương Top Server', team: [{ key: 'hac-trang', grade: 2 }, { key: 'than-ho-loi', grade: 1 }, { key: 'thuy-than', grade: 2 }, { key: 'triet-huy-song-kiem', grade: 2 }, { key: 'phuong-hoang', grade: 2 }], rewardCoins: 720, rewardGems: 5, materialReward: { water: 2, fire: 1, lightning: 2 }, map: { x: 68, y: 44 }, icon: '🌤️' },
  { id: 19, name: 'Phương Top Server', team: [{ key: 'than-ho-loi', grade: 2 }, { key: 'ky-lan-bong-toi', grade: 2 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'thuy-than', grade: 3 }], rewardCoins: 1000, rewardGems: 8, materialReward: { chaos: 3 }, boss: true, map: { x: 88, y: 66 }, icon: '👑' },
  { id: 9, name: 'Sự kiện · Chinh Phạt Siêu Siêu Hiếm', team: [{ key: 'than-ho-loi', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'loi-than', grade: 3 }, { key: 'hoa-long', grade: 3 }], rewardCoins: 800, rewardGems: 10, materialReward: { chaos: 2 }, boss: true, event: 'siege', map: { x: 50, y: 88 }, icon: '🎁' },
  { id: 8, name: 'Màn 8 · Tử Thần Trận (Boss)', team: [{ key: 'than-ho-loi', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'loi-than', grade: 3 }, { key: 'hoa-long', grade: 3 }], rewardCoins: 1000, rewardGems: 8, materialReward: { chaos: 3 }, boss: true, map: { x: 92, y: 36 }, icon: '💀' },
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
 *  đội địch xáo từ 20 tem bằng hạt giống = id màn, bậc tăng dần theo màn,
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
export const RARITY_RANK: Record<Rarity, number> = { white: 0, green: 1, blue: 2, purple: 3, orange: 4 }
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

/* ---------- Cân bằng v38: đường cong độ khó + thưởng (balance-audit-v38.md §6.3) ----------
 * Đội địch dựng theo điểm sức mạnh mục tiêu tăng đều (màn 1 ≈800 → boss 70 ≈9.800),
 * boss ×1,3 chỉ số ở màn 8/14/19/30/40/50/60/70 (bỏ boss màn 20), địch có cường hóa
 * theo chương và boss từ màn 50 tiến hóa. Tên màn/bản đồ/ngọc giữ như cũ; đội địch,
 * thưởng xu và đá lấy theo quy tắc dưới đây. Cày lại màn đã qua: 30% xu, không ngọc/đá
 * (xem applyBattleResult). */
export const BOSS_STAGES = new Set([8, 14, 19, 30, 40, 50, 60, 70])
const HAND_REWARD_COINS: Record<number, number> = {
  1: 150, 2: 180, 3: 220, 4: 280, 5: 360, 6: 450, 7: 550, 8: 800,
  10: 500, 11: 650, 12: 700, 13: 850, 14: 1200, 15: 650, 16: 750, 17: 850, 18: 950, 19: 1400,
}
/** Thưởng xu qua màn lần đầu. Màn 20–70: 900 + 35×(id−20), boss ×1,4. */
export function stageRewardCoins(id: number, boss: boolean, event?: string): number {
  if (event) return 800
  if (HAND_REWARD_COINS[id] !== undefined) return HAND_REWARD_COINS[id]
  const base = 900 + 35 * (id - 20)
  return boss ? Math.round(base * 1.4) : base
}
/** Cường hóa đội địch theo đoạn màn: 20–29 +3 · 30–39 +5 · 40–49 +7 · 50–59 +9 · 60–70 +10. */
export function stageEnhance(id: number): number {
  if (id >= 60) return 10
  if (id >= 50) return 9
  if (id >= 40) return 7
  if (id >= 30) return 5
  if (id >= 20) return 3
  return 0
}
/** Đội địch v38 theo từng màn (sinh theo điểm mục tiêu Phụ lục B của audit, sai số ±5%;
 *  mỗi đội tối đa 1 hồi + 1 khiên + 2 choáng, ít nhất 2 hệ). Màn 9 là sự kiện Chinh Phạt,
 *  đội ngang boss màn 8 và khóa tới khi qua màn 7. */
// GENERATED_TEAMS_START
const GENERATED_TEAMS: Record<number, EnemyTeamDef[]> = {
  1: [{ key: 'ran-luc', grade: 1 }, { key: 'ong-vang', grade: 1 }, { key: 'cua-da', grade: 1 }, { key: 'thuy-phap-su', grade: 1 }, { key: 'ong-vang', grade: 1 }], // chỉnh tay: đội khởi đầu thắng được ngay
  2: [{ key: 'thuy-phap-su', grade: 1 }, { key: 'kiem-si-bang', grade: 1 }, { key: 'hoa-ho-ly', grade: 1 }, { key: 'ran-luc', grade: 1 }, { key: 'gau-bang', grade: 1 }],
  3: [{ key: 'ong-vang', grade: 1 }, { key: 'thuy-phap-su', grade: 1 }, { key: 'ran-luc', grade: 1 }, { key: 'hac-trang', grade: 1 }, { key: 'thuy-long', grade: 2 }],
  4: [{ key: 'hac-trang', grade: 1 }, { key: 'loi-bao', grade: 1 }, { key: 'ong-vang', grade: 2 }, { key: 'gau-bang', grade: 2 }, { key: 'hoa-long', grade: 2 }],
  5: [{ key: 'ran-luc', grade: 1 }, { key: 'loi-than', grade: 1 }, { key: 'cua-da', grade: 2 }, { key: 'hoa-long', grade: 2 }, { key: 'hac-trang', grade: 2 }],
  6: [{ key: 'gau-bang', grade: 1 }, { key: 'ky-lan-bong-toi', grade: 1 }, { key: 'loi-than', grade: 2 }, { key: 'ong-vang', grade: 2 }, { key: 'bang-ma', grade: 2 }],
  7: [{ key: 'hoa-long', grade: 1 }, { key: 'quy-vuc-sau', grade: 1 }, { key: 'loi-than', grade: 2 }, { key: 'ky-lan-bong-toi', grade: 2 }, { key: 'hac-trang', grade: 2 }],
  8: [{ key: 'ong-vang', grade: 2 }, { key: 'kiem-si-bang', grade: 2 }, { key: 'cua-da', grade: 2 }, { key: 'loi-than', grade: 2 }, { key: 'hac-trang', grade: 2 }],
  9: [{ key: 'ong-vang', grade: 2 }, { key: 'hoa-ho-ly', grade: 2 }, { key: 'hoa-long', grade: 2 }, { key: 'gau-bang', grade: 2 }, { key: 'hac-trang', grade: 2 }],
  10: [{ key: 'hoa-ho-ly', grade: 2 }, { key: 'ong-vang', grade: 3 }, { key: 'cua-da', grade: 2 }, { key: 'kiem-si-bang', grade: 3 }, { key: 'quy-vuc-sau', grade: 2 }],
  11: [{ key: 'cua-da', grade: 1 }, { key: 'hoa-ho-ly', grade: 1 }, { key: 'quy-vuc-sau', grade: 2 }, { key: 'phuong-hoang', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  12: [{ key: 'ong-vang', grade: 2 }, { key: 'phuong-hoang', grade: 1 }, { key: 'cua-da', grade: 3 }, { key: 'hoa-long', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }],
  13: [{ key: 'kiem-si-bang', grade: 2 }, { key: 'ong-vang', grade: 3 }, { key: 'thuy-than', grade: 2 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'than-ho-loi', grade: 3 }],
  14: [{ key: 'ran-luc', grade: 2 }, { key: 'kiem-si-bang', grade: 2 }, { key: 'thuy-long', grade: 2 }, { key: 'gau-bang', grade: 3 }, { key: 'bang-ma', grade: 3 }],
  15: [{ key: 'triet-huy-song-kiem', grade: 1 }, { key: 'thuy-long', grade: 2 }, { key: 'kiem-si-bang', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }],
  16: [{ key: 'phuong-hoang', grade: 1 }, { key: 'loi-than', grade: 3 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }],
  17: [{ key: 'ong-vang', grade: 3 }, { key: 'loi-bao', grade: 3 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }],
  18: [{ key: 'thuy-long', grade: 3 }, { key: 'phuong-hoang', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'than-ho-loi', grade: 3 }],
  19: [{ key: 'hoa-ho-ly', grade: 2 }, { key: 'hoa-long', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 2 }, { key: 'quy-vuc-sau', grade: 2 }, { key: 'than-ho-loi', grade: 3 }],
  20: [{ key: 'thuy-long', grade: 2 }, { key: 'triet-huy-song-kiem', grade: 2 }, { key: 'hoa-long', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  21: [{ key: 'thuy-phap-su', grade: 3 }, { key: 'gau-bang', grade: 3 }, { key: 'phuong-hoang', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'than-ho-loi', grade: 3 }],
  22: [{ key: 'ky-lan-bong-toi', grade: 2 }, { key: 'hac-trang', grade: 3 }, { key: 'thuy-long', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  23: [{ key: 'ong-vang', grade: 1 }, { key: 'thuy-long', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }],
  24: [{ key: 'thuy-long', grade: 2 }, { key: 'hoa-ho-ly', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }],
  25: [{ key: 'loi-bao', grade: 3 }, { key: 'hoa-long', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }],
  26: [{ key: 'kiem-si-bang', grade: 2 }, { key: 'thuy-long', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }],
  27: [{ key: 'gau-bang', grade: 3 }, { key: 'phuong-hoang', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }],
  28: [{ key: 'phuong-hoang', grade: 3 }, { key: 'thuy-long', grade: 3 }, { key: 'nu-hoang-bang', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'than-ho-loi', grade: 3 }],
  29: [{ key: 'phuong-hoang', grade: 3 }, { key: 'thuy-long', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }],
  30: [{ key: 'loi-bao', grade: 2 }, { key: 'phuong-hoang', grade: 2 }, { key: 'hoa-long', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }],
  31: [{ key: 'hac-trang', grade: 2 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'bang-ma', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }],
  32: [{ key: 'hoa-long', grade: 3 }, { key: 'thuy-than', grade: 2 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'than-ho-loi', grade: 3 }],
  33: [{ key: 'phuong-hoang', grade: 3 }, { key: 'thuy-long', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'than-ho-loi', grade: 3 }],
  34: [{ key: 'phuong-hoang', grade: 3 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'than-ho-loi', grade: 3 }],
  35: [{ key: 'phuong-hoang', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'than-ho-loi', grade: 3 }],
  36: [{ key: 'ky-lan-bong-toi', grade: 3 }, { key: 'bang-ma', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }],
  37: [{ key: 'phuong-hoang', grade: 3 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'than-ho-loi', grade: 3 }],
  38: [{ key: 'phuong-hoang', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'than-ho-loi', grade: 3 }],
  39: [{ key: 'phuong-hoang', grade: 3 }, { key: 'bang-ma', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }],
  40: [{ key: 'loi-than', grade: 2 }, { key: 'hac-trang', grade: 3 }, { key: 'thuy-long', grade: 2 }, { key: 'ky-lan-bong-toi', grade: 2 }, { key: 'than-ho-loi', grade: 2 }],
  41: [{ key: 'gau-bang', grade: 3 }, { key: 'than-ho-loi', grade: 2 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }],
  42: [{ key: 'thuy-long', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 2 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'than-ho-loi', grade: 2 }, { key: 'thuy-than', grade: 3 }],
  43: [{ key: 'than-ho-loi', grade: 1 }, { key: 'phuong-hoang', grade: 2 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  44: [{ key: 'hoa-long', grade: 3 }, { key: 'than-ho-loi', grade: 2 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  45: [{ key: 'ky-lan-bong-toi', grade: 2 }, { key: 'phuong-hoang', grade: 2 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  46: [{ key: 'phuong-hoang', grade: 3 }, { key: 'thuy-long', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }],
  47: [{ key: 'phuong-hoang', grade: 2 }, { key: 'than-ho-loi', grade: 2 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  48: [{ key: 'loi-bao', grade: 3 }, { key: 'thuy-long', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  49: [{ key: 'phuong-hoang', grade: 3 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  50: [{ key: 'hac-trang', grade: 2 }, { key: 'phuong-hoang', grade: 2 }, { key: 'loi-bao', grade: 2 }, { key: 'loi-than', grade: 2 }, { key: 'thuy-long', grade: 2 }],
  51: [{ key: 'bang-ma', grade: 1 }, { key: 'quy-vuc-sau', grade: 2 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  52: [{ key: 'phuong-hoang', grade: 3 }, { key: 'than-ho-loi', grade: 2 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  53: [{ key: 'hoa-long', grade: 3 }, { key: 'loi-bao', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  54: [{ key: 'loi-bao', grade: 3 }, { key: 'thuy-long', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'than-ho-loi', grade: 2 }, { key: 'thuy-than', grade: 3 }],
  55: [{ key: 'triet-huy-song-kiem', grade: 2 }, { key: 'quy-vuc-sau', grade: 2 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  56: [{ key: 'loi-bao', grade: 3 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  57: [{ key: 'hoa-long', grade: 3 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'than-ho-loi', grade: 3 }],
  58: [{ key: 'loi-bao', grade: 3 }, { key: 'thuy-long', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }],
  59: [{ key: 'hoa-long', grade: 3 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 2 }],
  60: [{ key: 'hac-trang', grade: 2 }, { key: 'phuong-hoang', grade: 2 }, { key: 'thuy-long', grade: 2 }, { key: 'loi-bao', grade: 2 }, { key: 'thuy-than', grade: 2 }],
  61: [{ key: 'loi-bao', grade: 3 }, { key: 'hoa-long', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }],
  62: [{ key: 'phuong-hoang', grade: 3 }, { key: 'thuy-than', grade: 2 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }],
  63: [{ key: 'phuong-hoang', grade: 3 }, { key: 'nu-hoang-bang', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }],
  64: [{ key: 'kiem-si-bang', grade: 3 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 2 }],
  65: [{ key: 'thuy-long', grade: 2 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }],
  66: [{ key: 'thuy-long', grade: 2 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }],
  67: [{ key: 'phuong-hoang', grade: 3 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }],
  68: [{ key: 'loi-bao', grade: 3 }, { key: 'ky-lan-bong-toi', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }],
  69: [{ key: 'thuy-long', grade: 2 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'than-ho-loi', grade: 3 }, { key: 'thuy-than', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }],
  70: [{ key: 'hac-trang', grade: 3 }, { key: 'phuong-hoang', grade: 2 }, { key: 'thuy-long', grade: 2 }, { key: 'hoa-long', grade: 2 }, { key: 'ky-lan-bong-toi', grade: 2 }],
}
// GENERATED_TEAMS_END
/** Hệ số giảm sức mạnh địch đầu game (v44), đo bằng engine thật với đội khởi đầu:
 *  HP giảm mạnh hơn Công để rút ngắn trận; boss 8/14/19 giảm ít hơn màn thường
 *  quanh nó để vẫn còn thử thách; nối dần về 1,0 ở màn 20 (không hụt/bậc ngược).
 *  Màn 9 là sự kiện hằng ngày, giảm ngang màn 10. */
const EARLY_ENEMY_MULT: Record<number, { hp: number; atk: number }> = {
  1: { hp: 0.46, atk: 0.65 }, 2: { hp: 0.48, atk: 0.66 }, 3: { hp: 0.50, atk: 0.68 },
  4: { hp: 0.52, atk: 0.70 }, 5: { hp: 0.54, atk: 0.72 }, 6: { hp: 0.57, atk: 0.74 },
  7: { hp: 0.60, atk: 0.76 }, 8: { hp: 0.68, atk: 0.81 }, 9: { hp: 0.64, atk: 0.79 },
  10: { hp: 0.64, atk: 0.79 }, 11: { hp: 0.67, atk: 0.81 }, 12: { hp: 0.70, atk: 0.83 },
  13: { hp: 0.73, atk: 0.85 }, 14: { hp: 0.80, atk: 0.90 }, 15: { hp: 0.76, atk: 0.87 },
  16: { hp: 0.80, atk: 0.90 }, 17: { hp: 0.84, atk: 0.92 }, 18: { hp: 0.88, atk: 0.94 },
  19: { hp: 0.92, atk: 0.97 },
}
export function stageEnemyMult(id: number): { hp: number; atk: number } {
  return EARLY_ENEMY_MULT[id] ?? { hp: 1, atk: 1 }
}
function applyStageBalance(stage: StageDef): StageDef {
  const boss = stage.event ? true : BOSS_STAGES.has(stage.id)
  const mult = stageEnemyMult(stage.id)
  return {
    ...stage,
    team: GENERATED_TEAMS[stage.id] ?? stage.team,
    boss,
    enemyHpMult: mult.hp,
    enemyAtkMult: mult.atk,
    enhance: stage.event ? 0 : stageEnhance(stage.id),
    evolved: boss && stage.id >= 50,
    rewardCoins: stageRewardCoins(stage.id, boss, stage.event),
    // Từ màn 5: mỗi màn 1 đá mỗi hệ, boss thêm 2 đá hỗn mang.
    materialReward: stage.event
      ? stage.materialReward
      : stage.id >= 5
        ? { water: 1, fire: 1, lightning: 1, ...(boss ? { chaos: 2 } : {}) }
        : undefined,
  }
}

/** Toàn bộ màn: 19 màn viết tay + 51 màn sinh tự động (20–70), đã áp cân bằng v38. */
export const STAGES: StageDef[] = [...HAND_STAGES, ...buildLaterStages()].map(applyStageBalance)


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
  { id: 'a-enhance-10', label: 'Cường hóa tối đa', desc: 'Nâng 1 tem lên cấp 10.', rewardCoins: 300, rewardGems: 3 },
  { id: 'a-evolve', label: 'Tiến hóa đầu tiên', desc: 'Tiến hóa 1 tem.', rewardCoins: 200, rewardGems: 2 },
]

export const PACK_COST = 100
/** Tỉ lệ mở 1 lượt trong gói tem: 12% ra tem Nguyên liệu (3% mỗi loại), còn lại ra tem chiến đấu. */
export function rollPackItem(): { kind: 'stamp'; def: StampDef } | { kind: 'material'; def: MaterialStampDef } {
  if (Math.random() < 0.12) return { kind: 'material', def: MATERIAL_STAMPS[Math.floor(Math.random() * MATERIAL_STAMPS.length)] }
  return { kind: 'stamp', def: rollPackStamp() }
}

/** Tỉ lệ mở tem: trắng 50%, xanh lá 30%, xanh dương 12%, tím 5%, cam 3%.
 *  Cam 2% -> 3% từ v38: thêm 2 tem UR (pool 3 -> 5) làm loãng bản sao để ghép bậc,
 *  tăng tỉ lệ để tốc độ ghép UR giữ như cũ. */
export function rollPackStamp(): StampDef {
  const r = Math.random() * 100
  const rarity: Rarity = r < 50 ? 'white' : r < 80 ? 'green' : r < 92 ? 'blue' : r < 97 ? 'purple' : 'orange'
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
  { name: 'Bóng Ma Rừng', title: 'Tân thủ', emoji: '🌲', team: [{ key: 'cua-da', grade: 1 }, { key: 'ong-vang', grade: 1 }, { key: 'kiem-si-bang', grade: 1 }, { key: 'thuy-phap-su', grade: 1 }, { key: 'gau-bang', grade: 1 }], honour: 10, coins: 60 },
  { name: 'Kỵ Sĩ Lửa', title: 'Lính mới', emoji: '🔥', team: [{ key: 'hoa-ho-ly', grade: 1 }, { key: 'thuy-long', grade: 1 }, { key: 'hoa-long', grade: 1 }, { key: 'loi-than', grade: 1 }, { key: 'thuy-phap-su', grade: 2 }], honour: 14, coins: 90 },
  { name: 'Nữ Hoàng Băng', title: 'Pháp sư', emoji: '❄️', team: [{ key: 'thuy-long', grade: 2 }, { key: 'hoa-long', grade: 2 }, { key: 'loi-than', grade: 2 }, { key: 'quy-vuc-sau', grade: 1 }, { key: 'nu-hoang-bang', grade: 1 }], honour: 18, coins: 130 },
  { name: 'Lũy Bất Tử', title: 'Cao thủ', emoji: '⚡', team: [{ key: 'quy-vuc-sau', grade: 2 }, { key: 'phuong-hoang', grade: 2 }, { key: 'loi-than', grade: 2 }, { key: 'hoa-long', grade: 2 }, { key: 'than-ho-loi', grade: 1 }], honour: 22, coins: 180 },
  { name: 'Quỷ Vương', title: 'Bậc thầy', emoji: '👹', team: [{ key: 'than-ho-loi', grade: 2 }, { key: 'quy-vuc-sau', grade: 2 }, { key: 'phuong-hoang', grade: 2 }, { key: 'loi-than', grade: 3 }, { key: 'hoa-long', grade: 3 }], honour: 26, coins: 240 },
  { name: 'Ma Đế Bóng Tối', title: 'Huyền thoại', emoji: '👑', team: [{ key: 'than-ho-loi', grade: 3 }, { key: 'triet-huy-song-kiem', grade: 3 }, { key: 'quy-vuc-sau', grade: 3 }, { key: 'loi-than', grade: 3 }, { key: 'hoa-long', grade: 3 }], honour: 30, coins: 320 },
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

/** Quà tân thủ (v39): mở 1 lần duy nhất khi đăng nhập lần đầu, ra ngẫu nhiên
 *  1 tem SR (xanh dương) hoặc SSR (tím), tỉ lệ chia đều 50/50; trong mỗi bậc
 *  chọn đều 1 tem. */
export function rollNewbieGift(): StampDef {
  const rarity: Rarity = Math.random() < 0.5 ? 'blue' : 'purple'
  const pool = STAMPS.filter((s) => s.rarity === rarity)
  return pool[Math.floor(Math.random() * pool.length)]
}

/* ---------- Tự tạo tem: ngân sách điểm (v38, balance-audit-v38.md §7) ----------
 * Người chơi tự chọn ảnh/hệ/lớp/hiệu ứng chiêu và chia điểm vào HP/Công/Thủ,
 * nhưng tổng điểm bị chặn theo bậc: Điểm = HP/3,2 + Công×1,7 + Thủ×1,9 tính trên
 * chỉ số SAU nội tại lớp (số nhìn thấy trong trận) — tem tự tạo lưu thẳng chỉ số
 * đó (isCustom) nên lớp không cộng thêm chỉ số miễn phí. Ngân sách ≈92% điểm
 * trung vị tem mẫu cùng bậc: cấu hình tối ưu nhất vẫn chỉ ngang tem mẫu tốt. */
export const CUSTOM_MAX = 20
export const CUSTOM_SPD_MIN = 7
export interface CustomBudget {
  /** Tổng điểm tối đa. */
  points: number
  hp: [number, number]; atk: [number, number]; def: [number, number]
  spdCap: number
  /** Chi phí năng lượng cố định theo bậc. */
  energyCost: number
  /** Được chọn cost thấp hơn (SR 3, SSR 4) nhưng trần hệ số kỹ năng −0,2. */
  altEnergyCost?: number
  /** Giá tạo 1 tem / mua thêm 1 bản sao để ghép bậc (xu). */
  price: number
}
export const CUSTOM_BUDGET: Record<Rarity, CustomBudget> = {
  white: { points: 172, hp: [180, 330], atk: [28, 50], def: [10, 32], spdCap: 14, energyCost: 2, price: 300 },
  green: { points: 200, hp: [210, 380], atk: [36, 62], def: [12, 34], spdCap: 15, energyCost: 3, price: 600 },
  blue: { points: 232, hp: [240, 420], atk: [42, 72], def: [14, 40], spdCap: 15, energyCost: 4, altEnergyCost: 3, price: 1200 },
  purple: { points: 288, hp: [270, 430], atk: [52, 86], def: [16, 38], spdCap: 14, energyCost: 5, altEnergyCost: 4, price: 2500 },
  orange: { points: 316, hp: [300, 450], atk: [64, 98], def: [18, 36], spdCap: 16, energyCost: 5, price: 5000 },
}
/** Trần hệ số kỹ năng theo hiệu ứng × bậc (chiêu tiến hóa = trần + 0,6). */
export const CUSTOM_SKILL_CAP: Record<SkillEffect, Record<Rarity, number>> = {
  damage: { white: 1.9, green: 2.0, blue: 2.2, purple: 2.4, orange: 2.7 },
  stun: { white: 1.9, green: 2.1, blue: 2.2, purple: 2.4, orange: 2.7 },
  burn: { white: 1.8, green: 1.9, blue: 2.2, purple: 2.3, orange: 2.5 },
  drain: { white: 1.7, green: 1.8, blue: 1.9, purple: 1.9, orange: 2.1 },
  heal: { white: 1.9, green: 1.9, blue: 1.9, purple: 1.8, orange: 1.9 },
  shield: { white: 0.85, green: 1.0, blue: 1.35, purple: 1.4, orange: 1.5 },
}
/** Điểm của một bộ chỉ số (sau nội tại lớp). */
export function customPoints(hp: number, atk: number, def: number): number {
  return hp / 3.2 + atk * 1.7 + def * 1.9
}
/** Trần hệ số kỹ năng thực tế, đã trừ 0,2 nếu chọn energyCost thấp hơn mặc định của bậc. */
export function customSkillCap(effect: SkillEffect, rarity: Rarity, energyCost: number): number {
  const cap = CUSTOM_SKILL_CAP[effect][rarity]
  return energyCost < CUSTOM_BUDGET[rarity].energyCost ? Math.round((cap - 0.2) * 100) / 100 : cap
}
/** Mô tả kỹ năng tem tự tạo theo hiệu ứng + hệ số đã chọn. */
export function customSkillDesc(effect: SkillEffect, mult: number, evolved = false): string {
  const m = `${mult.toFixed(2).replace(/0$/, '')}x`
  switch (effect) {
    case 'damage': return `Gây ${m} sát thương.`
    case 'heal': return `Hồi máu bản thân bằng ${m} ATK.`
    case 'shield': return `Tạo khiên bằng ${m} ATK.`
    case 'stun': return `Gây ${m} sát thương, làm choáng 1 lượt.`
    case 'burn': return `Gây ${m} sát thương, đốt ${evolved ? 3 : 2} lượt.`
    case 'drain': return `Gây ${m} sát thương, hồi ${evolved ? 70 : 50}% sát thương gây ra.`
  }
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

/* ---------- v97: Cường hóa ăn tem + tiến hóa lên bậc (cơ chế game gốc) ----------
 * Cường hóa: ép tem khác (hoặc tem Ngọc nguyên liệu) vào tem chính để nhận
 * điểm kinh nghiệm; cùng hệ +50% điểm, bậc nguyên liệu càng cao điểm càng
 * nhiều, lớp Tanker/Quỷ nhỉnh hơn. Đủ điểm thì lên cấp cường hóa (+7%/cấp
 * như cũ, tối đa +10), điểm thừa tràn sang cấp tiếp theo. Cách cường hóa
 * xu + đá và hiến Ngọc cũ vẫn giữ song song.
 * Tiến hóa lên bậc: tem cường hóa tối đa +10, tốn Ngọc nguyên liệu theo hệ
 * + Ngọc Hỗn Mang + xu (+ ngọc ở bậc cao) thì lên bậc độ hiếm thật
 * (N→R→SR→SSR→UR), không xác suất thất bại. Giữ nguyên sao ghép, cấp
 * cường hóa và trang bị; chỉ số nhân theo hệ số bậc; lên SSR/UR mở hệ phụ
 * + chiêu 2 nếu tem gốc chưa có. Bậc đã tiến hóa lưu theo key tem
 * (`rarityUp` trong save) và áp vào mọi bản của tem đó qua effectiveDef. */
export const NEXT_RARITY: Partial<Record<Rarity, Rarity>> = { white: 'green', green: 'blue', blue: 'purple', purple: 'orange' }
/** Hệ số chỉ số theo bậc độ hiếm (chuẩn hóa theo chỉ số trung bình từng bậc
 *  của roster hiện tại): mỗi bậc lên nhân thêm ~16–17%. */
export const RARITY_STAT_MULT: Record<Rarity, number> = { white: 1, green: 1.16, blue: 1.34, purple: 1.56, orange: 1.82 }
/** Điểm cần để lên cấp cường hóa tiếp theo từ `level` (0→1: 30 … 9→10: 210). */
export function enhanceXpNeeded(level: number): number {
  return level >= ENHANCE_MAX ? 0 : 30 + 20 * level
}
/** Điểm kinh nghiệm 1 tem nguyên liệu cho tem chính (chưa tính phí xu). */
export function feedPoints(main: Pick<StampDef, 'element'>, fodder: Pick<StampDef, 'element' | 'role' | 'rarity'>, fodderGrade: Grade): number {
  const base = { white: 10, green: 18, blue: 32, purple: 55, orange: 90 }[fodder.rarity]
  const gradeBonus = fodderGrade === 3 ? 4.5 : fodderGrade === 2 ? 2.2 : 1
  const roleBonus = fodder.role === 'tanker' || fodder.role === 'demon' ? 1.25 : 1
  const elementBonus = fodder.element === main.element ? 1.5 : 1
  return Math.round(base * gradeBonus * roleBonus * elementBonus)
}
/** Điểm khi ép 1 tem Ngọc nguyên liệu: cùng hệ 40, Hỗn Mang 55, khác hệ 25. */
export function feedMaterialPoints(main: Pick<StampDef, 'element'>, mat: MaterialStampDef): number {
  if (mat.materialElement === 'chaos') return 55
  return mat.materialElement === main.element ? 40 : 25
}
/** Phí xu mỗi tem nguyên liệu ép vào (tem Ngọc miễn phí như hiến cũ có phí riêng). */
export const FEED_COINS_PER_STAMP = 10
export interface RarityEvolveCost { coins: number; gems: number; matSame: number; matChaos: number }
/** Chi phí tiến hóa LÊN bậc đích: Ngọc cùng hệ + Ngọc Hỗn Mang + xu (+ ngọc). */
export const RARITY_EVOLVE_COST: Partial<Record<Rarity, RarityEvolveCost>> = {
  green: { coins: 300, gems: 0, matSame: 3, matChaos: 1 },
  blue: { coins: 800, gems: 0, matSame: 5, matChaos: 2 },
  purple: { coins: 2000, gems: 5, matSame: 8, matChaos: 3 },
  orange: { coins: 5000, gems: 15, matSame: 12, matChaos: 5 },
}
/** Hệ phụ gán khi tem lên SSR/UR mà gốc chưa có: hệ mà hệ chính khắc
 *  (Nước→Lửa, Lửa→Sét, Sét→Nước) để chiêu 2 đánh vào điểm yếu của địch
 *  khắc hệ chính. */
const SECOND_ELEMENT: Record<Element, Element> = { water: 'fire', fire: 'lightning', lightning: 'water' }
const SECOND_SKILL_NAME: Record<Element, string> = { water: 'Thủy Triều Song Hệ', fire: 'Hỏa Diệm Song Hệ', lightning: 'Lôi Đình Song Hệ' }
/**
 * Đường dẫn ảnh của tem ở 1 bậc độ hiếm (v97). Quy ước đặt tên file để user
 * tự đẩy ảnh lên repo sau: `public/placeholders/<key>-<bậc>.jpg` với bậc
 * viết thường n/r/sr/ssr/ur — vd Phương Chiến (key hoa-long) lên SSR thì
 * thêm file `public/placeholders/hoa-long-ssr.jpg`, lên UR thêm
 * `hoa-long-ur.jpg`. Muốn đường dẫn khác thì khai báo `artByRarity` trong
 * data của tem. Chưa có file thì UI tự rơi về ảnh hiện tại, không vỡ hình.
 */

/**
 * Hoạt ảnh tem (v115, mẫu user chốt): 1 tem có ảnh bìa tĩnh
 * `placeholders/<key>-cover.jpg` (danh sách/roster) + 3 GIF
 * `<key>-idle.gif` / `<key>-attack.gif` / `<key>-skill.gif`
 * (chi tiết thẻ + trận), dạng VIP thêm hậu tố `-ur` trước đuôi file.
 * Tem chưa có bộ GIF trả undefined, UI dùng ảnh bìa.
 */
export type StampAnimKind = 'idle' | 'attack' | 'skill'
/** Đánh dấu tem có bộ GIF bằng cờ `animated: true` ngay trong dữ liệu tem
 *  (v134) — thêm tem mới chỉ cần gắn cờ + đặt đủ 3 GIF theo quy ước. */
const ANIMATED_STAMPS = new Set(STAMPS.filter((s) => s.animated).map((s) => s.key))
export function hasAnimatedArt(key: string): boolean {
  return ANIMATED_STAMPS.has(key)
}
export function animatedArtPath(key: string, rarity: Rarity, kind: StampAnimKind): string | undefined {
  if (!ANIMATED_STAMPS.has(key)) return undefined
  return `placeholders/${key}-${kind}${rarity === 'orange' ? '-ur' : ''}.gif`
}

export function rarityArtPath(def: Pick<StampDef, 'key' | 'art' | 'artByRarity' | 'isCustom'>, rarity: Rarity): string | undefined {
  if (def.artByRarity?.[rarity]) return def.artByRarity[rarity]
  if (def.isCustom || !def.art) return def.art
  return `placeholders/${def.key}-${RANK_LABEL[rarity].toLowerCase()}.jpg`
}
/**
 * Tem ở bậc độ hiếm đã tiến hóa: chỉ số nhân theo tỉ lệ hệ số bậc (tem tự
 * tạo kẹp trong ngân sách điểm của bậc mới), lên SSR/UR mở hệ phụ + chiêu 2
 * theo lớp (Tanker khiên, Hồi sức hồi máu, Quỷ đốt, Thần choáng, Người sát
 * thương). Ảnh đổi sang ảnh bậc mới theo quy ước rarityArtPath, kèm
 * `artFallback` là ảnh hiện tại để chưa có file vẫn hiện ảnh cũ.
 * Bậc đích không cao hơn bậc gốc thì trả nguyên def.
 */
export function effectiveDef(def: StampDef, rarityUp?: Rarity): StampDef {
  if (!rarityUp || RARITY_RANK[rarityUp] <= RARITY_RANK[def.rarity]) return def
  let ratio = RARITY_STAT_MULT[rarityUp] / RARITY_STAT_MULT[def.rarity]
  if (def.isCustom) {
    // Tem tự tạo: không vượt ngân sách điểm của bậc đích.
    ratio = Math.min(ratio, CUSTOM_BUDGET[rarityUp].points / CUSTOM_BUDGET[def.rarity].points)
  }
  const tierArt = rarityArtPath(def, rarityUp)
  const out: StampDef = {
    ...def,
    rarity: rarityUp,
    hp: Math.round(def.hp * ratio),
    atk: Math.round(def.atk * ratio),
    def: Math.round(def.def * ratio),
    art: tierArt,
    artFallback: tierArt && tierArt !== def.art ? def.art : undefined,
  }
  if ((rarityUp === 'purple' || rarityUp === 'orange') && !out.skill2Name) {
    const element2 = SECOND_ELEMENT[def.element]
    const ur = rarityUp === 'orange'
    const effect: SkillEffect = def.role === 'tanker' ? 'shield'
      : def.role === 'healer' ? 'heal'
      : def.role === 'demon' ? 'burn'
      : def.role === 'god' ? 'stun' : 'damage'
    const mult = effect === 'shield' ? (ur ? 1.8 : 1.6)
      : effect === 'heal' ? (ur ? 2.0 : 1.8)
      : (ur ? 2.6 : 2.4)
    const energyCost = Math.max(def.energyCost ?? 3, ur ? 5 : 4)
    out.element2 = element2
    out.energyCost = energyCost
    out.energyCost1 = energyCost - 2
    out.skill2Name = SECOND_SKILL_NAME[element2]
    out.skill2Effect = effect
    out.skill2Mult = mult
    // v100: chiêu 2 mở khi tiến hóa cũng có đủ chỉ số 5v5 theo lớp/hiệu ứng.
    out.skill2Meta = defaultSkillMeta(def.role, effect, rarityUp)
    out.skill2Desc = `Chiêu 2 · ${energyCost}⚡ hệ ${ELEMENT_LABEL[element2]}: ${customSkillDesc(effect, mult)}`
  }
  return out
}
/** Bảng tra cứu tem đã áp bậc tiến hóa (v97) — dùng khắp UI/trận đấu. */
export function stampMapWithRarity(customs: StampDef[], rarityUp: Record<string, Rarity> | undefined): Record<string, StampDef> {
  const map = stampMapWith(customs)
  if (!rarityUp) return map
  for (const [key, rarity] of Object.entries(rarityUp)) {
    if (map[key]) map[key] = effectiveDef(map[key], rarity)
  }
  return map
}
export function allStampsWithRarity(customs: StampDef[], rarityUp: Record<string, Rarity> | undefined): StampDef[] {
  return allStampsWith(customs).map((d) => effectiveDef(d, rarityUp?.[d.key]))
}

/* ---------- Trang bị (v41): 2 ô/tem, bonus khống chế trần ~+12% ----------
 * Mỗi tem (theo key, gồm tem tự tạo) gắn tối đa 1 Vũ khí (+Công) + 1 Giáp
 * (+HP/Thủ). Bonus theo bậc + cấp cường hóa (0..5):
 *   thường 3% · hiếm 6% · sử thi 9%, mỗi cấp +0,6% → trần Vũ khí sử thi +5
 *   = +12% Công; Giáp sử thi +5 = +12% HP, +9,6% Thủ (Thủ nhận 80% mức).
 * Trần này cố ý thấp hơn 1 cấp ghép bậc (×1,45) và ngang ~1,7 cấp cường hóa
 * tem (+7%/cấp): trang bị tầm trung (hiếm +2 ≈ +7,2%) chỉ nhích tỉ lệ thắng
 * vài điểm % (đã mô phỏng), không trivial hóa đường cong 70 màn v38.
 * Nguồn: thưởng qua boss lần đầu (chắc chắn 1 món), hộp trang bị ở cửa hàng
 * ngọc (70% hiếm / 30% sử thi), rương ngày 25% ra món thường/hiếm.
 * Cường hóa trang bị bằng xu (+ đá Hỗn Mang từ cấp 3). Bán món thừa lấy xu. */
export const EQUIP_ENHANCE_MAX = 5
export const EQUIP_INVENTORY_MAX = 60
export const EQUIP_SLOT_LABEL: Record<EquipSlot, string> = { weapon: 'Vũ khí', armor: 'Giáp' }
export const EQUIP_SLOT_ICON: Record<EquipSlot, string> = { weapon: '⚔️', armor: '🛡️' }
export const EQUIP_RARITY_LABEL: Record<EquipRarity, string> = { common: 'Thường', rare: 'Hiếm', epic: 'Sử thi' }
export const EQUIP_RARITY_COLOR: Record<EquipRarity, string> = { common: '#cbd5e1', rare: '#38bdf8', epic: '#c084fc' }
const EQUIP_BASE_PCT: Record<EquipRarity, number> = { common: 0.03, rare: 0.06, epic: 0.09 }
/** Tên hiển thị của 1 món trang bị theo ô + bậc. */
export function equipName(item: Pick<EquipItem, 'slot' | 'rarity'>): string {
  const names: Record<EquipSlot, Record<EquipRarity, string>> = {
    weapon: { common: 'Kiếm Gỗ', rare: 'Kiếm Bạc', epic: 'Kiếm Thần' },
    armor: { common: 'Giáp Da', rare: 'Giáp Bạc', epic: 'Giáp Thần' },
  }
  return names[item.slot][item.rarity]
}
/** Bonus của 1 món trang bị (tỉ lệ cộng vào chỉ số). */
export function equipItemBonus(item: Pick<EquipItem, 'slot' | 'rarity' | 'level'>): EquipBonus {
  const pct = EQUIP_BASE_PCT[item.rarity] + Math.min(EQUIP_ENHANCE_MAX, Math.max(0, item.level)) * 0.006
  return item.slot === 'weapon'
    ? { atkPct: pct, hpPct: 0, defPct: 0 }
    : { atkPct: 0, hpPct: pct, defPct: pct * 0.8 }
}
/** Tổng bonus của cặp trang bị đang gắn (theo id) tra trong kho. */
export function equipBonusFor(pair: EquippedPair | undefined, inventory: EquipItem[]): EquipBonus {
  const out: EquipBonus = { atkPct: 0, hpPct: 0, defPct: 0 }
  if (!pair) return out
  for (const slot of ['weapon', 'armor'] as EquipSlot[]) {
    const item = inventory.find((i) => i.id === pair[slot] && i.slot === slot)
    if (!item) continue
    const b = equipItemBonus(item)
    out.atkPct += b.atkPct; out.hpPct += b.hpPct; out.defPct += b.defPct
  }
  return out
}
/** Bonus từ cặp món đã chụp sẵn trong snapshot online (không cần kho). */
export function equipBonusFromPair(pair: { weapon?: EquipItem; armor?: EquipItem } | undefined): EquipBonus {
  const out: EquipBonus = { atkPct: 0, hpPct: 0, defPct: 0 }
  if (!pair) return out
  for (const slot of ['weapon', 'armor'] as EquipSlot[]) {
    const item = pair[slot]
    if (!item || item.slot !== slot) continue
    const b = equipItemBonus(item)
    out.atkPct += b.atkPct; out.hpPct += b.hpPct; out.defPct += b.defPct
  }
  return out
}
/** Giá cường hóa trang bị từ `level` lên level+1. */
export function equipEnhanceCost(level: number): { coins: number; chaos: number } {
  return { coins: [60, 100, 160, 240, 360][level] ?? 360, chaos: level >= 3 ? 1 : 0 }
}
/** Xu nhận khi bán 1 món trang bị thừa. */
export function equipSellCoins(item: Pick<EquipItem, 'rarity' | 'level'>): number {
  return { common: 30, rare: 80, epic: 200 }[item.rarity] + item.level * 40
}
/** Roll 1 món trang bị ngẫu nhiên (ô 50/50) theo bảng tỉ lệ bậc truyền vào. */
export function rollEquip(weights: Partial<Record<EquipRarity, number>>): { slot: EquipSlot; rarity: EquipRarity } {
  const slot: EquipSlot = Math.random() < 0.5 ? 'weapon' : 'armor'
  const total = (weights.common ?? 0) + (weights.rare ?? 0) + (weights.epic ?? 0)
  let r = Math.random() * (total || 1)
  for (const rarity of ['common', 'rare', 'epic'] as EquipRarity[]) {
    r -= weights[rarity] ?? 0
    if (r < 0) return { slot, rarity }
  }
  return { slot, rarity: 'common' }
}
/** Bậc trang bị thưởng khi qua boss lần đầu: boss đầu hiếm, boss cuối sử thi. */
export function bossEquipWeights(stageId: number): Partial<Record<EquipRarity, number>> {
  if (stageId >= 50) return { epic: 1 }
  if (stageId >= 19) return { rare: 0.5, epic: 0.5 }
  return { rare: 1 }
}

/* ---------- Kỹ năng thủ lĩnh (v41): dùng 1 lần/trận, không tốn lượt ----------
 * Hiệu ứng theo hệ của thủ lĩnh, sức mạnh ~1 lần tung chiêu tem SSR
 * (hệ số 2,2–2,4 so với Công của thủ lĩnh). Không đặt thủ lĩnh thì lấy hệ +
 * Công của tem đầu đội đang chọn. AI địch dùng theo aiShouldUseLeaderSkill
 * (engine.ts) — cùng luật ở client, async verify và live. */
export interface LeaderSkillDef { name: string; icon: string; mult: number; desc: string }
export const LEADER_SKILLS: Record<Element, LeaderSkillDef> = {
  water: { name: 'Thủy Triều Hồi Sinh', icon: '🌊', mult: 2.0, desc: 'Hồi máu tem đang đánh 2.0x Công thủ lĩnh, tem dự bị còn sống hồi 0.5x.' },
  fire: { name: 'Hỏa Diệm Cuồng Nộ', icon: '🔥', mult: 2.4, desc: 'Gây 2.4x Công thủ lĩnh sát thương Lửa lên tem địch đang đánh, đốt 2 lượt.' },
  lightning: { name: 'Lôi Đình Vạn Quân', icon: '⚡', mult: 2.2, desc: 'Gây 2.2x Công thủ lĩnh sát thương Sét lên tem địch đang đánh, choáng 1 lượt.' },
}

/* ---------- Kinh tế v40: cửa hàng ngọc + điểm danh 7 ngày + quét nhanh ----------
 * Thu nhập ngọc thật trong game: qua 70 màn lần đầu ≈600 ngọc; rương ngày
 * 1–3/ngày; nhiệm vụ tuần 5/tuần; sự kiện Chinh Phạt 10/ngày (từ màn 7);
 * mỏ ngọc quân trại 2–6 ngọc/giờ, tích tối đa 8 giờ (cấp 1 thu 1 lần/ngày
 * ≈16 ngọc/ngày). Trước v40 ngọc gần như không có chỗ tiêu (chỉ tiến hóa
 * 5 ngọc + xây/nâng mỏ) nên bị ứ đọng — cửa hàng dưới đây là chỗ tiêu đều.
 * Mốc quy đổi: 1 ngọc ≈ 33 xu (đổi 6 ngọc → 200 xu). Gói thẻ giá 100 xu nên
 * bán 3 ngọc là ngang giá đổi xu, không có vòng lặp đổi qua lại sinh lời;
 * giới hạn mua/ngày chặn việc đổ toàn bộ ngọc tích lũy vào gói thẻ một lúc
 * (món hời nhất) trong khi đá/tem nguyên liệu vẫn mua thêm được mỗi ngày. */
export interface ShopItemDef {
  id: string
  name: string
  icon: string
  desc: string
  /** Giá bằng ngọc. */
  priceGems: number
  /** Tối đa mua bao nhiêu lần trong 1 ngày. */
  dailyLimit: number
}
export const SHOP_ITEMS: ShopItemDef[] = [
  { id: 'pack', name: 'Gói thẻ', icon: '🎴', desc: 'Mở 3 món như gói thường 100 xu, tính cả bảo hiểm pity', priceGems: 3, dailyLimit: 3 },
  { id: 'coins', name: '200 xu', icon: '🪙', desc: 'Đổi ngọc lấy xu để cường hóa / mở gói', priceGems: 6, dailyLimit: 5 },
  { id: 'stone-water', name: '5 Đá Nước', icon: '💧', desc: 'Đá cường hóa hệ Nước', priceGems: 3, dailyLimit: 3 },
  { id: 'stone-fire', name: '5 Đá Lửa', icon: '🔥', desc: 'Đá cường hóa hệ Lửa', priceGems: 3, dailyLimit: 3 },
  { id: 'stone-lightning', name: '5 Đá Sét', icon: '⚡', desc: 'Đá cường hóa hệ Sét', priceGems: 3, dailyLimit: 3 },
  { id: 'stone-chaos', name: '3 Đá Hỗn Mang', icon: '🌀', desc: 'Đá hiếm cho cường hóa cấp cao + tiến hóa', priceGems: 5, dailyLimit: 2 },
  { id: 'mat-water', name: 'Tem Ngọc Nước', icon: '💧', desc: 'Tem Nguyên liệu hệ Nước — hiến để +1 cấp cường hóa', priceGems: 4, dailyLimit: 2 },
  { id: 'mat-fire', name: 'Tem Ngọc Lửa', icon: '🔥', desc: 'Tem Nguyên liệu hệ Lửa — hiến để +1 cấp cường hóa', priceGems: 4, dailyLimit: 2 },
  { id: 'mat-lightning', name: 'Tem Ngọc Sét', icon: '⚡', desc: 'Tem Nguyên liệu hệ Sét — hiến để +1 cấp cường hóa', priceGems: 4, dailyLimit: 2 },
  { id: 'mat-chaos', name: 'Tem Ngọc Hỗn Mang', icon: '🌀', desc: 'Tem Nguyên liệu hiến cho mọi hệ, cần khi tiến hóa', priceGems: 6, dailyLimit: 2 },
  { id: 'equip-box', name: 'Hộp trang bị', icon: '🎁', desc: '1 món trang bị ngẫu nhiên: 70% Hiếm, 30% Sử thi (Vũ khí/Giáp)', priceGems: 8, dailyLimit: 2 },
]
export const SHOP_ITEM_MAP: Record<string, ShopItemDef> = Object.fromEntries(SHOP_ITEMS.map((i) => [i.id, i]))

/** Số lần đã mua 1 món hôm nay (save đang giữ số của ngày cũ thì coi như 0). */
export function shopBoughtToday(shopDate: string | null, shopBought: Record<string, number>, itemId: string, today: string): number {
  return shopDate === today ? (shopBought[itemId] ?? 0) : 0
}

/** Thưởng điểm danh 7 ngày (v40, chỉ tài khoản đăng nhập): tăng dần, ngày 7
 *  thưởng lớn. Tổng 1 chu kỳ: 800 xu + 25 ngọc + 3 gói thẻ + 2 tem nguyên
 *  liệu + 1 tem SR/SSR — ngang khoảng 1 tuần rương ngày + nhiệm vụ tuần,
 *  đủ hấp dẫn để vào mỗi ngày nhưng không lấn át thu nhập từ màn/đấu trường.
 *  Bỏ ngày thì chu kỳ đứng yên chờ (không mất tiến trình), nhận đủ 7 ngày
 *  thì hôm sau bắt đầu chu kỳ mới. */
export interface LoginRewardDef {
  label: string
  icon: string
  coins?: number
  gems?: number
  /** Số gói thẻ mở miễn phí (mỗi gói 3 món, tính pity như gói thường). */
  packs?: number
  /** Số tem Nguyên liệu ngẫu nhiên. */
  materialStamps?: number
  /** 1 tem SR/SSR ngẫu nhiên 50/50 (như quà tân thủ). */
  rareStamp?: boolean
}
export const LOGIN_REWARDS: LoginRewardDef[] = [
  { label: '300 xu', icon: '🪙', coins: 300 },
  { label: '5 ngọc', icon: '💎', gems: 5 },
  { label: '1 gói thẻ', icon: '🎴', packs: 1 },
  { label: '500 xu + 2 tem NL', icon: '🧪', coins: 500, materialStamps: 2 },
  { label: '10 ngọc', icon: '💎', gems: 10 },
  { label: '2 gói thẻ', icon: '🎴', packs: 2 },
  { label: 'Tem SR/SSR + 10 ngọc', icon: '👑', gems: 10, rareStamp: true },
]

/**
 * Ngày điểm danh sắp nhận (0 = ngày 1 … 6 = ngày 7) và hôm nay đã nhận chưa.
 * Đã nhận đủ 7 ngày của chu kỳ trước và hôm nay chưa nhận → chu kỳ mới, ngày 1.
 */
export function loginRewardState(claimedInCycle: number, lastClaimDate: string | null, today: string): { dayIndex: number; claimedToday: boolean; claimedCount: number } {
  const claimedToday = lastClaimDate === today
  const claimedCount = claimedInCycle >= 7 && !claimedToday ? 0 : Math.min(7, Math.max(0, claimedInCycle))
  return { dayIndex: Math.min(6, claimedCount), claimedToday, claimedCount }
}

/** Quét nhanh (v40): nhận ngay thưởng cày lại 30% xu của màn đã qua, không
 *  cần đánh. Giới hạn 10 lượt/ngày — thưởng bằng đúng cày tay (vốn không
 *  giới hạn) nên quét chỉ tiết kiệm thời gian, trần ngày chặn việc treo máy
 *  farm xu vô hạn ở màn cao (màn 70 quét 1 lần ≈1.113 xu). */
export const SWEEP_DAILY_LIMIT = 10
/** Xu nhận được khi quét 1 lần màn này (30% thưởng qua màn, làm tròn xuống). */
export function sweepCoins(stage: StageDef): number {
  return Math.floor(stage.rewardCoins * 0.3)
}
/** Số lượt quét còn lại hôm nay. */
export function sweepsLeftToday(sweepDate: string | null, sweepUsed: number, today: string): number {
  return SWEEP_DAILY_LIMIT - (sweepDate === today ? sweepUsed : 0)
}
