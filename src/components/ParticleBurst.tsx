import { useEffect, useRef } from 'react'

/**
 * Hạt bay theo hệ khi tung chiêu / trúng đòn, vẽ bằng Canvas 2D thuần
 * (requestAnimationFrame, không thêm thư viện). Chạy một lần rồi tự dừng.
 */
export function ParticleBurst({ triggerId, color, originX, originY, count = 46 }: {
  triggerId: number; color: string; originX: number; originY: number; count?: number
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !canvas.parentElement) return
    const parent = canvas.parentElement
    canvas.width = parent.clientWidth
    canvas.height = parent.clientHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const cx = (originX / 100) * canvas.width
    const cy = (originY / 100) * canvas.height
    const parts = Array.from({ length: count }, () => {
      const a = Math.random() * Math.PI * 2
      const sp = 2 + Math.random() * 6
      return {
        x: cx, y: cy,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2,
        life: 1, size: 2 + Math.random() * 5,
        spin: Math.random() * Math.PI,
      }
    })
    let raf = 0
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      let alive = false
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.life -= 0.016; p.spin += 0.1
        if (p.life <= 0) continue
        alive = true
        ctx.save()
        ctx.globalAlpha = Math.max(0, p.life)
        ctx.fillStyle = color
        ctx.translate(p.x, p.y)
        ctx.rotate(p.spin)
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size)
        ctx.restore()
      }
      if (alive) raf = requestAnimationFrame(tick)
      else ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [triggerId, color, originX, originY, count])

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 z-[25] h-full w-full" aria-hidden />
}
