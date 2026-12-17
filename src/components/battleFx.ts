/* ============================================================================
   REGISTRY HIỆU ỨNG TRẬN ĐẤU — v27 (đọc file này trước khi custom từng thẻ)
   ----------------------------------------------------------------------------
   Mỗi tem đang đánh có 2 lớp hiệu ứng độc lập, chọn theo TÊN (không cần
   đụng CSS), kiểu registry cardFx v24:
     fx = { sigil: 'storm', full: 'stormburst' }
   SoloUnit tự đọc registry theo `unit.key` (xem resolveBattleFx bên dưới),
   nên không cần sửa call-site. Không gán thì lấy mặc định
   (DEFAULT_BATTLE_FX): vòng phép xanh xoay theo hệ + full glow vàng.

   --- BẢNG STYLE (tên — trông thế nào — dùng khi nào) ---
   VÒNG PHÉP DƯỚI CHÂN (SigilStyle) — vòng ma pháp xoay dưới chân nhân vật
   (component Sigil trong NftFx). Mặc định màu theo hệ của tem:
     'rune'   — Vòng phép xanh xoay như cũ (màu hệ, ngoài 18s / trong 11s).
                Mặc định mọi tem — giữ đúng cảm giác v23/v26.
     'ember'  — Vòng lửa cam (#fb923c), xoay nhanh hơn (8s / 5s). Dùng cho
                tem hệ Lửa hoặc tem cần cảm giác nóng, hung hăng.
     'frost'  — Vòng băng cyan nhạt (#7dd3fc), xoay CHẬM (26s / 16s), lạnh
                và lặng. Dùng cho tem hệ Nước/Băng, tem thủ.
     'storm'  — Vòng sét vàng (#facc15), xoay RẤT nhanh (6s / 4s). Dùng cho
                tem hệ Sét, tem tốc độ cao.
     'void'   — Vòng bóng tối tím (#c084fc), xoay NGƯỢC (18s / 11s), glow
                đậm. Dùng cho tem Quỷ/Bóng tối, tem bí ẩn.
   HIỆU ỨNG FULL NĂNG LƯỢNG (FullStyle) — khi năng lượng đầy (energy >=
   maxEnergy), vòng phép dưới chân chuyển sang MÀU VÀNG + thẻ có thêm hiệu
   ứng full (class bfx-full-* trên vòng năng lượng quanh card):
     'glow'       — Glow vàng thở (sáng dần rồi mờ dần, ~1.2s). Mặc định
                    mọi tem — đủ để biết đã sẵn sàng tung chiêu.
     'flare'      — Flare vàng MẠNH (glow to + viền trắng, ~1s). Dùng cho
                    tem VIP cần nổi bật hơn hẳn mặc định.
     'crown'      — Glow vàng + 1 vòng tròn đứt nét xoay quanh card (6s),
                    như vương miện. Dùng cho tem Thần/Vua.
     'stormburst' — Bão sét: glow vàng-trắng CHỚP NHẤP NHÁY (0.9s).
                    Dùng cho tem hệ Sét mạnh nhất.
     'phoenix'    — Lửa phượng: glow cam-đỏ thở mạnh (~1.4s). Dùng cho
                    tem Lửa/Quỷ VIP, tem hồi sinh.
   ========================================================================== */

export type SigilStyle = 'rune' | 'ember' | 'frost' | 'storm' | 'void'
export type FullStyle = 'glow' | 'flare' | 'crown' | 'stormburst' | 'phoenix'

export interface BattleFx { sigil: SigilStyle; full: FullStyle }

export const SIGIL_STYLE_NAMES: SigilStyle[] = ['rune', 'ember', 'frost', 'storm', 'void']
export const FULL_STYLE_NAMES: FullStyle[] = ['glow', 'flare', 'crown', 'stormburst', 'phoenix']

/** Mô tả 1 dòng mỗi style vòng phép dưới chân. */
export const SIGIL_STYLE_DESC: Record<SigilStyle, string> = {
  rune: 'Vòng phép xoay màu hệ (ngoài 18s / trong 11s) — mặc định mọi tem.',
  ember: 'Vòng lửa cam, xoay nhanh (8s / 5s) — tem Lửa, tem hung hăng.',
  frost: 'Vòng băng cyan nhạt, xoay chậm (26s / 16s) — tem Nước/Băng, tem thủ.',
  storm: 'Vòng sét vàng, xoay rất nhanh (6s / 4s) — tem Sét, tem tốc độ cao.',
  void: 'Vòng bóng tối tím, xoay ngược (18s / 11s) — tem Quỷ/Bóng tối.',
}

