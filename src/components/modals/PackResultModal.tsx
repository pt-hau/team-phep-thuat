import { StampCard } from '../StampCard'
import { NftSlot } from '../NftSlot'
import { MATERIAL_STAMP_MAP, STAMP_MAP, effectiveDef } from '../../data/stamps'
import type { Rarity } from '../../game/types'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { MaterialIcon } from '../ElementIcon'

export function PackResultModal({ packResult, pity, rarityUp, onClose }: { packResult: string[]; pity: number; rarityUp?: Record<string, Rarity>; onClose: () => void }) {
  return (
      <div data-testid="pack-result-modal" className="modal-shell absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4" onClick={() => onClose()}>
        <div className="modal-card w-full max-w-lg rounded-3xl bg-slate-900 p-4 ring-1 ring-white/20" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header mb-3 flex items-center justify-between">
            <h2 className="font-black">Bạn mở được 3 tem!</h2>
            <p className="text-xs text-white/60">Bảo hiểm: {pity}/10 gói không ra Tím/Cam</p>
            <button data-testid="close-pack" onClick={() => onClose()} className="nft-btn btn-ghost btn-icon"><X className="h-4 w-4" /></button>
          </div>
          <div className="modal-body scroll-thin"><div className="grid grid-cols-3 gap-2">
            {packResult.map((key, i) => key.startsWith('mat|') ? (
              <div key={i} className="nft-inner text-center ring-1 ring-violet-300/40">
                <MaterialIcon element={MATERIAL_STAMP_MAP[key.slice(4)].materialElement} size={64} />
                <p className="mt-2 text-sm font-black">{MATERIAL_STAMP_MAP[key.slice(4)].name}</p>
                <p className="text-[11px] text-white/60">Tem Nguyên liệu · chỉ để hiến</p>
              </div>
            ) : (
              <motion.div key={i} className="nft-reveal" initial={{ rotateY: 100, opacity: 0, scale: 0.6 }} animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.25, type: 'spring', stiffness: 150, damping: 13 }}>
                <NftSlot rarity={effectiveDef(STAMP_MAP[key], rarityUp?.[key]).rarity}><StampCard def={effectiveDef(STAMP_MAP[key], rarityUp?.[key])} grade={1} compact /></NftSlot>
              </motion.div>
            ))}
          </div></div>
        </div>
      </div>

  )
}
