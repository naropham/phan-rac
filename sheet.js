// Tờ A4 song ngữ để dán ở toà nhà: Việt - Nhật, hoặc Anh - Nhật khi giao diện là tiếng Anh.
import { SCHEDULED } from './core.js';
import { _, describeRule, getLang } from './i18n.js';
import { CATEGORIES } from './data/items.js';
import { icon } from './art.js';

export const isUnknown = (rule) => rule.x === 'ask' || rule.x === 'own';

export function sheet({ place, schedule, qr, contact }) {
  const to = getLang() === 'en' ? 'en' : 'vi';
  // Mỗi câu in hai bản: tiếng của người thuê, rồi tiếng Nhật.
  const own = (text) => _(text, {}, to), ja = (text) => `<span lang="ja">${_(text, {}, 'ja')}</span>`;
  const rows = SCHEDULED.filter((c) => schedule[c].x !== 'none').map((c) => {
    const r = schedule[c], k = CATEGORIES[c];
    const days = isUnknown(r) ? '<span class="blank"></span>' : `<b>${describeRule(r, to)}</b><b lang="ja">${describeRule(r, 'ja')}</b>`;
    return `<li class="${c}"><span class="mark" lang="ja" aria-hidden="true">${k.mark}</span>${icon(c)}
      <div class="name"><b>${own(k.vi)}</b><b lang="ja">${k.ja}</b></div><div class="days">${days}</div>
      <div class="how"><p>${own(k.how)}</p><p>${ja(k.how)}</p></div></li>`;
  }).join('');
  const both = (text) => `<p>${own(text)}<br>${ja(text)}</p>`;
  const scan = _('Quét mã để xem hôm nay vứt gì, bằng tiếng Việt', {}, to), source = _('Theo dữ liệu của 荒川区 (15/12/2026, 28/12/2026) và ngày do người lập tờ này nhập. Không phải tờ của quận. Nếu khác với bảng ở điểm rác thì theo bảng ở điểm rác.', {}, to);
  return `<article class="sheet" lang="${to}"><header><h2>${own('Lịch vứt rác')} <span lang="ja">ごみ・資源の収集日</span></h2><p lang="ja">${place}</p></header>
    <ul>${rows}</ul>
    <footer>${qr}<div>
      <p class="scan"><b>${scan}</b><span lang="ja">${to === 'en' ? '今日の収集を英語で確認できます' : '今日の収集をベトナム語で確認できます'}</span></p>
      ${[_('<b>Mang ra trước 8:00 sáng ngày thu.</b> Không để rác qua đêm.', {}, 'vi'), _('<b>Nghỉ Tết 31/12 đến 3/1:</b> không thu loại nào.', {}, 'vi'), _('<b>Rác cồng kềnh</b> (có cạnh trên 30cm): đặt lịch trước, có phí. 03-6420-3353', {}, 'vi')].map(both).join('')}
      ${contact ? `<p class="contact"><b>${own('Liên hệ')} <span lang="ja">お問い合わせ</span>:</b> ${contact}</p>` : ''}</div></footer>
    <p class="source">${source} <span lang="ja">区の発行物ではありません。集積所の表示と異なる場合は、集積所の表示に従ってください。</span></p></article>`;
}
