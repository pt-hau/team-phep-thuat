import type { StampDef, Rarity } from '../game/types'

/* ============================================================================
   REGISTRY HIỆU ỨNG THẺ — v24 (đọc file này trước khi custom từng thẻ),
   viết lại v30: bỏ viền xoay conic-gradient (repaint mỗi khung hình gây
   lag) → viền = 2 vệt sáng song song chạy quanh chu vi thẻ bằng
   offset-path + transform (GPU), tráng gương cũng chuyển sang transform.
   ----------------------------------------------------------------------------
   Mỗi thẻ có 3 lớp hiệu ứng độc lập, chọn theo TÊN (không cần đụng CSS):
     fx = { border: 'dual', gloss: 'holo', swap: 'crossfade' }
   Gắn vào thẻ qua prop `fx` của <NftSlot> (viền) và <StampCard> (tráng gương
   + đổi ảnh) — truyền cùng 1 object cho cả 2 chỗ. Không truyền fx thì lấy
   mặc định theo bậc (DEFAULT_CARD_FX bên dưới), nên mọi thẻ cũ vẫn đúng
   mà không cần sửa call-site.

   --- BẢNG STYLE (tên — trông thế nào — dùng khi nào) ---
   VIỀN (BorderStyle) — chạy trên khung NftSlot, LUÔN BẬT, không cần hover:
     'none' — Viền trơn 1 màu theo bậc, không động. Dùng cho thẻ cần yên tĩnh.
     'dual' — Viền trơn theo bậc + 2 vệt sáng mỏng (2px) song song chạy dọc
              quanh chu vi thẻ theo đường bo góc (offset-path inset, 1 vệt
              đi trước 1 vệt đi sau cách nhau nửa chu vi). Màu/tốc độ theo
              bậc: N xám chậm (16s), R xanh lá (12s), SR xanh dương (10s),
              SSR gradient tím→vàng (8s), UR cầu vồng (6s). Mặc định mọi bậc.
   TRÁNG GƯƠNG (GlossStyle) — vệt sáng trên mặt ảnh chân dung, LUÔN BẬT:
   (mượt = chỉ dùng transform + opacity, vệt là 1 dải sáng quét bằng
   translateX, chu kỳ CHẬM 7 giây theo dặn của user — quét 1 chiều ~3s
   rồi nghỉ ~4s; hover chỉ tăng độ sáng, không phải điều kiện để hiện)
     'none'       — Không tráng gương. Dùng cho N và R.
     'sheen'      — Dải sáng trắng-xám nghiêng quét 1 chiều qua ảnh rồi
                    nghỉ ~4s (chu kỳ 7s, ease-in-out), mờ nhạt. Mặc định
                    SR (xám, muted).
     'sheen-soft' — Không quét: vệt sáng đứng yên, chỉ thở sáng–mờ (7s).
                    Nhẹ nhất, dùng khi muốn gương mà kín đáo.
     'holo'       — Dải cầu vồng (cyan→tím→magenta) quét 1 chiều qua ảnh
                    rồi nghỉ ~4s (chu kỳ 7s).
                    Mặc định SSR — rực hơn sheen rõ rệt.
     'prism'      — [RIÊNG CHO UR] 3 dải sáng lệch nhau 1 chút (trắng +
                    cầu vồng + vệt mảnh) quét chồng 1 chiều rồi nghỉ
                    cùng nhau, như lăng kính đổi màu. Khác hẳn 'holo'
                    (chỉ 1 dải) về LOẠI hiệu ứng.
   ĐỔI ẢNH (SwapStyle) — CHỈ SSR mới có (UR không đổi ảnh, theo spec mới):
   (tem phải có từ 2 mặt trở lên — xem getCardFaces: mặt thường + mặt
   tiến hóa; tem chỉ 1 mặt thì tự giữ tĩnh dù style có đặt)
     'none'       — Không đổi ảnh. Mặc định N/R/SR/UR.
     'crossfade'  — Mặt 1 hiện ~5s rồi mờ dần sang mặt 2 (~0.8s), lặp lại
                    chu kỳ 10s. Mặc định SSR — êm nhất, khuyên dùng.
     'slide'      — Mặt 2 trượt từ phải sang đè lên mặt 1, rồi trượt ra.
                    Dùng khi muốn chuyển ảnh rõ ràng, có hướng.
     'flip'       — Thẻ lật 3D (rotateY) sang mặt 2 rồi lật về. Dùng khi
                    muốn hiệu ứng "lật bài" ấn tượng (nặng nhất).

   NHÃN BẬC (rankBadgeClassName) — v30, đơn sắc cho bậc thường:
     N xám phẳng · R xanh lá phẳng · SR xanh dương phẳng (không gradient,
     không glow, không animation); SSR gradient tím→vàng + glow nhẹ;
     UR gradient cầu vồng + glow mạnh. Dùng ở mọi nơi badge bậc xuất hiện.
   ========================================================================== */

