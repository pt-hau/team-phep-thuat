import { fmt } from '../shared'
import { MAX_STAGE_ID } from '../../data/stamps'
import type { GameState } from '../../game/types'
import { Coins, Gem, Layers, Map as MapIcon, ScrollText, Shield, Trophy, Users, Wand2, X, type LucideIcon } from 'lucide-react'

/** Modal hồ sơ pháp sư (v20): toàn bộ thông tin người chơi gọn trong 1 ô, bấm mở từ sảnh. */
export function ProfileModal({ state, onlineName, onClose }: { state: GameState; onlineName: string; onClose: () => void }) {
  const ownedKinds = Object.keys(state.collection).filter((k) => !k.startsWith('mat|') && (state.collection[k] ?? 0) > 0).length
  const rows: [LucideIcon, string, string][] = [
    [Wand2, 'Pháp sư', onlineName || 'Pháp sư khách'],
    [Coins, 'Xu', `${fmt(state.coins)} xu`],
    [Gem, 'Ngọc', `${state.gems} ngọc`],
    [Shield, 'Danh vọng', `${state.honour} · mốc 50 ${state.honourRewards.includes(50) ? '✅' : '⏳'} · mốc 100 ${state.honourRewards.includes(100) ? '✅' : '⏳'}`],
    [Trophy, 'Thắng / Thua', `${state.wins} / ${state.losses}`],
    [MapIcon, 'Màn đã qua', `${state.clearedStage}/${MAX_STAGE_ID}`],
    [Layers, 'Bộ tem', `${ownedKinds}/28 loại`],
    [Users, 'Đội hình', `${state.team.filter(Boolean).length}/5 tem`],
  ]
  return (
    <div data-testid="profile-modal" className="modal-shell absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="modal-card modal-pop nft-panel nft-panel-roomy w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header mb-3 flex items-center justify-between">
          <h2 className="wizard-title flex items-center gap-2 text-xl font-black text-amber-200"><ScrollText size={20} />Hồ sơ pháp sư</h2>
          <button data-testid="close-profile" onClick={onClose} className="nft-btn btn-ghost btn-icon"><X className="h-4 w-4" /></button>
        </div>
        <div className="modal-body scroll-thin"><div className="space-y-2">
          {rows.map(([Icon, k, v]) => (
            <p key={k} className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm">
              <span className="flex items-center gap-1.5 font-bold text-white/70"><Icon size={15} className="text-amber-300" />{k}</span><span className="text-right font-black">{v}</span>
            </p>
          ))}
        </div>
        <div className="mt-3">
          <p className="mb-1 text-xs font-bold text-white/60">Danh vọng → mở Tử Thần Trận (màn 8) ở 100</p>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-amber-300" style={{ width: `${Math.min(100, (state.honour / 100) * 100)}%` }} />
          </div>
        </div></div>
        <button onClick={onClose} className="modal-footer mt-3 w-full nft-btn btn-primary">Đóng</button>
      </div>
    </div>
  )
}
