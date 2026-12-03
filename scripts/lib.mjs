import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

export const UA = 'word-of-the-year-data-story/1.0 (static research project)';
export const RAW = 'data/raw';
const lastHit = new Map();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Fetch `url` into data/raw/`file` unless cached. Waits 10 s between hits on one host by default
 *  (OUP's robots.txt) and honours Retry-After on HTTP 429. */
export async function cached(file, url, { force = false, delay = 10000, tries = 3 } = {}) {
  const path = `${RAW}/${file}`;
  if (!force && existsSync(path)) return { text: await readFile(path, 'utf8'), hit: true };
  const host = new URL(url).host;
  for (let i = 1; ; i++) {
    const wait = (lastHit.get(host) ?? 0) + delay * i - Date.now();
    if (wait > 0) await sleep(wait);
    lastHit.set(host, Date.now());
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(90000) });
      const text = await res.text();
      if (!res.ok || text.includes('<title>Internet Archive: Temporarily Offline')) {
        const err = new Error(`HTTP ${res.status}`);
        err.status = res.status;
        err.retryAfter = +res.headers.get('retry-after') || (res.status === 429 ? 60 : 0);
        throw err;
      }
      await mkdir(RAW, { recursive: true });
      await writeFile(path, text);
      return { text, hit: false, finalUrl: res.url, status: res.status };
    } catch (err) {
      if (i >= tries || err.status === 404) throw err;
      if (err.retryAfter) await sleep(err.retryAfter * 1000);
    }
  }
}

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ndash: '–', mdash: '—' };
export function toText(html) {
  return html
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<\/(p|li|h\d|div|tr)>|<br\s*\/?>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&(\w+);/g, (m, n) => entities[n] ?? m)
    .replace(/[ \t ]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n');
}
