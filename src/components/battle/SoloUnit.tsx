import { ELEMENT_COLOR, ELEMENT_ICON, RANK_LABEL, gradeStars } from '../../data/stamps'
import { AnimatePresence, motion } from 'framer-motion'
import type { CSSProperties } from 'react'
import type { BattleUnit } from '../../game/types'
import { Sigil, SlashFx } from './NftFx'
import { resolveBattleFx, sigilSpec } from '../battleFx'
import { NftSlot } from '../NftSlot'
import { glossClassName, resolveCardFx } from '../cardFx'
import { skillBannerMs, skillImpactMs } from './types'

/**
 * Một bên trong trận: tem đang đánh hiện ĐÚNG diện mạo thẻ Bộ tem
 * (v69 — khung viền bậc chạy của NftSlot, tên + huy hiệu bậc, ảnh,
 * sao ghép, chi phí năng lượng ⚡; BỎ hàng chỉ số ⚔/🛡/❤ dưới ảnh và
 * nhãn chữ hệ — hệ chỉ còn icon nhỏ trên thẻ). Thanh máu đỏ mảnh gắn
 * sát dưới thẻ, vòng năng lượng vàng bao quanh thẻ, vòng phép dưới
 * chân. Vị trí so le do BattleView đặt: địch trên, bạn dưới.
 * v27: năng lượng là VÒNG VIỀN VÀNG bao quanh card (tỉ lệ theo năng
 * lượng), vòng phép dưới chân theo registry battleFx (mặc định xanh
 * xoay, đầy năng lượng chuyển vàng).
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
  const cardFx = resolveCardFx(unit.rarity)
  return (
    <motion.div className={`battle-unit battle-unit--${variant} w-full`} data-testid={`battle-${unit.side}-${unit.key}`}
      animate={isFx ? { x: [0, -7, 7, -4, 0] } : skillActive || attacking ? { x: [0, isPlayer ? 42 : -42, 0] } : { x: 0 }} transition={{ duration: (skillActive ? 0.55 : 0.4) / speed, delay: skillActive ? skillBannerMs() / 1000 / speed : 0 }}>
      <div className="battle-unit-stage relative">
        <motion.div className="battle-unit-aura unit-aura absolute left-1/2 top-1/2 -z-0 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-36 sm:w-36"
          animate={{ opacity: skillActive ? [0.6, 1, 0.6] : 0.85, scale: skillActive ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.7 / speed }}
          style={{ background: `radial-gradient(circle, ${ELEMENT_COLOR[unit.element]}99 0%, transparent 68%)` }} />
        {/* Vòng năng lượng VÀNG bao quanh thẻ: góc --bfx-a = tỉ lệ năng lượng * 360°
            (50% thì bao đúng nửa thẻ, đầy thì bao kín). Đầy năng lượng thì thêm
            class hiệu ứng full (bfx-full-*, xem registry battleFx). */}
        <motion.div data-testid={`energy-ring-${unit.side}`} data-energy={unit.energy} data-max={unit.maxEnergy}
          className={`bfx-ring relative z-10 mx-auto w-fit ${full ? `bfx-full-${bfx.full}` : ''}`}
          animate={{ y: [0, -7, 0], scale: skillActive ? 1.1 : isCurrent ? 1.04 : 1 }}
          transition={{ y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }, scale: { duration: 0.3 / speed } }}
          style={{ '--bfx-a': `${energyFrac * 360}deg` } as CSSProperties}>
          <NftSlot rarity={unit.rarity}>
            <div data-testid={`battle-card-${unit.side}`}
              className={`battle-unit-card relative overflow-hidden rounded-lg bg-gradient-to-b from-[#1d1038] to-[#0b0618] text-left text-white shadow-2xl ${skillActive ? 'skill-ready' : ''}`}
              style={{ '--c': ELEMENT_COLOR[unit.element] } as CSSProperties}>
              <div className="battle-card-head flex items-start justify-between px-1.5 pt-1.5">
                <span className="battle-card-name min-w-0 truncate font-black leading-tight">{unit.isLeader ? '👑 ' : ''}{unit.evolved ? '✦ ' : ''}{unit.name}{unit.enhanceLevel > 0 ? ` +${unit.enhanceLevel}` : ''}</span>
                <span className="battle-card-rank ml-1 shrink-0 rounded-sm bg-amber-300 px-1 py-px font-black tracking-wide text-slate-900 shadow">{RANK_LABEL[unit.rarity]}</span>
              </div>
              <div className={`battle-card-portrait relative mx-1.5 mb-1.5 mt-1 aspect-square overflow-hidden rounded-md bg-gradient-to-br ${unit.gradient}`}>
                {unit.art ? (
                  <img src={unit.art} alt={unit.name} className={`h-full w-full object-cover object-top ${dead ? 'grayscale opacity-50' : ''}`} style={unit.evolved ? { filter: 'saturate(1.5) brightness(1.08)' } : undefined} />
                ) : (
                  <div className={`battle-card-emoji flex h-full items-center justify-center drop-shadow-lg ${dead ? 'grayscale opacity-50' : ''}`}>{unit.evolved && unit.evolvedEmoji ? unit.evolvedEmoji : unit.emoji}</div>
                )}
                <span className={glossClassName(cardFx)} aria-hidden />
                {/* Hệ chỉ hiện ICON (v69 — bỏ nhãn chữ "Nước/Lửa/Sét"). */}
                <span className="battle-card-element absolute left-1 top-1 z-10 flex items-center justify-center rounded-full bg-black/45" aria-hidden>{ELEMENT_ICON[unit.element]}</span>
                <span className="battle-card-stars absolute right-1 top-1 z-10 font-black text-yellow-200" style={{ textShadow: '0 1px 3px rgba(0,0,0,.6)' }}>{gradeStars(unit.grade)}</span>
                <span className="battle-card-cost absolute bottom-1 left-1 z-10 rounded-full bg-black/55 px-1.5 py-0.5 font-black text-amber-200">{unit.maxEnergy}⚡</span>
                {unit.evolved && unit.evolvedEmoji && unit.art ? <span className="absolute bottom-1 right-1 z-10 rounded-full bg-amber-300 px-1.5 py-0.5 text-sm shadow">{unit.evolvedEmoji}</span> : null}
                {isFx ? <span key={`hf${fx.id}`} className="nft-hitflash" aria-hidden /> : null}
              </div>
              {/* Trạng thái trong trận (khiên/choáng/đốt): chip nhỏ góc phải dưới ảnh. */}
              {unit.shield > 0 || unit.stun || unit.burn > 0 ? (
                <span className="battle-card-status absolute bottom-2 right-2 z-20 flex gap-1">
                  {unit.shield > 0 ? <span className="rounded-full bg-sky-950/80 px-1.5 py-0.5 font-black text-sky-200 ring-1 ring-sky-300/50">🛡️{unit.shield}</span> : null}
                  {unit.stun ? <span className="rounded-full bg-violet-950/80 px-1.5 py-0.5 font-black text-violet-200 ring-1 ring-violet-300/50">💫</span> : null}
                  {unit.burn > 0 ? <span className="rounded-full bg-orange-950/80 px-1.5 py-0.5 font-black text-orange-200 ring-1 ring-orange-300/50">🔥{unit.burn}</span> : null}
                </span>
              ) : null}
            </div>
          </NftSlot>
        </motion.div>
        {/* Thanh máu ĐỎ mảnh, rộng bằng thẻ, gắn sát dưới thẻ. */}
        <div data-testid={`hp-bar-${unit.side}`} className="bfx-hp relative z-20 mx-auto">
          <motion.div data-testid={`hp-fill-${unit.side}`} className="bfx-hp-fill" animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 110 * speed * speed, damping: 22 * speed, delay: skillOn ? skillImpactMs() / 1000 / speed : 0 }} />
          <span className="battle-hp-text absolute inset-0 flex items-center justify-center font-black text-white" style={{ textShadow: '0 1px 2px rgba(0,0,0,.9)' }}>❤️ {unit.hp}/{unit.maxHp}</span>
        </div>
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
        {dead ? <span className="absolute inset-0 z-30 flex items-center justify-center text-3xl font-black text-rose-200 drop-shadow">GỤC</span> : null}
      </div>
    </motion.div>
  )
}
