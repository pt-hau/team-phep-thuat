import { AuthPanel } from '../auth/AuthPanel'
import type { OnlineUser } from '../../lib/online'
import { X } from 'lucide-react'

/**
 * Modal tài khoản (v29, v48 gom thêm Hồ sơ + Đăng xuất): bấm pill tên
 * người dùng trên header để mở. Đã đăng nhập: nút Hồ sơ + Đăng xuất nằm
 * ngay trong modal (sảnh chính không còn 2 nút này), kèm email, trạng
 * thái đồng bộ, Lưu/Tải đám mây. Khách: form đăng nhập/đăng ký như cũ,
 * vẫn mở được Hồ sơ pháp sư của save khách.
 * Khung modal dùng lớp chung .modal-shell/.modal-card/.modal-body (v48):
 * cao tối đa 92dvh, thân cuộn được, tiêu đề + nút đóng luôn với tới.
 */
export function AccountModal({ enabled, user, displayName, syncNote, busy, onProfile, voiceOn, musicOn, quoteFxOn, onToggleVoice, onToggleMusic, onToggleQuoteFx, onLoginDone, onLogout, onUpload, onDownload, onClose }: {
  enabled: boolean
  user: OnlineUser | null
  displayName: string
  syncNote: string
  busy: boolean
  onProfile: () => void
  /** v49: công tắc giọng đọc câu nói + nhạc nền. v50: công tắc hiệu ứng câu nói (banner + giọng). */
  voiceOn: boolean; musicOn: boolean; quoteFxOn: boolean
  onToggleVoice: () => void; onToggleMusic: () => void; onToggleQuoteFx: () => void
  onLoginDone: (user: OnlineUser, name: string) => void
  onLogout: () => void
  onUpload: () => void
  onDownload: () => void
  onClose: () => void
}) {
  return (
    <div data-testid="account-modal" className="modal-shell absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="modal-card modal-pop nft-panel nft-panel-roomy w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header mb-3 flex items-center justify-between">
          <h2 className="wizard-title text-xl font-black text-amber-200">🌐 Tài khoản</h2>
          <button data-testid="close-account" onClick={onClose} className="nft-btn btn-ghost btn-icon"><X className="h-4 w-4" /></button>
        </div>
        <div className="modal-body scroll-thin">
          <div className="mb-3 flex flex-wrap gap-2">
            <button data-testid="open-profile" onClick={onProfile} title="Hồ sơ pháp sư"
              className="nft-btn btn-gold btn-sm transition hover:brightness-110">📜 Hồ sơ</button>
            {user ? (
              <button data-testid="logout" onClick={onLogout} title="Đăng xuất — về màn đăng nhập"
                className="nft-btn btn-danger btn-sm transition hover:brightness-110">🚪 Đăng xuất</button>
            ) : null}
          </div>
          <div className="mb-3 flex flex-wrap gap-2">
            <button data-testid="toggle-quote-fx" aria-pressed={quoteFxOn} onClick={onToggleQuoteFx}
              title="Banner câu nói 3 giây + giọng đọc khi tung chiêu; tắt thì chỉ còn hiệu ứng tung chiêu"
              className={`nft-btn btn-sm transition hover:brightness-110 ${quoteFxOn ? 'btn-jade' : 'btn-ghost opacity-70'}`}>
              💬 Hiệu ứng câu nói: {quoteFxOn ? 'Bật' : 'Tắt'}
            </button>
            <button data-testid="toggle-voice" aria-pressed={voiceOn} onClick={onToggleVoice}
              className={`nft-btn btn-sm transition hover:brightness-110 ${voiceOn ? 'btn-jade' : 'btn-ghost opacity-70'}`}>
              🗣️ Giọng đọc: {voiceOn ? 'Bật' : 'Tắt'}
            </button>
            <button data-testid="toggle-music" aria-pressed={musicOn} onClick={onToggleMusic}
              className={`nft-btn btn-sm transition hover:brightness-110 ${musicOn ? 'btn-jade' : 'btn-ghost opacity-70'}`}>
              🎵 Nhạc nền: {musicOn ? 'Bật' : 'Tắt'}
            </button>
          </div>
          <AuthPanel enabled={enabled} user={user} displayName={displayName} syncNote={syncNote} busy={busy} hideLogout
            onLoginDone={onLoginDone} onLogout={onLogout} onUpload={onUpload} onDownload={onDownload} />
        </div>
        <button onClick={onClose} className="modal-footer mt-2 w-full nft-btn btn-primary">Đóng</button>
      </div>
    </div>
  )
}
