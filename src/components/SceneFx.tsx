import { useEffect, useRef } from 'react'
import { createFrame, clearFrame, createFx, composite } from '../pixelfx/core/index.js'
// v80/v81 — hiệu ứng trang trí cảnh, copy nguyên file gốc pixelfx (MIT).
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
// @ts-ignore
import * as doubleSlash from '../pixelfx/fx/melee/double-slash.js'
// @ts-ignore
import * as arcaneOrb from '../pixelfx/fx/arcane/arcane-orb.js'
// @ts-ignore
import * as spiritFlame from '../pixelfx/fx/fire/spirit-flame.js'
// @ts-ignore
import * as sunburst from '../pixelfx/fx/holy/sunburst.js'
// @ts-ignore
import * as featherBurst from '../pixelfx/fx/holy/feather-burst.js'

/**
 * v81 — hiệu ứng cảnh đặt ĐÚNG VỊ TRÍ ICON (thay emoji trên tiêu đề/thẻ),
 * inline trong dòng layout, kích thước cân với thẻ/tiêu đề, co giãn theo
 * màn hình qua className (vd "w-16 sm:w-24"). Chỉ chạy khi cảnh đang
 * hiện: dừng khi trang ẩn / đang cuộn, mobile hạ khung hình, tôn trọng
 * giảm chuyển động. pointer-events none, không chặn cuộn/bấm.
 */
export type SceneFxVariant =
  | 'lobby-arena' | 'lobby-team' | 'lobby-camp'
  | 'map' | 'camp' | 'arena'
  | 'collection' | 'team' | 'upgrade' | 'maker' | 'shop' | 'friends'

const LAYERS: Record<SceneFxVariant, { mod: unknown; dx: number; dy: number; speed: number }[]> = {
  'lobby-arena': [
    { mod: portal, dx: 0, dy: 0, speed: 1 },
    { mod: doubleSlash, dx: 0, dy: 4, speed: 0.7 },
  ],
  'lobby-team': [{ mod: magicCircleCast, dx: 0, dy: 0, speed: 1 }],
  'lobby-camp': [{ mod: campfire, dx: 0, dy: 0, speed: 1 }],
  map: [
    { mod: spawnPortal, dx: 0, dy: 0, speed: 1 },
    { mod: runeCircle, dx: 0, dy: 6, speed: 1 },
  ],
  camp: [
    { mod: campfire, dx: -36, dy: 0, speed: 1 },
    { mod: slime, dx: 46, dy: 0, speed: 1 },
  ],
  arena: [
    { mod: holyPillar, dx: -30, dy: 0, speed: 0.8 },
    { mod: portal, dx: 38, dy: 0, speed: 1 },
  ],
  collection: [{ mod: arcaneOrb, dx: 0, dy: 0, speed: 1 }],
  team: [{ mod: magicCircleCast, dx: 0, dy: 0, speed: 0.9 }],
  upgrade: [{ mod: spiritFlame, dx: 0, dy: 0, speed: 1 }],
  maker: [{ mod: runeCircle, dx: 0, dy: 0, speed: 1 }],
  shop: [{ mod: sunburst, dx: 0, dy: 0, speed: 0.8 }],
  friends: [{ mod: featherBurst, dx: 0, dy: 0, speed: 0.9 }],
}

// Bề rộng khung cắt quanh điểm neo theo cảnh: sprite gốc nhỏ (~30px
// trong khung 240) nên cắt hẹp để hiệu ứng to rõ đúng vị trí icon.
const CROP: Record<SceneFxVariant, number> = {
  'lobby-arena': 92, 'lobby-team': 110, 'lobby-camp': 92,
  map: 120, camp: 168, arena: 176,
  collection: 96, team: 110, upgrade: 92, maker: 110, shop: 110, friends: 110,
}

const FW = 240
const FH = 210
const OX = 120
const OY = 178

export function SceneFx({ variant, size = 96, className = '' }: {
  variant: SceneFxVariant
  /** Bề rộng tối đa (px) khi không truyền class bề rộng. */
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
      // v81: cắt khung quanh điểm neo (sprite gốc chỉ chiếm giữa khung
      // 240px) để hiệu ứng to rõ đúng vị trí icon, không nhỏ xíu ở góc.
      const cw = CROP[variant]
      ctx.drawImage(off, OX - cw / 2, OY - cw * 0.82, cw, cw * (FH / FW), 0, 0, size, size * (FH / FW))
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
      className={`pointer-events-none relative z-[5] shrink-0 opacity-90 ${className}`}
      style={{ width: `clamp(${Math.round(size * 0.67)}px, ${(size * 0.17).toFixed(1)}vw, ${size}px)`, maxWidth: '100%', aspectRatio: `${FW} / ${FH}` }}
    />
  )
}
