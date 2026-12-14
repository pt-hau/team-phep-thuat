# Audit cân bằng Tem Phép Thuật solo — v38 (chỉ phân tích + đề xuất, chưa sửa code)

Ngày: 14/12/2026. Phạm vi: 28 tem mẫu, 70 màn, kinh tế (gói/cường hóa/tiến hóa/ghép/trại/rương/đấu trường/tạo tem), ngân sách điểm cho tem tự tạo upload ảnh + tự chỉnh thông số.

## TL;DR — 10 điểm mất cân bằng nặng nhất (kèm số đo)

1. **Đường cong độ khó răng cưa, ngược tiến trình.** Sức mạnh đội địch (mô hình §1): màn 7 = 2.948 → màn 8 boss 6.164 (+109%) → màn 10 tụt 858 (−86%) → màn 14 boss 7.304 → màn 15 tụt 649 → màn 19 boss 5.794 → màn 21 chỉ 1.524. Màn thường 21–29 (~1.200–1.600) yếu hơn cả màn 5 (2.150). Người chơi qua được "tường" đầu game thì phần còn lại gần như đi dạo (mô phỏng §4: từ màn 10 trở đi thắng ngay lần đầu ~100%, HP còn 88–100% ở hầu hết màn thường).
2. **Đầu game là tường thật.** Mô phỏng 300 người chơi chơi tối ưu (mở gói, ghép, chọn đội khắc hệ, cường hóa): thắng ngay lần đầu màn 3 = 27%, màn 5 = 2% (cày thêm trung vị 11 lần), màn 7 = 12% (cày 8), màn 8 boss = 0% (cày trung vị 25 lần). Không cày lại thì 300/300 kẹt ở màn 3–6. Thưởng qua màn lần đầu tới màn 7 chỉ 2.340 xu trong khi địch mạnh gấp 4,7 lần màn 1.
3. **Cày lại màn nhận thưởng đầy đủ, không giới hạn, không thể lực** (`applyBattleResult` luôn cộng đủ xu/ngọc/đá). Đây là cách duy nhất qua tường đầu game, và cũng là cách phá nát phần sau: cày màn 7 (750 xu/lần) → mở gói → đội bậc 3 +10 tiến hóa → mọi màn sau thành dễ. Cân bằng hiện tại thực chất là "cày bao nhiêu thì qua", không phải "đội hình/chiến thuật".
4. **Lỗi mở màn: màn 10 không mở được bằng tiến trình thường.** Thắng màn 8 chỉ mở `unlockedStage = 9`; màn 9 là sự kiện (không cộng mở màn); màn 10 cần `unlockedStage ≥ 10`. Save mới chơi đúng luật sẽ kẹt ở màn 9/10 (trừ save cũ đã có unlockedStage cao). Ngoài ra sự kiện Chinh Phạt (đội boss bậc 3 ×1,5, sức mạnh 6.164) **mở từ ngày đầu**, người chơi mới bấm vào là thua chắc.
5. **Boss quá tay so với màn thường kề bên:** boss ×1,5 chỉ số (sức mạnh ×~1,76) cộng đội toàn bậc 3 tem hiếm → boss mạnh gấp 2,1–4,3 lần màn thường trước đó (màn 30: 6.335 so với màn 29: 1.474). Boss không còn là "chốt chặn" mà là tường riêng, còn màn thường sau boss lại quá dễ.
6. **Bậc (grade) nuốt độ hiếm (rarity).** Ghép bậc 1→2 nhân sức mạnh ×1,65, 2→3 ×1,62, trong khi một cấp độ hiếm chỉ ×1,15–1,33. Tem N bậc 3 thắng tem UR bậc 1 ở 11/21 cặp đấu 1v1. Kỳ vọng mở gói để đủ 9 bản ghép bậc 3: N cụ thể 48 gói, R 80, SR 199, SSR 227, UR 511 gói (51.100 xu). Kết quả: đội cuối game tối ưu là N/R bậc 3 +10 tiến hóa, UR gần như không bao giờ lên bậc 3 — độ hiếm mất ý nghĩa.
7. **Tem hồi máu/khiên yếu hẳn, tem đốt/choáng/hút máu mạnh hẳn.** Hạc Trắng (SR) sức mạnh −32% so với trung vị SR, đấu 1v1 trong bậc 0/6; Phượng Hoàng Lửa (SSR) −25%, 0/3; Hỏa Kỵ Sĩ (R) 1/6. Ngược lại Hỏa Tiểu Quỷ (N) +26% trung vị N nhờ đốt 8% máu tối đa/lượt bỏ qua Thủ; Lôi Lang + Rắn Lục thắng 5/6 trong bậc R. Đội toàn tanker khiên thua đua hồi máu với địch có heal/drain (đo trong mô phỏng: đội mạnh hơn 33% theo điểm vẫn thua màn 5).
8. **Khắc hệ và Thủ trừ thẳng quá gắt.** Khắc hệ 1,4 / bị khắc 0,7 → chênh lệch 2,0 lần giữa hai chiều matchup; tem bậc thấp thắng bậc trên kề ở 35–43% số cặp 1v1 chủ yếu vì hệ. Sát thương = ATK×hệ số×khắc hệ − Thủ×0,4, sàn 1: Thủ cao (bậc 3 boss DEF ~150) trừ ~60 sát thương/đòn, đòn thường của tem yếu chỉ còn 1. Đốt 8% máu tối đa ×2–3 lượt bỏ qua cả Thủ lẫn khắc hệ, càng trâu càng đau.
9. **Tạo tem hiện tại phá cân bằng:** 300 xu tạo được tem Cam chỉ số ngang UR mẫu (điểm sức mạnh 281 so với trung vị UR 263) và vì không khai `energyCost` nên mặc định cost 3 thay vì 5 — tung chiêu nhanh gần gấp đôi UR thật. Tạo tối đa 20 tem. Đây là đường tắt rẻ nhất game.
10. **Kinh tế lệch nguồn–chỗ tiêu:** ngọc thu vào rất nhiều (qua màn lần đầu 1–70: 600 ngọc; mỏ ngọc cấp 5: 6/giờ) nhưng chỗ tiêu gần như chỉ tiến hóa 5 ngọc/tem → ngọc vô nghĩa cuối game. Đấu trường giả lập không giới hạn lượt, thua vẫn +2 danh vọng → thua 50 trận là đủ 100 danh vọng mở màn 8 + nhận mốc 1.100 xu/15 ngọc/2 đá hỗn mang mà không cần thắng trận nào. Cường hóa bằng hiến tem nguyên liệu (20 xu + 1 tem) rẻ hơn hẳn bằng đá (40–220 xu + đá hệ + đá hỗn mang từ cấp 6), nên đá hệ gần như chỉ để... tách tem thừa lấy thêm.

