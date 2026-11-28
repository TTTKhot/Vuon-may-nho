# Style Guide — Vườn Mây Nhỏ (1 trang, mọi màn phải theo)

Chuẩn gốc: `public/assets/sprites/crab_idle.png`. Cái gì đứng cạnh con Cua mà trông "khác game" là sai.

## 1. Hình vẽ (sticker chibi)
- **Viền — 3 tầng**: nhân vật viền `#3d2326` dày ~6–7% chiều rộng (≈ 8px trên khung 128); đồ phụ (mây, ao, đất, lá, khay, mồi đứng yên) viền `#7a5650` mỏng hơn (~3px trên khung 128); nền viền `#a98f86` mảnh. Bo tròn đầu nét, không góc nhọn.
- **Tô**: 2 tầng — màu chính + một vùng tối hơn ở nửa dưới (gradient mềm). Một vệt **highlight trắng** hình elip ở góc trên trái.
- **Mặt — chỉ nhân vật mới có mặt** (Cua, Dê, sâu, mặt trời troll, vật chính của màn như cà rốt; món rơi ở màn Hứng rau là ngoại lệ vì mỗi lúc chỉ vài món).
  Đồ vật để giải đố / trang trí (mây, ao, đất, lá, khay, mồi đứng yên) **không có mặt** — 11 khuôn mặt trên một màn làm mắt không biết nhìn đâu.
  Mắt = elip đậm `#3d2326` có 1 chấm sáng trắng; má hồng `#ff8fab` mờ 60%; miệng là nét cong nhỏ. Nhân vật xấu có lông mày xếch + cười đểu.
  Món dùng chung giữa các màn mà cần bỏ mặt → tạo bản `_plain` riêng, không sửa bản gốc.
- **Không** dùng: hình học trơn không viền, emoji hệ điều hành, chữ nhật phẳng làm sàn/đồ vật.
- Sprite mới vẽ dạng **SVG** (`public/assets/sprites/*.svg`) → nét sạch mọi độ phân giải; AssetManager tự rasterize một lần.

## 1b. Thứ bậc thị giác (màn có nhiều đồ đứng yên)
- **Nền cùng phong cách**: nền ảnh vẽ tay (`bg_*.jpg`) lệch với sticker vector → màn mới dùng nền SVG riêng: phẳng, nhạt, ít chi tiết, chi tiết dồn ra hai mép, chừa giữa cho vật chính (mẫu: `v2_bg_carrot.svg`). Vẽ một lần theo DPR. Không có nền SVG thì mới dùng cách làm mờ ảnh nền.
- **Một điểm tụ**: vùng sáng ấm sau vật chính của màn.
- **Gom nhóm** đồ cùng loại (vd 3 mồi trên một khay) thay vì rải đều khắp mép màn.

## 1c. Chất liệu riêng cho một chặng (vd chặng 3 giấy cắt)
- Được đổi chất liệu nền (giấy cắt, …) nếu **hiệu ứng của chất liệu chính là luật chơi** (chặng 3: đồ giấy đổ bóng → bóng là chỗ núp; đèn pin → vùng sáng là nguy hiểm và cũng là chỗ lộ bẫy). Không đổi chỉ để trang trí.
- Giữ liên kết với cả game: nhân vật vẫn là sticker chibi cũ, thêm **viền trắng cắt bế** khi đứng trên nền chất liệu khác; màu giấy lấy từ bảng màu mục 2.
- Đồ giấy không viền mực, tách lớp bằng bóng đổ mềm. Đồ giấy hóa thành kẻ xấu (mây ác, bù nhìn) thì được có mặt vì lúc đó nó là nhân vật.
- Màn có màn hình dọc: ưu tiên **cảnh trọn một màn hình** (thấy hết đèn/bẫy, leo dọc được) hơn cuộn ngang chỉ thấy ~250px phía trước; chuyển cảnh bằng rèm sân khấu.
- Nhân vật phụ cùng loài với nhân vật chính phải **khác hẳn ngay từ hình dáng** (vd Dê Trộm: xám tím, mặt nạ đen, khăn đỏ ≠ Dê của Cua: kem, sừng vàng, mặt lim dim).
- Nhân vật phản diện xuất hiện ở cao trào phải được cài từ trước (≥ 2 lần ló mặt) và có một nhịp quay chậm để người chơi hiểu chuyện. Phản diện của **chặng sau** (vd Boss) cài bằng điềm báo ở chặng trước (chặng 4: tim đen ló ở cửa sổ 2 lần).
- Chất liệu **truyện tranh** (chặng 4): mỗi đợt một trang, khung viền mực; khoảnh khắc lớn bật **khung cận cảnh** nghiêng có vạch tốc độ; chữ tượng thanh nằm trong **khung nổ**; người chơi tự lật trang. Luật của chất liệu: khung là không gian (đồ vật đi qua rãnh giữa khung, kẻ xấu thò tay qua viền, phá khung = cao trào). Mỗi lúc tối đa 2 khung lớn để đồ vẫn to.
- Mỗi thao tác mới (chạm, kéo, vẽ vòng, vuốt nhanh, giữ) có **1 động từ to + tay mờ diễn mẫu** ngay lần đầu; đối tượng đang cần thao tác **sáng viền / nhấp nháy**, đối tượng chưa tới lượt mờ đi.
- **Boss (hồi 2)**: luật màu kiểu Just Shapes & Beats — thứ gì **hồng-đỏ phát sáng, lõi tím đen** là gây đau; **vàng** là nên hứng. Đạn chữ chỉ phun từ một chỗ (miệng boss) để mắt biết nhìn đâu; mỗi chữ cái có viền đỏ phát sáng. Mỗi phase là một kiểu chơi khác, giữa các phase là cảnh boss **tự diễn** (thoại, biến hình) để người chơi rảnh tay. Thoại boss là ngoại lệ của mục 3: ~13 câu, mỗi câu vẫn ≤ 10 từ; tsundere không bao giờ nói "thích/yêu".
- **Tranh AI ghép lớp** (boss): AI chỉ vẽ phần tĩnh (thân/giáp/lõi chung một khung, lưới biểu cảm, lưới găng, nền); chuyển động, hiệu ứng, ánh sáng do code. Viền mực + tô cel phải khớp `crab_idle.png` (đính kèm làm mẫu khi tạo ảnh); biến thể tạo bằng **sửa** từ ảnh gốc, không tạo mới. Nền xanh `#00FF00` → `tools/boss-cutout.html`.
- Chất liệu **sổ dán kỷ niệm** (hồi 3): giấy kraft + gáy lò xo, băng washi trong mờ chấm trắng (không viền mực), ảnh thật đóng **polaroid** (viền trắng, chú thích chữ tay `Mali`). Luật của chất liệu: lớp vỏ đen là **thẻ cào** (cào ra ảnh), mảnh ảnh có **viền trắng cắt bế** khi đã lộ, băng washi phải dán **dọc vết nứt** (lệch là nhăn). Ảnh thật luôn có khoảnh khắc phóng to đứng yên để ngắm, người chơi chạm mới cất. Đoạn cảm xúc cuối game: **không câu thoại**, chỉ động từ + tượng thanh; lời thật nói ngoài đời.
- Hiệu ứng có thể là một thứ **vô hình được làm hiện hình** (chặng 4: hơi thở Dê = rơm vụn + vòng gió + bong bóng mũi). Mỗi trạng thái của luật phải đọc được bằng ít nhất 2 dấu hiệu (mặt nhân vật + hạt/vòng). Khi một sự kiện che mất dấu hiệu chính (khói che mặt Dê), dấu hiệu còn lại vẽ **trên** lớp che và sáng hơn — che để làm khó, không để mù luật.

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

