# 📖 GAME DESIGN DOCUMENT (GDD) — "CHIẾN DỊCH CUA NUÔI DÊ"

> **Nguồn sự thật duy nhất về nội dung, cảm xúc, cơ chế gameplay và lore cá nhân.**  
> Mọi Worker Agent phải bám sát tài liệu này cho phân hệ được giao.
>
> 💡 **Quy ước Nội Dung Mặc Định (Default-First Copy):** Toàn bộ câu thoại, câu cà khịa, đạn chữ troll, dòng tâm sự và khung thư trong tài liệu này là **bản mặc định ban đầu** để team code chạy thông suốt không cần chờ User đọc trước. Tất cả văn bản này phải được tách tập trung vào `src/config/storyContent.js` để Orchestrator có thể **đề xuất thêm ý tưởng và hỏi User chốt riêng từng chủ đề ngắn** khi triển khai thực tế.

> ⚠️ **Quy tắc gọi tên (2026-11-28, thắng mọi câu trong file này):** người làm là **Ma Kết**, bạn gái là **Cự Giải**; nhân vật trong game chỉ là **Cua** và **Dê**. Trong game **không gọi tên người thật** ở đâu cả (biệt danh "Bò" thì được). Giấy chứng nhận cuối game ghi `Cua · Cự Giải` / `Dê · Ma Kết`. Các câu gọi thân mật cũ dưới đây chỉ còn là lịch sử ý tưởng. Xem `docs/STYLE_GUIDE.md` mục 3b.

---

## 1. Tổng Quan & Bối Cảnh Dự Án

- **Mục đích:** Mini-game web mobile-first làm món quà bất ngờ để bạn gái chơi **ngay trước khi tỏ tình**.
- **Người chơi mục tiêu:** **Cự Giải** — biệt danh **Bò** (thích ăn nhiều rau → động từ: *"ăn cỏ"*), hay được gọi thân mật là **Anh yêu**, **cục cưng**, **em bé**. Cung **Cự Giải (🦀)**. Là gamer, rất giỏi game tap-tap, thích sự hài hước kỳ quặc/bựa/meme và mấy đồ ăn khoái khẩu như **Oreo**, **Sữa chua**.
- **Nhân vật đồng hành (Tác giả):** Cung **Ma Kết (🐐)** — trong game hóa thân thành **Chú Dê lười biếng nhưng yêu thương**.
- **Tone & Nhịp cảm xúc (Quan trọng):**
  - **KHÔNG** sến súa kiểu cũ, **KHÔNG** cố gồng làm game buồn hay sướt mướt.
  - Xuyên suốt game là sự **hài hước, bựa, tự trào (self-aware), châm biếm nhẹ và đầy meme**.
  - Ở Hồi 3, không khí **dịu dần một cách tự nhiên** từ tấu hài sang cảm giác **ấm áp, ngồi tâm sự thật lòng** → mở thư tỏ tình.
- **Thời lượng mục tiêu:** ~7–10 phút (đủ dài, đủ thử thách cho gamer nhưng **không có Game Over** gây tụt mood).
- **Nền tảng:** Trình duyệt điện thoại (Mobile-first, màn hình dọc 9:16, không cuộn `overflow: hidden`, `touch-action: manipulation`, mượt 60fps).

---

## 2. Định Hướng Thẩm Mỹ (Art Direction)

- **Phong cách chủ đạo (Visual Anchor):** **Cute-Tech Chibi HD**
  - Nền hiện đại với gradient mượt, hiệu ứng hạt ánh sáng (particles), glow/bloom mềm mại.
  - UI theo phong cách **Glassmorphism** (kính mờ trong suốt, bo tròn mềm, viền phát sáng) kết hợp khung hội thoại RPG sắc nét.
  - Nhân vật chính (**Cua 🦀, Dê 🐐, Bác Nông Dân, Rau củ, Khẩu Súng, Trái Tim Boss**) vẽ theo phong cách **Chibi sắc nét, biểu cảm bựa**.
  - **Yếu tố Bựa & Cá nhân hóa:** Chèn tự do kho **ảnh meme mặt bựa tự chụp của 2 đứa** dưới dạng sticker pop-up, vật thể rơi, màn hình trúng đòn, cùng hình ảnh **Oreo & Sữa chua**.