## 1. Phương pháp đo

**Số liệu gốc đọc từ code:** `src/data/stamps.ts` (28 tem, 70 màn, giá/tỉ lệ), `src/game/engine.ts` (công thức), `src/game/useGame.ts` (kinh tế), `src/App.tsx` (luồng trận, mở màn).

**Công thức trận hiện tại:**
- Chỉ số trong trận = chỉ số gốc × hệ số bậc (1 / 1,5 / 2,2) × nội tại lớp × (1 + 0,07×cấp cường hóa) × 1,3 nếu tiến hóa × buff thủ lĩnh (cùng hệ +10% Công/HP, thủ lĩnh +15% Công) × 1,5 nếu boss (HP/Công/Thủ).
- Sát thương = max(1, ATK × hệ số chiêu × khắc hệ − Thủ địch × 0,4); khiên hấp thụ trước. Khắc hệ: 1,4 / 1 / 0,7 (Nước > Lửa > Sét > Nước).
- Năng lượng: bắt đầu 1; đánh thường trúng +1 (khiên hấp thụ hết thì +0), hạ địch bằng đòn thường +2 nữa; đầy (= energyCost) mới tung chiêu, tung xong về 0. Chu kỳ chiêu = cost+1 lượt.
- Đốt: 8% máu tối đa đầu lượt, 2 lượt (tiến hóa 3). Choáng: mất 1 lượt, chắc chắn trúng khi chiêu gây sát thương mà địch chưa gục. Hút máu: hồi 50% (tiến hóa 70%) sát thương thực gây. Khiên/hồi máu = ATK × hệ số (hồi sức +25% chiêu hồi).
- Mỗi vòng 2 tem đang ra trận đánh theo Tốc độ; tem hạ địch trước khi địch kịp đánh thì tem địch tiếp theo **không được đánh vòng đó** (cờ `acted` của ghế dự bị) — giết trước = cướp lượt.
- Trận hoàn toàn tất định: không crit, không hụt, không ngẫu nhiên. Cùng đội hình + cùng lựa chọn = cùng kết quả.

**Điểm sức mạnh (power) để so sánh:** mô hình giải tích, đối thủ tham chiếu Thủ 22 / HP 340 / ATK 62:
- DPT (sát thương/lượt) = (cost × đòn thường + sát thương chiêu + đốt kỳ vọng) / (cost+1).
- EHP (máu hiệu dụng) = số lượt sống được trước ATK tham chiếu (tính khiên/hồi/hút/choáng quy ra bền bỉ, có trần để tránh mô hình vỡ) × 62.
- Power = √(DPT × EHP). Mô hình này **đánh giá cao bền bỉ** (heal/shield) so với thực tế 1v1; vì vậy mọi kết luận quan trọng đều đối chiếu thêm bằng đấu 1v1 và mô phỏng trận bằng engine thật.

**Mô phỏng tiến trình:** 300 người chơi Monte Carlo (ngẫu nhiên ở mở gói), dùng đúng engine thật. Chính sách chơi tốt: tiêu xu mở gói, ghép khi đủ 3, chọn đội 5 tem theo điểm sức mạnh có chỉnh khắc hệ với đội địch (tối đa 1 khiên + 1 hồi), thủ lĩnh hệ mạnh nhất, hiến/cường hóa đội chính, tiến hóa khi đủ, thua thì cày lại màn cao nhất đã qua bằng đúng đội đã thắng, dự phòng đấu trường đối thủ yếu nhất + tách tem thừa. Không tính rương ngày/trại/nhiệm vụ tuần/thành tích (thu nhập phụ làm mọi thứ dễ hơn một chút), không đổi tem giữa trận, không tem tự tạo. Bỏ qua lỗi mở màn 10 (coi như qua được) để đo phần còn lại.

## 2. Cân bằng giữa các tem

### 2.1 Bảng sức mạnh 28 tem (bậc 1, chưa cường hóa; chỉ số đã gồm nội tại lớp)

