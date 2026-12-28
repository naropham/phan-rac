import * as C from './core.js';
import { ITEMS, CATEGORIES, SOURCES } from './data/items.js';
import { icon, scene, season, seasonArt, areaMap, poster } from './art.js';
import { qrSvg } from './qr.js';
import { mountStreet } from './street.js';
import { setSky } from './sky.js';
import { sheet, isUnknown } from './sheet.js';
import * as L from './i18n.js';
import { _ } from './i18n.js';

const KEY = 'phan-rac:v1';
const LANG_KEY = 'phan-rac:lang';
const view = document.getElementById('view');
const index = C.buildIndex(ITEMS, (i) => [_(i.vi, {}, 'en')]);
const HOTLINE = '03-5692-6697';
const EXAMPLES = ['hộp sữa', 'chai nhựa', 'pin sạc', 'dầu ăn', 'bình xịt', 'quần áo'];

let data;
let settings = load();
let month = null; // YYYY-MM đang xem
let day = null; // ngày đang chọn trên lịch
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
// Tên tiếng Nhật kèm cách đọc; giao diện tiếng Nhật thì không lặp lại.
const sub = (c) => (L.getLang() === 'ja' ? '' : `<span class="sub">${ja(CATEGORIES[c].ja)} <i>${L.ROMAJI[c]}</i></span>`);
const mark = (cat) => `<span class="mark ${cat}" lang="ja" aria-hidden="true">${CATEGORIES[cat].mark}</span>`;
const tel = (n) => `<a href="tel:${n.replaceAll('-', '')}">${n}</a>`;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const schedule = () => C.resolveSchedule(data, settings);

function placeName(p = settings) {
  if (!p) return '';
  if (p.mode === 'address') return `${p.town}${p.chome}丁目${p.block}`;
  if (p.mode === 'building') return p.building;
  return p.name || _('Lịch tự nhập');
}

// ---------- Hôm nay ----------

const signs = (cats, extra = '', detail = true) => `<div class="board ${extra}">${cats.map((c) => `
  <div class="sign ${c}">${icon(c)}${mark(c)}<div><b>${_(CATEGORIES[c].vi)}</b>${sub(c)}
  ${detail ? `<p>${_(CATEGORIES[c].how)}</p>` : ''}</div></div>`).join('')}</div>`;

function breakNotice(s, date) {
  if (!s.newYear) return '';
  for (let i = 0; i <= 10; i++) {
    if (C.isNewYearBreak(C.addDays(date, i))) {
      return `<p class="notice">${_('<b>Nghỉ Tết 31/12 đến 3/1:</b> quận không thu bất kỳ loại rác nào. Đừng mang rác ra trước ngày thu đầu tiên của năm mới. Ngày thu tái chế tháng 12 và tháng 1 có thể đổi, xem bảng tin khu phố.')}</p>`;
    }
  }
  return '';
}

const timeOfDay = (h) => (h >= 5 && h < 10 ? 'morning' : h >= 10 && h < 16 ? 'day' : h >= 16 && h < 18 ? 'dusk' : 'night');
const hero = (text, { slim, ...opts } = {}) => {
  const time = timeOfDay(C.tokyoNow().hour);
  // Trang Hôm nay dùng ảnh thật 3D (street.js); các trang khác dùng dải tranh vẽ thấp.
  return slim ? `<section class="hero ${time} slim">${text}${scene({ time, ...opts })}</section>`
    : `<section class="hero ${time} photo"><div class="stage"></div><div class="words">${text}</div></section>`;
};
const tiles = (attr) => `<div class="tiles">${Object.entries(CATEGORIES).map(([k, c]) =>
  `<button type="button" class="${k}" data-${attr}="${k}" ${attr === 'filter' ? `aria-pressed="${filter === k}"` : ''}>${icon(k)}${mark(k)}<span>${_(c.vi)}</span></button>`).join('')}</div>`;

function weekStrip(s, from) {
  return `<ol class="week">${Array.from({ length: 7 }, (day, i) => {
    const d = C.addDays(from, i), w = C.weekday(d), cats = C.collectionsOn(s, d);
    const off = s.newYear && C.isNewYearBreak(d);
    const label = `${L.longDate(d)}: ${off ? _('nghỉ Tết') : cats.map((c) => _(CATEGORIES[c].vi)).join(', ') || _('không thu')}`;
    return `<li class="${off ? 'off' : ''}" aria-label="${label}">${L.shortDay(w)}<b>${Number(d.slice(8))}</b><div class="marks">${cats.map(mark).join('')}</div></li>`;
  }).join('')}</ol>`;
}

