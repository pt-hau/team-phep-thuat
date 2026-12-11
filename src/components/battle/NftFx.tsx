import { motion } from 'framer-motion'
import type { CSSProperties } from 'react'
import { ELEMENT_COLOR, ELEMENT_ICON, ELEMENT_LABEL } from '../../data/stamps'
import type { SkillFx } from './types'
import type { BattleUnit } from '../../game/types'

/**
 * Hiệu ứng chiến đấu kiểu anime / ma pháp (v23, port nguyên từ mẫu
 * App.sample.tsx dòng 2340–2425 — chỉ tách ra file riêng, không đổi logic).
 * SlashFx thay SlashArc v22, SkillFxLayer thay banner tên chiêu cũ.
 */
const polar = (r: number, deg: number, c = 0) => `${(c + r * Math.cos((deg * Math.PI) / 180)).toFixed(2)},${(c + r * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`
const HEXA_UP = [0, 1, 2].map((k) => polar(38, -90 + k * 120)).join(' ')
const HEXA_DOWN = [0, 1, 2].map((k) => polar(38, 90 + k * 120)).join(' ')
const PENTA = [0, 1, 2, 3, 4].map((k) => polar(25, -90 + k * 144)).join(' ')
const RUNE_TICKS = Array.from({ length: 24 }, (_, i) => i * 15)
const BURST = Array.from({ length: 24 }, (_, i) => polar(i % 2 ? 15 : 48, i * 15, 50)).join(' ')
const SLASHES: [string, string][] = [['s1', 'M8 14 L92 86'], ['s2', 'M90 12 L12 88'], ['s3', 'M14 56 L90 44']]

/** Vòng ma pháp xoay dưới chân nhân vật (màu theo hệ). `hot` = đang tới lượt / đang tung chiêu.
 *  v27 (battleFx): `dur` = tốc độ xoay riêng [vòng ngoài, vòng trong] tính bằng giây
 *  (mặc định [18, 11] như cũ); `reverse` = xoay ngược (vòng bóng tối); `full` = đầy
 *  năng lượng — vòng chuyển vàng + xoay nhanh hơn (màu vàng do SoloUnit truyền qua `color`). */
export function Sigil({ color, hot = false, size = 150, dur, reverse = false, full = false }: { color: string; hot?: boolean; size?: number; dur?: [number, number]; reverse?: boolean; full?: boolean }) {
  return (
    <div className={`nft-sigil${hot ? ' nft-sigil--hot' : ''}${reverse ? ' nft-sigil--rev' : ''}${full ? ' nft-sigil--full' : ''}`} style={{ '--c': color, '--s': `${size}px`, '--spin-dur': `${dur?.[0] ?? 18}s`, '--spin2-dur': `${dur?.[1] ?? 11}s` } as CSSProperties} aria-hidden>
      <svg viewBox="-50 -50 100 100">
        <circle className="glow" r="46" />
        <g className="spin">
          <circle r="46" />
          <circle r="41" className="dash" />
          {RUNE_TICKS.map((a) => <line key={a} x1="0" y1="-46" x2="0" y2="-41" transform={`rotate(${a})`} />)}
          <polygon points={HEXA_UP} />
          <polygon points={HEXA_DOWN} />
        </g>
        <g className="spin2">
          <circle r="27" className="dash" />
          <polygon points={PENTA} />
        </g>
        <circle r="4" />
      </svg>
    </div>
  )
}

/** Nhát chém chéo + vụ nổ sao trên mục tiêu (đòn thường); hồi máu thì chỉ có vòng sóng xanh. */
export function SlashFx({ kind, color, delayed }: { kind: 'hit' | 'heal'; color: string; delayed: boolean }) {
  return (
    <svg className="nft-slash" viewBox="0 0 100 100" style={{ '--c': color, '--d': delayed ? '.22s' : '0s' } as CSSProperties} aria-hidden>
      {kind === 'hit' ? (
        <>
          {SLASHES.map(([cls, d]) => (
            <g key={cls}>
              <path pathLength={1} className={`halo ${cls}`} d={d} />
              <path pathLength={1} className={`core ${cls}`} d={d} />
            </g>
          ))}
          <polygon className="burst" points={BURST} />
        </>
      ) : null}
      <circle className="ring" cx="50" cy="50" r="12" />
    </svg>
  )
}

/** Toàn bộ hiệu ứng chiêu cuối: chớp sáng, đường tốc độ, tia năng lượng, vòng phép nổ ở mục tiêu, dải cut-in chạy ngang. */
export function SkillFxLayer({ fx, target, actor, icon }: { fx: NonNullable<SkillFx>; target: BattleUnit | null | undefined; actor: BattleUnit | undefined; icon: string }) {
  const color = ELEMENT_COLOR[fx.element]
  const tx = target?.side === 'enemy' ? 78 : 22
  const ty = target?.side === 'enemy' ? 30 : 68
  const ax = actor?.side === 'enemy' ? 78 : 22
  const ay = actor?.side === 'enemy' ? 30 : 68
  const offensive = !!actor && !!target && actor.side !== target.side
  const name = fx.skillName.toUpperCase()
  return (
    <>
      <div className="nft-flash" aria-hidden />
      <div className="nft-speed nft-speed--skill" aria-hidden style={{ '--x': `${tx}%`, '--y': `${ty}%`, '--c': color } as CSSProperties} />
      {offensive ? (
        <svg className="nft-beam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path pathLength={1} className="halo" stroke={color} d={`M${ax} ${ay} L${tx} ${ty}`} />
          <path pathLength={1} className="core" d={`M${ax} ${ay} L${tx} ${ty}`} />
        </svg>
      ) : null}
      <div className="nft-bigsigil" style={{ left: `${tx}%`, top: `${ty}%` }} aria-hidden><Sigil color={color} hot size={230} /></div>
      <motion.span initial={{ scale: 0.3, opacity: 0.9 }} animate={{ scale: 2.6, opacity: 0 }} transition={{ duration: 0.8, ease: 'easeOut' }}
        className="pointer-events-none absolute z-20 h-24 w-24 rounded-full border-4" style={{ left: `${tx}%`, top: `${ty}%`, borderColor: color, translate: '-50% -50%' }} />
      <div data-testid="skill-overlay" className="nft-cutin" style={{ '--c': color } as CSSProperties}>
        <div className="nft-cutin-dim" />
        <span className="nft-cutin-ghost" aria-hidden>{name}</span>
        <div className="nft-cutin-band">
          <div className="nft-cutin-inner">
            <span className="nft-cutin-icon">{icon}</span>
            <div>
              <p className="nft-cutin-tag">{ELEMENT_ICON[fx.element]} {ELEMENT_LABEL[fx.element]}</p>
              <p className="nft-cutin-name">{name}</p>
              <p className="nft-cutin-sub">{target ? (fx.effect === 'heal' || fx.effect === 'shield' ? `${target.name} tự dùng lên bản thân!` : `${target.name} trúng chiêu!`) : ''}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
