# Build notes (in progress)

**Goal:** a data story about the Oxford Word of the Year. **Starting prompt:** "use my data story skill about the Oxford Word of the Year".

## Decisions
- Word lists are hand-transcribed because announcements are free prose; the transform step checks every term against its source.
- Shortlists came mostly from OUPblog's API and Internet Archive copies, since older Oxford Languages year URLs redirect to 2019.
- No map: the words have no meaningful geography. A UK vs. US chart replaces it.
- Chart 1 counts the longest complete list per year and leaves out years without one.

## Caught along the way
- Wikipedia calls the 2012 US winner (GIF) a noun; OUP's announcement says verb.
- eco-anxiety failed the term check against the 2019 page and needed a second OUP source.