function viewToday() {
  const search = `<div class="searchbox">${icon('search')}<a class="searchlink" href="#tra-cuu">${_('Tìm món đồ: hộp sữa, 牛乳パック…')}</a></div>`;
  const s = schedule();
  if (!s) {
    return `${hero(`<h1>${_('Hôm nay vứt rác gì?')}</h1><p>${_('Chọn địa chỉ ở Arakawa-ku để xem lịch đúng số nhà của bạn.')}</p>`)}
      ${search}<div class="cols even" style="margin-top:1rem">${addressForm()}<div id="side">${mapCard()}</div></div>
      <h2>${_('Xem cách phân loại')}</h2>${tiles('browse')}`;
  }
  const now = C.tokyoNow();
  const tomorrow = C.addDays(now.date, 1);
  const cats = C.collectionsOn(s, now.date);
  const next = C.collectionsOn(s, tomorrow);
  const past = now.hour >= C.DEADLINE_HOUR;
  const status = !cats.length ? _('Không thu loại rác nào. Đừng mang rác ra ngoài.') : past
    ? _('Đã qua 8:00, xe có thể đã thu xong. Chưa kịp vứt thì giữ lại đến lượt sau.')
    : _('Mang ra trước 8:00 sáng nay.');
  const rows = C.SCHEDULED.map((c) => {
    const n = C.nextCollection(s, c, now);
    return `<li>${mark(c)}<div class="grow"><b>${_(CATEGORIES[c].vi)}</b><div class="small soft">${L.describeRule(s[c])}</div></div>
      <div class="when">${n ? `<b>${L.longDate(n.date)}</b><span class="small soft">${L.relativeDay(n.inDays)}</span>`
        : s[c].x === 'none' ? `<span class="small soft">${_('Không thu')}</span>` : `<a class="small" href="#dia-chi">${_('Nhập ngày')}</a>`}</div></li>`;
  }).join('');
  const unknown = C.SCHEDULED.some((c) => ['ask', 'own'].includes(s[c].x));
  return `${hero(`<p class="where"><a href="#dia-chi">${icon('pin')}${ja(placeName())}</a></p>
    <h1>${_('Hôm nay, {date}', { date: `<span class="nowrap">${L.longDate(now.date)}</span>` })}</h1><p>${status}</p>`)}
    ${search}${remindNotice(now)}
    <div class="cols" style="margin-top:1rem"><div>${cats.length ? signs(cats, past ? 'past' : '') : ''}
    ${breakNotice(s, now.date)}
    <h2>${_('Ngày mai, {date}', { date: L.longDate(tomorrow) })}</h2>
    ${next.length ? `${signs(next, 'tomorrow', false)}<p class="small soft" style="margin-top:.6rem">${_('Tối nay phân loại sẵn, sáng mai mới mang ra. Quận yêu cầu không để rác qua đêm.')}</p>` : `<p class="soft">${_('Không thu loại rác nào.')}</p>`}
    <h2>${_('7 ngày tới')}</h2>${weekStrip(s, now.date)}</div>
    <div><h2>${_('Lượt thu gần nhất')}</h2><ul class="list">${rows}</ul>
    ${unknown ? `<p class="small soft" style="margin-top:.6rem">${_('Loại chưa rõ ngày: xem bảng ở điểm rác, hỏi quản lý toà nhà hoặc gọi {tel}, rồi <a href="#dia-chi">nhập vào lịch</a>.', { tel: tel(HOTLINE) })}</p>` : ''}</div></div>`;
}

// ---------- Tra cứu ----------

function itemCard(i) {
  const cat = CATEGORIES[i.cat];
  const s = schedule();
  const n = s && C.nextCollection(s, i.cat, C.tokyoNow());
  return `<article class="item ${i.cat}"><header>${mark(i.cat)}<div><b>${_(cat.vi)}</b>${sub(i.cat)}</div>${icon(i.cat)}</header>
    <div class="body"><div><h3>${L.itemName(i)}</h3>${L.getLang() === 'ja' ? '' : `<span class="soft">${ja(i.ja)}</span>`}</div>
    <ol>${i.steps.map((x) => `<li>${_(x)}</li>`).join('')}</ol>
    ${i.danger ? `<p class="danger">${_(i.danger)}</p>` : ''}
    ${(i.parts ?? []).map(([p, c]) => `<p>${_(p)}: <span class="tag ${c}">${_(CATEGORIES[c].vi)}</span></p>`).join('')}
    ${i.note ? `<p class="soft">${_(i.note)}</p>` : ''}
    <footer class="small">${n ? `<b>${_('Lượt tới: {date} ({when})', { date: L.longDate(n.date), when: L.relativeDay(n.inDays) })}</b>` : ''}
      <a href="${SOURCES[i.src]}" target="_blank" rel="noopener">${i.inferred ? _('Quy tắc chung của quận') : _('Trang của quận')}</a>
      ${i.cat === 'drop' || i.alt === 'drop' ? `<a href="${SOURCES.points}" target="_blank" rel="noopener">${_('Danh sách điểm thu hồi')}</a>` : ''}
      ${i.cat === 'sodai' || i.alt === 'sodai' ? `<a href="https://www2.sodai-web.jp/arakawa/index.html" target="_blank" rel="noopener">${_('Đặt lịch rác cồng kềnh')}</a>` : ''}</footer>
    ${i.inferred ? `<p class="small soft">${_('Trang quận không nêu đích danh món này, đây là suy ra từ quy tắc chung.')}</p>` : ''}
    </div></article>`;
}

