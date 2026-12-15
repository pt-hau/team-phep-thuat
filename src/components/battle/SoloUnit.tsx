import { ELEMENT_COLOR, ELEMENT_ICON, ELEMENT_LABEL, RARITY_BORDER, gradeStars } from '../../data/stamps'
import { AnimatePresence, motion } from 'framer-motion'
import type { CSSProperties } from 'react'
import type { BattleUnit } from '../../game/types'
import { Sigil, SlashFx } from './NftFx'
import { resolveBattleFx, sigilSpec } from '../battleFx'
import { SKILL_BANNER_MS, SKILL_IMPACT_MS } from './types'

/**
 * Một bên trong trận: nhân vật ở giữa, thanh máu đỏ sát card, vòng năng
 * lượng vàng bao quanh card. Vị trí so le do BattleView đặt: địch trên,
 * bạn dưới. (Bảng tên xiên đã bỏ theo yêu cầu — tên/cấp xem ở thanh
 * kỹ năng dưới cùng và nhật ký trận.)
 * v27: thanh máu ĐỎ nằm sát card (rộng bằng đúng card), năng lượng là VÒNG
 * VIỀN VÀNG bao quanh card (tỉ lệ theo năng lượng), vòng phép dưới chân
 * theo registry battleFx (mặc định xanh xoay, đầy năng lượng chuyển vàng).
 */
