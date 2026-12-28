// Logic thuần: tính lịch, tìm kiếm, xuất .ics. Không đụng tới DOM để dễ kiểm thử.

export const SCHEDULED = ['burn', 'nonburn', 'plastic', 'cans', 'paper', 'pet', 'cloth'];
export const WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
export const DEADLINE_HOUR = 8;

// ---------- Ngày (chuỗi YYYY-MM-DD, luôn theo giờ Nhật) ----------

export function tokyoNow(now = new Date()) {
  const jst = new Date(now.getTime() + 9 * 3600e3); // Nhật không có giờ mùa hè
  return { date: jst.toISOString().slice(0, 10), hour: jst.getUTCHours() };
}
const utc = (date) => new Date(date + 'T00:00:00Z');
export const addDays = (date, n) => new Date(utc(date).getTime() + n * 864e5).toISOString().slice(0, 10);
export const weekday = (date) => utc(date).getUTCDay();
export const shortDate = (date) => `${Number(date.slice(8))}/${Number(date.slice(5, 7))}`;
// Điền {tên} trong câu; i18n.js dùng chung.
export const fill = (s, vars = {}) => s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
export const longDate = (date) => `${WEEKDAYS[weekday(date)]}, ${shortDate(date)}`;

// ---------- Lịch ----------

// 荒川区: 31/12 đến 3/1 không thu bất kỳ loại nào.
export const isNewYearBreak = (date) => ['12-31', '01-01', '01-02', '01-03'].includes(date.slice(5));

export function matchesRule(rule, date) {
  if (!rule?.d || !rule.d.includes(weekday(date))) return false;
  const nth = Math.ceil(Number(date.slice(8)) / 7);
  return !rule.n || rule.n.includes(nth);
}

// schedule: { burn: rule, ..., newYear: bool }
export function collectionsOn(schedule, date) {
  if (schedule.newYear !== false && isNewYearBreak(date)) return [];
  return SCHEDULED.filter((c) => matchesRule(schedule[c], date));
}

export function nextCollection(schedule, cat, { date, hour }) {
  if (!schedule?.[cat]?.d?.length) return null;
  const start = hour >= DEADLINE_HOUR ? 1 : 0;
  for (let i = start; i < 100; i++) {
    const day = addDays(date, i);
    if (collectionsOn(schedule, day).includes(cat)) return { date: day, inDays: i };
  }
  return null;
}

export function relativeDay(inDays) {
  return inDays === 0 ? 'hôm nay' : inDays === 1 ? 'ngày mai' : `còn ${inDays} ngày`;
}

const SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
export function describeRule(rule) {
  if (!rule || rule.x === 'ask') return 'Chưa rõ ngày';
  if (rule.x === 'own') return 'Theo lịch riêng của toà nhà';
  if (rule.x === 'none' || !rule.d.length) return 'Không thu ở khu này';
  const days = rule.d.map((d) => SHORT[d]).join(' và ');
  return rule.n ? `${days} lần ${rule.n.join(', ')} trong tháng` : `${days} hằng tuần`;
}

export function describeRuleJa(rule) {
  const days = rule.d.map((d) => '日月火水木金土'[d]).join('・');
  return rule.n ? `第${rule.n.join('・')} ${days}曜日` : `毎週 ${days}曜日`;
}

export function resolveSchedule(data, settings) {
  if (!settings) return null;
  let ids = null;
  if (settings.mode === 'address') {
    ids = data.areas[settings.town]?.[settings.chome]?.find((e) => e[0] === settings.block)?.slice(1);
  } else if (settings.mode === 'building') {
    ids = data.buildings.find((b) => b[0] === settings.building)?.slice(2);
  }
  if (!ids && settings.mode !== 'custom') return null;
  const schedule = { newYear: settings.mode !== 'custom' };
  SCHEDULED.forEach((c, i) => {
    schedule[c] = settings.overrides?.[c] ?? (ids ? data.rules[ids[i]] : { x: 'ask' });
  });
  return schedule;
}

// ---------- Link theo toà nhà ----------
// a/arakawa/2/3 = 荒川2丁目3番; b/<mã> = chung cư lớn. Ngày tự nhập đi kèm: &cans=3 (hằng tuần), &pet=3-24 (lần 2, 4).
// Link đã in ra giấy nên không được đổi định dạng này.

