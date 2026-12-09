# Edge Function verify-battle — chống gian lận + chống spam

## Vấn đề nó giải quyết

Trước đây client chỉ gửi "tôi thắng" lên RPC `record_arena_result` /
`record_live_result`, máy chủ tin luôn. Ai mở console trình duyệt cũng có thể
tự cộng danh vọng cho mình. Từ nay:

1. Client ghi lại **log nước đi** của trận (đánh thường/kỹ năng/đổi tem, theo
   đúng thứ tự lượt) và gửi lên function này cùng kết quả khai báo.
2. Function **chạy lại trận đấu từ đầu** bằng đúng engine của game
   (`engine.ts` copy trong thư mục này) và chỉ cộng điểm khi chạy lại ra đúng
   người thắng như đã khai.
3. Function đối chiếu **đội hình với save đám mây** của người chơi (team,
   cường hóa, tiến hóa, thủ lĩnh, tem tự tạo) — không bịa được đội mạnh.
4. Nước của đội thủ (async) do máy chủ tự tính bằng `aiChoose`, không tin log.
5. **Chống spam:** async tối đa 30 trận/giờ/người, live tối đa 5 trận/10
   phút/người, đánh cùng một đối thủ phải cách nhau 30 giây.

## Giới hạn còn lại (nói thật)

- **Thắng do đối thủ bỏ cuộc (live):** máy chủ không lưu trạng thái kết nối
  nên không kiểm chứng được đối thủ có thật sự mất kết nối hay không. Function
  chỉ chấp nhận khi log là tiền tố hợp lệ của một trận thật và trận đã diễn ra
  ít nhất 60 giây. Kẻ gian vẫn có thể bịa "đối thủ bỏ cuộc" trong một trận đã
  đánh thật 60 giây — cần lưu heartbeat/presence phía máy chủ mới chặn hẳn.
- **Đội hình lúc ghép trận (live):** snapshot đội hình được gửi lên lúc xếp
  hàng chờ; máy chủ chỉ đối chiếu với save lúc ghi kết quả. Trong lúc đánh,
  đối thủ vẫn có thể phải đấu với một đội "bịa" (không được cộng điểm khi
  thắng). Muốn chặn từ lúc ghép trận cần kiểm tra snapshot trong
  `find_live_match` — để cho đợt sau.
- **Chơi 2 máy cùng lúc:** nếu đổi đội trên máy A rồi đánh ngay trên máy B
  khi save chưa kịp đồng bộ, kết quả có thể bị từ chối "đội chưa đồng bộ".
  Chờ vài giây cho tự động đồng bộ rồi đánh lại là được.

## Deploy (làm 1 lần, sau khi đã có project Supabase)

```bash
# Cài Supabase CLI (1 lần)
npm install -g supabase

# Đăng nhập + nối project (lấy project-ref trong URL dashboard: https://supabase.com/dashboard/project/<project-ref>)
supabase login
supabase link --project-ref <project-ref>

# Deploy function (chạy từ thư mục gốc của game)
supabase functions deploy verify-battle
```

Kiểm tra nhanh: Dashboard → Edge Functions → verify-battle → thấy function là
được. Chưa deploy thì game vẫn chơi online theo cách cũ (client tự ghi RPC)
và hiện cảnh báo "chưa chống gian lận" — không chặn chơi.

## Khóa hẳn cách ghi cũ (sau khi deploy xong)

Chạy file `supabase/schema-anticheat.sql` trong SQL Editor. Nó thu hồi quyền
gọi trực tiếp 2 RPC ghi kết quả — từ đó chỉ Edge Function (service role) mới
ghi được danh vọng. **Chạy sau khi deploy function**, nếu chạy trước thì đấu
trường online sẽ báo lỗi cho tới khi function được deploy.

## Đồng bộ engine

Function dùng bản copy của `src/game/engine.ts`, `src/game/types.ts`,
`src/data/stamps.ts`. Mỗi khi sửa 3 file đó, chạy lại rồi deploy lại:

```bash
./scripts/sync-verify-engine.sh
supabase functions deploy verify-battle
```
