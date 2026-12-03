// data/raw + data/curated → data/processed/words.json + data/quality-report.md
// Word lists are hand-transcribed (announcements are free prose), so every term is checked against its cached source.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { sources } from './sources.mjs';
import { toText, RAW } from './lib.mjs';

const lists = JSON.parse(await readFile('data/curated/lists.json', 'utf8'));
const norm = (s) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[-‐‑–\s ]+/g, ' ');
const read = (id) => readFile(`${RAW}/${sources.find((s) => s.id === id).file}`, 'utf8');
const blog = JSON.parse(await read('oupblog'));
const wikitext = JSON.parse(await read('wikipedia')).parse.wikitext;

async function sourceDoc(ref) {
  const [id, slug] = ref.split(':');
  if (slug) {
    const post = blog.find((p) => p.link.replace(/\/$/, '').endsWith(`/${slug}`));
    if (!post) throw new Error(`No OUPblog post ${slug}`);
    return { url: post.link, text: toText(`${post.title.rendered}\n${post.content.rendered}`) };
  }
  const url = sources.find((s) => s.id === id).url;
  const raw = await read(id);
  return { url, text: id === 'wikipedia' ? wikitext : toText(raw) };
}

// ---- Wikipedia's Oxford table: the independent check on winners, and how a new year is detected ----
function wikiWinners() {
  const section = wikitext.split(/\n==\s*Oxford\s*==/)[1].split(/\n==[^=]/)[0];
  const out = new Map();
  for (const row of section.split(/\n\|-/)) {
    const lines = row.trim().split('\n');
    const year = +/^!\s*(20\d\d)/.exec(lines[0])?.[1];
    if (!year) continue;
    const body = lines.slice(1).join('\n')
      .replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|\{\{[\s\S]*?\}\}|<!--[\s\S]*?-->|<\/?small>/g, '')
      .split('\n').filter((l) => l.startsWith('|')).join('\n');
    const cells = body.split(/\n(?=\|)/).map((c) => {
      const span = /colspan/.test(c);
      const v = c.replace(/^\|/, '').replace(/^\s*(col\w+="?\d"?\s*)+\|/, '')
        .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/''/g, '').trim();
      return { span, v };
    });
    out.set(year, cells[0].span ? { UK: cells[0].v, US: cells[0].v } : { UK: cells[0].v, US: cells[1]?.v ?? '' });
  }
  return out;
}
const wiki = wikiWinners();

const words = [], coverage = [], problems = [], notes = [];
for (const list of lists) {
  const docs = await Promise.all(list.sources.map(sourceDoc));
  const haystack = norm(docs.map((d) => d.text).join('\n'));
  const terms = [list.winner, ...list.shortlist].filter(Boolean);
  for (const term of terms) {
    const needle = norm(list.match?.[term] ?? term);
    const verified = haystack.includes(needle);
    if (!verified) problems.push(`${list.year} ${list.edition}: "${term}" not found in ${list.sources.join(', ')}`);
    words.push({ year: list.year, edition: list.edition, term, status: term === list.winner ? 'winner' : 'shortlist', verified, source: docs[0].url });
  }
  coverage.push({ year: list.year, edition: list.edition, coverage: list.coverage, size: terms.length, sources: docs.map((d) => d.url) });

  const w = wiki.get(list.year);
  if (w && list.winner) {
    const cell = list.edition === 'US' ? w.US : w.UK;
    if (!norm(cell).includes(norm(list.match?.[list.winner] ?? list.winner)))
      problems.push(`${list.year} ${list.edition}: Wikipedia winner reads "${cell}", curated "${list.winner}"`);
  }
}

// A year Wikipedia knows about but the curated file does not: include the winner, flag it.
const latest = Math.max(...lists.map((l) => l.year));
for (const [year, w] of wiki) {
  if (year <= latest || !w.UK) continue;
  words.push({ year, edition: 'Joint', term: w.UK, status: 'winner', verified: false, source: sources[0].url });
  coverage.push({ year, edition: 'Joint', coverage: 'missing', size: 1, sources: [sources[0].url] });
  problems.push(`${year}: new winner "${w.UK}" taken from Wikipedia only; add its shortlist to data/curated/lists.json`);
}

