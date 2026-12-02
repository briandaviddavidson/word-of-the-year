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