| Bậc | Tem | Hệ/Lớp | HP | Công | Thủ | Chiêu | DPT | EHP | Power | vs trung vị bậc |
|---|---|---|---|---|---|---|---|---|---|---|
| N | Hỏa Tiểu Quỷ | Lửa/Quỷ | 198 | 62 | 14 | đốt ×1,8 cost2 | 87,9 | 218 | **138** | +26% |
| N | Ong Vàng | Sét/Quỷ | 189 | 65 | 12 | dmg ×1,9 cost2 | 75,7 | 205 | 125 | +13% |
| N | Sứa Điện | Sét/Hồi | 230 | 40 | 15 | hồi ×2,1 cost2 | 20,8 | 637 | 115 | +5% |
| N | Lôi Tinh Linh | Sét/Hồi | 240 | 38 | 16 | hồi ×2,0 cost2 | 19,5 | 622 | 110 | 0% |
| N | Cua Đá | Nước/Tanker | 420 | 36 | 34 | khiên ×0,7 cost2 | 18,1 | 651 | 109 | −1% |
| N | Nham Thạch Binh | Lửa/Tanker | 396 | 36 | 34 | khiên ×0,7 cost2 | 18,1 | 614 | 105 | −4% |
| N | Thủy Binh | Nước/Tanker | 408 | 34 | 32 | khiên ×0,6 cost2 | 16,8 | 597 | 100 | −9% |
| R | Lôi Lang | Sét/Quỷ | 225 | 74 | 16 | choáng ×2,1 cost3 | 85,6 | 306 | **162** | +11% |
| R | Hỏa Hồ Ly | Lửa/Quỷ | 216 | 77 | 15 | đốt ×1,9 cost3 | 99,1 | 239 | 154 | +5% |
| R | Rắn Lục | Nước/Quỷ | 225 | 72 | 16 | đốt ×1,9 cost3 | 93,0 | 251 | 153 | +5% |
| R | Kiếm Sĩ Băng | Nước/Người | 284 | 59 | 21 | dmg ×2,0 cost3 | 65,0 | 329 | 146 | 0% |
| R | Thủy Pháp Sư | Nước/Người | 273 | 61 | 19 | dmg ×2,0 cost3 | 67,5 | 311 | 145 | −1% |
| R | Gấu Băng | Nước/Tanker | 468 | 42 | 36 | khiên ×0,9 cost3 | 24,9 | 761 | 138 | −6% |
| R | Hỏa Kỵ Sĩ | Lửa/Tanker | 432 | 44 | 34 | khiên ×0,8 cost3 | 26,4 | 676 | 134 | −9% |
| SR | Thủy Long | Nước/Thần | 420 | 55 | 44 | dmg ×2,2 cost3 | 62,7 | 586 | **192** | +4% |
| SR | Hỏa Long | Lửa/Quỷ | 270 | 89 | 20 | đốt ×2,3 cost4 | 114,2 | 310 | 188 | +2% |
| SR | Bọ Cạp Lửa | Lửa/Quỷ | 261 | 86 | 18 | choáng ×2,2 cost4 | 97,8 | 346 | 184 | 0% |
| SR | Lôi Thần | Sét/Thần | 294 | 74 | 23 | choáng ×2,2 cost4 | 83,0 | 407 | 184 | 0% |
| SR | Lôi Báo | Sét/Quỷ | 243 | 86 | 18 | choáng ×2,2 cost4 | 97,8 | 322 | 177 | −3% |
| SR | Băng Vệ | Nước/Thần | 441 | 50 | 46 | khiên ×1,2 cost3 | 30,9 | 956 | 172 | −6% |
| SR | Hạc Trắng | Nước/Hồi | 280 | 44 | 20 | hồi ×1,8 cost3 | 26,4 | 594 | **125** | **−32%** |
| SSR | Quỷ Vực Sâu | Nước/Quỷ | 297 | 96 | 22 | hút ×2,0 cost4 | 106,4 | 528 | **237** | +7% |
| SSR | Băng Ma | Nước/Thần | 399 | 74 | 41 | choáng ×2,4 cost5 | 82,5 | 635 | 229 | +4% |
| SSR | Kỳ Lân Bóng Tối | Sét/Thần | 378 | 88 | 30 | dmg ×2,4 cost4 | 103,8 | 469 | 221 | 0% |
| SSR | Phượng Hoàng Lửa | Lửa/Hồi | 320 | 60 | 24 | hồi ×1,5 cost4 | 41,0 | 664 | **165** | **−25%** |
| UR | Thần Hổ Lôi | Sét/Thần | 431 | 99 | 35 | choáng ×2,7 cost5 | 118,3 | 647 | **276** | +5% |
| UR | Đế Vương Sấm Sét | Sét/Thần | 399 | 101 | 32 | choáng ×2,6 cost5 | 119,1 | 582 | 263 | 0% |
| UR | Thủy Thần | Nước/Thần | 420 | 95 | 35 | dmg ×2,7 cost5 | 113,1 | 543 | 248 | −6% |

Trung vị theo bậc: N 110 · R 146 (×1,33) · SR 184 (×1,26) · SSR 229 (×1,25) · UR 263 (×1,15). Khoảng cách bậc không đều: bước R→SR và SR→SSR lớn, SSR→UR nhỏ nhất dù UR hiếm gấp 3 lần SSR trong gói. Trong bậc, chênh max/min: N 1,38×, R 1,21×, SR 1,53×, SSR 1,44×, UR 1,12×.

### 2.2 Đấu 1v1 engine thật (bậc 1, tất định)

- Trong bậc (thắng/tổng cặp): N — Hỏa Tiểu Quỷ 4/6, Ong Vàng 4/6, Thủy Binh/Lôi Tinh Linh/Sứa Điện 2/6. R — Lôi Lang 5/6, Rắn Lục 5/6, Hỏa Kỵ Sĩ 1/6. SR — Hạc Trắng **0/6**, còn lại 3–4/6. SSR — Kỳ Lân 3/3, Phượng Hoàng **0/3**. UR — Đế Vương 2/2, Thủy Thần 0/2.
- Chéo bậc: N thắng R 35% số cặp, R thắng SR 43%, SR thắng SSR 39%, SSR thắng UR 17%, N thắng UR 0%. Tức là một cấp độ hiếm chỉ đáng tin cậy khi cách nhau ≥2 bậc; kề bậc thì hệ và vai trò quyết định nhiều hơn độ hiếm.
- Tem "không có lý do dùng" ở trạng thái hiện tại: Hạc Trắng, Phượng Hoàng Lửa (hồi máu chỉ cho bản thân, DPT thấp, AI địch còn hồi khi đầy máu), Hỏa Kỵ Sĩ (khiên ×0,8 cost3 thua Gấu Băng mọi mặt), Thủy Binh (khiên ×0,6 yếu nhất game), Thủy Thần (UR nhưng thua cả 2 UR còn lại, chiêu dmg thuần không hiệu ứng phụ).

