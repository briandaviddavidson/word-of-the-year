# Defining the Year

A data story about the Oxford Word of the Year, from 2004 to the latest winner, and the words each one beat. Static site built with Vite and Observable Plot. Live at **[briandaviddavidson.com/word/](https://briandaviddavidson.com/word/)**.

1. How long each year's list was
2. Which themes gained and lost ground
3. How old the "new" words were when listed
4. Where the UK and US editions split
5. Whether the words still draw attention on Wikipedia
6. A "pick the winner" quiz

Every chart title and caption is assembled from `data/findings.json`.

## Run it
```sh
npm install
npm run dev      # local preview, uses the committed data
npm run build    # static site in dist/ (relative paths, deploy anywhere)
```
For briandaviddavidson.com, build with `vite build --base /word/`.

## Refresh the data
```sh
npm run fetch-data   # fills data/raw/ (cached; slow on a fresh clone because of rate limits)
npm run data         # transform + findings
```
`npm run fetch-data -- --force` re-downloads the source pages. Pageviews roll forward by themselves each month; `node scripts/fetch-pageviews.mjs --force` re-downloads them all.

**Each December:** run the forced fetch. A new winner in Wikipedia's table is added automatically and flagged in `data/quality-report.md`. Then add the shortlist to `data/curated/lists.json` (and its source to `scripts/sources.mjs`), a theme for each new word to `data/curated/themes.json`, and any first-use dates or Wikipedia articles.

No API keys or environment variables are needed. The page loads Google Analytics (gtag.js) from `index.html`.

## Data
[Sources](data/SOURCES.md) · [Schema](data/SCHEMA.md) · [Quality report](data/quality-report.md) · [Build notes](docs/BUILD_NOTES.md)

Raw pages are not committed because their text is copyrighted.

Independent project, not affiliated with Oxford University Press.

## License

- **Code** (scripts and site source): [MIT](LICENSE).
- **Original writing, captions, charts and `data/findings.json`**: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Reuse with credit.
- **Underlying data**: not relicensed. It keeps the terms of its original sources, listed in [`data/SOURCES.md`](data/SOURCES.md). Data derived from Wikipedia stays under CC BY-SA 4.0. Oxford University Press page text is copyrighted by OUP and is not redistributed.
