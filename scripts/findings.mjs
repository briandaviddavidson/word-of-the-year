// data/processed → data/findings.json. Every number a caption states comes from here.
import { readFile, writeFile } from 'node:fs/promises';
const { words, coverage, themeLabels, firstUse } = JSON.parse(await readFile('data/processed/words.json', 'utf8'));
const pageviews = JSON.parse(await readFile('data/processed/pageviews.json', 'utf8'));

const years = [...new Set(coverage.map((c) => c.year))].sort((a, b) => a - b);
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const round = (x, d = 1) => +x.toFixed(d);

// One comparable list per year: the longest complete list (winner included).
const field = years.flatMap((year) => {
  const complete = coverage.filter((c) => c.year === year && c.coverage === 'complete').sort((a, b) => b.size - a.size);
  return complete.length ? [{ year, edition: complete[0].edition, size: complete[0].size }] : [];
});
const era = (from, to) => {
  const rows = field.filter((f) => f.year >= from && f.year <= to);
  return { from: rows[0].year, to: rows.at(-1).year, years: rows.length, mean: round(mean(rows.map((r) => r.size))) };
};
const mx = mean(field.map((f) => f.year)), my = mean(field.map((f) => f.size));
const slope = field.reduce((s, f) => s + (f.year - mx) * (f.size - my), 0) / field.reduce((s, f) => s + (f.year - mx) ** 2, 0);
const max = field.reduce((a, b) => (b.size > a.size ? b : a));
const minSize = Math.min(...field.map((f) => f.size));
const latest = years.at(-1);
const key = (w) => w.term.toLowerCase();

// ---- themes by era: each word counted once per year ----
const unique = [...new Map(words.map((w) => [`${w.year}|${key(w)}`, w])).values()];
const themeIds = Object.keys(themeLabels);
const eras = [[years[0], 2009], [2010, 2019], [2020, latest]].map(([from, to]) => {
  const rows = unique.filter((w) => w.year >= from && w.year <= to);
  const counts = Object.fromEntries(themeIds.map((t) => [t, rows.filter((w) => w.theme === t).length]));
  return { label: `${from}–${to}`, total: rows.length, counts, shares: Object.fromEntries(themeIds.map((t) => [t, round((100 * counts[t]) / rows.length)])) };
});
const rank = (shares) => themeIds.slice().sort((a, b) => shares[b] - shares[a]);
const change = themeIds.map((t) => ({ theme: t, from: eras[0].shares[t], to: eras.at(-1).shares[t], delta: round(eras.at(-1).shares[t] - eras[0].shares[t]) })).sort((a, b) => b.delta - a.delta);
const winners = unique.filter((w) => w.status === 'winner');
const winnerThemes = Object.fromEntries(themeIds.map((t) => [t, winners.filter((w) => w.theme === t).length]));
const themes = { eras, change, topFirst: rank(eras[0].shares)[0], topLast: rank(eras.at(-1).shares)[0], winnerThemes, winnerCount: winners.length, topWinner: rank(winnerThemes)[0] };

