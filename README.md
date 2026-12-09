# Tem Phép Thuật — Bản đội 5 tem (v13: đấu trực tiếp 1v1 qua Supabase Realtime)

Bản làm lại lấy cảm hứng từ lối chơi của game gốc, KHÔNG dùng art, tên tem
hay tài nguyên của game gốc. 20 tem trong bản này là tem MẪU tự tạo.
Bản MVP cũ (đội 3 tem) giữ nguyên tại `~/workspace/tem-phep-thuat`.

## Chạy

```bash
npm run dev
npm run build   # build tĩnh, base './'
```

Save: localStorage key `temPhepThuatSolo_save_v1` (riêng, không dùng chung save của bản MVP).
Save bản solo 1 tem cũ (v2) được tự chuyển sang đội 5 tem (v3) khi mở game,
giữ nguyên xu/ngọc/bộ tem, tem cũ thành tem đầu đội. Save v3 lên v4 khi mở
bản đợt 1, giữ nguyên mọi thứ, thêm mặc định: đá nguyên liệu, cường hóa 0,
chưa tiến hóa, chưa có thủ lĩnh. Save v4 lên v5 khi mở bản v9, giữ nguyên
mọi thứ, thêm 2 tem Nguyên liệu mỗi hệ + 1 Hỗn Mang và ngày sự kiện trống.
Save v5 lên v6 khi mở bản v10, giữ nguyên mọi thứ, thêm quân trại (chưa xây),
danh vọng 0, đội thủ trống, rương chưa nhận, pity 0, chưa có tem tự tạo, tiếng bật.

## Đợt 1 (v8) — đã có

- **6 lớp tem:** Người / Tanker / Quỷ / Thần / Hồi sức / Nguyên liệu, mỗi lớp
  có nội tại chỉ số riêng (Tanker +20% HP, Quỷ +20% Công −10% HP, Thần
  +15% Thủ, Người cân bằng, Hồi sức hồi máu +25%).
- **Cường hóa:** tab ⚒️ Cường hóa, mỗi cấp +7% HP/Công/Thủ (tối đa +10),
  tốn xu + 1 đá cùng hệ (cấp 6+ thêm 1 đá hỗn mang). Tách tem thừa thành đá.
- **Tiến hóa:** cần bậc 3 + cường hóa +5, tốn xu + ngọc + đá hỗn mang:
  +30% chỉ số, kỹ năng mạnh hơn, dấu ✦.
- **Thủ lĩnh:** đặt 1 tem làm thủ lĩnh ở tab Bộ tem, cả đội cùng hệ được
  +10% Công/HP trong trận, thủ lĩnh +15% Công.
- **Đổi tem giữa trận:** bấm tem dự bị ở dãy trên trận, tốn 1 lượt.
- **Bản đồ 8 màn:** thêm Rừng Huyền Bí (màn 6), Chinh Phạt Huyền Thoại
  (màn 7), Tử Thần Trận boss x1.5 chỉ số (màn 8); thắng màn cho đá nguyên liệu.
- **Hiệu ứng bằng framer-motion + canvas hạt:** nhân vật bay lơ lửng, lao lên
  khi đánh, rung khi trúng đòn, số sát thương bay lên, thanh HP chạy lò xo,
  sân rung khi tung chiêu, hạt bay theo hệ vẽ bằng Canvas, banner tên chiêu
  nền tối viền theo hệ. Ảnh vẫn dùng ảnh mẫu có sẵn trong `public/placeholders/`
  và `src/assets/bg-island.webp`, thay sau bằng art của bạn.

## Bổ sung v9 — tem Nguyên liệu, tiến hóa đổi hình/kỹ năng, sự kiện

- **Tem Nguyên liệu riêng:** 4 tem Ngọc Nước / Ngọc Lửa / Ngọc Sét / Ngọc Hỗn
  Mang, chỉ để hiến, không ra trận, không ghép, không làm thủ lĩnh. Kiếm từ
  mở gói tem (12% mỗi lượt), thắng sự kiện, hoặc lúc mới chơi (2 mỗi hệ + 1
  Hỗn Mang). Hiến 1 tem cùng hệ (hoặc Hỗn Mang) ở tab Cường hóa để +1 cấp,
  tốn 20 xu, không cần đá.
- **Tiến hóa đổi kỹ năng + đổi hình:** mỗi tem có kỹ năng tiến hóa riêng
  (tên/mô tả/hiệu ứng/hệ số mới, ví dụ Hỏa Tiểu Quỷ → Ngục Lửa, đốt 3 lượt)
  và emoji tiến hóa riêng (ví dụ 👺); tem không có ảnh thì chân dung đổi
  thành emoji tiến hóa, tem có ảnh mẫu thì ảnh đổi màu vàng + huy hiệu emoji.
  Tiến hóa nay cần hiến thêm 2 tem Nguyên liệu cùng hệ + 1 tem Hỗn Mang.