export type BorderStyle = 'none' | 'dual'
export type GlossStyle = 'none' | 'sheen' | 'sheen-soft' | 'holo' | 'prism'
export type SwapStyle = 'none' | 'crossfade' | 'slide' | 'flip'

export interface CardFx {
  border: BorderStyle
  gloss: GlossStyle
  swap: SwapStyle
}

/** Tên style viền (để UI chọn sau này, hoặc để kiểm chứng đủ số lượng). */
export const BORDER_STYLE_NAMES: BorderStyle[] = ['none', 'dual']
/** Tên style tráng gương. */
export const GLOSS_STYLE_NAMES: GlossStyle[] = ['none', 'sheen', 'sheen-soft', 'holo', 'prism']
/** Tên style đổi ảnh. */
export const SWAP_STYLE_NAMES: SwapStyle[] = ['none', 'crossfade', 'slide', 'flip']

/** Mô tả 1 dòng mỗi style viền (để user chọn trong UI custom sau này). */
export const BORDER_STYLE_DESC: Record<BorderStyle, string> = {
  none: 'Viền trơn 1 màu theo bậc, không động — dùng cho thẻ cần yên tĩnh.',
  dual: 'Viền trơn theo bậc + 2 vệt sáng mỏng song song chạy dọc quanh chu vi thẻ (1 vệt đi trước 1 vệt đi sau, cách nhau nửa chu vi) — mặc định mọi bậc, màu/tốc độ theo bậc.',
}
/** Mô tả 1 dòng mỗi style tráng gương. */
export const GLOSS_STYLE_DESC: Record<GlossStyle, string> = {
  none: 'Không tráng gương — dùng cho N và R.',
  sheen: 'Vệt sáng trắng-xám nghiêng quét 1 chiều qua ảnh rồi nghỉ ~4s (chu kỳ 7s) — mặc định SR (xám, nhạt).',
  'sheen-soft': 'Vệt sáng đứng yên, chỉ thở sáng–mờ (7s, chậm) — gương kín đáo nhất.',
  holo: 'Vệt cầu vồng cyan→tím→magenta quét 1 chiều qua ảnh rồi nghỉ ~4s (chu kỳ 7s) — mặc định SSR.',
  prism: 'RIÊNG UR: 3 vệt sáng lệch nhau 1 chút (trắng + cầu vồng + vệt mảnh) quét chồng 1 chiều rồi nghỉ ~4s (chu kỳ 7s) — như lăng kính đổi màu.',
}
/** Mô tả 1 dòng mỗi style đổi ảnh (chỉ SSR mới dùng). */
export const SWAP_STYLE_DESC: Record<SwapStyle, string> = {
  none: 'Không đổi ảnh — mặc định N/R/SR/UR (UR không đổi ảnh).',
  crossfade: 'Mặt 1 hiện ~5s rồi mờ dần sang mặt 2, lặp 10s — êm nhất, mặc định SSR.',
  slide: 'Mặt 2 trượt từ phải sang đè lên mặt 1 — chuyển ảnh rõ ràng, có hướng.',
  flip: 'Thẻ lật 3D (rotateY) sang mặt 2 rồi lật về — hiệu ứng "lật bài", ấn tượng nhất.',
}

/** Hiệu ứng mặc định theo bậc (v30: viền 2 vệt chạy quanh cho mọi bậc):
 *  N (white):   viền xám + 2 vệt xám chạy chậm (16s), không gương, không đổi ảnh.
 *  R (green):   viền xanh lá + 2 vệt xanh lá (12s), không gương, không đổi ảnh.
 *  SR (blue):   viền xanh dương + 2 vệt xanh dương (10s) + gương xám nhạt.
 *  SSR (purple): viền gradient tím→vàng + 2 vệt tím→vàng (8s) + gương holo + ĐỔI ẢNH.
 *  UR (orange): viền cầu vồng + 2 vệt cầu vồng (6s) + gương lăng kính — hiệu ứng
 *                RIÊNG, khác hẳn SSR về loại (không đổi ảnh). */
export const DEFAULT_CARD_FX: Record<Rarity, CardFx> = {
  white: { border: 'dual', gloss: 'none', swap: 'none' },
  green: { border: 'dual', gloss: 'none', swap: 'none' },
  blue: { border: 'dual', gloss: 'sheen', swap: 'none' },
  purple: { border: 'dual', gloss: 'holo', swap: 'crossfade' },
  orange: { border: 'dual', gloss: 'prism', swap: 'none' },
}

