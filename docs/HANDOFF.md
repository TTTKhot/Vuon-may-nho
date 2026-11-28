# HANDOFF — Vườn Mây Nhỏ (game tỏ tình Cua 🦀 & Dê 🐐) — trạng thái 2026-11-28 (sau chặng 4)

Đọc file này + `docs/STYLE_GUIDE.md` trước khi làm gì. `docs/GDD.md` là ý tưởng gốc; chỗ nào khác file này thì **file này thắng**.
Bản HANDOFF cũ ("Option B", 3 phong cách cho 3 hồi) đã bỏ — xem lại trong git `0b462aa` nếu cần.

## 1. Bối cảnh & mục tiêu (người dùng đã chốt)
- Quà tỏ tình chạy trên điện thoại cho Hồng Anh (Bò/Cua). Bạn ấy **ngồi cạnh** người làm khi chơi, là gamer tay nhanh.
- Tổng thời gian **tối đa ~15 phút**. Nhịp **chậm, có thời gian ngắm**, hiểu mình đang chơi gì. Không game over.
- Vấn đề của bản cũ (người dùng chê): đồ họa "phèn kiểu web 2015", lệch phong cách, chữ dài rối mắt, chuyển màn quá nhanh.
- Ảnh/video/câu đùa cá nhân: **chưa có**, người dùng sẽ tự lục. Một số câu đùa cũ trong `storyContent.js` thấy hay → được giữ.

## 2. Hướng v2 (áp cho mọi màn)
- Hình: sticker chibi đồng bộ với `crab_idle.png` (viền `#3d2326`, highlight, mặt có má hồng). Sprite mới là **SVG `public/assets/sprites/v2_*.svg`**, khai báo trong `AssetManager.js` (tự rasterize).
- Chữ: chỉ động từ / từ tượng thanh ngắn (`HỨNG!`, `BÙM!`) + số điểm. **Âm thanh meme thay chữ**: khe trong `src/config/soundSlots.js`, người dùng thả file `public/assets/sounds/meme/<khe>.mp3` (+ `_2`, `_3` để xoay vòng). Thiếu file → tiếng tổng hợp + log `[Audio]`.
- Khuôn mỗi chặng: `ChapterCard.showIntro` (động từ + mục tiêu ẩn "?" + bản đồ hành trình, chạm để bắt đầu) → 3 đợt tăng dần → **sự kiện bất ngờ** (kiểu mưa bom) → cao trào → `ChapterCard.showReward` (Cua đi tiếp trên bản đồ, chạm để đi tiếp).
- Juice bắt buộc: nhún/nghiêng/bẹp-giãn, bóng dưới đất, vật bay lên thanh có vệt sáng, số +N/-N rõ, rung + chớp đỏ khi dính bẫy.

## 3. Cấu trúc game mới (bản đồ hành trình 4 điểm trong `storyContent.journey`)
Start → **Hứng rau** (xong v2) → **Cà rốt 200IQ** (v2, chưa người thật chơi) → **Rình đêm** (gộp Rình trộm + Cat Mario, v2, chưa người thật chơi) → **Đút Dê** (v2, chưa người thật chơi) → Boss → Bác sĩ vá tim + Thư tỏ tình.
Bản đồ giờ có **5 điểm**: thêm `boss` (`v2_heart_dark`) ở cuối — hiện "?" tới khi thẻ thưởng chặng 4 lộ ra.

