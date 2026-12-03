// Titles and captions are assembled from findings.json only.
export const list = (xs) => new Intl.ListFormat('en', { type: 'conjunction' }).format(xs.map(String));

export function hero(f) {
  return {
    span: `${f.firstYear}–${f.latestYear}`,
    headword: f.latestWinners.join(' / '),
    dek: `That is the ${f.latestYear} pick. This is the story of ${f.distinctWinners} winning words from ${f.yearsCovered - f.yearsWithoutWinner.length} years, and the words they beat.`,
  };
}

export function fieldChart(f) {
  const { early, recent, max, min, trend, excludedYears } = f.field;
  const shrank = recent.mean < early.mean;
  return {
    title: shrank ? 'The shortlist has shrunk from a crowd to a handful' : 'The field of contenders has not shrunk',
    caption: `From ${early.from} to ${early.to}, Oxford’s fullest published list averaged ${early.mean} words, winner included. From ${recent.from} to ${recent.to} it averaged ${recent.mean}. The longest was ${max.size} in ${max.year}; the shortest, ${min.size}, came in ${list(min.years)}.`,
    note: `Trend: ${Math.abs(trend.slopePerDecade)} ${trend.slopePerDecade < 0 ? 'fewer' : 'more'} words per decade. Where the UK and US published separate lists, the longer complete one is shown. ${list(excludedYears)} are left out of the chart and trend because no complete list is available or none was published.`,
  };
}

const times = (r) => `${r < 0.095 ? r.toFixed(2) : r.toFixed(r < 2 ? 2 : 1)}×`;
const quote = (t) => (t === '😂' ? '😂' : `“${t}”`);

export function themeChart(f, labels) {
  const { eras, change, topFirst, topLast, winnerThemes, winnerCount, topWinner } = f.themes;
  const [first, last] = [eras[0], eras.at(-1)];
  const rise = change[0], fall = change.at(-1);
  const name = (t) => labels[t];
  const tied = Object.keys(winnerThemes).filter((t) => winnerThemes[t] === winnerThemes[topWinner]);
  return {
    title: `${name(rise.theme)} words have gained the most ground`,
    caption: `${name(rise.theme)} rose from ${rise.from}% of listed words in ${first.label} to ${rise.to}% in ${last.label}, while ${name(fall.theme).toLowerCase()} fell from ${fall.from}% to ${fall.to}%. ${topFirst === topLast ? `${name(topLast)} was the largest theme in both the first and latest eras.` : `The largest theme was ${name(topFirst).toLowerCase()} in the first era and ${name(topLast).toLowerCase()} in the latest.`} Among ${winnerCount} winners, ${tied.length > 1 ? `${list(tied.map((t) => name(t).toLowerCase()))} tie for most common (${winnerThemes[topWinner]} each)` : `the most common theme is ${name(topWinner).toLowerCase()} (${winnerThemes[topWinner]})`}. The latest era is a small sample of ${last.total} words.`,
    note: `${eras.map((e) => `${e.label}: ${e.total} words`).join(' · ')}. Each word counts once per year, winners and shortlisted alike. Themes are our own judgment calls.`,
  };
}

export function ageChart(f) {
  const a = f.age, o = a.oldest;
  const mostlyOld = a.tenPlus / a.known >= 0.5;
  return {
    title: mostlyOld ? 'Many “new” words had been around for years' : 'Most dated words were recent, but some were very old',
    caption: `Of the ${a.known} listed words with a first-use date from Oxford, ${a.tenPlus} were at least ten years old when listed and ${a.twoOrLess} were two years old or less. The median age was ${a.median} years. For ${a.tenPlusOlderSense} of the older ones, the date belongs to an earlier sense than the one Oxford was highlighting. The oldest is ${quote(o.term)}, dated about ${o.listYear - o.year} years before its ${o.listYear} listing.`,
    note: `Only ${a.known} of ${a.total} words have a date in the Oxford sources used here, and Oxford is more likely to mention a date when it is interesting, so this is not a random sample. Decade and century dates are approximate (hollow circles). Some dates refer to an older sense of the word; the table says which.`,
  };
}

export function editionChart(f) {
  const e = f.editions, c = e.compare;
  return {
    title: `Britain and America picked different winners in ${e.differed} of ${e.total} years`,
    caption: `From ${e.from} to ${e.to} the UK and US editions agreed only in ${list(e.agreed)}.${c ? ` In ${c.year}, the one split year with both lists complete, they shared ${c.shared.length} words (${list(c.shared)}), while ${c.ukOnly.length} appeared only on the UK list and ${c.usOnly.length} only on the US list.` : ''}`,
    note: '2004 is left out because no separate US choice was found. Since 2013 there has been a single Oxford word.',
  };
}

export function lastingChart(f) {
  const l = f.lasting;
  const month = (m) => new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(+m.slice(0, 4), +m.slice(4) - 1));
  const mostDown = l.down / l.count > 0.5;
  const lowest = l.words.filter((w) => w.ratio === l.worst.ratio).map((w) => quote(w.term));
  return {
    title: mostDown ? 'Most words draw less attention than in their big year' : 'Many words draw as much attention now as in their big year',
    caption: `${l.down} of ${l.count} tracked words get a smaller share of Wikipedia traffic from ${month(l.from)} to ${month(l.to)} than in the year Oxford listed them. The median word is at ${times(l.medianRatio)} its former share. ${l.calmCheck.winners < 3 ? `Only ${l.winners} winners can be tracked, too few to say whether winners fade differently from the rest.` : `Of ${l.winners} tracked winners, ${l.winnersDown} are down.`} ${quote(l.best.term)} held up best at ${times(l.best.ratio)}; ${list(lowest)} fell furthest, to ${times(l.worst.ratio)}.`,
    note: `Share means an article’s average monthly views (human traffic, redirects included) relative to all English Wikipedia views, so 1× is unchanged. An article’s views measure curiosity about a topic, not how often people say the word, and a word’s listing year may itself include the publicity from Oxford. Only months that began with a real article in place are counted for the listing year, and some words have as few as ${Math.min(...l.words.map((w) => w.monthsThen))}. Leaving out November and December of the listing year, when Oxford announces, ${l.calmCheck.down} of the ${l.calmCheck.count} words with enough months left are still down (median ${times(l.calmCheck.medianRatio)}); only ${l.calmCheck.winners} of those ${l.calmCheck.winners === 1 ? 'is a winner' : 'are winners'}. Tracking starts July 2015.${l.untrackedWinners.length ? ` Winners with no usable article: ${list(l.untrackedWinners)}.` : ''}`,
  };
}

export function quizIntro(f) {
  return {
    title: 'Can you pick the winner?',
    caption: `${f.quiz.years} years, each with a complete list. Guessing at random would get about ${f.quiz.expectedByChance} right.`,
  };
}
