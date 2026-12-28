// Đồ họa SVG nội tuyến: biểu tượng và cảnh phố ở đầu trang Hôm nay.

const PATHS = {
  today: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  left: '<path d="m14.5 5-7 7 7 7"/>',
  right: '<path d="m9.5 5 7 7-7 7"/>',
  burn: '<path d="M12 3c.6 3.6 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.3 1.1-3.7 2.2-4.9.3 1.5 1 2.2 1.8 2.500C10.2 8.5 10.3 5.5 12 3z"/>',
  nonburn: '<path d="M5 7h11v7a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 9h1.500a2.5 2.5 0 0 1 0 5H16M10 7l1.5 3-2 2 1.5 3"/>',
  plastic: '<path d="M10 3h4v3h-4zM9 6h6c1.5 1.5 2 3 2 5v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8c0-2 .5-3.5 2-5zM7 12h10M7 17h10"/>',
  cans: '<path d="M4 8h7v11a1.5 1.5 0 0 1-1.5 1.500h-4A1.5 1.5 0 0 1 4 19zM5 5.500h5L11 8H4zM15.5 3.500h3V8c1 .8 1.5 1.7 1.5 3v8a1.5 1.5 0 0 1-1.5 1.500h-3A1.5 1.5 0 0 1 14 19v-8c0-1.3.5-2.2 1.5-3z"/>',
  paper: '<path d="M4 5h13v13a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2zM17 9h3.500v9a2 2 0 0 1-2 2M7 8.500h7M7 12h7M7 15.500h4"/>',
  pet: '<path d="M10.2 2.500h3.600V5h-3.600zM10.2 5c0 2.5-2.7 3-2.7 6l.8 2-.8 2v4.500a2 2 0 0 0 2 2h5a2 2 0 0 0 2-2V15l-.8-2 .8-2c0-3-2.7-3.5-2.7-6"/>',
  cloth: '<path d="m9 4-5.5 3 2 4.500L8 10.500V20h8v-9.500l2.5 1 2-4.500L15 4c-.5 1.5-1.6 2.2-3 2.200S9.5 5.5 9 4z"/>',
  sodai: '<path d="M6 11V7.500A2.5 2.5 0 0 1 8.5 5h7A2.5 2.5 0 0 1 18 7.500V11M3 12.500a1.75 1.75 0 0 1 3.5 0V14h11v-1.500a1.75 1.75 0 0 1 3.5 0V18H3zM5.5 18v2M18.5 18v2"/>',
  shop: '<path d="M5 11v9h14v-9M4 5h16l1 4.500a2.5 2.5 0 0 1-4.5 1 2.6 2.6 0 0 1-4.5 0 2.6 2.6 0 0 1-4.5 0 2.5 2.5 0 0 1-4.5-1zM10 20v-5h4v5"/>',
};
PATHS.bell = '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500a2 2 0 0 0 4 0M12 5V3"/>';
PATHS.drop = PATHS.pin;

