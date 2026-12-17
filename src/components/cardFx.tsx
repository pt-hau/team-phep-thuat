import type { StampDef, Rarity } from '../game/types'
import { rarityArtPath } from '../data/stamps'
import { StampArtImg } from './StampArt'

/* ============================================================================
   REGISTRY HIỆU ỨNG THẺ — v24 (đọc file này trước khi custom từng thẻ)
   ----------------------------------------------------------------------------
   Mỗi thẻ có 3 lớp hiệu ứng độc lập, chọn theo TÊN (không cần đụng CSS):
     fx = { border: 'dual-glow', gloss: 'holo', swap: 'crossfade' }
   Gắn vào thẻ qua prop `fx` của <NftSlot> (viền) và <StampCard> (tráng gương
   + đổi ảnh) — truyền cùng 1 object cho cả 2 chỗ. Không truyền fx thì lấy
   mặc định theo bậc (DEFAULT_CARD_FX bên dưới), nên mọi thẻ cũ vẫn đúng
   mà không cần sửa call-site.

   --- BẢNG STYLE (tên — trông thế nào — dùng khi nào) ---
   VIỀN (BorderStyle) — v33: 2 vệt chạy quanh viền theo ĐÚNG demo user gửi
   (reference-2line/demo-2line-border.html): conic-gradient + mask (chỉ hiện
   phần viền). v34: gradient TĨNH trên lớp con vuông .cfx-line-rot, xoay
   bằng transform 4s/vòng (compositor lo, không repaint) — nhìn Y HỆT
   như xoay @property trước đây. Vệt vẽ bằng 2 span con thật trong NftSlot
   (.cfx-line = vệt nét, .cfx-line-glow = bản blur sau thẻ).
     'none'      — Không viền, thẻ yên tĩnh.
     'dual'      — 2 vệt chạy quanh viền (mặc định N/R/SR): vệt 1 ở 60°,
                   vệt 2 ở 240°, cùng xoay 4s/vòng.
     'dual-glow' — dual + lớp blur sau thẻ (mặc định SSR/UR).
     'dual-fast' — dual nhưng nhanh 1.4s/vòng + viền 3px (biến thể .fast
                   trong demo) — dùng cho thẻ cần nổi bật hơn.
     'dual-rev'  — dual nhưng chạy ngược chiều (biến thể .rev trong demo).
   Màu vệt mặc định theo bậc (user chốt v33): N/R/SR 1 màu (trắng bạc /
   xanh lá / xanh dương); SSR 2 màu (tím + vàng); UR nhiều màu nhất
   (vệt 1 cyan→tím, vệt 2 magenta→vàng). N/R/SR viền 2px không glow;
   SSR glow nhẹ, UR glow mạnh.
   TRÁNG GƯƠNG (GlossStyle) — vệt sáng trên mặt ảnh chân dung, LUÔN BẬT:
   (mượt = chỉ dùng transform/background-position + opacity, easing nhẹ,
   chu kỳ CHẬM 6–8 giây theo dặn của user — vệt quét trôi chậm và mềm;
   hover chỉ tăng độ sáng, không phải điều kiện để hiện)
     'none'       — Không tráng gương. Dùng cho N và R.
     'sheen'      — Vệt sáng trắng-xám nghiêng quét 1 chiều qua ảnh rồi
                    nghỉ ~4s (chu kỳ 7s, ease-in-out), mờ nhạt. Mặc định
                    SR (xám, muted).
     'sheen-soft' — Không quét: vệt sáng đứng yên, chỉ thở sáng–mờ (5s).
                    Nhẹ nhất, dùng khi muốn gương mà kín đáo.
     'holo'       — Vệt cầu vồng (cyan→tím→magenta) quét 1 chiều qua ảnh
                    rồi nghỉ ~4s (chu kỳ 7s).
                    Mặc định SSR — rực hơn sheen rõ rệt.
     'prism'      — [RIÊNG CHO UR] 3 vệt sáng lệch nhau 1 chút (trắng +
                    cầu vồng + vệt mảnh) quét chồng 1 chiều rồi nghỉ
                    cùng nhau, như lăng kính đổi màu. Khác hẳn 'holo'
                    (chỉ 1 vệt) về LOẠI hiệu ứng.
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
   ========================================================================== */

export type BorderStyle = 'none' | 'dual' | 'dual-glow' | 'dual-fast' | 'dual-rev'
export type GlossStyle = 'none' | 'sheen' | 'sheen-soft' | 'holo' | 'prism'
export type SwapStyle = 'none' | 'crossfade' | 'slide' | 'flip'

export interface CardFx {
  border: BorderStyle
  gloss: GlossStyle
  swap: SwapStyle
}

