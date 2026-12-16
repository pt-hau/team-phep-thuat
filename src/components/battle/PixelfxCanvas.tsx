import { useEffect, useRef } from 'react'
import { createFrame, clearFrame, createFx, composite } from '../../pixelfx/core/index.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as flamePillar from '../../pixelfx/fx/fire/flame-pillar.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as fireRing from '../../pixelfx/fx/fire/fire-ring.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as fireTornado from '../../pixelfx/fx/fire/fire-tornado.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as spiritFlame from '../../pixelfx/fx/fire/spirit-flame.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as geyser from '../../pixelfx/fx/water/geyser.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as waveCrash from '../../pixelfx/fx/water/wave-crash.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as splash from '../../pixelfx/fx/water/splash.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as bubbles from '../../pixelfx/fx/water/bubbles.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as ripples from '../../pixelfx/fx/water/ripples.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as strike from '../../pixelfx/fx/lightning/lightning-strike.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as thunderclap from '../../pixelfx/fx/lightning/thunderclap.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as ballLightning from '../../pixelfx/fx/lightning/ball-lightning.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as chargeUp from '../../pixelfx/fx/lightning/charge-up.js'
import type { MobaFxKind } from './MobaSkillFx'

/**
 * v76 — hiệu ứng tung chiêu pixelfx (patch-gg/pixelfx, MIT) bản mềm.
 *
 * Thay lớp spritesheet pixel v75 (CodeManu/ansimuz) vốn lạc phong cách thẻ
 * anime: hiệu ứng vẽ bằng code canvas, scale mịn + blur nhẹ + phát sáng
 * cộng màu + palette anime theo hệ, TO vượt thẻ và NHIỀU LỚP chồng nhau
 * (cột chính + vòng nổ + lớp phụ hai bên). Chỉ là hình ảnh, không đổi luật
 * trận; nhịp chuỗi banner -> hiệu ứng ~900ms ở 1x giữ nguyên, x2 chia đôi.
 * Khung vẽ cắt quanh mục tiêu, glow nửa độ phân giải, mobile bớt lớp phụ.
 */

interface LayerDef {
  mod: unknown
  dx: number
  dy: number
  delay: number
  speed: number
  seed: number
  flip?: boolean
  /** true = nhuộm palette của loại chiêu; false = giữ màu gốc của hiệu ứng. */
  tint: boolean
}

const L = (
  mod: unknown, dx = 0, dy = 0, delay = 0, speed = 2, seed = 5, flip = false, tint = true,
): LayerDef => ({ mod, dx, dy, delay, speed, seed, flip, tint })

const PALETTES: Record<MobaFxKind, string[]> = {
  meteor: ['#2b0a2e', '#6d1039', '#b91c4d', '#e63b2e', '#f97316', '#fbbf24', '#fde68a', '#fff7d6', '#ffffff'],
  burn: ['#2b0a2e', '#6d1039', '#b91c4d', '#e63b2e', '#f97316', '#fbbf24', '#fde68a', '#fff7d6', '#ffffff'],
  wave: ['#082f49', '#075985', '#0284c7', '#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd', '#e0f2fe', '#ffffff'],
  lightning: ['#2e1065', '#5b21b6', '#7c3aed', '#8b5cf6', '#a78bfa', '#c4b5fd', '#a5f3fc', '#ecfeff', '#ffffff'],
  stun: ['#2e1065', '#5b21b6', '#7c3aed', '#8b5cf6', '#a78bfa', '#c4b5fd', '#a5f3fc', '#ecfeff', '#ffffff'],
  heal: ['#052e22', '#065f46', '#059669', '#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5', '#ffffff'],
  shield: ['#082f49', '#0e4a6e', '#0369a1', '#0284c7', '#38bdf8', '#7dd3fc', '#bae6fd', '#e0f2fe', '#ffffff'],
  drain: ['#2a0a3a', '#4c1d95', '#6d28d9', '#8b5cf6', '#a78bfa', '#c4b5fd', '#f0abfc', '#fae8ff', '#ffffff'],
}