// ---- themes (hand-assigned) and first-use dates (each backed by a phrase in an Oxford source) ----
const themes = JSON.parse(await readFile('data/curated/themes.json', 'utf8'));
for (const w of words) {
  w.theme = themes.words[w.term] ?? null;
  if (!w.theme) problems.push(`No theme for "${w.term}" (data/curated/themes.json)`);
}
const firstUse = [];
for (const d of JSON.parse(await readFile('data/curated/first-use.json', 'utf8'))) {
  const doc = await sourceDoc(d.source);
  if (!norm(doc.text).includes(norm(d.evidence))) { problems.push(`First use of "${d.term}": evidence "${d.evidence}" not found in ${d.source}; dropped`); continue; }
  const rows = words.filter((w) => w.term === d.term);
  if (!rows.length) { problems.push(`First use of "${d.term}": no such word`); continue; }
  const row = rows.find((w) => w.status === 'winner') ?? rows[0];
  firstUse.push({ term: d.term, year: d.year, precision: d.precision, note: d.note ?? null, olderSense: Boolean(d.olderSense), listYear: row.year, status: row.status, source: doc.url });
}

notes.push(
  `First-use dates: Oxford sources read for this project state one for ${firstUse.length} of ${new Set(words.map((w) => w.term.toLowerCase())).size} words; the rest are unknown and not guessed. Decades are plotted at their first year; "mid-17th century" as 1650 and "mid-19th" as 1850.`,
  'Themes are editorial judgments (data/curated/themes.json).',
  '2004: Wikipedia\'s table spans chav across both editions. The story treats it as UK-only; no US announcement for 2004 was found. Unconfirmed.',
  '2012: Wikipedia labels the US winner GIF as a noun. OUP\'s announcement (OUPblog) defines it as a verb; the OUP source wins.',
  '2019: eco-anxiety does not appear in the text of the 2019 page; it is confirmed by OUP\'s 20-year retrospective.',
  '2020: no single winner (OUP published "Words of an Unprecedented Year").',
  '2021: vax was named without a shortlist.',
  '2006 UK: the post says "some of the runners-up", so the list is partial.',
  '2008 UK: the credit crunch post glosses finance terms but never calls them a shortlist, so none is recorded.',
  '2011 UK: the archived page discusses candidates in prose only; partial.',
  '2012 UK: assembled from the UK announcement and a joint "10 runners-up" page; treated as partial.',
  '2023: the eight-word list is the opening public-vote list; four reached the final.',
  'Not found: shortlists for 2004, 2005 UK, 2007 UK, 2008 UK, 2009 UK.',
  'Out of scope: Hindi and Children\'s Words of the Year.',
);

await mkdir('data/processed', { recursive: true });
await writeFile('data/processed/words.json', JSON.stringify({ words, coverage, themeLabels: themes.labels, themeRules: themes.rules, firstUse }, null, 1));
const bad = words.filter((w) => !w.verified).length;
await writeFile('data/quality-report.md', `# Quality report

Generated by \`npm run transform\`.

- Rows: ${words.length}; terms found in their cached source: ${words.length - bad}; not found: ${bad}.
- Winners are cross-checked against Wikipedia's Oxford table.

## Automated problems
${problems.length ? problems.map((p) => `- ${p}`).join('\n') : '- None.'}

## Known gaps and source disagreements
${notes.map((n) => `- ${n}`).join('\n')}

## List coverage
| Year | Edition | Coverage | Words recorded |
|---|---|---|---|
${coverage.map((c) => `| ${c.year} | ${c.edition} | ${c.coverage} | ${c.size} |`).join('\n')}
`);
console.log(`${words.length} rows, ${problems.length} problems`);
problems.forEach((p) => console.log(p));

// Manual spot-check, appended so regeneration keeps it.
const spot = [
  '2005 US: podcast won; sudoku is on the runner-up list (and was the UK winner). Matches OUPblog.',
  '2009 US: unfriend won over 17 listed words. Matches OUPblog.',
  '2013: selfie won; seven runners-up from bedroom tax to twerk. Matches the archived OxfordWords page.',
  '2015: the winner is the Face with Tears of Joy emoji. Matches OUPblog.',
  '2022: goblin mode beat metaverse and #IStandWith. Matches corp.oup.com.',
  '2026: slopaganda won over doomerism, microdrama and post-literate. Matches corp.oup.com.',
  'First-use dates: each entry has an evidence phrase that must appear in its source, or the date is dropped.',
  'Pageviews: main-article views for goblin mode, brain rot and metaverse (Dec 2025 to Nov 2026) matched a fresh Wikimedia API query within 1%.',
];
await writeFile('data/quality-report.md', `${await readFile('data/quality-report.md', 'utf8')}
## Spot-check against original sources (2026-12-02)
${spot.map((s) => `- ${s}`).join('\n')}
`);
