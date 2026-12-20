# MinhDucStudio — Trình dựng video mã nguồn mở 🇻🇳 / Open-source video editor 🇬🇧

MinhDucStudio là trình dựng video song ngữ **Tiếng Việt / English**, dễ hiểu, dễ dùng, chạy trên Windows, macOS, Linux và trình duyệt.

| Tính năng | Chi tiết |
|---|---|
| Song ngữ | Chuyển Việt ⇄ Anh ngay trong app |
| Timeline nhiều track | Video V1/V2 (lồng hình), chữ, nhạc A1/A2; kéo thả, cắt, trim, hít, nhân bản, hoàn tác/làm lại |
| Hiệu ứng | 7 bộ lọc nhanh, sáng/tương phản/bão hoà/sắc độ/trắng đen/sepia/mờ/viền tối, Ken Burns, xoay, phóng |
| Chuyển cảnh | Mờ dần, trượt trái/phải/lên, phóng, nhoè |
| Chữ & font tiếng Việt | 10 font có dấu đầy đủ + nhúng font riêng (.ttf/.otf/.woff); viền, bóng, nền, 4 hiệu ứng chữ |
| Nhạc | Âm lượng tới 200%, fade vào/ra, tốc độ, tắt tiếng track |
| Thư mục thông minh | Tự phân loại Video/Nhạc/Ảnh/Font/Chưa dùng/Mới nhập + thư mục riêng, tìm kiếm |
| Tạm dừng / làm tiếp | Tự lưu liên tục, mở lại đúng chỗ; trạng thái Đang làm/Hoàn thành; sao lưu `.vsproj` |
| Nhập | Mọi định dạng: MP4, MOV, MKV, AVI, FLV, WMV, MTS, WebM, MP3, WAV, FLAC, AAC, ảnh… (bản desktop tự chuyển đổi) |
| Xuất | MP4, MOV, ProRes, MKV, WebM, AVI, GIF, MP3, WAV, M4A; preset YouTube 720p/1080p/4K, Shorts/TikTok/Reels, Instagram, Facebook |
| Đăng YouTube | Đăng thẳng từ app (YouTube Data API v3) |
| Tự cập nhật | Tải bản mới từ GitHub Releases, bấm "Khởi động lại" là xong — không cài lại |
| Mã kích hoạt | Yêu cầu nhập mã ở lần đầu sử dụng |
| Hướng dẫn | Nút ❔ trong app + [docs/HUONG-DAN.md](docs/HUONG-DAN.md) / [docs/GUIDE-EN.md](docs/GUIDE-EN.md) |

## Chạy thử nhanh (bản web)
Mở `app/index.html` bằng Chrome hoặc Edge. Bản web chỉ xuất được MP4/WebM; bản desktop xuất được mọi định dạng.

## Chạy bản desktop từ mã nguồn
Cần cài [Node.js 20+](https://nodejs.org).
```bash
npm install     # cài Electron, FFmpeg, font tiếng Việt
npm start       # mở ứng dụng
npm run build   # tạo bộ cài cho máy hiện tại (thư mục dist/)
```

## Đưa lên GitHub và bật tự cập nhật
1. Tạo repository mới tên `vstudio` trên GitHub.
2. Trong `package.json`, thay **cả 3 chỗ** `sdboy4452caidau` bằng tên tài khoản GitHub của bạn.
3. Đẩy code lên:
   ```bash
   git init && git add . && git commit -m "MinhDucStudio 1.0.0"
   git branch -M main
   git remote add origin https://github.com/<tên-bạn>/vstudio.git
   git push -u origin main
   ```
4. Phát hành bản đầu tiên:
   ```bash
   git tag v1.0.0 && git push --tags
   ```
   GitHub Actions (`.github/workflows/release.yml`) sẽ tạo bộ cài Windows (`.exe`), macOS (`.dmg`) và Linux (`.AppImage`), rồi đăng vào mục **Releases**.
5. **Ra bản mới:** sửa code, rồi chạy `npm version patch` (1.0.0 → 1.0.1) và `git push --follow-tags`. Các máy đã cài MinhDucStudio sẽ tự tải bản mới và hiện nút **Khởi động lại để cập nhật**.
6. *(Tuỳ chọn)* Bản web: vào **Settings → Pages → Source: GitHub Actions**. Mỗi lần đẩy lên `main`, bản web tại `https://<tên-bạn>.github.io/Vistudio/` được cập nhật.

> **macOS:** Apple chỉ cho tự cập nhật với ứng dụng đã ký số (cần Apple Developer ID). Windows và Linux tự cập nhật được không cần ký; Windows có thể hiện cảnh báo SmartScreen lần đầu cài.

## Đăng YouTube (một lần thiết lập)
1. Vào [Google Cloud Console](https://console.cloud.google.com/), tạo project, bật **YouTube Data API v3**.
2. Tạo **OAuth client ID** loại **Desktop app** (thêm tài khoản của bạn vào *Test users* trên màn hình đồng ý OAuth).
3. Trong MinhDucStudio: Xuất video → **Đăng lên YouTube** → dán Client ID / Secret. Trình duyệt mở để bạn đăng nhập Google; MinhDucStudio không bao giờ thấy mật khẩu của bạn.

## Mã kích hoạt
Mã được kiểm tra bằng giá trị băm trong `app/index.html` (hằng `ACT_HASH`), mã gốc không nằm trong mã nguồn. Vì mã nguồn công khai, đây chỉ là lớp khoá cơ bản. Nếu cần chống bẻ khoá thật sự, hãy kiểm tra mã trên một máy chủ riêng.

## Bản quyền
Mã nguồn MinhDucStudio: giấy phép **MIT** (xem `LICENSE`). Thư viện bên thứ ba đều là mã nguồn mở hợp pháp, xem `THIRD_PARTY_LICENSES.md`. FFmpeg chạy như một chương trình riêng (giấy phép GPL), không trộn vào mã MinhDucStudio.

---

## English
MinhDucStudio is a bilingual (Vietnamese/English) open-source video editor for Windows, macOS, Linux and the browser. It offers a multi-track timeline, effects and transitions, Vietnamese-ready fonts and custom font embedding, music tools, smart folders, autosave/resume, import and export of all common formats through FFmpeg, direct YouTube upload, GitHub-based auto-update, activation code gating and a built-in guide.

```bash
npm install && npm start      # run
npm run build                 # build installer
git tag v1.0.1 && git push --tags   # publish an update (installed apps update themselves)
```
Replace `sdboy4452caidau` in `package.json` before releasing.