function results() {
  if (query.trim()) {
    const found = C.search(index, query, 12);
    if (found.length) return `<p class="soft" role="status">${_('{n} kết quả cho “{q}”', { n: found.length, q: esc(query.trim()) })}</p><div class="items">${found.map(itemCard).join('')}</div>`;
    return `<div class="empty"><b>${_('Chưa có “{q}” trong danh sách.', { q: esc(query.trim()) })}</b>
      <p>${_('Thử tên ngắn hơn hoặc tên chất liệu (nhựa, thủy tinh). Có thể gọi quận: {tel}, hoặc xem <a href="{url}" target="_blank" rel="noopener">trang phân loại của quận</a>.', { tel: tel(HOTLINE), url: SOURCES.gomi })}</p></div>`;
  }
  const list = filter ? ITEMS.filter((i) => i.cat === filter) : [];
  return `<h2>${_('Xem theo loại')}</h2>${tiles('filter')}
    ${filter ? `<h2 id="filtered">${_(CATEGORIES[filter].vi)}</h2><p>${_(CATEGORIES[filter].how)}</p><div class="items">${list.map(itemCard).join('')}</div>` : ''}`;
}

function viewSearch() {
  const other = settings?.mode === 'custom'
    ? `<p class="notice">${_('Cách phân loại dưới đây là của Arakawa-ku. Quận khác có thể quy định khác.')}</p>` : '';
  return `<div class="finder"><h1>${_('Món này vứt vào đâu?')}</h1>
    <label for="q" class="soft">${_('Gõ tiếng Việt (có hoặc không dấu), tiếng Anh hoặc tiếng Nhật')}</label>
    <div class="searchbox">${icon('search')}<input id="q" class="field" type="search" autocomplete="off" enterkeyhint="search" placeholder="${_('hộp sữa, 牛乳パック')}" value="${esc(query)}"></div>
    <div class="chips">${EXAMPLES.map((e) => `<button type="button" data-example="${_(e)}">${_(e)}</button>`).join('')}</div>
    ${other}</div><div id="results" style="margin-top:1rem">${results()}</div>`;
}

// ---------- Lịch tháng và nhắc ----------

// Tên ngắn cho ô lịch hẹp.
const brief = () => ({ burn: _('Cháy được'), nonburn: _('Không cháy'), plastic: _('Nhựa'), cans: _('Lon, chai'), paper: _('Giấy'), pet: _('PET, khay'), cloth: _('Quần áo') });
const pill = (c) => `<span class="pill ${c}">${mark(c)}<em>${brief()[c]}</em></span>`;

