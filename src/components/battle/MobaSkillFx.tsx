import { useEffect, useMemo, useRef } from 'react'
import type { CSSProperties } from 'react'
import { ELEMENT_COLOR } from '../../data/stamps'
import { LEADER_VFX_SHEETS, VFX_SHEETS } from '../../data/skillAssets'
import type { BattleUnit, Rarity } from '../../game/types'
import type { SkillFx } from './types'

/**
 * v42 — hiệu ứng tung chiêu kiểu MOBA.
 *
 * Lớp này chỉ là hình ảnh: không đọc/ghi trạng thái trận, không đổi luật.
 * Hình chính (thiên thạch, sóng, sét, vòm...) là DOM/SVG chạy bằng
 * transform/opacity; hạt phụ vẽ một lần bằng canvas rồi tự dừng. Quy mô
 * tăng theo bậc tem, tiến hóa cộng thêm một nấc, kỹ năng thủ lĩnh luôn là
 * bản phóng đại. Mobile giảm một nửa số hạt (xem `compact` bên dưới).
 */
export type MobaFxKind = 'meteor' | 'wave' | 'lightning' | 'burn' | 'stun' | 'heal' | 'shield' | 'drain'

interface FxProfile {
  /** Hệ số kích thước hình chính. */
  scale: number
  /** Số hạt canvas tối đa trên desktop. */
  particles: number
  /** Độ sáng lóe toàn sân (0 = không lóe, dành cho N/R). */
  flash: number
  /** Biên độ rung sân tính bằng px (0 = không rung, dành cho N/R). */
  shake: number
  /** Số thiên thạch / tia sét / lớp sóng chính. */
  volley: number
}

const RARITY_PROFILE: Record<Rarity, FxProfile> = {
  white: { scale: 0.68, particles: 24, flash: 0, shake: 0, volley: 1 },
  green: { scale: 0.82, particles: 34, flash: 0, shake: 0, volley: 1 },
  blue: { scale: 0.98, particles: 48, flash: 0.16, shake: 4, volley: 2 },
  purple: { scale: 1.18, particles: 66, flash: 0.32, shake: 7, volley: 3 },
  orange: { scale: 1.4, particles: 86, flash: 0.5, shake: 10, volley: 4 },
}

const LEADER_PROFILE: FxProfile = { scale: 1.58, particles: 104, flash: 0.6, shake: 13, volley: 7 }

/** Màu nhấn riêng cho tem VIP; tem còn lại dùng màu phụ theo loại hiệu ứng. */
const VIP_ACCENT: Record<string, string> = {
  'than-ho-loi': '#fbbf24',
  'thuy-than': '#e0f2fe',
  'triet-huy-song-kiem': '#22d3ee',
  'bang-ma': '#a5f3fc',
  'quy-vuc-sau': '#2dd4bf',
  'phuong-hoang': '#fda4af',
  'ky-lan-bong-toi': '#fbbf24',
}

function resolveKind(fx: NonNullable<SkillFx>): MobaFxKind {
  // Kỹ năng thủ lĩnh luôn là bản thiên tai theo hệ, bất kể effect gốc
  // (Lửa = mưa thiên thạch, Nước = sóng thần, Sét = bão sét).
  if (fx.leader) return fx.element === 'fire' ? 'meteor' : fx.element === 'water' ? 'wave' : 'lightning'
  if (fx.effect === 'damage') return fx.element === 'fire' ? 'meteor' : fx.element === 'water' ? 'wave' : 'lightning'
  return fx.effect
}

function resolveProfile(fx: NonNullable<SkillFx>, actor: BattleUnit | undefined): FxProfile {
  if (fx.leader) return LEADER_PROFILE
  const base = RARITY_PROFILE[actor?.rarity ?? 'blue']
  if (!actor?.evolved) return base
  // Tiến hóa = bản tăng cường: to hơn, nhiều hạt hơn, rung/lóe nhỉnh hơn.
  return {
    scale: Math.min(1.55, base.scale * 1.12),
    particles: Math.min(96, Math.round(base.particles * 1.25)),
    flash: Math.min(0.58, base.flash + 0.08),
    shake: base.shake + 2,
    volley: base.volley + (base.volley >= 3 ? 1 : 0),
  }
}

/** Biên độ rung sân cho BattleView, dùng chung một bảng quy mô với hiệu ứng. */
export function skillFxShake(fx: NonNullable<SkillFx>, actor: BattleUnit | undefined): number {
  return resolveProfile(fx, actor).shake
}

