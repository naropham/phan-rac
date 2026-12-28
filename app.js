import * as C from './core.js';
import { ITEMS, CATEGORIES, SOURCES } from './data/items.js';
import { icon, scene } from './art.js';
import { qrSvg } from './qr.js';
import { sheet, isUnknown } from './sheet.js';

const KEY = 'phan-rac:v1';
const view = document.getElementById('view');
const index = C.buildIndex(ITEMS);
const HOTLINE = '03-5692-6697';
const EXAMPLES = ['hộp sữa', 'chai nhựa', 'pin sạc', 'dầu ăn', 'bình xịt', 'quần áo'];

let data;
let settings = load();
let month = null; // YYYY-MM đang xem
let query = '';
let filter = null;
let drawnFor = '';
let pending = null; // nơi ở trong link vừa mở, chờ người dùng đồng ý đổi
let badLink = false;

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
function save(next) {
  settings = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* chế độ riêng tư: chỉ giữ trong phiên */ }
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ja = (s) => `<span lang="ja">${esc(s)}</span>`;
const mark = (cat) => `<span class="mark ${cat}" lang="ja" aria-hidden="true">${CATEGORIES[cat].mark}</span>`;
const tel = (n) => `<a href="tel:${n.replaceAll('-', '')}">${n}</a>`;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const schedule = () => C.resolveSchedule(data, settings);

function placeName(p = settings) {
  if (!p) return '';
  if (p.mode === 'address') return `${p.town}${p.chome}丁目${p.block}`;
  if (p.mode === 'building') return p.building;
  return p.name || 'Lịch tự nhập';
}

// ---------- Hôm nay ----------

const signs = (cats, extra = '', detail = true) => `<div class="board ${extra}">${cats.map((c) => `
  <div class="sign ${c}">${icon(c)}${mark(c)}<div><b>${CATEGORIES[c].vi}</b>${ja(CATEGORIES[c].ja)}
  ${detail ? `<p>${CATEGORIES[c].how}</p>` : ''}</div></div>`).join('')}</div>`;

function breakNotice(s, date) {
  if (!s.newYear) return '';
  for (let i = 0; i <= 10; i++) {
    if (C.isNewYearBreak(C.addDays(date, i))) {
      return `<p class="notice"><b>Nghỉ Tết 31/12 đến 3/1:</b> quận không thu bất kỳ loại rác nào. Đừng mang rác ra trước ngày thu đầu tiên của năm mới. Ngày thu tái chế tháng 12 và tháng 1 có thể đổi, xem bảng tin khu phố.</p>`;
    }
  }
  return '';
}

const timeOfDay = (h) => (h >= 5 && h < 10 ? 'morning' : h >= 10 && h < 16 ? 'day' : h >= 16 && h < 18 ? 'dusk' : 'night');
const hero = (text, opts) => {
  const time = timeOfDay(C.tokyoNow().hour);
  return `<section class="hero ${time}">${text}${scene({ time, ...opts })}</section>`;
};
const bags = (cats) => cats.map((c) => [c, CATEGORIES[c].mark]);
const tiles = (attr) => `<div class="tiles">${Object.entries(CATEGORIES).map(([k, c]) =>
  `<button type="button" class="${k}" data-${attr}="${k}" ${attr === 'filter' ? `aria-pressed="${filter === k}"` : ''}>${icon(k)}${mark(k)}<span>${c.vi}</span></button>`).join('')}</div>`;

function weekStrip(s, from) {
  return `<ol class="week">${Array.from({ length: 7 }, (_, i) => {
    const d = C.addDays(from, i), w = C.weekday(d), cats = C.collectionsOn(s, d);
    const off = s.newYear && C.isNewYearBreak(d);
    const label = `${C.longDate(d)}: ${off ? 'nghỉ Tết' : cats.map((c) => CATEGORIES[c].vi).join(', ') || 'không thu'}`;
    return `<li class="${off ? 'off' : ''}" aria-label="${label}">${w ? `T${w + 1}` : 'CN'}<b>${Number(d.slice(8))}</b><div class="marks">${cats.map(mark).join('')}</div></li>`;
  }).join('')}</ol>`;
}

