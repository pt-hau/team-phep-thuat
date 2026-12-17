import { PAGE_BG, type Page } from '../shared'
import { SceneFx } from '../SceneFx'
import { playClick } from '../../game/sound'
import { BookOpen, CalendarCheck, Hammer, Layers, Map as MapIcon, ShoppingBag, Swords, TreePine, Users, Wand2, type LucideIcon } from 'lucide-react'
import type { GameState } from '../../game/types'

/**
 * Sảnh chờ v25 — bố cục mới:
 *  - Hàng tiêu đề: tên sảnh bên trái, nút Điểm danh bên phải (v48: Hồ sơ +
 *    Đăng xuất đã gom vào modal tài khoản trên header).
 *  - Rail icon dọc bên trái: 5 mục còn lại (Bộ tem, Nâng cấp, Tạo tem,
 *    Bản đồ, Bạn bè) — icon + nhãn nhỏ, bấm vào đi đúng trang cũ.
 *  - Giữa giao diện: 3 card LỚN là 3 mục chính (Đấu trường, Ghép đội,
 *    Quân trại), mỗi card có ảnh cảnh thật + tiêu đề lớn.
 *  - Đã bỏ card chào mừng cũ. Giữ nguyên header (tiền tệ/âm thanh) và
 *    nền cảnh sảnh, tuyết, thang z-index. Không đụng card-fx.
 */
