# KJV Bible

A quiet, editorial reader for the Holy Bible in the King James Version — all 66 books, 1,189 chapters, and 31,102 verses.

## Features

- **Home** — book/chapter browser, verse of the day, reference jump search (e.g. `John 3:16`, `Psalm 23`, `1 Cor 13`), and a continue-reading link.
- **Reader** (`/read/[book]/[chapter]`) — full KJV chapter text, previous/next chapter navigation (buttons or ← / → keys), chapter picker, and a books drawer with a reference search.
- **Verse deep links** — `/read/john/3?verse=16` highlights the verse and scrolls it into view.
- **Appearance** — Paper, Sepia, and Dark themes plus four reading text sizes. Preferences are stored in cookies and rendered server-side, so there is no flash on load.
- **Highlighting** — click any verse to highlight it; select text to copy without toggling the highlight.
- Accessible and responsive, with reduced-motion and print styles.

## Stack

- Next.js 16.5.2 (App Router, Turbopack) + React 19.3 + TypeScript
- `@fontsource-variable/newsreader` for scripture/display type, `@fontsource-variable/manrope` for UI
- Plain CSS with custom properties (`app/globals.css`)

## Getting started

```powershell
cd "C:\Users\HP X360\Documents\Website Folder\Bible"
npm.cmd install
npm.cmd run dev
```

Open <http://localhost:3000>. On Windows PowerShell, use `npm.cmd` (the `npm.ps1` shim is often blocked by the execution policy).

Other scripts:

| Command | Purpose |
| --- | --- |
| `npm.cmd run build` | Production build |
| `npm.cmd run start` | Serve the production build |
| `npm.cmd run typecheck` | TypeScript check |
| `npm.cmd run data` | Rebuild the KJV data files from `scripts/source/kjv/` |

## Project layout

```
app/
  layout.tsx              Root layout (reads appearance cookies, fonts, metadata)
  page.tsx                Home page
  read/[book]/[chapter]/  Reading page (server) → Reader (client)
  not-found.tsx           Friendly 404 page
  globals.css             Themes, layout, and component styles
  icon.svg                Favicon
components/               Header, search, appearance menu, book browser, Reader, …
lib/
  books.ts                Book metadata helpers, chapter neighbours
  books.generated.ts      Generated book list (do not edit by hand)
  bible.ts                Server-side chapter loader (cached)
  reference.ts            Reference parser for the jump search
  daily-verse.ts          Verse-of-the-day rotation
  preferences.ts          Theme/size constants and cookie helpers
data/kjv/*.json           Generated chapter text, one file per book
scripts/
  build-kjv-data.mjs      Data pipeline
  source/kjv/*.json       KJV source text, one file per book
```

## Text source

The KJV text comes from the public-domain [aruljohn/Bible-kjv](https://github.com/aruljohn/Bible-kjv) dataset (pure KJV text without marginal notes), stored in `scripts/source/kjv/` and converted by `scripts/build-kjv-data.mjs` into `data/kjv/<slug>.json` (`{ name, chapters: string[][] }`).
