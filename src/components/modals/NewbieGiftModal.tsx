import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { StampCard } from '../StampCard'
import { NftSlot } from '../NftSlot'
import { ParticleBurst } from '../ParticleBurst'
import { RANK_LABEL } from '../../data/stamps'
import { playCoin, playWin } from '../../game/sound'
import type { StampDef } from '../../game/types'

/**
 * Quà tân thủ (v39): hiện 1 lần khi đăng nhập tài khoản lần đầu (khách không
 * thấy). Bấm vào gói quà để mở — nhận ngẫu nhiên 1 tem SR hoặc SSR (50/50).
 * Không đóng được bằng bấm ra ngoài trước khi mở, tránh mất quà.
 */
export function NewbieGiftModal({ onClaim, onClose }: {
  onClaim: () => StampDef | null
  onClose: () => void
}) {
  const [phase, setPhase] = useState<'gift' | 'opening' | 'revealed'>('gift')
  const [gift, setGift] = useState<StampDef | null>(null)
  const burstId = useRef(0)

  const openGift = () => {
    if (phase !== 'gift') return
    const def = onClaim()
    if (!def) { onClose(); return }
    setGift(def)
    setPhase('opening')
    burstId.current += 1
    playCoin()
    window.setTimeout(() => { setPhase('revealed'); playWin() }, 700)
  }

  return (
    <div data-testid="newbie-gift-modal" className="modal-shell absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4">
      <div className="modal-card-scroll scroll-thin relative w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#1d1038] to-[#0b0618] p-5 text-center ring-1 ring-amber-300/50">
        {/* Quầng sáng vàng sau gói quà / thẻ */}
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/25 blur-3xl" />
        {phase !== 'gift' ? (
          <ParticleBurst triggerId={burstId.current} color={gift?.rarity === 'purple' ? '#c084fc' : '#fbbf24'} originX={50} originY={45} count={70} />
        ) : null}

        <div className="relative">
          <h2 className="text-xl font-black text-amber-200">🎁 Quà tân thủ</h2>
          {phase === 'gift' ? (
            <>
              <p className="mt-2 text-sm text-white/80">
                Chào mừng pháp sư! Đây là gói thẻ tân thủ dành cho bạn — mở ra nhận ngẫu nhiên
                1 thẻ <span className="font-black text-sky-300">SR</span> hoặc{' '}
                <span className="font-black text-purple-300">SSR</span>.
              </p>
              <motion.button
                data-testid="newbie-gift-pack"
                onClick={openGift}
                aria-label="Mở gói quà tân thủ"
                className="mx-auto mt-4 block cursor-pointer select-none text-[104px] leading-none"
                style={{ filter: 'drop-shadow(0 0 26px rgba(251,191,36,.75))' }}
                animate={{ y: [0, -12, 0], rotate: [0, -3, 3, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
              >
                🎁
              </motion.button>
              <motion.p
                className="mt-3 text-sm font-black text-amber-200"
                animate={{ opacity: [0.45, 1, 0.45] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              >
                Bấm vào gói quà để mở!
              </motion.p>
            </>
          ) : phase === 'opening' ? (
            <motion.div
              aria-hidden
              className="mx-auto mt-4 select-none text-[104px] leading-none"
              style={{ filter: 'drop-shadow(0 0 44px rgba(251,191,36,.95))' }}
              initial={{ scale: 1, opacity: 1, rotate: 0 }}
              animate={{ scale: 1.5, opacity: 0, rotate: 10 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
            >
              🎁
            </motion.div>
          ) : gift ? (
            <>
              <p className="mt-2 text-sm text-white/80">Bạn nhận được thẻ mới!</p>
              <motion.div
                data-testid="newbie-gift-card"
                className="mx-auto mt-4 w-44"
                initial={{ rotateY: 100, opacity: 0, scale: 0.6 }}
                animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 150, damping: 13 }}
              >
                <NftSlot rarity={gift.rarity}><StampCard def={gift} grade={1} compact /></NftSlot>
              </motion.div>
              <p className="mt-3 text-base font-black">
                {gift.name}{' '}
                <span className={gift.rarity === 'purple' ? 'text-purple-300' : 'text-sky-300'}>
                  · {RANK_LABEL[gift.rarity]}
                </span>
              </p>
              <button data-testid="newbie-gift-accept" onClick={onClose} className="nft-btn btn-gold mt-4 w-full">
                Nhận thẻ
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