- **Bảng màu (Color Palette):**
  - **Primary (Sáng / Cute):** Hồng Pastel (`#ffe6e6`), Trắng kem (`#fffafb`).
  - **Accent (Nổi bật / Năng lượng):** Hồng Neon (`#ff6b9d`), Đỏ Tim (`#ff0844`), Vàng Sao (`#ffd166`).
  - **Boss / Tech Contrast:** Tím Đêm (`#1a1025`), Đen Giáp (`#141118`), Tím Hào Quang (`#9b5de5`).

---

## 3. Luồng Trò Chơi Tổng Thể (Game Flow)

```text
[Start Screen]
   │  (Tap Start -> Countdown 3-2-1)
   ▼
[HỒI 1: CUA ĐI CHỢ NUÔI DÊ]
   ├── 1.1 Hứng Rau Né Bẫy (catchVeggies)
   ├── 1.2 Nhổ Cà Rốt 200IQ Troll (carrot200iq)
   ├── 1.3 Rình Trộm Rau - Bác Nông Dân Bựa (sneakyFarmer)
   ├── 1.4 Tìm Con Dê - Cat Mario Bẫy Vô Hình (trapMario)
   └── 1.5 Interactive Storybook #1: Đút Dê Ăn -> Dê "Ị" Linh Kiện -> Lắp Súng (feedGoatStory)
   │
   ▼
[HỒI 2: BOSS FIGHT — TRÁI TIM HẮC HÓA]
   ├── Cảnh báo 2 giây trước khi Boss ra ("QUÁI VẬT TRÁI TIM ĐANG ĐẾN!")
   ├── Phase 1: Giáp Đen Gai Góc (Void Armor)
   ├── Phase 2: Lõi Đỏ Rạn Nứt (Bullet Hell)
   ├── Phase 3: Boss Chơi Bẩn / Phá Bức Tường Thứ 4
   ├── Phase 4: Kết Liễu & Lời Thì Thầm Nhiễu Chữ (QTE)
   └── (Bất cứ lúc nào HP = 0 -> Pause -> Storybook Hồi Phục Oreo/Sữa Chua -> Bắn tiếp Phase hiện tại)
   │
   ▼
[HỒI 3: BÁC SĨ TRÁI TIM & TỎ TÌNH]
   ├── 3.1 Nhặt 3 Mảnh Tim -> Mở Ảnh/Video Kỷ Niệm (doctorHeart - Part 1)
   ├── 3.2 Game Bác Sĩ Chữa Lành: Gắp gai -> Lau vết thương -> Ghép mảnh -> Dán băng keo -> Giữ nhịp tim (doctorHeart - Part 2)
   └── 3.3 Ending: Phong Thư Tỏ Tình + Nút "Chê" Chạy Trốn + Bảng Thành Tựu (endingLetter)
```

---

## 4. Chi Tiết Từng Màn Chơi

### Màn 0: Màn Hình Chờ (`startScreen`)
- **Nền:** Hiệu ứng **Digital Rain** kết hợp hạt sáng + tim/icon cute-tech bay nhẹ mượt mà trên Canvas.
- **Nhân vật:** Bé Cua Chibi 🦀 đang kẹp cọng rau chạy qua lại trêu con Dê 🐐 đang nằm lim dim.
- **Nút Start:** Chính giữa màn hình, kiểu Glassmorphism hồng nhạt trong suốt, **viền cầu vồng phát sáng (Rainbow Glow) chạy liên tục**, có hiệu ứng nhún khi chạm.
- **Tương tác:** Bấm Start → phát `soundStart` → Đếm ngược **3 - 2 - 1** to, rõ giữa màn hình (mỗi số có hiệu ứng pop + `soundCountdown`) → Vào Hồi 1.
- **Easter Egg ẩn (Toàn game):** Vùng tàng hình `50x50px` ở **góc trên bên trái**. Chạm đủ **3 lần** mở Modal bí mật (xem kho ảnh meme / video cá nhân).

---

### HỒI 1: CUA ĐI CHỢ NUÔI DÊ