- **Sự kiện Chinh Phạt Siêu Siêu Hiếm:** nút 🎁 dưới bản đồ, đánh 1 lần/ngày
  với 5 boss bậc 3, thắng nhận 800 xu + 10 ngọc + 1 tem Đế Vương Sấm Sét
  (UR) + 4 tem Nguyên liệu. Đã nhận hôm nay thì nút khóa đến ngày mai.

## Có gì trong bản solo

- **Bộ tem chia theo cấp bậc:** danh sách chia thành 5 nhóm, VIP nhất lên đầu:
  Cam (UR) · Tím (SSR) · Xanh dương (SR) · Xanh lá (R) · Trắng (N).
  Thẻ tem kiểu tem thư: viền răng cưa, huy hiệu rank góc phải, 3 dòng chỉ số
  Công / Thủ / HP như ảnh mẫu. Tem chưa sở hữu hiện mờ.
- **Bản đồ chiến đấu:** đảo xanh, đường mòn chấm nối 5 nút màn, vùng rừng
  bên trái và núi lửa bên phải như ảnh map mẫu. Bấm nút màn để vào trận,
  thắng màn sau mới mở màn tiếp theo.
- **Đấu 5 đấu 5 tuần tự:** mỗi bên 5 tem, lần lượt 1 tem ra đánh trên sân cỏ
  (bạn nằm dưới bên trái, địch nằm trên bên phải, so le như ảnh mẫu, bảng HP
  xiên kiểu Sirus/Korogu). Hết máu thì tem tiếp theo trong đội ra trận, chỉ
  tem đang đánh mới bị chọn làm mục tiêu. Trên trận có 2 dãy thông tin
  5 thành viên mỗi đội, dưới cùng là thanh kỹ năng. Đánh theo lượt theo
  tốc độ, đủ 3 năng lượng thì tung kỹ năng (sát thương, hồi máu, khiên,
  choáng, đốt, hút máu). Khi tung skill có animation riêng bằng CSS
  (không thêm thư viện): banner tên chiêu, chớp sáng theo hệ, hạt bay,
  vòng sáng ở mục tiêu, rung cả sân, nhân vật tung chiêu phát sáng;
  đánh thường vẫn có rung và số sát thương bay lên, kèm nhật ký.
- **Ảnh mẫu:** 6 tem có ảnh mẫu trong `public/placeholders/` (ảnh do
  người chơi gửi, chỉ để xem bố cục — thay bằng art của bạn trước khi
  chia sẻ game, xem `public/placeholders/README.md`). 6 tem còn lại
  dùng emoji + gradient.
- **Ghép tem:** 3 tem giống nhau cùng bậc 1 → 1 tem bậc 2; 3 tem bậc 2 → 1 tem bậc 3.
  Chỉ số x1.5 ở bậc 2, x2.2 ở bậc 3. Cấp bậc (viền) không đổi khi ghép.
- **Mở tem:** 100 xu được 3 tem bậc 1, tỉ lệ trắng 50% / xanh lá 30% /
  xanh dương 12% / tím 6% / cam 2%.

## Thay tem mẫu bằng tem của bạn sau này

Sửa duy nhất file `src/data/stamps.ts`, mỗi tem một dòng theo mẫu sẵn có:

- Đổi `name`, `element` (water/fire/lightning), `role`, `rarity`
  (white/green/blue/purple/orange), chỉ số `hp/atk/def/spd`.
- Đổi kỹ năng: `skillName`, `skillDesc`, `skillEffect`
  (damage/heal/shield/stun/burn/drain), `skillMult`.
- Đổi art: thay `emoji` + `gradient` bằng đường dẫn ảnh của bạn, ví dụ thêm
  trường ảnh vào tem rồi dùng trong `StampCard.tsx`. Không cần sửa engine.
- Đổi vị trí nút màn trên bản đồ: sửa `map: { x, y }` trong `STAGES`.

## v11 — thêm tem + màn mới, chuẩn bị đưa lên mạng

- **8 tem mới** (tổng 20 tem): Nham Thạch Binh, Sứa Điện (trắng); Kiếm Sĩ
  Băng, Hỏa Hồ Ly (xanh lá); Thủy Long, Lôi Báo (xanh dương); Băng Ma
  (tím); Thủy Thần (cam). Mỗi tem có kỹ năng tiến hóa + emoji tiến hóa riêng,
  vào gói mở tem theo đúng tỉ lệ cấp bậc cũ.
