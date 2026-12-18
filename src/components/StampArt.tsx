import { useEffect, useState, type CSSProperties } from 'react'
import { animatedArtPath, type StampAnimKind } from '../data/stamps'
import type { Rarity } from '../game/types'

/**
 * Ảnh tem có dự phòng (v97): ảnh bậc tiến hóa theo quy ước
 * `placeholders/<key>-<bậc>.jpg` chưa có file trên repo thì tự rơi về ảnh
 * hiện tại (`fallback`), không vỡ hình. Cả 2 đều thiếu thì ẩn ảnh, để nền
 * gradient của thẻ hiện ra.
 */
export function StampArtImg({ src, fallback, alt, className, style, loading, testId, animKind }: {
  src: string
  fallback?: string
  alt: string
  className?: string
  style?: CSSProperties
  loading?: 'lazy' | 'eager'
  testId?: string
  /** Loại hoạt ảnh đang hiện (idle/attack/skill) — gắn data-anim-kind để kiểm chứng. */
  animKind?: StampAnimKind
}) {
  const [current, setCurrent] = useState(src)
  const [hidden, setHidden] = useState(false)
  useEffect(() => { setCurrent(src); setHidden(false) }, [src])
  if (hidden) return null
  return (
    <img
      data-testid={testId}
      data-anim-kind={animKind}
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

/**
 * Nhân vật hoạt ảnh KHÔNG VIỀN (v134, mẫu user chốt): tem có cờ
 * `animated` thì chi tiết/nâng cấp/trận hiện GIF chuyển động trần,
 * không khung viền/gloss/nền gradient quanh nhân vật. Thiếu file GIF
 * tự rơi về ảnh bìa tĩnh (`fallback`), không vỡ hình.
 */
export function AnimatedStampArt({ stampKey, rarity, kind, fallback, alt, className, style, testId }: {
  stampKey: string
  rarity: Rarity
  kind: StampAnimKind
  fallback?: string
  alt: string
  className?: string
  style?: CSSProperties
  testId?: string
}) {
  const gif = animatedArtPath(stampKey, rarity, kind)
  if (!gif && !fallback) return null
  return <StampArtImg testId={testId} animKind={gif ? kind : undefined} src={gif ?? fallback!} fallback={fallback} alt={alt} className={className} style={style} />
}
