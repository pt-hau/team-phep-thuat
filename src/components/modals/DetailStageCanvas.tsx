import { useEffect, useRef } from 'react'
import type { Element } from '../../game/types'

// v149: bệ dựng lại đúng cách demo 3D Nữ Hoàng — đĩa bệ và tinh thể đứng yên,
// chỉ mặt trên (vòng bông tuyết + bông tuyết giữa) xoay quanh trục đứng.
const PALETTE: Record<Element, { top: string; top2: string; side: string; rim: string; line: string; crystal: string; crystal2: string }> = {
  water: { top: '#2f7fc4', top2: '#1d5f9e', side: '#0b2c55', rim: '#c9973f', line: 'rgba(224,242,254,.85)', crystal: '#bae6fd', crystal2: '#38bdf8' },
  fire: { top: '#c2410c', top2: '#9a3412', side: '#431407', rim: '#f59e0b', line: 'rgba(255,237,213,.9)', crystal: '#fed7aa', crystal2: '#f97316' },
  lightning: { top: '#7c3aed', top2: '#5b21b6', side: '#2e1065', rim: '#facc15', line: 'rgba(237,233,254,.9)', crystal: '#ddd6fe', crystal2: '#a78bfa' },
}

function snowflake(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number, color: string, flat = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, flat); ctx.rotate(rot)
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, r / 7); ctx.lineCap = 'round'
  for (let i = 0; i < 6; i++) {
    ctx.save(); ctx.rotate((i * Math.PI) / 3)
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r)
    ctx.moveTo(0, -r * 0.55); ctx.lineTo(-r * 0.32, -r * 0.82)
    ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.32, -r * 0.82)
    ctx.stroke(); ctx.restore()
  }
  ctx.restore()
}

export default function DetailStageCanvas({ element }: { element: Element }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return
    const ctx = canvas.getContext('2d'); if (!ctx) return
    const pal = PALETTE[element]
    const W = canvas.width, H = canvas.height
    const cx = W / 2, cy = H * 0.52, rx = W * 0.47, ry = rx * 0.34, thick = H * 0.16
    let raf = 0
    const draw = (t: number) => {
      const ang = t / 9000 * Math.PI * 2 // mặt trên xoay 1 vòng / 9 giây
      ctx.clearRect(0, 0, W, H)
      // bóng + thân bệ đứng yên
      ctx.beginPath(); ctx.ellipse(cx, cy + thick + 10, rx * 1.02, ry * 1.05, 0, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(2,20,50,.45)'; ctx.fill()
      ctx.beginPath()
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI)
      ctx.lineTo(cx - rx, cy + thick)
      ctx.ellipse(cx, cy + thick, rx, ry, 0, Math.PI, 0, true)
      ctx.closePath(); ctx.fillStyle = pal.side; ctx.fill()
      // mặt trên
      const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, rx)
      grad.addColorStop(0, pal.top2); grad.addColorStop(0.55, pal.top); grad.addColorStop(1, pal.top2)
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = grad; ctx.fill()
      ctx.lineWidth = 5; ctx.strokeStyle = pal.rim; ctx.stroke()
      // vòng kẻ mặt trên
      for (const f of [0.86, 0.68, 0.5]) {
        ctx.beginPath(); ctx.ellipse(cx, cy, rx * f, ry * f, 0, 0, Math.PI * 2)
        ctx.lineWidth = 2; ctx.strokeStyle = pal.line; ctx.stroke()
      }
      // vạch chia xoay cùng mặt trên
      ctx.strokeStyle = pal.line; ctx.lineWidth = 2
      for (let i = 0; i < 12; i++) {
        const a = ang + (i * Math.PI) / 6
        ctx.beginPath()
        ctx.moveTo(cx + Math.cos(a) * rx * 0.68, cy + Math.sin(a) * ry * 0.68)
        ctx.lineTo(cx + Math.cos(a) * rx * 0.86, cy + Math.sin(a) * ry * 0.86)
        ctx.stroke()
      }
      // vòng bông tuyết xoay
      for (let i = 0; i < 10; i++) {
        const a = ang + (i * Math.PI) / 5
        const depth = 0.75 + 0.35 * Math.sin(a)
        snowflake(ctx, cx + Math.cos(a) * rx * 0.77, cy + Math.sin(a) * ry * 0.77, 11 * depth, a, pal.line, 0.45)
      }
      // bông tuyết giữa xoay
      snowflake(ctx, cx, cy, rx * 0.22, ang, 'rgba(191,219,254,.55)', ry / rx)
      // tinh thể đứng im quanh mép
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8
        const x = cx + Math.cos(a) * rx * 1.0
        const y = cy + Math.sin(a) * ry * 1.0
        const h = 34 + 16 * Math.max(0, Math.sin(a)), w = h * 0.34
        ctx.beginPath()
        ctx.moveTo(x, y - h); ctx.lineTo(x + w, y - h * 0.35); ctx.lineTo(x, y + h * 0.35); ctx.lineTo(x - w, y - h * 0.35); ctx.closePath()
        const cg = ctx.createLinearGradient(x - w, y, x + w, y)
        cg.addColorStop(0, pal.crystal2); cg.addColorStop(0.5, '#ffffff'); cg.addColorStop(1, pal.crystal)
        ctx.fillStyle = cg; ctx.shadowColor = pal.crystal2; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0
        ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x, y + h * 0.35)
        ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.5; ctx.stroke()
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [element])
  return <canvas ref={ref} width={560} height={240} className="detail-stage-canvas" aria-hidden />
}
