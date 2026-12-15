import { supabase } from './supabase'
import type { LiveMatchRow } from './live'

export interface FriendProfile {
  id: string
  displayName: string
  honour: number
}

export interface FriendshipRow {
  id: string
  requester_id: string
  addressee_id: string
  status: 'pending' | 'accepted' | 'declined'
  created_at: string
}

export interface FriendEntry extends FriendProfile {
  online: boolean
}

export type InviteKind = 'invite' | 'accepted' | 'declined'

export interface InviteMsg {
  kind: InviteKind
  from_id: string
  from_name: string
  match_id: string
}

function parseMatchRow(row: unknown): LiveMatchRow | null {
  if (!row) return null
  const parsed = typeof row === 'string' ? JSON.parse(row) : row
  // Snapshot có thể về dạng chuỗi (giống find_live_match).
  for (const k of ['player1_snapshot', 'player2_snapshot'] as const) {
    if (typeof parsed[k] === 'string') parsed[k] = JSON.parse(parsed[k])
  }
  return parsed as LiveMatchRow
}

/** Tìm người chơi theo tên hiển thị (tối đa 10 kết quả). */
export async function searchPlayers(query: string): Promise<FriendProfile[]> {
  if (!supabase) return []
  const q = query.trim()
  if (!q) return []
  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name, honour')
    .ilike('display_name', `%${q}%`)
    .limit(10)
  if (error || !data) return []
  return data.map((r: { id: string; display_name: string; honour: number }) => ({
    id: r.id, displayName: r.display_name || 'Pháp sư', honour: r.honour ?? 0,
  }))
}

/** Toàn bộ quan hệ bạn bè của mình (cả 2 chiều, mọi trạng thái). */
export async function fetchFriendships(userId: string): Promise<FriendshipRow[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('friendships')
    .select('id, requester_id, addressee_id, status, created_at')
    .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)
    .order('created_at', { ascending: false })
  if (error || !data) return []
  return data as FriendshipRow[]
}

/** Thông tin hiển thị của 1 nhóm người chơi (tên + danh vọng). */
export async function fetchProfilesByIds(ids: string[]): Promise<FriendProfile[]> {
  if (!supabase || ids.length === 0) return []
  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name, honour')
    .in('id', ids)
  if (error || !data) return []
  return data.map((r: { id: string; display_name: string; honour: number }) => ({
    id: r.id, displayName: r.display_name || 'Pháp sư', honour: r.honour ?? 0,
  }))
}

export async function sendFriendRequest(addresseeId: string): Promise<{ ok: boolean; result?: string; error?: string }> {
  if (!supabase) return { ok: false, error: 'Chưa cấu hình máy chủ Supabase.' }
  const { data, error } = await supabase.rpc('send_friend_request', { p_addressee_id: addresseeId })
  if (error) return { ok: false, error: error.message }
  return { ok: true, result: data as string }
}

export async function respondFriendRequest(requesterId: string, accept: boolean): Promise<boolean> {
  if (!supabase) return false
  const { data, error } = await supabase.rpc('respond_friend_request', { p_requester_id: requesterId, p_accept: accept })
  if (error) return false
  return data === true
}

export async function removeFriend(friendId: string): Promise<boolean> {
  if (!supabase) return false
  const { data, error } = await supabase.rpc('remove_friend', { p_friend_id: friendId })
  if (error) return false
  return data === true
}

/** Hủy lời kết bạn mình đã gửi (đang chờ). */
export async function cancelFriendRequest(addresseeId: string, userId: string): Promise<boolean> {
  if (!supabase) return false
  const { error } = await supabase
    .from('friendships')
    .delete()
    .eq('requester_id', userId)
    .eq('addressee_id', addresseeId)
    .eq('status', 'pending')
  return !error
}

/** Tạo trận mời đấu trực tiếp với 1 người bạn (mình là player1). */
export async function createDirectMatch(opponentId: string, snapshot: unknown): Promise<{ match: LiveMatchRow | null; error?: string }> {
  if (!supabase) return { match: null, error: 'Chưa cấu hình máy chủ Supabase.' }
  const { data, error } = await supabase.rpc('create_direct_match', { p_opponent_id: opponentId, p_snapshot: snapshot })
  if (error) return { match: null, error: error.message }
  return { match: parseMatchRow(data) }
}

