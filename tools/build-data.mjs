// Chuyển dữ liệu mở của 荒川区 thành data/arakawa.json.
// Dùng: node tools/build-data.mjs <gomi.csv> <syusyubi.html>
import { readFileSync, writeFileSync } from 'node:fs';

const [csvPath, htmlPath] = process.argv.slice(2);
if (!csvPath || !htmlPath) throw new Error('Cần đường dẫn CSV và HTML');

const DAYS = '日月火水木金土';
const problems = [];

// Quy tắc: {d:[thứ], n:[lần trong tháng]} | {x:'ask'|'own'|'none'}
export function parseRule(raw) {
  const s = raw.normalize('NFKC').replace(/毎週|\s/g, '');
  if (s === '') return { x: 'none' };
  if (s === '個別') return { x: 'own' };
  if (s === 'お問い合わせください' || s === '不定期') return { x: 'ask' };
  const m = s.match(/^((?:第?\d・?)+(?:回目)?の?)?([日月火水木金土](?:曜日?)?(?:・[日月火水木金土](?:曜日?)?)*)$/);
  if (!m) { problems.push(raw); return { x: 'ask' }; }
  const d = [...m[2].replace(/曜日?|・/g, '')].map((c) => DAYS.indexOf(c));
  const n = m[1] ? [...m[1].matchAll(/\d/g)].map(Number) : null;
  return n ? { d, n } : { d };
}

const rules = [];
const index = new Map();
const ruleId = (r) => {
  const k = JSON.stringify(r);
  if (!index.has(k)) { index.set(k, rules.length); rules.push(r); }
  return index.get(k);
};

const csv = new TextDecoder('shift_jis').decode(readFileSync(csvPath));
const rows = csv.split(/\r?\n/).filter(Boolean).map((l) => l.split(','));
const header = rows.shift();
if (header[3] !== '燃やすごみ' || header[7] !== 'びん・缶、古紙') throw new Error('CSV đổi cấu trúc: ' + header);

const areas = {};
const add = (town, chome, label, raws) => {
  const list = ((areas[town] ??= {})[chome] ??= []);
  const same = list.filter((e) => e[0] === label || e[0].startsWith(label + ' (')).length;
  if (same) {
    if (same === 1) list.find((e) => e[0] === label)[0] = `${label} (1)`;
    label = `${label} (${same + 1})`;
  }
  // Thứ tự: burn, nonburn, plastic, cans, paper, pet, cloth
  list.push([label, ...raws.map((r) => ruleId(parseRule(r)))]);
};

for (const r of rows) {
  const split = r[7].match(/^古紙：(.+)、びん缶：(.+)$/);
  add(r[0], r[1].replace('丁目', ''), r[2].normalize('NFKC').replace(/~/g, '〜'),
    [r[3], r[4], r[5], split ? split[2] : r[7], split ? split[1] : r[7], r[8], r[9]]);
}

const ASK = 'お問い合わせください';
// CSV bản 2026-12-15 không có 東尾久7丁目; bảng trên web (東尾久七・八丁目) có lịch rác.
if (!areas['東尾久']['7']) add('東尾久', '7', '全域', ['火・金', '1・3回目土', '木', ASK, ASK, ASK, ASK]);

// Chung cư lớn: bảng web liệt kê theo tên toà nhà, chỉ có rác/nhựa; ngày tái chế do toà nhà quy định.
const buildings = [];
const html = readFileSync(htmlPath, 'utf8');
const tail = html.slice(html.lastIndexOf('大型集合住宅'));
const text = (h) => h.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
let chome = '';
for (const m of tail.matchAll(/<h\d[^>]*>([\s\S]*?)<\/h\d>|<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
  if (m[1] !== undefined) { chome = text(m[1]); continue; }
  const c = [...m[2].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((x) => text(x[1]));
  if (c.length < 4 || c[0] === '物件名') continue;
  buildings.push([`${c[0]}`, chome, ...[c[1], c[2], c[3], '個別', '個別', '個別', '個別'].map((r) => ruleId(parseRule(r)))]);
}

if (problems.length) throw new Error('Không hiểu quy tắc: ' + [...new Set(problems)].join(' | '));
const count = Object.values(areas).flatMap((t) => Object.values(t)).flat().length;
writeFileSync(new URL('../data/arakawa.json', import.meta.url), JSON.stringify({
  ward: '荒川区', updated: '2026-12-15', rules, areas, buildings,
}));
console.log({ addresses: count, csvRows: rows.length, rules: rules.length, buildings: buildings.length });