- **Font Coiny vẽ chữ `V` giống hệt `U`** ("VƯỜN" đọc thành "UƯỜN"). Chữ to có `V` quan trọng (logo) dùng `Baloo 2` 800 (đã tải trong `index.html`); tượng thanh ngắn như `VÚT!` chấp nhận được.

## 3b. Quy tắc gọi tên (áp mọi nơi)
- Người làm là **Ma Kết**, bạn gái là **Cự Giải**. Nhân vật trong game **chỉ** là **Cua** (Cự Giải) và **Dê** (Ma Kết).
- **Không gọi tên người thật** ở bất cứ đâu trong game: chữ trên màn, `storyContent.js`, caption trong `media-manifest.json`, giấy chứng nhận, huy hiệu, ảnh giữ chỗ, `<title>`. Biệt danh **"Bò"** được phép.
- Chỗ cần trang trọng (giấy chứng nhận kết hôn) ghi **cung**: `Cua · Cự Giải`, `Dê · Ma Kết`.
- Đại từ "anh/em" trong câu nhắn tin của Boss (đạn chữ) không phải tên — giữ được.
- Tài liệu trong repo cũng gọi Cự Giải / Ma Kết.

## 4. Âm thanh thay chữ (khe âm thanh)
- Mỗi khoảnh khắc có một **khe** tên cố định, khai báo trong `src/config/soundSlots.js`.
- Thả file vào `public/assets/sounds/meme/<tên-khe>.mp3` (thêm `<tên-khe>_2.mp3`, `_3.mp3` để game xoay vòng ngẫu nhiên). Không cần sửa code.
- Chưa có file → game phát tiếng tổng hợp tạm và ghi vào console `[Audio]` khe nào đang thiếu.
- Clip giọng nói nên ngắn **≤ 1,5 giây**; nhạc nền tự nhỏ lại khi clip giọng phát.

## 5. Nhịp mỗi màn
`Thẻ mở màn (động từ + mục tiêu + bản đồ hành trình, chạm để bắt đầu)` → `chơi theo 3 đợt tăng dần` → `khoảnh khắc cao trào` → `thẻ phần thưởng + Cua đi tiếp trên bản đồ (chạm để đi tiếp)`.
Người chơi luôn là người bấm "đi tiếp" — game không tự lướt qua lúc họ đang ngắm.

## 5b. Mở đầu game (StartScene)
Chất liệu như chặng 1–2 (sticker trên nền SVG phẳng `v2_bg_start.svg`). Kể **bằng hình**, không thoại: Dê ngủ → người chơi đánh thức (chạm, cù) → bụng réo → Dê mơ rau → giấc mơ bay lên **vườn mây** trên trời → Cua đội giỏ đi. Vườn mây là sợi chỉ nối sang chặng 1 (`v2_bg_catch.svg`: rau rơi từ dải vườn mây). Logo vẽ bằng canvas (không nút HTML).
HUD chung (nút loa, nút cúp, toast huy hiệu, bảng huy hiệu) là sticker viền mực `#3d2326` + viền trắng; **không** kính mờ (`backdrop-filter`), không nút gradient kiểu web. Nút cúp chỉ hiện ở màn Thư.

## 6. "Juice" bắt buộc
Nhân vật luôn nhún nhẹ khi đứng yên, nghiêng theo hướng chạy, bẹp-giãn khi hứng/nhảy. Vật rơi có bóng dưới đất. Trúng thưởng: vật bay lên thanh + ô sáng nảy. Trúng bẫy: rung màn + chớp đỏ viền + sticker meme đập vào màn.
