# Defining the Year

A data story about the Oxford Word of the Year, 2004 to the latest winner. Work in progress: chart 1 of 6.

## Run it
```sh
npm install
npm run fetch-data   # cached downloads into data/raw/
npm run dev          # local preview
npm run build        # data + static site in dist/
```

`npm run build` and `npm run transform` need the cache, so run `fetch-data` first on a fresh clone. No API keys or env variables are needed.

## Add a new year
Run `npm run fetch-data -- --force`. A new winner in Wikipedia's table is picked up automatically and flagged in `data/quality-report.md`; add its shortlist to `data/curated/lists.json`.

## Data
[Sources](data/SOURCES.md) · [Schema](data/SCHEMA.md) · [Quality report](data/quality-report.md)

Independent project, not affiliated with Oxford University Press.
