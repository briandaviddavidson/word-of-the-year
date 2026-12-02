// data/processed → data/findings.json. Every number a caption states comes from here.
import { readFile, writeFile } from 'node:fs/promises';
const { words, coverage } = JSON.parse(await readFile('data/processed/words.json', 'utf8'));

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

const findings = {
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
console.log(JSON.stringify({ ...findings, field: { ...findings.field, byYear: undefined } }));
