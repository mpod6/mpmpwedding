# mpmp.wedding

Built with [Astro](https://astro.build), hosted on Netlify. Pages are plain Markdown in `content/`.

## Editing a page

Edit the file in `content/` (Obsidian or GitHub's web editor both work). `content/travel.md` is mpmp.wedding/travel.

- **Photos:** put the file in `content/assets/` and write `![What the photo shows](./assets/photo.jpg)`.
  Resizing and compression are automatic. Obsidian's `![[photo.jpg]]` form does not work here.
  Use JPG or PNG (export iPhone HEIC photos first) and a filename with no spaces.
- **Vine divider:** `---` on its own line. **Boxed note:** `> [!info]` or `> [!tip] Title`.
- **Hide a page:** add `draft: true` to the top block. **Add it to the menu:** `src/site.ts`.
- `<!-- comments -->` never reach the published site (but are visible in the GitHub repo).
  Obsidian's `%%comments%%` do not work.
- **New pages:** name the file in lowercase with no spaces.
- If something is written in a way the site can't show, the build stops with a message and the
  current site stays up.
- If the schedule changes, also update the Google Calendar link in `schedule.md` and `public/wedding.ics`.

## Publishing costs credits

Every push or merge to `v5` publishes the site and uses 15 of the 300 free Netlify credits per month.
At zero, **the site goes offline** until the next cycle. So collect edits on a branch and merge them
together; pull request previews are free. Putting `[skip netlify]` in the last commit message of a push skips publishing.

## Running it locally

```
npm install
npx playwright install chromium webkit   # once, for the tests
npm run dev        # live preview at http://localhost:4321
npm run build && npm test
```

## Layout

| Path                     | What                                                                      |
| ------------------------ | ------------------------------------------------------------------------- |
| `content/`               | page text and photos                                                      |
| `src/site.ts`            | menu, homepage cards, analytics                                           |
| `src/styles/global.css`  | colors, type, layout                                                      |
| `public/`                | files served as they are: calendar file, crest, icons, link-preview image |
| `netlify/functions/`     | RSVP backend (written, not launched)                                      |
| `reference/rsvp-widget/` | the RSVP form from the old site and notes for finishing it                |