/** Tờ lịch một tháng có dải tranh theo mùa. pick: ngày đang chọn, hoặc null nếu chỉ để xem. */
function monthSheet(s, ym, { pick = null, caption = '' } = {}) {
  const today = C.tokyoNow().date;
  const [y, m] = ym.split('-').map(Number);
  const first = `${ym}-01`;
  const lead = (C.weekday(first) + 6) % 7; // tuần bắt đầu từ Thứ Hai
  let cells = '<td></td>'.repeat(lead), col = lead, rows = '';
  for (let d = first; d.startsWith(ym); d = C.addDays(d, 1)) {
    const cats = C.collectionsOn(s, d);
    const off = s.newYear && C.isNewYearBreak(d);
    const label = `${L.longDate(d)}: ${off ? _('nghỉ Tết') : cats.map((c) => _(CATEGORIES[c].vi)).join(', ') || _('không thu')}`;
    const inner = `<b>${Number(d.slice(8))}</b><span class="marks">${cats.map(pill).join('')}</span>`;
    cells += `<td class="${d === today ? 'today' : d < today ? 'gone' : ''} ${off ? 'off' : ''}">${pick
      ? `<button type="button" class="cell" data-date="${d}" aria-pressed="${d === pick}" aria-label="${label}">${inner}</button>` : `<div class="cell">${inner}</div>`}</td>`;
    if (++col === 7) { rows += `<tr>${cells}</tr>`; cells = ''; col = 0; }
  }
  if (col) rows += `<tr>${cells}${'<td></td>'.repeat(7 - col)}</tr>`;
  const move = (n, name, label) => `<button type="button" data-month="${n}" aria-label="${label}">${icon(name)}</button>`;
  return `<section class="calbox"><header class="season ${season(m)}">${seasonArt(m)}
      <div><h2>${L.monthTitle(y, m)}</h2>${caption ? `<p>${caption}</p>` : ''}</div>${pick ? move(-1, 'left', _('Tháng trước')) + move(1, 'right', _('Tháng sau')) : ''}</header>
    <table class="cal"><thead><tr>${[1, 2, 3, 4, 5, 6, 0].map((d) => `<th scope="col">${L.shortDay(d)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></section>
    <ul class="legend">${C.SCHEDULED.map((c) => `<li>${mark(c)}${icon(c)}${_(CATEGORIES[c].vi)}</li>`).join('')}</ul>`;
}

// Chưa có địa chỉ thì cho xem lịch mẫu; điền đủ địa chỉ là đổi sang lịch thật ngay.
const SAMPLE = { mode: 'address', town: '荒川', chome: '2', block: '3番' };
function sampleCalendar() {
  const chosen = draft.mode !== 'custom' && canSave() ? draft : null, place = chosen ?? SAMPLE;
  const caption = _(chosen ? 'Lịch của {place}' : 'Lịch mẫu của {place}', { place: ja(placeName(place)) });
  return `<div class="${chosen ? '' : 'sample'}">${monthSheet(C.resolveSchedule(data, place), C.tokyoNow().date.slice(0, 7), { caption })}</div>`;
}

function dayCard(s, date) {
  const cats = C.collectionsOn(s, date), off = s.newYear && C.isNewYearBreak(date);
  return `<h2>${L.longDate(date)}</h2>${cats.length ? signs(cats, 'tomorrow')
    : `<div class="empty rest">${icon('today')}<p>${off ? `${_('nghỉ Tết')}. ` : ''}${_('Không thu loại rác nào.')}</p></div>`}`;
}

function viewCalendar() {
  const s = schedule();
  if (!s) {
    return `${hero(`<h1>${_('Lịch thu gom')}</h1><p>${_('Chọn địa chỉ trước để xem lịch.')}</p>`, { slim: true })}
      <div class="cols flip"><div class="stack">${addressForm()}<div id="map">${mapCard(false)}</div></div><div id="side">${sampleCalendar()}</div></div>`;
  }
  const now = C.tokyoNow();
  month ??= now.date.slice(0, 7);
  if (!day) {
    day = now.date;
    for (let i = now.hour >= C.DEADLINE_HOUR ? 1 : 0; i < 14; i++) if (C.collectionsOn(s, C.addDays(now.date, i)).length) { day = C.addDays(now.date, i); break; }
  }
  const r = settings.reminder ?? { when: 'evening', time: '20:00' };
  return `<h1 class="sr">${_('Lịch thu gom')}</h1><div class="cols"><div>${monthSheet(s, month, { pick: day, caption: ja(placeName()) })}
    ${breakNotice(s, now.date)}</div>
    <div><div id="day" aria-live="polite">${dayCard(s, day)}</div>
    <h2 class="with-icon">${icon('bell')}${_('Nhắc trên điện thoại')}</h2>${remindNotice(now)}
    <form class="panel" id="remind">
      <p>${_('Tải lịch nhắc 12 tháng tới vào app Lịch của máy. Điện thoại sẽ tự báo, không cần mở trang này.')}</p>
      <div class="row two">
        <label>${_('Nhắc vào')}<select name="when"><option value="evening" ${r.when === 'evening' ? 'selected' : ''}>${_('Tối hôm trước')}</option><option value="morning" ${r.when === 'morning' ? 'selected' : ''}>${_('Sáng ngày thu')}</option></select></label>
        <label>${_('Lúc')}<input type="time" name="time" required value="${r.time}"></label>
      </div>
      <button class="primary">${_('Tải lịch nhắc (.ics)')}</button>
      <p id="remind-msg" role="status" class="small"></p>
      <p class="small soft">${_('<b>iPhone:</b> mở file vừa tải và chọn Thêm tất cả. <b>Google Calendar:</b> trên máy tính, vào Cài đặt, chọn Nhập, rồi chọn file. Google dùng giờ báo mặc định trong lịch của bạn, nên hãy kiểm tra lại sau khi nhập.')}</p>
    </form></div></div>`;
}

// Lịch nhắc là file rời nên app phải tự báo khi nó hết hạn hoặc không còn khớp.
const REMIND_DAYS = 365;
const signature = () => JSON.stringify(schedule());
function remindNotice(now) {
  const r = settings?.reminder;
  if (!r?.until) return '';
  const link = '<a href="#lich">';
  if (r.sig !== signature()) return `<p class="notice">${_('<b>Lịch nhắc trong điện thoại đã cũ:</b> địa chỉ hoặc ngày thu đã đổi. Xoá lịch nhắc cũ rồi {link}tải lại</a>.', { link })}</p>`;
  if (C.addDays(now.date, 21) < r.until) return '';
  return `<p class="notice">${_('<b>Lịch nhắc chỉ có đến {date}.</b> Hãy {link}tải lịch mới</a> để không bị ngắt.', { date: L.longDate(r.until), link })}</p>`;
}

function downloadIcs(form) {
  const when = form.when.value, time = form.time.value;
  const msg = form.querySelector('#remind-msg');
  if (when === 'morning' && time >= '08:00') { msg.textContent = _('Giờ nhắc buổi sáng phải trước 8:00.'); return; }
  const from = C.tokyoNow().date;
  const { text, count } = C.buildIcs(schedule(), { from, days: REMIND_DAYS, when, time, names: CATEGORIES, tr: _, day: L.longDate });
  if (!count) { msg.textContent = _('Lịch của bạn chưa có ngày thu nào. Hãy nhập ở mục Địa chỉ.'); return; }
  save({ ...settings, reminder: { when, time, until: C.addDays(from, REMIND_DAYS - 1), sig: signature() } });
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'lich-vut-rac.ics' });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  msg.textContent = _('Đã tạo {n} lời nhắc. Đổi địa chỉ thì xoá lịch cũ rồi nhập lại.', { n: count });
}

// ---------- Địa chỉ ----------

const options = (list, selected, first) => `<option value="">${first}</option>` + list.map(([v, t]) =>
  `<option value="${esc(v)}" ${String(v) === String(selected) ? 'selected' : ''}>${esc(t)}</option>`).join('');

const draft = {};
function addressForm() {
  if (!draft.mode) Object.assign(draft, settings ?? { mode: 'address' });
  const { mode, town, chome, block, building } = draft;
  const modes = [['address', _('Theo địa chỉ')], ['building', _('Chung cư lớn ở Minamisenju')], ['custom', _('Quận khác')]];
  let body;
  if (mode === 'address') {
    body = `<label>${_('Dán địa chỉ hoặc mã bưu điện')}<input type="text" id="quick" autocomplete="off" maxlength="120" placeholder="荒川2-3-4 / 116-0002"></label>
      <p class="small soft" id="quick-msg" role="status">${_('Hoặc chọn từng ô ở dưới.')}</p><div id="picker">${picker()}</div>`;
  } else if (mode === 'building') {
    body = `<label>${_('Tên toà nhà')}<select data-draft="building">${options(data.buildings.map((x) => [x[0], `${x[0]} (${x[1]})`]), building, _('Chọn toà nhà'))}</select></label>
      <p class="small soft">${_('Toà nhà lớn có lịch riêng. Ngày thu tái chế thì hỏi quản lý rồi nhập ở dưới.')}</p>`;
  } else {
    body = `<label>${_('Tên quận hoặc nơi ở')}<input type="text" data-draft="name" maxlength="40" placeholder="Adachi-ku" value="${esc(draft.name ?? '')}"></label>
      <p class="small soft">${_('Trang hiện chỉ có dữ liệu chính thức của Arakawa-ku. Ở nơi khác, bạn tự nhập ngày thu theo tờ lịch của quận mình.')}</p>`;
  }
  return `<form class="panel" id="address"><fieldset><legend>${_('Nơi bạn ở')}</legend><div class="chips">${modes.map(([k, t]) =>
    `<button type="button" data-mode="${k}" aria-pressed="${mode === k}">${t}</button>`).join('')}</div></fieldset>
    ${body}<button class="primary" ${canSave() ? '' : 'disabled'}>${_('Lưu')}</button></form>`;
}
function picker() {
  const { town, chome, block } = draft, t = data.areas[town], b = t?.[chome];
  return `<div class="row">
      <label>${_('Khu')}<select data-draft="town">${options(Object.keys(data.areas).map((x) => [x, `${x} (${C.TOWNS[x]})`]), town, _('Chọn khu'))}</select></label>
      <label>${_('Chōme')}<select data-draft="chome" ${t ? '' : 'disabled'}>${options(Object.keys(t ?? {}).map((x) => [x, `${x}丁目`]), chome, _('Chọn chōme'))}</select></label>
      <label>${_('Số (番)')}<select data-draft="block" ${b ? '' : 'disabled'}>${options((b ?? []).map((e) => [e[0], e[0]]), block, _('Chọn số'))}</select></label></div>
      <p class="small soft" style="margin-top:.8rem">${_('Ví dụ 荒川2丁目3番4号: chọn 荒川, 2丁目, 3番. Có hai dòng (1) và (2) cho cùng một số thì đối chiếu với bảng ở điểm rác.')}</p>`;
}
const canSave = () => draft.mode === 'custom' || (draft.mode === 'building' ? !!draft.building : !!(draft.town && draft.chome && draft.block));

let openEditor = null;
function editor(s) {
  return C.SCHEDULED.map((c) => {
    const r = s[c], own = settings.overrides?.[c];
    const chip = (attr, v, text, on) => `<button type="button" data-cat="${c}" data-${attr}="${v}" aria-pressed="${on}">${text}</button>`;
    return `<details data-editor="${c}" ${openEditor === c ? 'open' : ''}><summary>${mark(c)}<span class="grow"><b>${_(CATEGORIES[c].vi)}</b><br><span class="small soft">${L.describeRule(r)}${own ? _(', bạn tự nhập') : ''}</span></span><span class="dots" aria-hidden="true">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<i class="${r.d?.includes(d) ? c : ''}">${L.shortDay(d)}</i>`).join('')}</span><span class="small">${_('Sửa')}</span>${icon('right')}</summary>
      <div><div class="chips" role="group" aria-label="${_('Thứ trong tuần')}">${[1, 2, 3, 4, 5, 6, 0].map((d) => chip('day', d, L.fullDay(d), !!r.d?.includes(d))).join('')}</div>
      <div class="chips" role="group" aria-label="${_('Lần trong tháng')}">${[1, 2, 3, 4, 5].map((n) => chip('nth', n, _('Lần {n}', { n }), !!r.d && (!r.n || r.n.includes(n)))).join('')}</div>
      ${own && settings.mode !== 'custom' ? `<div class="chips"><button type="button" data-reset="${c}">${_('Dùng lại lịch của quận')}</button></div>` : ''}</div></details>`;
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

// Bản đồ chọn khu; điền đủ địa chỉ thì hiện luôn ngày thu ở dưới.
function mapCard(preview = true) {
  const s = preview && draft.mode !== 'custom' && canSave() ? C.resolveSchedule(data, draft) : null;
  return `<section class="mapcard"><h2>${_('Chọn khu trên bản đồ')}</h2>
    ${areaMap(draft.mode === 'address' ? draft.town : '', C.TOWNS, _('Chọn khu trên bản đồ'))}
    ${s ? `<div class="preview"><b>${ja(placeName(draft))}</b><ul>${C.SCHEDULED.map((c) =>
      `<li class="${c}">${mark(c)}<span><b>${_(CATEGORIES[c].vi)}</b>${L.describeRule(s[c])}</span></li>`).join('')}</ul></div>`
    : `<p class="small soft">${_('Chạm vào khu bạn ở để điền nhanh. Sơ đồ chỉ cho biết vị trí tương đối, không đúng tỉ lệ.')}</p>`}</section>`;
}
const side = () => (route() === 'lich' ? sampleCalendar() : mapCard());

function viewAddress() {
  const s = schedule();
  const warn = badLink ? `<p class="notice" style="margin:0 0 1rem">${_('Link này không khớp địa chỉ nào trong dữ liệu. Hãy chọn địa chỉ ở dưới.')}</p>` : '';
  const head = hero(`<h1>${_('Địa chỉ và ngày thu')}</h1><p>${s ? `${icon('pin')} ${ja(placeName())}` : _('Chọn địa chỉ ở Arakawa-ku để xem lịch đúng số nhà của bạn.')}</p>`, { slim: true, vehicle: 'tram' });
  if (!s) return `${head}${warn}<div class="cols even">${addressForm()}<div id="side">${mapCard()}</div></div>${about()}`;
  return `${head}${warn}<div class="cols even"><div class="stack">${addressForm()}<div id="side">${mapCard()}</div></div>
    <div><h2>${_('Ngày thu ở {place}', { place: ja(placeName()) })}</h2><p class="soft">${_('Bảng ở điểm rác ghi khác? Mở từng loại để sửa.')}</p>${editor(s)}${sharePanel()}</div></div>${about()}`;
}

// ---------- Link, mã QR và tờ A4 cho toà nhà ----------

const placeUrl = () => `${location.origin}${location.pathname.replace(/index\.html$/, '')}#nha=${C.placeCode(settings)}${L.getLang() === 'en' ? '&lang=en' : ''}`;

function sharePanel() {
  if (!C.placeCode(settings)) return '';
  return `<h2>${_('Dán ở toà nhà')}</h2><div class="panel share">${poster()}<div><p>${_('In tờ A4 song ngữ có mã QR: Việt - Nhật, hoặc Anh - Nhật khi giao diện là tiếng Anh. Ai quét mã cũng ra đúng lịch này, kể cả ngày bạn tự nhập.')}</p>
    <div class="chips"><a class="btn" href="#to-in">${_('Xem và in tờ A4')}</a><button type="button" data-copy>${_('Chép link')}</button></div>
    <p class="small" id="copy-msg" role="status"></p></div></div>`;
}

async function copyLink() {
  const msg = view.querySelector('#copy-msg'), url = placeUrl();
  try { await navigator.clipboard.writeText(url); msg.textContent = _('Đã chép link.'); } catch { msg.textContent = url; }
}

function viewSheet() {
  const s = schedule();
  if (!s || !C.placeCode(settings)) return `<h1>${_('Tờ A4 cho toà nhà')}</h1><p class="lead">${_('Tờ này chỉ có cho địa chỉ ở Arakawa-ku. <a href="#dia-chi">Chọn địa chỉ</a> trước.')}</p>`;
  const missing = C.SCHEDULED.filter((c) => isUnknown(s[c]));
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  return `<div class="screen-only stack"><h1>${_('Tờ A4 cho toà nhà')}</h1>
    ${local ? `<p class="notice">${_('<b>Đang chạy thử trên máy:</b> mã QR này không mở được trên điện thoại. Hãy đưa trang lên mạng rồi mới in.')}</p>` : ''}
    ${missing.length ? `<p class="notice">${_('<b>Chưa có ngày:</b> {list}. <a href="#dia-chi">Nhập ngày</a> trước khi in, hoặc viết tay vào ô trống.', { list: missing.map((c) => _(CATEGORIES[c].vi)).join('; ') })}</p>` : ''}
    <div class="panel"><label>${_('Dòng liên hệ (không bắt buộc)')}<input type="text" id="contact" maxlength="80" placeholder="${_('Tên công ty quản lý, số điện thoại')}" value="${esc(settings.contact ?? '')}"></label>
    <button type="button" class="primary" data-print>${_('In hoặc lưu PDF')}</button>
    <p class="small soft">${_('Đổi ngày thu thì phải in lại: mã QR trên tờ cũ vẫn giữ ngày cũ.')}</p></div></div>
    <div id="sheet">${sheetHtml()}</div>`;
}
const sheetHtml = () => sheet({ place: esc(placeName()), schedule: schedule(), qr: qrSvg(placeUrl(), _('Mã QR mở lịch của toà nhà')), contact: esc(settings.contact ?? '') });

function viewLink() {
  return `<div class="finder"><h1>${_('Đổi sang lịch của {place}?', { place: ja(placeName(pending)) })}</h1>
    <p class="lead">${_('Máy này đang dùng lịch của {place}. Đổi thì các ngày bạn tự nhập cho nơi cũ sẽ mất.', { place: ja(placeName()) })}</p>
    <div class="chips"><button type="button" class="primary" data-link="use">${_('Đổi sang lịch này')}</button><button type="button" data-link="keep">${_('Giữ lịch cũ')}</button></div></div>`;
}

// Mở từ mã QR: #nha=... Máy chưa có lịch thì dùng luôn, có rồi thì hỏi trước khi ghi đè.
function openLink() {
  pending = null;
  badLink = false;
  if (!location.hash.startsWith('#nha=')) return;
  if (location.hash.endsWith('&lang=en') && !savedLang()) setLang('en');
  const place = C.parsePlace(data, location.hash.slice(5));
  if (place && settings && C.placeCode(settings) !== C.placeCode(place)) { pending = place; return; }
  if (place && !settings) save(place);
  badLink = !place;
  history.replaceState(null, '', place ? '#hom-nay' : '#dia-chi');
}

function about() {
  return `<section class="about small soft"><p>${_('Dữ liệu: danh sách ngày thu của 荒川区 (bản 15/12/2026) và bảng ngày thu trên web quận (28/12/2026). Trang này do cá nhân làm, không phải của quận. Nếu khác với bảng ở điểm rác thì theo bảng ở điểm rác.')}</p>
    <p><a href="https://www.city.arakawa.tokyo.jp/portal/gomi/index.html" target="_blank" rel="noopener">${_('Trang rác của Arakawa-ku')}</a>. ${_('Hỏi về nhựa và tái chế: {a}. Hỏi về rác: {b}. Địa chỉ của bạn chỉ lưu trên máy này.', { a: tel(HOTLINE), b: tel('03-3892-4671') })}</p>
    <p>${_('Ảnh đầu trang: {who}, giấy phép CC0.', { who: '<a href="https://commons.wikimedia.org/wiki/File:Toden_Arakawa_Line.jpg" target="_blank" rel="noopener">Drivephotographer, Wikimedia Commons</a>' })}</p></section>`;
}

// ---------- Ngôn ngữ ----------

function savedLang() { try { return localStorage.getItem(LANG_KEY); } catch { return null; } }
const frame = [...document.querySelectorAll('[data-t]')].map((el) => [el, el.textContent]);
const picked = document.getElementById('lang');
function setLang(next) {
  L.setLang(next);
  document.documentElement.lang = picked.value = L.getLang();
  frame.forEach(([el, text]) => { el.textContent = _(text); });
}
picked.innerHTML = Object.entries(L.LANGS).map(([k, name]) => `<option value="${k}">${name}</option>`).join('');
picked.addEventListener('change', () => {
  try { localStorage.setItem(LANG_KEY, picked.value); } catch { /* chế độ riêng tư */ }
  setLang(picked.value);
  if (data) render();
});

// ---------- Điều hướng ----------

const VIEWS = { 'hom-nay': viewToday, 'tra-cuu': viewSearch, lich: viewCalendar, 'dia-chi': viewAddress, 'to-in': viewSheet, nha: viewLink };
const route = () => (pending ? 'nha' : location.hash.slice(1) in VIEWS && location.hash !== '#nha' ? location.hash.slice(1) : 'hom-nay');

function render(enter = false) {
  const now = C.tokyoNow();
  drawnFor = `${now.date}/${now.hour >= C.DEADLINE_HOUR}`;
  view.innerHTML = VIEWS[route()]();
  view.classList.toggle('enter', enter);
  // Trang Lịch: nền đi theo mùa của tháng đang xem.
  setSky(season(Number((route() === 'lich' && schedule() && month ? month : now.date).slice(5, 7))));
  mountStreet(view.querySelector('.stage'), { time: timeOfDay(now.hour), season: season(Number(now.date.slice(5, 7))) });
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

// Chuyển cảnh mờ dần giữa các trang nếu trình duyệt hỗ trợ.
function swap(draw) {
  if (!document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(); return; }
  const t = document.startViewTransition(draw);
  t.ready.catch(() => {}); // bị lượt chuyển sau chen ngang: vẫn vẽ xong, chỉ mất hiệu ứng
  t.finished.catch(() => {});
}
addEventListener('hashchange', () => {
  openLink();
  for (const k in draft) delete draft[k];
  day = null;
  swap(() => {
    render(true);
    scrollTo(0, 0);
    (route() === 'tra-cuu' ? view.querySelector('#q') : view).focus({ preventScroll: true });
  });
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
  } else if (e.target.id === 'quick') {
    const text = e.target.value.trim(), found = C.parseAddress(data, text);
    if (found) {
      Object.assign(draft, { chome: '', block: '' }, found);
      view.querySelector('#picker').innerHTML = picker();
      view.querySelector('#side').innerHTML = side();
      const map = view.querySelector('#map');
      if (map) map.innerHTML = mapCard(false);
      view.querySelector('#address .primary').disabled = !canSave();
    }
    view.querySelector('#quick-msg').textContent = !text ? _('Hoặc chọn từng ô ở dưới.')
      : !found ? _('Chưa nhận ra địa chỉ Arakawa-ku. Hãy chọn từng ô ở dưới.')
        : found.block ? _('Đã điền xong. Kiểm tra lại rồi bấm Lưu.')
          : found.hint ? _('Số {n} có nhiều dòng. Chọn dòng đúng với số nhà (号) của bạn.', { n: found.hint })
            : _('Đã điền một phần. Chọn tiếp các ô còn trống.');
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

function pickTown(town) {
  Object.assign(draft, { mode: 'address', town, chome: '', block: '' });
  rerender();
}
view.addEventListener('keydown', (e) => {
  const area = e.target.closest('[data-town]');
  if (area && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickTown(area.dataset.town); }
});

view.addEventListener('click', (e) => {
  const area = e.target.closest('[data-town]');
  if (area) { pickTown(area.dataset.town); return; }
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
    swap(rerender);
  } else if (d.date) {
    day = d.date;
    view.querySelectorAll('[data-date]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    view.querySelector('#day').innerHTML = dayCard(schedule(), day);
  } else if (d.mode) { draft.mode = d.mode; rerender(); }
  else if (d.day || d.nth) {
    openEditor = d.cat;
    editRule(d.cat, d.day ? 'day' : 'nth', Number(d.day ?? d.nth));
    rerender();
  } else if (d.reset) {
    const { [d.reset]: dropped, ...rest } = settings.overrides;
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

setLang(savedLang() ?? 'vi');
try {
  const res = await fetch('data/arakawa.json');
  if (!res.ok) throw new Error(res.status);
  data = await res.json();
  openLink();
  render(true);
} catch {
  view.innerHTML = `<p class="loading">${_('Không tải được dữ liệu lịch. Kiểm tra mạng rồi tải lại trang.')}</p>`;
}
if ('serviceWorker' in navigator) {
  // Có bản mới: tải lại để HTML, CSS và JS luôn cùng một bản. Đang dùng dở thì đợi tới khi rời trang.
  const updating = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!updating) return;
    if (performance.now() < 10000 && !view.contains(document.activeElement)) location.reload();
    else document.addEventListener('visibilitychange', () => { if (document.hidden) location.reload(); }, { once: true });
  });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
