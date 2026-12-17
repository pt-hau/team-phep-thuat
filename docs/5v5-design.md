# Thiết kế chế độ 5v5 — Tem Phép Thuật solo

Tài liệu nền tảng (v100, 17/12/2026). Chế độ 5v5 là chế độ riêng, cả 5 tem
mỗi đội ra sân cùng lúc, không thay chế độ tuần tự hiện tại. Dữ liệu chỉ số
đã có sẵn trong code (`atkSpeed`, `skillMeta`, `skill2Meta` ở
`src/game/types.ts`, bảng gán 19 tem + mặc định tem tự tạo ở
`src/data/stamps.ts`); tài liệu này chốt luật để khi làm 5v5 chỉ việc áp.

**Đã triển khai v105 (17/12/2026):** engine tick riêng
`src/game/battle5v5.ts`, trang `src/components/battle5v5/Battle5v5Page.tsx`
(vào từ rail sảnh "Đấu 5v5"). Đội hình 3 hàng kiểu LoL Truyền Kỳ: Tanker
hàng đầu, Hồi sức/Người hàng giữa, Quỷ/Thần hàng sau; người chơi bấm đổi
hàng trước trận, địch xếp tự động theo lớp. Địch lấy đội của màn đã mở
khóa (chọn độ khó), thắng nhận 30% xu màn, thua 10 xu. Máu nhân 6 và
hồi/khiên nhân 3 trong 5v5 để trận kéo dài ~10–25s (mô phỏng đội khởi
đầu: màn 1–5 thắng, màn 6–7 ~30–48%, boss 8 là tường). Đánh thường nhắm
địch hàng trước nhất; chiêu theo metadata mục tiêu; rặn chiêu/ngắt chiêu/
miễn khống chế/2 trường hợp chiêu nhiều đợt áp đúng luật dưới đây.
Online 5v5 chưa làm (đánh máy theo màn trước).

## Vòng lặp trận

- Trận chạy theo thời gian thực (tick 0,1s), không theo vòng luân phiên.
  Mỗi tem tự hành động khi tới nhịp của mình; người chơi bấm tung chiêu
  khi đủ năng lượng, chọn mục tiêu cho chiêu 1 mục tiêu.
- Năng lượng giữ nguyên cơ chế hiện tại: đánh thường trúng +1, hạ địch
  bằng đòn thường +2, tung chiêu trừ đúng chi phí (SSR/UR chiêu 1 rẻ,
  chiêu 2 đầy). Chí mạng/trượt (v99) giữ nguyên tỉ lệ, rút tất định theo
  hạt giống trận + thứ tự hành động để live/replay khớp nhau.
- Thắng khi cả đội địch gục. Kỹ năng thủ lĩnh 1 lần/trận, không tốn nhịp.

## Tốc độ đánh thường quyết định lượt

- Mỗi tem có `atkSpeed` (đòn/giây, khoảng 0,70–1,30): Tanker chậm
  (0,70–0,75), Quỷ nhanh (1,05–1,30), Thần/Hồi sức/Người ở giữa.
- Nhịp đánh thường = 1 / atkSpeed giây một đòn. Tốc (`spd`) quyết định
  tem nào ra đòn đầu tiên lúc mở trận và thứ tự khi hai tem trùng nhịp;
  sau đó nhịp đòn do atkSpeed chi phối — tem đánh nhanh tích năng lượng
  nhanh hơn nhưng mỗi đòn vẫn theo Công của nó, nên Công thấp + đánh
  nhanh (Huy Lag) khác hẳn Công cao + đánh chậm (Trang Máu Chiến).
- Chế độ tuần tự hiện tại: atkSpeed chỉ là tiêu chí phụ khi Tốc bằng nhau
  (`compareInitiative` trong engine), không đổi cân bằng đã mô phỏng.

## Mục tiêu / phạm vi chiêu

Mỗi chiêu (chiêu 1 và chiêu 2 riêng) có `target`:

| Loại | Ý nghĩa | Ví dụ |
| --- | --- | --- |
| `single-enemy` | 1 địch, người chơi chọn | Chém Băng, Mỏ Sét |
| `multi-enemy` | Nhiều địch (2–3 mục tiêu gần nhất) | Gầm Sấm, Song Kiếm |
| `all-enemy` | Cả đội địch | Đại Hồng Thủy, Bão Tuyết |
| `area-enemy` | Địch trong vùng phạm vi quanh điểm chọn | Hơi Thở Rồng, Boss Nóng Tính |
| `self` | Bản thân | Vỏ Cứng |
| `weakest-ally` | Đồng đội % máu thấp nhất (kể cả bản thân) | Lông Vũ Hồi, Vòng Băng, Ẩn Thân Tắm Mát |
| `all-ally` | Cả đội mình | Lửa Tái Sinh |

- Hồi máu/khiên theo `weakest-ally`/`all-ally` giúp Hồi sức và Tanker có
  đất diễn thật ở 5v5 — ở chế độ tuần tự các chiêu này vẫn hồi/khiên cho
  tem đang đánh như cũ (áp ngay sẽ trúng dự bị, phá cân bằng đã chốt).
- Khống chế (choáng/đốt) đi theo phạm vi của chiêu: chiêu diện rộng
  khống chế nhiều địch nhưng hệ số đã cân bằng theo chi phí năng lượng.