export function SoloUnit({ unit, fx, variant, isCurrent, skillActive = false, attacking = false, skillOn = false, speed = 1 }: {
  unit: BattleUnit; fx: { uid: string; text: string; id: number } | null; variant: 'player' | 'enemy'; isCurrent: boolean; skillActive?: boolean
  /** Đang tung đòn thường (lao tới đối thủ) / có chiêu cuối đang chạy (trễ nhát chém cho khớp tia sáng). */
  attacking?: boolean; skillOn?: boolean
  /** Tốc độ trận (v40): 2 = animation nhanh gấp đôi. */
  speed?: 1 | 2
}) {
  const dead = unit.hp <= 0
  const isFx = fx?.uid === unit.uid
  const pct = Math.max(0, (unit.hp / unit.maxHp) * 100)
  const isPlayer = variant === 'player'
  /** Hiệu ứng trận đấu theo từng tem (registry battleFx): vòng phép dưới chân + hiệu ứng full. */
  const bfx = resolveBattleFx(unit.key)
  const spec = sigilSpec(bfx.sigil, ELEMENT_COLOR[unit.element])
  const full = unit.energy >= unit.maxEnergy
  const energyFrac = unit.maxEnergy > 0 ? unit.energy / unit.maxEnergy : 0
  return (
    <motion.div className={`battle-unit battle-unit--${variant} w-full`} data-testid={`battle-${unit.side}-${unit.key}`}
      animate={isFx ? { x: [0, -7, 7, -4, 0] } : skillActive || attacking ? { x: [0, isPlayer ? 42 : -42, 0] } : { x: 0 }} transition={{ duration: (skillActive ? 0.55 : 0.4) / speed, delay: skillActive ? SKILL_BANNER_MS / 1000 / speed : 0 }}>
      <p className="battle-unit-chip mx-auto mt-1 flex min-h-[18px] w-fit items-center justify-center gap-1.5 rounded-full bg-black/30 px-2 text-[11px] font-bold text-white drop-shadow">
        {unit.shield > 0 ? <span>🛡️ {unit.shield}</span> : null}
        {unit.stun ? <span>💫 choáng</span> : null}
        {unit.burn > 0 ? <span>🔥 đốt {unit.burn}</span> : null}
        {!unit.shield && !unit.stun && !unit.burn ? <span>{ELEMENT_ICON[unit.element]} {ELEMENT_LABEL[unit.element]} · {gradeStars(unit.grade)}{unit.enhanceLevel > 0 ? ` · +${unit.enhanceLevel}` : ''}</span> : null}
      </p>
      {/* Thanh máu ĐỎ, rộng bằng đúng card nhân vật (w-24 sm:w-28, khớp chân dung bên dưới). */}
      <div data-testid={`hp-bar-${unit.side}`} className="bfx-hp relative mx-auto mt-1 w-28 sm:w-32">
        <motion.div data-testid={`hp-fill-${unit.side}`} className="bfx-hp-fill" animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 110 * speed * speed, damping: 22 * speed, delay: skillOn ? SKILL_IMPACT_MS / 1000 / speed : 0 }} />
        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white" style={{ textShadow: '0 1px 2px rgba(0,0,0,.9)' }}>❤️ {unit.hp}/{unit.maxHp}</span>
      </div>
      <div className="battle-unit-stage relative mt-1">
        <motion.div className="battle-unit-aura unit-aura absolute left-1/2 top-1/2 -z-0 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-36 sm:w-36"
          animate={{ opacity: skillActive ? [0.6, 1, 0.6] : 0.85, scale: skillActive ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.7 / speed }}
          style={{ background: `radial-gradient(circle, ${ELEMENT_COLOR[unit.element]}99 0%, transparent 68%)` }} />
        {/* Vòng năng lượng VÀNG bao quanh card: góc --bfx-a = tỉ lệ năng lượng * 360°
            (50% thì bao đúng nửa thẻ, đầy thì bao kín). Đầy năng lượng thì thêm
            class hiệu ứng full (bfx-full-*, xem registry battleFx). */}
        <motion.div data-testid={`energy-ring-${unit.side}`} data-energy={unit.energy} data-max={unit.maxEnergy}
          className={`bfx-ring relative z-10 mx-auto w-fit ${full ? `bfx-full-${bfx.full}` : ''}`}
          animate={{ y: [0, -7, 0], scale: skillActive ? 1.1 : isCurrent ? 1.04 : 1 }}
          transition={{ y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }, scale: { duration: 0.3 / speed } }}
          style={{ '--bfx-a': `${energyFrac * 360}deg` } as CSSProperties}>
          <div className={`battle-unit-card nft-portrait relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${unit.gradient} text-5xl shadow-2xl ring-4 sm:h-32 sm:w-32 ${skillActive ? 'skill-ready' : ''}`}
            style={{ border: `3px solid ${RARITY_BORDER[unit.rarity]}`, '--c': ELEMENT_COLOR[unit.element] } as CSSProperties}>
            {isFx ? <span key={`hf${fx.id}`} className="nft-hitflash" aria-hidden /> : null}
            {unit.art ? (
              <img src={unit.art} alt={unit.name} className={`h-full w-full object-cover object-top ${dead ? 'grayscale opacity-50' : ''}`} style={unit.evolved ? { filter: 'saturate(1.5) brightness(1.08)' } : undefined} />
            ) : (
              <span className={dead ? 'grayscale opacity-50' : ''}>{unit.evolved && unit.evolvedEmoji ? unit.evolvedEmoji : unit.emoji}</span>
            )}
            {unit.evolved && unit.evolvedEmoji && unit.art ? <span className="absolute bottom-1 left-1 rounded-full bg-amber-300 px-1.5 py-0.5 text-xl shadow">{unit.evolvedEmoji}</span> : null}
          </div>
        </motion.div>
        <Sigil color={full ? '#fbbf24' : spec.color} hot={isCurrent || skillActive} full={full} dur={spec.spin} reverse={spec.reverse} size={140} />
        <AnimatePresence>
          {isFx ? (
            <motion.span key={fx.id} initial={{ opacity: 0, y: 6, scale: 0.6 }} animate={{ opacity: 1, y: -30, scale: 1.15 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.85 / speed, ease: 'easeOut' }}
              className={`nft-dmg absolute left-1/2 top-0 z-30 -translate-x-1/2 whitespace-nowrap ${fx.text.startsWith('+') ? 'nft-dmg--heal' : ''}`}>
              {fx.text}
            </motion.span>
          ) : null}
        </AnimatePresence>
        {isFx ? <SlashFx key={`sl${fx.id}`} kind={fx.text.startsWith('+') ? 'heal' : 'hit'} color={fx.text.startsWith('+') ? '#34d399' : '#ff3cac'} delayed={skillOn} /> : null}
        {dead ? <span className="absolute inset-0 flex items-center justify-center text-3xl font-black text-rose-200 drop-shadow">GỤC</span> : null}
      </div>
    </motion.div>
  )
}
