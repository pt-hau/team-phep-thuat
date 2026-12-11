import { Page } from '../shared'
import { MAX_STAGE_ID } from '../../data/stamps'
import { playClick } from '../../game/sound'
import type { GameState } from '../../game/types'
import type { OnlineUser } from '../../lib/online'

/** Sảnh chờ — trang chủ sau khi vào game: thông tin pháp sư + menu vào từng giao diện. */
export function LobbyPage({ state, onlineUser, onlineName, onGo, onExit, onReset, onProfile }: {
  state: GameState; onlineUser: OnlineUser | null; onlineName: string
  onGo: (p: Page) => void; onExit: () => void; onReset: () => void; onProfile: () => void
}) {
  const ownedKinds = Object.keys(state.collection).filter((k) => !k.startsWith('mat|') && (state.collection[k] ?? 0) > 0).length
  const items: { id: Page; icon: string; label: string; desc: string; accent: string }[] = [
    { id: 'collection', icon: '📦', label: 'Bộ tem', desc: `${ownedKinds}/28 loại tem`, accent: 'from-amber-400 to-orange-500' },
    { id: 'team', icon: '👥', label: 'Ghép đội', desc: `${state.team.filter(Boolean).length}/5 tem trong đội`, accent: 'from-sky-400 to-blue-600' },
    { id: 'upgrade', icon: '⚒️', label: 'Nâng cấp thẻ', desc: 'Ghép · Cường hóa · Tiến hóa', accent: 'from-emerald-400 to-green-600' },
    { id: 'camp', icon: '🏕️', label: 'Quân trại', desc: 'Rương ngày · Nhiệm vụ tuần', accent: 'from-orange-400 to-amber-600' },
    { id: 'arena', icon: '⚔️', label: 'Đấu trường', desc: 'Giả lập · Online · Trực tiếp', accent: 'from-rose-400 to-red-600' },
    { id: 'friends', icon: '🤝', label: 'Bạn bè', desc: 'Kết bạn · Mời đấu trực tiếp', accent: 'from-pink-400 to-rose-600' },
    { id: 'maker', icon: '✏️', label: 'Tạo tem', desc: 'Tự tạo tem riêng của bạn', accent: 'from-fuchsia-400 to-purple-600' },
    { id: 'map', icon: '🗺️', label: 'Bản đồ', desc: `${state.clearedStage}/${MAX_STAGE_ID} màn`, accent: 'from-teal-400 to-cyan-600' },
  ]
  return (
    <section data-testid="page-lobby">
      <div className="nft-panel mb-4 flex items-center gap-3">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-violet-600 text-5xl ring-2 ring-amber-300/70">🧙‍♂️</span>
        <div className="min-w-0 flex-1 text-left">
          <h2 className="wizard-title nft-glitch text-2xl font-black text-amber-200">Sảnh Chờ Phù Thủy</h2>
          <p className="truncate text-sm text-white/70">Chào mừng, {onlineName || onlineUser?.email || 'Pháp sư khách'}</p>
        </div>
        <button data-testid="open-profile" onClick={onProfile} className="shrink-0 nft-btn btn-gold transition hover:brightness-110">📜 Hồ sơ</button>
      </div>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {items.map((it) => (
          <button key={it.id} data-testid={`tab-${it.id}`} onClick={() => { playClick(); onGo(it.id) }}
            className="nft-panel nft-menu-card p-4 text-left">
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${it.accent} text-3xl shadow-lg`}>{it.icon}</span>
            <p className="wizard-title mt-2 text-lg font-black text-amber-100">{it.label}</p>
            <p className="text-xs text-white/60">{it.desc}</p>
          </button>
        ))}
        <button data-testid="exit-to-gate" onClick={onExit}
          className="nft-panel nft-panel-rose nft-menu-card p-4 text-left">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-500 to-slate-700 text-3xl shadow-lg">🚪</span>
          <p className="wizard-title mt-2 text-lg font-black text-rose-100">Đăng xuất</p>
          <p className="text-xs text-white/60">Về màn đăng nhập</p>
        </button>
      </div>
      <button data-testid="reset-game" onClick={() => { if (window.confirm('Chơi lại từ đầu? Toàn bộ tem sẽ bị xóa.')) onReset() }}
        className="mt-3 w-full nft-btn btn-ghost btn-sm opacity-60">Chơi lại từ đầu</button>
    </section>
  )
}
