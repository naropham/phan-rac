# Phân rác Arakawa

PWA tĩnh: lịch thu gom rác theo từng số nhà ở 荒川区 và tra cứu cách phân loại bằng tiếng Việt, tiếng Nhật.

## Chạy và kiểm thử

Cần Node 20 trở lên, không phải cài thư viện nào.

    npm start    # http://localhost:5173
    npm test

## Đưa lên mạng

Chép `index.html`, `styles.css`, `app.js`, `core.js`, `art.js`, `street.js`, `sky.js`, `gl.js`, `qr.js`, `sheet.js`, `i18n.js`, `sw.js`, `manifest.webmanifest`, `data/`, `icons/`, `img/` lên một host tĩnh có HTTPS (GitHub Pages, Cloudflare Pages, Netlify). Không cần build. HTTPS là bắt buộc để cài app và dùng offline.

Sửa bất kỳ file nào của app thì chạy `npm run stamp` trước khi đưa lên. Lệnh này ghi mã phiên bản mới vào `sw.js`; thiếu nó thì máy người dùng vẫn giữ bản cũ. `npm test` báo nếu quên.

## Link, mã QR và tờ A4 cho toà nhà

Chọn địa chỉ ở mục Địa chỉ, nhập các ngày còn thiếu, rồi bấm "Xem và in tờ A4". Link có dạng `#nha=a/arakawa/2/3` hoặc `#nha=b/<mã toà nhà>`, kèm ngày tự nhập như `&cans=3`. Chỉ in sau khi trang đã có địa chỉ chính thức: đổi tên miền thì các tờ đã dán không dùng được nữa.

## Ngôn ngữ

Tiếng Việt là bản gốc, viết thẳng trong code qua hàm `_('...')`. Bản tiếng Anh và tiếng Nhật nằm trong `data/lang.js`, khóa là câu tiếng Việt. Thêm hoặc sửa câu nào thì sửa cả ở đó, `npm test` báo nếu thiếu.

## Ảnh 3D ở trang Hôm nay

`img/tokyo-tram.webp` là ảnh thật của Drivephotographer trên Wikimedia Commons, giấy phép CC0 (dùng tự do, kể cả thương mại): https://commons.wikimedia.org/wiki/File:Toden_Arakawa_Line.jpg. `img/tokyo-tram-depth.webp` là bản đồ chiều sâu làm riêng cho ảnh này: đỏ là độ gần, xanh lá là bầu trời, xanh dương là chỗ phát sáng ban đêm. Đổi ảnh thì phải làm lại bản đồ này và sửa vị trí đèn trong `street.js`.

## Cập nhật dữ liệu

- Lịch: tải CSV mới ở https://www.city.arakawa.tokyo.jp/portal/gomi/index.html và trang bảng ngày thu (`a025/recycle/shuushuubi/syusyubi.html`) vào `source/`, sửa tên file trong script `data` của `package.json` và ngày trong `tools/build-data.mjs`, chạy `npm run data` rồi `npm test`. Script dừng lại nếu gặp kiểu ngày lạ.
- Món đồ: sửa `data/items.js`, `mon_do` trong `arakawa-garbage-data.json` và tên tiếng Anh trong `data/lang.js`; `npm test` báo nếu lệch. Đặt `inferred: true` nếu trang quận không nêu đích danh món đó.
- Đổi ngày cập nhật hiển thị ở `about` trong `app.js` và cuối tờ A4 trong `sheet.js`.

## Điểm cần biết về dữ liệu

- CSV bản 15/12/2026 thiếu 東尾久7丁目. Lịch rác lấy từ bảng trên web, ngày tái chế để trống.
- Chung cư lớn ở 南千住: CSV và bảng web có chỗ khác nhau. Mục chọn theo tên toà nhà dùng bảng web.
- 西尾久8丁目44番 có hai dòng khác nhau trong CSV, app hiện cả hai.
- Lịch rác và nhựa được kiểm thử với bảng Tết trong あらかわ区報 No.1904 (15/12/2026 đến 17/1/2027).

## Nền theo mùa

`sky.js` vẽ nền 3D phía sau mọi trang: đông tuyết rơi, xuân cánh anh đào, hè bong bóng xà phòng (đom đóm khi máy bật nền tối), thu lá phong. Mùa lấy theo ngày hiện tại; trang Lịch lấy theo tháng đang xem. Màu ở `LOOK`, số hạt ở `COUNT`.
