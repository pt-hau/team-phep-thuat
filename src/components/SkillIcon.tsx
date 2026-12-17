import { useState } from 'react'

/**
 * v75 — icon chiêu dạng ảnh pixel (public/icons). Thiếu file (user chưa
 * đẩy gói asset lên repo) thì tự rơi về emoji cũ, không vỡ giao diện.
 * Nhớ các src đã lỗi để không thử tải lại ở mọi lần render.
 */
const failedSrcs = new Set<string>()

export function SkillIcon({ src, fallback, size = 22, testId, filter }: {
  src: string
  /** Emoji hiển thị khi ảnh chưa có/lỗi tải. */
  fallback: string
  size?: number
  testId?: string
  filter?: string
}) {
  const [failed, setFailed] = useState(() => failedSrcs.has(src))
  if (failed) {
    return <span data-testid={testId} data-icon-fallback="true" aria-hidden style={{ fontSize: Math.round(size * 0.82), lineHeight: 1 }}>{fallback}</span>
  }
  return (
    <img
      data-testid={testId}
      src={src}
      alt=""
      aria-hidden
      draggable={false}
      onError={() => { failedSrcs.add(src); setFailed(true) }}
      style={{ width: size, height: size, imageRendering: 'pixelated', flexShrink: 0, filter }}
    />
  )
}
