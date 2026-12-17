import { supabase } from './supabase'
import type { EquipItem, GameState, Rarity, StampDef, TeamSlot } from '../game/types'

/** Thưởng danh vọng/xu khi thắng một trận PvP online (phía máy chủ cộng danh vọng). */
export const ONLINE_WIN_HONOUR = 10
export const ONLINE_WIN_COINS = 100

export interface OnlineUser {
  id: string
  email: string
}

export interface OpponentProfile {
  id: string
  displayName: string
  honour: number
  arenaWins: number
  arenaLosses: number
  defenseTeam: (TeamSlot | null)[]
  enhance: Record<string, number>
  evolved: Record<string, boolean>
  leader: TeamSlot | null
  customStamps: StampDef[]
  /** Trang bị đang gắn của đội thủ theo key tem (v41, cột profiles.equipment). */
  equipment?: Record<string, { weapon?: EquipItem; armor?: EquipItem }>
  /** Bậc độ hiếm đã tiến hóa (v97, cột profiles.rarity_up). */
  rarityUp?: Record<string, Rarity>
}

export interface LeaderboardRow {
  id: string
  displayName: string
  honour: number
  arenaWins: number
  arenaLosses: number
}

export interface BattleRow {
  id: number
  attackerId: string
  defenderId: string
  attackerName: string
  defenderName: string
  winnerId: string
  createdAt: string
}

interface ProfileRow {
  id: string
  display_name: string
  honour: number
  arena_wins: number
  arena_losses: number
  defense_team: (TeamSlot | null)[] | null
  enhance: Record<string, number> | null
  evolved: Record<string, boolean> | null
  leader: TeamSlot | null
  custom_stamps: StampDef[] | null
  equipment?: Record<string, { weapon?: EquipItem; armor?: EquipItem }> | null
  rarity_up?: Record<string, Rarity> | null
  save_data: GameState | null
}

function toOpponent(row: ProfileRow): OpponentProfile {
  return {
    id: row.id,
    displayName: row.display_name || 'Pháp sư',
    honour: row.honour ?? 0,
    arenaWins: row.arena_wins ?? 0,
    arenaLosses: row.arena_losses ?? 0,
    defenseTeam: Array.isArray(row.defense_team) ? row.defense_team : [],
    enhance: row.enhance ?? {},
    evolved: row.evolved ?? {},
    leader: row.leader ?? null,
    customStamps: Array.isArray(row.custom_stamps) ? row.custom_stamps : [],
    equipment: row.equipment && typeof row.equipment === 'object' ? row.equipment : undefined,
    rarityUp: row.rarity_up && typeof row.rarity_up === 'object' ? row.rarity_up : undefined,
  }
}

/** Ảnh chụp đội thủ + cường hóa + tiến hóa + thủ lĩnh + trang bị (v41) để
 *  người khác thách đấu. Trang bị chụp món thật theo key tem trong đội thủ
 *  + thủ lĩnh, cùng dạng với snapshot live. */
function defenseSnapshot(state: GameState) {
  const equipment: Record<string, { weapon?: EquipItem; armor?: EquipItem }> = {}
  const keys = new Set([...state.defenseTeam.filter(Boolean).map((s) => s!.key), ...(state.leader ? [state.leader.key] : [])])
  for (const key of keys) {
    const pair = state.equipped[key]
    if (!pair) continue
    const out: { weapon?: EquipItem; armor?: EquipItem } = {}
    for (const slot of ['weapon', 'armor'] as const) {
      const item = state.equipment.find((i) => i.id === pair[slot] && i.slot === slot)
      if (item) out[slot] = { ...item }
    }
    if (out.weapon || out.armor) equipment[key] = out
  }
  return {
    defense_team: state.defenseTeam,
    enhance: state.enhance,
    evolved: state.evolved,
    leader: state.leader,
    custom_stamps: state.customStamps,
    equipment,
    rarity_up: state.rarityUp,
  }
}

export async function fetchSessionUser(): Promise<OnlineUser | null> {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  const u = data.session?.user
  return u && u.email ? { id: u.id, email: u.email } : null
}

export function onAuthChange(cb: (user: OnlineUser | null) => void) {
  if (!supabase) return () => {}
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    const u = session?.user
    cb(u && u.email ? { id: u.id, email: u.email } : null)
  })
  return () => data.subscription.unsubscribe()
}

export async function signUpWithEmail(email: string, password: string, displayName: string) {
  if (!supabase) return { error: 'Chưa cấu hình máy chủ Supabase.' }
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  })
  if (error) return { error: error.message }
  // Supabase mặc định có thể bắt xác nhận email: khi đó chưa có session.
  return { user: data.user, needsConfirmation: !data.session }
}

export async function signInWithEmail(email: string, password: string) {
  if (!supabase) return { error: 'Chưa cấu hình máy chủ Supabase.' }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { error: error.message }
  const u = data.user
  return u && u.email ? { user: { id: u.id, email: u.email } } : { error: 'Đăng nhập thất bại.' }
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut()
}

/** Đảm bảo có dòng profiles cho user (trigger bên SQL thường đã tạo sẵn). */
export async function ensureProfile(userId: string, displayName: string) {
  if (!supabase) return
  await supabase
    .from('profiles')
    .upsert({ id: userId, display_name: displayName, honour: 0 }, { onConflict: 'id', ignoreDuplicates: true })
}