#### Màn 1.1: Hứng Rau Né Bẫy (`catchVeggies`)
- **Mục tiêu:** Hứng đủ **30 điểm năng lượng rau & tim** để nhận vật phẩm **"Xà Lách Thần"**.
- **UI trên cùng:** Thanh năng lượng chia rõ **30 ô nhỏ (Grid 30 cells)**, có hiệu ứng fill màu gradient hồng-đỏ (`#ff6b9d` → `#ff0844`) kèm vệt sáng shimmer trượt ngang và bộ đếm `X / 30 🥬❤️`.
- **Điều khiển (Chống ngón tay che):** Người chơi chạm kéo ở nửa dưới màn hình; **Bé Cua cầm giỏ nằm cao hơn ngón tay ~70px**.
- **Vật phẩm rơi (KHÔNG rơi thẳng tuột):** Random 4 quỹ đạo:
  1. **Zigzag** (sóng sin ngang)
  2. **Spiral** (xoắn ốc tròn vừa rơi vừa xoay)
  3. **Leaf Fall** (lắc lư như chiếc lá rơi)
  4. **Wave** (sóng cos mượt)
- **Các loại vật phẩm:**
  - **Rau xanh / Tim đỏ (+1 ô):** Hứng trúng bắn hạt lấp lánh + bay vút lên lấp ô năng lượng.
  - **Oreo / Sữa chua Bonus (+3 ô, hiếm):** Phát sáng vàng, hồi phấn khích.
  - **Bẫy Troll (Bom / Ớt cay / Ảnh meme mặt bựa rơi xuống):** Hứng nhầm **KHÔNG thua**, chỉ trừ 1–2 ô, màn hình rung, hiện popup meme troll + thoại cà khịa của Dê 1.2 giây.
- **Thành tựu liên quan:** Đạt chuỗi 10 lần hứng liên tiếp không hụt vật phẩm tốt mở khóa **💯 Perfect**.

#### Màn 1.2: Nhổ Cà Rốt 200IQ (`carrot200iq`)
- **Bối cảnh:** Một củ **Cà Rốt Khổng Lồ** cắm chặt dưới đất, Cua đang gồng mình bám vào lá cà rốt.
- **Bẫy 200IQ kiểu game Troll Trung Quốc:**
  - Nếu người chơi chỉ **Tap liên tục vào củ cà rốt** theo bản năng: thanh lực kéo lên gần 90% thì **con Sâu Bựa** chui ra cười đểu (hoặc mặt đất kẹp chặt lại) kéo tụt cà rốt về 20%! Tap kiểu thường **KHÔNG BAO GIỜ** qua được (nhưng tap nhiều vẫn tính vào thành tựu **🖱️ Click God**!).
- **Cách giải 200IQ (Hài & trực quan):**
  - Trên màn hình có sẵn 2 chi tiết tưởng là trang trí: một **Đám Mây Xám** trôi lơ lửng góc trên và một **Hộp Sữa Chua / Bánh Oreo** đặt trên hộp thoại/góc cỏ.
  - **Bước 1:** Người chơi kéo **Đám Mây** (hoặc tap 3 lần vào mây) để **mưa xuống làm mềm đất** (đất chuyển màu ẩm + hiệu ứng nước).
  - **Bước 2:** Kéo **Bánh Oreo / Sữa Chua** lại gần lỗ sâu → Con Sâu (hoặc con Bò mê đồ ăn) mê mẩn bò hẳn ra ngoài ăn → Giờ chỉ cần **1 cú vuốt lên (hoặc tap 3 cái)** là củ Cà Rốt bay vút lên trời cực mãn nhãn!
- **Chống kẹt (Anti-frustration):** Sau **15 giây** nếu chưa giải được, nút **"Gợi ý cho Cục Cưng 💡"** xuất hiện ở góc, bấm vào sẽ gợi ý từng bước siêu lầy (*"Đất cứng quá kìa, kiếm gì làm ướt đất coi..."* → *"Con sâu nó thèm Oreo lắm đó..."*).
- **Phần thưởng:** **"Cà Rốt 200IQ"**.

