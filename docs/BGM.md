# BGM — cấu hình và kiểm thử

Bộ hiện có gồm **11 MP3** người dùng gửi. `soft_and_lovely.mp3` được người dùng đồng ý dùng cho Đút Dê. Không tạo thêm bài thứ 12. Đã thay và xóa ba WAV tạm `lofi_bgm.wav`, `act1_bgm.wav`, `boss_bgm.wav`.

## Bảng nhạc và âm lượng

Chỉnh `volume` (0..1) trong **`src/config/bgmTracks.js`**, rồi reload game. Đây là gain trước fade/ducking, không cần sửa scene hay MP3.

| ID | File trong `public/assets/sounds/bgm/` | Màn / giai đoạn | Volume |
|---|---|---|---:|
| `bgm_00_intro` | `intro.mp3` | Mở đầu | 0.30 |
| `bgm_01_veggie` | `veggie.mp3` | Hứng rau | 0.32 |
| `bgm_02_puzzle` | `puzzle.mp3` | Cà rốt 200IQ | 0.28 |
| `bgm_03_sneak` | `stealth.mp3` | Rình đêm, rượt Dê Trộm | 0.30 |
| `bgm_04_feed` | `soft_and_lovely.mp3` | Đút Dê | 0.28 |
| `bgm_05_boss_p1` | `phase_1.mp3` | Boss intro + P1 | 0.34 |
| `bgm_06_boss_p2` | `phase_2.mp3` | Boss P2 + giành súng | 0.32 |
| `bgm_07_boss_p3` | `phase_3.mp3` | Boss P3, tiếp tục sau thắng giả | 0.34 |
| `bgm_08_boss_last` | `last_phase.mp3` | Boss kiệt sức + kết liễu + outro | 0.27 |
| `bgm_09_scrapbook` | `scrapbook.mp3` | Sổ vá tim, mọi `start` state | 0.26 |
| `bgm_10_confess` | `confession.mp3` | Phong bì, quay sang bên cạnh, đồng ý | **0.14** |

Trong lúc xem video thư: **không BGM**. Dừng đồng bộ trước `video.play()` để vẫn giữ quyền phát có tiếng từ cú chạm. HUD mute áp dụng cả video; ẩn tab thì tạm dừng video, lật thư/thoát scene thì hủy việc tự tiếp tục video.

`BGM_MIX` trong cùng file chỉnh fade-out 0.5s, fade-in 0.65s, voice duck 30%, heal 28%, đoạn diễn Boss 40%, rượt ×1.13 và ngưỡng nhạc lúc giữ tim 8%. Âm lượng hiệu dụng = volume × fade × các mức scene × duck giọng. Khi giữ tim, nhạc giảm theo tiến độ giữ; thả tay thì hồi theo tiến độ giảm. Khi chuyển scene, các mức riêng của scene được dọn.

## Vòng đời mobile

- Một `HTMLAudioElement` được tái sử dụng, `preload="none"`; **không có URL BGM trên element trước lần tương tác đầu tiên**. Không probe cả bảng, không `fetch`/`decodeAudioData` BGM, không cache AudioBuffer.
- Đổi bài: fade-out → pause + xóa `src` + `load()` hủy buffer/request cũ → gán bài mới → play + fade-in. Không giữ hai bài để crossfade. Không preload bài kế tiếp.
- Web Audio `MediaElementAudioSourceNode` + `GainNode` chỉ điều khiển gain của stream (cần cho Safari iOS). Nếu không có Web Audio thì dùng volume của element.
- Mute/ẩn tab giữ vị trí bài hiện tại. Đổi scene khi đang mute/ẩn tab chỉ ghi nhận bài mới, chưa tải. Unmute/hiện tab phát bài mới nhất; nếu trình duyệt chặn, cú chạm tiếp theo thử lại.
- Thiếu/hỏng MP3: một cảnh báo nhẹ `[Audio] BGM ...`, giải phóng nguồn, tiếp tục im lặng. Không thử liên tục hay quay về WAV cũ. Sau khi sửa file, reload để thử lại.
- Alias `musicLofi`, `musicAct1`, `musicBoss` vẫn nhận từ console/công cụ cũ; scene trong game dùng ID mới.

## Kiểm nhanh

