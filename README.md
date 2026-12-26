# mutual

See who doesn't follow you back on Instagram. Drop in your Instagram data export and mutual sorts everyone into three lists:

- **Don't follow back** — you follow them, they don't follow you
- **Fans** — they follow you, you don't follow them
- **Mutuals** — you follow each other

The export is read in your browser with JSZip. Nothing is uploaded, there's no backend, and no account or Instagram login.

mutual is a remake of an earlier project of mine, with a new design and new code.

![Results page: 48 people don't follow you back, with totals, tabs and filters](docs/results.webp)

## Preview

| Home | Docs | Upload |
|---|---|---|
| ![Home page with links to the guide and the upload page](docs/home.webp) | ![Steps for getting your Instagram export](docs/docs.webp) | ![Upload page with a drop area and sample data links](docs/upload.webp) |

**On a phone**

![Home, Upload and Results on a phone](docs/phone.webp)

The accounts shown are made up.

## Try it without an export

On the Upload page, pick a sample to see the results with made-up accounts:

- **An average account:** 1,284 followers and 1,032 following (984 mutuals, 300 fans, 48 who don't follow back).
- **Millions of followers:** 2.4 million followers, made in your browser in a few seconds.

To try the whole upload flow instead, drop [`sample/mutual-sample-export.zip`](sample/mutual-sample-export.zip) on the Upload page. It's the average account packaged as a real JSON export.

## Get your own export

1. Open Instagram's export page: [accountscenter.instagram.com/info_and_permissions](https://accountscenter.instagram.com/info_and_permissions/) and choose **Export your information → Create export**.
2. Pick **Export to device**, **Followers and following**, **All time**, format **JSON** (HTML exports can't be read).
3. Wait for the email (it can take hours or days), download the .zip and drop it on the Upload page. No need to unzip.

mutual only needs these two files from the zip:

```
<export>.zip
└── connections/
    └── followers_and_following/
        ├── followers_1.json   (followers_2.json … on big accounts)
        └── following.json
```

## Features

- Upload with real progress, and clear errors for a non-zip file, an HTML export, missing follower files or a damaged zip
- A headline for each list, plus follower, following, mutual and fan totals. Counts read 12.3K / 2.5M from 10,000 up; the totals are always short on phones and show the exact number on hover
- Filters per list. Don't follow back and Fans: last 6 months, 6–12 months, 1–3 years, over 3 years. Mutuals: who followed first, followed back within a week or took a while, mutual 5+ years, new this year. Filters that would change nothing are hidden
- Sort (oldest, newest, A–Z, Z–A) and username search with highlighting; the tabs, tools and filters stay pinned while you scroll (not on phones)
- 10 rows at a time with **Show 10 more** and **Show all** (1,000 at a time in very long lists); tab, sort, filter and search are kept in the URL
- CSV export of the current list, with your filter and search applied
- Light and dark mode, keyboard accessible, respects reduced motion, works down to 320px wide

## Run locally

Requires Node 22.22 or newer (Node 26 for the test scripts, which run TypeScript directly).

```
npm install
npm run dev          # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Type-check and production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | oxlint |
| `npm run test:parse` | Zip reader and query tests against `fixtures/` |
| `npm run fixtures` | Regenerate the test zips in `fixtures/` |
| `npm run sample` | Regenerate `sample/mutual-sample-export.zip` |

## Project layout

```
src/
  pages/               Home, Docs, Upload, Results (+ results/ sections), NotFound
  components/ui/       Button, PageTitle, Tabs, TextFlip, Dropzone, ResultRow, SortMenu, SearchField, HoverCard, LoadMore, Toast…
  components/layout/   Nav, Layout, OverlayScrollbar
  lib/instagram/       parse.ts (zip → accounts), analyze.ts (mutuals / fans / don't follow back), links.ts, sample.ts
  lib/results/         filters, sort, search, row text, CSV, URL state
  lib/                 types.ts, store.tsx (sessionStorage), theme.tsx, utils.ts
  index.css            design tokens (light and dark) for Tailwind v4
scripts/               fixture, sample and test scripts
fixtures/              test zips (valid, old format, HTML, missing files, corrupt, not a zip)
sample/                sample export to try the app
public/favicon.svg     favicon: the logo's two rings, light on a dark rounded square
```

## Stack

Vite, React 19, TypeScript, Tailwind CSS v4, react-router, Motion (Framer Motion), GSAP, JSZip, lucide-react. Fonts: Geist, Geist Mono, Instrument Serif.

## Privacy

Everything happens on your device. The analysis is kept in `sessionStorage` so a refresh of the results page keeps working (very large accounts have to be loaded again), and it's cleared when you close the tab. The only network requests are the app's own files; "View" links open Instagram profiles in a new tab.

If you test with your own export, you can keep the .zip in this folder: `.gitignore` ignores every `*.zip` except the made-up ones in `sample/` and `fixtures/`. It also ignores `.env` files and keys.

mutual isn't affiliated with Instagram or Meta.