### 2.3 Vì sao heal/shield yếu, burn/stun/drain mạnh

- Chiêu hồi/khiên tốn nguyên lượt + toàn bộ năng lượng nhưng không gây sát thương; trong trận tuần tự 1v1, bền bỉ không chuyển thành thắng nếu DPT thấp hơn tốc độ hồi của đối thủ. Hệ số hồi của Phượng Hoàng ×1,5 cost4 là thấp nhất nhóm hồi dù là SSR (Sứa Điện N đã ×2,1 cost2, cộng nội tại hồi sức +25% → hiệu dụng ×2,625).
- Đốt 8% máu tối đa/lượt: gặp tanker 468 HP là 37 sát thương/lượt miễn phí, không bị Thủ/khắc hệ giảm; chiêu đốt cost2 (Hỏa Tiểu Quỷ) kích hoạt mỗi 3 lượt.
- Choáng chắc chắn + cướp lượt khi hạ địch: tem choáng tốc cao (Lôi Lang SPD15, Lôi Báo SPD16) vừa đánh trước vừa xóa lượt địch.
- Hút máu vừa gây sát thương vừa hồi theo sát thương thực → Quỷ Vực Sâu là SSR mạnh nhất dù chỉ số gốc không cao nhất.
- Tốc độ không nhân theo bậc/cường hóa: tem SPD16 bậc 1 vẫn đánh trước tem SPD7 bậc 3. Ưu thế đánh trước + cướp lượt khi hạ địch làm SPD thành chỉ số ẩn rất mạnh.

### 2.4 Hệ số nhân chồng nhau

| Nâng cấp | Nhân sức mạnh (trung vị 28 tem) |
|---|---|
| Bậc 1→2 (ghép 3 bản) | ×1,65 |
| Bậc 2→3 (ghép 9 bản) | ×1,62 |
| Cường hóa 0→+5 | ×1,44 |
| Cường hóa +5→+10 | ×1,33 |
| Tiến hóa (trên bậc 3 +5) | ×1,52 |
| Boss ×1,5 chỉ số | ×1,76 |
| Tối đa: bậc 3 +10 tiến hóa vs bậc 1 | ×9,45 |

Một tem max gần gấp 10 lần bản gốc; đội địch không có cường hóa/tiến hóa nên cuối game người chơi vượt trần địch (đội địch mạnh nhất có thể dựng từ tem mẫu bậc 3 boss ~6.400 điểm, đội người chơi max ~9.000+ theo cùng mô hình).

## 3. Kinh tế và tiến trình sở hữu

- **Gói tem 100 xu = 3 món.** Mỗi món: 12% tem nguyên liệu; còn lại N 44%, R 26,4%, SR 10,56%, SSR 5,28%, UR 1,76%. Bảo hiểm: 9 gói không SSR/UR thì gói 10 chắc chắn có 1 (xác suất phải dùng bảo hiểm ~13,9%).
- Kỳ vọng số gói để có 1 bản / đủ 9 bản ghép bậc 3 của **một tem cụ thể**: N 5,3 / 48 gói; R 8,8 / 80; SR 22,1 / 199; SSR 25,3 / 227; UR 56,8 / 511 gói.
- **Cường hóa +10:** bằng đá 1.300 xu + 10 đá hệ + 5 đá hỗn mang; bằng hiến 200 xu + 10 tem nguyên liệu. Tem nguyên liệu ra từ gói 0,36/gói, trại tem cấp 5 1 tem/2,5 giờ (trần 3), rương ngày 1/ngày. Đường hiến rẻ hơn rõ rệt và không cần đá hỗn mang.
- **Tiến hóa:** bậc 3 + cường hóa ≥5 + 500 xu + 5 ngọc + 3 đá hỗn mang + 2 tem nguyên liệu cùng hệ + 1 Hỗn Mang. Đá hỗn mang qua màn lần đầu 1–70 tổng 72 viên — đủ cho nhiều tem, không phải nút thắt.
- **Thu nhập phụ:** rương ngày EV 200 xu + 2 ngọc + 1 tem nguyên liệu; tháp xu cấp 5 300 xu/giờ (trần 2.400); mỏ ngọc cấp 5 6 ngọc/giờ; nhiệm vụ tuần 1.000 xu + 5 ngọc; thành tích tổng 2.900 xu một lần; đấu trường giả lập thắng 60–320 xu không giới hạn lượt.
- **Tổng thưởng qua màn lần đầu 1–70:** 134.735 xu, 600 ngọc, đá Nước 91 / Lửa 86 / Sét 62 / Hỗn Mang 72. Nhưng phân bổ ngược: tới màn 7 chỉ 2.340 xu (địch đã mạnh 2.948 điểm), từ màn 20 trở đi mỗi màn 1.300–3.550 xu trong khi địch yếu hơn màn 7.
- **Ngọc** gần như không có chỗ tiêu tương xứng; **xu** là tài nguyên duy nhất đáng kể và nguồn xu lớn nhất là cày lại màn/đấu trường không giới hạn.

## 4. Độ khó 70 màn hiện tại

Sức mạnh đội địch theo mô hình §1 (điểm). Màn thường sau mỗi boss tụt mạnh là dấu hiệu chương mới reset độ khó nhưng người chơi thì không reset sức mạnh.

