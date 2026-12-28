// Đa ngôn ngữ: tiếng Việt là bản gốc và cũng là khóa tra trong data/lang.js.
import * as C from './core.js';
import { TEXT } from './data/lang.js';

export const LANGS = { vi: 'Tiếng Việt', en: 'English', ja: '日本語' };
const COLUMN = { en: 0, ja: 1 };
export const ROMAJI = {
  burn: 'moyasu gomi', nonburn: 'moyasanai gomi', plastic: 'purasuchikku', cans: 'bin, kan', paper: 'koshi', pet: 'petto botoru, torē',
  cloth: 'kofu', sodai: 'sodai gomi', drop: 'kyoten kaishū', shop: 'ku de wa shūshū shimasen',
};

let lang = 'vi';
export const getLang = () => lang;
export function setLang(next) { if (Object.hasOwn(LANGS, next)) lang = next; }

export const _ = (s, vars, to = lang) => C.fill(TEXT[s]?.[COLUMN[to]] || s, vars);
export const itemName = (item) => (lang === 'ja' ? item.ja : _(item.vi));

const EN_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const EN_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const JA_DAYS = [...'日月火水木金土'];
const VI_DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
export const shortDay = (w) => ({ vi: VI_DAYS, en: EN_DAYS, ja: JA_DAYS })[lang][w];
export const fullDay = (w) => (lang === 'ja' ? `${JA_DAYS[w]}曜日` : (lang === 'en' ? EN_FULL : C.WEEKDAYS)[w]);

export function longDate(date) {
  const w = C.weekday(date), d = Number(date.slice(8)), m = Number(date.slice(5, 7));
  if (lang === 'en') return `${EN_FULL[w]}, ${d} ${EN_MONTHS[m - 1]}`;
  return lang === 'ja' ? `${m}月${d}日(${JA_DAYS[w]})` : C.longDate(date);
}
export function monthTitle(y, m) {
  return lang === 'en' ? `${EN_MONTHS[m - 1]} ${y}` : lang === 'ja' ? `${y}年${m}月` : `Tháng ${m}/${y}`;
}
export function relativeDay(n) {
  return n === 0 ? _('hôm nay') : n === 1 ? _('ngày mai') : _('còn {n} ngày', { n });
}
export function describeRule(rule, to = lang) {
  if (to === 'vi') return C.describeRule(rule);
  if (!rule || rule.x || !rule.d?.length) return _(C.describeRule(rule), {}, to);
  if (to === 'ja') return C.describeRuleJa(rule);
  const days = rule.d.map((d) => EN_DAYS[d]).join(' & ');
  return rule.n ? `${rule.n.map((n) => ['1st', '2nd', '3rd', '4th', '5th'][n - 1]).join(' & ')} ${days} of the month` : `Every ${days}`;
}