/** Mô tả 1 dòng mỗi style hiệu ứng full năng lượng. */
export const FULL_STYLE_DESC: Record<FullStyle, string> = {
  glow: 'Glow vàng thở ~1.2s — mặc định mọi tem.',
  flare: 'Flare vàng mạnh, glow to + viền trắng ~1s — tem VIP.',
  crown: 'Glow vàng + vòng đứt nét xoay quanh card (6s) — tem Thần/Vua.',
  stormburst: 'Glow vàng-trắng chớp nhấp nháy 0.9s — tem Sét mạnh nhất.',
  phoenix: 'Glow cam-đỏ thở mạnh ~1.4s — tem Lửa/Quỷ VIP, tem hồi sinh.',
}

/** Thông số 1 style vòng phép: màu (hoặc 'element' = màu hệ của tem),
 *  tốc độ xoay [vòng ngoài, vòng trong] tính bằng giây, xoay ngược hay không. */
export interface SigilSpec { color: string | 'element'; spin: [number, number]; reverse?: boolean }

export const SIGIL_SPECS: Record<SigilStyle, SigilSpec> = {
  rune: { color: 'element', spin: [18, 11] },
  ember: { color: '#fb923c', spin: [8, 5] },
  frost: { color: '#7dd3fc', spin: [26, 16] },
  storm: { color: '#facc15', spin: [6, 4] },
  void: { color: '#c084fc', spin: [18, 11], reverse: true },
}

/** Mặc định mọi tem: vòng xanh xoay theo hệ + full glow vàng. */
export const DEFAULT_BATTLE_FX: BattleFx = { sigil: 'rune', full: 'glow' }

/** Override theo từng tem (map theo key trong src/data/stamps.ts) — gán sẵn
 *  cho các tem VIP để user thấy mẫu. Tem không có trong map dùng mặc định.
 *  Muốn custom 1 tem: thêm 1 dòng ở đây, ví dụ 'hoa-long': { sigil: 'ember', full: 'flare' }. */
export const VIP_BATTLE_FX: Record<string, Partial<BattleFx>> = {
  'thuy-than': { sigil: 'frost', full: 'crown' }, // UR · Nước: vòng băng chậm + vương miện khi full
  'than-ho-loi': { sigil: 'storm', full: 'flare' }, // UR · Sét: vòng sét nhanh + flare vàng mạnh khi full
  'bang-ma': { sigil: 'frost', full: 'phoenix' }, // SSR · Băng: vòng băng chậm + lửa phượng khi full
  'quy-vuc-sau': { sigil: 'void', full: 'phoenix' }, // SSR · Quỷ: vòng bóng tối xoay ngược + lửa phượng khi full
  'phuong-hoang': { sigil: 'ember', full: 'phoenix' }, // SSR · Lửa: vòng lửa + lửa phượng khi full
  'ky-lan-bong-toi': { sigil: 'void', full: 'crown' }, // SSR · Bóng tối: vòng bóng tối xoay ngược + vương miện khi full
  'nu-hoang-bang': { sigil: 'frost', full: 'crown' }, // SSR · Băng: vòng băng chậm + vương miện khi full
  'triet-huy-song-kiem': { sigil: 'ember', full: 'flare' }, // UR · Lửa: vòng lửa + flare vàng mạnh khi full
}

/** Gộp override theo key tem lên default. Tem lạ (tự tạo) dùng default. */
export function resolveBattleFx(key: string): BattleFx {
  const vip = VIP_BATTLE_FX[key]
  if (!vip) return DEFAULT_BATTLE_FX
  return { sigil: vip.sigil ?? DEFAULT_BATTLE_FX.sigil, full: vip.full ?? DEFAULT_BATTLE_FX.full }
}

/** Đổi spec vòng phép thành màu/tốc độ thật (màu 'element' -> màu hệ). */
export function sigilSpec(style: SigilStyle, elementColor: string): { color: string; spin: [number, number]; reverse: boolean } {
  const spec = SIGIL_SPECS[style]
  return { color: spec.color === 'element' ? elementColor : spec.color, spin: spec.spin, reverse: !!spec.reverse }
}