#### Màn 1.3: Rình Trộm Rau — Bác Nông Dân Bựa (`sneakyFarmer`)
- **Thể loại:** Red Light, Green Light (Đèn Xanh Đèn Đỏ) góc nhìn ngang.
- **Bối cảnh:** Bó **Bông Cải Xanh Hoàng Kim** nằm bên phải màn hình, cạnh **Bác Nông Dân**. Bé Cua xuất phát từ bên trái.
- **Cơ chế:**
  - **Giữ ngón tay (Hold):** Cua lén lút chạy ngang sang phải (kèm hiệu ứng tiếng bước chân lạch cạch hài hước).
  - **Thả ngón tay (Release):** Cua lập tức rụt càng núp vào cái bụi cỏ / giả làm cục đá.
- **Hành vi bựa của Bác Nông Dân (khi quay lưng đi):** Random luân phiên các hành động meme kèm bong bóng thoại:
  - Lướt TikTok cười ha hả (`"Hahaha con bò có 3 con chim"`)
  - Ngoáy mũi say sưa
  - Đi vệ sinh ra đồng
  - Nhảy điệu múa tóp tóp lắc hông
  - Gục xuống ngủ gật
- **Cảnh báo quay lại:** Trước khi quay lại 0.6–0.9s sẽ hiện dấu **`?!`** trên đầu + tiếng động nhẹ → Bác quay phắt lại quét đèn pin đỏ.
  - Nếu Cua vẫn đang di chuyển: Bác la lên (kèm meme popup mặt dìm của 2 đứa), thổi còi đẩy Cua lùi lại một đoạn nhỏ (không Game Over, giữ tốc độ vui vẻ).
  - Bò tới chạm bó rau → Chiến thắng, nhận **"Bông Cải Hoàng Kim"**!

#### Màn 1.4: Tìm Con Dê — Cat Mario Bẫy Vô Hình (`trapMario`)
- **Thể loại:** Platformer đi cảnh ngang ngắn (~3–4 màn hình nối liền, chạy tầm 30–45 giây nếu thuộc bẫy) theo phong cách **Cat Mario / Trap Adventure** (đầy bẫy troll không báo trước).
- **Điều khiển Mobile:** 3 nút lớn rõ nét ở đáy màn hình: `[ ◀ ]`, `[ ▶ ]` bên trái, `[ NHẢY ⬆️ ]` bên phải (tối ưu cảm ứng đa điểm `pointerdown`/`pointerup`, không delay).
- **Các loại bẫy troll kinh điển (4–5 bẫy đặt khéo để cười chứ không quá ức chế):**
  1. **Gạch vô hình (Troll Block):** Ngay mép hố nhảy đầu tiên, nhảy lên bị đập đầu vào ô gạch tàng hình đột ngột hiện ra kèm mặt cười troll rơi xuống hố!
  2. **Sàn sập bất ngờ:** Một đoạn nền nhìn y hệt đất thường, bước lên 0.2s thì rơi tụt xuống.
  3. **Đám mây hiền lành biến mặt quỷ:** Đám mây cute phía trên bỗng biến mặt meme rơi thẳng xuống khi Cua đi ngang qua.
  4. **Cột cờ / Con Dê chạy trốn:** Gần chạm tới Con Dê nằm ườn thì Dê đột ngột trượt lùi sang phải 1 đoạn ngắn (làm hố ẩn hiện ra ngay chỗ cũ), rồi mới nằm yên cho Cua chạm vào!
- **Cơ chế hồi sinh (Instant Respawn):** Dính bẫy → nổ hiệu ứng + bung 1 **ảnh meme mặt bựa của 2 đứa** + bộ đếm `Số lần bị lừa: X` tăng lên → hồi sinh ngay tại checkpoint gần nhất sau **0.8 giây** (siêu nhanh, cười là chính).
- **Thành tựu liên quan:** Dính bẫy 5 lần mở khóa **💀 Nạn Nhân Cat Mario**.
- **Kết màn:** Chạm tới Con Dê → Tự động chuyển mượt vào **Interactive Storybook #1**.

