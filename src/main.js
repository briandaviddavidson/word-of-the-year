import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/libre-franklin';
import './style.css';
import * as Plot from '@observablehq/plot';
import findings from '../data/findings.json';
import data from '../data/processed/words.json';
import { hero, fieldChart } from './captions.js';

const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? '', className: cls ?? '' });
for (const [id, text] of Object.entries(hero(findings))) $(id).textContent = text;

const c = fieldChart(findings);
$('t1').textContent = c.title; $('c1').textContent = c.caption; $('n1').textContent = c.note;

const { field } = findings;
const years = Array.from({ length: findings.latestYear - findings.firstYear + 1 }, (_, i) => findings.firstYear + i);
const wordsFor = (year, edition) => data.words.filter((w) => w.year === year && w.edition === edition)
  .sort((a, b) => (b.status === 'winner') - (a.status === 'winner'));
const tiles = field.byYear.flatMap((f) => wordsFor(f.year, f.edition).map((w, i) => ({ ...w, i })));
const gaps = field.excludedYears.map((year) => ({ year }));
const trendLine = field.byYear.map((f) => ({ year: f.year, y: field.trend.intercept + field.trend.slope * f.year }));

const select = $('year');
for (const y of [...years].reverse()) select.add(new Option(y, y));

function showYear(year) {
  select.value = year;
  const box = $('detail');
  box.replaceChildren();
  const lists = data.coverage.filter((c) => c.year === year);
  for (const l of lists) {
    const name = l.edition === 'Joint' ? '' : ` · ${l.edition}`;
    const state = { complete: '', partial: ' · partial list', missing: ' · shortlist not found', none: ' · no shortlist published' }[l.coverage];
    box.append(el('h3', `${year}${name}${state}`));
    const ul = el('ul', '', 'terms');
    const words = wordsFor(year, l.edition);
    for (const w of words) ul.append(el('li', w.status === 'winner' ? `★ ${w.term}` : w.term, `term${w.status === 'winner' ? ' win' : ''}`));
    box.append(words.length ? ul : el('p', 'No single Word of the Year was named.'));
  }
}
select.addEventListener('change', () => showYear(+select.value));

function draw() {
  const host = $('p1');
  const width = host.clientWidth;
  const narrow = width < 520;
  const top = field.max.size;
  const chart = Plot.plot({
    width, height: narrow ? 340 : 420, marginLeft: 28, marginBottom: 34,
    ariaLabel: `${c.title}. ${c.caption}`,
    x: { type: 'band', domain: years, label: null, padding: 0.18, tickSize: 0, tickFormat: (y) => (!narrow || y % 4 === 0 ? `’${String(y).slice(2)}` : '') },
    y: { domain: [0, top + 0.5], label: '↑ Words on the list', ticks: 4, tickSize: 0 },
    marks: [
      Plot.rect(tiles, { x: 'year', y1: 'i', y2: (d) => d.i + 1, fill: (d) => (d.status === 'winner' ? 'var(--winner)' : 'var(--short)'), insetTop: 1, insetBottom: 1, rx: 3 }),
      Plot.text(tiles.filter((d) => d.status === 'winner'), { x: 'year', y: 0.5, text: () => '★', fill: 'var(--on-winner)', fontSize: narrow ? 8 : 12 }),
      Plot.text(gaps, { x: 'year', y: 0.5, text: () => '–', fill: 'var(--muted)', fontSize: 14 }),
      Plot.line(trendLine, { x: 'year', y: 'y', stroke: 'var(--ink-2)', strokeWidth: 2, strokeDasharray: '5 4' }),
      Plot.ruleY([0], { stroke: 'var(--rule)' }),
      Plot.tip(tiles, Plot.pointer({ x: 'year', y: (d) => d.i + 0.5, title: (d) => `${d.term}\n${d.year}${d.status === 'winner' ? ' · winner' : ''}`, fill: 'var(--card)', stroke: 'var(--rule)' })),
    ],
  });
  chart.addEventListener('click', () => chart.value && showYear(chart.value.year));
  host.replaceChildren(chart);
}

const table = el('table');
table.innerHTML = '<thead><tr><th>Year</th><th>Edition</th><th>Winner</th><th>Also listed</th><th>Coverage</th></tr></thead>';
const body = table.createTBody();
for (const l of [...data.coverage].reverse()) {
  const words = wordsFor(l.year, l.edition);
  const row = body.insertRow();
  for (const v of [l.year, l.edition, words.find((w) => w.status === 'winner')?.term ?? '—', words.filter((w) => w.status !== 'winner').map((w) => w.term).join(', ') || '—', l.coverage]) row.insertCell().textContent = v;
}
$('table1').append(table);

showYear(findings.latestYear);
draw();
let w = innerWidth;
addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; draw(); } });
