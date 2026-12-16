import { SceneFx } from '../SceneFx'
import bgGateImg from '../../assets/scenes/bg-gate.webp'
import { AuthPanel } from '../auth/AuthPanel'
import FallingParticles from '../FallingParticles'
import { SNOW_IMAGES, SNOW_SIZE } from '../shared'
import type { OnlineUser } from '../../lib/online'
import { ONLINE_ENABLED } from '../../lib/supabase'

/** Màn đăng nhập — cổng vào game: chưa đăng nhập (hoặc chưa vào khách) thì chỉ thấy màn này. */
export function LoginGate({ onLoginDone, onLogout, onUpload, onDownload, onGuest, syncNote, syncBusy }: {
  onLoginDone: (user: OnlineUser, name: string) => void
  onLogout: () => void; onUpload: () => void; onDownload: () => void; onGuest: () => void
  syncNote: string; syncBusy: boolean
}) {
  return (
    <FallingParticles images={SNOW_IMAGES} count={typeof window !== 'undefined' && window.innerWidth < 640 ? 48 : 80} direction="down-sway" speed={[0.5, 1.5]} size={SNOW_SIZE} zIndex={[0, 100]}>
      <div className="nft-root relative flex h-[100dvh] flex-col items-center justify-center overflow-hidden px-4 text-white">
      {/* Lop nen o z -20/-15: thap hon hat tuyet z am de hat sau noi dung van thay duoc. */}
      <div className="app-bg absolute inset-0" style={{ zIndex: -20 }} aria-hidden>
        <div className="nft-aurora" aria-hidden /><div className="nft-grid-floor" aria-hidden /><div className="nft-veil" aria-hidden />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,#7c3aed55_0%,transparent_55%)]" style={{ zIndex: -15 }} />
      <div className="scene-bg" style={{ backgroundImage: `url(${bgGateImg})`, zIndex: -15 }} />
      <div className="nft-panel nft-panel-roomy relative z-40 w-full max-w-md text-center">
        <div className="flex justify-center"><SceneFx variant="lobby-team" size={150} /></div>
        <h1 className="wizard-title nft-glitch mt-2 text-3xl font-black text-amber-200">Tem Phép Thuật</h1>
        <p className="mt-1 text-sm text-white/70">Học viện phù thủy · Đấu tem 5 đấu 5 · Sưu tầm, cường hóa, tiến hóa</p>
        <div className="mt-4 text-left">
          <AuthPanel enabled={ONLINE_ENABLED} user={null} displayName="" syncNote={syncNote} busy={syncBusy} onLoginDone={onLoginDone} onLogout={onLogout} onUpload={onUpload} onDownload={onDownload} />
        </div>
        <button data-testid="enter-guest" onClick={onGuest} className="mt-1 w-full nft-btn btn-ghost">
          {ONLINE_ENABLED ? 'Chơi thử không cần tài khoản' : 'Vào chơi ngoại tuyến (khách)'}
        </button>
        <p className="mt-2 text-[11px] text-white/50">
          {ONLINE_ENABLED ? 'Chơi thử vẫn lưu tiến trình trên máy này; đăng nhập để đồng bộ đám mây và đấu với người thật.' : 'Chưa kết nối máy chủ Supabase nên đăng nhập chưa dùng được — vào chơi khách để chơi ngay.'}
        </p>
      </div>
      {/* v23: lớp scanline + vignette — sibling ở root, z 52 (trên nội dung, dưới modal/toast). */}
      <div className="nft-scan" aria-hidden />
      </div>
    </FallingParticles>
  )
}
