import { useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarCheck, Check, X } from 'lucide-react'
import { StampCard } from '../StampCard'
import { NftSlot } from '../NftSlot'
import { LOGIN_REWARDS, MATERIAL_STAMP_MAP, RANK_LABEL, STAMP_MAP, effectiveDef, loginRewardState } from '../../data/stamps'
import { todayKey } from '../../game/engine'
import { MaterialIcon } from '../ElementIcon'
import { playCoin, playWin } from '../../game/sound'
import type { GameState, StampDef } from '../../game/types'

/**
 * Điểm danh 7 ngày (v40): chỉ tài khoản đăng nhập mới thấy (khách không
 * hiện, nhất quán với quà tân thủ). Mỗi ngày nhận 1 lần, thưởng tăng dần,
 * ngày 7 nhận tem SR/SSR + ngọc. Bỏ ngày thì chu kỳ đứng yên chờ nhận
 * tiếp, không mất tiến trình; đủ 7 ngày thì hôm sau sang chu kỳ mới.
 * Đóng modal mà chưa nhận vẫn nhận được trong ngày qua nút Điểm danh ở sảnh.
 */
export function LoginRewardsModal({ state, onClaim, onClose }: {
  state: GameState
  onClaim: () => { dayIndex: number; packKeys: string[]; stamp: StampDef | null } | null
  onClose: () => void
}) {
  const [result, setResult] = useState<{ dayIndex: number; packKeys: string[]; stamp: StampDef | null } | null>(null)
  const { dayIndex, claimedToday, claimedCount } = loginRewardState(state.loginClaimedInCycle, state.loginLastClaimDate, todayKey())

  const claim = () => {
    const r = onClaim()
    if (!r) return
    setResult(r)
    playCoin()
    if (r.stamp || r.packKeys.length) window.setTimeout(playWin, 350)
  }

  return (
    <div data-testid="login-rewards-modal" className="modal-shell absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-3" onClick={onClose}>
      <div className="modal-card relative w-full max-w-lg rounded-3xl bg-gradient-to-b from-[#1d1038] to-[#0b0618] p-4 ring-1 ring-amber-300/50 sm:p-5" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header mb-1 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-black text-amber-200"><CalendarCheck size={19} className="text-amber-300" />Điểm danh 7 ngày</h2>
          <button data-testid="login-rewards-close" onClick={onClose} className="nft-btn btn-ghost btn-icon" aria-label="Đóng"><X className="h-4 w-4" /></button>
        </div>
        <div className="modal-body scroll-thin">
        <p className="mb-3 text-xs text-white/70">
          Vào game mỗi ngày để nhận thưởng tăng dần. Bỏ ngày không sao — chu kỳ chờ bạn nhận tiếp, không mất tiến trình.
        </p>

        <div className="grid grid-cols-4 gap-2">
          {LOGIN_REWARDS.map((reward, i) => {
            const claimed = i < claimedCount
            const isToday = !claimedToday && i === dayIndex
            const big = i === 6
            return (
              <div
                key={i}
                data-testid={`login-day-${i + 1}`}
                className={`relative rounded-2xl p-2 text-center ring-1 ${big ? 'col-span-2' : ''} ${
                  claimed
                    ? 'bg-emerald-400/15 ring-emerald-300/50'
                    : isToday
                      ? 'bg-amber-400/20 ring-2 ring-amber-300'
                      : 'bg-white/5 ring-white/10'
                }`}
              >
                <p className="text-[11px] font-black text-white/60">Ngày {i + 1}</p>
                <motion.p
                  className={`${big ? 'text-4xl' : 'text-3xl'} leading-tight ${claimed ? 'opacity-50 grayscale' : ''}`}
                  aria-hidden
                  animate={isToday ? { scale: [1, 1.12, 1] } : {}}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  {reward.icon}
                </motion.p>
                <p className="text-[11px] font-bold leading-tight text-white/85">{reward.label}</p>
                {claimed ? (
                  <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400 text-slate-900">
                    <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
                  </span>
                ) : null}
              </div>
            )
          })}
        </div>

        {result ? (
          <div data-testid="login-reward-result" className="mt-3 rounded-2xl bg-amber-400/10 p-3 text-center ring-1 ring-amber-300/40">
            <p className="font-black text-amber-200">🎉 Đã nhận thưởng ngày {result.dayIndex + 1}: {LOGIN_REWARDS[result.dayIndex].label}</p>
            {result.stamp ? (
              <motion.div
                className="mx-auto mt-2 w-36"
                initial={{ rotateY: 100, opacity: 0, scale: 0.6 }}
                animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 150, damping: 13 }}
              >
                <NftSlot rarity={result.stamp.rarity}><StampCard def={result.stamp} grade={1} compact /></NftSlot>
              </motion.div>
            ) : null}
            {result.stamp ? (
              <p className="mt-1 text-sm font-black">
                {result.stamp.name}{' '}
                <span className={result.stamp.rarity === 'purple' ? 'text-purple-300' : 'text-sky-300'}>· {RANK_LABEL[result.stamp.rarity]}</span>
              </p>
            ) : null}
            {result.packKeys.length ? (
              <div className={`mx-auto mt-2 grid max-w-sm gap-2 ${result.packKeys.length > 3 ? 'grid-cols-3' : 'grid-cols-3'}`}>
                {result.packKeys.map((key, i) => key.startsWith('mat|') ? (
                  <div key={i} className="nft-inner text-center ring-1 ring-violet-300/40">
                    <MaterialIcon element={MATERIAL_STAMP_MAP[key.slice(4)].materialElement} size={56} />
                    <p className="mt-1 text-xs font-black">{MATERIAL_STAMP_MAP[key.slice(4)].name}</p>
                  </div>
                ) : (
                  <motion.div key={i} initial={{ rotateY: 100, opacity: 0, scale: 0.6 }} animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.18, type: 'spring', stiffness: 150, damping: 13 }}>
                    <NftSlot rarity={effectiveDef(STAMP_MAP[key], state.rarityUp?.[key]).rarity}><StampCard def={effectiveDef(STAMP_MAP[key], state.rarityUp?.[key])} grade={1} compact /></NftSlot>
                  </motion.div>
                ))}
              </div>
            ) : null}
            <button data-testid="login-rewards-done" onClick={onClose} className="nft-btn btn-gold mt-3 w-full">Tuyệt vời!</button>
          </div>
        ) : claimedToday ? (
          <p data-testid="login-claimed-today" className="mt-3 rounded-2xl bg-white/5 p-3 text-center text-sm font-bold text-white/70 ring-1 ring-white/10">
            Đã điểm danh hôm nay · Mai quay lại nhận ngày {claimedCount >= 7 ? 1 : claimedCount + 1} nhé!
          </p>
        ) : (
          <button data-testid="login-claim" onClick={claim} className="nft-btn btn-gold mt-3 w-full">
            Nhận thưởng ngày {dayIndex + 1} · {LOGIN_REWARDS[dayIndex].label}
          </button>
        )}
        </div>
      </div>
    </div>
  )
}
