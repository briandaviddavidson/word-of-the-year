import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/libre-franklin';
import './style.css';
import * as Plot from '@observablehq/plot';
import findings from '../data/findings.json';
import data from '../data/processed/words.json';
import { hero, fieldChart, themeChart, ageChart, editionChart, lastingChart, quizIntro } from './captions.js';
import { quiz } from './quiz.js';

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

function addTable(id, head, rows) {
  const table = el('table');
  const tr = table.createTHead().insertRow();
  for (const h of head) tr.append(el('th', h));
  const body = table.createTBody();
  for (const r of rows) { const row = body.insertRow(); for (const v of r) row.insertCell().textContent = v; }
  $(id).append(table);
}
addTable('table1', ['Year', 'Edition', 'Winner', 'Also listed', 'Coverage'], [...data.coverage].reverse().map((l) => {
  const words = wordsFor(l.year, l.edition);
  return [l.year, l.edition, words.find((w) => w.status === 'winner')?.term ?? '—', words.filter((w) => w.status !== 'winner').map((w) => w.term).join(', ') || '—', l.coverage];
}));

function heading(i, text) {
  $(`t${i}`).textContent = text.title;
  $(`c${i}`).textContent = text.caption;
  if (text.note) $(`n${i}`).textContent = text.note;
  return text;
}
const labels = data.themeLabels;

// ---- 2: themes by era ----
const c2 = heading(2, themeChart(findings, labels));
const { eras, change } = findings.themes;
const themeOrder = [...change].sort((a, b) => b.to - a.to).map((d) => d.theme);
const shares = eras.flatMap((e) => themeOrder.map((t) => ({ era: e.label, theme: t, share: e.shares[t], n: e.counts[t] })));
const eraColor = (label) => `var(--era-${eras.findIndex((e) => e.label === label) + 1})`;
for (const e of eras) { const span = el('span'); const key = el('i'); key.style.background = eraColor(e.label); span.append(key, e.label); $('l2').append(span); }
addTable('table2', ['Theme', ...eras.map((e) => e.label)], themeOrder.map((t) => [labels[t], ...eras.map((e) => `${e.shares[t]}% (${e.counts[t]})`)]));
addTable('table2', ['Word', 'Year', 'Theme'], [...new Map(data.words.map((w) => [`${w.year}|${w.term.toLowerCase()}`, w])).values()].map((w) => [w.term, w.year, labels[w.theme]]));

function drawThemes(width) {
  const rowHeight = 22, gap = 30;
  return themeOrder.map((t) => {
    const box = el('div');
    box.append(el('h3', labels[t], 'facet'));
    box.append(Plot.plot({
      width, height: eras.length * rowHeight + 4, marginLeft: 78, marginRight: 44, marginTop: 2, marginBottom: 2,
      ariaLabel: `${labels[t]}: ${eras.map((e) => `${e.shares[t]}% in ${e.label}`).join(', ')}`,
      x: { domain: [0, Math.max(...shares.map((d) => d.share))], axis: null },
      y: { domain: eras.map((e) => e.label), label: null, tickSize: 0, padding: 0.12 },
      marks: [
        Plot.barX(shares.filter((d) => d.theme === t), { x: 'share', y: 'era', fill: (d) => eraColor(d.era), rx2: 4 }),
        Plot.text(shares.filter((d) => d.theme === t), { x: 'share', y: 'era', text: (d) => `${d.share}%`, textAnchor: 'start', dx: 6, fill: 'var(--ink-2)' }),
        Plot.ruleX([0], { stroke: 'var(--rule)' }),
      ],
    }));
    return box;
  });
}

// ---- 3: age at listing ----
heading(3, ageChart(findings));
const aged = findings.age.words;
addTable('table3', ['Word', 'First use', 'Listed', 'Years', 'Note'], aged.map((d) => [d.term, d.precision === 'year' ? d.year : d.precision === 'decade' ? `${d.year}s` : `about ${d.year}`, d.listYear, d.age, d.note ?? '']));
const isWin = (d) => d.status === 'winner';
const markColor = (d) => (isWin(d) ? 'var(--winner)' : 'var(--short)');

function dots(data, x, y) {
  return [
    Plot.dot(data.filter((d) => !isWin(d)), { x, y, r: 5, fill: (d) => (d.precision && d.precision !== 'year' ? 'var(--card)' : 'var(--short)'), stroke: 'var(--short)', strokeWidth: 2 }),
    Plot.dot(data.filter(isWin), { x, y, r: 8, fill: (d) => (d.precision && d.precision !== 'year' ? 'var(--card)' : 'var(--winner)'), stroke: 'var(--winner)', strokeWidth: 2 }),
    Plot.text(data.filter(isWin), { x, y, text: () => '★', fontSize: 9, fill: (d) => (d.precision && d.precision !== 'year' ? 'var(--winner)' : 'var(--on-winner)') }),
  ];
}

