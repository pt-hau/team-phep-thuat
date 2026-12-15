/**
 * Avatar người chơi (v73): vòng tròn chữ cái đầu tên, màu suy từ id/tên cho
 * mỗi người một màu riêng. Đang online thì chấm xanh nhỏ ở góc dưới phải
 * avatar, viền tối cho nổi; offline/không rõ thì không chấm.
 */
export function PlayerAvatar({ name, seed, online, size = 34 }: {
  name: string
  /** Chuỗi ổn định để suy màu (user id); thiếu thì dùng tên. */
  seed?: string
  online?: boolean
  size?: number
}) {
  const label = (name || 'Pháp sư').trim()
  const initial = (label.charAt(0) || '?').toUpperCase()
  let hash = 0
  const s = seed || label
  for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) >>> 0
  const hue = hash % 360
  return (
    <span
      className="player-avatar"
      style={{
        width: size, height: size, fontSize: Math.round(size * 0.44),
        background: `linear-gradient(135deg, hsl(${hue} 70% 45%), hsl(${(hue + 50) % 360} 75% 32%))`,
      }}
      title={online ? `${label} · Đang online` : label}
      aria-label={online ? `${label} đang online` : label}
    >
      <span aria-hidden>{initial}</span>
      {online ? <span data-testid="online-dot" className="online-dot" title="Đang online" aria-hidden /> : null}
    </span>
  )
}
