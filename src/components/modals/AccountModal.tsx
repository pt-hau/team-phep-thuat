import { useState } from 'react'
import { AuthPanel } from '../auth/AuthPanel'
import type { OnlineUser } from '../../lib/online'
import { AudioLines, Gift, LogOut, MessageSquareQuote, Music, ScrollText, User, X } from 'lucide-react'

/**
 * Modal tài khoản (v29, v48 gom thêm Hồ sơ + Đăng xuất): bấm pill tên
 * người dùng trên header để mở. Đã đăng nhập: nút Hồ sơ + Đăng xuất nằm
 * ngay trong modal (sảnh chính không còn 2 nút này), kèm email, trạng
 * thái đồng bộ, Lưu/Tải đám mây. Khách: form đăng nhập/đăng ký như cũ,
 * vẫn mở được Hồ sơ pháp sư của save khách.
 * Khung modal dùng lớp chung .modal-shell/.modal-card/.modal-body (v48):
 * cao tối đa 92dvh, thân cuộn được, tiêu đề + nút đóng luôn với tới.
 */
export function AccountModal({ enabled, user, displayName, syncNote, busy, onProfile, voiceOn, musicOn, quoteFxOn, onToggleVoice, onToggleMusic, onToggleQuoteFx, giftcodeClaimed, giftcodeLuckyClaimed, giftcodeIceQueenClaimed, onRedeemGiftcode, onLoginDone, onLogout, onUpload, onDownload, onClose }: {
  enabled: boolean
  user: OnlineUser | null
  displayName: string
  syncNote: string
  busy: boolean
  onProfile: () => void
  /** v49: công tắc giọng đọc câu nói + nhạc nền. v50: công tắc hiệu ứng câu nói (banner + giọng). */
  voiceOn: boolean; musicOn: boolean; quoteFxOn: boolean
  onToggleVoice: () => void; onToggleMusic: () => void; onToggleQuoteFx: () => void
  /** v57/v71: giftcode — đã nhận từng mã chưa + hàm nhập mã dùng chung
   *  (trả trạng thái + thông báo phần thưởng để hiện ngay trong modal). */
  giftcodeClaimed: boolean
  giftcodeLuckyClaimed: boolean
  giftcodeIceQueenClaimed: boolean
  onRedeemGiftcode: (code: string) => { status: 'ok' | 'wrong' | 'claimed'; message: string }
  onLoginDone: (user: OnlineUser, name: string) => void
  onLogout: () => void
  onUpload: () => void
  onDownload: () => void
  onClose: () => void
}) {
  const [giftCode, setGiftCode] = useState('')
  const [giftMsg, setGiftMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const submitGiftcode = () => {
    const r = onRedeemGiftcode(giftCode)
    if (r.status === 'ok') setGiftCode('')
    setGiftMsg({ ok: r.status === 'ok', text: r.message })
  }
  return (
    <div data-testid="account-modal" className="modal-shell absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="modal-card modal-pop nft-panel nft-panel-roomy w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header mb-3 flex items-center justify-between">
          <h2 className="wizard-title flex items-center gap-2 text-xl font-black text-amber-200"><User size={20} className="text-amber-300" />Tài khoản</h2>
          <button data-testid="close-account" onClick={onClose} className="nft-btn btn-ghost btn-icon"><X className="h-4 w-4" /></button>
        </div>
        <div className="modal-body scroll-thin">
          <div className="mb-3 flex flex-wrap gap-2">
            <button data-testid="open-profile" onClick={onProfile} title="Hồ sơ pháp sư"
              className="nft-btn btn-gold btn-sm transition hover:brightness-110"><ScrollText size={15} /> Hồ sơ</button>
            {user ? (
              <button data-testid="logout" onClick={onLogout} title="Đăng xuất — về màn đăng nhập"
                className="nft-btn btn-danger btn-sm transition hover:brightness-110"><LogOut size={15} /> Đăng xuất</button>
            ) : null}
          </div>
          <div className="mb-3 flex flex-wrap gap-2">
            <button data-testid="toggle-quote-fx" aria-pressed={quoteFxOn} onClick={onToggleQuoteFx}
              title="Banner câu nói 3 giây + giọng đọc khi tung chiêu; tắt thì chỉ còn hiệu ứng tung chiêu"
              className={`nft-btn btn-sm transition hover:brightness-110 ${quoteFxOn ? 'btn-jade' : 'btn-ghost opacity-70'}`}>
              <MessageSquareQuote size={16} className="text-amber-300" /> Hiệu ứng câu nói: {quoteFxOn ? 'Bật' : 'Tắt'}
            </button>
            <button data-testid="toggle-voice" aria-pressed={voiceOn} onClick={onToggleVoice}
              className={`nft-btn btn-sm transition hover:brightness-110 ${voiceOn ? 'btn-jade' : 'btn-ghost opacity-70'}`}>
              <AudioLines size={16} className="text-amber-300" /> Giọng đọc: {voiceOn ? 'Bật' : 'Tắt'}
            </button>
            <button data-testid="toggle-music" aria-pressed={musicOn} onClick={onToggleMusic}
              className={`nft-btn btn-sm transition hover:brightness-110 ${musicOn ? 'btn-jade' : 'btn-ghost opacity-70'}`}>
              <Music size={16} className="text-amber-300" /> Nhạc nền: {musicOn ? 'Bật' : 'Tắt'}
            </button>
          </div>
          <div className="mb-3 rounded-xl border border-amber-300/30 bg-amber-300/5 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-sm font-bold text-amber-200"><Gift size={16} />Giftcode</div>
            <div className="flex gap-2">
              <input data-testid="giftcode-input" value={giftCode} onChange={(e) => setGiftCode(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') submitGiftcode() }}
                placeholder="Nhập mã quà tặng…" autoComplete="off"
                className="min-w-0 flex-1 rounded-lg border border-violet-300/30 bg-black/40 px-3 py-2 text-sm text-violet-50 outline-none placeholder:text-violet-300/50 focus:border-amber-300/60" />
              <button data-testid="giftcode-redeem" onClick={submitGiftcode}
                className="nft-btn btn-gold btn-sm shrink-0 transition hover:brightness-110">Nhận</button>
            </div>
            {giftMsg ? (
              <p data-testid="giftcode-message" className={`mt-2 text-sm ${giftMsg.ok ? 'text-emerald-300' : 'text-rose-300'}`}>{giftMsg.text}</p>
            ) : giftcodeClaimed && giftcodeLuckyClaimed && giftcodeIceQueenClaimed ? (
              <p className="mt-2 text-sm text-violet-200/70">Save này đã nhận cả ba giftcode rồi.</p>
            ) : giftcodeClaimed || giftcodeLuckyClaimed || giftcodeIceQueenClaimed ? (
              <p className="mt-2 text-sm text-violet-200/70">Save này đã nhận {[giftcodeClaimed && 'giftcode đủ bộ tem', giftcodeLuckyClaimed && 'giftcode may mắn', giftcodeIceQueenClaimed && 'giftcode Nữ Hoàng Băng Giá'].filter(Boolean).join(', ')} rồi.</p>
            ) : null}
          </div>
          <p data-testid="asset-credits" className="mb-3 text-center text-[11px] leading-relaxed text-white/45">
            Icon chiêu: <a className="underline" href="https://bobkingg.itch.io/rpg-skill-icons-pack" target="_blank" rel="noreferrer">bobkingg</a> (CC0) ·
            Hiệu ứng chiêu: <a className="underline" href="https://github.com/patch-gg/pixelfx" target="_blank" rel="noreferrer">pixelfx</a> (MIT)
          </p>
          <AuthPanel enabled={enabled} user={user} displayName={displayName} syncNote={syncNote} busy={busy} hideLogout
            onLoginDone={onLoginDone} onLogout={onLogout} onUpload={onUpload} onDownload={onDownload} />
        </div>
        <button onClick={onClose} className="modal-footer mt-2 w-full nft-btn btn-primary">Đóng</button>
      </div>
    </div>
  )
}
