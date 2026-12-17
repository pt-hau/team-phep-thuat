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