- **5 màn mới (10–14), Chương 2:** Cánh Đồng Gió, Hồ Pha Lê, Đỉnh Lôi Vân,
  Thành Băng Vĩnh Cửu, Vương Quốc Thủy Thần (boss). Giới hạn mở màn tính
  theo `MAX_STAGE_ID` (14, không tính sự kiện) thay vì ghi cứng 8. Save cũ
  giữ nguyên, không đổi phiên bản save (vẫn v6).
- **Sẵn sàng lên GitHub Pages:** `base: './'` trong `vite.config.ts` nên
  game chạy được cả ở gốc tên miền lẫn thư mục con; file
  `.github/workflows/deploy.yml` build + deploy tự động mỗi lần push lên
  nhánh `main`. Xem mục "Đưa lên mạng" dưới đây.

## Đưa lên mạng (GitHub Pages) — bạn tự đẩy từ máy của bạn

```bash
cd tem-phep-thuat-solo
git init
git add .
git commit -m "tem phep thuat solo v11"
git branch -M main
git remote add origin https://github.com/<ten-github-cua-ban>/tem-phep-thuat-solo.git
git push -u origin main
```

Sau đó vào repo trên GitHub: **Settings → Pages → Source: GitHub Actions**,
đợi tab Actions chạy xong rồi mở
`https://<ten-github-cua-ban>.github.io/tem-phep-thuat-solo/` trên điện thoại.
Mỗi lần sửa code, chỉ cần commit + push là web tự cập nhật. Lưu ý: tiến
trình game lưu trong localStorage của từng trình duyệt, nên save trên điện
thoại và save trên máy tính là riêng nhau, không đồng bộ.

## v12 — chơi online: tài khoản, lưu đám mây, PvP bất đồng bộ (cần Supabase)

- **Tài khoản:** đăng ký/đăng nhập bằng email + mật khẩu ở tab Đấu trường
  (nút 🌐 Đăng nhập trên đầu trang). Supabase Auth lo phần mật khẩu, game
  không tự lưu mật khẩu.
- **Lưu đám mây:** đăng nhập xong, tiến trình tự đồng bộ lên đám mây sau mỗi
  thay đổi. Đăng nhập lần đầu: đám mây đã có dữ liệu thì tải về (bản trên máy
  được sao lưu vào key `..._backup`), chưa có thì tải dữ liệu trên máy lên.
  Có nút “Lưu lên đám mây” / “Tải từ đám mây” để làm bằng tay.
- **PvP bất đồng bộ:** đánh đội thủ thật của người chơi khác (chỉ hiện người
  đã xếp đủ 5 tem đội thủ, ưu tiên gần danh vọng của bạn). Trận đấu vẫn chạy
  trong trình duyệt như đấu trường giả lập, nhưng kết quả ghi qua hàm máy chủ
  `record_arena_result`: thắng +10 danh vọng, thua thì đối thủ +10 và bạn +2
  an ủi; chống tự đánh và gửi quá nhanh. Có **bảng danh vọng top 20** và
  **lịch sử đấu online**. Danh vọng online và giả lập dùng chung một điểm,
  mốc 50/100 vẫn như cũ. Không cần cả hai cùng online.
- **Chế độ khách:** chưa cấu hình Supabase thì game chạy offline y như v11,
  đấu trường giả lập vẫn đủ. Trận online chưa kiểm chứng với máy chủ thật
  (chỉ kiểm chứng chế độ khách + lỗi cấu hình), vì chưa có project Supabase.

## Chơi online — tạo project Supabase (bạn làm 1 lần, miễn phí)

1. Vào https://supabase.com → **Start your project** → **New project**, đặt tên
   và mật khẩu database, đợi tạo xong.
2. Mở **SQL Editor** → **New query** → dán toàn bộ file `supabase/schema.sql`
   trong project này → **Run**. File này tạo bảng `profiles`, `arena_battles`,
   chính sách bảo mật (RLS) và hàm ghi kết quả PvP. Rồi chạy tiếp file
   `supabase/schema-live.sql` (cùng cách) để có bảng `live_queue` /
   `live_matches` và hàm ghép trận + ghi kết quả đấu trực tiếp. Rồi chạy tiếp
   file `supabase/schema-friends.sql` (cùng cách) để có bảng `friendships`
   và hàm kết bạn + tạo trận mời đấu trực tiếp.