function viewToday() {
  const search = `<div class="searchbox">${icon('search')}<a class="searchlink" href="#tra-cuu">Tìm món đồ: hộp sữa, 牛乳パック…</a></div>`;
  const s = schedule();
  if (!s) {
    return `${hero('<h1>Hôm nay vứt rác gì?</h1><p>Chọn địa chỉ ở Arakawa-ku để xem lịch đúng số nhà của bạn.</p>', { bags: bags(['burn', 'plastic', 'cans']) })}
      <div class="stack">${addressForm()}${search}</div>
      <h2>Xem cách phân loại</h2>${tiles('browse')}`;
  }
  const now = C.tokyoNow();
  const tomorrow = C.addDays(now.date, 1);
  const cats = C.collectionsOn(s, now.date);
  const next = C.collectionsOn(s, tomorrow);
  const past = now.hour >= C.DEADLINE_HOUR;
  const status = !cats.length ? 'Không thu loại rác nào. Đừng mang rác ra ngoài.' : past
    ? 'Đã qua 8:00, xe có thể đã thu xong. Chưa kịp vứt thì giữ lại đến lượt sau.'
    : 'Mang ra trước 8:00 sáng nay.';
  const rows = C.SCHEDULED.map((c) => {
    const n = C.nextCollection(s, c, now);
    return `<li>${mark(c)}<div class="grow"><b>${CATEGORIES[c].vi}</b><div class="small soft">${C.describeRule(s[c])}</div></div>
      <div class="when">${n ? `<b>${C.longDate(n.date)}</b><span class="small soft">${C.relativeDay(n.inDays)}</span>`
        : s[c].x === 'none' ? '<span class="small soft">Không thu</span>' : '<a class="small" href="#dia-chi">Nhập ngày</a>'}</div></li>`;
  }).join('');
  const unknown = C.SCHEDULED.some((c) => ['ask', 'own'].includes(s[c].x));
  return `${hero(`<p class="where"><a href="#dia-chi">${icon('pin')}${ja(placeName())}</a></p>
    <h1>Hôm nay, <span class="nowrap">${C.longDate(now.date)}</span></h1><p>${status}</p>`, { bags: past ? [] : bags(cats), vehicle: cats.length ? 'truck' : 'tram' })}
    <div class="cols"><div>${cats.length ? signs(cats, past ? 'past' : '') : ''}
    ${breakNotice(s, now.date)}
    <h2>Ngày mai, ${C.longDate(tomorrow)}</h2>
    ${next.length ? `${signs(next, 'tomorrow', false)}<p class="small soft" style="margin-top:.6rem">Tối nay phân loại sẵn, sáng mai mới mang ra. Quận yêu cầu không để rác qua đêm.</p>` : '<p class="soft">Không thu loại rác nào.</p>'}
    <h2>7 ngày tới</h2>${weekStrip(s, now.date)}</div>
    <div>${search}<h2>Lượt thu gần nhất</h2><ul class="list">${rows}</ul>
    ${unknown ? `<p class="small soft" style="margin-top:.6rem">Loại chưa rõ ngày: xem bảng ở điểm rác, hỏi quản lý toà nhà hoặc gọi ${tel(HOTLINE)}, rồi <a href="#dia-chi">nhập vào lịch</a>.</p>` : ''}</div></div>`;
}

// ---------- Tra cứu ----------

function itemCard(i) {
  const cat = CATEGORIES[i.cat];
  const s = schedule();
  const n = s && C.nextCollection(s, i.cat, C.tokyoNow());
  return `<article class="item ${i.cat}"><header>${mark(i.cat)}<div><b>${cat.vi}</b>${ja(cat.ja)}</div>${icon(i.cat)}</header>
    <div class="body"><div><h3>${i.vi}</h3><span class="soft">${ja(i.ja)}</span></div>
    <ol>${i.steps.map((x) => `<li>${x}</li>`).join('')}</ol>
    ${i.danger ? `<p class="danger">${i.danger}</p>` : ''}
    ${(i.parts ?? []).map(([p, c]) => `<p>${p}: <span class="tag ${c}">${CATEGORIES[c].vi}</span></p>`).join('')}
    ${i.note ? `<p class="soft">${i.note}</p>` : ''}
    <footer class="small">${n ? `<b>Lượt tới: ${C.longDate(n.date)} (${C.relativeDay(n.inDays)})</b>` : ''}
      <a href="${SOURCES[i.src]}" target="_blank" rel="noopener">${i.inferred ? 'Quy tắc chung của quận' : 'Trang của quận'}</a>
      ${i.cat === 'drop' || i.alt === 'drop' ? `<a href="${SOURCES.points}" target="_blank" rel="noopener">Danh sách điểm thu hồi</a>` : ''}
      ${i.cat === 'sodai' || i.alt === 'sodai' ? '<a href="https://www2.sodai-web.jp/arakawa/index.html" target="_blank" rel="noopener">Đặt lịch rác cồng kềnh</a>' : ''}</footer>
    ${i.inferred ? '<p class="small soft">Trang quận không nêu đích danh món này, đây là suy ra từ quy tắc chung.</p>' : ''}
    </div></article>`;
}