export function LobbyPage({ state, onGo, onReset, loggedIn, loginClaimable, onOpenLogin }: {
  state: GameState
  onGo: (p: Page) => void; onReset: () => void
  /** Điểm danh 7 ngày (v40): chỉ tài khoản đăng nhập mới có nút này. */
  loggedIn: boolean; loginClaimable: boolean; onOpenLogin: () => void
}) {
  const main: { id: Page; fx: 'lobby-arena' | 'lobby-team' | 'lobby-camp'; label: string; desc: string; img: string | null }[] = [
    { id: 'arena', fx: 'lobby-arena', label: 'Đấu trường', desc: 'Giả lập · Online · Trực tiếp', img: PAGE_BG.arena },
    { id: 'team', fx: 'lobby-team', label: 'Ghép đội', desc: `${state.team.filter(Boolean).length}/5 tem trong đội`, img: PAGE_BG.team },
    { id: 'camp', fx: 'lobby-camp', label: 'Quân trại', desc: 'Rương ngày · Nhiệm vụ tuần', img: PAGE_BG.camp },
  ]
  const rail: { id: Page; icon: LucideIcon; label: string }[] = [
    { id: 'collection', icon: Layers, label: 'Bộ tem' },
    { id: 'upgrade', icon: Hammer, label: 'Nâng cấp' },
    { id: 'maker', icon: Wand2, label: 'Tạo tem' },
    { id: 'map', icon: MapIcon, label: 'Bản đồ' },
    { id: 'shop', icon: ShoppingBag, label: 'Cửa hàng' },
    { id: 'forest', icon: TreePine, label: 'Rừng huyền bí' },
    { id: 'temdex', icon: BookOpen, label: 'Temdex' },
    { id: 'battle5v5', icon: Swords, label: 'Đấu 5v5' },
    { id: 'friends', icon: Users, label: 'Bạn bè' },
  ]
  return (
    <section data-testid="page-lobby" className="lobby-layout flex h-full min-h-0 gap-2 sm:gap-3">
      {/* Rail icon dọc bên trái — cột cố định theo khung sảnh (v55): không
          cuộn theo nội dung bên phải; dài hơn khung thì tự cuộn trong cột. */}
      <nav data-testid="lobby-rail" aria-label="Các mục khác" className="lobby-rail scroll-thin flex min-h-0 w-16 shrink-0 flex-col items-center gap-2 overflow-y-auto pt-1 sm:w-20">
        {rail.map((it) => (
          <button key={it.id} data-testid={`tab-${it.id}`} title={it.label} onClick={() => { playClick(); onGo(it.id) }}
            className="lobby-rail-button nft-panel flex w-full flex-col items-center gap-0.5 px-1 py-2.5 transition hover:brightness-125">
            <span className="lobby-rail-icon flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20 text-amber-200 ring-1 ring-amber-300/35 sm:h-11 sm:w-11"><it.icon size={24} strokeWidth={2.2} /></span>
            <span className="lobby-rail-label text-[10px] font-bold leading-tight text-white/80 sm:text-[11px]">{it.label}</span>
          </button>
        ))}
      </nav>

      {/* Cột chính: tiêu đề + 3 card lớn — cuộn riêng trong cột (v55),
          menu trái đứng yên. */}
      <div data-testid="lobby-content" className="lobby-content scroll-thin relative flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-x-hidden overflow-y-auto px-1.5 py-1">
        <div className="flex shrink-0 items-center gap-2">
          <h2 className="wizard-title nft-glitch min-w-0 flex-1 truncate text-lg font-black text-amber-200 sm:text-2xl">Sảnh Chờ Phù Thủy</h2>
          {loggedIn ? (
            <button data-testid="open-login-rewards" onClick={onOpenLogin} title="Điểm danh 7 ngày"
              className="nft-btn btn-gold btn-sm relative flex shrink-0 items-center gap-1 transition hover:brightness-110"><CalendarCheck size={15} /> <span className="hidden sm:inline">Điểm danh</span>
              {loginClaimable ? <span className="absolute -right-1 -top-1 h-3 w-3 animate-pulse rounded-full bg-rose-500 ring-2 ring-slate-950" aria-hidden /> : null}
            </button>
          ) : null}
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          {main.map((it) => (
            <button key={it.id} data-testid={`tab-${it.id}`} onClick={() => { playClick(); onGo(it.id) }}
              className="lobby-main-card group relative min-h-[168px] overflow-hidden rounded-2xl text-left ring-1 ring-amber-300/40 transition [container-type:inline-size] hover:brightness-110 hover:ring-amber-300 sm:min-h-[260px]">
              <span className="absolute inset-0 bg-cover bg-center transition duration-300 group-hover:scale-105"
                style={{ backgroundImage: it.img ? `url(${it.img})` : undefined }} aria-hidden />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" aria-hidden />
              <span className="lobby-main-card-content relative flex h-full flex-col justify-end p-4">
                {/* v88: 3 hiệu ứng cùng một hệ — căn giữa ngang theo thẻ,
                    cùng khoảng cách phía trên tiêu đề (trước đây ml-7 lệch
                    trái + mb-12 nên mỗi hiệu ứng một chỗ).
                    v90: hiệu ứng to hơn ~1,6× và co giãn theo bề rộng
                    thẻ (46cqw, kẹp 104–232px) — màn lớn to theo, màn
                    nhỏ thu gọn cân đối, vẫn trong card, không đè chữ. */}
                <span className="mb-12 flex w-full justify-center sm:mb-16">
                  <SceneFx variant={it.fx} size={232} fluidWidth="clamp(104px, 46cqw, 232px)" />
                </span>
                <span className="wizard-title relative z-10 w-fit whitespace-nowrap rounded-xl bg-[#160a30]/55 px-2.5 py-0.5 text-2xl font-black text-amber-100 drop-shadow sm:text-2xl lg:text-3xl">{it.label}</span>
                <span className="relative z-10 mt-1 w-fit whitespace-nowrap rounded-lg bg-[#160a30]/45 px-2 py-0.5 text-xs text-white/85 sm:text-[11px] lg:text-sm">{it.desc}</span>
              </span>
            </button>
          ))}
        </div>

        <button data-testid="reset-game" onClick={() => { if (window.confirm('Chơi lại từ đầu? Toàn bộ tem sẽ bị xóa.')) onReset() }}
          className="nft-btn btn-ghost btn-sm shrink-0 self-center opacity-60">Chơi lại từ đầu</button>
      </div>
    </section>
  )
}
