import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as C from '../core.js';
import { qrMatrix } from '../qr.js';
import { TEXT } from '../data/lang.js';
import { version } from '../tools/stamp.mjs';
import { ITEMS, CATEGORIES, SOURCES } from '../data/items.js';

const data = JSON.parse(readFileSync(new URL('../data/arakawa.json', import.meta.url)));
const at = (town, chome, block) => {
  const s = C.resolveSchedule(data, { mode: 'address', town, chome, block });
  assert.ok(s, `${town}${chome}-${block}`);
  return s;
};

// Chép tay từ bảng 年末年始 trên あらかわ区報 No.1904 (11/12/2026), 15/12 đến 17/1.
const GOLDEN = [
  [['荒川', '3', '1番'], '17 21 24 28 | 4 7 11 14', '15 | 5', '19 26 | 9 16'],
  [['荒川', '1', '50番'], '17 21 24 28 | 4 7 11 14', '15 | 5', '19 26 | 9 16'],
  [['南千住', '1', '1番'], '17 21 24 28 | 4 7 11 14', '18 | 15', '16 23 30 | 6 13'],
  [['町屋', '8', '1番'], '17 21 24 28 | 4 7 11 14', '19 | 16', '19 26 | 9 16'],
  [['荒川', '2', '1番'], '17 21 24 28 | 4 7 11 14', '22 | 12', '19 26 | 9 16'],
  [['南千住', '2', '1番'], '17 21 24 28 | 4 7 11 14', '25 | 8', '16 23 30 | 6 13'],
  [['東尾久', '4', '1番'], '15 18 22 25 29 | 5 8 12 15', '16 | 6', '21 28 | 4 11'],
  [['東尾久', '7', '全域'], '15 18 22 25 29 | 5 8 12 15', '19 | 16', '17 24 | 7 14'],
  [['西尾久', '6', '1番'], '15 18 22 25 29 | 5 8 12 15', '19 | 16', '21 28 | 4 11'],
  [['西尾久', '4', '1番'], '15 18 22 25 29 | 5 8 12 15', '23 | 13', '21 28 | 4 11'],
  [['東尾久', '6', '1番'], '15 18 22 25 29 | 5 8 12 15', '26 | 9', '17 24 | 7 14'],
  [['東尾久', '2', '10番'], '16 19 23 26 30 | 6 9 13 16', '21 | 4', '15 22 29 | 5 12'],
  [['東日暮里', '6', '1番'], '16 19 23 26 30 | 6 9 13 16', '17 | 7', '18 25 | 8 15'],
  [['西日暮里', '3', '1番'], '16 19 23 26 30 | 6 9 13 16', '17 | 7', '15 22 29 | 5 12'],
  [['荒川', '6', '1番'], '16 19 23 26 30 | 6 9 13 16', '28 | 11', '15 22 29 | 5 12'],
  [['西日暮里', '5', '1番'], '16 19 23 26 30 | 6 9 13 16', '28 | 11', '18 25 | 8 15'],
  [['東日暮里', '2', '1番'], '16 19 23 26 30 | 6 9 13 16', '24 | 14', '18 25 | 8 15'],
];
test('lịch khớp bảng Tết chính thức của quận', () => {
  for (const [addr, ...expected] of GOLDEN) {
    const s = at(...addr);
    ['burn', 'nonburn', 'plastic'].forEach((cat, i) => {
      const got = { 12: [], '01': [] };
      for (let d = '2026-12-15'; d <= '2027-01-17'; d = C.addDays(d, 1)) {
        if (C.collectionsOn(s, d).includes(cat)) got[d.slice(5, 7)].push(Number(d.slice(8)));
      }
      assert.equal(`${got[12].join(' ')} | ${got['01'].join(' ')}`, expected[i], `${addr.join('')} ${cat}`);
    });
  }
});

test('không thu gì từ 31/12 đến 3/1 ở mọi địa chỉ', () => {
  for (const t in data.areas) for (const c in data.areas[t]) for (const [b] of data.areas[t][c]) {
    const s = at(t, c, b);
    for (const d of ['2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']) assert.deepEqual(C.collectionsOn(s, d), []);
  }
});

test('địa chỉ: nhãn không trùng, mọi địa chỉ đều có ngày rác cháy', () => {
  for (const t in data.areas) for (const c in data.areas[t]) {
    const labels = data.areas[t][c].map((e) => e[0]);
    assert.equal(new Set(labels).size, labels.length, t + c);
    for (const e of data.areas[t][c]) assert.equal(data.rules[e[1]].d.length, 2);
  }
});

