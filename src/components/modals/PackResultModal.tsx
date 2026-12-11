import { StampCard } from '../StampCard'
import { MATERIAL_STAMP_MAP, STAMP_MAP } from '../../data/stamps'
import { X } from 'lucide-react'

export function PackResultModal({ packResult, pity, onClose }: { packResult: string[]; pity: number; onClose: () => void }) {
  return (
      <div className="absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4" onClick={() => onClose()}>
        <div className="w-full max-w-lg rounded-3xl bg-slate-900 p-4 ring-1 ring-white/20" onClick={(e) => e.stopPropagation()}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-black">Bạn mở được 3 tem!</h2>
            <p className="text-xs text-white/60">Bảo hiểm: {pity}/10 gói không ra Tím/Cam</p>
            <button data-testid="close-pack" onClick={() => onClose()} className="nft-btn btn-ghost btn-icon"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {packResult.map((key, i) => key.startsWith('mat|') ? (
              <div key={i} className="nft-inner text-center ring-1 ring-violet-300/40">
                <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br ${MATERIAL_STAMP_MAP[key.slice(4)].gradient} text-4xl`}>{MATERIAL_STAMP_MAP[key.slice(4)].emoji}</div>
                <p className="mt-2 text-sm font-black">{MATERIAL_STAMP_MAP[key.slice(4)].name}</p>
                <p className="text-[11px] text-white/60">Tem Nguyên liệu · chỉ để hiến</p>
              </div>
            ) : <StampCard key={i} def={STAMP_MAP[key]} grade={1} compact />)}
          </div>
        </div>
      </div>

  )
}