| Đoạn | Sức mạnh địch | Nhận xét |
|---|---|---|
| Màn 1–2 | 627 → 935 | Màn 1 đúng bằng đội khởi đầu của người chơi; thắng nhờ chơi tốt hơn AI |
| Màn 3–7 | 1.377 → 1.635 → 2.150 → 2.642 → 2.948 | Tăng +47%/+19%/+31%/+23%/+12% mỗi màn, nhanh hơn thu nhập |
| Màn 8 boss | 6.164 | +109% so với màn 7, lại khóa sau 100 danh vọng |
| Màn 10–13 | 858 → 1.870 → 2.058 → 3.235 | Màn 10 yếu hơn màn 3; (và hiện không mở được, §TL;DR-4) |
| Màn 14 boss | 7.304 | Boss mạnh nhất game nằm ở màn 14 |
| Màn 15–18 | 649 → 1.188 → 1.702 → 1.670 | Màn 15 là màn yếu thứ hai toàn game, sau boss 14 |
| Màn 19 boss | 5.794 | |
| Màn 20 boss | 6.464 | Hai boss liên tiếp 19–20 |
| Màn 21–29 | 1.166–1.577 | Yếu hơn màn 5; thưởng 1.345–1.705 xu/màn |
| Màn 30/40/50/60/70 boss | 6.335 / 5.463 / 6.436 / 5.837 / 5.804 | Boss cuối (70) yếu hơn boss màn 14 |
| Màn thường 31–69 | ~1.700–2.960 | Không tăng theo màn; màn 65 (1.761) yếu hơn màn 36 (2.309) |

Màn 20–70 sinh tự động (`buildLaterStages`): đội địch xáo ngẫu nhiên cố định từ 28 tem, bậc theo khoảng màn, boss lấy tem hiếm nhất bậc 3. Vì không có cường hóa/tiến hóa cho địch và bậc trần là 3, độ khó bão hòa từ màn ~30 trong khi thưởng vẫn tăng tuyến tính (400 + 45×id xu).

### Kết quả mô phỏng tiến trình (300 người chơi, chính sách §1)

| Màn | Thắng ngay lần đầu | Cày thêm (trung vị) | HP còn khi thắng |
|---|---|---|---|
| 1 | 100% | 0 | 73% |
| 2 | 97% | 0 | 53% |
| 3 | 27% | 2 | 21% |
| 4 | 41% | 1 | 20% |
| 5 | 2% | 11 | 15% |
| 6 | 29% | 4 | 16% |
| 7 | 12% | 8 | 14% |
| 8 boss | 0% | 25 | 19% |
| 10–13 | 100% | 0 | 88–100% |
| 14 boss | 70% | 0 (một phần kẹt hẳn) | 80% |
| 15–18 | 100% | 0 | 93–100% |
| 19 boss | 98% | 0 | 61% |
| 20 boss | 72% | 0 | 18% |
| 21–69 thường | ~100% | 0 | 88–100% |
| 30/40/50/60/70 boss | đa số thắng ngay, một phần kẹt theo đội hình | 0 | — |

111/300 người chơi mô phỏng kẹt hẳn ở một boss nào đó (8/14/20/30/60) dù cày 200 lần: đội đã max mà đội hình tất định vẫn thua boss cụ thể — người chơi thật còn đổi thứ tự/đổi tem giữa trận/tạo tem nên đỡ hơn, nhưng nó cho thấy boss hiện tại là bài kiểm tra đội hình nhị phân, không phải thang độ khó.

Biến thể **không cày lại**: 300/300 kẹt ở màn 3–6. Biến thể **cày lại chỉ nhận 30% xu** (giữ nguyên độ khó hiện tại): màn 5 cày trung vị 36 lần, màn 8 cày 119 lần — tức là chỉ giảm thưởng cày mà không sửa đường cong địch sẽ làm game tệ hơn. Hai thứ phải sửa cùng nhau.

Trận đấu cũng dài bất thường ở đầu game: trung vị 20–27 vòng/màn (đội tanker/hồi máu hai bên), màn thường cuối game chỉ 5–10 vòng vì chênh lệch quá lớn.

## 5. Mục tiêu thiết kế đề xuất

1. Mỗi cấp độ hiếm mạnh hơn cấp dưới **~25–30%** đều nhau (hiện 33/26/25/15%); không tem nào lệch quá **±15%** khỏi trung vị bậc của nó.
2. Màn thường: người chơi xây đội từ thưởng tới màn trước (không cày) thắng ngay **60–85%**; boss thắng ngay **35–60%**, cày thêm tối đa ~5 lần là qua. Không màn nào yếu hơn màn thường của chương trước quá 10%.
3. Cày lại là lựa chọn phụ (30% xu, không ngọc/đá), không phải điều kiện bắt buộc.
4. Tem tự tạo không bao giờ mạnh hơn tem mẫu cùng bậc khi tối ưu hóa (ngân sách điểm §7), nhưng được chọn hệ/lớp/chiêu/ảnh.
5. Giữ nguyên danh tính tem: hệ, lớp, hiệu ứng chiêu, energyCost (trừ tem tự tạo phải khai cost theo bậc).

## 6. Đề xuất chỉnh số

### 6.1 Chỉ số tem (trước → sau; chỉ sửa tem lệch, giữ nguyên còn lại)