## 4. Màn Hứng rau — đã xong (bản mẫu chuẩn để nhân ra)
`src/scenes/act1/CatchVeggiesScene.js`, số cân bằng ở `BALANCE.catchVeggies` (`gameConfig.js`; **người dùng đã tự chỉnh**: 36 ô, bẫy dày hơn, mưa bom 7 làn khe 2, bom mưa -3, miễn thương 0,5s — chú thích trong file còn ghi số cũ, người dùng bảo để vậy).
Yêu cầu người dùng đã nêu và đã làm: đồ to, **giỏ chỉ trái-phải**, kích thước/tốc độ ngẫu nhiên, nhanh dần trong đợt, món "rơi vèo", 2 trận mưa bom phải né, điểm riêng từng món có nhãn trên vật (+3 Oreo, +2 sữa chua, -2 ớt, -3 đồng hồ, -5 bom), rổ chất rau theo mốc 5 ô, thanh 30+ ô xịn (màu hồng→đỏ→vàng, ô sáng lần lượt, số đếm, mốc kim cương).
Đo bằng bot né có trễ phản xạ (cấu hình trước khi người dùng chỉnh): 61–69s/ván `[lạc quan]`; người thật: chưa đo.

## 4b. Màn Cà rốt 200IQ — v2 (commit `8d5c826`, chưa người thật chơi)
`src/scenes/act1/Carrot200IQScene.js`, số ở `BALANCE.carrot200iq` (chỉ **thêm** khóa mới; số cũ giữ nguyên, `cloudsTapsNeeded` không còn dùng).
Người dùng chọn "Mức 1 – đủ 5 khóa" vì bản cũ quá dễ/ngắn. Nhổ được khi **đất còn ướt VÀ sâu không canh** (đang ăn/ngủ):
1. Cú lừa: nhổ bằng sức → thanh lên ~88% thì sâu kéo tụt về 20% (`HEHE!` + 1 câu thoại duy nhất lần đầu).
2. Mây rỗng: kéo xuống đất chỉ `PHÌ...`; phải giữ mây trên **ao** ~1s cho đầy nước rồi kéo vào đất → mưa.
3. Mặt trời đeo kính râm làm đất khô lại sau 7s (tia nắng + hơi nước); **dùng lại đám mây che mặt trời**.
4. Mồi: ớt → sâu bốc hỏa (thanh về 0), đồng hồ → sâu ngủ 4s rồi `DẬY!`, Oreo → sâu bỏ chốt. Đang ăn thì chê món mới (`Ứ!`).
5. Nhổ theo nhịp (vòng thu nhỏ khớp vạch, 6 nhịp, trượt -1). Tới nhịp 3 sâu ăn xong món ngon đầu và quay lại; **sữa chua giấu dưới chiếc lá** (lá không lộ manh mối — người dùng muốn tự đoán cho khó; chỉ thỉnh thoảng rung nhẹ, rung mạnh sau khi sâu quay lại).
Gợi ý chỉ bằng hình: phát sáng → bàn tay → tay mờ diễn mẫu đường kéo (theo thời gian kẹt `hintDelaySeconds + hintSteps` hoặc số lần sai `hintFails`).
Sprite mới: `v2_worm(_happy|_sleep|_angry)`, `v2_cloud_empty/full`, `v2_sun`, `v2_pond`, `v2_soil_dry/wet`, `v2_hole`, `v2_leaf`, `v2_tray`, `v2_carrot_200iq`, mồi không mặt `v2_{chili,clock,oreo,yogurt}_plain` (bản gốc có mặt vẫn dùng ở Hứng rau). Sửa tay trực tiếp file SVG.
Chỉnh đồ họa theo góp ý "rối mắt" (lựa chọn A): chỉ 4 nhân vật có mặt (Cua, cà rốt, sâu, mặt trời); nền mờ + nhạt; vùng sáng sau cà rốt; 3 mồi gom trên khay gỗ cạnh hang. Lựa chọn B cũng đã làm: viền đồ phụ `#7a5650` mỏng hơn; nền SVG riêng `v2_bg_carrot.svg` (trời, 2 lớp đồi, hàng rào ở 2 mép, cỏ) thay `bg_garden` — thiếu file thì tự lùi về `bg_garden` làm mờ.
Sâu gắn với gò đất (người dùng thấy sâu "không ăn nhập" với đất): hang là một lỗ trên **sườn phải gò** (`HOLE`, sprite `v2_hole` không viền đất riêng nên tự ăn màu gò). Khi sâu kéo tụt: sâu lặn xuống → ụ đất + vệt nứt chạy ngầm từ hang tới gốc cà rốt (`TUNNEL_SECONDS` 0,4s) → cà rốt mới giật xuống → sâu trồi lên cười. `AssetManager` có `SVG_RASTER_SIZE_BY_KEY` cho sprite vẽ to.
Khe âm thanh mới: 22 khe `ch2_*`, `carrot_*`, `worm_*`, `cloud_*`, `sun_*`, `bait_*`, `rhythm_*`, `leaf_reveal`, `soil_dry`.
Đo bằng bot (mô phỏng, `[lạc quan]`): biết lời giải 18,5s; mò sai theo kịch bản soạn sẵn 65s; bấm nhịp ẩu (±0,25s) phần nhịp 15–54 chạm, cả màn 27–72s. Ngồi yên 40s → gợi ý nấc 3. Người thật: **chưa biết** — rủi ro chính là kẹt ở khóa ao / che mặt trời.

