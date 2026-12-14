import { PAGE_BG, type Page } from '../shared'
import { playClick } from '../../game/sound'
import type { GameState } from '../../game/types'

/**
 * Sảnh chờ v25 — bố cục mới:
 *  - Hàng tiêu đề: tên sảnh bên trái, nút Hồ sơ + Đăng xuất NHỎ bên phải.
 *  - Rail icon dọc bên trái: 5 mục còn lại (Bộ tem, Nâng cấp, Tạo tem,
 *    Bản đồ, Bạn bè) — icon + nhãn nhỏ, bấm vào đi đúng trang cũ.
 *  - Giữa giao diện: 3 card LỚN là 3 mục chính (Đấu trường, Ghép đội,
 *    Quân trại), mỗi card có ảnh cảnh thật + tiêu đề lớn.
 *  - Đã bỏ card chào mừng cũ. Giữ nguyên header (tiền tệ/âm thanh) và
 *    nền cảnh sảnh, tuyết, thang z-index. Không đụng card-fx.
 */
export function LobbyPage({ state, onGo, onExit, onReset, onProfile, loggedIn, loginClaimable, onOpenLogin }: {
  state: GameState
  onGo: (p: Page) => void; onExit: () => void; onReset: () => void; onProfile: () => void
  /** Điểm danh 7 ngày (v40): chỉ tài khoản đăng nhập mới có nút này. */
  loggedIn: boolean; loginClaimable: boolean; onOpenLogin: () => void
}) {
  const main: { id: Page; icon: string; label: string; desc: string; img: string | null }[] = [
    { id: 'arena', icon: '⚔️', label: 'Đấu trường', desc: 'Giả lập · Online · Trực tiếp', img: PAGE_BG.arena },
    { id: 'team', icon: '👥', label: 'Ghép đội', desc: `${state.team.filter(Boolean).length}/5 tem trong đội`, img: PAGE_BG.team },
    { id: 'camp', icon: '🏕️', label: 'Quân trại', desc: 'Rương ngày · Nhiệm vụ tuần', img: PAGE_BG.camp },
  ]
  const rail: { id: Page; icon: string; label: string }[] = [
    { id: 'collection', icon: '📦', label: 'Bộ tem' },
    { id: 'upgrade', icon: '⚒️', label: 'Nâng cấp' },
    { id: 'maker', icon: '✏️', label: 'Tạo tem' },
    { id: 'map', icon: '🗺️', label: 'Bản đồ' },
    { id: 'shop', icon: '🛒', label: 'Cửa hàng' },
    { id: 'friends', icon: '🤝', label: 'Bạn bè' },
  ]
  return (
    <section data-testid="page-lobby" className="flex min-h-full gap-2 sm:gap-3">
      {/* Rail icon dọc bên trái — dính trên cùng khi cuộn (mobile). */}
      <nav aria-label="Các mục khác" className="lobby-rail sticky top-0 flex w-16 shrink-0 flex-col items-center gap-2 self-start pt-1 sm:w-20">
        {rail.map((it) => (
          <button key={it.id} data-testid={`tab-${it.id}`} title={it.label} onClick={() => { playClick(); onGo(it.id) }}
            className="lobby-rail-button nft-panel flex w-full flex-col items-center gap-0.5 px-1 py-2.5 transition hover:brightness-125">
            <span className="lobby-rail-icon text-2xl leading-none sm:text-3xl">{it.icon}</span>
            <span className="lobby-rail-label text-[10px] font-bold leading-tight text-white/80 sm:text-[11px]">{it.label}</span>
          </button>
        ))}
      </nav>

      {/* Cột chính: tiêu đề + 3 card lớn. */}
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-center gap-2">
          <h2 className="wizard-title nft-glitch min-w-0 flex-1 truncate text-lg font-black text-amber-200 sm:text-2xl">Sảnh Chờ Phù Thủy</h2>
          {loggedIn ? (
            <button data-testid="open-login-rewards" onClick={onOpenLogin} title="Điểm danh 7 ngày"
              className="nft-btn btn-gold btn-sm relative shrink-0 transition hover:brightness-110">📅 <span className="hidden sm:inline">Điểm danh</span>
              {loginClaimable ? <span className="absolute -right-1 -top-1 h-3 w-3 animate-pulse rounded-full bg-rose-500 ring-2 ring-slate-950" aria-hidden /> : null}
            </button>
          ) : null}
          <button data-testid="open-profile" onClick={onProfile} title="Hồ sơ pháp sư"
            className="nft-btn btn-gold btn-sm shrink-0 transition hover:brightness-110">📜 <span className="hidden sm:inline">Hồ sơ</span></button>
          <button data-testid="exit-to-gate" onClick={onExit} title="Đăng xuất — về màn đăng nhập"
            className="nft-btn btn-ghost btn-sm shrink-0 transition hover:brightness-110">🚪 <span className="hidden sm:inline">Đăng xuất</span></button>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          {main.map((it) => (
            <button key={it.id} data-testid={`tab-${it.id}`} onClick={() => { playClick(); onGo(it.id) }}
              className="lobby-main-card group relative min-h-[168px] overflow-hidden rounded-2xl text-left ring-1 ring-amber-300/40 transition hover:brightness-110 hover:ring-amber-300 sm:min-h-[260px]">
              <span className="absolute inset-0 bg-cover bg-center transition duration-300 group-hover:scale-105"
                style={{ backgroundImage: it.img ? `url(${it.img})` : undefined }} aria-hidden />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" aria-hidden />
              <span className="lobby-main-card-content relative flex h-full flex-col justify-end p-4">
                <span className="text-2xl leading-none">{it.icon}</span>
                <span className="wizard-title mt-2 text-2xl font-black text-amber-100 drop-shadow sm:text-3xl">{it.label}</span>
                <span className="mt-1 text-xs text-white/75 sm:text-sm">{it.desc}</span>
              </span>
            </button>
          ))}
        </div>

        <button data-testid="reset-game" onClick={() => { if (window.confirm('Chơi lại từ đầu? Toàn bộ tem sẽ bị xóa.')) onReset() }}
          className="nft-btn btn-ghost btn-sm self-center opacity-60">Chơi lại từ đầu</button>
      </div>
    </section>
  )
}
