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
