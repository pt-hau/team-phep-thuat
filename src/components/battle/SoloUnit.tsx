import { ELEMENT_COLOR, ELEMENT_ICON, ELEMENT_LABEL, RARITY_BORDER, ROLE_LABEL, gradeStars } from '../../data/stamps'
import { AnimatePresence, motion } from 'framer-motion'
import type { CSSProperties } from 'react'
import type { BattleUnit } from '../../game/types'
import { Heart } from 'lucide-react'
import { Sigil, SlashFx } from './NftFx'

/**
 * Một bên trong trận, đúng bố cục ảnh mẫu: bảng tên xiên + thanh HP ở trên,
 * nhân vật ở dưới. Bên bạn dùng bảng vàng (Korogu), bên địch dùng bảng
 * xanh đậm (Sirus). Vị trí so le do BattleView đặt: địch trên, bạn dưới.
 */
export function SoloUnit({ unit, fx, variant, isCurrent, skillActive = false, attacking = false, skillOn = false }: {
  unit: BattleUnit; fx: { uid: string; text: string; id: number } | null; variant: 'player' | 'enemy'; isCurrent: boolean; skillActive?: boolean
  /** Đang tung đòn thường (lao tới đối thủ) / có chiêu cuối đang chạy (trễ nhát chém cho khớp tia sáng). */
  attacking?: boolean; skillOn?: boolean
}) {
  const dead = unit.hp <= 0
  const isFx = fx?.uid === unit.uid
  const pct = Math.max(0, (unit.hp / unit.maxHp) * 100)
  const isPlayer = variant === 'player'
  return (
    <motion.div className="w-full" data-testid={`battle-${unit.side}-${unit.key}`}
      animate={isFx ? { x: [0, -7, 7, -4, 0] } : skillActive || attacking ? { x: [0, isPlayer ? 42 : -42, 0] } : { x: 0 }} transition={{ duration: skillActive ? 0.7 : 0.4 }}>
      <motion.div className={`hp-plate px-4 py-1.5 shadow-lg ring-1 ring-black/40 ${isPlayer ? 'bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-900' : 'bg-gradient-to-r from-[#16324f] to-[#0e2238] text-white'} ${isCurrent ? 'turn-glow' : ''}`}
        animate={{ scale: isCurrent ? 1.03 : 1 }} transition={{ type: 'spring', stiffness: 200, damping: 18 }}>
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-sm font-black tracking-wide">{unit.isLeader ? '👑 ' : ''}{unit.name}{unit.evolved ? ' ✦' : ''}</span>
          <span className={`shrink-0 text-[11px] font-bold ${isPlayer ? 'text-slate-700' : 'text-white/75'}`}>{ROLE_LABEL[unit.role]} · Cấp {unit.grade}</span>
        </div>
        <div className="hp-bar-track relative mt-1 h-[14px] overflow-hidden bg-black/55 ring-1 ring-black/50">
          <motion.div className={`hp-bar-fill h-full ${isPlayer ? 'bg-gradient-to-r from-lime-300 to-yellow-400' : 'bg-gradient-to-r from-emerald-400 to-green-500'}`}
            animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 110, damping: 22 }} />
          <span className="absolute inset-0 flex items-center justify-end pr-3.5 text-[10px] font-black text-white" style={{ textShadow: '0 1px 2px rgba(0,0,0,.8)' }}>
            <Heart className="mr-0.5 h-3 w-3 text-rose-300" />{unit.hp}/{unit.maxHp}
          </span>
        </div>
      </motion.div>
      <p className="mx-auto mt-1 flex min-h-[18px] w-fit items-center justify-center gap-1.5 rounded-full bg-black/30 px-2 text-[11px] font-bold text-white drop-shadow">
        {unit.shield > 0 ? <span>🛡️ {unit.shield}</span> : null}
        {unit.stun ? <span>💫 choáng</span> : null}
        {unit.burn > 0 ? <span>🔥 đốt {unit.burn}</span> : null}
        {!unit.shield && !unit.stun && !unit.burn ? <span>{ELEMENT_ICON[unit.element]} {ELEMENT_LABEL[unit.element]} · {gradeStars(unit.grade)}{unit.enhanceLevel > 0 ? ` · +${unit.enhanceLevel}` : ''}</span> : null}
      </p>
      <div className="relative mt-1">
        <motion.div className="unit-aura absolute left-1/2 top-1/2 -z-0 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-32 sm:w-32"
          animate={{ opacity: skillActive ? [0.6, 1, 0.6] : 0.85, scale: skillActive ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.7 }}
          style={{ background: `radial-gradient(circle, ${ELEMENT_COLOR[unit.element]}99 0%, transparent 68%)` }} />
        <motion.div className={`nft-portrait relative z-10 mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${unit.gradient} text-5xl shadow-2xl ring-4 sm:h-28 sm:w-28 ${skillActive ? 'skill-ready' : ''}`}
          animate={{ y: [0, -7, 0], scale: skillActive ? 1.1 : isCurrent ? 1.04 : 1 }}
          transition={{ y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }, scale: { duration: 0.3 } }}
          style={{ border: `3px solid ${RARITY_BORDER[unit.rarity]}`, '--c': ELEMENT_COLOR[unit.element] } as CSSProperties}>
          {isFx ? <span key={`hf${fx.id}`} className="nft-hitflash" aria-hidden /> : null}
          {unit.art ? (
            <img src={unit.art} alt={unit.name} className={`h-full w-full object-cover object-top ${dead ? 'grayscale opacity-50' : ''}`} style={unit.evolved ? { filter: 'saturate(1.5) brightness(1.08)' } : undefined} />
          ) : (
            <span className={dead ? 'grayscale opacity-50' : ''}>{unit.evolved && unit.evolvedEmoji ? unit.evolvedEmoji : unit.emoji}</span>
          )}
          {unit.evolved && unit.evolvedEmoji && unit.art ? <span className="absolute bottom-1 left-1 rounded-full bg-amber-300 px-1.5 py-0.5 text-xl shadow">{unit.evolvedEmoji}</span> : null}
        </motion.div>
        <Sigil color={ELEMENT_COLOR[unit.element]} hot={isCurrent || skillActive} size={124} />
        <AnimatePresence>
          {isFx ? (
            <motion.span key={fx.id} initial={{ opacity: 0, y: 6, scale: 0.6 }} animate={{ opacity: 1, y: -30, scale: 1.15 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              className={`nft-dmg absolute left-1/2 top-0 z-30 -translate-x-1/2 whitespace-nowrap ${fx.text.startsWith('+') ? 'nft-dmg--heal' : ''}`}>
              {fx.text}
            </motion.span>
          ) : null}
        </AnimatePresence>
        {isFx ? <SlashFx key={`sl${fx.id}`} kind={fx.text.startsWith('+') ? 'heal' : 'hit'} color={fx.text.startsWith('+') ? '#34d399' : '#ff3cac'} delayed={skillOn} /> : null}
        {dead ? <span className="absolute inset-0 flex items-center justify-center text-3xl font-black text-rose-200 drop-shadow">GỤC</span> : null}
      </div>
      <p className="mx-auto mt-1 w-fit rounded-full bg-black/30 px-2 text-center text-[11px] font-bold text-white drop-shadow">⚡{'●'.repeat(unit.energy)}{'○'.repeat(3 - unit.energy)} · Kỹ năng: {unit.skillName}</p>
    </motion.div>
  )
}