Chạy `npm run dev`, mở `http://localhost:5173/?dev=1` (Windows có thể dùng `npm.cmd`).

1. DevTools trình duyệt → Network → lọc `/sounds/bgm/`, bật Disable cache rồi reload: **0 request BGM trước cú chạm**. Chạm game hoặc menu DEV: chỉ bài mở đầu được tải. Qua màn mới mới có request bài đó.
2. Menu **DEV SCENES**: thử bốn chặng, bốn nút Boss; nghe fade khi đổi bài. Console xem `__app.audio.getBgmReport()` (`requested`, `loaded`, `rate`, `levels`, `ducking`, `failed`).
3. Nhảy các state bằng console, mỗi lệnh chạy riêng:

   ```js
   await __app.scenes.goTo('bossFight', { start: 'p2' });
   // start: intro | p1 | p2 | tug | p3 | finish
   // Hoặc { startPhase: 1 | 2 | 3 | 4 }
   await __app.scenes.goTo('doctorHeart', { start: 'hold' });
   // start: assemble | snatch | tape | hold
   ```

4. Boss P2 → menu **Heal Oreo**: nhạc P2 vẫn chạy nhỏ. Hoàn tất heal để nghe hồi volume; hoặc console `__app.scenes.popOverlay({ healed: true })`. Thử `__app.audio.playSlot('boss_line_block')` trong tab heal để kiểm tra hai mức giảm cùng hoạt động (chưa có meme thật thì dùng synth).
5. Rình đêm: chơi tới rượt, `rate` phải là `1.13`; sang màn khác trở về `1`. Có thể kiểm nhanh bằng `__app.scenes.currentScene._startChase(); __app.scenes.currentScene.phase = 'chase'` khi đang ở Rình đêm.
6. Sổ vá tim `{ start: 'hold' }`: giữ tim, nhạc giảm theo tiến độ; thả sớm thì hồi dần. Tiếng tim và `THÌNH!` nổi lên.
7. Bấm loa khi đang nghe/đang fade; chuyển màn khi mute rồi unmute. Ẩn tab hoặc chuyển app 5–10s, trở lại: không phát chồng bài, không mất trạng thái mute. Kiểm thêm trên điện thoại thật.
8. Thư: dùng `letter.mp4` cá nhân theo manifest, mở phong bì → BGM dừng trước tiếng video; nút loa điều khiển tiếng video. Lật thư → `confession.mp3` nhỏ; đổi scene khi video đang chạy → video dừng hẳn.
9. Network Request blocking: chặn `*puzzle.mp3*`, vào Cà rốt: một cảnh báo `[Audio]`, game vẫn chơi; vào màn khác vẫn có nhạc. Bỏ chặn và reload để thử lại.

Kiểm tự động: `node --test tests/audio-manager.test.js` và `npm run build`. Các test Node dùng media giả để ép lỗi autoplay, lỗi file, Promise đến muộn, mute/visibility và ducking. Kiểm trình duyệt dùng MP3 thật; chất lượng nghe/volume trên loa điện thoại vẫn cần người dùng cân lại.

## Kết quả kiểm tra lần tích hợp

- 13/13 test Node qua; production build và `git diff --check` qua.
- Chromium với viewport mobile, chính sách autoplay yêu cầu gesture: khởi động không request BGM; cú chạm đầu chỉ tải intro; đủ 11 MP3 phát được theo scene.
- Đã kiểm mọi Boss `start`/`startPhase`, mọi Scrapbook `start`, heal giữ vị trí bài, rate rượt và reset, mute/visibility, tiến độ giữ tim.
- Video thử có tiếng: chạm mở phong bì, BGM dừng hẳn, HUD mute, visibility, lật thư và giải phóng video khi đổi scene. Đồng thời sửa lá thư ẩn bắt chạm khiến không mở được phong bì ở giữa màn.
- Chặn MP3 bằng HTTP 404: đúng một cảnh báo, giải phóng nguồn, scene kế tiếp phát nhạc bình thường; không có lỗi JavaScript trong lượt kiểm trình duyệt.
- Chưa kiểm loa/autoplay trên điện thoại thật hoặc `letter.mp4` cá nhân; video kiểm là fixture tổng hợp.