function accentFor(kind: MobaFxKind, actor: BattleUnit | undefined): string {
  if (actor && VIP_ACCENT[actor.key]) return VIP_ACCENT[actor.key]
  switch (kind) {
    case 'meteor': return '#fde047'
    case 'wave': return '#bae6fd'
    case 'lightning': return '#fef08a'
    case 'burn': return '#fde047'
    case 'stun': return '#facc15'
    case 'heal': return '#86efac'
    case 'shield': return '#a5f3fc'
    case 'drain': return '#c084fc'
  }
}

/** RNG xác định theo id hiệu ứng: render lại không làm hạt nhảy vị trí. */
function seeded(seed: number) {
  let s = (seed % 2147483647) || 1
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

interface Particle {
  x: number; y: number; vx: number; vy: number
  delay: number; life: number; maxLife: number
  size: number; color: string; shape: 'dot' | 'streak' | 'cross' | 'bubble' | 'star' | 'soul'
  angle: number; radius: number; spin: number
}

function MobaParticles({ kind, fxId, count, tx, ty, ax, ay, dir, color, accent, speed }: {
  kind: MobaFxKind; fxId: number; count: number
  tx: number; ty: number; ax: number; ay: number; dir: number
  color: string; accent: string; speed: number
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
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const rand = seeded(fxId)
    const cx = (tx / 100) * w
    const cy = (ty / 100) * h
    const sx = (ax / 100) * w
    const sy = (ay / 100) * h
    const palette = [color, accent, '#ffffff']
    const pick = () => palette[Math.floor(rand() * palette.length)]
    const impact = kind === 'meteor' || kind === 'wave' || kind === 'lightning' ? 0.34 : 0.06

    const parts: Particle[] = Array.from({ length: count }, (_, i) => {
      const a = rand() * Math.PI * 2
      const base: Particle = {
        x: cx, y: cy, vx: 0, vy: 0,
        delay: impact + rand() * 0.18,
        life: 0, maxLife: 0.45 + rand() * 0.45,
        size: 2 + rand() * 4.5,
        color: pick(), shape: 'dot',
        angle: a, radius: 24 + rand() * 58, spin: (rand() - 0.5) * 7,
      }
      switch (kind) {
        case 'meteor':
          if (i % 5 < 2) { // vệt lửa rơi kèm thiên thạch
            base.x = cx + (rand() - 0.5) * w * 0.34
            base.y = cy - h * (0.34 + rand() * 0.3)
            base.vx = dir * (70 + rand() * 90); base.vy = 330 + rand() * 220
            base.delay = rand() * 0.3; base.shape = 'streak'; base.size = 3 + rand() * 5
          } else { // tàn lửa văng khi chạm đất
            const sp = 90 + rand() * 280
            base.vx = Math.cos(a) * sp; base.vy = Math.sin(a) * sp - 150
          }
          break
        case 'wave':
          base.x = cx - dir * rand() * w * 0.3
          base.y = cy + (rand() - 0.62) * h * 0.34
          base.vx = dir * (180 + rand() * 300); base.vy = -70 - rand() * 190
          base.shape = i % 3 === 0 ? 'bubble' : 'dot'
          base.delay = 0.08 + rand() * 0.34
          break
        case 'lightning': {
          const sp = 120 + rand() * 340
          base.vx = Math.cos(a) * sp; base.vy = Math.sin(a) * sp - 60
          base.shape = i % 2 ? 'streak' : 'dot'
          base.maxLife = 0.28 + rand() * 0.34
          break
        }
        case 'burn':
          base.x = cx + (rand() - 0.5) * 92
          base.y = cy + 34 + rand() * 26
          base.vx = (rand() - 0.5) * 54; base.vy = -(130 + rand() * 210)
          base.delay = rand() * 0.42
          break
        case 'stun':
          base.shape = i % 3 === 0 ? 'star' : 'dot'
          base.delay = rand() * 0.2
          base.maxLife = 0.62 + rand() * 0.3
          break
        case 'heal':
          base.x = cx + (rand() - 0.5) * 104
          base.y = cy + 52 + rand() * 24
          base.vx = (rand() - 0.5) * 36; base.vy = -(105 + rand() * 150)
          base.shape = i % 4 === 0 ? 'cross' : 'dot'
          base.delay = rand() * 0.38
          break
        case 'shield':
          base.shape = i % 3 === 0 ? 'bubble' : 'dot'
          base.delay = rand() * 0.3
          base.maxLife = 0.58 + rand() * 0.32
          break
        case 'drain':
          base.shape = 'soul'
          base.delay = 0.05 + rand() * 0.42
          base.maxLife = 0.52 + rand() * 0.22
          base.size = 3.5 + rand() * 5
          break
      }
      base.life = base.maxLife
      return base
    })

    const duration = 1.08 / speed
    let raf = 0
    let last = performance.now()
    const started = last
    const tick = (now: number) => {
      const elapsed = (now - started) / 1000 * speed
      const dt = Math.min(0.05, (now - last) / 1000) * speed
      last = now
      ctx.clearRect(0, 0, w, h)
      let alive = false
      for (const p of parts) {
        if (elapsed < p.delay) { alive = true; continue }
        p.life -= dt
        if (p.life <= 0) continue
        alive = true
        const age = p.maxLife - p.life
        const alpha = Math.max(0, Math.min(1, p.life / p.maxLife)) * Math.min(1, age * 9)
        let x = p.x
        let y = p.y
        if (kind === 'stun' || kind === 'shield') {
          const ang = p.angle + elapsed * (kind === 'stun' ? 5.2 : 2.7)
          x = cx + Math.cos(ang) * p.radius
          y = cy - 18 + Math.sin(ang) * p.radius * 0.52
        } else if (kind === 'drain') {
          const t = Math.min(1, age / p.maxLife)
          const bend = Math.sin(t * Math.PI) * 54
          x = cx + (sx - cx) * t
          y = cy + (sy - cy) * t - bend + Math.sin(elapsed * 9 + p.angle) * 7
        } else {
          p.x += p.vx * dt
          p.y += p.vy * dt
          if (kind === 'meteor' || kind === 'wave' || kind === 'lightning') p.vy += 520 * dt
          if (kind === 'burn' || kind === 'heal') p.x += Math.sin(elapsed * 7 + p.angle) * 22 * dt
          x = p.x; y = p.y
        }
        ctx.save()
        ctx.globalAlpha = alpha
        ctx.fillStyle = p.color
        ctx.strokeStyle = p.color
        ctx.lineWidth = Math.max(1.4, p.size * 0.42)
        ctx.lineCap = 'round'
        if (p.shape === 'streak') {
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x - p.vx * 0.045, y - p.vy * 0.045)
          ctx.stroke()
        } else if (p.shape === 'bubble') {
          ctx.beginPath(); ctx.arc(x, y, p.size * 1.15, 0, Math.PI * 2); ctx.stroke()
          ctx.beginPath(); ctx.arc(x - p.size * 0.35, y - p.size * 0.35, p.size * 0.28, 0, Math.PI * 2); ctx.fill()
        } else if (p.shape === 'cross') {
          const s = p.size * 1.5
          ctx.beginPath()
          ctx.moveTo(x - s, y); ctx.lineTo(x + s, y)
          ctx.moveTo(x, y - s); ctx.lineTo(x, y + s)
          ctx.stroke()
        } else if (p.shape === 'star') {
          const s = p.size * 1.7
          ctx.translate(x, y); ctx.rotate(elapsed * p.spin)
          ctx.beginPath()
          ctx.moveTo(0, -s); ctx.lineTo(s * 0.28, -s * 0.28); ctx.lineTo(s, 0); ctx.lineTo(s * 0.28, s * 0.28)
          ctx.lineTo(0, s); ctx.lineTo(-s * 0.28, s * 0.28); ctx.lineTo(-s, 0); ctx.lineTo(-s * 0.28, -s * 0.28)
          ctx.closePath(); ctx.fill()
        } else if (p.shape === 'soul') {
          ctx.beginPath(); ctx.arc(x, y, p.size, 0, Math.PI * 2); ctx.fill()
          ctx.globalAlpha = alpha * 0.55
          ctx.beginPath(); ctx.arc(x - (sx - cx) * 0.035, y + 8, p.size * 0.62, 0, Math.PI * 2); ctx.fill()
        } else {
          ctx.beginPath(); ctx.arc(x, y, p.size * (kind === 'burn' ? Math.max(0.25, p.life / p.maxLife) : 1), 0, Math.PI * 2); ctx.fill()
        }
        ctx.restore()
      }
      if (alive && elapsed < duration + 0.25) raf = requestAnimationFrame(tick)
      else ctx.clearRect(0, 0, w, h)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [kind, fxId, count, tx, ty, ax, ay, dir, color, accent, speed])

  return <canvas ref={ref} className="moba-fx-particles" aria-hidden />
}

function boltPath(tx: number, ty: number, offset: number, seed: number): string {
  const rand = seeded(seed)
  const points: string[] = []
  const segments = 7
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const jitter = i === 0 || i === segments ? 0 : (rand() - 0.5) * 7
    points.push(`${(tx + offset * (1 - t) + jitter).toFixed(1)},${(-4 + (ty + 4) * t).toFixed(1)}`)
  }
  return `M${points.join(' L')}`
}