3. Mở **Project Settings → API** → copy **Project URL** và **anon public key**.
4. Chạy local: copy `.env.example` thành `.env.local`, điền 2 giá trị trên,
   rồi `npm run dev`. Chơi trên GitHub Pages: vào repo → **Settings →
   Secrets and variables → Actions** → thêm 2 secret `VITE_SUPABASE_URL` và
   `VITE_SUPABASE_ANON_KEY`, rồi push code (workflow đã truyền 2 secret này
   vào lúc build; không có secret thì bản web chạy offline).
5. (Tùy chọn, cho đỡ vướng) Trong Supabase **Authentication → Sign In /
   Providers → Email**: tắt **Confirm email** để đăng ký xong chơi ngay,
   khỏi cần mở email xác nhận. Để bật thì người chơi phải xác nhận email
   trước khi đăng nhập được.

Lưu ý trung thực: trận đấu chạy trong trình duyệt của người tấn công, máy chủ
chỉ ghi kết quả và cộng điểm — người cố tình sửa code vẫn có thể gửi kết quả
giả. Đủ cho nhóm bạn chơi với nhau; chống gian lận triệt để cần máy chủ tự
chạy lại trận đấu, để đợt sau.

## v21 — Bạn bè + mời đấu trực tiếp · 05/11/2026

- **Kết bạn:** trang Bạn bè mới (menu thứ 8 ở sảnh, nền đại sảnh học viện).
  Tìm người chơi theo tên hiển thị, gửi lời kết bạn; người nhận chấp nhận/
  từ chối; hủy lời đã gửi; xóa bạn. Máy chủ tự động chấp nhận nếu đối phương
  đã gửi lời cho mình trước; lời từng bị từ chối thì gửi lại từ đầu.
- **Online:** danh sách bạn hiện chấm xanh khi đang online (Supabase
  Realtime Presence, kênh `friends-online`).
- **Mời đấu trực tiếp:** bấm ⚡ Mời đấu trên 1 bạn đang online (cần đủ 5 tem
  đội Công) → máy chủ tạo trận `live_matches` riêng cho 2 người (chỉ khi đã
  là bạn) rồi gửi lời mời qua Realtime Broadcast tới kênh riêng của bạn đó.
  Bên nhận thấy popup lời mời trên mọi trang, chấp nhận → cả 2 vào trận 5v5
  trực tiếp (dùng lại đúng luật + đồng hồ 30 giây + xử lý mất kết nối của
  v13); từ chối → bên mời nhận tin. Lời mời quá 60 giây không trả lời thì tự
  hủy. Rời trận giữa chừng tính thua như đấu trực tiếp thường.
- File mới: `supabase/schema-friends.sql` (chạy SAU `schema.sql` và
  `schema-live.sql`; bảng `friendships` + RLS + 7 hàm: gửi/trả lời/xóa bạn,
  tạo/chấp nhận/hủy/đọc trận mời đấu), `src/lib/friends.ts` (tìm bạn, kết
  bạn, presence, kênh mời).
- Save vẫn v7, gameplay không đổi. Kiểm chứng: build đạt; Playwright khách
  8/8 (sảnh 8 nút menu, trang Bạn bè hiện lời nhắc đăng nhập, hồi quy modal
  tem + trận 1 màn hình); cả 3 file SQL parse đúng bằng pglast. **CHƯA kiểm
  chứng với máy chủ Supabase thật** (chưa có project): cần 2 tài khoản thật
  để thử kết bạn → mời → chấp nhận → đánh xong → kiểm tra danh vọng.

## v20 — Thẻ gọn + modal chi tiết, tiền tệ gọn, sảnh và trận đấu đẹp hơn · 05/11/2026

- **Thẻ tem gọn:** mặt thẻ chỉ còn tên + huy hiệu bậc + chân dung + 1 dòng
  chỉ số (Công/Thủ/HP); mô tả kỹ năng, lớp, tốc chuyển hết vào modal. Thẻ
  SSR/UR có hiệu ứng foil lấp lánh (`.card-foil`).
- **Modal chi tiết tem:** bấm vào thẻ bất kỳ (Bộ tem, Ghép đội, Nâng cấp,
  Đấu trường, Tạo tem) hoặc nút ⓘ của tem đang đánh trong trận → ô modal hiện
  chân dung lớn, chỉ số dạng thanh (Công/Thủ/HP/Tốc), mô tả lớp, kỹ năng
  (tên + hiệu ứng + hệ số), cường hóa/tiến hóa, số lượng đang có. Bấm nền
  hoặc ✕ để đóng.