const LAYERS: Record<MobaFxKind, LayerDef[]> = {
  meteor: [
    L(flamePillar, 0, 0, 0, 1.9, 5),
    L(fireRing, 0, 4, 0.1, 2.6, 8),
    L(fireTornado, -54, 2, 0.04, 1.8, 7),
    L(fireTornado, 54, 2, 0.1, 1.8, 11, true),
    L(spiritFlame, -82, -34, 0.08, 1.7, 3),
    L(spiritFlame, 82, -50, 0.16, 1.7, 9, true),
  ],
  burn: [
    L(fireTornado, 0, 0, 0, 1.9, 7),
    L(flamePillar, 0, 0, 0.06, 2.2, 13),
    L(spiritFlame, -46, -26, 0.05, 1.8, 3),
    L(spiritFlame, 46, -40, 0.13, 1.8, 9, true),
    L(fireRing, 0, 4, 0.14, 2.7, 8),
  ],
  wave: [
    L(geyser, 0, 0, 0, 3.0, 5),
    L(waveCrash, 0, 6, 0.14, 2.4, 8),
    L(splash, 0, 4, 0.22, 2.3, 12),
    L(bubbles, -58, -8, 0.02, 1.9, 4),
    L(bubbles, 58, -22, 0.12, 1.9, 9, true),
    L(ripples, 0, 8, 0.08, 2.1, 6),
  ],
  lightning: [
    L(strike, 0, 0, 0, 2.2, 5),
    L(thunderclap, 0, 2, 0.14, 2.5, 8, false, false),
    L(chargeUp, 0, 0, 0, 3.2, 6, false, false),
    L(ballLightning, -62, -58, 0.05, 1.9, 3),
    L(ballLightning, 62, -84, 0.12, 1.9, 11, true),
    L(strike, 44, 0, 0.18, 2.6, 17, true),
  ],
  stun: [
    L(ballLightning, 0, -52, 0, 2.0, 3),
    L(chargeUp, 0, 0, 0.02, 3.0, 6, false, false),
    L(ballLightning, -48, -26, 0.08, 2.0, 11, true),
    L(ballLightning, 48, -70, 0.14, 2.0, 17),
    L(thunderclap, 0, 2, 0.18, 2.6, 8, false, false),
  ],
  heal: [
    L(spiritFlame, 0, -6, 0, 1.8, 3),
    L(bubbles, -40, -4, 0.04, 2.0, 4),
    L(bubbles, 40, -18, 0.12, 2.0, 9, true),
    L(spiritFlame, -64, -38, 0.1, 1.7, 13),
    L(spiritFlame, 64, -52, 0.18, 1.7, 17, true),
    L(ripples, 0, 8, 0.06, 2.1, 6),
  ],
  shield: [
    L(bubbles, 0, -14, 0, 2.0, 4),
    L(bubbles, -52, -6, 0.06, 2.0, 9, true),
    L(bubbles, 52, -24, 0.12, 2.0, 13),
    L(splash, 0, 4, 0.1, 2.3, 12),
    L(ripples, 0, 8, 0.04, 2.1, 6),
    L(geyser, 0, 2, 0.16, 3.4, 21),
  ],
  drain: [
    L(spiritFlame, 0, -8, 0, 1.8, 3),
    L(fireRing, 0, 4, 0.08, 2.6, 8),
    L(bubbles, -48, -16, 0.05, 2.0, 4),
    L(bubbles, 48, -34, 0.13, 2.0, 9, true),
    L(spiritFlame, -72, -44, 0.12, 1.7, 13),
    L(spiritFlame, 72, -60, 0.2, 1.7, 17, true),
  ],
}

// Khung vẽ cắt quanh mục tiêu (world px của pixelfx); điểm neo = chân thẻ.
const FW = 380
const FH = 330
const OX = 190
const OY = 262