| Tem | Thay đổi | Lý do đo được |
|---|---|---|
| Hỏa Tiểu Quỷ (N) | Công 52 → 47 | +26% trung vị N, đốt cost2 quá mạnh |
| Ong Vàng (N) | Công 54 → 50, HP 210 → 220 | +13%, SPD16 đánh trước gần như mọi tem |
| Thủy Binh (N) | Công 34 → 38, khiên ×0,6 → ×0,85 (tiến hóa ×1,0 → ×1,3) | −9%, khiên yếu nhất game |
| Nham Thạch Binh, Cua Đá (N) | khiên ×0,7 → ×0,9 (tiến hóa ×1,2 → ×1,4) | tanker khiên thua đua bền bỉ |
| Hỏa Kỵ Sĩ (R) | khiên ×0,8 → ×1,0 (tiến hóa ×1,4 → ×1,6) | 1/6 đấu trong bậc, thua Gấu Băng mọi mặt |
| Gấu Băng (R) | khiên ×0,9 → ×1,05 (tiến hóa ×1,5 → ×1,7) | đồng bộ nhóm khiên |
| Lôi Lang (R) | Công 62 → 60 | 5/6 trong bậc |
| Rắn Lục (R) | Công 60 → 58 | 5/6 trong bậc |
| Hỏa Hồ Ly (R) | Công 64 → 62 | DPT cao nhất bậc R |
| Băng Vệ (SR) | khiên ×1,2 → ×1,35 (tiến hóa ×1,8 → ×2,0) | đồng bộ nhóm khiên |
| Hạc Trắng (SR) | HP 280 → 290, Công 44 → 52, hồi ×1,8 → ×2,2 (tiến hóa ×2,5 → ×2,9) | −32% trung vị SR, 0/6 |
| Phượng Hoàng Lửa (SSR) | HP 320 → 330, Công 60 → 68, hồi ×1,5 → ×1,9 (tiến hóa ×2,2 → ×2,6) | −25% trung vị SSR, 0/3 |
| Băng Ma (SSR) | choáng ×2,4 → ×2,55 (tiến hóa ×3,0 → ×3,15) | cost5 đắt nhất nhóm choáng |
| Thủy Thần (UR) | HP 400 → 410, Công 90 → 95, dmg ×2,7 → ×2,85 (tiến hóa ×3,3 → ×3,45) | UR yếu nhất, 0/2 trong bậc |

Sau chỉnh, trung vị bậc: N 113 · R 146 · SR 184 · SSR 231 · UR 263 (bước ×1,29/1,26/1,26/1,14 — bước UR vẫn nhỏ; muốn đều hơn nữa cần tăng cả 3 UR ~8% hoặc giảm SSR, nhưng giữ UR như hiện tại an toàn hơn cho save cũ, xem §8).

### 6.2 Công thức (structural)

| Hạng mục | Hiện tại | Đề xuất |
|---|---|---|
| Khắc hệ | 1,4 / 0,7 (chênh 2,0×) | **1,3 / 0,8** (chênh 1,625×) |
| Giảm sát thương theo Thủ | −Thủ×0,4, sàn 1 | **−Thủ×0,35, sàn 15% sát thương gốc** |
| Đốt | 8% máu tối đa/lượt | **5%/lượt** (2 lượt, tiến hóa 3) |
| Hệ số bậc ghép | 1 / 1,5 / 2,2 | **1 / 1,45 / 2,0** (sức mạnh bậc 3 ×2,76 → ×2,34) |
| Boss | ×1,5 chỉ số | **×1,3 chỉ số**, boss ở màn 8/14/19/30/40/50/60/70 (bỏ boss màn 20) |
| Địch cuối game | chỉ bậc ≤3 | Thêm **cường hóa cho địch**: màn 20–29 +3, 30–39 +5, 40–49 +7, 50–59 +9, 60–70 +10; boss từ màn 50 tiến hóa. Cần thêm trường `enhance`/`evolved` vào `StageDef` và truyền vào `makeUnit` (engine đã hỗ trợ sẵn) |
| Cướp lượt khi hạ địch | tem địch kế tiếp mất lượt vòng đó | Giữ nguyên (đặc sản chiến thuật), nhưng giảm khắc hệ/boss đã đủ hạ nhiệt |

### 6.3 Đường cong độ khó + thưởng

Đường cong mục tiêu cho sức mạnh đội địch: màn 1 ≈ 800 điểm, tăng ~10%/màn tới màn 8, ~6,5% tới 19, ~2,5% tới 39, ~1,5% tới 70; boss = ×1,22 đường cong tại màn đó. Đội địch dựng theo mục tiêu này (giới hạn bậc/độ hiếm theo chương, tối đa 1 hồi + 1 khiên + 2 choáng mỗi đội, ít nhất 2 hệ) cho bảng điểm mục tiêu ở Phụ lục B. Khi triển khai, đội địch cụ thể có thể giữ tên màn/chủ đề hiện tại, chỉ thay thành phần/bậc/cường hóa để đạt điểm mục tiêu ±5%.

Thưởng xu qua màn lần đầu đề xuất: màn 1–8: 150/180/220/280/360/450/550/800; 10–14: 500/600/700/850/1.200; 15–19: 650/750/850/950/1.400; màn 20–70: 900 + 35×(id−20), boss ×1,4. Ngọc giữ xấp xỉ hiện tại. Đá: từ màn 5 mỗi màn 1 đá mỗi hệ, boss 2 đá hỗn mang (thay vì rải rác như hiện tại).
**Cày lại màn đã qua: 30% xu, không ngọc, không đá.** Đấu trường giả lập: thua **+0 danh vọng** (bỏ +2), xu thắng giữ nguyên nhưng mỗi đối thủ chỉ nhận xu 1 lần/ngày (danh vọng vẫn tính khi thắng).

### 6.4 Sửa lỗi/đường tắt đi kèm (không phải cân bằng số nhưng chặn tiến trình)

- Mở màn: thắng màn 8 phải mở màn 10 (hoặc đánh số lại chương). Kiểm chứng save cũ có `unlockedStage = 9` thì tự nâng lên 10 khi load.
- Sự kiện Chinh Phạt: khóa tới khi qua màn 7 (hoặc hạ đội sự kiện xuống ngang boss màn 8 mới).
- Tạo tem: áp ngân sách điểm §7 + giá theo bậc + energyCost theo bậc; tem tự tạo cũ trong save giữ nguyên chỉ số nhưng gán energyCost theo bậc khi load (UR cũ từ cost3 → cost5 là nerf thấy rõ, cần báo trước trong game).

## 7. Ngân sách điểm tem tự tạo (upload ảnh + tự chỉnh thông số)

Nguyên tắc: người chơi tự do chọn ảnh/hệ/lớp/hiệu ứng chiêu, nhưng tổng thông số bị chặn sao cho **cấu hình tối ưu nhất vẫn không mạnh hơn tem mẫu cùng bậc**. Ngân sách tính trên chỉ số **sau nội tại lớp** (số người chơi nhìn thấy trong trận), để lớp Thần/Tanker không được cộng miễn phí.

