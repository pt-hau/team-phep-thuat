import { fmt } from '../shared'
import { PACK_COST } from '../../data/stamps'
import type { GameState } from '../../game/types'
import type { OnlineUser } from '../../lib/online'
import { Coins, Gem, Sparkles } from 'lucide-react'

export function AppHeader({ state, onlineUser, onlineName, onHome, onOpenPack, onToggleMute, onOpenAccount }: {
  state: GameState; onlineUser: OnlineUser | null; onlineName: string
  onHome: () => void; onOpenPack: () => void; onToggleMute: () => void; onOpenAccount: () => void
}) {
  return (
    <header className="app-header relative z-[45] flex flex-wrap items-center gap-2 px-2 pt-2">
      <button data-testid="go-lobby" onClick={onHome} title="Về sảnh chờ"
        className="app-header-icon flex h-8 w-8 items-center justify-center rounded-full bg-violet-600 text-lg ring-2 ring-amber-300/70">🏠</button>
      <div className="app-header-brand flex items-center gap-2 nft-chip nft-panel-amber">
        <span className="app-header-brand-icon flex h-7 w-7 items-center justify-center rounded-full bg-violet-600 text-lg">🔮</span>
        <p className="app-header-title wizard-title nft-glitch text-sm font-black text-amber-100">Tem Phép Thuật</p>
      </div>
      <span data-testid="currency-bar" title="Xu · Ngọc · Danh vọng (đủ 100 mở Tử Thần Trận)" className="app-header-currency flex items-center gap-2 nft-btn btn-ghost">
        <span className="flex items-center gap-1"><Coins className="h-4 w-4 text-amber-400" />{fmt(state.coins)}</span>
        <span className="h-4 w-px bg-white/25" />
        <span className="flex items-center gap-1"><Gem className="h-4 w-4 text-sky-400" />{state.gems}</span>
        <span className="h-4 w-px bg-white/25" />
        <span className="flex items-center gap-1">🛡️ {state.honour}</span>
      </span>
      {/* Icon tài khoản duy nhất (v29): bấm mở modal nhỏ chứa email, đồng bộ
          đám mây, Lưu/Tải đám mây, Đăng xuất — cụm này từng nằm trong đấu trường.
          Chấm xanh = đã đăng nhập. */}
      <button data-testid="header-account" onClick={onOpenAccount}
        title={onlineUser ? `Tài khoản: ${onlineName || onlineUser.email}` : 'Tài khoản online'}
        className="app-header-icon relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600 text-lg ring-2 ring-amber-300/70">👤
        {onlineUser ? <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-950" aria-hidden /> : null}
      </button>
      <button data-testid="mute-toggle" title={state.muted ? 'Bật tiếng' : 'Tắt tiếng'} onClick={onToggleMute}
        className="app-header-mute nft-btn btn-ghost btn-icon">{state.muted ? '🔇' : '🔊'}</button>
      <div className="app-header-actions ml-auto flex gap-2">
        <button data-testid="open-pack" disabled={state.coins < PACK_COST}
          onClick={onOpenPack}
          className="app-header-pack flex items-center gap-1.5 nft-btn btn-gold disabled:opacity-50"><Sparkles className="h-4 w-4" />Mở tem · {PACK_COST} xu</button>
      </div>
    </header>
  )
}
