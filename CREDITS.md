# Credits — asset bên thứ ba (v76)

## Icon chiêu thức — `public/icons/`

- **RPG Skill Icons Pack — 120 Pixel Art Skill & Spell Icons** của **bobkingg**
- Link: https://bobkingg.itch.io/rpg-skill-icons-pack
- Giấy phép: **CC0 1.0 Universal (public domain)** — dùng thương mại được, không bắt buộc ghi credit, phân phối lại được.
- Đã chọn 30 icon (19 tem + 3 kỹ năng thủ lĩnh + 8 dự phòng cho tem tự tạo), đổi tên theo key tem.

## Hiệu ứng tung chiêu — `src/pixelfx/`

- **pixelfx** của **Patch (patch-gg)**
- Link: https://github.com/patch-gg/pixelfx
- Giấy phép: **MIT** — dùng thương mại, sửa đổi và phân phối lại được, giữ dòng credit/bản quyền (xem `src/pixelfx/LICENSE` và `src/pixelfx/NOTICE.md`).
- Hiệu ứng vẽ bằng code canvas (không file ảnh): game copy phần core + các hiệu ứng lửa/nước/sét đã chọn vào `src/pixelfx/`, render bản mềm (scale mịn, blur nhẹ, phát sáng cộng màu, palette anime theo hệ) trong `src/components/battle/PixelfxCanvas.tsx`. Một số hiệu ứng gốc trong pixelfx được chuyển thể từ hiệu ứng MIT của Hugo Duprez (Sprite Fusion) theo NOTICE của repo.
- Từ v76 game không còn dùng spritesheet VFX của CodeManu/ansimuz (v75); thư mục `public/vfx/` trên repo không còn được tải nữa.
