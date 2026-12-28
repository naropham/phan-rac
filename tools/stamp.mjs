// Ghi mã phiên bản vào sw.js theo nội dung các file app. Chạy trước mỗi lần đưa lên mạng: npm run stamp
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const at = (f) => new URL(`../${f}`, import.meta.url);
export function version() {
  const sw = readFileSync(at('sw.js'), 'utf8');
  const files = [...sw.match(/FILES = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((f) => f !== './');
  const hash = createHash('sha256').update(sw.replace(/VERSION = '\w+'/, '').replaceAll('\r', ''));
  // Bỏ \r để Windows và GitHub ra cùng một mã.
  for (const f of files) hash.update(f).update(/\.(png|webp)$/.test(f) ? readFileSync(at(f)) : readFileSync(at(f), 'utf8').replaceAll('\r', ''));
  return hash.digest('hex').slice(0, 10);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(at('sw.js'), readFileSync(at('sw.js'), 'utf8').replace(/VERSION = '\w+'/, `VERSION = '${version()}'`));
  console.log(version());
}