export const TOWNS = { 南千住: 'Minamisenju', 荒川: 'Arakawa', 町屋: 'Machiya', 東尾久: 'Higashiogu', 西尾久: 'Nishiogu', 東日暮里: 'Higashinippori', 西日暮里: 'Nishinippori' };

function shortCode(name) { // FNV-1a: mã ngắn, không phụ thuộc thứ tự trong dữ liệu
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(name)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return 'x' + h.toString(36);
}
export const blockCode = (block) => block.match(/^(\d+)番$/)?.[1] ?? shortCode(block);

export function placeCode(settings) {
  const place = settings?.mode === 'address' ? ['a', TOWNS[settings.town].toLowerCase(), settings.chome, blockCode(settings.block)]
    : settings?.mode === 'building' ? ['b', shortCode(settings.building)] : null;
  if (!place) return null;
  const own = SCHEDULED.filter((c) => settings.overrides?.[c]?.d?.length).map((c) => {
    const { d, n } = settings.overrides[c];
    return `&${c}=${d.join('')}${n ? `-${n.join('')}` : ''}`;
  });
  return place.join('/') + own.join('');
}

export function parsePlace(data, code) {
  const [place, ...own] = code.split('&');
  const [kind, a, chome, b] = place.split('/');
  let settings;
  if (kind === 'a') {
    const town = Object.keys(TOWNS).find((t) => TOWNS[t].toLowerCase() === a);
    const block = data.areas[town]?.[chome]?.find((e) => blockCode(e[0]) === b)?.[0];
    settings = block && { mode: 'address', town, chome, block };
  } else if (kind === 'b') {
    const building = data.buildings.find((e) => shortCode(e[0]) === a)?.[0];
    settings = building && { mode: 'building', building };
  }
  if (!settings) return null;
  const digits = (s) => [...new Set(s)].map(Number).sort();
  for (const part of own) {
    const [, cat, d, n] = part.match(/^([a-z]+)=([0-6]+)(?:-([1-5]+))?$/) ?? [];
    if (!SCHEDULED.includes(cat)) continue; // bỏ qua phần lạ, ví dụ utm
    settings.overrides ??= {};
    settings.overrides[cat] = n ? { d: digits(d), n: digits(n) } : { d: digits(d) };
  }
  return settings;
}

// ---------- Tìm kiếm ----------

const kataToHira = (s) => s.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
export const normalizeText = (s) =>
  kataToHira(s.normalize('NFKC').toLowerCase()).replace(/[^\p{L}\p{N}\p{M}ー]+/gu, ' ').trim();
// Chỉ bỏ dấu Latin; giữ dakuten tiếng Nhật (が ≠ か).
export const stripTones = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').normalize('NFC');

// ---------- Nhận địa chỉ dán vào ----------

const POSTCODES = { 1160001: '町屋', 1160002: '荒川', 1160003: '南千住', 1160011: '西尾久', 1160012: '東尾久', 1160013: '西日暮里', 1160014: '東日暮里' };

/** Trả về { town, chome?, block?, hint? }; hint = số 番 có nhiều dòng, người dùng phải tự chọn. */
export function parseAddress(data, raw) {
  let s = raw.normalize('NFKC').toLowerCase().replace(/[一二三四五六七八九](?=丁目)/g, (c) => '一二三四五六七八九'.indexOf(c) + 1);
  let town;
  s = s.replace(/〒?\s*(116)[-‐−–ー\s]?(\d{4})(?!\d)/, (_, a, b) => { town = POSTCODES[a + b]; return ' '; });
  s = s.replace(/荒川区|arakawa[\s-]*(ku|city|ward)\b/g, ' ');
  // 荒川 cũng là tên quận nên xét sau cùng.
  const names = Object.keys(TOWNS).sort((a, b) => (a === '荒川') - (b === '荒川'));
  let rest = s;
  for (const name of names) {
    const romaji = new RegExp(TOWNS[name].toLowerCase().replace(/^(minami|higashi|nishi)/, '$1[\\s-]*'));
    const at = s.includes(name) ? [s.indexOf(name), name.length] : romaji.test(s) ? [s.search(romaji), s.match(romaji)[0].length] : null;
    if (!at) continue;
    town = name;
    const after = s.slice(at[0] + at[1]);
    rest = /\d/.test(after) ? after : s.slice(0, at[0]);
    break;
  }
  if (!town) return null;
  const [chome, number] = rest.match(/\d+/g)?.map((n) => String(Number(n))) ?? [];
  const blocks = data.areas[town]?.[chome]?.map((e) => e[0]);
  if (!blocks) return { town };
  if (blocks.length === 1) return { town, chome, block: blocks[0] };
  const near = blocks.filter((b) => number && b.startsWith(`${number}番`));
  if (near.length === 1 && near[0] === `${number}番`) return { town, chome, block: near[0] };
  return near.length ? { town, chome, hint: `${number}番` } : { town, chome };
}

