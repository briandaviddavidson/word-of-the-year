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

Definitions, first-use dates and themes are added with the charts that need them.