/** Tải toàn bộ save + ảnh đội thủ lên đám mây (ghi đè dữ liệu cũ của chính mình). */
export async function uploadSave(userId: string, displayName: string, state: GameState): Promise<string | null> {
  if (!supabase) return 'Chưa cấu hình máy chủ Supabase.'
  const snap = defenseSnapshot(state)
  const payload = {
    display_name: displayName,
    honour: state.honour,
    ...snap,
    save_data: state,
    updated_at: new Date().toISOString(),
  }
  const { error } = await supabase.from('profiles').update(payload).eq('id', userId)
  if (!error) return null
  // Chưa chạy schema-equipment.sql / schema-rarity.sql (thiếu cột
  // equipment / rarity_up): tải lại không kèm cột thiếu để đồng bộ save
  // không bị chặn; dữ liệu vẫn nằm trong save_data nên không mất.
  if (/equipment|rarity_up/.test(error.message)) {
    const rest: Record<string, unknown> = { ...payload }
    if (/equipment/.test(error.message)) delete rest.equipment
    if (/rarity_up/.test(error.message)) delete rest.rarity_up
    const retry = await supabase.from('profiles').update(rest).eq('id', userId)
    if (!retry.error) return null
    if (/equipment|rarity_up/.test(retry.error.message)) {
      delete rest.equipment
      delete rest.rarity_up
      const retry2 = await supabase.from('profiles').update(rest).eq('id', userId)
      return retry2.error ? retry2.error.message : null
    }
    return retry.error.message
  }
  return error.message
}

/** Tải save từ đám mây về. Trả về null khi chưa từng lưu. */
export async function downloadSave(userId: string): Promise<{ save: GameState; displayName: string } | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('profiles')
    .select('display_name, save_data')
    .eq('id', userId)
    .maybeSingle()
  if (error || !data?.save_data) return null
  return { save: data.save_data as GameState, displayName: data.display_name || '' }
}

export async function fetchMyDisplayName(userId: string): Promise<string> {
  if (!supabase) return ''
  const { data } = await supabase.from('profiles').select('display_name').eq('id', userId).maybeSingle()
  return data?.display_name || ''
}

/** Danh sách đối thủ: người chơi khác, ưu tiên gần danh vọng của mình. */
export async function fetchOpponents(myId: string, myHonour: number): Promise<OpponentProfile[]> {
  if (!supabase) return []
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let res: { data: any[] | null; error: { message: string } | null } = await supabase
    .from('profiles')
    .select('id, display_name, honour, arena_wins, arena_losses, defense_team, enhance, evolved, leader, custom_stamps, equipment, rarity_up')
    .neq('id', myId)
    .order('honour', { ascending: false })
    .limit(50)
  if (res.error && /equipment|rarity_up/.test(res.error.message)) {
    // Chưa chạy schema-equipment.sql / schema-rarity.sql: lấy danh sách
    // không kèm cột thiếu (đội thủ hiện bậc gốc/trang bị trống, không vỡ).
    res = await supabase
      .from('profiles')
      .select('id, display_name, honour, arena_wins, arena_losses, defense_team, enhance, evolved, leader, custom_stamps')
      .neq('id', myId)
      .order('honour', { ascending: false })
      .limit(50)
  }
  const { data, error } = res
  if (error || !data) return []
  return (data as ProfileRow[])
    .map(toOpponent)
    // Chỉ thách đấu được người đã xếp đủ 5 tem đội thủ.
    .filter((o) => o.defenseTeam.filter(Boolean).length >= 5)
    .sort((a, b) => Math.abs(a.honour - myHonour) - Math.abs(b.honour - myHonour))
    .slice(0, 12)
}

export async function fetchLeaderboard(): Promise<LeaderboardRow[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name, honour, arena_wins, arena_losses')
    .order('honour', { ascending: false })
    .limit(20)
  if (error || !data) return []
  return (data as ProfileRow[]).map((r) => ({
    id: r.id,
    displayName: r.display_name || 'Pháp sư',
    honour: r.honour ?? 0,
    arenaWins: r.arena_wins ?? 0,
    arenaLosses: r.arena_losses ?? 0,
  }))
}

export async function fetchRecentBattles(myId: string): Promise<BattleRow[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('arena_battles')
    .select('id, attacker_id, defender_id, attacker_name, defender_name, winner_id, created_at')
    .or(`attacker_id.eq.${myId},defender_id.eq.${myId}`)
    .order('created_at', { ascending: false })
    .limit(10)
  if (error || !data) return []
  return data.map((r) => ({
    id: r.id,
    attackerId: r.attacker_id,
    defenderId: r.defender_id,
    attackerName: r.attacker_name || 'Pháp sư',
    defenderName: r.defender_name || 'Pháp sư',
    winnerId: r.winner_id,
    createdAt: r.created_at,
  }))
}

/**
 * Ghi kết quả trận PvP online. Máy chủ (hàm RPC) tự cộng danh vọng cho cả hai
 * bên và chống đánh chính mình / gửi quá nhanh; client chỉ gửi ai thắng.
 * Trả về danh vọng mới của người tấn công, hoặc lỗi.
 */
export async function recordOnlineBattle(defenderId: string, attackerWon: boolean): Promise<{ honour?: number; error?: string }> {
  if (!supabase) return { error: 'Chưa cấu hình máy chủ Supabase.' }
  const { data, error } = await supabase.rpc('record_arena_result', {
    p_defender_id: defenderId,
    p_attacker_won: attackerWon,
  })
  if (error) return { error: error.message }
  return { honour: data as number }
}