export const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name] ?? PATHS.shop}</svg>`;

const windows = (x, y, cols, rows, dx, dy, w, h) => Array.from({ length: cols * rows }, (_, i) =>
  `<rect class="s-win${i % 3 === 1 ? ' dim' : ''}" x="${x + (i % cols) * dx}" y="${y + Math.floor(i / cols) * dy}" width="${w}" height="${h}" rx="1.5"/>`).join('');

const house = (x, w, h, roof, cls) => `<g transform="translate(${x} 222)"><rect class="${cls}" y="${-h}" width="${w}" height="${h}"/>
  <path class="s-roof" d="M-7 ${-h}h${w + 14}l-16-${roof}H9z"/>${windows(12, 14 - h, 2, 1, w / 2 - 4, 0, w / 2 - 20, 18)}
  <rect class="s-roof" x="${w / 2 - 8}" y="-28" width="16" height="28"/></g>`;

const pole = (x) => `<path class="s-pole" d="M${x} 222V72M${x - 17} 84h34M${x - 12} 95h24"/>`;

const wheel = (x) => `<g transform="translate(${x} -14)"><g class="wheel"><circle r="14" fill="#1b2730"/><circle r="6" fill="#c9d5dd"/><path d="M-6 0H6M0-6V6" stroke="#1b2730" stroke-width="1.5"/></g></g>`;

const truck = `<g class="truck">
  <rect x="6" y="-24" width="222" height="9" rx="3" fill="#33454f"/>
  <path d="M10-22v-52q0-20 20-20h108q8 0 8 8v64z" fill="#2a86bd"/><path d="M10-22v-52q0-20 20-20h10v72z" fill="#1d6a98"/>
  <path d="M10-52h136v9H10z" fill="#ffd84a"/><path d="M62-86v28M86-86v28M110-86v28" stroke="#1d6a98" stroke-width="3" stroke-linecap="round"/>
  <path d="M154-22v-56q0-6 6-6h37q6 0 9 6l15 30q4 7 4 12v14z" fill="#f7fafb"/><path d="M178-75h16q4 0 6 4l12 25h-34z" fill="#8cc3de"/>
  <path d="M154-36h71v8h-71z" fill="#2a86bd"/><rect x="219" y="-35" width="7" height="8" rx="2" fill="#ffd84a"/>${wheel(48)}${wheel(188)}</g>`;

// Tàu điện 都電荒川線, chạy ngang vào ngày không thu rác.
const tram = `<g class="truck"><path d="M0-14v-66q0-10 10-10h230q10 0 10 10v66z" fill="#f6efe0"/><path d="M0-36h250v22H0z" fill="#d9617c"/>
  ${[14, 92, 130, 206].map((x) => `<rect x="${x}" y="-78" width="30" height="32" rx="3" fill="#5f8ba6"/>`).join('')}
  <path d="M52-78h32v62H52zM168-78h32v62h-32z" fill="#e6dcc6"/><path d="M57-73h22v36H57zM173-73h22v36h-22z" fill="#5f8ba6"/>
  <path d="M105-90l20-18 20 18M108-108h34" fill="none" stroke="#33454f" stroke-width="3"/>${wheel(42)}${wheel(208)}</g>`;

const bag = (cat, kanji, fromEnd) => `<g class="bag ${cat}" transform="translate(${872 - fromEnd * 43} 232)">
  <path d="M-15 0q-9-6-5-20 3-12 14-17l-5-9q6 3 11 0 5 3 11 0l-5 9q11 5 14 17 4 14-5 20z"/>
  <text y="-9" lang="ja">${kanji}</text></g>`;

/** time: morning | day | dusk | night. bags: [loại, chữ]. vehicle: 'truck' | 'tram'. */
export function scene({ time, bags = [], vehicle = 'truck' }) {
  const stars = [[740, 36], [800, 58], [900, 20], [1130, 95]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join('');
  return `<svg class="scene" viewBox="0 0 1200 260" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
  ${time === 'night' ? stars : ''}<circle class="s-sun" cx="1062" cy="58" r="27"/>
  <g class="s-cloud"><path d="M820 66a15 15 0 0 1 15-15 22 22 0 0 1 42-4 17 17 0 0 1 24 19z"/></g>
  <path class="s-far" d="M0 222v-52h54v-20h46v34h60v-46h38v30h66v-22h52v40h70v-54h44v36h58v-24h60v30h52v-56h50v44h42v-22h64v36h48v-60h56v42h58v-26h52v40h60v-58h48v36h60v-20h62v42z"/>
  <path class="s-far" d="M668 222l9-104h-5v-7h7l3-26h-4v-6h5l2-58h2l2 58h5v6h-4l3 26h7v7h-5l9 104z"/>
  ${house(26, 96, 52, 22, 's-near')}${house(142, 84, 66, 20, 's-near2')}
  <rect class="s-near" x="248" y="128" width="118" height="94"/>${windows(260, 139, 4, 3, 26, 26, 16, 14)}
  ${house(388, 104, 54, 24, 's-near2')}${house(516, 88, 64, 20, 's-near')}
  <rect class="s-near2" x="628" y="106" width="138" height="116"/>${windows(641, 118, 4, 4, 30, 25, 20, 14)}
  ${house(792, 100, 58, 24, 's-near')}
  <rect class="s-near" x="916" y="92" width="112" height="130"/>${windows(928, 104, 3, 4, 34, 27, 24, 15)}
  ${house(1054, 112, 64, 24, 's-near2')}
  <path class="s-wire" d="M-10 80Q180 104 372 84T778 84T1210 84M-10 92Q180 116 372 95T778 95T1210 95"/>${pole(372)}${pole(778)}${pole(1042)}
  <path class="s-walk" d="M0 222h1200v14H0z"/><path class="s-road" d="M0 236h1200v24H0z"/><path d="M0 249h1200" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="26 22"/>
  ${bags.map(([c, k], i) => bag(c, k, bags.length - 1 - i)).join('')}<g transform="translate(${vehicle === 'tram' ? 860 : 902} 248)">${vehicle === 'tram' ? tram : truck}</g></svg>`;
}

// ---------- Dải tranh theo mùa ở đầu lịch tháng ----------

const MOTIFS = {
  winter: '<path d="M0-9V9M-8-4.500 8 4.500M-8 4.500 8-4.500" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
  spring: '<path d="M0 8C-9 3-9-6-3-8L0-5 3-8C9-6 9 3 0 8z" fill="#f49ab5"/>',
  summer: '<circle r="8" fill="#fff" fill-opacity=".45" stroke="#fff" stroke-width="1.600"/><path d="M-4-3a5 5 0 0 1 4-2" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>',
  autumn: '<path d="M0-12 3-5 10-7 7-1 12 3 5 4 6 11 0 7-6 11-5 4-12 3-7-1-10-7-3-5z" fill="#d9572f"/>',
};
export const season = (m) => ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][m - 1];
export function seasonArt(m) {
  const s = season(m);
  const spots = [[90, 34], [215, 82], [330, 28], [420, 70], [520, 24], [590, 92], [700, 40], [765, 84]];
  return `<svg class="season-art" viewBox="0 0 800 150" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <circle class="a-sun" cx="700" cy="46" r="24"/><path class="a-fuji" d="M400 150 524 52q16-10 32 0l124 98z"/><path fill="#fff" d="m494 76 30-24q16-10 32 0l30 24-14 8-14-9-16 11-17-11-15 10z"/>
    <path class="a-hill" d="M0 150v-20q90-34 190-10t200 4 190-6 220 0v22z"/><path class="a-hill2" d="M0 150v-8q140-22 290-6t270-4 240 2v16z"/>
    ${spots.map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 47}) scale(${0.7 + (i % 3) * 0.2})"><g class="fall" style="animation-delay:-${i * 1.3}s">${MOTIFS[s]}</g></g>`).join('')}</svg>`;
}

