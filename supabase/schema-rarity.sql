-- Tem Phép Thuật solo — v97: bậc độ hiếm đã tiến hóa của đội thủ online.
-- Chạy file này trong Supabase SQL Editor (chạy lại nhiều lần vẫn an toàn).
--
-- Thêm cột `rarity_up` vào bảng profiles: bậc độ hiếm hiện tại của từng tem
-- đã tiến hóa lên bậc (N→R→SR→SSR→UR), theo key tem, cùng dạng snapshot đội
-- thủ hiện có (defense_team / enhance / evolved / leader / custom_stamps /
-- equipment). Client ghi cột này mỗi lần đồng bộ save; người thách đấu đọc
-- để dựng đội thủ đúng bậc/chỉ số/chiêu 2.
--
-- Chưa chạy file này thì game vẫn chạy bình thường: client tự bỏ qua cột
-- rarity_up khi đồng bộ/đọc danh sách đối thủ, đội thủ coi như ở bậc gốc.
-- Chạy xong, bậc tiến hóa của đội thủ mới hiện với người thách đấu.

alter table public.profiles
  add column if not exists rarity_up jsonb;

comment on column public.profiles.rarity_up is
  'Bậc độ hiếm đã tiến hóa theo key tem (v97): { "<stampKey>": "green"|"blue"|"purple"|"orange" }';
