/**
 * Gọi Edge Function verify-battle để xác minh kết quả trận online.
 * Client gửi kèm log nước đi; máy chủ chạy lại trận đấu và chỉ cộng danh
 * vọng khi chạy lại ra đúng người thắng như đã khai.
 *
 * Khi function chưa được deploy (404), trả về notDeployed để client dùng
 * tạm cách ghi RPC cũ — kèm cảnh báo là cách đó chưa chống gian lận.
 * Sau khi chạy schema-anticheat.sql thì RPC cũ bị thu hồi và cách ghi cũ
 * không còn hoạt động nữa, verify trở thành bắt buộc.
 */
import { supabase } from './supabase'
import type { TeamSlot } from '../game/types'

/** Một nước đi trong log trận đấu — cùng dạng với VerifiedAction phía function. */
export type VerifiedAction =
  | { kind: 'act'; actorUid: string; targetUid: string | null; useSkill: boolean; skillIndex?: 1 | 2 }
  | { kind: 'swap'; targetUid: string }
  /** Kỹ năng thủ lĩnh (v41): dùng 1 lần/trận, không tốn lượt. `side` theo góc
   *  nhìn replay: async người tấn công = 'player'; live p1 = 'player', p2 = 'enemy'. */
  | { kind: 'leader'; side: 'player' | 'enemy' }

export interface VerifyInput {
  kind: 'async' | 'live'
  defenderId?: string
  matchId?: string
  winnerId: string
  attackTeam?: (TeamSlot | null)[]
  actions: VerifiedAction[]
  /** Hạt giống trận (v99, async): máy chủ chạy lại rút cùng dãy chí mạng/
   *  trượt. Live không cần gửi — máy chủ suy từ id trận như 2 client. */
  seed?: number
  forfeit?: 'opponent' | 'me'
}

export type VerifyOutcome =
  | { ok: true; honour: number }
  | { ok: false; error: string; notDeployed?: boolean }

export async function verifyBattle(input: VerifyInput): Promise<VerifyOutcome> {
  if (!supabase) return { ok: false, error: 'Chưa cấu hình máy chủ Supabase.' }
  try {
    const { data, error } = await supabase.functions.invoke('verify-battle', { body: input })
    if (error) {
      const status = (error as { status?: number }).status
      const msg = (error as Error).message ?? ''
      if (status === 404 || msg.includes('404') || msg.includes('not found')) {
        return { ok: false, error: 'Máy chủ xác minh chưa triển khai.', notDeployed: true }
      }
      return { ok: false, error: msg || 'Không gọi được máy chủ xác minh.' }
    }
    return data as VerifyOutcome
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Không gọi được máy chủ xác minh.' }
  }
}
