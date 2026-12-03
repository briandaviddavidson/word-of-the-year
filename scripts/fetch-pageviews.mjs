// Monthly English Wikipedia pageviews (human traffic) for tracked words, July 2015 to the last complete month.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { cached, RAW } from './lib.mjs';

const force = process.argv.includes('--force');
const { tracked } = JSON.parse(await readFile('data/curated/articles.json', 'utf8'));
const now = new Date();
const end = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}0100`;
const api = 'https://wikimedia.org/api/rest_v1/metrics/pageviews';
const opt = { force, delay: 1200, tries: 6 };
await mkdir(`${RAW}/pageviews`, { recursive: true });
// The hash keeps titles that differ only by case apart on case-insensitive filesystems.
const slug = (s) => `${encodeURIComponent(s).replace(/%/g, '_').slice(0, 120)}-${createHash('sha1').update(s).digest('hex').slice(0, 8)}`;

async function views(title) {
  const t = encodeURIComponent(title.replaceAll(' ', '_'));
  try {
    const r = await cached(`pageviews/${end}-${slug(title)}.json`, `${api}/per-article/en.wikipedia/all-access/user/${t}/monthly/2015070100/${end}`, opt);
    return JSON.parse(r.text).items;
  } catch (e) {
    if (e.status === 404) return []; // no recorded views
    throw e;
  }
}
const add = (into, items) => items.forEach((i) => { const m = i.timestamp.slice(0, 6); if (m < end.slice(0, 6)) into[m] = (into[m] ?? 0) + i.views; });

const { words } = JSON.parse(await readFile('data/processed/words.json', 'utf8'));
const listYear = (term) => words.filter((w) => w.term === term).sort((a, b) => (b.status === 'winner') - (a.status === 'winner'))[0].year;

/** Was `title` a real article (not absent, a redirect or a disambiguation page) at `when`? */
async function wasArticle(title, when) {
  const q = `https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvlimit=1&rvdir=older&rvstart=${when}&rvprop=timestamp|size|content&rvslots=main&format=json&formatversion=2&titles=${encodeURIComponent(title)}`;
  const page = JSON.parse((await cached(`pageviews/rev-${when.slice(0, 10)}-${slug(title)}.json`, q, opt)).text).query.pages[0];
  const text = page.revisions?.[0]?.slots.main.content;
  return Boolean(text) && text.length > 1500 && !/^\s*#redirect/i.test(text) && !/\{\{\s*(disambiguation|disambig|dab|wiktionary redirect)\b/i.test(text);
}

const out = {};
for (const [term, title] of Object.entries(tracked)) {
  const q = `https://en.wikipedia.org/w/api.php?action=query&prop=redirects&rdprop=title|fragment&rdnamespace=0&rdlimit=max&format=json&formatversion=2&titles=${encodeURIComponent(title)}`;
  const page = JSON.parse((await cached(`pageviews/redirects-${slug(title)}.json`, q, opt)).text).query.pages[0];
  if (page.missing) throw new Error(`No article: ${title}`);
  // Redirects to a section point at a sub-topic, so only whole-article redirects count.
  const titles = [title, ...(page.redirects ?? []).filter((r) => !r.fragment).map((r) => r.title)];
  const main = {}, all = {};
  for (const [i, t] of titles.entries()) { const items = await views(t); add(all, items); if (!i) add(main, items); }
  // Months of the listing year in which the article already existed on the 1st.
  const year = listYear(term), articleMonths = [];
  for (let m = year === 2015 ? 7 : 1; m <= 12; m++) {
    const month = `${year}${String(m).padStart(2, '0')}`;
    if (month < end.slice(0, 6) && await wasArticle(title, `${year}-${String(m).padStart(2, '0')}-01T00:00:00Z`)) articleMonths.push(month);
  }
  out[term] = { title, redirects: titles.length - 1, months: all, mainMonths: main, articleMonths };
  console.log(`${term}: ${titles.length} titles`);
}
const total = {};
const r = await cached(`pageviews/${end}-total.json`, `${api}/aggregate/en.wikipedia/all-access/user/monthly/2015070100/${end}`, opt);
add(total, JSON.parse(r.text).items);
await mkdir('data/processed', { recursive: true });
await writeFile('data/processed/pageviews.json', JSON.stringify({ through: Object.keys(total).sort().at(-1), total, words: out }));