## 4c. Chặng 3 Rình đêm — v2 bản "3 cảnh sân khấu + rượt" (commit `7422b39`, người dùng đã chơi thử, thấy ổn)
`src/scenes/act1/SneakTrekScene.js` (key `sneakTrek`), số ở `BALANCE.sneakTrek`, chữ ở `storyContent.act1.sneakTrek`. Hai màn cũ `SneakyFarmerScene`/`TrapMarioScene` đã xóa (Cat Mario cũ còn lỗi `transitioned` chưa khai báo); khối số `sneakyFarmer`/`trapMario` vẫn giữ.
Lịch sử quyết định: bản cuộn ngang đầu tiên bị chê "đồ họa chưa liên kết, chơi thiếu kịch tính, Dê xuất hiện khó hiểu" → người dùng chọn phương án A: mỗi cảnh trọn một màn hình, khó hơn, bẫy bựa, có leo cao; không cần làm rõ Bác đang làm gì (gamer chỉ nhìn đèn mà né).
- **Sân khấu giấy**: diềm rèm trên + rèm hai bên, sàn/ván/kiện rơm là giấy mép xé có bóng đổ, đồ trên que chống, vân giấy. Hết cảnh rèm kéo lại (nghỉ ngắm). Nhân vật là sticker viền trắng cắt bế.
- **Luật**: cử động trong vùng sáng → "!" + tim đập, quá `susSeconds` (0,3s) → BẮT, về checkpoint của cảnh; dừng kịp → "PHÙ!". Đứng yên an toàn (Cua hóa bụi), trừ ruộng nước (đứng yên vẫn gợn sóng). Mọi đồ giấy đổ bóng thật (tia từ đèn tới tâm Cua cắt hình chữ nhật của vật), kể cả ván, kiện rơm, quần áo, mây.
- **Cảnh 1 Chiều tà – Sân rơm**: lần soi đầu dàn dựng + quay chậm + "ĐỨNG IM!"; lần hai quét chậm + "NÚP BÓNG!" + bóng Cua mờ đi trong bóng đống rơm. Bụi cỏ biết đi (Dê Trộm đội bụi, chạy đúng lối ra nhưng bỏ qua ván giả). Ván giả trông như lối tắt.
- **Cảnh 2 Chạng vạng – Tháp rơm leo dọc**: Bác trên thang quét đèn lên xuống; ván sụp giữa tầng 2; bù nhìn phản bội; quần đùi phơi bay mất khi đèn bật lúc Cua núp sau nó; **khối tàng hình là lối lên duy nhất** (cụng đầu = choáng rơi xuống, đáp trên = lộ); Dê Trộm ngồi đỉnh gặm mũ bù nhìn, đá kiện rơm lăn qua ván P4 (đè = bẹp một nhịp).
- **Cảnh 3 Đêm – Ruộng nước**: Bác lội ruộng đi tuần cầm **đèn lồng** (luôn sáng, bóng dài kiểu múa rối bóng), định kỳ giơ đèn lên cao (sáng rộng, lộ cả mây thấp). Leo mây giấy di động; mây giữa **lật úp** nếu đứng quá 0,9s; mây ác vồ khi đứng ở bậc giữa chòi. Dê Trộm ló mặt nạ sau bông cải theo nhịp.
- **Dê Trộm cướp**: quay chậm, camera kéo sát, Dê ló mặt nạ trên ngọn bông cải, nói câu thoại, ngoạm rồi nhảy qua đầu Cua (~4s) → rèm → rượt.
- **Rượt**: cuộn ngang, đèn pha quét cả sân khấu; trúng Dê Trộm thì nó **đứng hình** (lần đầu quay chậm), tắt đèn còn lóa 0,75s → lao tới chạm. Dồn vào mép sân khấu thì nó **nhảy qua đầu chạy ngược** → bắt buộc dùng đèn. Dê Trộm ném vỏ chuối (dẫm = trượt vèo).
- **Dê Trộm ≠ Dê của Cua**: lông xám tím, mặt nạ đen, khăn đỏ chấm bi, sừng ngắn sẫm (`v2_thief_run/sit/bush`). Dê của Cua (kem, sừng vàng) giờ là SVG cho toàn game (`goat_lazy/eat/strain` → `v2_goat_*.svg`), chỉ ở bản đồ + màn Đút Dê.
- Gợi ý theo số lần dính cùng bẫy (`hintFails`): lộ bẫy → vòng chỗ nhảy → bóng Cua diễn mẫu.
- **Góp ý lần 5 (cảnh 3 "hơi dễ" + lỗi chạm bông cải lúc bị mây đen đánh vẫn qua màn)**: đã chặn — vào cảnh cướp thì dọn mọi mối nguy (mây ác về chỗ, xóa phân/kiện rơm, hết choáng) và mọi hàm bị đánh/bị bắt chỉ chạy khi đang chơi; bị đánh trước thì không vào cảnh cướp. Cảnh 3 khó hơn: **Bác nghe tiếng lội nước** (Cua cử động trong ruộng trong `hearRadius`) → quay về phía đó, rảo bước ×`hurryFactor`, nghe đủ `hearSeconds` là giơ đèn ngay; **Dê Trộm ló lên ném phân từ đỉnh chòi** khi Cua lên mây/bậc chòi (`thiefThrowEvery`, ló mặt báo trước 0,45s, không ném lúc Bác giơ đèn); mây lật cũng trôi qua lại; Bác giơ đèn dày hơn, sáng rộng hơn.
- **Góp ý lần 4 (cảnh 2 "soi theo nhịp dễ né, bẫy chưa đủ thách thức")**: Bác soi mỗi lượt một kiểu (`scanPatterns`): quét thường / quét xong **quay lại liền** ngược chiều không báo / **dò từng tầng** (giật tới từng tầng, soi `stepHold`s) / **chớp đèn** (`snapChance`: chỉ giật tay 0,4s rồi rọi thẳng chỗ Cua). **Đèn lồng giấy con lắc** giữa tháp luôn sáng (`room.lamp`): bóng các tầng ván quét qua lại theo nhịp lắc; ánh sáng giờ gộp nhiều nguồn bằng một mặt nạ (`maskCv`). **Gà mái ngủ** trên tầng 1 và tầng 3 (`room.hens`): đi bộ sát ~0,15s (không phải cú đáp) → "TÁC TÁC!" → Bác soi ngay chỗ gà; kiện rơm lăn trúng gà cũng làm gà kêu. Gà tầng 1 buộc đi đường vòng: nửa trái ván tầng 2 → nhảy qua ván sụp. Bot biết sẵn đường (không canh đèn lồng) qua cảnh 2 mất 9–86s, bị bắt 1–9 lần `[lạc quan]` → có thể đang quá khó, chỉnh `poopEvery`, `snapChance`, `scanPatterns`, `room.lamp.r` sau khi người thật chơi.
- **Góp ý lần 3 (đã sửa)**: lối ra có dấu (cửa/ô sáng + mũi tên giấy nảy). Mỗi cảnh chỉ còn checkpoint ở chỗ xuất phát (rượt: 2). Dính bẫy giờ **hất văng + choáng ~1s (sao xoay) + Bác soi ngay về phía tiếng động** (văng giữa đèn = bị bắt); sau mỗi lần dính có ~0,6s miễn bẫy để không bị khóa choáng. **Dê Trộm ị vào mặt** (cảnh 2 khi Cua ở tầng 1–2; tầng 3–4 thì đá kiện rơm; rượt: xen kẽ với vỏ chuối): "BỦM!", màn hình dính bẩn, văng ra. Dê Trộm không giở trò lúc Bác đang soi (đứng yên né đèn vẫn đúng). Rượt: bỏ khóa đèn vào Dê Trộm — chỉ đứng hình khi đèn đang rọi trúng + lóa 0,6s, rồi quen đèn 2,5s → phải áp sát sẵn; bot "đứng chờ xa rồi chạy lại" 0/3 lần thắng trong 90s, bot chủ động thắng sau 19–31s `[lạc quan]`.
- Sprite chặng 3: `v2_farmer(_alert)`, `v2_broccoli_gold`, `v2_thief_*`, `v2_paper_{bush,hay,scarecrow,cloud,cloud_evil,tower,shirt,pants,peel}`. Khe âm thanh chặng 3 trong `soundSlots.js` (mục "Chặng 3").
Đo bằng bot biết lời giải (mô phỏng `engine.update(1/60)`, `[lạc quan]`): cảnh 1 ~13s, cảnh 2 5–12s, cảnh 3 8–12s, rượt 9–26s; cả luồng có thẻ (Cà rốt → chặng 3 → Đút Dê) ~56s mô phỏng. Người thật: **chưa biết** (sẽ lâu hơn nhiều vì phải tìm lối, dính bẫy). Kiểm thử khi pane ẩn: chụp canvas bằng `toDataURL` gửi về server nhỏ trong scratchpad.