- **Tiền tệ gọn:** header chỉ còn 1 ô duy nhất (icon xu + số · icon ngọc +
  số · 🛡️ danh vọng), bỏ chữ "xu/ngọc/danh vọng" và dòng phụ "Màn đã qua".
- **Hồ sơ pháp sư dạng modal:** nút 📜 Hồ sơ ở sảnh mở ô modal với tên, xu,
  ngọc, danh vọng + tiến trình mốc 50/100, thắng/thua, màn đã qua, bộ tem,
  đội hình.
- **Sảnh đẹp hơn:** ô chào mừng nằm ngang (avatar phù thủy trong vòng vàng +
  nút Hồ sơ), mỗi ô menu có chip icon gradient màu riêng, hover nhấc lên.
- **Trận đấu gọn hơn:** roster chỉ còn chân dung + thanh HP mini (bỏ tên,
  huy hiệu "ĐANG ĐÁNH", chữ "ĐỔI ⇅" — gợi ý đổi tem chuyển lên dòng tiêu đề
  đội), bảng HP thêm bóng đổ, bóng dưới chân nhân vật đậm hơn, bỏ dòng tiêu
  đề "Thanh kỹ năng", gợi ý đổi tem ở thanh kỹ năng rút còn mô tả kỹ năng.
- Save vẫn v7, gameplay không đổi. Kiểm chứng 22/22 (Playwright): modal mở/
  đóng ở Bộ tem và trong trận, cường hóa vẫn chạy, trận vẫn gọn 1 màn hình
  (748 = 748), không lỗi console.

## v19 — Mỗi trang một cảnh thế giới phép thuật (hướng C) · 05/11/2026

- **8 ảnh nền cảnh vẽ mới** (`src/assets/scenes/`, ~4 MB tổng cộng, webp):
  cổng học viện (màn đăng nhập), đại sảnh học viện (sảnh chờ), thư viện lưu
  trữ (Bộ tem), sân triệu hồi 5 bệ đá (Ghép đội), lò rèn phù phép (Nâng cấp),
  khu trại trong rừng (Quân trại), đấu trường trên mây lúc nhật thực
  (Đấu trường), phòng giả kim (Tạo tem). Cùng phong cách: đêm xanh tím đen,
  vàng kim, đảo bay — khớp theme phù thủy v16.
- **Áp vào game:** mỗi trang dùng đúng ảnh cảnh của nó (`.scene-bg` trong
  `src/index.css` + `PAGE_BG` trong `src/App.tsx`), phủ kín màn hình, có lớp
  tối mờ gradient để chữ đọc rõ. Bản đồ giữ cảnh đảo của riêng nó, trận đấu
  giữ sân đảo bay — 2 cảnh này không đổi.
- Save vẫn v7, gameplay không đổi. Kiểm chứng 13/13 (Playwright): đủ 8 nền
  đúng trang, bản đồ/trận không dùng scene-bg, trận vẫn gọn 1 màn hình
  (746 = 746), không lỗi console.

## v18 — Chống gian lận + chống spam · 05/11/2026

**Vấn đề cũ:** client chỉ gửi "tôi thắng" lên RPC, máy chủ tin luôn — ai mở
console cũng tự cộng được danh vọng.

- **Edge Function `verify-battle` (mới, `supabase/functions/verify-battle/`):**
  client ghi lại log nước đi của trận và gửi lên function; function chạy lại
  trận đấu từ đầu bằng đúng engine của game và chỉ cộng điểm khi chạy lại ra
  đúng người thắng như đã khai. Đội hình đối chiếu với save đám mây
  (team/cường hóa/tiến hóa/thủ lĩnh/tem tự tạo); nước của đội thủ (async) do
  máy chủ tự tính bằng `aiChoose`, không tin log. Ghi kết quả bằng service
  role; kết quả bị từ chối thì không cộng điểm, không đếm thắng/thua.
- **Chống spam:** async tối đa 30 trận/giờ, live tối đa 5 trận/10 phút,
  đánh cùng một đối thủ cách nhau 30 giây; kết quả live ghi trùng chỉ tính lần đầu.
- **Client:** log nước đi trong `doAction`/`swapActive` (async) và
  `myAct`/`mySwap`/`handleRemote` (live); uid cố định `a-0…`/`d-0…` cho trận
  online để log khớp với unit máy chủ dựng lại. Thắng do đối thủ mất kết nối
  gửi kèm `forfeit: 'opponent'`, rời trận giữa chừng gửi `forfeit: 'me'`.
- **`supabase/schema-anticheat.sql` (mới):** thu hồi quyền gọi trực tiếp 2 RPC
  ghi kết quả cũ + index cho giới hạn spam. **Chạy sau khi đã deploy function.**
