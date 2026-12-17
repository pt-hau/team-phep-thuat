import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { RARITY_BORDER } from '../data/stamps'
import type { Rarity } from '../game/types'
import { borderClassName, resolveCardFx, type CardFx } from './cardFx'

/**
 * Khung ngoài cho thẻ tem (v33: viền 2 vệt chạy đúng demo user gửi —
 * reference-2line/demo-2line-border.html; class `cfx-b-*` do prop fx
 * quyết định, mặc định theo bậc: N/R/SR dual · SSR/UR dual-glow).
 * 2 span con .cfx-line (vệt nét) + .cfx-line-glow (bản blur sau thẻ) vẽ
 * viền bằng conic-gradient + mask (chỉ hiện phần viền); CSS trong
 * card-fx.css tự ẩn/hiện theo style. `--rc` giữ cho quầng sáng cũ (nếu
 * CSS nào còn dùng). Không đụng tới bên trong StampCard. Truyền `fx` để
 * custom 1 thẻ riêng; không truyền thì lấy default theo bậc.
 *
 * v34 — 2 tối ưu không đổi ngoại hình:
 *  - Viền xoay bằng transform: gradient conic TĨNH vẽ trên lớp con vuông
 *    .cfx-line-rot (300%, tâm trùng tâm thẻ), xoay bằng transform rotate
 *    (compositor lo, không repaint). Trước đây xoay @property --cfx-a:
 *    mỗi khung hình vẽ lại viền của MỌI thẻ = nút thắt FPS lớn nhất.
 *  - Tạm dừng animation khi thẻ ngoài màn hình: content-visibility KHÔNG
 *    ngắt animation (đã đo: thẻ dưới nếp gấp vẫn chạy), nên dùng
 *    IntersectionObserver gắn class cfx-paused (CSS dừng animation đúng
 *    chỗ, cuộn lại thì chạy tiếp, không nhảy hình).
 */
function useInView() {
  const ref = useRef<HTMLDivElement | null>(null)
  const [inView, setInView] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver((entries) => {
      setInView(entries[0]?.isIntersecting ?? true)
    }, { rootMargin: '100px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return { ref, inView }
}

export function NftSlot({ rarity, fx, children, frameless = false }: { rarity: Rarity; fx?: Partial<CardFx>; children: ReactNode; /** v134: tem GIF trong trận — không vẽ viền khung. */ frameless?: boolean }) {
  if (frameless) return <div data-animated-frameless>{children}</div>
  const resolved = resolveCardFx(rarity, fx)
  const { ref, inView } = useInView()
  return (
    <div ref={ref} className={`nft-slot nft-slot--${rarity} ${borderClassName(resolved)}${inView ? '' : ' cfx-paused'}`} style={{ '--rc': RARITY_BORDER[rarity] } as CSSProperties}>
      <span className="cfx-line-glow" aria-hidden><span className="cfx-line-rot" aria-hidden /></span>
      <span className="cfx-line" aria-hidden><span className="cfx-line-rot" aria-hidden /></span>
      {children}
    </div>
  )
}