function drawAge(width) {
  const y = 'term';
  return [Plot.plot({
    width, height: aged.length * 22 + 50, marginLeft: 112, marginRight: 40, marginTop: 36,
    ariaLabel: $('c3').textContent,
    x: { type: 'sqrt', domain: [0, findings.age.oldest.age * 1.04], ticks: width < 520 ? [0, 10, 50, 150, 350] : [0, 5, 10, 25, 50, 100, 200, 350], label: 'Years from first use to listing →', axis: 'top' },
    y: { domain: aged.map((d) => d.term), label: null, tickSize: 0 },
    marks: [
      Plot.ruleY(aged, { y, x1: 0, x2: 'age', stroke: 'var(--rule)' }),
      ...dots(aged, 'age', y),
      Plot.text(aged, { x: 'age', y, text: (d) => `${d.age}`, textAnchor: 'start', dx: 11, fill: 'var(--ink-2)', fontSize: 11 }),
      Plot.tip(aged, Plot.pointerY({ x: 'age', y, title: (d) => `${d.term}\nfirst use ${d.year}${d.precision === 'year' ? '' : ' (approx.)'}\nlisted ${d.listYear}${d.note ? `\n${d.note}` : ''}`, fill: 'var(--card)', stroke: 'var(--rule)' })),
    ],
  })];
}

// ---- 4: UK vs US ----
heading(4, editionChart(findings));
function editionTable() {
  const table = el('table', '', 'split');
  const tr = table.createTHead().insertRow();
  for (const h of ['Year', 'United Kingdom', 'United States']) tr.append(el('th', h));
  const body = table.createTBody();
  const cell = (row, w) => { const td = row.insertCell(); td.append(el('span', `★ ${w.term}`, 'word'), el('small', labels[w.theme])); return td; };
  for (const y of findings.editions.years) {
    const row = body.insertRow();
    row.insertCell().textContent = y.year;
    if (y.same) { const td = cell(row, y.uk); td.colSpan = 2; td.className = 'agree'; td.append(el('small', ' · both editions agreed')); }
    else { cell(row, y.uk); cell(row, y.us); }
  }
  const out = [table];
  const c = findings.editions.compare;
  if (c) {
    const grid = el('div', '', 'overlap');
    for (const [title, terms] of [[`${c.year}: UK only`, c.ukOnly], [`${c.year}: on both`, c.shared], [`${c.year}: US only`, c.usOnly]]) {
      const box = el('div'), ul = el('ul', '', 'terms');
      for (const t of terms) ul.append(el('li', t, 'term'));
      box.append(el('h3', title), ul);
      grid.append(box);
    }
    out.push(grid);
  }
  return out;
}
$('p4').replaceChildren(...editionTable());

// ---- 5: did the words last? ----
heading(5, lastingChart(findings));
const kept = findings.lasting.words;
const num = new Intl.NumberFormat('en');
addTable('table5', ['Word', 'Article', 'Year', 'Monthly views then', 'Monthly views now', 'Share vs. then'], kept.map((d) => [d.term, d.title, d.year, num.format(d.then), num.format(d.now), `${d.ratio}×`]));
addTable('table5', ['Not tracked', 'Year', 'Why'], findings.lasting.skipped.map((d) => [d.term, d.year, d.why]));

function drawLasting(width) {
  const y = (d) => `${d.term} ’${String(d.year).slice(2)}`;
  const lo = Math.min(...kept.map((d) => d.ratio)) * 0.8, hi = Math.max(1.25, ...kept.map((d) => d.ratio)) * 1.25;
  return [Plot.plot({
    width, height: kept.length * 22 + 50, marginLeft: 138, marginRight: 16, marginTop: 36,
    ariaLabel: $('c5').textContent,
    x: { type: 'log', domain: [lo, hi], axis: 'top', label: 'Share of Wikipedia traffic now vs. then (log scale) →', ticks: [0.01, 0.03, 0.1, 0.3, 1, 3, 10].filter((t) => t >= lo && t <= hi), tickFormat: (t) => `${t}×` },
    y: { domain: kept.map(y), label: null, tickSize: 0 },
    marks: [
      Plot.ruleY(kept, { y, x1: 1, x2: 'ratio', stroke: 'var(--rule)', strokeWidth: 2 }),
      Plot.ruleX([1], { stroke: 'var(--ink-2)', strokeDasharray: '5 4' }),
      ...dots(kept, 'ratio', y),
      Plot.tip(kept, Plot.pointerY({ x: 'ratio', y, title: (d) => `${d.term} (${d.year})\n${num.format(d.then)} → ${num.format(d.now)} views a month\n${d.ratio}× its former share`, fill: 'var(--card)', stroke: 'var(--rule)' })),
    ],
  })];
}

// ---- 6: quiz ----
heading(6, quizIntro(findings));
quiz($('quiz'), field.byYear.map((f) => {
  const words = wordsFor(f.year, f.edition);
  return { year: f.year, edition: f.edition, words, winner: words.find((w) => w.status === 'winner').term };
}));

function drawAll() {
  if ($('p1').clientWidth < 100) return; // layout not ready, or the page is momentarily zero-width
  draw();
  for (const [id, fn] of [['p2', drawThemes], ['p3', drawAge], ['p5', drawLasting]]) $(id).replaceChildren(...fn($(id).clientWidth));
}

showYear(findings.latestYear);
drawAll();
let w = innerWidth;
addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; drawAll(); } });