#### Màn 1.5: Interactive Storybook #1 — Đút Dê Ăn & Lắp Súng (`feedGoatStory`)
- **Không khí:** Chuyển sang giao diện **Storybook tương tác kiểu Florence** (nền ấm sáng, khung truyện tranh to rõ, thoại hài hước giữa Cua & Dê).
- **Bước 1 — Đút Dê Ăn Rau:**
  - Con Dê nằm ườn mở miệng chờ sẵn (`"Cục cưng đi chợ về rồi à, đút anh ăn cỏ đi..."`).
  - Dưới màn hình hiện 3 món rau vừa kiếm được (**Xà Lách Thần, Cà Rốt 200IQ, Bông Cải Hoàng Kim**).
  - Người chơi **kéo từng món rau thả vào miệng Dê**.
  - Mỗi lần ăn: Dê nhai rộp rộp → mặt đỏ bừng gồng lên rung bần bật → phát tiếng "póc!" hài hước → **Dê "ị" ra một bộ phận phát sáng của Khẩu Súng Tình Yêu** (1: **Thân Súng**, 2: **Nòng Súng**, 3: **Lõi Năng Lượng Tim**)!
- **Bước 2 — Lắp Ráp Khẩu Súng:**
  - Giao diện bản vẽ kỹ thuật Cute-Tech hiện bóng mờ của khẩu súng.
  - Người chơi **kéo 3 bộ phận vừa thu được thả vào đúng vị trí khớp** (có snap hút nam châm dễ thao tác) → Súng lóe sáng biến thành **SIÊU SÚNG TÌNH YÊU MK-1**!
- **Chuyển cảnh:** Bỗng trời tối sầm, năng lượng tình yêu dư thừa tụ lại trên bầu trời → Hắc hóa thành **Quái Vật Trái Tim** → Chuyển sang Hồi 2!

---

### HỒI 2: BOSS FIGHT — TRÁI TIM HẮC HÓA (`bossFight` + `healStory`)

#### Cảnh báo trước Boss
- Hiển thị đúng **2 giây trước khi Boss xuất hiện**: màn hình nháy viền đỏ, dải băng cảnh báo trượt ngang:
  > ⚠️ **QUÁI VẬT TRÁI TIM ĐANG ĐẾN!** ⚠️
- Phát `soundBossWarning`.

#### Điều khiển & Hệ thống chiến đấu
- **Di chuyển & Bắn:** Kéo ngón tay ở vùng dưới màn hình để di chuyển Bé Cua cầm súng (**offset cao hơn ngón tay ~70px**). **Auto-fire (tự động bắn đạn tim liên tục)** khi chạm giữ hoặc xuyên suốt trận để tối ưu chơi 1 tay trên điện thoại.
- **Thanh Skill Đặc Biệt (Combo Bar):** Bắn trúng Boss tích đầy thanh năng lượng → Nút **⚡ SKILL (Bão Rau Xanh / Tia Ma Kết)** phát sáng ở góc phải → Bấm vào tung loạt tia sát thương lớn + xóa sạch đạn Boss trên màn hình trong 1.5 giây!
- **Hệ thống Máu & Hồi Phục KHÔNG THẤT BẠI:**
  - Cua có **3 HP (3 trái tim nhỏ góc trên trái)**.
  - Mỗi lần dính đạn Boss: mất 1 HP, có **1.5 giây bất tử chớp nháy (i-frames)**, màn hình rung, **nổ sticker ảnh meme mặt bựa của 2 đứa** + thoại cà khịa.
  - **Khi HP chạm 0:** Trận đấu **PAUSE hoàn toàn** (giữ nguyên Phase & lượng máu hiện tại của Boss!) → Bật tab **Mini Interactive Storybook Hồi Phục (`healStory`)**:
    - Random 1 trong 2 tương tác nhanh (~5 giây):
      1. **Xoay & Chấm Bánh Oreo:** Tap tách bánh hoặc kéo chấm sữa đút cho Cua ăn!
      2. **Cắm Ống Hút Hộp Sữa Chua:** Vuốt cắm ống hút vào hộp sữa chua rồi tap 3 cái để Cua hút rột rột!
    - Xong → Cua hồi đầy **3/3 HP**, hiện dòng chữ *"Nạp đường xong, quay lại vả nó tiếp!"* → Quay lại bắn Boss ngay lập tức!
    - *Mở khóa thành tựu:* **🥛 Tín Đồ Oreo & Sữa Chua**.