// ---------- Sơ đồ 7 khu của Arakawa-ku (vị trí tương đối, không đúng tỉ lệ) ----------

const AREAS = {
  西尾久: ['30,118 170,84 190,204 62,220', 112, 152], 東尾久: ['170,84 300,62 310,192 190,204', 243, 130], 町屋: ['300,62 430,82 435,192 310,192', 369, 130],
  荒川: ['435,192 430,112 492,132 482,290 330,286 310,192', 402, 236], 南千住: ['492,132 562,112 616,182 600,292 482,290', 548, 212],
  西日暮里: ['190,204 310,192 322,242 250,322 168,264', 246, 250], 東日暮里: ['322,242 330,286 482,290 470,344 330,352 250,322', 372, 318],
};
export function areaMap(selected, names, label) {
  return `<svg class="map" viewBox="0 20 640 350" role="group" aria-label="${label}">
    <path class="river" d="M-10 84C90 52 200 36 300 34s140 20 200 56 150 10 160 130v90"/><text class="river-name" x="560" y="76" lang="ja">隅田川</text>
    ${Object.entries(AREAS).map(([k, [points, x, y]], i) => `<g class="area a${i % 4}" data-town="${k}" role="button" tabindex="0" aria-pressed="${k === selected}" aria-label="${k} ${names[k]}">
      <polygon points="${points}"/><text x="${x}" y="${y}" lang="ja">${k}</text><text class="ro" x="${x}" y="${y + 17}">${names[k]}</text></g>`).join('')}
    <path class="rail" d="M476 300C470 240 462 172 400 168S200 182 48 188"/></svg>`;
}

/** Hình nhỏ của tờ A4 có mã QR. */
export const poster = () => `<svg class="poster" viewBox="0 0 120 160" aria-hidden="true"><rect x="6" y="8" width="108" height="148" rx="5" fill="#14304a" opacity=".14"/><rect x="4" y="4" width="108" height="148" rx="5" fill="#fff" stroke="#b9c6cf"/>
  <path d="M14 16h52" stroke="#14304a" stroke-width="6" stroke-linecap="round"/>${['burn', 'nonburn', 'plastic', 'cans', 'paper', 'pet', 'cloth'].map((c, i) =>
  `<g class="${c}"><rect x="12" y="${26 + i * 11.500}" width="92" height="9" rx="2.500" style="fill:var(--c)"/><rect x="14.500" y="${28 + i * 11.500}" width="5" height="5" rx="1" fill="#fff"/></g>`).join('')}
  <path d="M12 112h32v32H12z" fill="#14304a"/><path d="M15 115h8v8h-8zM33 115h8v8h-8zM15 133h8v8h-8zM27 116h3v8h-3zM27 128h6v3h-6zM36 128h5v6h-5zM28 136h5v5h-5z" fill="#fff"/><path d="M52 118h50M52 127h42M52 136h46" stroke="#b9c6cf" stroke-width="4" stroke-linecap="round"/></svg>`;