// ---------- Tìm kiếm (tiếp) ----------

const isJapanese = (s) => /[\u3040-\u30ff\u3400-\u9fff]/.test(s);

export function buildIndex(items, extra = () => []) {
  return items.map((item) => {
    const names = [item.vi, ...item.k, item.ja, ...extra(item)].map(normalizeText);
    return { item, names, plain: names.map(stripTones) };
  });
}

function scoreName(name, query, tokens) {
  if (name === query) return 100;
  if (isJapanese(query)) {
    if (name.startsWith(query)) return 80;
    if (name.includes(query)) return 65;
    return query.length > name.length && name.length >= 2 && isJapanese(name) && query.includes(name) ? 40 : 0;
  }
  if (name.startsWith(query + ' ')) return 85;
  if (` ${name} `.includes(` ${query} `)) return 75;
  const words = name.split(' ');
  if (name.startsWith(query)) return 70;
  if (tokens.every((t, i) => (i < tokens.length - 1 ? words.includes(t) : words.some((w) => w.startsWith(t))))) return 55;
  // Câu dài hơn tên món: "vứt hộp sữa ở đâu"
  if (words.length > 1 && ` ${query} `.includes(` ${name} `)) return 45 + words.length;
  return 0;
}

export function search(index, rawQuery, limit = 20) {
  const query = normalizeText(rawQuery);
  if (!query) return [];
  const plainQuery = stripTones(query);
  const tokens = query.split(' ');
  const plainTokens = plainQuery.split(' ');
  const hits = [];
  for (const e of index) {
    let best = 0;
    e.names.forEach((n, i) => {
      const exact = scoreName(n, query, tokens);
      // Khớp có dấu được ưu tiên hơn khớp không dấu ("dầu" không nên ra "đầu" trước).
      const s = Math.max(exact && exact + 10, scoreName(e.plain[i], plainQuery, plainTokens));
      best = Math.max(best, s - (i === 0 ? 0 : 1));
    });
    if (best) hits.push({ item: e.item, score: best });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit).map((h) => h.item);
}

// ---------- Xuất lịch .ics ----------

const icsEscape = (s) => s.replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');

function fold(line) {
  const enc = new TextEncoder();
  let out = '', size = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (size + n > 74) { out += '\r\n '; size = 1; }
    out += ch; size += n;
  }
  return out;
}

const icsTime = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');

export function buildIcs(schedule, { from, days = 365, when = 'morning', time = '07:00', names, stamp = Date.now(), tr = fill, day = longDate }) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//phan-rac//VI', 'CALSCALE:GREGORIAN', `X-WR-CALNAME:${icsEscape(tr('Lịch vứt rác'))}`];
  let count = 0;
  for (let i = 0; i < days; i++) {
    const date = addDays(from, i);
    const cats = collectionsOn(schedule, date);
    if (!cats.length) continue;
    const alarmDate = when === 'evening' ? addDays(date, -1) : date;
    const start = Date.parse(`${alarmDate}T${time}:00+09:00`);
    if (start <= stamp) continue;
    count++;
    const list = cats.map((c) => tr(names[c].vi)).join(' + ');
    const title = when === 'evening' ? tr('Mai vứt: {list}', { list }) : tr('Vứt rác: {list}', { list });
    const detail = `${cats.map((c) => { const name = tr(names[c].vi); return name === names[c].ja ? name : `${name} (${names[c].ja})`; }).join('\n')}\n${tr('Mang ra trước 8:00 sáng {date}.', { date: day(date) })}`
      + (when === 'evening' ? ` ${tr('Tối nay chỉ phân loại sẵn, đừng mang ra từ đêm.')}` : '');
    lines.push('BEGIN:VEVENT', `UID:${date}@phan-rac`, `DTSTAMP:${icsTime(stamp)}`, `DTSTART:${icsTime(start)}`,
      `DTEND:${icsTime(start + 15 * 60e3)}`, `SUMMARY:${icsEscape(title)}`, `DESCRIPTION:${icsEscape(detail)}`, 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape(title)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return { text: lines.map(fold).join('\r\n') + '\r\n', count };
}
