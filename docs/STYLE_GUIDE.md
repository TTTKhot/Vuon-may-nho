# Style Guide — Vườn Mây Nhỏ (1 trang, mọi màn phải theo)

Chuẩn gốc: `public/assets/sprites/crab_idle.png`. Cái gì đứng cạnh con Cua mà trông "khác game" là sai.

## 1. Hình vẽ (sticker chibi)
- **Viền**: một màu nâu mận đậm `#3d2326`, dày ~6–7% chiều rộng vật (≈ 8px trên khung 128). Bo tròn đầu nét, không có góc nhọn.
- **Tô**: 2 tầng — màu chính + một vùng tối hơn ở nửa dưới (gradient mềm). Một vệt **highlight trắng** hình elip ở góc trên trái.
- **Mặt**: vật nào cũng có mặt. Mắt = elip đậm `#3d2326` có 1 chấm sáng trắng; má hồng `#ff8fab` mờ 60%; miệng là nét cong nhỏ. Vật xấu (bom, ớt, đồng hồ) có lông mày xếch + cười đểu.
- **Không** dùng: hình học trơn không viền, emoji hệ điều hành, chữ nhật phẳng làm sàn/đồ vật.
- Sprite mới vẽ dạng **SVG** (`public/assets/sprites/*.svg`) → nét sạch mọi độ phân giải; AssetManager tự rasterize một lần.

## 2. Màu
| Vai trò | Màu |
|---|---|
| Viền / chữ đậm | `#3d2326` |
| Hồng chủ đạo / nhấn | `#ff6b9d` / `#ff0844` |
| Vàng thưởng (Oreo, sữa chua, đồ "Thần") | `#ffd166` → `#ffb703` |
| Rau | `#a6e05c` (sáng) / `#5fb83e` (tối) |
| Nguy hiểm | đỏ `#ff4d4d` + đen tím `#3a3340` |

## 3. Chữ trên màn hình — càng ít càng tốt
- Hướng dẫn = **1 động từ** to (`HỨNG!`, `NHỔ!`, `NÚP!`) + bàn tay chỉ. Không câu giải thích.
- Phản ứng (trúng bom, combo, thắng) = **âm thanh meme** + sticker/ảnh, chữ tối đa 1–3 từ tượng thanh (`BỤP!`, `Á!`).
- Thoại nhân vật: ≤ 10 từ/câu, ≤ 3 câu/màn. Câu đùa hay đã có thì giữ, nhưng **không lặp lại câu giống nhau giữa các màn**.
- Font: `Coiny` cho chữ to/nút, `Mali` cho thoại.

## 4. Âm thanh thay chữ (khe âm thanh)
- Mỗi khoảnh khắc có một **khe** tên cố định, khai báo trong `src/config/soundSlots.js`.
- Thả file vào `public/assets/sounds/meme/<tên-khe>.mp3` (thêm `<tên-khe>_2.mp3`, `_3.mp3` để game xoay vòng ngẫu nhiên). Không cần sửa code.
- Chưa có file → game phát tiếng tổng hợp tạm và ghi vào console `[Audio]` khe nào đang thiếu.
- Clip giọng nói nên ngắn **≤ 1,5 giây**; nhạc nền tự nhỏ lại khi clip giọng phát.

## 5. Nhịp mỗi màn
`Thẻ mở màn (động từ + mục tiêu + bản đồ hành trình, chạm để bắt đầu)` → `chơi theo 3 đợt tăng dần` → `khoảnh khắc cao trào` → `thẻ phần thưởng + Cua đi tiếp trên bản đồ (chạm để đi tiếp)`.
Người chơi luôn là người bấm "đi tiếp" — game không tự lướt qua lúc họ đang ngắm.

## 6. "Juice" bắt buộc
Nhân vật luôn nhún nhẹ khi đứng yên, nghiêng theo hướng chạy, bẹp-giãn khi hứng/nhảy. Vật rơi có bóng dưới đất. Trúng thưởng: vật bay lên thanh + ô sáng nảy. Trúng bẫy: rung màn + chớp đỏ viền + sticker meme đập vào màn.