export function MobaSkillFx({ fx, target, actor, speed }: {
  fx: NonNullable<SkillFx>
  target: BattleUnit | null | undefined
  actor: BattleUnit | undefined
  speed: 1 | 2
}) {
  const compact = typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches
  const kind = resolveKind(fx)
  const profile = resolveProfile(fx, actor)
  const color = kind === 'heal' ? '#34d399' : ELEMENT_COLOR[fx.element]
  const accent = accentFor(kind, actor)
  const targetSide = target?.side ?? actor?.side ?? 'enemy'
  const actorSide = actor?.side ?? targetSide
  const tx = targetSide === 'enemy' ? 77 : 23
  const ty = compact ? (targetSide === 'enemy' ? 27 : 73) : (targetSide === 'enemy' ? 24 : 76)
  const ax = actorSide === 'enemy' ? 77 : 23
  const ay = compact ? (actorSide === 'enemy' ? 27 : 73) : (actorSide === 'enemy' ? 24 : 76)
  const dir = tx >= ax ? 1 : -1
  const particleCount = Math.max(12, Math.round(profile.particles * (compact ? 0.5 : 1)))
  const volley = fx.leader ? profile.volley : profile.volley
  const meteors = useMemo(() => Array.from({ length: kind === 'meteor' ? volley : 0 }, (_, i) => i), [kind, volley])
  const bolts = useMemo(
    () => Array.from({ length: kind === 'lightning' ? volley : kind === 'stun' && fx.element === 'lightning' ? Math.min(2, volley) : 0 }, (_, i) => i),
    [fx.element, kind, volley],
  )

  const style = {
    '--c': color,
    '--accent': accent,
    '--tx': `${tx}%`,
    '--ty': `${ty}%`,
    '--ax': `${ax}%`,
    '--ay': `${ay}%`,
    '--dir': dir,
    '--moba-scale': profile.scale,
    // v43: hiệu ứng chạy sau banner câu nói nên nén còn 72% thời lượng gốc
    // để cả chuỗi chiêu chỉ dài 1.650ms ở 1x (x2 vẫn chia đôi tiếp).
    '--fx-time': 0.72 / speed,
    '--flash': profile.flash,
  } as CSSProperties

  return (
    <div
      data-testid="moba-skill-fx"
      data-kind={kind}
      data-rarity={actor?.rarity ?? 'unknown'}
      data-leader={fx.leader ? 'true' : 'false'}
      data-particles={particleCount}
      className={`moba-fx moba-fx--${kind}${fx.leader ? ' moba-fx--leader' : ''}${actor?.evolved ? ' moba-fx--evolved' : ''}`}
      style={style}
      aria-hidden
    >
      {profile.flash > 0 ? <span className="moba-fx-flash" /> : null}
      <span className="moba-impact-ring" />
      <span className="moba-ground-ring" />

      {kind === 'meteor' ? (
        <>
          <span className="moba-sky-glow moba-sky-glow--fire" />
          {meteors.map((i) => (
            <span
              key={i}
              className="moba-meteor"
              style={{
                '--i': i,
                '--dx': `${(i - (meteors.length - 1) / 2) * 54}px`,
                '--dy': `${Math.abs(i - (meteors.length - 1) / 2) * 12}px`,
                '--meteor-size': `${i === 0 ? 54 : 34 + (i % 3) * 7}px`,
              } as CSSProperties}
            ><span className="moba-meteor-rock" /></span>
          ))}
          <span className="moba-explosion"><span /><span /><span /></span>
        </>
      ) : null}

      {kind === 'wave' ? (
        <span className="moba-wave-wrap">
          <svg className="moba-wave-svg" viewBox="0 0 560 230" preserveAspectRatio="none" aria-hidden>
            <path className="moba-wave moba-wave--back" d="M0 158 C72 92 128 176 198 108 C268 42 330 148 402 84 C462 30 518 100 560 62 L560 230 L0 230 Z" />
            <path className="moba-wave moba-wave--mid" d="M0 176 C78 116 138 192 208 128 C278 64 342 166 414 104 C474 52 522 116 560 84 L560 230 L0 230 Z" />
            <path className="moba-wave moba-wave--front" d="M0 196 C84 140 150 210 220 150 C290 92 354 184 426 126 C486 78 528 134 560 108 L560 230 L0 230 Z" />
            <path className="moba-wave-line" d="M8 196 C84 146 148 212 218 154 C288 98 352 186 424 130 C482 84 526 136 552 112" />
            <path className="moba-wave-line moba-wave-line--low" d="M4 218 C92 176 164 228 238 182 C312 136 378 210 450 162 C500 130 532 158 556 142" />
          </svg>
          <span className="moba-wave-crest"><i /><i /><i /><i /><i /><i /><i /></span>
          <span className="moba-splash" />
        </span>
      ) : null}

      {kind === 'lightning' ? (
        <>
          {(fx.leader || profile.scale >= 1.15) ? <span className="moba-storm-cloud"><i /><i /><i /><i /><i /><i /></span> : null}
          <svg className="moba-bolts" viewBox="0 0 100 100" preserveAspectRatio="none">
            {bolts.map((i) => {
              const offset = (i - (bolts.length - 1) / 2) * 7
              const d = boltPath(tx, ty, offset, fx.id + i * 97)
              return (
                <g key={i} className="moba-bolt" style={{ '--i': i } as CSSProperties}>
                  <path className="moba-bolt-halo" d={d} pathLength={1} />
                  <path className="moba-bolt-core" d={d} pathLength={1} />
                </g>
              )
            })}
          </svg>
          <span className="moba-electric-burst" />
        </>
      ) : null}

      {kind === 'burn' ? (
        <span className="moba-fire-vortex">
          <span className="moba-fire-ring" />
          <i /><i /><i /><i /><i />
        </span>
      ) : null}

      {kind === 'stun' ? (
        <>
          {bolts.length ? (
            <svg className="moba-bolts" viewBox="0 0 100 100" preserveAspectRatio="none">
              {bolts.map((i) => {
                const offset = (i - (bolts.length - 1) / 2) * 7
                const d = boltPath(tx, ty, offset, fx.id + i * 97)
                return (
                  <g key={i} className="moba-bolt" style={{ '--i': i } as CSSProperties}>
                    <path className="moba-bolt-halo" d={d} pathLength={1} />
                    <path className="moba-bolt-core" d={d} pathLength={1} />
                  </g>
                )
              })}
            </svg>
          ) : null}
          <span className="moba-electric-cage">
            <span className="moba-cage-dome" />
            <i /><i /><i /><i />
            <span className="moba-stun-stars"><b>✦</b><b>✦</b><b>✦</b></span>
          </span>
        </>
      ) : null}

      {kind === 'heal' ? (
        <span className="moba-heal-column">
          <span className="moba-heal-beam" />
          <i>+</i><i>+</i><i>+</i><i>+</i><i>+</i>
        </span>
      ) : null}

      {kind === 'shield' ? (
        <span className="moba-shield-dome">
          <span className="moba-shield-ring" />
          <i /><i /><i />
        </span>
      ) : null}

      {kind === 'drain' ? (
        <svg className="moba-drain-stream" viewBox="0 0 100 100" preserveAspectRatio="none">
          {[0, 1, 2].map((i) => {
            const bend = (i - 1) * 9
            const d = `M${tx} ${ty} C ${tx + (ax - tx) * 0.32} ${ty - 18 + bend}, ${ax + (tx - ax) * 0.3} ${ay - 20 - bend}, ${ax} ${ay}`
            return <path key={i} className={`moba-drain-path moba-drain-path--${i}`} d={d} pathLength={1} />
          })}
        </svg>
      ) : null}

      {/* v75: spritesheet VFX (CodeManu/ansimuz) phủ tại mục tiêu trên nền
          MOBA; thiếu file thì nền trống, hiệu ứng MOBA vẫn chạy như cũ. */}
      {(() => {
        const sheet = fx.leader ? LEADER_VFX_SHEETS[fx.element] : VFX_SHEETS[kind]
        const h = Math.round((compact ? 175 : 245) * profile.scale * (kind === 'burn' && !fx.leader ? 0.85 : 1))
        return (
          <span
            data-testid="sprite-vfx"
            data-kind={kind}
            data-src={sheet.src}
            className="sprite-vfx"
            style={{
              left: `${tx}%`, top: `${ty}%`,
              width: Math.round(h * sheet.aspect), height: h,
              backgroundImage: `url(${sheet.src})`,
              '--frames': sheet.frames,
            } as CSSProperties}
          />
        )
      })()}

      <MobaParticles
        kind={kind}
        fxId={fx.id}
        count={particleCount}
        tx={tx}
        ty={ty}
        ax={ax}
        ay={ay}
        dir={dir}
        color={color}
        accent={accent}
        speed={speed / 0.72}
      />
    </div>
  )
}