export function PixelfxCanvas({ kind, leader, scale, speed, tx, targetSide, compact, fxId }: {
  kind: MobaFxKind
  leader: boolean
  /** Hệ số quy mô theo bậc (profile.scale của MobaSkillFx). */
  scale: number
  speed: 1 | 2
  /** Vị trí mục tiêu theo % sân đấu. */
  tx: number
  targetSide: 'player' | 'enemy'
  compact: boolean
  fxId: number
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const parent = canvas?.parentElement
    if (!canvas || !parent) return
    const w = parent.clientWidth
    const h = parent.clientHeight
    if (!w || !h) return
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const frame = createFrame(FW, FH)
    const img = new ImageData(FW, FH)
    const off = document.createElement('canvas')
    off.width = FW
    off.height = FH
    const octx = off.getContext('2d')
    const glow = document.createElement('canvas')
    glow.width = FW >> 1
    glow.height = FH >> 1
    const gctx = glow.getContext('2d')
    if (!octx || !gctx) return

    // Thủ lĩnh: thêm 1 lớp chính lệch bên, to/nhiều lớp nhất.
    // Mobile: bỏ 2 lớp phụ ngoài cùng cho nhẹ.
    let defs = LAYERS[kind]
    if (leader) defs = [...defs, { ...defs[0], dx: defs[0].dx - 40, delay: 0.12, seed: 29, flip: true },
      { ...defs[0], dx: defs[0].dx + 40, delay: 0.2, seed: 31 }]
    if (compact) defs = defs.slice(0, 4)

    const palette = PALETTES[kind]
    const layers = defs.map((d) => ({
      ...d,
      fx: createFx(d.mod, {
        x: OX + d.dx,
        y: OY + d.dy,
        seed: d.seed + (fxId % 97),
        flip: d.flip ?? false,
        light: 1.5,
        ...(d.tint ? { palette } : {}),
      }),
    }))

    // world px -> CSS px: to vượt thẻ (thẻ desktop ~211-256px, cột chính
    // ~140 world px -> ~300-430px tùy bậc; thủ lĩnh lớn nhất).
    const factor = (compact ? 1.5 : 2.05) * scale
    // Điểm neo = chân thẻ đang đánh (đo từ bố cục trận thật; tx/ty của
    // lớp MOBA là tâm hiệu ứng nên lệch chân thẻ, nhất là desktop).
    const anchorX = (compact ? tx / 100 : targetSide === 'enemy' ? 0.815 : 0.18) * w
    const anchorY = (compact
      ? targetSide === 'enemy' ? 0.31 : 0.83
      : targetSide === 'enemy' ? 0.435 : 0.725) * h
    const total = 0.95 / speed

    let raf = 0
    let last = performance.now()
    let t = 0
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      t += dt
      const ft = t * speed
      for (const l of layers) if (ft >= l.delay) l.fx.update(dt * speed * l.speed)

      clearFrame(frame)
      for (const l of layers) if (ft >= l.delay) l.fx.draw(frame)
      composite(frame, img.data, null, 1.4)
      octx.putImageData(img, 0, 0)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = ft > 0.72 ? Math.max(0, 1 - (ft - 0.72) / 0.23) : 1
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      const dw = FW * factor
      const dh = FH * factor
      const dx = anchorX - OX * factor
      const dy = anchorY - OY * factor
      ctx.filter = 'blur(0.7px) saturate(1.28) brightness(1.08)'
      ctx.drawImage(off, dx, dy, dw, dh)
      gctx.clearRect(0, 0, glow.width, glow.height)
      gctx.drawImage(off, 0, 0, glow.width, glow.height)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha *= 0.55
      ctx.filter = 'blur(9px) saturate(1.35)'
      ctx.drawImage(glow, dx, dy, dw, dh)
      ctx.globalCompositeOperation = 'source-over'
      ctx.filter = 'none'
      ctx.globalAlpha = 1

      if (t < total) raf = requestAnimationFrame(tick)
      else ctx.clearRect(0, 0, w, h)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [kind, leader, scale, speed, tx, targetSide, compact, fxId])

  return <canvas ref={ref} className="moba-fx-pixelfx" data-testid="pixelfx-vfx" data-kind={kind} aria-hidden />
}
