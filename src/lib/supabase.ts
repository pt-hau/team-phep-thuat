import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Client Supabase cho chế độ online (tài khoản + lưu đám mây + PvP bất đồng bộ).
 * URL/key lấy từ biến môi trường lúc build (file .env.local, hoặc Secrets của
 * GitHub Actions khi deploy Pages). Chưa cấu hình thì client = null và game
 * chạy hoàn toàn offline như cũ, không lỗi.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const ONLINE_ENABLED = Boolean(url && anonKey)

export const supabase: SupabaseClient | null = ONLINE_ENABLED
  ? createClient(url as string, anonKey as string)
  : null
