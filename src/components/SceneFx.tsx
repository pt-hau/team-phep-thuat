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
  | 'building-tower' | 'building-mine' | 'building-camp'

// v83: palette sáng cho hiệu ứng arcane/holy — palette gốc tím tối chìm
// hẳn vào nền cảnh tím (thẻ Ghép đội trống trơn trong ảnh user).
const BRIGHT_ARCANE = ['#2e1065', '#5b21b6', '#7c3aed', '#a855f7', '#c084fc', '#e9d5ff', '#a5f3fc', '#ffffff']
const BRIGHT_HOLY = ['#713f12', '#a16207', '#ca8a04', '#eab308', '#facc15', '#fde68a', '#fef9c3', '#ffffff']

const LAYERS: Record<SceneFxVariant, { mod: unknown; dx: number; dy: number; speed: number; palette?: string[] }[]> = {
  'lobby-arena': [
    { mod: portal, dx: -6, dy: 0, speed: 1 },
    { mod: doubleSlash, dx: -6, dy: 4, speed: 0.7 },
  ],
  'lobby-team': [
    { mod: magicCircleCast, dx: 0, dy: -22, speed: 1.5, palette: BRIGHT_ARCANE },
    { mod: runeCircle, dx: 0, dy: -18, speed: 1.2, palette: BRIGHT_ARCANE },
  ],
  'lobby-camp': [{ mod: campfire, dx: 0, dy: 0, speed: 1 }],
  map: [
    { mod: spawnPortal, dx: 0, dy: 0, speed: 1.1, palette: BRIGHT_ARCANE },
    { mod: runeCircle, dx: 0, dy: 6, speed: 1.1, palette: BRIGHT_ARCANE },
  ],
  camp: [
    { mod: campfire, dx: -36, dy: 0, speed: 1 },
    { mod: slime, dx: 46, dy: 0, speed: 1 },
  ],
  arena: [
    { mod: holyPillar, dx: -30, dy: 0, speed: 0.9, palette: BRIGHT_HOLY },
    { mod: portal, dx: 38, dy: 0, speed: 1 },
  ],
  collection: [{ mod: arcaneOrb, dx: 0, dy: 0, speed: 1, palette: BRIGHT_ARCANE }],
  team: [
    { mod: magicCircleCast, dx: 0, dy: -22, speed: 1.4, palette: BRIGHT_ARCANE },
    { mod: runeCircle, dx: 0, dy: -18, speed: 1.1, palette: BRIGHT_ARCANE },
  ],
  upgrade: [{ mod: spiritFlame, dx: 0, dy: 0, speed: 1 }],
  maker: [{ mod: runeCircle, dx: 0, dy: 0, speed: 1.1, palette: BRIGHT_ARCANE }],
  shop: [{ mod: sunburst, dx: 0, dy: 0, speed: 0.8, palette: BRIGHT_HOLY }],
  friends: [{ mod: featherBurst, dx: 0, dy: 0, speed: 1, palette: BRIGHT_HOLY }],
  // v86: hiệu ứng nhỏ riêng từng công trình quân trại, lặp liên tục.
  'building-tower': [{ mod: holyPillar, dx: 0, dy: 0, speed: 0.9, palette: BRIGHT_HOLY }],
  'building-mine': [{ mod: arcaneOrb, dx: 0, dy: 0, speed: 1, palette: BRIGHT_ARCANE }],
  'building-camp': [{ mod: campfire, dx: 0, dy: 0, speed: 1 }],
}

