// Tờ A4 song ngữ Việt - Nhật để dán ở toà nhà.
import { SCHEDULED, describeRule, describeRuleJa } from './core.js';
import { CATEGORIES } from './data/items.js';
import { icon } from './art.js';

// Bản tiếng Nhật của CATEGORIES[...].how. Sửa một bên thì sửa cả bên kia.
const HOW_JA = {
  burn: '中身の見える袋に入れ、口をしばる。生ごみは水を切る。',
  nonburn: '中身の見える袋に入れる。鋭利なものは紙で包み「キケン」と書く。',
  plastic: 'すすいで、中身の見える袋にまとめる。プラスチックだけのもの、一辺30cmまで。',
  cans: 'すすいで、コンテナに直接入れる。袋は持ち帰る。',
  paper: '種類ごとに分け、ひもでしばる。粘着テープは使わない。',
  pet: 'キャップとラベルを外し、すすいでつぶし、ネットに入れる。トレイは洗ってネットに入れる。',
  cloth: '透明な袋に入れ「古布」と書く。雨の日は出さない。',
};
export const isUnknown = (rule) => rule.x === 'ask' || rule.x === 'own';

export function sheet({ place, schedule, qr, contact }) {
  const rows = SCHEDULED.filter((c) => schedule[c].x !== 'none').map((c) => {
    const r = schedule[c], k = CATEGORIES[c];
    const days = isUnknown(r) ? '<span class="blank"></span>' : `<b>${describeRule(r)}</b><b lang="ja">${describeRuleJa(r)}</b>`;
    return `<li class="${c}"><span class="mark" lang="ja" aria-hidden="true">${k.mark}</span>${icon(c)}
      <div class="name"><b>${k.vi}</b><b lang="ja">${k.ja}</b></div><div class="days">${days}</div>
      <div class="how"><p>${k.how}</p><p lang="ja">${HOW_JA[c]}</p></div></li>`;
  }).join('');
  return `<article class="sheet"><header><div><h2>Lịch vứt rác <span lang="ja">ごみ・資源の収集日</span></h2><p lang="ja">${place}</p></div></header>
    <ul>${rows}</ul>
    <footer>${qr}<div>
      <p class="scan"><b>Quét mã để xem hôm nay vứt gì, bằng tiếng Việt</b><span lang="ja">今日の収集をベトナム語で確認できます</span></p>
      <p><b>Mang ra trước 8:00 sáng ngày thu.</b> Không để rác qua đêm.<br><span lang="ja">収集日の朝8時までに出してください。前の晩には出さないでください。</span></p>
      <p><b>Nghỉ Tết 31/12 đến 3/1:</b> không thu loại nào. <span lang="ja">12月31日から1月3日は収集がありません。</span></p>
      <p><b>Rác cồng kềnh</b> (có cạnh trên 30cm): đặt lịch trước, có phí. <span lang="ja">粗大ごみは事前申込制・有料</span>: 03-6420-3353</p>
      ${contact ? `<p class="contact"><b>Liên hệ <span lang="ja">お問い合わせ</span>:</b> ${contact}</p>` : ''}</div></footer>
    <p class="source">Theo dữ liệu của <span lang="ja">荒川区</span> (15/12/2026, 28/12/2026) và ngày do người lập tờ này nhập. Không phải tờ của quận. Nếu khác với bảng ở điểm rác thì theo bảng ở điểm rác. <span lang="ja">区の発行物ではありません。集積所の表示と異なる場合は、集積所の表示に従ってください。</span></p></article>`;
}
