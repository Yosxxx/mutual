# mutual

Client-only React app: the user drops their Instagram data export (.zip, JSON) and sees who doesn't follow back, fans and mutuals. Nothing leaves the browser. The name is always written "mutual", lowercase, without a period.

## Commands

```
npm run dev          # http://localhost:5173 (launch config "mutual" in .claude/launch.json)
npm run build        # tsc -b && vite build — must pass with zero errors before committing
npm run lint         # oxlint, expect no warnings (a new hook exported next to its provider goes in allowExportNames in .oxlintrc.json)
npm run test:parse   # zip reader, sample and query tests (Node runs the .mts directly)
npm run fixtures     # regenerate fixtures/*.zip
npm run sample       # regenerate sample/mutual-sample-export.zip
```

## Architecture

- `src/lib/types.ts` is the shared contract (`Account`, `Analysis`, `TabKey`, `SortKey`, `FilterKey`, `ParseError` with `kind` + `files` checklist). Change it deliberately.
- `src/lib/instagram/parse.ts` reads the zip (JSZip loaded lazily), matches `followers_and_following/followers_N.json` and `following.json` by path suffix, handles both `following.json` shapes (username in `value` or in `title`), converts timestamps from seconds to ms. Errors: `wrong-file`, `html`, `missing-files`, `unreadable`.
- `src/lib/instagram/*` and `src/lib/results/*` use relative imports with `.ts` extensions so the Node test scripts can import them. Keep it that way; the app code elsewhere uses the `@/` alias, or `./` within the same folder. `instagram/links.ts` holds the export-page and profile URLs.
- `src/lib/results/query.ts`: filters, sort, search, row text, headlines, tab and sort order, `PAGE_SIZE = 10`, `MAX_ROWS_PER_PRESS = 1000`, `listStatus` (the "Showing 10 of 984" line, also announced), CSV. `useResultsQuery.ts` keeps tab/sort/filter/q in the URL; the search text also has its own state, because the router applies URL changes late and would move the caret. For the same reason it builds each new URL from `window.location`, not from the router's params.
- `src/lib/store.tsx`: the analysis lives in React state, mirrored to `sessionStorage` (`mutual:analysis`). Exports too big for it (somewhere above 100,000 accounts) stay in memory only, so a refresh clears them.
- `src/lib/instagram/sample.ts`: the two samples on the Upload page, `average` (1,284 followers, the counts in the README and tests) and `huge` (2.4 million followers, made in the browser). Run `npm run sample` after changing it.
- Big accounts have to work: Results sorts before it searches, so typing only filters; A to Z prepares the names once; "Show all" becomes "Show 1,000 more" in very long lists, because drawing millions of rows would freeze the tab. Try the huge sample after changing any of this.
- Pages are lazy-loaded in `App.tsx` (Home is eager); `Layout` wraps the outlet in `Suspense` and mounts `ToastProvider` and `OverlayScrollbar` (always visible while the page can scroll; the user doesn't want it to hide), and scrolls to the top on a page change (not on back/forward). There are no back-to-top or jump-to-bottom buttons; the user had them removed.
- Results: the Toolbar and filter chips sit in one `pinned:sticky` block with `bg-background`. `pinned` is a custom variant in `index.css`: at least 640px wide and 576px high, so not on phones, upright or sideways. When tab, filter, sort or search changes while the block covers the list, the page scrolls so the first row sits just under it. `ResultRow` extends 12px/16px past the column (`-mx` + matching `px`) for an even, rounded hover fill; its divider is an inset `::after`, hidden on the hovered row and the row above via the `.result-row` rule in `index.css`.
- `src/lib/utils.ts`: `formatCount` (exact), `formatCompact` (full below 10,000, then K/M), `formatShort` (always K/M; stats on phones).
- `TextFlip` (Home hero): GSAP rolls the letters and the pill's width together; widths come from invisible copies of the words and are measured again after every roll. Motion is only used for small popups (menus, tooltip, card, toasts).
- `src/components/ui/PageTitle.tsx`: `PageTitle` and `PageLead` are the shared title styles for Docs and Upload; `PageMessage` is the whole-page message (404, and `/results` with no data). Home and Results have their own headlines.

## Design rules

- The app is the source of truth, together with this file. The design file (FigCraft, kept outside the repo; ask the user if you need it) follows the app and is updated when the user asks.
- Colours, radii and fonts come only from the tokens in `src/index.css` (shadcn names: `bg-background`, `text-muted-foreground`, `text-brand`, `border-border`…). No hex in components. Light and dark mode both have to work.
- Fonts: Geist (UI), Instrument Serif italic (only the big headline lines), Geist Mono (counts, row numbers, file names, file tree).
- Hairline borders, pill buttons, shadows only on menus and toasts. No `transition-all`; animate transform/opacity/colors. Every control keeps a visible `:focus-visible` ring. Respect `prefers-reduced-motion`.
- Things the user has asked for and settled: no animation when switching pages (no entrance fades on Home, no count-up on Results) or Results tabs; tab widths don't change when active; row dividers are straight, inset, and fade around the hovered row; the number and View have equal padding; sort/search are borderless pills (Sort and Export CSV share the Button `tool` size; toolbar icons are 16px); 10 rows per page with Show all; the toolbar and filters stay pinned while scrolling (from 640px wide, unless the window is short); Docs is one column like Upload: title, four numbered steps (step 3 is a small bordered list laid out like Instagram's export form, using its setting names, then Start export) and the export-page and Upload buttons; the file tree is in a `HoverCard` on ".zip" in step 4 (hover, click, tap or Enter); from 1024px its spacing is tight enough to fit an 870px-high window without scrolling, and Upload uses the same space above the title so it doesn't jump between the two; the Upload page offers sample data for an average account and for millions of followers; filters are defined with their test in `FILTERS` in query.ts (age buckets for Don't follow back/Fans; first/fast-back/long-time for Mutuals), and chips with 0 matches or matching everyone are hidden; the Home quote and its flipping words live in the `QUOTE` constant in `src/pages/Home.tsx` (the user tried "Who doesn’t follow you back?" from the first design and chose the quote; keep its words); its two buttons are equal width, outlined "How to get your export" on the left and primary "Upload your export" on the right, and the block sits in the exact middle of the window; no background image on Home.
- Display counts with `formatCompact` (full below 10,000, then 12.3K / 2.5M; the stats row uses `formatShort` on phones) and keep the exact `formatCount` value in a `title` or sr-only text; running text like "Showing 10 of 1,284" stays exact.
- Wording: "Upload your export" for links to Upload, ".zip" (not "ZIP"), and curly apostrophes (’) in visible text.
- On touch screens (`pointer-coarse:`) controls are at least 44px and the search text is 16px (iOS zooms in on anything smaller).
- The favicon (`public/favicon.svg`) is the dark version of the logo: the Logo's two rings in `#f3f2ee` on a `#0e0e0d` rounded square (hex is fine there; it can't read CSS tokens).
- Global CSS that should be overridable goes in `@layer base` (unlayered rules beat Tailwind utilities); component rules like `.result-row` go in `@layer components`.
- When the user asks "what's the best design for X", answer with a recommendation and ask before changing code.