- Tem tự tạo: mục tiêu mặc định theo lớp + hiệu ứng (Hồi sức hồi đồng
  đội yếu nhất, Tanker khiên đồng đội yếu nhất, Thần đánh vùng, còn lại
  1 mục tiêu/bản thân). Chiêu 2 mở khi tiến hóa lên SSR/UR cũng vậy.

## Rặn chiêu, ngắt chiêu, miễn khống chế

- Mỗi chiêu có `castTime` (giây rặn chiêu, 0,3–1,2s): bấm chiêu → tem
  đứng rặn, hết thời gian chiêu mới tung ra. Chiêu càng mạnh/diện rộng
  rặn càng lâu (Đại Hồng Thủy 1,1s, Chích Độc 0,3s).
- Đang rặn chiêu mà bị khống chế (choáng) thì **mất chiêu**: chiêu bị
  ngắt, năng lượng đã trừ không hoàn, tem chịu khống chế như thường.
  Đây là đất diễn cho chiêu choáng nhanh (Mỏ Sét rặn 0,4s) để chặn
  chiêu to rặn lâu.
- Tem có `ccImmune` khi tung chiêu thì miễn khống chế trong lúc rặn/duy
  trì, không bị ngắt (Lũy Bất Tử chiêu 2, Khoa Boss/Phương Top Server
  chiêu 1, Triết Trùm Server chiêu 2, Tanker khiên). Miễn khống chế chỉ
  áp trong lúc tung chiêu, ngoài lúc đó vẫn dính choáng như thường.

## Chiêu nhiều đợt: 2 trường hợp (v101)

Chiêu có `hits` > 1 gây sát thương nhiều đợt cách nhau `hitInterval`
giây trong `channelTime` giây; tổng hệ số chiêu chia đều các đợt (sát
thương mỗi đợt = hệ số tổng / `hits`), mỗi đợt rút chí mạng riêng; mục
tiêu gục giữa chừng thì đợt sau chuyển sang mục tiêu kế tiếp cùng phạm
vi. Trường `channelKind` phân loại 2 trường hợp:

### 1. `caster` — tướng phải duy trì cùng lúc với chiêu

Tướng lao vào đánh liên tục nên chiêu gắn với tướng: trong lúc duy trì
tướng **không đánh thường**, không tích năng lượng từ đòn thường; bị
khống chế giữa chừng thì **mất các đợt còn lại** (trừ tướng miễn khống
chế khi tung).

> Ví dụ user chốt: tướng Khoa lao đến vị trí địch tung chiêu chém liên
> tục lên tem địch 5 đợt, mỗi đợt cách nhau 0,2s gây sát thương mỗi
> lần — bị khống chế sau đợt 2 thì mất đợt 3-4-5.

Tem đang gán `caster`: Phương Chiến (Hơi Thở Rồng 3 đợt, mỗi 0,5s —
phun lửa duy trì), Huy Ăn Sập (Lửa Hồ Ly 2 đợt, mỗi 0,4s), Triết Huy
Song Kiếm cả 2 chiêu (Song Kiếm Diệt Thế 2 đợt mỗi 0,5s; Song Kiếm
Chém Sét 3 đợt mỗi 0,47s, miễn khống chế).

### 2. `deployed` — tung ra là xong, trận pháp tự hoạt động

Chiêu là trận pháp/vùng gọi ra trên sân, tự gây sát thương theo đợt
trong thời gian tồn tại. Gọi ra xong tướng **đánh thường lại bình
thường**; tướng bị khống chế sau đó cũng **không mất hiệu ứng chiêu**.
Khống chế chỉ ngắt được ở giai đoạn rặn chiêu trước khi trận pháp hình
thành (trừ tướng miễn khống chế lúc rặn).

> Ví dụ user chốt: pháp sư Triết gọi trận pháp lên kẻ địch, mỗi giây
> gây sát thương lên kẻ địch trúng chiêu — trận pháp gọi ra xong thì
> tướng Triết bị khống chế cũng không mất hiệu ứng chiêu.

Tem đang gán `deployed`: Trang Máu Chiến (Sóng Thần 2 đợt, mỗi 0,8s),
Khoa Boss (Bão Tuyết 3 đợt, mỗi 0,67s), Phương Top Server (Đại Hồng
Thủy 3 đợt, mỗi 0,67s), Triết Trùm Server chiêu 2 (Trùm Nổ Tung
2 đợt, mỗi 0,8s — vùng lửa tự cháy).

Chiêu nhiều đợt từ save cũ chưa có `channelKind`/`hitInterval` thì suy
bổ sung: chiêu vùng/cả đội địch là `deployed`, chiêu 1/nhiều mục tiêu
là `caster`, khoảng đợt = `channelTime / hits`.

## Việc còn lại khi làm 5v5 thật

1. Mẫu giao diện điện thoại trước (5 tem mỗi bên không chật), 3v3 là
   phương án dự phòng nếu 5v5 quá chật.
2. Engine tick thời gian thực dùng chung client/server replay; AI chọn
   mục tiêu theo phạm vi chiêu; live đồng bộ theo hạt giống + log hành
   động như hiện tại.
3. Mô phỏng cân bằng lại toàn bộ: nhịp đòn theo atkSpeed, giá trị hồi/
   khiên diện rộng, ngắt chiêu — trước khi mở cho người chơi.