test('lượt kế tiếp: sau 8:00 thì bỏ qua hôm nay và nhảy qua kỳ nghỉ', () => {
  const s = at('荒川', '3', '1番');
  assert.equal(C.nextCollection(s, 'burn', { date: '2026-12-28', hour: 7 }).date, '2026-12-28');
  assert.equal(C.nextCollection(s, 'burn', { date: '2026-12-28', hour: 8 }).date, '2027-01-04');
});

test('giờ Nhật không phụ thuộc múi giờ thiết bị', () => {
  assert.deepEqual(C.tokyoNow(new Date('2026-12-28T15:30:00Z')), { date: '2026-12-29', hour: 0 });
});

test('lịch tự nhập ghi đè được từng loại', () => {
  const s = C.resolveSchedule(data, { mode: 'custom', overrides: { burn: { d: [2] } } });
  assert.deepEqual(C.collectionsOn(s, '2026-12-29'), ['burn']);
  assert.equal(C.nextCollection(s, 'pet', { date: '2026-12-29', hour: 1 }), null);
});

const index = C.buildIndex(ITEMS);
const top = (q) => C.search(index, q)[0]?.ja;
test('tìm kiếm tiếng Việt, không dấu và tiếng Nhật', () => {
  const cases = {
    'hộp sữa': '牛乳パック', 'hop sua': '牛乳パック', 牛乳パック: '牛乳パック', ぎゅうにゅう: '牛乳パック', 'vứt hộp sữa ở đâu': '牛乳パック',
    'chai nhựa': 'ペットボトル', ぺっとぼとる: 'ペットボトル', 'dầu ăn': '食用油', 'dầu gội': '洗剤等の容器', pin: '乾電池', 'pin sạc': '小型充電式電池',
    'sạc dự phòng': 'モバイルバッテリー', 'tủ lạnh': '冷蔵庫・冷凍庫', ふとん: '布団', dao: '包丁・はさみ', 傘: '傘', 'Ô': '傘', 'bình xịt': 'スプレー缶・カセットボンベ',
    ダンボール: '段ボール', 'quần áo': '古着・衣類', スマホ: '携帯電話・スマートフォン', 'bật lửa': 'ライター', 'khay xop': '発泡スチロール製食品用トレイ',
    'lon bia': 'アルミ缶・スチール缶', 'bóng đèn': '電球・LED', 'xe đạp': '自転車', bỉm: '紙おむつ', 'máy tính': 'パソコン', ghế: '机・椅子・棚・タンス', 缶: 'アルミ缶・スチール缶',
  };
  for (const [q, ja] of Object.entries(cases)) assert.equal(top(q), ja, q);
  assert.deepEqual(C.search(index, 'xyzabc'), []);
  assert.deepEqual(C.search(index, '  '), []);
});

test('mọi món đều có nhóm, nguồn và các bước hợp lệ', () => {
  for (const i of ITEMS) {
    assert.ok(CATEGORIES[i.cat], i.vi); assert.ok(SOURCES[i.src], i.vi); assert.ok(i.steps.every(Boolean), i.vi);
    if (i.alt) assert.ok(CATEGORIES[i.alt], i.vi);
    for (const [, c] of i.parts ?? []) assert.ok(CATEGORIES[c], i.vi);
  }
});

test('.ics: đúng giờ, dòng không quá 75 byte, bỏ kỳ nghỉ Tết', () => {
  const { text, count } = C.buildIcs(at('荒川', '3', '1番'), {
    from: '2026-12-28', days: 10, when: 'evening', time: '20:00', names: CATEGORIES, stamp: Date.parse('2026-12-28T00:00:00Z'),
  });
  assert.equal(count, (text.match(/BEGIN:VEVENT/g) ?? []).length);
  assert.match(text, /UID:2027-01-04@phan-rac/);
  assert.match(text, /DTSTART:20270103T110000Z/);
  assert.doesNotMatch(text, /UID:(2026-12-31|2027-01-0[123])@/);
  for (const l of text.split('\r\n')) assert.ok(new TextEncoder().encode(l).length <= 75);
});

test('link toà nhà: mọi địa chỉ và chung cư đi rồi về đúng chỗ', () => {
  const all = data.buildings.map((b) => ({ mode: 'building', building: b[0] }));
  for (const town in data.areas) for (const chome in data.areas[town]) for (const [block] of data.areas[town][chome]) all.push({ mode: 'address', town, chome, block });
  for (const s of all) assert.deepEqual(C.parsePlace(data, C.placeCode(s)), s);
  const own = { mode: 'building', building: data.buildings[0][0], overrides: { cans: { d: [3] }, pet: { d: [1, 5], n: [2, 4] } } };
  assert.deepEqual(C.parsePlace(data, C.placeCode(own)), own);
  // Định dạng đã in ra giấy, không được đổi.
  assert.equal(C.placeCode({ mode: 'address', town: '荒川', chome: '2', block: '3番' }), 'a/arakawa/2/3');
});

