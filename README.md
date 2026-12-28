# Phân rác Arakawa

PWA tĩnh: lịch thu gom rác theo từng số nhà ở 荒川区 và tra cứu cách phân loại bằng tiếng Việt, tiếng Nhật.

## Chạy và kiểm thử

Cần Node 20 trở lên, không phải cài thư viện nào.

    npm start    # http://localhost:5173
    npm test

## Đưa lên mạng

Chép `index.html`, `styles.css`, `app.js`, `core.js`, `art.js`, `sw.js`, `manifest.webmanifest`, `data/`, `icons/` lên một host tĩnh có HTTPS (GitHub Pages, Cloudflare Pages, Netlify). Không cần build. HTTPS là bắt buộc để cài app và dùng offline.

## Cập nhật dữ liệu

- Lịch: tải CSV mới ở https://www.city.arakawa.tokyo.jp/portal/gomi/index.html và trang bảng ngày thu (`a025/recycle/shuushuubi/syusyubi.html`) vào `source/`, sửa tên file trong script `data` của `package.json` và ngày trong `tools/build-data.mjs`, chạy `npm run data` rồi `npm test`. Script dừng lại nếu gặp kiểu ngày lạ.
- Món đồ: sửa `data/items.js`. Đặt `inferred: true` nếu trang quận không nêu đích danh món đó.
- Đổi ngày cập nhật hiển thị ở cuối `viewAddress` trong `app.js`.

## Điểm cần biết về dữ liệu

- CSV bản 15/12/2026 thiếu 東尾久7丁目. Lịch rác lấy từ bảng trên web, ngày tái chế để trống.
- Chung cư lớn ở 南千住: CSV và bảng web có chỗ khác nhau. Mục chọn theo tên toà nhà dùng bảng web.
- 西尾久8丁目44番 có hai dòng khác nhau trong CSV, app hiện cả hai.
- Lịch rác và nhựa được kiểm thử với bảng Tết trong あらかわ区報 No.1904 (15/12/2026 đến 17/1/2027).
