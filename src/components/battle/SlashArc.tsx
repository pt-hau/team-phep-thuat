import { motion } from 'framer-motion'
import type { CSSProperties } from 'react'

/** Vệt chém kiểu anime: 2 lưỡi sáng quét chéo qua mục tiêu, màu theo hệ. */
export function SlashArc({ color }: { color: string }) {
  const style = { '--slash-color': color } as CSSProperties
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden" aria-hidden>
      <motion.div className="relative h-full w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.span className="slash-blade left-[18%] top-[38%]" style={style}
          initial={{ x: '-70%', opacity: 0 }} animate={{ x: '70%', opacity: [0, 1, 1, 0] }} transition={{ duration: 0.55, ease: 'easeIn' }} />
        <motion.span className="slash-blade left-[18%] top-[58%]" style={{ ...style, transform: 'rotate(-28deg)' }}
          initial={{ x: '-70%', opacity: 0 }} animate={{ x: '70%', opacity: [0, 1, 1, 0] }} transition={{ duration: 0.55, delay: 0.1, ease: 'easeIn' }} />
      </motion.div>
    </div>
  )
}
