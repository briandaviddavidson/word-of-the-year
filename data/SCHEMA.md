# Schema

## data/curated/lists.json (hand-transcribed)
One entry per year and edition: `year`, `edition` (`UK`, `US`, `Joint`), `sources` (ids from `scripts/sources.mjs`), `coverage`, `winner` (null in 2020), `shortlist`, and optional `match` (text to search for when a term, such as an emoji, differs from the source).

## data/processed/words.json
`words[]`: **one row = one word, in one year, for one edition.**

| field | meaning |
|---|---|
| year, edition | as above |
| term | the word or phrase |
| status | `winner` or `shortlist` |
| verified | the term was found in the text of its cached source |
| source | URL of the first source for that list |

`coverage[]`: one row per year and edition with `coverage` (`complete`, `partial`, `missing` = not found, `none` = none published), `size` (words recorded, winner included) and `sources`.

## data/findings.json
Output of `npm run findings`; the only input to captions.

`words[]` also has `theme`. The file also holds `themeLabels`, `themeRules` and `firstUse[]` (`term`, `year`, `precision`, `note`, `olderSense`, `listYear`, `status`, `source`).

## Other curated files
- `themes.json`: one theme per word, with the rule used.
- `first-use.json`: date, precision (`year`, `decade`, `century`) and an `evidence` phrase that must appear in the source.
- `articles.json`: the English Wikipedia article tracked for a word.

## data/processed/pageviews.json
`through` (last complete month), `total` (all English Wikipedia user views by `YYYYMM`), and per word: `title`, `redirects` (count), `months` (article plus whole-article redirects), `mainMonths`, `articleMonths` (listing-year months that began with a real article).
