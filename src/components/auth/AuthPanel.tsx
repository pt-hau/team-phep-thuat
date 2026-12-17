import { Download, Upload } from 'lucide-react'
import { useState } from 'react'
import { signInWithEmail, signUpWithEmail, signOut, type OnlineUser } from '../../lib/online'

/**
 * Khung tài khoản online: đăng ký / đăng nhập bằng email, đăng xuất,
 * nút tải lên / tải xuống dữ liệu đám mây. Khi chưa cấu hình Supabase
 * thì hiện hướng dẫn thay vì form (game vẫn chơi offline bình thường).
 */
export function AuthPanel({ enabled, user, displayName, syncNote, busy, onLoginDone, onLogout, onUpload, onDownload, hideLogout = false }: {
  enabled: boolean
  user: OnlineUser | null
  displayName: string
  syncNote: string
  busy: boolean
  onLoginDone: (user: OnlineUser, name: string) => void
  onLogout: () => void
  onUpload: () => void
  onDownload: () => void
  /** v48: modal tài khoản tự hiện nút Đăng xuất cạnh Hồ sơ nên ẩn nút ở đây. */
  hideLogout?: boolean
}) {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const [working, setWorking] = useState(false)

  if (!enabled) {
    return (
      <div data-testid="online-off" className="mb-4 nft-inner">
        <p className="font-black">Đấu trường online chưa kết nối máy chủ</p>
        <p className="mt-1 text-xs text-white/70">
          Cần tạo project Supabase miễn phí, chạy <code>supabase/schema.sql</code> rồi điền URL + key
          vào <code>.env.local</code> (xem README). Chưa kết nối thì đấu trường giả lập vẫn chơi bình thường.
        </p>
      </div>
    )
  }

  if (user) {
    return (
      <div data-testid="online-account" className="mb-4 nft-inner">
        <p className="font-black">Đã đăng nhập: {displayName || user.email}</p>
        <p className="mt-1 text-xs text-white/70">Tiến trình tự đồng bộ lên đám mây khi bạn chơi.</p>
        {syncNote ? <p className="mt-1 text-xs text-emerald-300">{syncNote}</p> : null}
        <div className="mt-2 flex flex-wrap gap-2">
          <button data-testid="cloud-upload" disabled={busy} onClick={onUpload}
            className="nft-btn btn-ghost btn-sm disabled:opacity-40"><Upload size={14} /> Lưu lên đám mây</button>
          <button data-testid="cloud-download" disabled={busy} onClick={onDownload}
            className="nft-btn btn-ghost btn-sm disabled:opacity-40"><Download size={14} /> Tải từ đám mây</button>
          {!hideLogout ? <button data-testid="logout" onClick={async () => { await signOut(); onLogout() }}
            className="nft-btn btn-danger btn-sm">Đăng xuất</button> : null}
        </div>
      </div>
    )
  }

  const submit = async () => {
    setMsg('')
    if (!email.includes('@') || password.length < 6) {
      setMsg('Email chưa đúng định dạng hoặc mật khẩu dưới 6 ký tự.')
      return
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setMsg('Tên hiển thị cần ít nhất 2 ký tự.')
      return
    }
    setWorking(true)
    if (mode === 'signup') {
      const r = await signUpWithEmail(email.trim(), password, name.trim())
      if (r.error) setMsg('Đăng ký thất bại: ' + r.error)
      else if (r.needsConfirmation) setMsg('Đã tạo tài khoản! Kiểm tra email để xác nhận, rồi đăng nhập lại.')
      else if (r.user?.email) onLoginDone({ id: r.user.id, email: r.user.email }, name.trim())
    } else {
      const r = await signInWithEmail(email.trim(), password)
      if (r.error) setMsg('Đăng nhập thất bại: ' + r.error)
      else if (r.user) onLoginDone(r.user, '')
    }
    setWorking(false)
  }

  return (
    <div data-testid="online-login" className="mb-4 nft-inner">
      <p className="font-black">Tài khoản online — chơi với người thật</p>
      <p className="mt-1 text-xs text-white/70">Đăng nhập để đấu với đội thủ của người chơi khác, lên bảng danh vọng và đồng bộ tiến trình lên đám mây.</p>
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {mode === 'signup' ? (
          <input data-testid="auth-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={20}
            placeholder="Tên hiển thị (ví dụ: Pháp Sư Bé)"
            className="rounded-xl bg-white/10 px-3 py-2 text-sm font-bold outline-none ring-1 ring-white/20" />
        ) : null}
        <input data-testid="auth-email" value={email} onChange={(e) => setEmail(e.target.value)} type="email"
          placeholder="Email"
          className="rounded-xl bg-white/10 px-3 py-2 text-sm font-bold outline-none ring-1 ring-white/20" />
        <input data-testid="auth-password" value={password} onChange={(e) => setPassword(e.target.value)} type="password"
          placeholder="Mật khẩu (từ 6 ký tự)"
          className="rounded-xl bg-white/10 px-3 py-2 text-sm font-bold outline-none ring-1 ring-white/20" />
      </div>
      {msg ? <p className="mt-2 text-xs text-amber-300">{msg}</p> : null}
      <div className="mt-2 flex flex-wrap gap-2">
        <button data-testid="auth-submit" disabled={working} onClick={submit}
          className="nft-btn btn-gold disabled:opacity-40">
          {mode === 'signup' ? 'Đăng ký' : 'Đăng nhập'}
        </button>
        <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMsg('') }}
          className="nft-btn btn-ghost">
          {mode === 'login' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập'}
        </button>
      </div>
    </div>
  )
}
