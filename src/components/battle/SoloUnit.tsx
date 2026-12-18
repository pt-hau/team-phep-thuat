import { Crown, Flame, Heart, Shield, Sparkle, Zap } from 'lucide-react'
import { ELEMENT_COLOR, RANK_LABEL, gradeStars, hasAnimatedArt } from '../../data/stamps'
import { ElementIcon } from '../ElementIcon'
import { AnimatedStampArt } from '../StampArt'
import { motion } from 'framer-motion'
import type { CSSProperties } from 'react'
import type { BattleUnit } from '../../game/types'
import { Sigil } from './NftFx'
import { resolveBattleFx, sigilSpec } from '../battleFx'
import { NftSlot } from '../NftSlot'
import { glossClassName, resolveCardFx } from '../cardFx'
import { skillBannerMs, skillImpactMs } from './types'
import type { BattleFx } from './types'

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
  unit: BattleUnit; fx: BattleFx; variant: 'player' | 'enemy'; isCurrent: boolean; skillActive?: boolean
  /** Đang tung đòn thường (lao tới đối thủ) / có chiêu cuối đang chạy (trễ nhát chém cho khớp tia sáng). */
  attacking?: boolean; skillOn?: boolean
  /** Tốc độ trận (v40): 2 = animation nhanh gấp đôi. */
  speed?: 1 | 2
}) {
  const dead = unit.hp <= 0
  const isFx = fx?.uid === unit.uid
  /** v99: bị đánh trượt thì né sang bên; chí mạng rung mạnh hơn đòn thường. */
  const isMissFx = isFx && fx?.kind === 'miss'
  const isCritFx = isFx && fx?.kind === 'crit'
  const pct = Math.max(0, (unit.hp / unit.maxHp) * 100)
  const isPlayer = variant === 'player'
  /** Hiệu ứng trận đấu theo từng tem (registry battleFx): vòng phép dưới chân + hiệu ứng full. */
  const bfx = resolveBattleFx(unit.key)
  const spec = sigilSpec(bfx.sigil, ELEMENT_COLOR[unit.element])
  const full = unit.energy >= unit.maxEnergy
  const energyFrac = unit.maxEnergy > 0 ? unit.energy / unit.maxEnergy : 0
  const cardFx = resolveCardFx(unit.rarity)
  // v134: tem có GIF vào trận hiện nhân vật chuyển động không viền:
  // idle đứng yên, đánh thường attack, tung chiêu skill, xong về idle.
  const animated = hasAnimatedArt(unit.key)
  const animKind = skillActive ? 'skill' : attacking ? 'attack' : 'idle'
  // v142: tem GIF thanh máu + số máu nằm ngay trên đầu nhân vật
  // (dưới tên, trên ảnh), không còn dưới chân; tem thường giữ dưới thẻ.
  const hpBar = (
    <div data-testid={`hp-bar-${unit.side}`} data-hp-position={animated ? 'above-head' : 'below-card'}
      className={`bfx-hp relative z-20 mx-auto ${animated ? 'bfx-hp--above-head' : ''}`}>
      <motion.div data-testid={`hp-fill-${unit.side}`} className="bfx-hp-fill" animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 110 * speed * speed, damping: 22 * speed, delay: skillOn ? skillImpactMs() / 1000 / speed : 0 }} />
      <span className="battle-hp-text absolute inset-0 flex items-center justify-center font-black text-white" style={{ textShadow: '0 1px 2px rgba(0,0,0,.9)' }}><Heart size={11} className="mr-0.5 inline" />{unit.hp}/{unit.maxHp}</span>
    </div>
  )
  return (
    <motion.div className={`battle-unit battle-unit--${variant} w-full`} data-testid={`battle-${unit.side}-${unit.key}`}
      animate={isMissFx ? { x: [0, isPlayer ? -38 : 38, 0], y: [0, -10, 0] } : isCritFx ? { x: [0, -13, 13, -8, 8, 0] } : isFx ? { x: [0, -7, 7, -4, 0] } : skillActive || attacking ? { x: [0, isPlayer ? 42 : -42, 0] } : { x: 0 }} transition={{ duration: (skillActive ? 0.55 : 0.4) / speed, delay: skillActive ? skillBannerMs() / 1000 / speed : 0 }}>
      <div className="battle-unit-stage relative">
        {animated ? null : <motion.div className="battle-unit-aura unit-aura absolute left-1/2 top-1/2 -z-0 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-36 sm:w-36"
          animate={{ opacity: skillActive ? [0.6, 1, 0.6] : 0.85, scale: skillActive ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.7 / speed }}
          style={{ background: `radial-gradient(circle, ${ELEMENT_COLOR[unit.element]}99 0%, transparent 68%)` }} />}
        {/* Vòng năng lượng VÀNG bao quanh thẻ: góc --bfx-a = tỉ lệ năng lượng * 360°
            (50% thì bao đúng nửa thẻ, đầy thì bao kín). Đầy năng lượng thì thêm
            class hiệu ứng full (bfx-full-*, xem registry battleFx). */}
        <motion.div data-testid={`energy-ring-${unit.side}`} data-energy={unit.energy} data-max={unit.maxEnergy}
          className={`bfx-ring relative z-10 mx-auto w-fit ${animated ? 'bfx-ring--frameless' : ''} ${full && !animated ? `bfx-full-${bfx.full}` : ''}`}
          animate={{ y: [0, -7, 0], scale: skillActive ? 1.1 : isCurrent ? 1.04 : 1 }}
          transition={{ y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }, scale: { duration: 0.3 / speed } }}
          style={{ '--bfx-a': `${energyFrac * 360}deg` } as CSSProperties}>
          <NftSlot rarity={unit.rarity} frameless={animated}>
            <div data-testid={`battle-card-${unit.side}`}
              className={`battle-unit-card relative overflow-hidden text-left text-white ${animated ? 'bg-transparent' : 'rounded-lg bg-gradient-to-b from-[#1d1038] to-[#0b0618] shadow-2xl'} ${skillActive && !animated ? 'skill-ready' : ''}`}
              style={{ '--c': ELEMENT_COLOR[unit.element] } as CSSProperties}>
              <div className="battle-card-head flex items-start justify-between px-1.5 pt-1.5">
                <span className="battle-card-name min-w-0 truncate font-black leading-tight">{unit.isLeader ? <Crown size={12} className="mr-0.5 inline text-amber-300" /> : null}{unit.evolved ? '✦ ' : ''}{unit.name}{unit.enhanceLevel > 0 ? ` · Cấp ${unit.enhanceLevel}` : ''}</span>
                {animated ? null : <span className="battle-card-rank ml-1 shrink-0 rounded-sm bg-amber-300 px-1 py-px font-black tracking-wide text-slate-900 shadow">{RANK_LABEL[unit.rarity]}</span>}
              </div>
              {animated ? hpBar : null}
              <div className={`battle-card-portrait relative ${animated ? 'mx-0 mb-0 mt-0.5 aspect-[4/5]' : `mx-1.5 mb-1.5 mt-1 aspect-square overflow-hidden rounded-md bg-gradient-to-br ${unit.gradient}`}`}>
                {animated ? (
                  <AnimatedStampArt testId={`battle-animated-${unit.side}`} stampKey={unit.key} rarity={unit.rarity} kind={animKind} fallback={unit.art} alt={unit.name} className={`h-full w-full object-contain ${dead ? 'grayscale opacity-50' : ''}`} />
                ) : unit.art ? (
                  <AnimatedStampArt stampKey={unit.key} rarity={unit.rarity} kind="idle" fallback={unit.art} alt={unit.name} className={`h-full w-full object-cover object-top ${dead ? 'grayscale opacity-50' : ''}`} style={unit.evolved ? { filter: 'saturate(1.5) brightness(1.08)' } : undefined} />
                ) : (
                  <div className={`battle-card-emoji flex h-full items-center justify-center drop-shadow-lg ${dead ? 'grayscale opacity-50' : ''}`}>{unit.evolved && unit.evolvedEmoji ? unit.evolvedEmoji : unit.emoji}</div>
                )}
                {animated ? null : <span className={glossClassName(cardFx)} aria-hidden />}
                {/* Hệ chỉ hiện ICON (v69 — bỏ nhãn chữ "Nước/Lửa/Sét"). */}
                {/* v135: tem GIF chỉ hiện nhân vật — bỏ icon hệ/sao/chi phí trên ảnh. */}
                {animated ? null : <>
                <span className="battle-card-element absolute left-1 top-1 z-10" aria-hidden><ElementIcon element={unit.element} size={22} /></span>
                {unit.skill2 ? <span className="absolute left-[27px] top-1 z-10 rounded-[22%] ring-1 ring-fuchsia-300/70" aria-hidden><ElementIcon element={unit.skill2.element} size={22} /></span> : null}
                <span className="battle-card-stars absolute right-1 top-1 z-10 font-black text-yellow-200" style={{ textShadow: '0 1px 3px rgba(0,0,0,.6)' }}>{gradeStars(unit.grade)}</span>
                <span className="battle-card-cost absolute bottom-1 left-1 z-10 rounded-full bg-black/55 px-1.5 py-0.5 font-black text-amber-200">{unit.maxEnergy}<Zap size={11} className="inline" /></span>
                {unit.evolved && unit.evolvedEmoji && unit.art ? <span className="absolute bottom-1 right-1 z-10 rounded-full bg-amber-300 px-1.5 py-0.5 text-sm shadow">{unit.evolvedEmoji}</span> : null}
                </>}
              </div>
              {/* Trạng thái trong trận (khiên/choáng/đốt): chip nhỏ góc phải dưới ảnh. */}
              {unit.shield > 0 || unit.stun || unit.burn > 0 ? (
                <span className="battle-card-status absolute bottom-2 right-2 z-20 flex gap-1">
                  {unit.shield > 0 ? <span className="rounded-full bg-sky-950/80 px-1.5 py-0.5 font-black text-sky-200 ring-1 ring-sky-300/50"><Shield size={11} className="mr-0.5 inline" />{unit.shield}</span> : null}
                  {unit.stun ? <span className="rounded-full bg-violet-950/80 px-1.5 py-0.5 font-black text-violet-200 ring-1 ring-violet-300/50"><Sparkle size={11} className="inline" /></span> : null}
                  {unit.burn > 0 ? <span className="rounded-full bg-orange-950/80 px-1.5 py-0.5 font-black text-orange-200 ring-1 ring-orange-300/50"><Flame size={11} className="mr-0.5 inline" />{unit.burn}</span> : null}
                </span>
              ) : null}
            </div>
          </NftSlot>
        </motion.div>
        {/* Thanh máu ĐỎ mảnh: tem thường gắn sát dưới thẻ, tem GIF đã
            đưa lên trên đầu nhân vật (v142) nên không vẽ ở đây nữa. */}
        {animated ? null : hpBar}
        <Sigil color={full ? '#fbbf24' : spec.color} hot={isCurrent || skillActive} full={full} dur={spec.spin} reverse={spec.reverse} size={140} />
        {/* v83: số sát thương chuyển sang lớp overlay trên cùng ở
            BattleView (.battle-dmg-overlay z-30) để không bị canvas
            hiệu ứng pixelfx (z-20, trên thẻ) che. */}
        {dead ? <span className="absolute inset-0 z-30 flex items-center justify-center text-3xl font-black text-rose-200 drop-shadow">GỤC</span> : null}
      </div>
    </motion.div>
  )
}