- **Chưa deploy vẫn chơi được:** client tự nhận ra function chưa có (404) và
  ghi theo cách cũ, kèm cảnh báo "chưa chống gian lận". Sau khi chạy migration
  thì verify trở thành bắt buộc.
- **Deploy:** `supabase functions deploy verify-battle` (cần Supabase CLI),
  rồi chạy `schema-anticheat.sql` trong SQL Editor. Chi tiết trong
  `supabase/functions/verify-battle/README.md`. Mỗi khi sửa engine, chạy
  `./scripts/sync-verify-engine.sh` rồi deploy lại.
- **Giới hạn còn lại (nói thật):** thắng do bỏ cuộc chỉ kiểm tra được log là
  tiền tố hợp lệ + trận đã diễn ra 60 giây (không lưu trạng thái kết nối nên
  không chứng minh được đối thủ thật sự mất kết nối); đội hình lúc ghép trận
  live chỉ được đối chiếu lúc ghi kết quả, không chặn từ lúc ghép; và ai sửa
  thẳng file save rồi upload lên vẫn qua được đối chiếu (chống hẳn cần máy chủ
  giữ toàn bộ tiến trình — để đợt sau).
- Kiểm chứng: 13/13 test Node với mock DB (thắng thật chấp nhận; bịa thắng,
  kỹ năng sai năng lượng, đội không khớp save, spam 31 trận/giờ, bịa người
  thắng live, bỏ cuộc trận <60s đều bị từ chối; ghi trùng không cộng lần 2);
  SQL parse đúng 5 câu; hồi quy khách 22/22. **CHƯA kiểm chứng với máy chủ
  Supabase thật** (chưa có project, chưa deploy function) — cần deploy rồi
  test 2 tài khoản thật mới chắc chắn.

## v17 — Làm gọn giao diện · 05/11/2026

- **Header gọn:** chỉ còn logo, xu, ngọc, danh vọng, tắt tiếng, mở tem. Chip đá nguyên liệu bỏ (đã có ở trang Nâng cấp), chip Pity chuyển vào hộp mở gói, nút chơi lại chuyển xuống sảnh.
- **Sảnh chờ gọn:** bỏ dòng thống kê trùng và dãy chip xu/ngọc/màn trùng với header; nút chơi lại thành dòng chữ nhỏ dưới lưới menu.
- **Bộ tem:** bỏ dòng mô tả lớp dưới mỗi thẻ (thẻ đã ghi độ hiếm · lớp · sao · tốc).
- **Nâng cấp:** nút Tách tem thừa thành chữ nhỏ; nhãn nút ngắn lại (Cường hóa · 40 xu + 💧, Hiến 💧 → +1 cấp, Tiến hóa chỉ còn "Cần bậc 3 / Cần +5 / Thiếu tem NL" khi chưa đủ); câu giới thiệu rút còn 2 dòng.
- **Đấu trường:** lưới chọn đội thủ thu gọn sau nút "Chọn tem vào đội thủ"; bảng danh vọng hiện top 10, lịch sử 5 trận gần nhất; các đoạn giải thích rút còn 1 dòng.
- **Bản đồ / Quân trại / Tạo tem:** câu giới thiệu rút còn 1 dòng; thẻ màn chỉ còn "BOSS x1.5 · Thưởng: … xu + … ngọc + 💧🔥⚡🌀"; trận đấu bỏ chữ nhắc đổi tem ở giữa (đã có trong thanh kỹ năng).
- Chức năng không đổi, save vẫn v7. Kiểm chứng 22/22 (cổng đăng nhập, từng trang, đội thủ thu gọn, trận 1 màn hình, đăng xuất), không lỗi console.

## v16 — Tách trang + cổng đăng nhập + theme phù thủy · 05/11/2026