function results() {
  if (query.trim()) {
    const found = C.search(index, query, 12);
    if (found.length) return `<p class="soft" role="status">${found.length} kết quả cho “${esc(query.trim())}”</p><div class="items">${found.map(itemCard).join('')}</div>`;
    return `<div class="empty"><b>Chưa có “${esc(query.trim())}” trong danh sách.</b>
      <p>Thử tên ngắn hơn hoặc tên chất liệu (nhựa, thủy tinh). Có thể gọi quận: ${tel(HOTLINE)}, hoặc xem <a href="${SOURCES.gomi}" target="_blank" rel="noopener">trang phân loại của quận</a>.</p></div>`;
  }
  const list = filter ? ITEMS.filter((i) => i.cat === filter) : [];
  return `<h2>Xem theo loại</h2>${tiles('filter')}
    ${filter ? `<h2 id="filtered">${CATEGORIES[filter].vi}</h2><p>${CATEGORIES[filter].how}</p><div class="items">${list.map(itemCard).join('')}</div>` : ''}`;
}

function viewSearch() {
  const other = settings?.mode === 'custom'
    ? '<p class="notice">Cách phân loại dưới đây là của Arakawa-ku. Quận khác có thể quy định khác.</p>' : '';
  return `<div class="finder"><h1>Món này vứt vào đâu?</h1>
    <label for="q" class="soft">Gõ tiếng Việt (có hoặc không dấu) hoặc tiếng Nhật</label>
    <div class="searchbox">${icon('search')}<input id="q" class="field" type="search" autocomplete="off" enterkeyhint="search" placeholder="hộp sữa, 牛乳パック" value="${esc(query)}"></div>
    <div class="chips">${EXAMPLES.map((e) => `<button type="button" data-example="${e}">${e}</button>`).join('')}</div>
    ${other}</div><div id="results" style="margin-top:1rem">${results()}</div>`;
}

// ---------- Lịch tháng và nhắc ----------

