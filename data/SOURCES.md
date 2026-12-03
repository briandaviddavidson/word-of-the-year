# Sources

Retrieved 2026-12-02. Raw pages are cached in `data/raw/` and not committed, because their text is copyrighted. `npm run fetch-data` rebuilds the cache (`-- --force` re-downloads), waiting 10 s between requests to one host.

| id | URL | Terms |
|---|---|---|
| wikipedia | <https://en.wikipedia.org/w/api.php?action=parse&page=Word_of_the_year&prop=wikitext&format=json&formatversion=2&redirects=1> | CC BY-SA 4.0 |
| oupblog | <https://blog.oup.com/wp-json/wp/v2/posts?categories=5498&per_page=100&orderby=date&order=asc&_fields=date,link,title,content> | © Oxford University Press; facts (words, years) only are reused |
| oup-current | <https://corp.oup.com/word-of-the-year/> | © Oxford University Press; facts (words, years) only are reused |
| oup-20years | <https://corp.oup.com/feature/oxford-word-of-the-year-defining-the-past-20-years/> | © Oxford University Press; facts (words, years) only are reused |
| ol-2019 | <https://languages.oup.com/word-of-the-year/2019/> | © Oxford University Press; facts (words, years) only are reused |
| ol-2021 | <https://languages.oup.com/word-of-the-year/2021/> | © Oxford University Press; facts (words, years) only are reused |
| ol-2022 | <https://languages.oup.com/word-of-the-year/2022/> | © Oxford University Press; facts (words, years) only are reused |
| ol-2023 | <https://languages.oup.com/word-of-the-year/2023/> | © Oxford University Press; facts (words, years) only are reused |
| wb-2009 | <https://web.archive.org/web/20171215220056id_/https://en.oxforddictionaries.com/word-of-the-year/word-of-the-year-2009> | Internet Archive copy of an OUP page; © OUP; archive.org terms of use |
| wb-2011 | <https://web.archive.org/web/20181207213010id_/https://en.oxforddictionaries.com/word-of-the-year/word-of-the-year-2011> | Internet Archive copy of an OUP page; © OUP; archive.org terms of use |
| wb-2017-shortlist | <https://web.archive.org/web/20171215062054id_/https://en.oxforddictionaries.com/word-of-the-year/shortlist-2017> | Internet Archive copy of an OUP page; © OUP; archive.org terms of use |
| wb-2018-shortlist | <https://web.archive.org/web/20181118014105id_/https://en.oxforddictionaries.com/word-of-the-year/shortlist-2018> | Internet Archive copy of an OUP page; © OUP; archive.org terms of use |
| wb-2012 | <https://web.archive.org/web/20121116002324id_/http://blog.oxforddictionaries.com:80/2012/11/word-of-the-year-2012-runners-up/> | Internet Archive copy of an OUP page; © OUP; archive.org terms of use |
| wb-2013 | <https://web.archive.org/web/20131122190008id_/http://blog.oxforddictionaries.com:80/2013/11/word-of-the-year-runners-up> | Internet Archive copy of an OUP page; © OUP; archive.org terms of use |
| wb-2017 | <https://web.archive.org/web/20181110131307id_/https://en.oxforddictionaries.com/word-of-the-year/word-of-the-year-2017> | Internet Archive copy of an OUP page; © OUP; archive.org terms of use |
| wb-2018 | <https://web.archive.org/web/2019id_/https://en.oxforddictionaries.com/word-of-the-year/word-of-the-year-2018> | Internet Archive copy of an OUP page; © OUP; archive.org terms of use |
| wb-2024 | <https://web.archive.org/web/20241215id_/https://corp.oup.com/word-of-the-year/> | Internet Archive copy of an OUP page; © OUP; archive.org terms of use |
| wb-2025 | <https://web.archive.org/web/20251215id_/https://corp.oup.com/word-of-the-year/> | Internet Archive copy of an OUP page; © OUP; archive.org terms of use |

No official API or download of Word of the Year lists exists. The `oupblog` source is OUPblog's public WordPress API (category "Word of the Year").

Individual OUPblog posts are referenced in `data/curated/lists.json` as `oupblog:<slug>`.

## Wikipedia traffic (scripts/fetch-pageviews.mjs)
| Source | Use | Terms |
|---|---|---|
| <https://wikimedia.org/api/rest_v1/metrics/pageviews/> | Monthly user views per article and for all of English Wikipedia, July 2015 on | CC0 |
| <https://en.wikipedia.org/w/api.php> | Redirects and past revisions of tracked articles | CC BY-SA 4.0 |