## 4d. Chặng 4 Đút Dê — TRUYỆN TRANH TƯƠNG TÁC (hướng A, commit `15866bb`, chưa người thật chơi)
`src/scenes/act1/FeedGoatStoryScene.js` (key `feedGoatStory`), số ở `BALANCE.feedGoat`, chữ ở `storyContent.act1.feedGoatStory` (bản storybook cũ giữ trong `legacy`). Luồng: chặng 3 → thẻ chặng 4 (`chapterIndex: 3`) → 3 trang chơi + 1 trang lắp súng → `showReward` (súng MK-1) → **Boss** (giữ như cũ).
Lịch sử: bản "Mức 2" (một màn hình, ná + xoa bụng vòng tròn) bị chê "hơi dễ, nhàm, juice chưa mạnh, đồ họa chưa tới — muốn interactive storybook" → người dùng chọn **A: truyện tranh tương tác**, yêu cầu thêm "dễ hiểu, rõ đối tượng" + "lắp súng có thao tác rõ". Bản Mức 2 lưu ở scratchpad phiên (không trong repo).
- **Chất liệu = cuốn truyện tranh**: giấy kem có vân + gáy sách, khung viền mực (vẽ dần khi trang mới hiện), chấm bán sắc, chữ tượng thanh trong khung nổ kiểu manga, khung cận cảnh bật ra (ăn `ỰC!`, nhổ `PHỤT!`, phun lửa `PHỪNG!`, khoe linh kiện `BỦM!`), **người chơi tự lật trang** (góc trang cong + tay mờ vuốt). Mỗi trang = 1 khung chính (chuồng Dê) + 1 khung khay món ở dưới + ô tiêu đề (Cua · 3 linh kiện · súng).
- **Khung là không gian (luật)**: chạm món ở khung khay → món bay qua rãnh vào ná; món bị thổi/nhổ ngược lao ra khỏi khung vào "ống kính"; Dê Trộm ngồi khung riêng thò cần câu qua viền; khói rắm tràn khỏi khung; cao trào phát bắn thử **xé toạc trang** lộ Trái Tim Hắc Hóa.
- **Hơi thở Dê** (giữ từ bản trước, vẽ lại kiểu truyện): hít = nét gió xanh cuộn vào mồm có mũi tên; thở = luồng hơi đỏ lượn sóng + bong bóng mũi; nghỉ = `Z z`, mồm khép. Cú ném đầu tiên luôn bị thổi ngược (dạy luật).
- **Giấc mơ của Dê** (mới, tư duy): bong bóng suy nghĩ hiện món Dê muốn, có cung đếm giờ, rung báo trước khi đổi (`dreamPeriod` 0 / 4,2 / 3,0s). Đút sai → `PHỤT!` nhổ trúng Cua + `Ợ!` mất 1 món đã ăn. Ớt (bẫy, trang 2–3) → Dê phun lửa cháy đen Cua + mất 1 món. Cà Rốt 200IQ bay ngược trái–phải. Cần `feeds` 3/2/2 món đúng.
- **Bụng Dê** (thay xoa vòng tròn): cận cảnh bụng, đẩy cục linh kiện theo ống ruột tới cửa ra (ngôi sao); ruột ngoằn ngoèo dần (`GUT_PATHS`). Lệch ống quá `gutTolerance` hoặc đẩy nhanh hơn `gutMaxSpeed` (đo quãng tiến thật trong 0,3s, rung tay không tính) liên tục `tickleSeconds` → Dê nhột đạp `BỐP!`, tụt 35% đường; mỗi lần bị đạp ngưỡng tốc độ nới 12% (tối đa +40%). Khung mặt Dê nhỏ ở góc báo nhột.
- Trang 3: rắm thần + Dê lăn sang phải + khung Dê Trộm câu trộm (dính = cướp, ném phân, màn bẩn). Tim đen ló ở cửa sổ sau trang 1 và 2; Dê Trộm ló từ mép khung trang 1–2.
- **Trang cuối – bản vẽ lắp súng** (thao tác rõ từng bước, mỗi bước 1 động từ to + tay mờ diễn mẫu): `ĐẶT!` kéo thân từ khay vào ô sáng → `VẶN!` vẽ vòng quanh con ốc 2 vòng → `ĐẶT!` nòng → `ĐẨY!` vuốt **nhanh** sang trái (kéo chậm thì nòng bật lại) → `ĐẶT!` lõi tim → `NẠP!` giữ 1,4s (thả sớm thì tụt) → `BẮN!` chạm → tia tim → `XOẠC!` xé trang → `THÌNH!` ×2 → thẻ thưởng.
- Juice: khựng hình (hit-stop) khi trúng/bị đánh/lắp khớp, rung khung, khung cận, món lao vào ống kính, vệt sáng linh kiện bay lên ô.
- Gợi ý (`hintFails` 2/4/6 lần trượt trong trang): vòng nhịp quanh mồm + món đúng giấc mơ trên khay sáng lên → đường bay đầy đủ → tay mờ diễn mẫu cú kéo + vòng "thả ngay". Tay mờ cũng hiện lần đầu mỗi động tác hoặc khi đứng yên.
- Sprite mới (từ bản trước, vẫn dùng): `v2_goat_inhale/exhale/giggle`, `v2_gun_body/barrel/core/full` (khóa `gun_*` trỏ SVG → Boss đổi theo, Boss vẽ súng giữ tỉ lệ 3:2), `v2_heart_dark`, nền `v2_bg_goatpen.svg` (vẽ lệch lên 44px trong khung chính). Khe âm thanh chặng 4: 33 khe (thêm `tray_pick`, `dream_switch`, `goat_spit/burp/fire`, `page_turn`, `ink_in`, `screw_turn`, `barrel_ram`, `core_charge`, `gun_fire`, `page_rip`).
Đo bằng bot (mô phỏng `engine.update(1/60)`, gọi thẳng `_onDown/_onMove/_onUp`, `[lạc quan]` vì bot biết lực kéo lý tưởng): biết lời giải 61s; canh nhịp + lệch tay ±10px + trễ 0,3s + rung ±10px khi đẩy ruột 61–65s; bắn bừa không canh nhịp, chọn món bừa 231s (bị hất 56 lần, dính câu 10). Đẩy ruột: rung ±25–30px vẫn qua; đẩy cố định 280px/s qua màn 72s (bị đạp 1 lần nhờ trợ giúp nới ngưỡng); đẩy cố định 400px/s vẫn kẹt ở trang 3 (trần 364px/s) — người thật phải chậm lại. Kéo nòng chậm bị bật lại đúng ý. Đã sửa lỗi chạm trong lúc khựng hình bị nuốt. Người thật: **chưa biết** — rủi ro: dò lực kéo khi chỉ có 4 chấm, đọc giấc mơ + nhịp thở cùng lúc ở trang 3 (khói che), ngưỡng đẩy ruột 260px/s có thể chặt với người chơi tay nhanh.