// Bề rộng khung cắt quanh điểm neo theo cảnh: sprite gốc nhỏ (~30px
// trong khung 240) nên cắt hẹp để hiệu ứng to rõ đúng vị trí icon.
// v83: cắt hẹp hơn nữa cho 3 thẻ sảnh (hiệu ứng to cân thẻ, không nhỏ
// xíu lệch góc như ảnh user 16/12).
const CROP: Record<SceneFxVariant, number> = {
  // v88: 3 thẻ sảnh cùng khung cắt 84 — lõi cổng phép/vòng phép/lửa trại
  // to tương đương (trước đây Ghép đội cắt 96 nên lõi nhỏ hơn 2 thẻ kia).
  'lobby-arena': 84, 'lobby-team': 84, 'lobby-camp': 84,
  map: 110, camp: 160, arena: 168,
  collection: 88, team: 96, upgrade: 84, maker: 100, shop: 82, friends: 74,
  'building-tower': 128, 'building-mine': 84, 'building-camp': 80,
}
// v83: lệch khung cắt lên cho hiệu ứng cột sáng/vòng phép mặt đất
// (magic-circle-cast: vòng nằm sát điểm neo, cột sáng vươn cao — cắt
// quanh điểm neo như cũ thì vòng bị tiêu đề che, cột bị cắt cụt).
const CROP_DY: Partial<Record<SceneFxVariant, number>> = {
  arena: -8, map: -6, 'building-tower': -14,
  // v84: cột sáng vòng phép vươn cao — dời khung cắt lên để đỉnh cột
  // nằm trọn trong đệm, không chạm mép trên canvas.
  // v88: 3 thẻ sảnh cùng CROP_DY -24 — điểm neo mặt đất của cổng phép /
  // vòng phép / lửa trại nằm cùng một đường baseline phía trên tiêu đề
  // (trước đây Ghép đội -38 nên vòng phép thấp sát chữ, 2 thẻ kia 0).
  'lobby-arena': -24, 'lobby-team': -24, 'lobby-camp': -24, team: -38,
}

// v84: khung vẽ nới rộng + đệm trong suốt (BLEED) quanh hiệu ứng.
// Trước đây khung cắt hẹp (80–168 world px) vẽ kín canvas nên quầng
// sáng/hạt bay vượt khung bị cắt cụt thẳng ở cạnh canvas/thẻ (user
// phản hồi 16/12). Nay canvas hiển thị to hơn ô layout BLEED mỗi phía
// (wrapper giữ nguyên kích thước/vị trí icon, canvas tràn ra ngoài
// bằng position absolute, pointer-events none) và khung cắt nới theo
// cùng tỉ lệ nên lõi hiệu ứng giữ nguyên độ to, phần phát sáng/hạt
// nằm trọn trong đệm trong suốt, mờ dần tự nhiên thay vì vết cắt.
const BLEED = 0.55
const FW = 360
const FH = 320
const OX = 180
const OY = 258