#### 4 Phase của Boss (Đủ khó, đủ dài ~3–4 phút)
1. **Phase 1 — Giáp Đen Gai Góc (The Void Armor):**
   - **Tạo hình:** Trái tim khổng lồ màu đen gai góc với hào quang tím tà ác.
   - **Hành vi:** Di chuyển nhanh giật cục theo nhiều pattern (ngang, số 8, lao chéo) có khoảng nghỉ 0.5s, thỉnh thoảng **Teleport** biến mất rồi hiện ra ở vị trí mới (`soundBossTeleport`), bắn chùm đạn cơ bản.
   - **Phản hồi thị giác:** Mỗi đòn bắn trúng làm Boss rung lắc, văng mảnh giáp đen vỡ ra, lộ dần lớp màu đỏ ẩn bên trong.
   - **Thoại cà khịa:** *"Hứ! Dê với Cua mà đòi phá giáp bổn vương à?"*
   - *Thành tựu liên quan:* Hạ Phase 1 dưới 15 giây mở khóa **⚡ Speedrun**.

2. **Phase 2 — Lõi Đỏ Rạn Nứt (The Cracked Core — Bullet Hell):**
   - **Tạo hình:** Giáp đen vỡ tung, lộ ra **Trái Tim Đỏ đầy vết nứt và dán vài miếng băng keo tả tơi**.
   - **Hành vi (Khó hơn & dồn dập):**
     - Bắn vòng tròn đạn gai (Radial Burst) có khe hở để Cua lách qua.
     - Phóng **Tia Laser cảnh báo** (hiện đường kẻ đỏ mờ 0.8s báo trước rồi mới bắn tia sáng to).
     - Lao thẳng xuống rồi giật ngược lên (Dash Attack).
   - **Thoại:** *"Đừng lại gần! Đi ra đi... có gì hay ho bên trong đâu!"*

3. **Phase 3 — Chế Độ "Chơi Bẩn" / Phá Bức Tường Thứ 4 (Style 2A):**
   - **Tạo hình:** Trái tim đỏ rực lên đầy vết nứt phát sáng tím/đỏ, biểu cảm cay cú cực bựa.
   - **Các chiêu thức chơi bẩn xen kẽ đạn:**
     - **Dán Sticker Che Màn Hình:** Boss ném 2–3 **ảnh meme mặt bựa** dán dính lên màn hình che tầm nhìn → Người chơi phải **chạm/vuốt gạt** chúng bay đi!
     - **Đạn Chữ Troll:** Bắn các dòng chữ dài bay xuống làm chướng ngại vật: `"Seen không rep"`, `"Em không sao đâu"`, `"Ăn gì cũng được"`, `"Đồ con Dê!"`.
     - **Đảo Ngược Điều Khiển (3 giây):** Hiện banner cảnh báo nháy vàng **`🔄 ĐẢO NGƯỢC TRÁI PHẢI!`** trong 0.8s rồi đảo chiều kéo 3 giây (tốc độ đạn giảm nhẹ lúc này để vẫn né được công bằng).

4. **Phase 4 — "Kết Liễu" & Lời Thì Thầm Nhiễu Chữ (QTE Cao Trào):**
   - Boss cạn máu, bay về chính giữa màn hình đứng yên thở dốc, rung bần bật.
   - **Lời thoại nhiễu chữ (Glitch Whisper):** Bong bóng thoại hiện lên với hiệu ứng chữ nhiễu loạn/mờ ảo xen lẫn tiếng rè rè không nghe rõ:
     > `"...a..nh... ...đừ..ng... ...đậ.p... ...t.h.ậ.t... ...r.a... ...a.n.h... ...c.h.ỉ... ...m.u.ố.n..."`
   - Bên cạnh hiện dòng chữ nghiêng style sắc nét nhấp nháy: **`KẾT LIỄU NÓ ĐI!`**
   - Người chơi tap dồn dập (15–20 lần) → Mỗi cú tap làm vết nứt trên tim lan rộng hơn → Cuối cùng màn hình chớp trắng + phát nổ nhẹ → Trái tim **vỡ tan thành 3 mảnh phát sáng** rơi xuống đất, run rẩy yếu ớt.
   - **Khoảnh khắc chùng xuống (Chuyển nhịp sang Hồi 3):** Nhạc Boss dừng hẳn. Cua đứng nhìn 3 mảnh tim vỡ, bong bóng suy nghĩ hiện lên nhẹ nhàng: *"Ủa... nhìn kỹ lại thấy thương quá vậy ta... Hay mình nhặt lên ghép lại coi bên trong có gì?"* → Chuyển sang Hồi 3!

