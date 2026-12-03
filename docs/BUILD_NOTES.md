# Build notes

**Goal:** a data story about the Oxford Word of the Year.
**Starting prompt:** "use my data story skill about the Oxford Word of the Year", then approval of the plan and "Go ahead and continue until you're done".

## Rough time per phase (wall clock, 2 December 2026)
| Phase | Time |
|---|---|
| Plan and source checks | about 15 min |
| Finding shortlists, fetch and transform | about 15 min |
| Chart 1 | about 10 min |
| Charts 2–6, including waiting on Wikimedia rate limits and a refetch | about 2 hours, mostly waiting |

## Key decisions and trade-offs
- **Hand-transcribed word lists.** Announcements are free prose. The transform checks that every term appears in its source; it cannot prove a list is exhaustive.
- **Sources.** Older Oxford Languages year URLs redirect to 2019, so shortlists come mostly from OUPblog's API and Internet Archive copies.
- **No map.** The words have no meaningful geography; UK vs. US replaces it.
- **List length** uses the longest complete list per year. Early lists are mostly US announcements with runners-up and recent ones are voting shortlists (2023 counts the eight-word opening vote), so the shrinkage describes what Oxford published, not how many words it considered.
- **Themes** are judgment calls kept in an editable file.
- **First-use dates** come only from Oxford's own text. That is a small, non-random subset, and several refer to older senses.
- **Wikipedia traffic** is indexed to total English Wikipedia traffic. A listing-year month counts only if a real article existed on the 1st. Words without their own article are left out.
- **Theme chart** uses one hue by era with labelled rows, instead of six categorical colours.

## What the AI got wrong, and how it was caught
- **Inflated traffic.** Cache filenames ignored letter case on macOS, so redirects such as "Dark Web" reused the main article's file and its views were counted more than once. Caught while inspecting implausible ratios; fixed with hashed filenames.
- **Pages that weren't articles yet.** The first version counted traffic to titles before a real article existed (*woke* appeared to be up 226×). Fixed with a revision-history check.
- **Rate limit.** The first pageview run was rejected with HTTP 429. Requests were slowed and now honour Retry-After.
- **A claim about winners that the data couldn't carry.** "All tracked winners are down" rested on very few months, mostly around Oxford's announcement. A sensitivity check led to dropping the comparison.
- **SVG errors** when the page was momentarily zero-width; caught in the headless browser console.
- **Source disagreements:** Wikipedia calls the 2012 US winner GIF a noun (Oxford says verb); *eco-anxiety* is missing from the text of the 2019 page and needed a second Oxford source.

## Testing
Headless Chrome at 1000 px and 360 px: no console errors, no horizontal overflow, the year picker, a chart click and a full 20-round quiz with restart. Not tested: real touch devices, screen readers, other browsers.
