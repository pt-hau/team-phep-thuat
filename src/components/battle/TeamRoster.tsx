import { motion } from 'framer-motion'
import { Crown } from 'lucide-react'
import { ELEMENT_LABEL, RANK_LABEL, gradeStars } from '../../data/stamps'
import { ElementIcon } from '../ElementIcon'
import { StampArtImg } from '../StampArt'
import type { BattleUnit, Rarity } from '../../game/types'

/** Viền màu theo bậc của tem mini (cùng hệ tem mini đấu trường v94). */
const ROSTER_RING: Record<Rarity, string> = {
  white: 'ring-slate-300/70', green: 'ring-emerald-400/80', blue: 'ring-sky-400/80',
  purple: 'ring-fuchsia-400/90', orange: 'ring-amber-300',
}

/**
 * Dãy 5 thành viên của một đội ở trên trận (v95): mỗi ô là tem đang
 * chiến đấu thu nhỏ — ảnh, viền màu theo bậc, icon hệ góc trái trên
 * (SSR/UR 2 hệ xếp dọc), nhãn bậc góc phải, sao ghép đáy ảnh, thanh
 * HP mini; tem chết mờ + ✕, tem đang đánh viền vàng nổi lên, tem đến
 * lượt phát sáng. Bấm tem dự bị để đổi (giữ nguyên cơ chế cũ).
 */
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
          const elements = u.skill2 ? `${ELEMENT_LABEL[u.element]} + ${ELEMENT_LABEL[u.skill2.element]}` : ELEMENT_LABEL[u.element]
          return (
            <motion.button key={u.uid} data-testid={`roster-${side}-${i}`} data-element={u.element} data-rarity={u.rarity}
              title={`${u.name} · ${RANK_LABEL[u.rarity]} · hệ ${elements} · ${u.hp}/${u.maxHp}${swappable ? ' · Bấm để đổi tem' : ''}`}
              disabled={!swappable} onClick={() => onSwap?.(u.uid)}
              whileTap={swappable ? { scale: 0.92 } : undefined}
              className={`battle-roster-card relative block w-8 overflow-hidden rounded-xl bg-[#160a30] ring-2 transition sm:w-12 ${isActive ? 'z-10 -translate-y-0.5 shadow-[0_0_14px_rgba(250,204,21,.65)] ring-yellow-300' : ROSTER_RING[u.rarity]} ${dead ? 'opacity-45 grayscale' : ''} ${currentUid === u.uid && !dead ? 'turn-glow' : ''} ${swappable ? 'cursor-pointer hover:ring-emerald-300' : ''}`}>
              <div className={`battle-roster-portrait relative flex h-8 items-center justify-center bg-gradient-to-br ${u.gradient} text-xl sm:h-11`}>
                {u.art ? <StampArtImg src={u.art} fallback={u.artFallback} alt={u.name} className="absolute inset-0 h-full w-full object-cover object-top" style={u.evolved ? { filter: 'saturate(1.5) brightness(1.08)' } : undefined} /> : <span>{u.evolved && u.evolvedEmoji ? u.evolvedEmoji : u.emoji}</span>}
                {/* Icon hệ như tem đang đánh: hệ chính + hệ phụ (SSR/UR) xếp dọc góc trái. */}
                <span className="battle-roster-elements absolute left-0.5 top-0.5 z-10 flex flex-col gap-0.5" aria-hidden>
                  <ElementIcon element={u.element} size={15} />
                  {u.skill2 ? <span className="rounded-[22%] ring-1 ring-fuchsia-300/80"><ElementIcon element={u.skill2.element} size={15} /></span> : null}
                </span>
                <span className="battle-roster-rank absolute right-0.5 top-0.5 z-10 rounded-sm bg-amber-300 px-0.5 font-black leading-tight tracking-wide text-slate-900 shadow">{RANK_LABEL[u.rarity]}</span>
                {u.isLeader ? <Crown className="battle-roster-crown absolute bottom-3.5 right-0.5 z-10 text-amber-300 drop-shadow" aria-hidden /> : null}
                <span className="battle-roster-stars absolute inset-x-0 bottom-0 z-10 bg-black/55 py-px text-center font-black leading-tight text-amber-300">{gradeStars(u.grade)}</span>
                {u.isBoss ? <span className="absolute bottom-3.5 left-0.5 z-10 rounded-full bg-red-500 px-1 text-[8px] font-black leading-tight text-white">BOSS</span> : null}
                {dead ? <span className="absolute inset-0 z-20 flex items-center justify-center text-lg font-black text-white">✕</span> : null}
              </div>
              <div className="h-1.5 bg-black/60">
                <motion.div className="h-full bg-emerald-400" animate={{ width: `${Math.max(0, (u.hp / u.maxHp) * 100)}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
              </div>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
