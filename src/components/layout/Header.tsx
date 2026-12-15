import { fmt } from '../shared'
import { PACK_COST } from '../../data/stamps'
import type { GameState } from '../../game/types'
import type { OnlineUser } from '../../lib/online'
import { Coins, Gem, Sparkles } from 'lucide-react'

export function AppHeader({ state, onlineUser, onlineName, onHome, onOpenPack, onToggleMute, onOpenAccount }: {
  state: GameState; onlineUser: OnlineUser | null; onlineName: string
  onHome: () => void; onOpenPack: () => void; onToggleMute: () => void; onOpenAccount: () => void
}) {
  // v46: ten hien thi ngay tren header (user khong thay cho ten khi chi co icon).
  // Da dang nhap: ten hien thi, chua co thi lay phan truoc @ cua email. Khach: "Khach".
  const displayName = onlineUser ? (onlineName.trim() || onlineUser.email.split('@')[0]) : 'Khách'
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
      {/* Pill tai khoan (v46): icon + ten nguoi dung hien ro tren header, bam mo
          modal nho chua email, dong bo dam may, Luu/Tai dam may, Dang xuat.
          Cham xanh = da dang nhap. Ten dai bi cat ngan bang ellipsis. */}
      <button data-testid="header-account" onClick={onOpenAccount}
        title={onlineUser ? `Tài khoản: ${onlineName || onlineUser.email}` : 'Đang chơi khách — bấm để đăng nhập'}
        className="app-header-account relative flex h-8 min-w-0 shrink items-center gap-1.5 rounded-full bg-violet-600 px-2.5 text-sm font-bold text-white ring-2 ring-amber-300/70">
        <span className="app-header-account-icon text-base leading-none" aria-hidden>👤</span>
        <span data-testid="header-username" className="app-header-username max-w-[9rem] truncate">{displayName}</span>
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