**Công thức điểm:** `Điểm = HP/3,2 + Công×1,7 + Thủ×1,9` (HP/Công/Thủ sau nội tại lớp).

| Bậc | Ngân sách điểm | Trần HP | Trần Công | Trần Thủ | energyCost | Trần Tốc | Giá tạo (xu) |
|---|---|---|---|---|---|---|---|
| N | 172 | 180–330 | 28–50 | 10–32 | 2 | 14 | 300 |
| R | 200 | 210–380 | 36–62 | 12–34 | 3 | 15 | 600 |
| SR | 232 | 240–420 | 42–72 | 14–40 | 4 (chọn 3 thì trần hệ số −0,2) | 15 | 1.200 |
| SSR | 288 | 270–430 | 52–86 | 16–38 | 5 (chọn 4 thì trần hệ số −0,2) | 14 | 2.500 |
| UR | 316 | 300–450 | 64–98 | 18–36 | 5 | 16 | 5.000 |

Ngân sách = ~92% điểm trung vị của tem mẫu cùng bậc (phần chênh là giá của quyền tự chọn hệ/lớp/chiêu/ảnh). Trần từng chỉ số ngăn dồn hết điểm vào một chỉ số.

**Trần hệ số kỹ năng theo hiệu ứng và bậc** (chiêu tiến hóa = trần + 0,6):

| Hiệu ứng | N | R | SR | SSR | UR |
|---|---|---|---|---|---|
| Sát thương | 1,9 | 2,0 | 2,2 | 2,4 | 2,7 |
| Choáng | 1,9 | 2,1 | 2,2 | 2,4 | 2,7 |
| Đốt | 1,8 | 1,9 | 2,2 | 2,3 | 2,5 |
| Hút máu | 1,7 | 1,8 | 1,9 | 1,9 | 2,1 |
| Hồi máu | 1,9 | 1,9 | 1,9 | 1,8 | 1,9 |
| Khiên | 0,85 | 1,0 | 1,35 | 1,4 | 1,5 |

Kiểm chứng: tối ưu hóa cấu hình trong ngân sách/trần trên (quét mọi lớp × hiệu ứng × phân bổ điểm) rồi đấu 1v1 hai chiều với mọi tem mẫu cùng bậc bằng engine thật: N thắng 57%, R 64%, SR 57%, SSR 50%, UR 0% (cấu hình tối ưu theo mô hình của UR là hồi máu, thực tế yếu; cấu hình sát thương/choáng sẽ cao hơn nhưng vẫn dưới trần điểm). Tức là tem tự tạo tối ưu ngang ngửa tem mẫu tốt cùng bậc, không vượt trội. Lưu ý người chơi còn chọn hệ khắc với meta đội thủ PvP nên ngân sách 92% là cần thiết, đừng nâng lên 100%.

Quy tắc phụ:
- Tạo thêm bản sao của cùng một tem tự tạo để ghép bậc: trả giá tạo mỗi bản (UR bậc 3 = 9 × 5.000 = 45.000 xu, so với kỳ vọng mở gói 51.100 xu cho một UR cụ thể — rẻ hơn một chút vì không có tem phụ, chấp nhận được).
- Cường hóa/tiến hóa áp dụng như tem mẫu; chiêu tiến hóa hệ số = trần + 0,6, không tự đặt.
- Ảnh upload: không ảnh hưởng cân bằng; chỉ cần giới hạn dung lượng/định dạng và lưu cùng save như hiện tại với tem tự tạo (cân nhắc không đồng bộ ảnh lên đám mây nếu quá nặng — ngoài phạm vi audit này).
- Giao diện tạo tem nên hiện điểm đã dùng/còn lại và chặn lưu khi vượt ngân sách/trần.

## 8. Tác động lên save hiện có

- Chỉ số gốc tem mẫu đổi → tem đã sở hữu mạnh/yếu theo ngay, không mất tem/cấp cường hóa/tiến hóa. Nerf thấy rõ nhất: Hỏa Tiểu Quỷ, Ong Vàng, Lôi Lang/Rắn Lục/Hỏa Hồ Ly (nhẹ), hệ số bậc 3 (2,2 → 2,0: mọi tem bậc 3 yếu đi ~9% chỉ số), khắc hệ, đốt. Buff: nhóm khiên/hồi, Thủy Thần, Băng Ma.
- Người chơi đã qua màn cao: đường cong mới làm màn thường cuối game khó hơn hiện tại rất nhiều (địch có cường hóa/tiến hóa). Nên giữ nguyên `clearedStage/unlockedStage`, không khóa lại màn đã mở; thưởng qua màn lần đầu không truy thu.
- Tem tự tạo cũ: giữ chỉ số, gán energyCost theo bậc; nếu chỉ số vượt ngân sách mới thì vẫn dùng được (grandfather) nhưng không sửa/tạo thêm bản sao cho tới khi đưa về trong ngân sách — tránh cảm giác bị tịch thu.
- PvP/đấu trường: đội thủ cũ tự yếu/mạnh theo số mới; chống gian lận verify-battle phải đồng bộ engine + dữ liệu mới cùng lúc, nếu không kết quả trận sẽ bị máy chủ từ chối.

## 9. Kiểm chứng đề xuất bằng mô phỏng

Dựng bản sao engine/dữ liệu với toàn bộ số đề xuất §6 (chỉnh tem, khắc hệ 1,3/0,8, Thủ ×0,35 sàn 15%, đốt 5%, bậc 1/1,45/2,0, boss ×1,3, đội địch theo đường cong mục tiêu + cường hóa địch, thưởng mới, cày lại 30%) và chạy lại mô phỏng tiến trình 200 người chơi, cùng chính sách:

