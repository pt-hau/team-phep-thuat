import { fmt } from '../shared'
import type { GameState } from '../../game/types'
import type { OnlineUser } from '../../lib/online'
import { Coins, Gem, Home, Shield, Sparkles, User, Volume2, VolumeX } from 'lucide-react'

export function AppHeader({ state, onlineUser, onlineName, onHome, onToggleMute, onOpenAccount }: {
  state: GameState; onlineUser: OnlineUser | null; onlineName: string
  onHome: () => void; onToggleMute: () => void; onOpenAccount: () => void
}) {
  // v46: ten hien thi ngay tren header (user khong thay cho ten khi chi co icon).
  // Da dang nhap: ten hien thi, chua co thi lay phan truoc @ cua email. Khach: "Khach".
  // v68: bo nut Mo tem khoi header (chuyen vao trang Bo tem) — header chi con
  // nha + logo + tien te + pill ten + loa, gon dung 1 hang moi be rong.
  const displayName = onlineUser ? (onlineName.trim() || onlineUser.email.split('@')[0]) : 'Khách'
  return (
    <header className="app-header relative z-[45] flex flex-nowrap items-center gap-2 px-2 pt-2">
      <button data-testid="go-lobby" onClick={onHome} title="Về sảnh chờ"
        className="app-header-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600 text-amber-200 ring-2 ring-amber-300/70"><Home className="h-4.5 w-4.5" size={18} /></button>
      <div className="app-header-brand flex shrink-0 items-center gap-2 nft-chip nft-panel-amber">
        <span className="app-header-brand-icon flex h-7 w-7 items-center justify-center rounded-full bg-violet-600 text-amber-200"><Sparkles size={16} /></span>
        <p className="app-header-title wizard-title nft-glitch text-sm font-black text-amber-100">Tem Phép Thuật</p>
      </div>
      <span data-testid="currency-bar" title="Xu · Ngọc · Danh vọng (đủ 100 mở Tử Thần Trận)" className="app-header-currency flex shrink-0 items-center gap-2 nft-btn btn-ghost">
        <span className="flex items-center gap-1"><Coins className="h-4 w-4 text-amber-400" />{fmt(state.coins)}</span>
        <span className="h-4 w-px bg-white/25" />
        <span className="flex items-center gap-1"><Gem className="h-4 w-4 text-sky-400" />{state.gems}</span>
        <span className="h-4 w-px bg-white/25" />
        <span className="flex items-center gap-1"><Shield className="h-4 w-4 text-violet-300" />{state.honour}</span>
      </span>
      {/* Pill tai khoan (v46): icon + ten nguoi dung hien ro tren header, bam mo
          modal nho chua email, dong bo dam may, Luu/Tai dam may, Dang xuat.
          Cham xanh = da dang nhap. Ten dai bi cat ngan bang ellipsis. */}
      <button data-testid="header-account" onClick={onOpenAccount}
        title={onlineUser ? `Tài khoản: ${onlineName || onlineUser.email}` : 'Đang chơi khách — bấm để đăng nhập'}
        className="app-header-account relative ml-auto flex h-8 min-w-0 shrink items-center gap-1.5 rounded-full bg-violet-600 px-2.5 text-sm font-bold text-white ring-2 ring-amber-300/70">
        <User className="app-header-account-icon shrink-0" size={16} aria-hidden />
        <span data-testid="header-username" className="app-header-username max-w-[9rem] truncate">{displayName}</span>
        {onlineUser ? <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-950" aria-hidden /> : null}
      </button>
      <button data-testid="mute-toggle" title={state.muted ? 'Bật tiếng' : 'Tắt tiếng'} onClick={onToggleMute}
        className="app-header-mute nft-btn btn-ghost btn-icon shrink-0">{state.muted ? <VolumeX size={17} /> : <Volume2 size={17} />}</button>
    </header>
  )
}
