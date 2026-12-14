import { AuthPanel } from '../auth/AuthPanel'
import type { OnlineUser } from '../../lib/online'
import { X } from 'lucide-react'

/**
 * Modal tài khoản nhỏ (v29): bấm icon tài khoản trên header để mở.
 * Gom đúng cụm tài khoản từng nằm trong trang đấu trường: email đã đăng
 * nhập, trạng thái đồng bộ đám mây, nút Lưu/Tải đám mây, Đăng xuất.
 * Chưa đăng nhập thì hiện form đăng nhập/đăng ký (AuthPanel) — đăng nhập
 * xong hoặc đăng xuất xong thì App đóng modal lại.
 */
export function AccountModal({ enabled, user, displayName, syncNote, busy, onLoginDone, onLogout, onUpload, onDownload, onClose }: {
  enabled: boolean
  user: OnlineUser | null
  displayName: string
  syncNote: string
  busy: boolean
  onLoginDone: (user: OnlineUser, name: string) => void
  onLogout: () => void
  onUpload: () => void
  onDownload: () => void
  onClose: () => void
}) {
  return (
    <div data-testid="account-modal" className="absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="modal-pop nft-panel nft-panel-roomy w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="wizard-title text-xl font-black text-amber-200">🌐 Tài khoản</h2>
          <button data-testid="close-account" onClick={onClose} className="nft-btn btn-ghost btn-icon"><X className="h-4 w-4" /></button>
        </div>
        <AuthPanel enabled={enabled} user={user} displayName={displayName} syncNote={syncNote} busy={busy}
          onLoginDone={onLoginDone} onLogout={onLogout} onUpload={onUpload} onDownload={onDownload} />
        <button onClick={onClose} className="mt-2 w-full nft-btn btn-primary">Đóng</button>
      </div>
    </div>
  )
}
