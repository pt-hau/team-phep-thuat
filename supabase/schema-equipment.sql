-- Tem Phép Thuật solo — v41: trang bị cho đội thủ online.
-- Chạy file này trong Supabase SQL Editor (chạy lại nhiều lần vẫn an toàn).
--
-- Thêm cột `equipment` vào bảng profiles: ảnh chụp trang bị đang gắn của
-- đội thủ (theo key tem), cùng dạng snapshot đội thủ hiện có
-- (defense_team / enhance / evolved / leader / custom_stamps).
-- Client ghi cột này mỗi lần đồng bộ save; người thách đấu đọc để dựng
-- đội thủ đúng chỉ số; Edge Function verify-battle đọc cùng cột này để
-- chạy lại trận — 2 bên luôn nhìn cùng một dữ liệu.
--
-- Chưa chạy file này thì game vẫn chạy bình thường: client tự bỏ qua cột
-- equipment khi đồng bộ/đọc danh sách đối thủ, đội thủ coi như chưa gắn
-- trang bị. Chạy xong, trang bị đội thủ mới hiện với người thách đấu.

alter table public.profiles
  add column if not exists equipment jsonb;

comment on column public.profiles.equipment is
  'Trang bị đang gắn của đội thủ theo key tem (v41): { "<stampKey>": { "weapon": {...}, "armor": {...} } }';