export function SceneFx({ variant, size = 96, className = '', bleed = BLEED, fluidWidth }: {
  variant: SceneFxVariant
  /** Bề rộng tối đa (px) khi không truyền class bề rộng. */
  size?: number
  className?: string
  /** v89: đệm tràn quanh lõi — thẻ công trình dùng đệm nhỏ để hiệu ứng
   *  to mà vẫn nằm gọn trong card, không tràn ra ngoài card. */
  bleed?: number
  /** v90: bề rộng co giãn theo tỉ lệ thẻ chứa (cqw) thay px cố định —
   *  màn lớn hiệu ứng to theo thẻ, màn nhỏ thu gọn cân đối. Thẻ chứa
   *  cần container-type: inline-size. */
  fluidWidth?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    // Canvas thật to hơn ô layout theo BLEED (đệm trong suốt quanh lõi).
    const viewW = size * (1 + bleed * 2)
    const viewH = viewW * (FH / FW)
    canvas.width = Math.round(viewW * dpr)
    canvas.height = Math.round(viewH * dpr)
    const frame = createFrame(FW, FH)
    const img = new ImageData(FW, FH)
    const off = document.createElement('canvas')
    off.width = FW
    off.height = FH
    const octx = off.getContext('2d')
    if (!octx) return
    const layers = LAYERS[variant].map((d, i) => ({
      ...d,
      age: 0,
      seed: 7 + i * 13,
      fx: createFx(d.mod, { x: OX + d.dx, y: OY + d.dy, seed: 7 + i * 13, light: 1.6, ...(d.palette ? { palette: d.palette } : {}) }),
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
      for (const l of layers) {
        l.age += dt * l.speed
        // v83: hiệu ứng one-shot (vòng phép Ghép đội, cổng bản đồ, cột
        // sáng đấu trường, lông vũ bạn bè, chém đôi) chạy hết thời lượng
        // là tắt hẳn — trước đây thẻ Ghép đội trống trơn sau ~4 giây.
        // Hết vòng thì tạo lại với seed mới để hiệu ứng sống liên tục.
        const meta = (l.mod as { meta?: { loop?: boolean; duration?: number } }).meta
        if (meta && !meta.loop && meta.duration && l.age >= meta.duration + 0.35) {
          l.age = 0
          l.seed += 17
          l.fx = createFx(l.mod, { x: OX + l.dx, y: OY + l.dy, seed: l.seed, light: 1.6, ...(l.palette ? { palette: l.palette } : {}) })
        }
        l.fx.update(dt * l.speed)
      }
      clearFrame(frame)
      for (const l of layers) l.fx.draw(frame)
      composite(frame, img.data, null, 1.5)
      octx.putImageData(img, 0, 0)
      const cw0 = viewW
      const ch0 = viewH
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cw0, ch0)
      // Khung cắt gốc (v83) nới theo BLEED quanh cùng tâm: lõi hiệu ứng
      // giữ nguyên độ to, đệm trong suốt chứa quầng sáng/hạt bay.
      const cw = CROP[variant]
      const k = 1 + bleed * 2
      const srcW = cw * k
      const srcH = cw * (FH / FW) * k
      const srcX = Math.min(Math.max(0, OX - srcW / 2), FW - srcW)
      const srcY = Math.min(
        Math.max(0, OY - cw * 0.82 + (CROP_DY[variant] ?? 0) - (srcH - cw * (FH / FW)) / 2),
        FH - srcH,
      )
      // v83: đĩa sáng mờ sau hiệu ứng — tách khỏi nền cảnh để không bị
      // nền thẻ nuốt, đọc như icon lớn của thẻ/tiêu đề. Tâm đĩa neo tại
      // điểm neo hiệu ứng, bán kính theo ô layout (không theo canvas đệm).
      const ax = ((OX - srcX) / srcW) * cw0
      const ay = ((OY - srcY) / srcH) * ch0
      const disc = ctx.createRadialGradient(ax, ay - size * 0.18, 2, ax, ay - size * 0.18, size * 0.46)
      disc.addColorStop(0, 'rgba(30,16,64,0.55)')
      disc.addColorStop(0.72, 'rgba(30,16,64,0.28)')
      disc.addColorStop(1, 'rgba(30,16,64,0)')
      ctx.fillStyle = disc
      ctx.beginPath()
      ctx.ellipse(ax, ay - size * 0.18, size * 0.46, size * 0.4, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.filter = 'blur(0.5px) saturate(1.35) brightness(1.14)'
      ctx.drawImage(off, srcX, srcY, srcW, srcH, 0, 0, cw0, ch0)
      ctx.filter = 'none'
      // v84: mờ dần alpha ở sát mép canvas — hạt/cột sáng chạm mép đệm
      // tan tự nhiên, không còn vết cắt thẳng ở cạnh thẻ div.
      ctx.globalCompositeOperation = 'destination-out'
      const fade = (x0: number, y0: number, x1: number, y1: number) => {
        const g = ctx.createLinearGradient(x0, y0, x1, y1)
        g.addColorStop(0, 'rgba(0,0,0,1)')
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, cw0, ch0)
      }
      fade(0, 0, 0, ch0 * 0.1)
      fade(0, ch0, 0, ch0 * 0.9)
      fade(0, 0, cw0 * 0.07, 0)
      fade(cw0, 0, cw0 * 0.93, 0)
      ctx.globalCompositeOperation = 'source-over'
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
  }, [variant, size, bleed])

  // v84: wrapper giữ đúng ô layout/vị trí icon như v83; canvas to hơn
  // wrapper BLEED mỗi phía, căn giữa tràn ra ngoài — quầng sáng/hạt
  // vượt ô icon không bị cắt ở cạnh thẻ div nữa. Không gây tràn ngang
  // trang (canvas absolute, pointer-events none, tổ tiên cuộn vẫn cắt
  // ở mép trang như mọi nội dung khác nhưng phần đó chỉ là đệm trong).
  return (
    <span
      aria-hidden
      className={`pointer-events-none relative z-[5] block shrink-0 ${className}`}
      style={{ width: fluidWidth ?? `clamp(${Math.round(size * 0.67)}px, ${(size * 0.17).toFixed(1)}vw, ${size}px)`, maxWidth: '100%', aspectRatio: `${FW} / ${FH}` }}
    >
      <canvas
        ref={ref}
        data-testid={`scene-fx-${variant}`}
        className="absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 opacity-100"
        style={{ width: `${(1 + bleed * 2) * 100}%`, aspectRatio: `${FW} / ${FH}` }}
      />
    </span>
  )
}
