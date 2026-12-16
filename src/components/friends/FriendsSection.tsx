import { Mail, Search, Send, Users } from 'lucide-react'
import type { GameState } from '../../game/types'
import { cancelDirectMatch, cancelFriendRequest, createDirectMatch, fetchFriendships, fetchProfilesByIds, removeFriend, respondFriendRequest, searchPlayers, sendFriendRequest, sendInvite } from '../../lib/friends'
import { PlayerAvatar } from '../PlayerAvatar'
import type { FriendProfile, FriendshipRow } from '../../lib/friends'
import { buildTeamSnapshot } from '../../lib/live'
import type { OnlineUser } from '../../lib/online'
import { useCallback, useEffect, useState } from 'react'

/** Trang Bạn bè: tìm người chơi, gửi/nhận lời kết bạn, xem bạn online, mời đấu trực tiếp. */
export function FriendsSection({ state, onlineUser, onlineName, onlineIds, inviteWaiting, onInviteSent, onInviteCancel }: {
  state: GameState; onlineUser: OnlineUser | null; onlineName: string
  /** v73: tập id đang online từ presence toàn game ở App. */
  onlineIds: Set<string>
  inviteWaiting: { matchId: string; friendName: string } | null
  onInviteSent: (matchId: string, friendName: string) => void
  onInviteCancel: () => void
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<FriendProfile[]>([])
  const [searching, setSearching] = useState(false)
  const [rows, setRows] = useState<FriendshipRow[]>([])
  const [profiles, setProfiles] = useState<Record<string, FriendProfile>>({})
  const [busyId, setBusyId] = useState('')
  const [note, setNote] = useState('')
  const myId = onlineUser?.id ?? ''
  const teamReady = state.team.filter(Boolean).length === 5

  const refresh = useCallback(async () => {
    if (!onlineUser) return
    const r = await fetchFriendships(onlineUser.id)
    setRows(r)
    const ids = [...new Set(r.flatMap((x) => [x.requester_id, x.addressee_id]).filter((id) => id !== onlineUser.id))]
    const ps = await fetchProfilesByIds(ids)
    setProfiles(Object.fromEntries(ps.map((p) => [p.id, p])))
  }, [onlineUser])
  useEffect(() => { void refresh() }, [refresh])

  const friends = rows.filter((r) => r.status === 'accepted')
  const incoming = rows.filter((r) => r.status === 'pending' && r.addressee_id === myId)
  const outgoing = rows.filter((r) => r.status === 'pending' && r.requester_id === myId)
  const friendIdOf = (r: FriendshipRow) => (r.requester_id === myId ? r.addressee_id : r.requester_id)
  const nameOf = (id: string) => profiles[id]?.displayName ?? 'Pháp sư'
  const honourOf = (id: string) => profiles[id]?.honour ?? 0
  const relationOf = (id: string): 'friend' | 'sent' | 'incoming' | 'none' => {
    const row = rows.find((r) => friendIdOf(r) === id)
    if (!row) return 'none'
    if (row.status === 'accepted') return 'friend'
    return row.requester_id === myId ? 'sent' : 'incoming'
  }

  const doSearch = async () => {
    if (!query.trim()) return
    setSearching(true)
    const res = await searchPlayers(query)
    setResults(res.filter((p) => p.id !== myId))
    setSearching(false)
  }
  const addFriend = async (id: string) => {
    setBusyId(id)
    const { ok, result, error } = await sendFriendRequest(id)
    setNote(ok ? (result === 'accepted' ? 'Hai bạn đã là bạn bè!' : result === 'already_friends' ? 'Hai bạn đã là bạn bè.' : result === 'already_pending' ? 'Đã gửi lời mời trước đó.' : 'Đã gửi lời kết bạn!') : `Không gửi được: ${error ?? 'lỗi không rõ.'}`)
    await refresh()
    setBusyId('')
  }
  const answerRequest = async (requesterId: string, accept: boolean) => {
    setBusyId(requesterId)
    const ok = await respondFriendRequest(requesterId, accept)
    setNote(ok ? (accept ? `Đã kết bạn với ${nameOf(requesterId)}!` : 'Đã từ chối lời kết bạn.') : 'Không trả lời được, thử lại sau.')
    await refresh()
    setBusyId('')
  }
  const inviteFriend = async (friendId: string) => {
    if (!onlineUser) return
    setBusyId(friendId)
    const snap = buildTeamSnapshot(state, onlineName || onlineUser.email)
    const { match, error } = await createDirectMatch(friendId, snap)
    if (!match) { setNote(`Không gửi được lời mời: ${error ?? 'lỗi không rõ.'}`); setBusyId(''); return }
    const ok = await sendInvite(friendId, 'invite', { kind: 'invite', from_id: onlineUser.id, from_name: onlineName || onlineUser.email, match_id: match.id })
    if (!ok) { setNote('Không gửi được lời mời (mất kết nối).'); await cancelDirectMatch(match.id); setBusyId(''); return }
    onInviteSent(match.id, nameOf(friendId))
    setBusyId('')
  }
  const unFriend = async (friendId: string) => {
    if (!window.confirm(`Xóa bạn ${nameOf(friendId)}?`)) return
    setBusyId(friendId)
    const ok = await removeFriend(friendId)
    setNote(ok ? `Đã xóa bạn ${nameOf(friendId)}.` : 'Không xóa được, thử lại sau.')
    await refresh()
    setBusyId('')
  }

  if (!onlineUser) {
    return (
      <section className="nft-panel p-4 text-center">
        <div className="flex justify-center"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-amber-200 ring-1 ring-amber-300/35"><Users size={19} /></span></div>
        <h2 className="wizard-title mt-2 text-xl font-black text-amber-200">Bạn bè</h2>
        <p className="mt-1 text-sm text-white/70">Đăng nhập tài khoản để kết bạn và mời đấu trực tiếp. Chơi khách chỉ đấu với máy.</p>
      </section>
    )
  }

  return (
    <section className="nft-panel p-3">
      <div className="mb-1 flex items-center gap-2"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-amber-200 ring-1 ring-amber-300/35"><Users size={19} /></span><h2 className="wizard-title text-lg font-black text-amber-200">Bạn bè · Mời đấu trực tiếp</h2></div>
      <p className="mb-3 text-sm text-white/70">Kết bạn theo tên hiển thị, xem ai đang online rồi mời đấu 1 trận 5v5 trực tiếp. Cần đủ 5 tem đội Công mới mời/nhận đấu được.</p>
      {note ? <p className="mb-3 rounded-full bg-slate-900/70 px-4 py-1.5 text-center text-sm text-amber-200 ring-1 ring-amber-300/30">{note}</p> : null}
      {inviteWaiting ? (
        <div data-testid="invite-waiting" className="mb-3 flex items-center justify-between gap-2 rounded-2xl bg-amber-400/15 px-4 py-2.5 ring-1 ring-amber-300/40">
          <p className="text-sm font-bold">⏳ Đang chờ <b>{inviteWaiting.friendName}</b> chấp nhận lời mời đấu… (tự hủy sau 60 giây)</p>
          <button data-testid="invite-cancel" onClick={() => void onInviteCancel()} className="shrink-0 nft-btn btn-ghost btn-sm">Hủy lời mời</button>
        </div>
      ) : null}

      <h3 className="mb-2 flex items-center gap-1.5 font-black"><Search size={16} className="text-amber-300" />Tìm người chơi</h3>
      <div className="mb-2 flex gap-2">
        <input data-testid="friends-search-input" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void doSearch() }} placeholder="Nhập tên hiển thị của bạn bè…"
          className="min-w-0 flex-1 nft-input" />
        <button data-testid="friends-search-btn" disabled={searching || !query.trim()} onClick={() => void doSearch()} className="shrink-0 nft-btn btn-primary disabled:opacity-40">Tìm</button>
      </div>
      {results.length > 0 ? (
        <div className="mb-4 space-y-2">
          {results.map((p) => {
            const rel = relationOf(p.id)
            return (
              <div key={p.id} className="flex items-center justify-between gap-2 nft-inner">
                <PlayerAvatar name={p.displayName} seed={p.id} online={onlineIds.has(p.id)} />
                <p className="min-w-0 flex-1"><b className="truncate">{p.displayName}</b> <span className="text-xs text-white/60">· 🛡️ {p.honour} danh vọng</span></p>
                {rel === 'friend' ? <span className="shrink-0 text-xs font-bold text-emerald-300">✅ Đã là bạn</span>
                  : rel === 'sent' ? <span className="shrink-0 text-xs font-bold text-amber-300">⏳ Đã gửi lời</span>
                  : rel === 'incoming' ? <span className="shrink-0 text-xs font-bold text-amber-300">⏳ Đang chờ bạn trả lời</span>
                  : <button data-testid={`friend-add-${p.id}`} disabled={busyId === p.id} onClick={() => void addFriend(p.id)} className="shrink-0 nft-btn btn-primary btn-sm disabled:opacity-40">Kết bạn</button>}
              </div>
            )
          })}
        </div>
      ) : null}

      {incoming.length > 0 ? (
        <>
          <h3 className="mb-2 flex items-center gap-1.5 font-black"><Mail size={16} className="text-amber-300" />Lời kết bạn đang chờ ({incoming.length})</h3>
          <div data-testid="friends-incoming" className="mb-4 space-y-2">
            {incoming.map((r) => {
              const id = friendIdOf(r)
              return (
                <div key={r.id} className="flex items-center justify-between gap-2 nft-inner nft-panel-amber">
                  <PlayerAvatar name={nameOf(id)} seed={id} online={onlineIds.has(id)} />
                  <p className="min-w-0 flex-1"><b className="truncate">{nameOf(id)}</b> <span className="text-xs text-white/60">muốn kết bạn với bạn</span></p>
                  <div className="flex shrink-0 gap-1.5">
                    <button data-testid={`friend-accept-${id}`} disabled={busyId === id} onClick={() => void answerRequest(id, true)} className="nft-btn btn-jade btn-sm disabled:opacity-40">Chấp nhận</button>
                    <button data-testid={`friend-decline-${id}`} disabled={busyId === id} onClick={() => void answerRequest(id, false)} className="nft-btn btn-ghost btn-sm disabled:opacity-40">Từ chối</button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      ) : null}

      {outgoing.length > 0 ? (
        <>
          <h3 className="mb-2 flex items-center gap-1.5 font-black"><Send size={16} className="text-amber-300" />Lời đã gửi, đang chờ trả lời ({outgoing.length})</h3>
          <div data-testid="friends-outgoing" className="mb-4 space-y-2">
            {outgoing.map((r) => {
              const id = friendIdOf(r)
              return (
                <div key={r.id} className="flex items-center justify-between gap-2 nft-inner">
                  <PlayerAvatar name={nameOf(id)} seed={id} online={onlineIds.has(id)} />
                  <p className="min-w-0 flex-1"><b className="truncate">{nameOf(id)}</b></p>
                  <button data-testid={`friend-cancel-${id}`} disabled={busyId === id} onClick={async () => { setBusyId(id); await cancelFriendRequest(id, myId); await refresh(); setBusyId('') }} className="shrink-0 nft-btn btn-ghost btn-sm disabled:opacity-40">Hủy lời mời</button>
                </div>
              )
            })}
          </div>
        </>
      ) : null}

      <h3 className="mb-2 flex items-center gap-1.5 font-black"><Users size={16} className="text-amber-300" />Bạn bè của bạn ({friends.length})</h3>
      {friends.length === 0 ? <p className="mb-2 text-sm text-white/60">Chưa có bạn nào — tìm tên hiển thị của bạn bè ở trên để kết bạn.</p> : (
        <div data-testid="friends-list" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {friends.map((r) => {
            const id = friendIdOf(r)
            const online = onlineIds.has(id)
            return (
              <div key={r.id} className="nft-inner">
                <div className="flex items-center gap-2">
                  <PlayerAvatar name={nameOf(id)} seed={id} online={online} />
                  <p className="min-w-0 flex-1"><b className="truncate">{nameOf(id)}</b> <span className="text-xs text-white/60">· 🛡️ {honourOf(id)}</span></p>
                  <span className="shrink-0 text-xs font-bold text-white/60">{online ? 'Online' : 'Offline'}</span>
                </div>
                <div className="mt-2 flex gap-1.5">
                  <button data-testid={`friend-invite-${id}`} disabled={!online || !teamReady || !!inviteWaiting || busyId === id} title={!teamReady ? 'Cần đủ 5 tem đội Công' : !online ? 'Bạn đang offline' : 'Mời đấu trực tiếp 5v5'}
                    onClick={() => void inviteFriend(id)} className="flex-1 nft-btn btn-danger btn-sm disabled:opacity-40">⚡ Mời đấu</button>
                  <button data-testid={`friend-remove-${id}`} disabled={busyId === id} onClick={() => void unFriend(id)} className="nft-btn btn-ghost btn-sm disabled:opacity-40">Xóa bạn</button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
