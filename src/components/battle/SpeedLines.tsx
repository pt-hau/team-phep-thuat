import type { CSSProperties } from 'react'

/** Vạch tốc độ kiểu anime khi tấn công: các sọc sáng chạy ngang qua sân.
    `dir` = hướng chạy (1: từ trái sang phải, -1: ngược lại). */
export function SpeedLines({ dir = 1 }: { dir?: 1 | -1 }) {
  return <div className="speed-lines" style={{ '--speed-dir': dir } as CSSProperties} aria-hidden />
}
