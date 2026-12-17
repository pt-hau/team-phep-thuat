// Edge Function verify-battle — chạy trên Supabase (Deno), không chạy trong trình duyệt.
// Nhiệm vụ: xác minh kết quả trận online bằng cách chạy lại trận đấu (verify.ts)
// rồi mới ghi danh vọng bằng service role. Client KHÔNG được tự ghi kết quả nữa.
//
// Biến môi trường (Supabase tự cấp cho function, không cần đặt tay):
//   SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
// @ts-ignore - esm.sh chỉ dùng khi deploy lên Supabase, tsc local không resolve được.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { verifyBattle } from './verify.ts'
import type { DefenderProfile, LiveMatchRowInput, VerifyDeps, VerifyInput } from './verify.ts'
import type { GameState } from './types.ts'

declare const Deno: any

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

Deno.serve(async (req: Request) => {
  try {
    if (req.method !== 'POST') return json({ ok: false, error: 'Chỉ nhận POST.' }, 405)
    const supabaseUrl = Deno.env.get('SUPABASE_URL') as string
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') as string
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') as string
    if (!supabaseUrl || !anonKey || !serviceKey) {
      return json({ ok: false, error: 'Thiếu biến môi trường Supabase.' }, 500)
    }
    // Xác thực người gọi bằng JWT họ gửi kèm (client supabase-js tự gắn).
    const authHeader = req.headers.get('Authorization') ?? ''
    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    })
    const { data: { user }, error: authError } = await authClient.auth.getUser()
    if (authError || !user) return json({ ok: false, error: 'Chưa đăng nhập.' }, 401)

    const input = (await req.json()) as VerifyInput
    // Client service role: bỏ qua RLS, chỉ function này dùng để ghi kết quả.
    const admin = createClient(supabaseUrl, serviceKey)

    const getSave = async (userId: string): Promise<GameState | null> => {
      const { data, error } = await admin.from('profiles').select('save_data').eq('id', userId).maybeSingle()
      if (error || !data?.save_data) return null
      return data.save_data as GameState
    }
    const getDefender = async (defenderId: string): Promise<DefenderProfile | null> => {
      let res = await admin
        .from('profiles')
        .select('id, display_name, honour, arena_wins, arena_losses, defense_team, enhance, evolved, leader, custom_stamps, equipment, rarity_up')
        .eq('id', defenderId)
        .maybeSingle()
      if (res.error && /equipment|rarity_up/.test(res.error.message)) {
        // Chưa chạy schema-equipment.sql: đội thủ chưa có trang bị (client
        // cũng không thấy cột này nên 2 bên vẫn khớp nhau).
        res = await admin
          .from('profiles')
          .select('id, display_name, honour, arena_wins, arena_losses, defense_team, enhance, evolved, leader, custom_stamps')
          .eq('id', defenderId)
          .maybeSingle()
      }
      const { data, error } = res
      if (error || !data) return null
      return {
        id: data.id,
        displayName: data.display_name || 'Pháp sư',
        honour: data.honour ?? 0,
        arenaWins: data.arena_wins ?? 0,
        arenaLosses: data.arena_losses ?? 0,
        defenseTeam: data.defense_team ?? [],
        enhance: data.enhance ?? {},
        evolved: data.evolved ?? {},
        leader: data.leader ?? null,
        customStamps: data.custom_stamps ?? [],
        equipment: data.equipment ?? undefined,
        rarityUp: data.rarity_up ?? undefined,
      }
    }
    const getMatch = async (matchId: string): Promise<LiveMatchRowInput | null> => {
      const { data, error } = await admin.from('live_matches').select('*').eq('id', matchId).maybeSingle()
      if (error || !data) return null
      return {
        id: data.id,
        player1Id: data.player1_id,
        player2Id: data.player2_id,
        player1Snapshot: data.player1_snapshot,
        player2Snapshot: data.player2_snapshot,
        status: data.status,
        createdAt: data.created_at,
      }
    }
    const getCallerHonour = async (): Promise<number> => {
      const { data } = await admin.from('profiles').select('honour').eq('id', user.id).maybeSingle()
      return data?.honour ?? 0
    }

    const deps: VerifyDeps = {
      callerId: user.id,
      getSave,
      getDefender,
      getMatch,
      getCallerHonour,
      countAsyncBattlesLastHour: async (attackerId) => {
        const since = new Date(Date.now() - 60 * 60 * 1000).toISOString()
        const { count } = await admin
          .from('arena_battles')
          .select('id', { count: 'exact', head: true })
          .eq('attacker_id', attackerId)
          .eq('kind', 'async')
          .gte('created_at', since)
        return count ?? 0
      },
      countLiveMatchesLast10Min: async (userId) => {
        const since = new Date(Date.now() - 10 * 60 * 1000).toISOString()
        const { count } = await admin
          .from('live_matches')
          .select('id', { count: 'exact', head: true })
          .or(`player1_id.eq.${userId},player2_id.eq.${userId}`)
          .gte('created_at', since)
        return count ?? 0
      },
      recentAsyncVs: async (defenderId, attackerId, seconds) => {
        const since = new Date(Date.now() - seconds * 1000).toISOString()
        const { count } = await admin
          .from('arena_battles')
          .select('id', { count: 'exact', head: true })
          .eq('attacker_id', attackerId)
          .eq('defender_id', defenderId)
          .gte('created_at', since)
        return (count ?? 0) > 0
      },
      // Ghi kết quả async — cùng luật với RPC record_arena_result cũ:
      // thắng +10 danh vọng, thua đối thủ +10 còn mình +2 an ủi.
      writeAsyncResult: async (defenderId, attackerWon) => {
        const attacker = await getDefender(user.id)
        const defender = await getDefender(defenderId)
        if (!attacker || !defender) throw new Error('Không tìm thấy người chơi.')
        const attackerHonour = attacker.honour + (attackerWon ? 10 : 2)
        const defenderHonour = defender.honour + (attackerWon ? 0 : 10)
        await admin.from('profiles').update({
          honour: attackerHonour,
          arena_wins: attacker.arenaWins + (attackerWon ? 1 : 0),
          arena_losses: attacker.arenaLosses + (attackerWon ? 0 : 1),
        }).eq('id', user.id)
        await admin.from('profiles').update({
          honour: defenderHonour,
          arena_wins: defender.arenaWins + (attackerWon ? 0 : 1),
          arena_losses: defender.arenaLosses + (attackerWon ? 1 : 0),
        }).eq('id', defenderId)
        await admin.from('arena_battles').insert({
          attacker_id: user.id,
          defender_id: defenderId,
          winner_id: attackerWon ? user.id : defenderId,
          attacker_name: attacker.displayName,
          defender_name: defender.displayName,
          kind: 'async',
        })
        return attackerHonour
      },
      // Ghi kết quả live — cùng luật với RPC record_live_result cũ, chỉ lần đầu có hiệu lực.
      writeLiveResult: async (matchId, winnerId) => {
        const match = await getMatch(matchId)
        if (!match) throw new Error('Không tìm thấy trận đấu.')
        if (match.status === 'finished') return getCallerHonour()
        const loserId = winnerId === match.player1Id ? match.player2Id : match.player1Id
        const winner = await getDefender(winnerId)
        const loser = await getDefender(loserId)
        if (!winner || !loser) throw new Error('Không tìm thấy người chơi.')
        await admin.from('live_matches').update({ status: 'finished', winner_id: winnerId, finished_at: new Date().toISOString() }).eq('id', matchId)
        await admin.from('profiles').update({
          honour: winner.honour + 10,
          arena_wins: winner.arenaWins + 1,
        }).eq('id', winnerId)
        await admin.from('profiles').update({
          honour: loser.honour + 2,
          arena_losses: loser.arenaLosses + 1,
        }).eq('id', loserId)
        await admin.from('arena_battles').insert({
          attacker_id: match.player1Id,
          defender_id: match.player2Id,
          winner_id: winnerId,
          attacker_name: winnerId === match.player1Id ? winner.displayName : loser.displayName,
          defender_name: winnerId === match.player1Id ? loser.displayName : winner.displayName,
          kind: 'live',
        })
        const mine = winnerId === user.id ? winner.honour + 10 : loser.honour + 2
        return mine
      },
    }

    const result = await verifyBattle(input, deps)
    return json(result, result.ok ? 200 : 400)
  } catch (e) {
    return json({ ok: false, error: String(e) }, 500)
  }
})
