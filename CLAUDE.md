# Phan-rac
- Mục tiêu: web/PWA tra cứu và nhắc lịch phân loại rác quận Arakawa-ku (Tokyo). HTML/CSS/JS tĩnh, không build.
- Giao diện: tiếng Việt kèm từ khóa tiếng Nhật.
- Nguồn dữ liệu cố định: `arakawa-garbage-data.json`. Luôn dùng file này, KHÔNG fetch lại web của quận.
- File này lớn: grep tên món đồ hoặc khu cần tìm (mỗi bản ghi một dòng), đừng đọc cả file.
- App chạy bằng `data/arakawa.json` (lịch) và `data/items.js` (món đồ). Sửa dữ liệu thì sửa cả ở `arakawa-garbage-data.json` cho khớp.
- Chỉ sửa đúng file được yêu cầu. Không dùng `/dataviz`, không quét cả thư mục khi không cần.
- Logic: `core.js`. Giao diện: `app.js`, `styles.css`. Kiểm thử: `npm test`. Chạy thử: `npm start`.