- **Cổng đăng nhập:** mở game chưa đăng nhập thì chỉ thấy màn đăng nhập (form đăng nhập/đăng ký của AuthPanel). Có nút "Chơi thử không cần tài khoản" để chơi khách; đã vào một lần thì lần sau mở game vào thẳng sảnh (nhớ bằng localStorage). Khi chưa cấu hình Supabase thì đăng nhập chưa dùng được, chỉ chơi khách. Đăng xuất ở sảnh quay về màn đăng nhập.
- **Giao diện chia từng trang riêng** (thay cho thanh tab dưới): **Sảnh chờ** (thông tin pháp sư + menu 7 trang), **Bộ tem** (chỉ danh sách tem), **Ghép đội** (5 ô đội hình + chọn tem từ kho + đặt thủ lĩnh), **Nâng cấp thẻ** (Ghép tem + Cường hóa & tiến hóa, chuyển bằng sub-tab), **Quân trại**, **Đấu trường**, **Tạo tem**, **Bản đồ**. Nút 🏠 trên header về sảnh bất cứ lúc nào.
- **Trận đấu gọn trong 1 màn hình, không cuộn:** sân co giãn theo chiều cao màn hình, nhật ký chỉ hiện 2 dòng mới nhất, thanh kỹ năng gọn lại, ẩn dòng thông báo khi đang đấu. Kiểm chứng ở 1280×800: main scrollHeight = clientHeight = 746.
- **Theme phù thủy:** nền xanh tím đen sâu (`#050310`, quầng tím/xanh, ánh vàng dưới đáy), tiêu đề chữ serif, panel tím đen viền vàng (`gold-frame`), viền vàng cho sân đấu và thanh kỹ năng. Save vẫn v7, gameplay không đổi.
- Kiểm chứng 17/17: cổng đăng nhập -> chơi khách -> sảnh (7 menu) -> từng trang riêng -> trận 1 màn hình vẫn đánh được -> đăng xuất về màn đăng nhập -> mở lại vào thẳng sảnh, không lỗi console.

## v15 — 70 màn (Chương 4–8) · 05/11/2026

- **51 màn mới 20–70:** sinh tự động theo mẫu cố định trong `src/data/stamps.ts` (`buildLaterStages`, hạt giống = id màn nên đội địch không đổi mỗi lần mở game) — đội địch xáo từ 28 tem, bậc tăng dần theo màn (20–29 chủ yếu bậc 2, 30+ bậc 3), boss mỗi 10 màn (20/30/40/50/60/70) lấy 5 tem mạnh nhất bậc 3 + x1.5 chỉ số. Thưởng màn 1300–3550 xu, 8–13 ngọc. 19 màn đầu vẫn viết tay như cũ.
- **Bản đồ + danh sách lọc theo chương:** 8 chương (1: 1–8, 2: 10–14, 3: 15–19, 4: 20–29, 5: 30–39, 6: 40–49, 7: 50–59, 8: 60–70), sự kiện Chinh Phạt luôn hiện. Mở được chương mới thì tự chuyển sang chương đó.
- **Thành tích mới:** Chinh phục màn 70 (boss cuối) +1000 xu +10 ngọc.
- Kiểm chứng 16/16: header 19/70, lọc chương đúng (chương 8 có 11 màn + 1 sự kiện), thắng màn 20 mở màn 21, thắng boss màn 70 đạt 70/70 và nhận thưởng thành tích +1000 xu, không lỗi console.

## v14 — Màn + tem + nhiệm vụ mới (Chương 3) · 05/11/2026

- **8 tem mới (tổng 28):** Cua Đá 🦀 (Nước/Tanker/trắng), Ong Vàng 🐝 (Sét/Quỷ/trắng), Rắn Lục 🐍 (Nước/Quỷ/xanh lá), Gấu Băng 🐻‍❄️ (Nước/Tanker/xanh lá), Hạc Trắng 🦢 (Nước/Hồi sức/xanh dương), Bọ Cạp Lửa 🦂 (Lửa/Quỷ/xanh dương), Kỳ Lân Bóng Tối 🦄 (Sét/Thần/tím), Thần Hổ Lôi 🐯 (Sét/Thần/cam). Mỗi tem có kỹ năng tiến hóa + emoji riêng, vào gói theo tỉ lệ cũ.
- **5 màn mới 15–19 (Chương 3):** Thung Lũng Sương Mù, Sa Mạc Lửa, Vực Sâu Bóng Tối, Đỉnh Thiên Đường, Vương Quốc Bóng Tối (Boss, màn 19). `MAX_STAGE_ID` tự tính = 19. Thưởng màn 520–1000 xu, 4–8 ngọc.
- **Nhiệm vụ tuần (tab Quân trại):** 5 nhiệm vụ, reset vào thứ Hai hằng tuần — thắng 5 trận, thắng 3 trận đấu trường, mở 3 gói, cường hóa 3 lần, ghép 2 lần. Tiến trình tự đếm khi chơi, nhận thưởng 1 lần/tuần.
- **Thành tích (tab Quân trại):** 7 thành tích, mỗi cái nhận 1 lần — trận thắng đầu tiên, sở hữu 20 loại tem, qua màn 10, qua màn 19, 100 danh vọng, cường hóa +10, tiến hóa đầu tiên.
- **Save v7** (v6 tự chuyển, giữ nguyên tiến trình): thêm `weeklyId`/`weeklyProgress`/`weeklyClaimed`/`achievementClaimed`. Kiểm chứng 19/19: thắng màn 15 mở màn 16, nhiệm vụ mở gói 2/3 → 3/3 rồi nhận +150 xu, thành tích +100 xu, ghép tem hồi quy, không lỗi console.