- Màn thường 1–19: thắng ngay lần đầu 58–100% (đa số 79–97%), cày thêm trung vị 0.
- Boss 8: 27% thắng ngay, cày trung vị 5; boss 19: 72%; boss 30: 90%; boss 40: 65%; boss 60: 53%. Boss 14 (5%, cày 25) và boss 50 (42%, cày trung vị 124) vẫn là điểm nóng do đội hình địch cụ thể — khi triển khai nên hạ mục tiêu hai boss này thêm ~10% hoặc đổi thành phần (bớt choáng/hồi).
- Màn thường 20–69: thắng ngay 81–100%, HP còn cao — vẫn hơi dễ vì đội người chơi bão hòa (bậc 3 +10 tiến hóa từ khoảng màn 19–30 trong mô phỏng chơi tối ưu). Muốn khó hơn nữa phải tăng cường hóa địch nhanh hơn hoặc giảm thu nhập giữa game; đánh đổi là người chơi thường (không tối ưu) sẽ kẹt. Khuyến nghị giữ mức này cho bản đầu, đo lại sau khi có người chơi thật.
- Tổng cày lại cả hành trình: trung vị 62 lần (chủ yếu dồn ở boss), so với hiện tại cày là bắt buộc từ màn 3 và một phần người chơi kẹt hẳn.

Giới hạn của mô phỏng: chính sách chơi tốt hơn người chơi thường (luôn mở gói/ghép/chọn đội khắc hệ tối ưu), không đổi tem giữa trận, không thu nhập phụ theo ngày, đội hình tất định nên một số boss là thắng/thua nhị phân theo đội hình. Số tuyệt đối sẽ lệch với thực tế; thứ đáng tin là **hình dạng đường cong** và thứ hạng tương đối giữa các màn/bậc.

## 10. Thứ tự triển khai đề xuất

1. **P0 (lỗi/đường tắt):** sửa mở màn 10, khóa sự kiện theo tiến trình, energyCost tem tự tạo theo bậc.
2. **P1 (đường cong):** đội địch + cường hóa địch + thưởng + cày lại 30% + boss ×1,3 + bỏ boss màn 20. Đây là phần người chơi cảm nhận rõ nhất.
3. **P2 (tem/công thức):** bảng chỉnh §6.1 + khắc hệ/Thủ/đốt/bậc ghép. Đồng bộ verify-battle cùng lúc.
4. **P3 (tạo tem):** ngân sách điểm + giá theo bậc + upload ảnh.
5. Sau mỗi đợt: chạy lại mô phỏng tiến trình + kiểm tra save cũ load được, màn đã mở không bị khóa lại.

## Phụ lục A — Sức mạnh đội địch hiện tại (điểm, mô hình §1)

1:627 · 2:935 · 3:1.377 · 4:1.635 · 5:2.150 · 6:2.642 · 7:2.948 · 8B:6.164 · 9 sự kiện:6.164 · 10:858 · 11:1.870 · 12:2.058 · 13:3.235 · 14B:7.304 · 15:649 · 16:1.188 · 17:1.702 · 18:1.670 · 19B:5.794 · 20B:6.464 · 21:1.524 · 22:1.330 · 23:1.448 · 24:1.268 · 25:1.577 · 26:1.295 · 27:1.166 · 28:1.286 · 29:1.474 · 30B:6.335 · 31:2.645 · 32:2.018 · 33:1.818 · 34:2.103 · 35:2.134 · 36:2.309 · 37:2.448 · 38:1.717 · 39:1.891 · 40B:5.463 · 41:2.331 · 42:2.388 · 43:1.895 · 44:2.383 · 45:2.553 · 46:2.450 · 47:2.258 · 48:2.728 · 49:2.065 · 50B:6.436 · 51:2.677 · 52:2.107 · 53:2.195 · 54:2.360 · 55:2.845 · 56:2.302 · 57:2.583 · 58:2.705 · 59:2.317 · 60B:5.837 · 61:2.664 · 62:2.192 · 63:2.631 · 64:2.499 · 65:1.761 · 66:2.416 · 67:2.008 · 68:2.823 · 69:2.959 · 70B:5.804

## Phụ lục B — Điểm sức mạnh đội địch mục tiêu đề xuất (đã gồm boss ×1,3 và cường hóa địch)

1:743 · 2:743 · 3:966 · 4:1.061 · 5:1.176 · 6:1.287 · 7:1.415 · 8B:1.909 · 10:1.762 · 11:1.871 · 12:2.008 · 13:2.140 · 14B:2.781 · 15:2.433 · 16:2.584 · 17:2.723 · 18:2.922 · 19B:3.837 · 20:3.194 · 21:3.302 · 22:3.383 · 23:3.469 · 24:3.526 · 25:3.617 · 26:3.695 · 27:3.828 · 28:3.910 · 29:3.993 · 30B:4.986 · 31:4.183 · 32:4.271 · 33:4.366 · 34:4.548 · 35:4.639 · 36:4.699 · 37:4.827 · 38:4.876 · 39:4.876 · 40B:6.353 · 41:5.210 · 42:5.326 · 43:5.438 · 44:5.476 · 45:5.630 · 46:5.657 · 47:5.731 · 48:5.875 · 49:5.875 · 50B:7.356 · 51:6.130 · 52:6.247 · 53:6.264 · 54:6.410 · 55:6.481 · 56:6.618 · 57:6.618 · 58:6.827 · 59:6.827 · 60B:8.577 · 61:7.054 · 62:7.124 · 63:7.250 · 64:7.439 · 65–69:7.439 · 70B:9.807

Cường hóa địch theo đoạn: màn 1–19 +0 · 20–29 +3 · 30–39 +5 · 40–49 +7 · 50–59 +9 · 60–70 +10; boss từ màn 50 tiến hóa. (Điểm mục tiêu trên đo bằng mô hình §1 với công thức đề xuất; khi dựng đội địch thật, sai số ±5% là chấp nhận được, riêng boss 14 và 50 nên nhắm thấp hơn bảng ~10% theo kết quả mô phỏng §9.)