---

### HỒI 3: BÁC SĨ TRÁI TIM & TỎ TÌNH (`doctorHeart` + `endingLetter`)

#### Màn 3.1: Nhặt 3 Mảnh Vỡ — Mở Khóa Kỷ Niệm (`doctorHeart` - Part 1)
- 3 mảnh trái tim lấp lánh nằm trên nền dịu ấm.
- Người chơi chạm vào từng mảnh → Mảnh phóng to ra thành một **Thẻ Kỷ Niệm (Memory Card)** phát **Video hoặc Ảnh kỷ niệm cá nhân** của bạn (hỗ trợ linh hoạt cả `video` lẫn `image`, bạn muốn dùng 1 video + 2 ảnh hay 3 video đều được!) kèm dòng chú thích ngắn hài hước/ấm áp.
- Xem xong cả 3 mảnh → Chuyển sang bàn phẫu thuật Cute-Tech!

#### Màn 3.2: Game Bác Sĩ Chữa Lành Trái Tim (`doctorHeart` - Part 2)
Phong cách tương tác chạm/kéo trực tiếp giống các game **Bác Sĩ / Nha Sĩ / Nặn Mụn** cực đã tay, có khay dụng cụ ở đáy màn hình với 5 bước tuần tự (mỗi bước hoàn thành hiện 1 dòng tâm sự ngắn của bạn, giọng văn chuyển dần từ tấu hài sang chân thành):

1. **🔧 Dùng Nhíp (Gắp Gai Đen):** Chọn nhíp, chạm/kéo để nhổ từng chiếc gai đen & mảnh giáp vụn cắm trên 3 mảnh tim (có hiệu ứng giật nhẹ + tiếng "póc").
   - *Dòng tâm sự 1 (còn hơi đùa):* `"Gỡ hết mấy cái gai ngang bướng này ra cho đỡ chọc vô tay em bé..."`
2. **🧴 Dùng Bông / Kem Sữa Chua Phép Thuật (Lau Vết Xước):** Dùng ngón tay chà qua lại trên bề mặt tim để lau sạch vết muội đen và bụi bẩn (tạo bọt bong bóng lấp lánh siêu mượt).
   - *Dòng tâm sự 2 (dịu hơn):* `"Xịt miếng sữa chua phép thuật lau sạch mấy lúc hai đứa dỗi vớ vẩn nè."`
3. **🧩 Ghép 3 Mảnh Tim:** Kéo 3 mảnh đã sạch sẽ thả vào khung bóng mờ chính giữa để khớp thành trái tim nguyên vẹn.
   - *Dòng tâm sự 3 (ấm áp):* `"Mỗi mảnh đều có kỷ niệm của hai đứa mình, thiếu một chút cũng không đủ."`
4. **🩹 Dán Băng Keo Hồng (Vá Vết Nứt):** Chạm/kéo 3 miếng băng keo họa tiết Cua/Dê/Tim dán đè lên các đường nứt.
   - *Dòng tâm sự 4 (tâm sự thật):* `"Anh biết đôi khi anh hơi ngốc như con Dê vậy, nhưng lúc nào cũng muốn làm cục cưng cười."`
5. **💓 Truyền Nhịp Tim (Hold 3 Giây):** Đặt và **giữ ngón tay lên giữa trái tim trong 3 giây**. Nhịp tim đập dồn dập dần (sóng ánh sáng lan tỏa + rung nhẹ `navigator.vibrate` trên Android nếu hỗ trợ) → Bùng nổ ánh sáng hồng trắng + pháo hoa hạt tim → Trái tim hồi sinh rực rỡ hoàn toàn!

#### Màn 3.3: Ending — Phong Thư Tỏ Tình & Thành Tựu (`endingLetter`)
- Nhạc nền Lofi êm dịu vang lên (`musicLofi`).
- **Phong Bì Thư 3D/Glassmorphism** hiện ra giữa màn hình:
  - **Chạm lần 1:** Nắp phong bì mở ra, tờ thư nhô lên một nửa.
  - **Chạm lần 2:** Tờ thư rút hẳn ra mở toàn màn hình, cuộn đọc mượt mà.