## v13 — đấu trực tiếp 1v1 theo thời gian thực (cần Supabase + schema-live.sql)

- **Phòng chờ + ghép trận:** tab Đấu trường → “Tìm trận trực tiếp” (cần đăng
  nhập và đủ 5 tem đội Công). Ghép qua hàm máy chủ `find_live_match` — khóa
  hàng chờ nên không ghép trùng; hàng chờ quá 60 giây tự hết hạn.
- **Trận trực tiếp:** nước đi gửi qua Supabase Realtime Broadcast, trạng thái
  online theo dõi bằng Presence. Luật trận không có ngẫu nhiên nên 2 máy áp
  cùng nước đi theo cùng thứ tự sẽ ra cùng trạng thái (đã mô phỏng kiểm
  chứng: 27 lần so trạng thái 2 máy giống hệt nhau, gồm đổi tem, choáng,
  đốt, hồi máu, khiên, hút máu, kỹ năng tiến hóa, buff thủ lĩnh, tem tự tạo).
  Unit dùng uid xác định `p1-0…p2-4` thay cho uid ngẫu nhiên.
- **Đồng hồ lượt 30 giây:** hết giờ tự đánh thường. Đối thủ mất kết nối quá
  15 giây thì thắng bỏ cuộc; rời trận giữa chừng tính thua (ghi kết quả cho
  đối thủ). Kết quả ghi qua hàm `record_live_result`, chỉ lần đầu có hiệu
  lực: thắng +10 danh vọng, thua +2 an ủi; lịch sử đấu ghi loại `live`.
- **Chưa kiểm chứng với máy chủ Supabase thật** (chỉ kiểm chứng chế độ khách,
  cấu hình sai, và mô phỏng đồng bộ 2 máy offline), vì chưa có project
  Supabase. Cần chạy `supabase/schema-live.sql` rồi kiểm tra 2 tài khoản thật.

## Chưa có (để đợt sau)

Đấu đội 3v3, hệ thống bạn bè, xem lại trận đấu (spectator).

## Đợt 2 (v10) — quân trại, đấu trường, rương, pity, tạo tem, âm thanh

- **Quân trại:** 3 công trình tích tài nguyên theo thời gian thực (kể cả khi
  tắt game, tối đa 8 giờ): Tháp Năng Lượng đẻ xu, Mỏ Ngọc Tím đẻ ngọc,
  Trại Tem đẻ tem Nguyên liệu (tối đa 3). Xây/nâng cấp tối đa cấp 5 bằng
  xu + ngọc, thu hoạch giữ phần lẻ.
- **Đấu trường giả lập:** xếp Bộ tem Thủ (5 tem, dùng bản sao, không tốn
  tem kho); 3 đối thủ đổi mỗi ngày; thắng được danh vọng + xu, thua +2
  danh vọng. Mốc 50 danh vọng: +300 xu +5 ngọc; mốc 100: +800 xu +10 ngọc
  +2 đá hỗn mang và **mở Tử Thần Trận (màn 8)** — màn 8 khóa cho đến khi
  đủ 100 danh vọng (trừ người đã qua màn 8). Đội thủ đủ 5 tem: +10% HP
  khi đánh đấu trường.
- **Rương hằng ngày:** 1 rương/ngày ở tab Quân trại: 100–300 xu, 1–3 ngọc,
  1 tem Nguyên liệu, có thể thêm 1 tem thường.
- **Bảo hiểm mở gói (pity):** sau 9 gói không ra tem Tím/Cam, gói tiếp theo
  chắc chắn có 1 tem Tím/Cam; số đếm hiện ở đầu trang.
- **Tự tạo tem:** tab Tạo tem — đặt tên, hệ, lớp, độ hiếm, emoji, màu nền,
  kỹ năng; giá 300 xu, tối đa 20 tem. Tem tự tạo xếp đội, cường hóa và ra
  trận như tem thường, không ghép được (chỉ có 1 bản), xóa được khi không
  nằm trong đội.
- **Âm thanh:** tiếng bấm, đánh, tung chiêu, trúng đòn, nhận xu, thắng/thua
  tổng hợp bằng WebAudio, không cần file nhạc; nút 🔊/🔇 ở đầu trang, nhớ
  theo save.
