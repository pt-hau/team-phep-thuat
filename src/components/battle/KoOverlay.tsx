import { AnimatePresence, motion } from 'framer-motion'

/** Hiệu ứng K.O. kiểu anime khi trận kết thúc: chớp sáng + chữ K.O. nảy to.
    pointer-events-none nên không chặn nút Đánh lại / Về bản đồ bên dưới. */
export function KoOverlay({ winner }: { winner: 'player' | 'enemy' | null }) {
  return (
    <AnimatePresence>
      {winner ? (
        <motion.div key="ko" className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="ko-flash" />
          <span className="ko-text">K.O.!</span>
          <motion.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="mt-1 rounded-full bg-black/60 px-4 py-1 text-sm font-black text-white">
            {winner === 'player' ? '🏆 Bạn thắng!' : '💥 Bạn thua trận.'}
          </motion.span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
