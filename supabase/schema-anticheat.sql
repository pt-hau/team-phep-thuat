-- Chống gian lận: khóa hẳn cách ghi kết quả cũ.
-- CHẠY SAU KHI ĐÃ DEPLOY Edge Function verify-battle
-- (xem supabase/functions/verify-battle/README.md).
-- Trước đây client gọi trực tiếp 2 hàm RPC dưới đây và máy chủ tin luôn
-- "tôi thắng" — ai mở console cũng tự cộng được danh vọng. Sau lệnh này,
-- chỉ Edge Function (chạy bằng service role) mới ghi được kết quả;
-- client gửi log nước đi lên function để chạy lại trận đấu rồi mới cộng điểm.
-- Nếu chạy file này TRƯỚC khi deploy function, đấu trường online sẽ báo lỗi
-- cho tới khi function được deploy xong.

revoke execute on function public.record_arena_result(uuid, boolean) from authenticated;
revoke execute on function public.record_live_result(uuid, uuid) from authenticated;

-- Index cho giới hạn chống spam trong verify-battle.
create index if not exists arena_battles_attacker_created_idx
  on public.arena_battles (attacker_id, created_at desc);
create index if not exists live_matches_players_created_idx
  on public.live_matches (player1_id, created_at desc);
create index if not exists live_matches_p2_created_idx
  on public.live_matches (player2_id, created_at desc);