## 5. Việc tiếp theo (thứ tự đề xuất)
1. Người dùng chơi thử Hứng rau **và Cà rốt** trên điện thoại thật (đóng vai người chưa biết lời giải), chỉnh `BALANCE.carrot200iq`.
2. Thả file âm thanh meme cho các khe chặng 2 (xem `idea` trong `soundSlots.js`).
3. Chơi thử chặng 3 và **chặng 4** trên điện thoại thật; chỉnh `BALANCE.sneakTrek`, `BALANCE.feedGoat` (nhịp thở, giấc mơ `dreamPeriod`, `gutMaxSpeed`, móc câu); thả âm thanh cho khe chặng 3–4 (có sẵn `khoan_tu_tu.wav` cho khe `goat_strain`).
4. **Đang làm tiếp: Boss** (`src/scenes/act2/BossFightScene.js`, còn đồ họa cũ, lệch phong cách khi chuyển từ chặng 4 sang). Người dùng muốn **xác định lại ý tưởng + đồ họa trước khi code**. Điểm nối đã có: súng MK-1 (`gun_full` SVG), Trái Tim Hắc Hóa (`v2_heart_dark`) đã cài ở chặng 4 (cửa sổ ×2 + xé trang), điểm `boss` cuối bản đồ hành trình.
5. Bác sĩ / Thư theo v2. Thu thập ảnh/video cá nhân rồi gắn vào `public/media-manifest.json`.

## 6. Cách chạy & kiểm
- `npm.cmd run dev` → `http://localhost:5173/?dev=1&scene=catchVeggies` (`?dev=1` hiện menu nhảy màn và gắn `window.__app`).
- Pane trình duyệt của app bị ẩn thì `requestAnimationFrame` đứng: mô phỏng bằng `__app.engine.update(1/60)` trong vòng lặp + bot đặt `scene.crab.targetX`.
- Cổng 5173 bận (phiên khác) → `.claude/launch.json` có `game-dev-2` chạy cổng 5174.
- Build: `npm.cmd run build`. Chặng 4 (truyện tranh): `15866bb`. Chặng 3: `7422b39`. Cà rốt v2: `8d5c826`; Hứng rau v2: `26aec45`; baseline `0b462aa`.