function viewCalendar() {
  const s = schedule();
  if (!s) return `<h1>Lịch thu gom</h1><p class="lead">Chọn địa chỉ trước để xem lịch.</p><div class="finder" style="margin-top:1.25rem">${addressForm()}</div>`;
  const now = C.tokyoNow();
  month ??= now.date.slice(0, 7);
  const first = `${month}-01`;
  const lead = (C.weekday(first) + 6) % 7; // tuần bắt đầu từ Thứ Hai
  let cells = '<td></td>'.repeat(lead), col = lead, rows = '';
  for (let d = first; d.startsWith(month); d = C.addDays(d, 1)) {
    const cats = C.collectionsOn(s, d);
    const off = s.newYear && C.isNewYearBreak(d);
    const label = `${C.longDate(d)}: ${off ? 'nghỉ Tết' : cats.map((c) => CATEGORIES[c].vi).join(', ') || 'không thu'}`;
    cells += `<td class="${d === now.date ? 'today' : d < now.date ? 'gone' : ''} ${off ? 'off' : ''}" aria-label="${label}">${Number(d.slice(8))}<div class="marks">${cats.map(mark).join('')}</div></td>`;
    if (++col === 7) { rows += `<tr>${cells}</tr>`; cells = ''; col = 0; }
  }
  if (col) rows += `<tr>${cells}${'<td></td>'.repeat(7 - col)}</tr>`;
  const r = settings.reminder ?? { when: 'evening', time: '20:00' };
  const [y, m] = month.split('-').map(Number);
  return `<div class="cols"><div><div class="monthbar"><button type="button" data-month="-1" aria-label="Tháng trước">${icon('left')}</button><h1>Tháng ${m}/${y}</h1><button type="button" data-month="1" aria-label="Tháng sau">${icon('right')}</button></div>
    <div class="calbox"><table class="cal"><thead><tr>${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => `<th scope="col">${d}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
    <ul class="legend">${C.SCHEDULED.map((c) => `<li>${mark(c)}${icon(c)}${CATEGORIES[c].vi}</li>`).join('')}</ul>
    ${breakNotice(s, now.date)}</div>
    <div><h2>Nhắc trên điện thoại</h2>
    <form class="panel" id="remind">
      <p>Tải lịch nhắc 6 tháng tới vào app Lịch của máy. Điện thoại sẽ tự báo, không cần mở trang này.</p>
      <div class="row two">
        <label>Nhắc vào<select name="when"><option value="evening" ${r.when === 'evening' ? 'selected' : ''}>Tối hôm trước</option><option value="morning" ${r.when === 'morning' ? 'selected' : ''}>Sáng ngày thu</option></select></label>
        <label>Lúc<input type="time" name="time" required value="${r.time}"></label>
      </div>
      <button class="primary">Tải lịch nhắc (.ics)</button>
      <p id="remind-msg" role="status" class="small"></p>
      <p class="small soft"><b>iPhone:</b> mở file vừa tải và chọn Thêm tất cả. <b>Google Calendar:</b> trên máy tính, vào Cài đặt, chọn Nhập, rồi chọn file. Google dùng giờ báo mặc định trong lịch của bạn, nên hãy kiểm tra lại sau khi nhập.</p>
    </form></div></div>`;
}

function downloadIcs(form) {
  const when = form.when.value, time = form.time.value;
  const msg = form.querySelector('#remind-msg');
  if (when === 'morning' && time >= '08:00') { msg.textContent = 'Giờ nhắc buổi sáng phải trước 8:00.'; return; }
  save({ ...settings, reminder: { when, time } });
  const { text, count } = C.buildIcs(schedule(), { from: C.tokyoNow().date, when, time, names: CATEGORIES });
  if (!count) { msg.textContent = 'Lịch của bạn chưa có ngày thu nào. Hãy nhập ở mục Địa chỉ.'; return; }
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'lich-vut-rac.ics' });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  msg.textContent = `Đã tạo ${count} lời nhắc. Đổi địa chỉ thì xoá lịch cũ rồi nhập lại.`;
}

// ---------- Địa chỉ ----------

const options = (list, selected, first) => `<option value="">${first}</option>` + list.map(([v, t]) =>
  `<option value="${esc(v)}" ${String(v) === String(selected) ? 'selected' : ''}>${esc(t)}</option>`).join('');

const draft = {};
function addressForm() {
  if (!draft.mode) Object.assign(draft, settings ?? { mode: 'address' });
  const { mode, town, chome, block, building } = draft;
  const modes = [['address', 'Theo địa chỉ'], ['building', 'Chung cư lớn ở Minamisenju'], ['custom', 'Quận khác']];
  let body;
  if (mode === 'address') {
    const t = data.areas[town], b = t?.[chome];
    body = `<div class="row">
      <label>Khu<select data-draft="town">${options(Object.keys(data.areas).map((x) => [x, `${x} (${C.TOWNS[x]})`]), town, 'Chọn khu')}</select></label>
      <label>Chōme<select data-draft="chome" ${t ? '' : 'disabled'}>${options(Object.keys(t ?? {}).map((x) => [x, `${x}丁目`]), chome, 'Chọn chōme')}</select></label>
      <label>Số (番)<select data-draft="block" ${b ? '' : 'disabled'}>${options((b ?? []).map((e) => [e[0], e[0]]), block, 'Chọn số')}</select></label></div>
      <p class="small soft">Ví dụ 荒川2丁目3番4号: chọn 荒川, 2丁目, 3番. Có hai dòng (1) và (2) cho cùng một số thì đối chiếu với bảng ở điểm rác.</p>`;
  } else if (mode === 'building') {
    body = `<label>Tên toà nhà<select data-draft="building">${options(data.buildings.map((x) => [x[0], `${x[0]} (${x[1]})`]), building, 'Chọn toà nhà')}</select></label>
      <p class="small soft">Toà nhà lớn có lịch riêng. Ngày thu tái chế thì hỏi quản lý rồi nhập ở dưới.</p>`;
  } else {
    body = `<label>Tên quận hoặc nơi ở<input type="text" data-draft="name" maxlength="40" placeholder="Adachi-ku" value="${esc(draft.name ?? '')}"></label>
      <p class="small soft">Trang hiện chỉ có dữ liệu chính thức của Arakawa-ku. Ở nơi khác, bạn tự nhập ngày thu theo tờ lịch của quận mình.</p>`;
  }
  return `<form class="panel" id="address"><fieldset><legend>Nơi bạn ở</legend><div class="chips">${modes.map(([k, t]) =>
    `<button type="button" data-mode="${k}" aria-pressed="${mode === k}">${t}</button>`).join('')}</div></fieldset>
    ${body}<button class="primary" ${canSave() ? '' : 'disabled'}>Lưu</button></form>`;
}
const canSave = () => draft.mode === 'custom' || (draft.mode === 'building' ? !!draft.building : !!(draft.town && draft.chome && draft.block));

let openEditor = null;
function editor(s) {
  return C.SCHEDULED.map((c) => {
    const r = s[c], own = settings.overrides?.[c];
    const chip = (attr, v, text, on) => `<button type="button" data-cat="${c}" data-${attr}="${v}" aria-pressed="${on}">${text}</button>`;
    return `<details data-editor="${c}" ${openEditor === c ? 'open' : ''}><summary>${mark(c)}<span class="grow"><b>${CATEGORIES[c].vi}</b><br><span class="small soft">${C.describeRule(r)}${own ? ', bạn tự nhập' : ''}</span></span><span class="small">Sửa</span>${icon('right')}</summary>
      <div><div class="chips" role="group" aria-label="Thứ trong tuần">${[1, 2, 3, 4, 5, 6, 0].map((d) => chip('day', d, C.WEEKDAYS[d], !!r.d?.includes(d))).join('')}</div>
      <div class="chips" role="group" aria-label="Lần trong tháng">${[1, 2, 3, 4, 5].map((n) => chip('nth', n, `Lần ${n}`, !!r.d && (!r.n || r.n.includes(n)))).join('')}</div>
      ${own && settings.mode !== 'custom' ? `<div class="chips"><button type="button" data-reset="${c}">Dùng lại lịch của quận</button></div>` : ''}</div></details>`;
  }).join('');
}

function editRule(cat, key, value) {
  const cur = schedule()[cat];
  let d = [...(cur.d ?? [])], n = cur.n ?? [1, 2, 3, 4, 5];
  const toggle = (list) => (list.includes(value) ? list.filter((x) => x !== value) : [...list, value].sort());
  if (key === 'day') d = toggle(d); else n = toggle(n);
  if (!n.length) n = [1, 2, 3, 4, 5];
  const rule = n.length === 5 ? { d } : { d, n };
  save({ ...settings, overrides: { ...settings.overrides, [cat]: rule } });
}

function viewAddress() {
  const s = schedule();
  return `<h1>Địa chỉ và ngày thu</h1>${badLink ? '<p class="notice">Link này không khớp địa chỉ nào trong dữ liệu. Hãy chọn địa chỉ ở dưới.</p>' : ''}<div class="cols even" style="margin-top:1.25rem">
    ${s ? `<div class="stack">${addressForm()}${about()}</div><div><h2>Ngày thu ở ${ja(placeName())}</h2><p class="soft">Bảng ở điểm rác ghi khác? Mở từng loại để sửa.</p>${editor(s)}${sharePanel()}</div>` : `${addressForm()}${about()}`}</div>`;
}

// ---------- Link, mã QR và tờ A4 cho toà nhà ----------

const placeUrl = () => `${location.origin}${location.pathname.replace(/index\.html$/, '')}#nha=${C.placeCode(settings)}`;

function sharePanel() {
  if (!C.placeCode(settings)) return '';
  return `<h2>Dán ở toà nhà</h2><div class="panel"><p>In tờ A4 song ngữ Việt - Nhật có mã QR. Ai quét mã cũng ra đúng lịch này, kể cả ngày bạn tự nhập.</p>
    <div class="chips"><a class="btn" href="#to-in">Xem và in tờ A4</a><button type="button" data-copy>Chép link</button></div>
    <p class="small" id="copy-msg" role="status"></p></div>`;
}

async function copyLink() {
  const msg = view.querySelector('#copy-msg'), url = placeUrl();
  try { await navigator.clipboard.writeText(url); msg.textContent = 'Đã chép link.'; } catch { msg.textContent = url; }
}

function viewSheet() {
  const s = schedule();
  if (!s || !C.placeCode(settings)) return '<h1>Tờ A4 cho toà nhà</h1><p class="lead">Tờ này chỉ có cho địa chỉ ở Arakawa-ku. <a href="#dia-chi">Chọn địa chỉ</a> trước.</p>';
  const missing = C.SCHEDULED.filter((c) => isUnknown(s[c]));
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  return `<div class="screen-only stack"><h1>Tờ A4 cho toà nhà</h1>
    ${local ? '<p class="notice"><b>Đang chạy thử trên máy:</b> mã QR này không mở được trên điện thoại. Hãy đưa trang lên mạng rồi mới in.</p>' : ''}
    ${missing.length ? `<p class="notice"><b>Chưa có ngày:</b> ${missing.map((c) => CATEGORIES[c].vi).join('; ')}. <a href="#dia-chi">Nhập ngày</a> trước khi in, hoặc viết tay vào ô trống.</p>` : ''}
    <div class="panel"><label>Dòng liên hệ (không bắt buộc)<input type="text" id="contact" maxlength="80" placeholder="Tên công ty quản lý, số điện thoại" value="${esc(settings.contact ?? '')}"></label>
    <button type="button" class="primary" data-print>In hoặc lưu PDF</button>
    <p class="small soft">Đổi ngày thu thì phải in lại: mã QR trên tờ cũ vẫn giữ ngày cũ.</p></div></div>
    <div id="sheet">${sheetHtml()}</div>`;
}
const sheetHtml = () => sheet({ place: esc(placeName()), schedule: schedule(), qr: qrSvg(placeUrl(), 'Mã QR mở lịch của toà nhà'), contact: esc(settings.contact ?? '') });

function viewLink() {
  return `<div class="finder"><h1>Đổi sang lịch của ${ja(placeName(pending))}?</h1>
    <p class="lead">Máy này đang dùng lịch của ${ja(placeName())}. Đổi thì các ngày bạn tự nhập cho nơi cũ sẽ mất.</p>
    <div class="chips"><button type="button" class="primary" data-link="use">Đổi sang lịch này</button><button type="button" data-link="keep">Giữ lịch cũ</button></div></div>`;
}

// Mở từ mã QR: #nha=... Máy chưa có lịch thì dùng luôn, có rồi thì hỏi trước khi ghi đè.
function openLink() {
  pending = null;
  badLink = false;
  if (!location.hash.startsWith('#nha=')) return;
  const place = C.parsePlace(data, location.hash.slice(5));
  if (place && settings && C.placeCode(settings) !== C.placeCode(place)) { pending = place; return; }
  if (place && !settings) save(place);
  badLink = !place;
  history.replaceState(null, '', place ? '#hom-nay' : '#dia-chi');
}

function about() {
  return `<section class="about small soft"><p>Dữ liệu: danh sách ngày thu của ${ja('荒川区')} (bản 15/12/2026) và bảng ngày thu trên web quận (28/12/2026). Trang này do cá nhân làm, không phải của quận. Nếu khác với bảng ở điểm rác thì theo bảng ở điểm rác.</p>
    <p><a href="https://www.city.arakawa.tokyo.jp/portal/gomi/index.html" target="_blank" rel="noopener">Trang rác của Arakawa-ku</a>. Hỏi về nhựa và tái chế: ${tel(HOTLINE)}. Hỏi về rác: ${tel('03-3892-4671')}. Địa chỉ của bạn chỉ lưu trên máy này.</p></section>`;
}

// ---------- Điều hướng ----------

const VIEWS = { 'hom-nay': viewToday, 'tra-cuu': viewSearch, lich: viewCalendar, 'dia-chi': viewAddress, 'to-in': viewSheet, nha: viewLink };
const route = () => (pending ? 'nha' : location.hash.slice(1) in VIEWS && location.hash !== '#nha' ? location.hash.slice(1) : 'hom-nay');

function render(enter = false) {
  const now = C.tokyoNow();
  drawnFor = `${now.date}/${now.hour >= C.DEADLINE_HOUR}`;
  view.innerHTML = VIEWS[route()]();
  view.classList.toggle('enter', enter);
  const tab = ['to-in', 'nha'].includes(route()) ? 'dia-chi' : route();
  document.querySelector('nav').style.setProperty('--i', Object.keys(VIEWS).indexOf(tab));
  document.querySelectorAll('nav a').forEach((a) => (a.hash === `#${tab}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
}
// Vẽ lại mà không làm mất focus bàn phím.
function rerender() {
  const el = document.activeElement;
  const keys = el && view.contains(el) ? Object.entries(el.dataset) : [];
  render();
  if (keys.length) {
    view.querySelector(keys.map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join(''))?.focus({ preventScroll: true });
  }
}

addEventListener('hashchange', () => {
  openLink();
  for (const k in draft) delete draft[k];
  render(true);
  scrollTo(0, 0);
  (route() === 'tra-cuu' ? view.querySelector('#q') : view).focus({ preventScroll: true });
});
// App để mở qua đêm: cập nhật khi quay lại hoặc khi qua 0:00, 8:00.
function refreshIfStale() {
  const now = C.tokyoNow();
  if (data && !document.hidden && route() === 'hom-nay' && settings && drawnFor !== `${now.date}/${now.hour >= C.DEADLINE_HOUR}`) render();
}
document.addEventListener('visibilitychange', refreshIfStale);
setInterval(refreshIfStale, 60e3);

view.addEventListener('input', (e) => {
  if (e.target.id === 'q') {
    query = e.target.value;
    view.querySelector('#results').innerHTML = results();
  } else if (e.target.dataset.draft === 'name') draft.name = e.target.value;
  else if (e.target.id === 'contact') {
    save({ ...settings, contact: e.target.value.trim() });
    view.querySelector('#sheet').innerHTML = sheetHtml();
  }
});

view.addEventListener('change', (e) => {
  const k = e.target.dataset.draft;
  if (!k || k === 'name') return;
  draft[k] = e.target.value;
  if (k === 'town') { draft.chome = ''; draft.block = ''; }
  if (k === 'chome') draft.block = '';
  rerender();
});

view.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if ('copy' in d) copyLink();
  else if ('print' in d) print();
  else if (d.link) {
    if (d.link === 'use') save({ ...pending, reminder: settings.reminder, contact: settings.contact });
    location.hash = 'hom-nay';
  } else if (d.example) {
    query = view.querySelector('#q').value = d.example;
    view.querySelector('#results').innerHTML = results();
  } else if (d.browse) { filter = d.browse; query = ''; location.hash = 'tra-cuu'; }
  else if (d.filter) { filter = filter === d.filter ? null : d.filter; rerender(); }
  else if (d.month) {
    const [y, m] = month.split('-').map(Number);
    month = new Date(Date.UTC(y, m - 1 + Number(d.month), 1)).toISOString().slice(0, 7);
    rerender();
  } else if (d.mode) { draft.mode = d.mode; rerender(); }
  else if (d.day || d.nth) {
    openEditor = d.cat;
    editRule(d.cat, d.day ? 'day' : 'nth', Number(d.day ?? d.nth));
    rerender();
  } else if (d.reset) {
    const { [d.reset]: _, ...rest } = settings.overrides;
    save({ ...settings, overrides: rest });
    rerender();
  }
});

view.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.id === 'remind') return downloadIcs(e.target);
  if (e.target.id !== 'address' || !canSave()) return;
  const { mode, town, chome, block, building, name } = draft;
  const next = mode === 'address' ? { mode, town, chome, block } : mode === 'building' ? { mode, building } : { mode, name: name?.trim() };
  // Đổi nơi ở thì bỏ các ngày đã tự nhập cho nơi cũ.
  const same = settings && ['mode', 'town', 'chome', 'block', 'building'].every((k) => settings[k] === next[k]);
  save({ ...next, reminder: settings?.reminder, contact: settings?.contact, overrides: same ? settings.overrides : undefined });
  if (mode === 'custom') { openEditor = 'burn'; if (route() === 'dia-chi') render(); else location.hash = 'dia-chi'; }
  else if (route() === 'hom-nay') { render(true); scrollTo(0, 0); }
  else location.hash = 'hom-nay';
});

document.querySelectorAll('nav a').forEach((a) => a.insertAdjacentHTML('afterbegin', icon(a.dataset.icon)));

try {
  const res = await fetch('data/arakawa.json');
  if (!res.ok) throw new Error(res.status);
  data = await res.json();
  openLink();
  render(true);
} catch {
  view.innerHTML = '<p class="loading">Không tải được dữ liệu lịch. Kiểm tra mạng rồi tải lại trang.</p>';
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