- **Nội dung thư (Template sẵn để bạn tự chỉnh lại chữ cho đúng giọng mình):**
  - Mở đầu bựa nhẹ (nhắc chuyện Cự Giải vừa vất vả cho Dê ăn cỏ, nhặt đồ Dê ị ra để đi đánh Boss).
  - Đoạn giữa tâm sự thật lòng, gọi thân mật (bỏ — xem quy tắc gọi tên ở STYLE_GUIDE mục 3b).
  - Cuối thư là lời **Tỏ Tình chính thức** kèm hộp chọn tương tác:
    - Nút **[ Đồng ý làm người yêu anh nha ❤️ ]** → Bắn pháo hoa toàn màn hình + hiện thẻ chứng nhận *"Chính thức nhận nuôi con Dê Ma Kết!"* + ảnh kỷ niệm đẹp nhất.
    - Nút **[ Chê 😒 ]** → Mỗi lần bấm vào nút sẽ **nhảy chạy trốn sang chỗ khác + thu nhỏ dần + đổi chữ troll** (*"Ủa bấm nhầm hả?"*, *"Thử lại coi cục cưng"*, *"Nút này bị liệt rồi"*) cho tới khi biến mất!
- **Bảng Thành Tựu (Nút Cúp Vàng 🏆 góc dưới bên phải):**
  - Bấm vào mở panel hiển thị danh sách thành tựu (chưa mở khóa = xám, đã mở khóa = rực rỡ có mô tả bựa).

---

## 5. Hệ Thống Thành Tựu (Achievements)

Mỗi khi đạt điều kiện trong game, tự động hiện **Toast Notification** trượt từ trên xuống + phát `soundAchievement`:

| ID | Icon & Tên | Điều kiện mở khóa | Mô tả hài hước |
|---|---|---|---|
| `sniper` | 🎯 **Sniper** | Chạm vào tâm màn hình (bán kính 50px) 5 lần | *"Bấm giữa màn hình làm gì vậy trời, tính bắn tỉa ai?"* |
| `perfect` | 💯 **Perfect** | Hứng 10 rau/tim liên tiếp không hụt ở Màn 1.1 | *"Tay nhanh hơn não, xứng danh bé Bò ăn cỏ!"* |
| `speedrun` | ⚡ **Speedrun** | Hoàn thành Boss Phase 1 dưới 15 giây | *"Bắn gì mà gắt dữ vậy em bé, Boss chưa kịp đọc thoại!"* |
| `cat_mario` | 💀 **Nạn Nhân Cat Mario** | Dính bẫy vô hình 5 lần ở Màn 1.4 | *"Cú lừa kinh điển, có cay không cục cưng?"* |
| `snack_lover` | 🥛 **Tín Đồ Oreo & Sữa Chua** | Kích hoạt Storybook Hồi Phục ít nhất 1 lần | *"Đánh nhau cũng không quên nạp đường!"* |
| `click_god` | 🖱️ **Click God** | Tổng số lần chạm toàn game ≥ 100 | *"Màn hình điện thoại sắp thủng tới nơi rồi đó!"* |
| `patient` | 🧘 **Kiên Nhẫn** | Hoàn thành toàn bộ trò chơi | *"Kiên nhẫn với trò chơi sida này ✨"* |

---

## 6. Ghi Chú Bổ Sung Về Trải Nghiệm & Chất Lượng

- **Hiệu ứng phản hồi (Game Feel / Juice):** Mọi cú chạm đều nên có particle nhỏ hoặc scale bounce; đánh trúng Boss có hit-flash trắng 50ms + micro screen-shake; đổi màn có hiệu ứng chuyển cảnh mượt (fade/curtain) không bị giật trắng.
- **Tôn trọng trải nghiệm âm thanh Mobile:** Trình duyệt iOS/Android chặn autoplay cho tới khi người dùng chạm lần đầu → AudioManager chỉ bắt đầu phát nhạc nền sau cú chạm nút **Start**. Luôn có nút **Mute/Unmute (🔊/🔇)** nhỏ gọn ở góc trên bên phải xuyên suốt game.