// ---- age of words at listing ----
const median = (xs) => { const s = xs.slice().sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const dated = firstUse.map((d) => ({ ...d, age: d.listYear - d.year })).sort((a, b) => b.age - a.age);
const age = {
  words: dated,
  known: dated.length,
  total: new Set(words.map(key)).size,
  median: median(dated.map((d) => d.age)),
  tenPlus: dated.filter((d) => d.age >= 10).length,
  twoOrLess: dated.filter((d) => d.age <= 2).length,
  oldest: dated[0],
  tenPlusOlderSense: dated.filter((d) => d.age >= 10 && d.olderSense).length,
  winnersKnown: dated.filter((d) => d.status === 'winner').length,
  winnersMedian: median(dated.filter((d) => d.status === 'winner').map((d) => d.age)),
};

// ---- UK vs US ----
const editionYears = years.flatMap((year) => {
  const at = (edition) => words.filter((w) => w.year === year && (w.edition === edition || w.edition === 'Joint'));
  if (!coverage.some((c) => c.year === year && c.edition === 'UK') || !coverage.some((c) => c.year === year && c.edition === 'US')) return [];
  const uk = at('UK'), us = at('US');
  if (year < 2005) return [];
  const win = (rows) => rows.find((w) => w.status === 'winner');
  const cov = (e) => coverage.find((c) => c.year === year && c.edition === e)?.coverage;
  const shared = us.filter((u) => uk.some((k) => key(k) === key(u))).map((u) => u.term);
  return [{ year, uk: { term: win(uk).term, theme: win(uk).theme, coverage: cov('UK'), size: uk.length }, us: { term: win(us).term, theme: win(us).theme, coverage: cov('US'), size: us.length }, same: key(win(uk)) === key(win(us)), shared, bothComplete: cov('UK') === 'complete' && cov('US') === 'complete' }];
});
const editions = { years: editionYears, from: editionYears[0].year, to: editionYears.at(-1).year, total: editionYears.length, differed: editionYears.filter((y) => !y.same).length, agreed: editionYears.filter((y) => y.same).map((y) => y.year), compare: editionYears.find((y) => y.bothComplete && !y.same) ?? null };
if (editions.compare) {
  const y = editions.compare.year, terms = (e) => words.filter((w) => w.year === y && w.edition === e).map((w) => w.term);
  const uk = terms('UK'), us = terms('US'), low = (xs) => xs.map((x) => x.toLowerCase());
  editions.compare = { year: y, shared: uk.filter((t) => low(us).includes(t.toLowerCase())), ukOnly: uk.filter((t) => !low(us).includes(t.toLowerCase())), usOnly: us.filter((t) => !low(uk).includes(t.toLowerCase())) };
}

// ---- did the words last? Wikipedia traffic, win/list year vs the last 12 complete months ----
const months = Object.keys(pageviews.total).sort();
const recent = months.slice(-12);
const sum = (obj, ms) => ms.reduce((s, m) => s + (obj[m] ?? 0), 0);
const tracked = [], skipped = [];
for (const [term, p] of Object.entries(pageviews.words)) {
  const row = words.filter((w) => w.term === term).sort((a, b) => (b.status === 'winner') - (a.status === 'winner'))[0];
  const inYear = months.filter((m) => m.startsWith(String(row.year)));
  if (inYear.at(-1) >= recent[0]) { skipped.push({ term, year: row.year, why: 'too recent' }); continue; }
  const then = inYear.filter((m) => p.articleMonths.includes(m));
  if (then.length < 3) { skipped.push({ term, year: row.year, why: 'its article existed for fewer than 3 months of that year' }); continue; }
  const a = sum(p.months, then) / then.length, b = sum(p.months, recent) / recent.length;
  const siteChange = sum(pageviews.total, recent) / recent.length / (sum(pageviews.total, then) / then.length);
  // Sensitivity check: drop November and December of the listing year, when Oxford's own announcement lands.
  const calm = then.filter((m) => !/(11|12)$/.test(m));
  const calmRatio = calm.length >= 3 ? round(b / (sum(p.months, calm) / calm.length) / (sum(pageviews.total, recent) / recent.length / (sum(pageviews.total, calm) / calm.length)), 3) : null;
  tracked.push({ calmRatio, calmMonths: calm.length, term, year: row.year, status: row.status, title: p.title, monthsThen: then.length, then: Math.round(a), now: Math.round(b), ratio: round(b / a / siteChange, 3), rawRatio: round(b / a, 3) });
}
tracked.sort((a, b) => b.ratio - a.ratio);
const won = tracked.filter((t) => t.status === 'winner');
const calmed = tracked.filter((t) => t.calmRatio !== null);
const calmCheck = { count: calmed.length, down: calmed.filter((t) => t.calmRatio < 1).length, medianRatio: round(median(calmed.map((t) => t.calmRatio)), 2), winners: calmed.filter((t) => t.status === 'winner').length, winnersDown: calmed.filter((t) => t.status === 'winner' && t.calmRatio < 1).length };
const lasting = {
  calmCheck, words: tracked, skipped, from: recent[0], to: recent.at(-1), count: tracked.length,
  down: tracked.filter((t) => t.ratio < 1).length, medianRatio: round(median(tracked.map((t) => t.ratio)), 2),
  best: tracked[0], worst: tracked.at(-1),
  winners: won.length, winnersDown: won.filter((t) => t.ratio < 1).length,
  winnersMedian: round(median(won.map((t) => t.ratio)), 2), othersMedian: round(median(tracked.filter((t) => t.status !== 'winner').map((t) => t.ratio)), 2),
  untrackedWinners: [...new Set(words.filter((w) => w.status === 'winner' && w.year >= 2015 && w.year < +recent[0].slice(0, 4) && !tracked.some((t) => t.term === w.term)).map((w) => w.term))],
};

// ---- quiz: one complete list per year ----
const quiz = { years: field.length, expectedByChance: round(field.reduce((s, f) => s + 1 / f.size, 0)) };

const findings = {
  themes, age, editions, lasting, quiz,
  generated: new Date().toISOString().slice(0, 10),
  firstYear: years[0],
  latestYear: latest,
  latestWinners: [...new Set(words.filter((w) => w.year === latest && w.status === 'winner').map((w) => w.term))],
  yearsCovered: years.length,
  yearsWithoutWinner: years.filter((y) => !words.some((w) => w.year === y && w.status === 'winner')),
  splitYears: years.filter((y) => new Set(words.filter((w) => w.year === y && w.status === 'winner').map(key)).size > 1),
  distinctWinners: new Set(words.filter((w) => w.status === 'winner').map(key)).size,
  distinctWords: new Set(words.map(key)).size,
  field: {
    byYear: field,
    excludedYears: years.filter((y) => !field.some((f) => f.year === y)),
    early: era(2005, 2010),
    recent: era(2022, latest),
    max,
    min: { size: minSize, years: field.filter((f) => f.size === minSize).map((f) => f.year) },
    trend: { slopePerDecade: round(slope * 10), intercept: my - slope * mx, slope },
  },
};
await writeFile('data/findings.json', JSON.stringify(findings, null, 1));

// Record what chart 5 could not measure.
const marker = '\n## Wikipedia traffic coverage';
const report = (await readFile('data/quality-report.md', 'utf8')).split(marker)[0].trimEnd();
await writeFile('data/quality-report.md', `${report}\n${marker}
- Tracked: ${tracked.length} words, through ${lasting.to}. Words without an article of their own in data/curated/articles.json are not tracked.
- Excluding November and December of the listing year: ${calmCheck.down} of ${calmCheck.count} still down, median ${calmCheck.medianRatio}.
${skipped.map((s) => `- Not measured: ${s.term} (${s.year}), ${s.why}.`).join('\n')}
`);
console.log(JSON.stringify({ themes, age: { ...age, words: undefined }, editions, quiz }));
console.log(JSON.stringify({ ...lasting, words: undefined }));
console.table(tracked.map((t) => [t.term, t.year, t.status, t.then, t.now, t.ratio, t.monthsThen]));
