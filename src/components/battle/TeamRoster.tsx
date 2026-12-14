import { motion } from 'framer-motion'
import type { BattleUnit } from '../../game/types'

/** Dãy 5 thành viên của một đội ở trên trận: chân dung nhỏ + thanh HP mini, bấm để đổi tem. */
export function TeamRoster({ units, activeUid, currentUid, label, side, canSwap = false, onSwap }: {
  units: BattleUnit[]; activeUid: string; currentUid?: string; label: string; side: 'player' | 'enemy'
  canSwap?: boolean; onSwap?: (uid: string) => void
}) {
  return (
    <div className={`battle-roster battle-roster--${side} flex-1`}>
      <p className={`battle-roster-label mb-1 text-[11px] font-black leading-tight tracking-widest ${side === 'enemy' ? 'text-right' : ''} text-white/70`}>{label} · {units.filter((u) => u.hp > 0).length}/5 còn sống{canSwap ? <span className="hidden sm:inline"> · bấm tem dự bị để đổi</span> : ''}</p>
      <div className={`battle-roster-list flex gap-1 ${side === 'enemy' ? 'justify-end' : ''}`}>
        {units.map((u, i) => {
          const dead = u.hp <= 0
          const isActive = u.uid === activeUid && !dead
          const swappable = canSwap && !dead && !isActive
          return (
            <motion.button key={u.uid} data-testid={`roster-${side}-${i}`} title={`${u.name} · ${u.hp}/${u.maxHp}${swappable ? ' · Bấm để đổi tem' : ''}`}
              disabled={!swappable} onClick={() => onSwap?.(u.uid)}
              whileTap={swappable ? { scale: 0.92 } : undefined}
              className={`battle-roster-card relative block w-8 overflow-hidden rounded-xl ring-2 transition sm:w-12 ${isActive ? 'ring-yellow-300' : 'ring-white/20'} ${dead ? 'opacity-45 grayscale' : ''} ${currentUid === u.uid ? 'turn-glow' : ''} ${swappable ? 'cursor-pointer hover:ring-emerald-300' : ''}`}>
              <div className={`battle-roster-portrait flex h-8 items-center justify-center bg-gradient-to-br ${u.gradient} text-xl sm:h-11`}>
                {u.art ? <img src={u.art} alt={u.name} className="h-full w-full object-cover object-top" style={u.evolved ? { filter: 'saturate(1.5) brightness(1.08)' } : undefined} /> : <span>{u.evolved && u.evolvedEmoji ? u.evolvedEmoji : u.emoji}</span>}
              </div>
              <div className="h-1.5 bg-black/60">
                <motion.div className="h-full bg-emerald-400" animate={{ width: `${Math.max(0, (u.hp / u.maxHp) * 100)}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
              </div>
              {u.isBoss ? <span className="absolute right-0.5 top-0.5 rounded-full bg-red-500 px-1 text-[9px] font-black text-white">BOSS</span> : null}
              {dead ? <span className="absolute inset-0 flex items-center justify-center text-lg font-black text-white">✕</span> : null}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