/** Class màu cho nhãn bậc (v30): N/R/SR ĐƠN SẮC (1 màu phẳng, không
 *  gradient/glow/animation); SSR gradient tím→vàng + glow nhẹ; UR gradient
 *  cầu vồng + glow mạnh. Chỉ trả về lớp MÀU — kích thước/chữ giữ ở chỗ gọi. */
export function rankBadgeClassName(rarity: Rarity): string {
  return `rank-badge--${rarity}`
}

/** Gộp override (prop fx) lên default theo bậc. Chỉ override key nào có. */
export function resolveCardFx(rarity: Rarity, fx?: Partial<CardFx>): CardFx {
  const base = DEFAULT_CARD_FX[rarity]
  return { border: fx?.border ?? base.border, gloss: fx?.gloss ?? base.gloss, swap: fx?.swap ?? base.swap }
}

/* ---------- Đổi ảnh: 2 mặt của 1 tem (dùng đúng field thật trong data) ----------
   Mặt thường = art (ảnh mẫu, nếu có) hoặc emoji. Mặt tiến hóa = evolvedEmoji
   (data không có field art tiến hóa riêng — dạng tiến hóa trong game vốn
   được thể hiện bằng evolvedEmoji + filter vàng, nên dùng đúng cái đó).
   Tem đã tiến hóa thì bắt đầu từ mặt tiến hóa rồi đổi sang mặt thường.
   Tem chỉ có 1 mặt (thiếu evolvedEmoji, vd tem tự tạo chưa nhập) → trả về
   1 mặt, component đổi ảnh tự giữ tĩnh. */
export type CardFace =
  | { kind: 'img'; src: string }
  | { kind: 'emoji'; char: string }

export function getCardFaces(def: StampDef, evolved: boolean): CardFace[] {
  const normal: CardFace = def.art ? { kind: 'img', src: def.art } : { kind: 'emoji', char: def.emoji }
  if (!def.evolvedEmoji) return [normal]
  const evolvedFace: CardFace = { kind: 'emoji', char: def.evolvedEmoji }
  return evolved ? [evolvedFace, normal] : [normal, evolvedFace]
}

/** Class CSS cho khung viền (đặt trên NftSlot): `cfx-b-<tên style>`. */
export function borderClassName(fx: CardFx): string {
  return `cfx-b-${fx.border}`
}
/** Class CSS cho vệt tráng gương (đặt trên span trong chân dung): `cfx-g-<tên>`. */
export function glossClassName(fx: CardFx): string {
  return `cfx-gloss cfx-g-${fx.gloss}`
}
/** Class CSS cho khung đổi ảnh: `cfx-swap cfx-swap--<tên>`. */
export function swapClassName(fx: CardFx): string {
  return `cfx-swap cfx-swap--${fx.swap}`
}

function FaceLayer({ face, emojiClassName, testId }: { face: CardFace; emojiClassName: string; testId?: string }) {
  if (face.kind === 'img') {
    return <img src={face.src} alt="" loading="lazy" className="h-full w-full object-cover object-top" data-testid={testId} />
  }
  return (
    <div className={`${emojiClassName} flex h-full w-full items-center justify-center text-center drop-shadow-lg`} data-testid={testId}>
      {face.char}
    </div>
  )
}

/**
 * Đổi ảnh 2 mặt cho tem SSR (mặt 1 hiện ~5s → chuyển sang mặt 2 → lặp 10s).
 * Chỉ render khi faces.length > 1 và style khác 'none'; ngược lại caller
 * tự render mặt đơn như cũ. Chuyển bằng opacity/transform (GPU) nên mượt.
 */
export function CardArtSwap({ faces, style, emojiClassName = 'text-5xl' }: {
  faces: CardFace[]
  style: SwapStyle
  emojiClassName?: string
}) {
  if (faces.length < 2 || style === 'none') return null
  const [a, b] = faces
  return (
    <div className={swapClassName({ border: 'none', gloss: 'none', swap: style })} data-testid="card-art-swap" aria-hidden>
      <div className="cfx-swap-face cfx-swap-face--a" data-testid="card-art-face-a">
        <FaceLayer face={a} emojiClassName={emojiClassName} />
      </div>
      <div className="cfx-swap-face cfx-swap-face--b" data-testid="card-art-face-b">
        <FaceLayer face={b} emojiClassName={emojiClassName} />
      </div>
    </div>
  )
}