/** Chấp nhận lời mời đấu (mình là player2): điền snapshot của mình vào trận. */
export async function acceptDirectMatch(matchId: string, snapshot: unknown): Promise<{ match: LiveMatchRow | null; error?: string }> {
  if (!supabase) return { match: null, error: 'Chưa cấu hình máy chủ Supabase.' }
  const { data, error } = await supabase.rpc('accept_direct_match', { p_match_id: matchId, p_snapshot: snapshot })
  if (error) return { match: null, error: error.message }
  return { match: parseMatchRow(data) }
}

/** Hủy lời mời đấu đang chờ (đối thủ chưa chấp nhận). */
export async function cancelDirectMatch(matchId: string): Promise<boolean> {
  if (!supabase) return false
  const { data, error } = await supabase.rpc('cancel_direct_match', { p_match_id: matchId })
  if (error) return false
  return data === true
}

/** Đọc 1 trận mời đấu (người mời dùng sau khi nhận tin "đã chấp nhận"). */
export async function getDirectMatch(matchId: string): Promise<{ match: LiveMatchRow | null; error?: string }> {
  if (!supabase) return { match: null, error: 'Chưa cấu hình máy chủ Supabase.' }
  const { data, error } = await supabase.rpc('get_direct_match', { p_match_id: matchId })
  if (error) return { match: null, error: error.message }
  return { match: parseMatchRow(data) }
}

/**
 * Presence toàn game (v73): kênh chung 'friends-online', mỗi người đăng nhập
 * track 1 lần theo user id; trả về tập id đang online. Khách (userId null)
 * chỉ lắng nghe để xem chấm xanh của người khác, không tự phát presence.
 * Rời game/tắt tab thì kênh đóng, chấm tự mất ở máy người khác.
 */
export function openFriendsPresence(userId: string | null, displayName: string, onOnline: (ids: Set<string>) => void) {
  if (!supabase) return () => {}
  const sb = supabase
  const key = userId ?? `guest-${Math.random().toString(36).slice(2)}`
  const channel = sb.channel('friends-online', { config: { presence: { key } } })
  const emit = () => {
    const state = channel.presenceState() as Record<string, unknown[]>
    onOnline(new Set(Object.keys(state).filter((id) => !id.startsWith('guest-'))))
  }
  channel
    .on('presence', { event: 'sync' }, emit)
    .on('presence', { event: 'join' }, emit)
    .on('presence', { event: 'leave' }, emit)
    .subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        if (userId) await channel.track({ display_name: displayName })
        emit()
      }
    })
  return () => { void sb.removeChannel(channel) }
}

export function inviteChannelName(userId: string) {
  return `invites:${userId}`
}

/** Kênh nhận lời mời của chính mình: lắng nghe invite/accepted/declined. */
export function openInviteChannel(
  userId: string,
  handlers: { onInvite: (msg: InviteMsg) => void; onAccepted: (msg: InviteMsg) => void; onDeclined: (msg: InviteMsg) => void },
) {
  if (!supabase) return () => {}
  const sb = supabase
  const channel = sb
    .channel(inviteChannelName(userId), { config: { broadcast: { self: false } } })
    .on('broadcast', { event: 'invite' }, ({ payload }) => handlers.onInvite(payload as InviteMsg))
    .on('broadcast', { event: 'accepted' }, ({ payload }) => handlers.onAccepted(payload as InviteMsg))
    .on('broadcast', { event: 'declined' }, ({ payload }) => handlers.onDeclined(payload as InviteMsg))
    .subscribe()
  return () => { void sb.removeChannel(channel) }
}

/** Gửi 1 tin mời tới kênh riêng của người nhận (đăng ký kênh tạm rồi gửi). */
export async function sendInvite(targetUserId: string, event: InviteKind, payload: InviteMsg): Promise<boolean> {
  if (!supabase) return false
  const sb = supabase
  return new Promise((resolve) => {
    const channel = sb.channel(inviteChannelName(targetUserId), { config: { broadcast: { self: false } } })
    let done = false
    const finish = (ok: boolean) => {
      if (done) return
      done = true
      window.setTimeout(() => void sb.removeChannel(channel), 1000)
      resolve(ok)
    }
    window.setTimeout(() => finish(false), 5000)
    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        const res = await channel.send({ type: 'broadcast', event, payload })
        finish(res === 'ok')
      }
    })
  })
}
