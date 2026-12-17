import { useEffect, useState, type CSSProperties } from 'react'

/**
 * Ảnh tem có dự phòng (v97): ảnh bậc tiến hóa theo quy ước
 * `placeholders/<key>-<bậc>.jpg` chưa có file trên repo thì tự rơi về ảnh
 * hiện tại (`fallback`), không vỡ hình. Cả 2 đều thiếu thì ẩn ảnh, để nền
 * gradient của thẻ hiện ra.
 */
export function StampArtImg({ src, fallback, alt, className, style, loading }: {
  src: string
  fallback?: string
  alt: string
  className?: string
  style?: CSSProperties
  loading?: 'lazy' | 'eager'
}) {
  const [current, setCurrent] = useState(src)
  const [hidden, setHidden] = useState(false)
  useEffect(() => { setCurrent(src); setHidden(false) }, [src])
  if (hidden) return null
  return (
    <img
      src={current}
      alt={alt}
      loading={loading}
      className={className}
      style={style}
      onError={() => {
        if (fallback && current !== fallback) setCurrent(fallback)
        else setHidden(true)
      }}
    />
  )
}

/** v109+v111: lớp chuyển động riêng Nữ Hoàng Băng Giá — chớp mắt mí phủ
 *  + lớp gậy tách xoay nhẹ quanh tay cầm + cầu băng phát sáng + hạt tuyết.
 *  Tọa độ theo % của ẢNH (800x1000): khung trong .ice-queen-inner khớp
 *  đúng cách object-cover/object-top của ảnh gốc ở mọi tỉ lệ thẻ
 *  (vuông trận thường/chi tiết, 3:4 ở 5v5) nên mí/gậy không lệch.
 *  Dạng UR thêm 2 lớp cánh băng vỗ nhẹ quanh vai (v113). */
function IceQueenLayer({ art, ur }: { art?: string; ur?: boolean }) {
  const [staffHidden, setStaffHidden] = useState(false)
  useEffect(() => { setStaffHidden(false) }, [art])
  return (
    <span className="ice-queen-inner ice-queen-float">
      {art && ur && !staffHidden ? (
        <>
          <img data-testid="ice-queen-wing-l" src={art} alt="" aria-hidden
            className="ice-queen-wing ice-queen-wing--l" onError={() => setStaffHidden(true)} />
          <img data-testid="ice-queen-wing-r" src={art} alt="" aria-hidden
            className="ice-queen-wing ice-queen-wing--r" onError={() => setStaffHidden(true)} />
        </>
      ) : null}
      {art && !staffHidden ? (
        <img data-testid="ice-queen-staff" src={art} alt="" aria-hidden
          className={`ice-queen-staff${ur ? ' ice-queen-staff--ur' : ''}`} onError={() => setStaffHidden(true)} />
      ) : null}
      <span className={`ice-queen-orb${ur ? ' ice-queen-orb--ur' : ''}`} />
      <span data-testid="ice-queen-lid-l" className={`ice-queen-lid ice-queen-lid--l${ur ? ' ice-queen-lid--ur' : ''}`} />
      <span data-testid="ice-queen-lid-r" className={`ice-queen-lid ice-queen-lid--r${ur ? ' ice-queen-lid--ur' : ''}`} />
    </span>
  )
}

export function IceQueenFx({ art, ur = false }: { art?: string; ur?: boolean }) {
  return (
    <span data-testid="ice-queen-fx" aria-hidden className="ice-queen-fx pointer-events-none absolute inset-0 z-[5]">
      <IceQueenLayer art={art} ur={ur} />
      <span className="ice-queen-snow"><i /><i /><i /><i /><i /><i /></span>
    </span>
  )
}