test('link hỏng hoặc có phần lạ thì không gây lỗi', () => {
  for (const bad of ['', 'a', 'a/xxx/1/1', 'a/arakawa/99/1', 'a/arakawa/2/9999', 'b/xzzz', '%E0%A4%A']) assert.equal(C.parsePlace(data, bad), null, bad);
  assert.deepEqual(C.parsePlace(data, 'a/arakawa/2/3&utm=1&cans=9&pet='), { mode: 'address', town: '荒川', chome: '2', block: '3番' });
});

test('mã QR: đúng kích thước, link quá dài thì báo lỗi', () => {
  assert.equal(qrMatrix('a'.repeat(14)).length, 21);
  assert.equal(qrMatrix('a'.repeat(15)).length, 25);
  assert.equal(qrMatrix('a'.repeat(213)).length, 57);
  assert.throws(() => qrMatrix('a'.repeat(214)), RangeError);
});

test('bảng dịch: không thiếu câu nào, giữ đủ {biến} và thẻ HTML', () => {
  const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  const keys = new Set(['Chưa rõ ngày', 'Theo lịch riêng của toà nhà', 'Không thu ở khu này']);
  for (const f of ['app.js', 'sheet.js', 'i18n.js', 'core.js']) {
    for (const m of read(f).matchAll(/[^\w](?:_|own|tr)\('((?:[^'\\]|\\.)*)'/g)) keys.add(m[1]);
  }
  for (const m of read('index.html').matchAll(/data-t>([^<]+)/g)) keys.add(m[1]);
  for (const m of read('app.js').match(/EXAMPLES = \[(.*)\]/)[1].matchAll(/'([^']+)'/g)) keys.add(m[1]);
  for (const c of Object.values(CATEGORIES)) keys.add(c.vi).add(c.how);
  for (const i of ITEMS) for (const s of [...i.steps, i.note, i.danger, ...(i.parts ?? []).map((p) => p[0])]) if (s) keys.add(s);
  assert.ok(keys.size > 300);
  // Tham số tên _ sẽ che mất hàm dịch.
  for (const f of ['app.js', 'sheet.js']) assert.doesNotMatch(read(f), /\(_[,)]|: _[,\s}]*\.\.\./, f);
  const shape = (s) => (s.match(/\{\w+\}|<[^>]+>/g) ?? []).sort().join();
  for (const k of keys) {
    assert.ok(TEXT[k]?.[0] && TEXT[k]?.[1], `thiếu bản dịch: ${k}`);
    for (const t of TEXT[k]) assert.equal(shape(t), shape(k), k);
  }
  for (const i of ITEMS) assert.ok(TEXT[i.vi]?.[0], `thiếu tên tiếng Anh: ${i.vi}`);
});

test('nhận địa chỉ dán vào', () => {
  const cases = {
    '〒116-0002 東京都荒川区荒川2丁目3番4号': { town: '荒川', chome: '2', block: '3番' }, '116-0001': { town: '町屋' },
    '2-3-4 Machiya, Arakawa-ku, Tokyo': { town: '町屋', chome: '2', block: '3番' }, 'Nishi-Nippori 5-1-2': { town: '西日暮里', chome: '5', block: '1番' },
    東尾久7丁目2番1号: { town: '東尾久', chome: '7', block: '全域' }, '荒川区西尾久８－４４－１': { town: '西尾久', chome: '8', hint: '44番' },
  };
  for (const [text, want] of Object.entries(cases)) assert.deepEqual(C.parseAddress(data, text), want, text);
  assert.equal(C.parseAddress(data, '足立区千住1-1'), null);
});

test('món đồ khớp với arakawa-garbage-data.json', () => {
  const main = JSON.parse(readFileSync(new URL('../arakawa-garbage-data.json', import.meta.url))).mon_do;
  assert.deepEqual(main.map((m) => [m.vi, m.ja, m.loai, m.cach_bo, !!m.suy_ra]), ITEMS.map((i) => [i.vi, i.ja, i.cat, i.steps, !!i.inferred]));
});

test('sw.js mang đúng mã phiên bản (nếu lỗi: chạy npm run stamp)', () => {
  assert.match(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), new RegExp(`VERSION = '${version()}'`));
});
