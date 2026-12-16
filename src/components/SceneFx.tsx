import { useEffect, useRef } from 'react'
import { createFrame, clearFrame, createFx, composite } from '../pixelfx/core/index.js'
// v80 — hiệu ứng trang trí cảnh, copy nguyên file gốc pixelfx (MIT).
// @ts-ignore
import * as magicCircleCast from '../pixelfx/fx/arcane/magic-circle-cast.js'
// @ts-ignore
import * as runeCircle from '../pixelfx/fx/arcane/rune-circle.js'
// @ts-ignore
import * as spawnPortal from '../pixelfx/fx/spawn/spawn-portal.js'
// @ts-ignore
import * as campfire from '../pixelfx/fx/fire/campfire.js'
// @ts-ignore
import * as slime from '../pixelfx/fx/critters/slime.js'
// @ts-ignore
import * as holyPillar from '../pixelfx/fx/holy/holy-pillar.js'
// @ts-ignore
import * as portal from '../pixelfx/fx/arcane/portal.js'

/**
 * v80 — điểm nhấn sống cho cảnh game bằng hiệu ứng gốc pixelfx (MIT),
 * bản mềm phát sáng, vòng lặp nhẹ. Chỉ chạy khi cảnh đang hiện: dừng khi
 * trang ẩn / đang cuộn, mobile hạ khung hình, tôn trọng giảm chuyển động.
 * pointer-events none, không che nút/chữ.
 */
export type SceneFxVariant = 'lobby' | 'map' | 'camp' | 'arena'

const LAYERS: Record<SceneFxVariant, { mod: unknown; dx: number; dy: number; speed: number }[]> = {
  lobby: [
    { mod: magicCircleCast, dx: 0, dy: 0, speed: 1 },
  ],
  map: [
    { mod: spawnPortal, dx: 0, dy: 0, speed: 1 },
    { mod: runeCircle, dx: 0, dy: 6, speed: 1 },
  ],
  camp: [
    { mod: campfire, dx: -34, dy: 0, speed: 1 },
    { mod: slime, dx: 44, dy: 0, speed: 1 },
  ],
  arena: [
    { mod: holyPillar, dx: 0, dy: 0, speed: 0.8 },
    { mod: portal, dx: 0, dy: 0, speed: 1 },
  ],
}

const FW = 240
const FH = 210
const OX = 120
const OY = 178

export function SceneFx({ variant, size = 150, className = '' }: {
  variant: SceneFxVariant
  size?: number
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    canvas.width = Math.round(size * dpr)
    canvas.height = Math.round(size * (FH / FW) * dpr)
    const frame = createFrame(FW, FH)
    const img = new ImageData(FW, FH)
    const off = document.createElement('canvas')
    off.width = FW
    off.height = FH
    const octx = off.getContext('2d')
    if (!octx) return
    const layers = LAYERS[variant].map((d, i) => ({
      ...d,
      fx: createFx(d.mod, { x: OX + d.dx, y: OY + d.dy, seed: 7 + i * 13, light: 1.4 }),
    }))
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const compact = window.matchMedia('(max-width: 640px)').matches
    const frameMs = compact ? 50 : 33
    let raf = 0
    let last = performance.now()
    let lastDraw = 0
    let scrollingUntil = 0
    const onScroll = () => { scrollingUntil = performance.now() + 180 }
    window.addEventListener('scroll', onScroll, { passive: true, capture: true })
    const draw = (dt: number) => {
      for (const l of layers) l.fx.update(dt * l.speed)
      clearFrame(frame)
      for (const l of layers) l.fx.draw(frame)
      composite(frame, img.data, null, 1.35)
      octx.putImageData(img, 0, 0)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size * (FH / FW))
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.filter = 'blur(0.6px) saturate(1.25) brightness(1.06)'
      ctx.drawImage(off, 0, 0, size, size * (FH / FW))
      ctx.filter = 'none'
    }
    if (reduced) {
      draw(0.6)
      return () => window.removeEventListener('scroll', onScroll, { capture: true })
    }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (document.hidden || now < scrollingUntil || now - lastDraw < frameMs) return
      lastDraw = now
      draw(dt)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll, { capture: true })
    }
  }, [variant, size])

  return (
    <canvas
      ref={ref}
      data-testid={`scene-fx-${variant}`}
      aria-hidden
      className={`pointer-events-none absolute z-[5] opacity-80 ${className}`}
      style={{ width: size, height: size * (FH / FW) }}
    />
  )
}