## Product behaviour

**Export format** (match by path suffix, case-insensitive; the zip may have a top-level folder; older exports omit `connections/`; HTML exports end in `.html` and are rejected):
- `followers_and_following/followers_N.json`: array of `{ title, string_list_data: [{ href, value, timestamp }] }`. Username = `value` (fallback: last path segment of `href`, then `title`). Timestamps are seconds.
- `following.json`: `{ relationships_following: [...] }`. Newer exports put the username in `title` and omit `value`. Usernames are compared lowercase.
- mutuals = in both; fans = follower you don't follow; don't follow back = you follow, they don't follow you. Timestamps are merged onto one `Account`; a mutual's date is the later of the two follows.

**Results tabs:** Don't follow back (default; headline "N people / don’t follow you back."), Fans ("you don’t follow back."), Mutuals ("follow you back."). Singular forms: "1 person / doesn’t follow you back." Row meta: "You followed · 3 years ago", "Followed you · 2 months ago", "Mutual · since 2019"; a missing timestamp drops the date. Default sort is oldest first; sorts are Oldest, Newest, A to Z, Z to A (names ignore punctuation; equal dates fall back to A to Z). Tab, filter, sort and search live in the URL query; changing tab resets filter and page, changing filter/sort/search resets the page. Stats row: Followers, Following, Mutuals, Fans (static, no count-up). "Export CSV" downloads the current tab's filtered, sorted list as `mutual-<list>-YYYY-MM-DD.csv` (`dont-follow-back`, `fans` or `mutuals`; columns `username,profile_url,date`, dates in the user's time zone) and shows a toast. `/results` with no analysis prompts the user to upload. "View" opens `https://www.instagram.com/<username>/` in a new tab.

**Components worth knowing:**
- Avatars are initials only (exports contain no photos): split the username on `.`/`_`, take the first letters of the first two parts, else the first two letters, uppercase.
- Search filters as you type, highlights matches with `<mark>` (`Highlight`), clears with the ✕ or Esc. Empty tab = "all clear" state; a search with no hits = "no matches" state with a Clear search button.
- Sort menu: arrow keys move, Enter selects, Esc and outside click close, focus returns to the trigger.
- Tabs follow the ARIA tablist pattern (arrow keys).
- Dropzone: dashed box, keyboard-operable, accepts `.zip` only (wrong type shows an inline error). Dropping on the chosen file replaces it; a file dropped elsewhere on the page is ignored. Focus moves to Analyze after choosing and back to the dropzone after removing. While reading it becomes a progress card (real progress, step line), shown for at least 1 second, also for the samples, so loading doesn't feel too instant (the user asked for this); unusable exports become an error card (`missing-files`, `html`, `unreadable`) with a destructive edge, never a red fill, the file name, and a link to Instagram's export page (not for `unreadable`).
- Toasts: bottom right, slide up and fade in over 200ms, stay 4s, pause on hover, `role="status"`.
- The Nav has Docs, Upload (also active on `/results`), a disabled "Search by username" with a "Soon" badge, and the theme toggle.

**Layout widths:** nav up to ~1200px; Results ~870px; Upload and Docs ~640px. At 1920 the gutters grow, the content doesn't. Everything works down to 320px.

**Code quality:** readable beats short (the user asked for this): full names, early returns, no nested ternaries, comments only for the why. No unused exports, props, variants or tokens. TypeScript strict, no `any`; accessible names on every control; semantic landmarks; named exports for components.

## Checking changes

- Check UI changes in the browser at desktop and 375px, in light and dark mode, before reporting them done.
- When the Claude window isn't on screen, the browser pane doesn't run `requestAnimationFrame`, so GSAP/Motion animations and CSS transitions freeze there. That's the pane, not a bug: drive GSAP by hand (`gsap.ticker.tick()` from `/node_modules/.vite/deps/gsap.js`) and fire scroll events manually, or ask the user to look.
- New files created while the dev server runs sometimes leave a stale Tailwind stylesheet in the page; restart the dev server if a class seems missing.

## Security and privacy

- Nothing may leave the browser: no fetch/XHR to other hosts, no analytics, no external fonts or CDNs (fonts come from @fontsource). External links use `target="_blank" rel="noopener noreferrer"`.
- Never commit a real Instagram export or anything from one (real usernames are personal data). `.gitignore` ignores `*.zip` except `sample/` and `fixtures/`, which are made-up; test data must stay fake.
- No secrets in the repo (`.env*`, keys and credentials are ignored). Before pushing, `npm audit` should report 0 vulnerabilities.
- Don't render user-supplied strings as HTML (`dangerouslySetInnerHTML`, `innerHTML`); usernames go through React text and `Highlight`.

## Workflow and git

- The user likes Claude to plan and review while Sonnet subagents write larger pieces of code; small fixes can be made directly.
- Commit one feature or fix per commit, conventional style (`feat(scope):`, `fix(scope):`, `style(scope):`, `chore:`), and end messages with the Co-Authored-By line from the system prompt.
- The repo-local author is `Yosxxx <Yosxxx@users.noreply.github.com>` (keeps the user's real email out of history).
- The remote is `https://github.com/Yosxxx/mutual.git`. The repo uses the **SHA-256** object format (GitHub created it that way); a SHA-1 clone or `git init` can't push to it.
- `gh` isn't installed; Git Credential Manager is signed in as Yosxxx.