/** Tên style viền (để UI chọn sau này, hoặc để kiểm chứng đủ số lượng). */
export const BORDER_STYLE_NAMES: BorderStyle[] = ['none', 'dual', 'dual-glow', 'dual-fast', 'dual-rev']
/** Tên style tráng gương. */
export const GLOSS_STYLE_NAMES: GlossStyle[] = ['none', 'sheen', 'sheen-soft', 'holo', 'prism']
/** Tên style đổi ảnh. */
export const SWAP_STYLE_NAMES: SwapStyle[] = ['none', 'crossfade', 'slide', 'flip']

/** Mô tả 1 dòng mỗi style viền (để user chọn trong UI custom sau này). */
export const BORDER_STYLE_DESC: Record<BorderStyle, string> = {
  none: 'Không viền — dùng cho thẻ cần yên tĩnh.',
  dual: '2 vệt chạy quanh viền, 4s/vòng — mặc định N/R/SR (1 màu theo bậc).',
  'dual-glow': '2 vệt + lớp phát sáng mờ sau thẻ — mặc định SSR (glow nhẹ) và UR (glow mạnh).',
  'dual-fast': '2 vệt nhưng nhanh 1.4s/vòng + viền 3px — thẻ cần nổi bật hơn.',
  'dual-rev': '2 vệt chạy ngược chiều — biến thể ngược của dual.',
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

/** Hiệu ứng mặc định theo bậc (user chốt v33, đúng demo 2 vệt):
 *  N (white):   2 vệt 1 màu trắng bạc, viền 2px, không gương, không đổi ảnh.
 *  R (green):   2 vệt 1 màu xanh lá, viền 2px, không gương, không đổi ảnh.
 *  SR (blue):   2 vệt 1 màu xanh dương, viền 2px + gương xám nhạt.
 *  SSR (purple): 2 vệt tím + vàng, viền 3px + glow nhẹ + gương holo
 *                + ĐỔI ẢNH (crossfade).
 *  UR (orange): 2 vệt cầu vồng (cyan→tím, magenta→vàng), viền 3px +
 *                glow mạnh + gương lăng kính — hiệu ứng RIÊNG, khác hẳn
 *                SSR về loại (không đổi ảnh). */
export const DEFAULT_CARD_FX: Record<Rarity, CardFx> = {
  white: { border: 'dual', gloss: 'none', swap: 'none' },
  green: { border: 'dual', gloss: 'none', swap: 'none' },
  blue: { border: 'dual', gloss: 'sheen', swap: 'none' },
  purple: { border: 'dual-glow', gloss: 'holo', swap: 'crossfade' },
  orange: { border: 'dual-glow', gloss: 'prism', swap: 'none' },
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
  | { kind: 'img'; src: string; fallback?: string }
  | { kind: 'emoji'; char: string }

/**
 * 2 mặt đổi ảnh (v97 dùng ảnh theo bậc):
 * - Tem đã tiến hóa lên bậc (có artFallback): mặt 1 = ảnh bậc hiện tại
 *   (thiếu file tự rơi về ảnh cũ), mặt 2 = ảnh bậc gốc — có file ảnh bậc
 *   mới là chuyển qua lại 2 ảnh thật.
 * - Tem SSR gốc: mặt 2 = ảnh UR theo quy ước placeholders/<key>-ur.jpg
 *   (user đẩy file lên sau là tự hiện), chưa có file thì rơi về ảnh SSR.
 * - Còn lại: mặt 2 = emoji tiến hóa như cũ.
 */
export function getCardFaces(def: StampDef, evolved: boolean): CardFace[] {
  const normal: CardFace = def.art
    ? { kind: 'img', src: def.art, fallback: def.artFallback }
    : { kind: 'emoji', char: def.emoji }
  // v112: Nữ Hoàng Băng Giá KHÔNG chuyển ảnh — ảnh thường là bậc SSR,
  // ảnh VIP cánh băng là bậc UR, chỉ hiện khi tiến hóa lên UR (user chốt).
  if (def.key === 'nu-hoang-bang') return [normal]
  if (def.art && def.artFallback && def.artFallback !== def.art) {
    return [normal, { kind: 'img', src: def.artFallback }]
  }
  if (def.art && def.rarity === 'purple' && !def.isCustom) {
    const urArt = rarityArtPath(def, 'orange')
    if (urArt && urArt !== def.art) return [normal, { kind: 'img', src: urArt, fallback: def.art }]
  }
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
    return (
      <span data-testid={testId} className="block h-full w-full">
        <StampArtImg src={face.src} fallback={face.fallback} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
      </span>
    )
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
