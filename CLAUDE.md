# mutual

Client-only React app: the user drops their Instagram data export (.zip, JSON) and sees who doesn't follow back, fans and mutuals. Nothing leaves the browser. The name is always written "mutual", lowercase, without a period.

## Commands

```
npm run dev          # http://localhost:5173 (launch config "mutual" in .claude/launch.json)
npm run build        # tsc -b && vite build — must pass with zero errors before committing
npm run lint         # oxlint (only fast-refresh warnings are expected)
npm run test:parse   # zip reader + query helper tests (Node runs the .mts directly)
npm run fixtures     # regenerate fixtures/*.zip
npm run sample       # regenerate sample/mutual-sample-export.zip
```

## Architecture

- `src/lib/types.ts` is the shared contract (`Account`, `Analysis`, `TabKey`, `SortKey`, `FilterKey`, `ParseError` with `kind` + `files` checklist). Change it deliberately.
- `src/lib/instagram/parse.ts` reads the zip (JSZip loaded lazily), matches `followers_and_following/followers_N.json` and `following.json` by path suffix, handles both `following.json` shapes (username in `value` or in `title`), converts timestamps from seconds to ms. Errors: `wrong-file`, `html`, `missing-files`, `unreadable`.
- `src/lib/instagram/*` and `src/lib/results/*` use relative imports with `.ts` extensions so the Node test scripts can import them. Keep it that way; the app code elsewhere uses the `@/` alias.
- `src/lib/results/query.ts`: filters, sort, search, row text, headlines, `PAGE_SIZE = 10`, `loadMoreLabel`, CSV. `useResultsQuery.ts` keeps tab/sort/filter/q in the URL.
- `src/lib/store.tsx`: the analysis lives in React state, mirrored to `sessionStorage` (`mutual:analysis`).
- Pages are lazy-loaded in `App.tsx` (Home is eager); `Layout` wraps the outlet in `Suspense` and mounts `ToastProvider` and `OverlayScrollbar`. `ScrollJump` (top/bottom buttons) is mounted by Docs and Results.
- Results: the Toolbar and filter chips sit in one `sm:sticky` block with `bg-background` (not sticky on phones). `ResultRow` extends 12px/16px past the column (`-mx` + matching `px`) for an even, rounded hover fill; its divider is an inset `::after`, hidden on the hovered row and the row above via the `.result-row` rule in `index.css`.
- `src/lib/utils.ts`: `formatCount` (exact), `formatCompact` (full below 10,000, then K/M), `formatShort` (always K/M; stats on phones).
- `TextFlip` (Home hero): Motion animates the pill width to pre-measured word widths, GSAP rolls the letters; the pill clips with `overflow-hidden`; widths are re-measured after every flip.

## Design rules

- The Figma design is the source of truth. Its file link is kept out of the repo (ask the user if you need it); the Starter plan's MCP call limit runs out fast, so prefer `design/*.png` and `SPEC.md`.
- Colours, radii and fonts come only from the tokens in `src/index.css` (shadcn names: `bg-background`, `text-muted-foreground`, `text-brand`, `border-border`…). No hex in components. Light and dark mode both have to work.
- Fonts: Geist (UI), Instrument Serif italic (only the big headline lines), Geist Mono (counts, row numbers, file tree).
- Hairline borders, pill buttons, shadows only on menus and toasts. No `transition-all`; animate transform/opacity/colors. Every control keeps a visible `:focus-visible` ring. Respect `prefers-reduced-motion`.
- Things the user has asked for and settled: no animation when switching Results tabs; tab widths don't change when active; row dividers are straight, inset, and fade around the hovered row; the number and View have equal padding; sort/search are borderless pills; 10 rows per page with Show all; the toolbar and filters stay pinned while scrolling (from 640px); Docs puts the export-page button after step 5; the Upload page has a "try sample data" link; filters are defined with their test in `FILTERS` in query.ts (age buckets for Don't follow back/Fans; first/fast-back/long-time for Mutuals), and chips with 0 matches or matching everyone are hidden; the Home quote and its flipping words live in the `QUOTE` constant in `src/pages/Home.tsx`; no background image on Home.
- Display counts with `formatCompact` (full below 10,000, then 12.3K / 2.5M; the stats row uses `formatShort` on phones) and keep the exact `formatCount` value in a `title` or sr-only text; running text like "Showing 10 of 1,284" stays exact.
- The favicon (`public/favicon.svg`) is the dark version of the logo: the Logo's two rings in `#f3f2ee` on a `#0e0e0d` rounded square (hex is fine there; it can't read CSS tokens).
- Global CSS that should be overridable goes in `@layer base` (unlayered rules beat Tailwind utilities); component rules like `.result-row` go in `@layer components`.
- When the user asks "what's the best design for X", answer with a recommendation and ask before changing code.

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
- The remote is `https://github.com/Yosxxx/mutual..git` — the repo name is `mutual.` with a period. The repo uses the **SHA-256** object format (GitHub created it that way); a SHA-1 clone or `git init` can't push to it.
- `gh` isn't installed; Git Credential Manager is signed in as Yosxxx.
