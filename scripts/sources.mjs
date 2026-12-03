// Every page the story reads. `id` is the cache filename and the key used in data/curated/words.json.
const blog = 'https://blog.oup.com/wp-json/wp/v2';
const wb = (stamp, url) => `https://web.archive.org/web/${stamp}id_/${url}`;
const od = 'https://en.oxforddictionaries.com/word-of-the-year';
const odBlog = 'http://blog.oxforddictionaries.com';

export const sources = [
  { id: 'wikipedia', file: 'wikipedia.json', url: 'https://en.wikipedia.org/w/api.php?action=parse&page=Word_of_the_year&prop=wikitext&format=json&formatversion=2&redirects=1' },
  { id: 'oupblog', file: 'oupblog.json', url: `${blog}/posts?categories=5498&per_page=100&orderby=date&order=asc&_fields=date,link,title,content` },
  { id: 'oup-current', file: 'oup-current.html', url: 'https://corp.oup.com/word-of-the-year/' },
  { id: 'oup-20years', file: 'oup-20years.html', url: 'https://corp.oup.com/feature/oxford-word-of-the-year-defining-the-past-20-years/' },
  { id: 'news-2022', file: 'news-2022.html', url: 'https://corp.oup.com/news/oxford-word-of-the-year-2022-the-peoples-choice/' },
  { id: 'news-2023', file: 'news-2023.html', url: 'https://corp.oup.com/news/rizz-crowned-oxford-word-of-the-year-2023/' },
  { id: 'news-2024', file: 'news-2024.html', url: 'https://corp.oup.com/news/brain-rot-named-oxford-word-of-the-year-2024/' },
  { id: 'news-2025', file: 'news-2025.html', url: 'https://corp.oup.com/news/the-oxford-word-of-the-year-2025-is-rage-bait/' },
  { id: 'news-2026', file: 'news-2026.html', url: 'https://corp.oup.com/news/slopaganda-is-the-oxford-word-of-the-year-2026/' },
  { id: 'ol-2019', file: 'ol-2019.html', url: 'https://languages.oup.com/word-of-the-year/2019/' },
  { id: 'ol-2021', file: 'ol-2021.html', url: 'https://languages.oup.com/word-of-the-year/2021/' },
  { id: 'ol-2022', file: 'ol-2022.html', url: 'https://languages.oup.com/word-of-the-year/2022/' },
  { id: 'ol-2023', file: 'ol-2023.html', url: 'https://languages.oup.com/word-of-the-year/2023/' },
  { id: 'wb-2009', file: 'wb-2009.html', url: wb('20171215220056', `${od}/word-of-the-year-2009`) },
  { id: 'wb-2011', file: 'wb-2011.html', url: wb('20181207213010', `${od}/word-of-the-year-2011`) },
  { id: 'wb-2017-shortlist', file: 'wb-2017-shortlist.html', url: wb('20171215062054', `${od}/shortlist-2017`) },
  { id: 'wb-2018-shortlist', file: 'wb-2018-shortlist.html', url: wb('20181118014105', `${od}/shortlist-2018`) },
  { id: 'wb-2012', file: 'wb-2012.html', url: wb('20121116002324', `${odBlog}:80/2012/11/word-of-the-year-2012-runners-up/`) },
  { id: 'wb-2013', file: 'wb-2013.html', url: wb('20131122190008', `${odBlog}:80/2013/11/word-of-the-year-runners-up`) },
  { id: 'wb-2017', file: 'wb-2017.html', url: wb('20181110131307', `${od}/word-of-the-year-2017`) },
  { id: 'wb-2018', file: 'wb-2018.html', url: wb('2019', `${od}/word-of-the-year-2018`) },
  { id: 'wb-2024', file: 'wb-2024.html', url: wb('20241215', 'https://corp.oup.com/word-of-the-year/') },
  { id: 'wb-2025', file: 'wb-2025.html', url: wb('20251215', 'https://corp.oup.com/word-of-the-year/') },
];
