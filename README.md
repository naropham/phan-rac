# Phân rác Arakawa · 荒川区ごみ分別

Ứng dụng web giúp người Việt ở quận Arakawa (荒川区, Tokyo) biết hôm nay vứt rác gì và món đồ nào thuộc loại nào. Lịch thu gom tính đến từng số nhà. Giao diện có tiếng Việt, tiếng Anh và tiếng Nhật.

**Dùng ngay:** https://naropham.github.io/phan-rac/

*A free, offline-ready garbage calendar and sorting guide for Arakawa City, Tokyo, in Vietnamese, English and Japanese.*

> Đây là dự án cá nhân, không phải trang của quận. Nếu lịch ở đây khác với bảng ở điểm rác, hãy theo bảng ở điểm rác.

## Mục lục

- [Tính năng](#tính-năng)
- [Bắt đầu](#bắt-đầu)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [Cách hoạt động](#cách-hoạt-động)
- [Dữ liệu](#dữ-liệu)
- [Đưa lên mạng](#đưa-lên-mạng)
- [Quyền riêng tư](#quyền-riêng-tư)
- [Nguồn và giấy phép](#nguồn-và-giấy-phép)

## Tính năng

| Trang | Làm được gì |
|---|---|
| **Hôm nay** | Loại rác cần vứt hôm nay và ngày mai, 7 ngày tới, lượt thu gần nhất của từng loại |
| **Tra cứu** | Tìm trong 167 món đồ bằng tiếng Việt (có hoặc không dấu), tiếng Anh hoặc tiếng Nhật, hoặc xem theo 10 nhóm |
| **Lịch** | Lịch theo tháng; tải file `.ics` để ứng dụng Lịch trên điện thoại tự nhắc trong 12 tháng |
| **Địa chỉ** | Chọn trên bản đồ, dán địa chỉ, chọn chung cư theo tên hoặc tự nhập ngày thu |

Ngoài ra:

- **Link, mã QR và tờ A4 cho toà nhà:** người thuê quét mã là thấy đúng lịch của nơi mình ở.
- **Dùng không cần mạng:** cài được vào màn hình chính như một ứng dụng (PWA).
- **Kỳ nghỉ Tết:** lịch tự bỏ các ngày 31/12 đến 3/1, khi quận không thu rác.
- **Nền theo mùa và ảnh 3D:** tự đứng yên khi máy bật "giảm chuyển động".

## Bắt đầu

Cần [Node.js](https://nodejs.org/) 20 trở lên. Dự án không dùng thư viện ngoài nên không cần `npm install`.

```sh
git clone https://github.com/naropham/phan-rac.git
cd phan-rac
npm start
```

Mở http://localhost:5173. Muốn dùng cổng khác thì đặt biến môi trường `PORT`.

| Lệnh | Công dụng |
|---|---|
| `npm start` | Chạy máy chủ thử trên máy |
| `npm test` | Chạy toàn bộ kiểm thử |
| `npm run stamp` | Ghi mã phiên bản mới vào `sw.js`; chạy sau mỗi lần sửa file của app |
| `npm run data` | Tạo lại `data/arakawa.json` từ các file trong `source/` |

## Cấu trúc dự án

HTML, CSS và JavaScript (ES modules) thuần, không có bước build.

```text
index.html                  Khung trang
app.js, styles.css          Giao diện, điều hướng và thao tác
core.js                     Logic: lịch, địa chỉ, tìm kiếm, link toà nhà, file .ics
i18n.js                     Đổi ngôn ngữ, định dạng ngày
art.js                      Biểu tượng, tranh SVG và bản đồ các khu
street.js, sky.js, gl.js    Ảnh phố 3D, nền theo mùa và hàm WebGL dùng chung
qr.js, sheet.js             Tạo mã QR và tờ A4
sw.js                       Service worker: lưu bản dùng offline
manifest.webmanifest        Thông tin cài đặt PWA
data/arakawa.json           Lịch thu gom theo địa chỉ
data/items.js               Món đồ, nhóm rác và trang nguồn
data/lang.js                Bản dịch tiếng Anh và tiếng Nhật
arakawa-garbage-data.json   Bộ dữ liệu tham chiếu, đối chiếu khi kiểm thử
source/                     File gốc tải từ trang của quận
tools/                      Máy chủ thử, đóng mã phiên bản, chuyển đổi dữ liệu
tests/                      Kiểm thử
icons/, img/                Biểu tượng app và ảnh
```

## Cách hoạt động

### Phiên bản và chế độ offline

`sw.js` lưu trọn bộ file của từng phiên bản và phục vụ từ bộ đó, nên không trộn file cũ với file mới. Mã phiên bản tính từ nội dung các file.

- Sửa file của app thì chạy `npm run stamp`. Thiếu bước này, máy người dùng vẫn giữ bản cũ.
- Thêm file mới thì khai báo vào danh sách `FILES` trong `sw.js` trước, rồi mới chạy `npm run stamp`.

`npm test` báo lỗi nếu mã phiên bản không khớp. Khi chạy trên `localhost`, app luôn lấy file mới nhất.

### Ngôn ngữ

Tiếng Việt là bản gốc, viết thẳng trong code qua hàm `_('...')`. Bản dịch nằm trong `data/lang.js`, với khóa là câu tiếng Việt:

```js
"Tháng trước": ["Previous month", "前の月"],
```

Thêm hoặc sửa câu nào thì sửa cả ở đó. `npm test` báo nếu thiếu bản dịch.

### Link và tờ A4 cho toà nhà

Trong app: chọn địa chỉ ở trang **Địa chỉ**, nhập các ngày còn thiếu, rồi bấm **Xem và in tờ A4**. Link có dạng:

| Dạng | Ý nghĩa |
|---|---|
| `#nha=a/arakawa/2/3` | 荒川2丁目3番 |
| `#nha=b/<mã toà nhà>` | Chung cư có tên trong danh sách của quận |
| `&cans=3` | Ngày tự nhập: lon, chai vào thứ Tư (0 là Chủ nhật, 6 là thứ Bảy) |
| `&nonburn=5-13` | Rác không cháy vào thứ Sáu lần 1 và 3 trong tháng |

> Chỉ in hàng loạt khi đã có địa chỉ web chính thức. Mã QR trên tờ đã dán sẽ hỏng nếu sau này đổi tên miền mà không chuyển hướng từ địa chỉ cũ.

### Đồ họa 3D

- **Ảnh phố ở trang Hôm nay** (`street.js`): dựng chiều sâu từ `img/tokyo-tram.webp` và bản đồ `img/tokyo-tram-depth.webp`. Trong bản đồ, đỏ là độ gần, xanh lá là bầu trời, xanh dương là chỗ phát sáng ban đêm. Đổi ảnh thì phải làm lại bản đồ và sửa vị trí đèn trong `street.js`.
- **Nền theo mùa** (`sky.js`): tuyết, cánh anh đào, bong bóng xà phòng (đom đóm ở nền tối) và lá phong. Mùa lấy theo ngày hiện tại; trang Lịch lấy theo tháng đang xem. Chỉnh màu ở `LOOK`, số hạt ở `COUNT`.

Trình duyệt không có WebGL thì app dùng ảnh tĩnh và màu nền phẳng.

## Dữ liệu

| Nội dung | Số lượng | Nguồn |
|---|---|---|
| Địa chỉ có lịch | 2.250 | CSV của quận, bản 15/12/2026 |
| Chung cư chọn theo tên | 30 | Bảng ngày thu trên web quận, 28/12/2026 |
| Món đồ | 167 | Các trang hướng dẫn phân loại của quận |

### Giới hạn đã biết

- **80 món đồ là suy ra từ quy tắc chung**, vì trang của quận không nêu đích danh. Các món này mang `inferred: true` và app có ghi rõ.
- **東尾久7丁目** không có trong CSV. Lịch rác lấy từ bảng trên web, ngày tái chế để trống.
- **Chung cư lớn ở 南千住** có chỗ khác nhau giữa CSV và bảng web. Mục chọn theo tên toà nhà dùng bảng web.
- **西尾久8丁目44番** có hai dòng khác nhau trong CSV. App hiện cả hai.
- **Ngày thu đồ tái chế trong tháng 12 và tháng 1** có thể thay đổi. Hãy xem thông báo của khu phố.

Lịch rác và nhựa được kiểm thử với bảng Tết trong あらかわ区報 No.1904 (15/12/2026 đến 17/1/2027).

### Cập nhật lịch thu gom

1. Tải CSV mới từ [trang rác của quận](https://www.city.arakawa.tokyo.jp/portal/gomi/index.html) và lưu [bảng ngày thu](https://www.city.arakawa.tokyo.jp/a025/recycle/shuushuubi/syusyubi.html) vào `source/`.
2. Sửa tên file trong script `data` của `package.json` và ngày `updated` trong `tools/build-data.mjs`.
3. Chạy `npm run data`. Lệnh dừng lại nếu gặp kiểu ngày không hiểu được.
4. Cập nhật `arakawa-garbage-data.json` cho khớp.
5. Sửa ngày cập nhật hiển thị ở hàm `about` trong `app.js` và ở cuối tờ A4 trong `sheet.js`, kèm bản dịch trong `data/lang.js`.
6. Chạy `npm run stamp`, rồi `npm test`.

### Thêm hoặc sửa món đồ

1. Sửa `data/items.js`. Đặt `inferred: true` nếu trang của quận không nêu đích danh món đó.
2. Sửa mục `mon_do` trong `arakawa-garbage-data.json` cho khớp.
3. Thêm tên tiếng Anh vào `data/lang.js`.
4. Chạy `npm run stamp`, rồi `npm test`.

## Đưa lên mạng

Bản công khai chạy trên GitHub Pages, lấy từ nhánh `main`. Trước khi đẩy lên:

```sh
npm run stamp
npm test
```

App chạy được trên mọi host tĩnh, ví dụ Cloudflare Pages hoặc Netlify. Host phải có HTTPS thì mới cài được app và dùng offline. Nếu tự tải file lên, chép các file và thư mục sau:

```text
index.html  styles.css  manifest.webmanifest  sw.js
app.js  core.js  i18n.js  art.js  street.js  sky.js  gl.js  qr.js  sheet.js
data/  icons/  img/
```

## Quyền riêng tư

App không có tài khoản, quảng cáo hay công cụ theo dõi. Địa chỉ và ngôn ngữ đã chọn chỉ lưu trong trình duyệt. Link của toà nhà có chứa số khu nhà, nên chỉ gửi cho người cần dùng.

## Nguồn và giấy phép

- **Lịch và quy định phân loại:** [荒川区](https://www.city.arakawa.tokyo.jp/). Hãy xem điều kiện sử dụng của quận trước khi dùng lại dữ liệu, nhất là cho mục đích thương mại.
- **Ảnh phố:** [Toden Arakawa Line](https://commons.wikimedia.org/wiki/File:Toden_Arakawa_Line.jpg) của Drivephotographer, Wikimedia Commons, giấy phép CC0.
- **Mã nguồn:** chưa kèm giấy phép mã nguồn mở. Muốn dùng lại, hãy liên hệ chủ dự án.
