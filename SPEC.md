# mutual. — build spec

React app that shows who doesn't follow you back on Instagram. The user uploads the Instagram data export (.zip); it is read **in the browser only** (JSZip). Nothing is uploaded or sent anywhere. No backend, no analytics, no external requests except plain `<a>` links to instagram.com.

The Figma design is the source of truth. Screenshots are in `design/` (light mode, 1440 wide). Tokens are in `src/index.css` (copied from the design system). Read the screenshots for anything this spec doesn't say.

## Stack (already installed; do not add packages without saying why in your report)

- Vite + React 19 + TypeScript, `react-router` v7 (`import { Link, NavLink, useNavigate } from 'react-router'`)
- Tailwind CSS v4 (`@tailwindcss/vite`); tokens exposed as utilities: `bg-background text-foreground bg-card bg-muted text-muted-foreground text-subtle-foreground bg-accent bg-primary text-primary-foreground hover:bg-primary-hover bg-secondary hover:bg-secondary-hover border-border border-input ring-ring text-brand bg-brand-muted text-success bg-success-muted text-warning bg-warning-muted text-destructive bg-destructive-muted`, radii `rounded-sm…rounded-2xl`, `rounded-full`, fonts `font-sans font-mono font-serif`, `ease-out-soft`, `shadow-floating`.
- `class-variance-authority`, `clsx`, `tailwind-merge` → use `cn()` from `@/lib/utils`.
- `lucide-react` for every icon (arrow-right, arrow-up-right, upload, download, search, file, lock, moon, sun, triangle-alert / circle-alert, check, chevron-down, x, shield-check, folder-tree).
- `motion` (Framer Motion: `import { motion, AnimatePresence } from 'motion/react'`) for the tab underline (`layoutId`), toast, menu, list reveals.
- `gsap` only for the Stat count-up.
- `jszip` for reading the export.
- Path alias `@/` = `src/`.

## Shared contracts (already written — read, don't rewrite)

- `src/lib/types.ts` — `Account`, `Analysis`, `TabKey`, `SortKey`, `FilterKey`, `ParseError`, `ParseProgress`.
- `src/lib/utils.ts` — `cn()`, `formatCount()`.
- `src/App.tsx` — routes: `/` Home, `/docs` Docs, `/upload` Upload, `/results` Results, `*` NotFound. Wrapped in `ThemeProvider` (`@/lib/theme`) and `AnalysisProvider` (`@/lib/store`), with `Layout` (`@/components/layout/Layout`, renders `<Nav/>` + `<Outlet/>`).

## Visual rules (from the design system)

- Background is warm off-white (`bg-background`), ink text. Brand = ultramarine, used sparingly: the italic headline on Results, active tab counts, focus ring.
- Type: Geist (sans) everywhere; **Instrument Serif italic** only for the second line of big headlines ("follow you back?" / "don't follow you back."). Geist Mono for row numbers (`01`), tab counts, the file tree, the URL under the Docs button.
- Home hero: line 1 sans medium ~96px, tracking tight (-0.04em), line 2 serif italic ~112px, line-height 1.15 (descenders must never clip; no `overflow-hidden` on headlines). Results headline: ~80px sans + ~88px serif italic in `text-brand`. Use `clamp()` so it scales down on small screens.
- Borders: hairline `border-border` for dividers and row bottoms; inputs `border-input`; dropzone dashed. Active tab = 1.5px foreground underline (the only emphasis border). Errors: destructive edge + icon, never a red fill.
- Shadows only on menus and toasts (`shadow-floating`).
- Buttons are pills (`rounded-full`). Primary = ink fill. Disabled = 40% opacity.
- Every interactive element: visible `:focus-visible` 2px ring with 2px offset (base CSS already does this; don't remove outlines). Hover states per component notes below. Never `transition: all`; animate only `transform`/`opacity`/colors. Respect `prefers-reduced-motion` (base CSS + `useReducedMotion` from motion for JS animations).
- Containers: nav max-w ~1200px centred (120px gutters at 1440). Results content ~870px wide. Upload ~640px. Docs two columns (280px sticky summary card + ~720px content). At 1920 the gutters grow, content doesn't.
- Responsive: must work down to 375px wide (stack columns, nav collapses gracefully — links stay reachable).
- Dark mode: `.dark` class on `<html>`; all colors come from tokens, so it should just work. Logo is ink on light, white on dark (use `currentColor`).

## Components (Figma notes, condensed)

- **Logo** — two interlocking rings + wordmark "mutual." (with the period), one color (`currentColor`). Lockup in nav; mark alone at ≤24px. SVG inline.
- **Button** — variants primary · secondary · outline · ghost · destructive; sizes sm/md/lg; optional trailing icon. Hover: primary/secondary/destructive use their `-hover` token; outline/ghost get `bg-accent`. Disabled 40% opacity. Support `asChild`-like usage via a `ButtonLink` (router Link) and `ButtonAnchor` (external `<a>`), or a `buttonVariants()` cva export.
- **Badge** — static label (not clickable). variants: brand, success (Mutual), warning (Fan), secondary (e.g. "Soon").
- **Avatar** — initials only (Instagram exports contain no photos). Circle, `bg-muted`, 2 letters: split username on `.`/`_`, take first letters of first two parts, else first two letters. Uppercase.
- **NavLink** — default muted; hover foreground + underline; active = foreground, medium weight + small dot below; focus ring.
- **IconButton** — round, hairline border; hover accent fill + stronger edge. Theme toggle: moon in light, sun in dark; `aria-label="Switch to dark mode"` / `"Switch to light mode"`.
- **Nav** — Logo (links to `/`), links Docs, Upload (Upload is also active on `/results`), "Search by username" disabled with Badge "Soon" and a tooltip ("Coming soon") on hover/focus, a vertical hairline divider, theme IconButton.
- **Tab** (underline style) — label + mono count. Active: foreground label, 1.5px underline that slides between tabs (motion `layoutId`), count in `text-brand`. Hover (inactive): label to foreground + faint underline. Proper `role="tablist"`/`tab`/`tabpanel`, arrow keys move between tabs.
- **Stat** — big number (~44px) + small label. No card; from the 2nd item a left hairline divider. Counts up on first show with GSAP (~0.8s), static under reduced motion.
- **FilterChip** — pill toggle with label + mono count. default hairline outline; hover accent fill; selected = primary fill (`aria-pressed="true"`). Not a Badge.
- **SortTrigger + SortMenu + MenuItem** — trigger reads "Sort  Oldest first ⌄" (label muted, value foreground), chevron flips when open, `aria-expanded`. Menu floats 6px under the trigger, left-aligned with it, `bg-popover`, rounded-xl, `shadow-floating`. Options: Oldest first, Newest first, A to Z, Z to A. Selected item has a check and medium weight; hover accent fill. Arrow keys move, Enter selects, Esc closes, click outside closes, focus returns to trigger.
- **SearchField** — search icon + placeholder "Filter usernames"; filters as you type (no submit). hover accent fill; focus ring; when filled shows a clear ✕ button; Esc clears. Matched letters are highlighted in usernames (wrap the match in `<mark>` styled `bg-brand-muted text-foreground rounded-sm`).
- **ResultRow** — mono index (`01`), Avatar, username (foreground) + meta line (muted, small), and "View ↗" link on the right that opens `https://www.instagram.com/<username>/` in a new tab (`rel="noopener noreferrer"`). Bottom hairline only. Hover: `bg-card`. Focusable row (focus ring); Enter opens the profile. Row height ~80px.
- **ResultRow / Loading** and **Stat / Loading** — skeletons, same size as the real thing.
- **Skeleton** — `bg-muted`, pulse opacity 1→0.5→1 over 1.2s; static under reduced motion. Never shown for less than 300ms.
- **LoadMore** — footer under the list: left "Showing 8 of 984"; right outline Button "Show 8 more (976 left)" — when 8 or fewer are left it's "Show 3 more". When everything is shown: "Showing all 48", no button. After loading more, move focus to the first new row. Page size 8.
- **EmptyState** — two variants: `all-clear` (an empty tab is a good thing, e.g. "Everyone follows you back.") and `no-matches` (search: "No usernames match “xyz”." + a ghost "Clear search" button). Centered, icon in a round muted circle, title + one line.
- **Dropzone** — dashed `border-input` rounded-2xl box ~640×250. Idle: round icon button with upload icon, "Drop your .zip here, or browse", mono caption "ONE FILE · JSON FORMAT · ALL TIME". hover: accent fill, darker dashed edge. drag-over: brand tint (`bg-brand-muted`, brand dashed edge). selected: file row (file icon, name, size, remove ✕). error (wrong type): destructive edge, message "That’s not a .zip. Choose the .zip file Instagram emailed you." Keyboard: focusable, Enter/Space opens the file picker. Native drag & drop + hidden `<input type="file" accept=".zip,application/zip">`.
- **ProgressCard** — replaces the dropzone while reading: file name, a progress bar whose width follows real progress (`ParseProgress.ratio`), and a step line ("Reading followers_1.json"). `role="progressbar"` with aria values.
- **ErrorCard** — replaces the dropzone when the export can't be used. Variants: `missing-files` ("We couldn’t find your followers." / request the export again with Followers and following selected), `html` ("This export is in HTML." / request it again and choose JSON), `unreadable` ("We couldn’t read this file." / the zip may be damaged or still downloading; download it again). Destructive edge + alert icon, no red fill. Actions: primary "Try another file" (resets), and for missing-files/html an outline link "Request a new export ↗" to https://accountscenter.instagram.com/info_and_permissions/.
- **Toast** — bottom right, 24px from the edges, slides up 8px + fades in over 200ms, stays 4s, pauses on hover, `role="status"`. Used for "CSV exported" (with file name) and after analysis ("Export analyzed" + counts line). Only element with a shadow besides menus.

## Data (src/lib)

Instagram JSON export layout (zip may have a top-level folder; match by path suffix, case-insensitive):

```
connections/followers_and_following/followers_1.json   (also followers_2.json … for big accounts)
connections/followers_and_following/following.json
```
Older exports omit `connections/`. HTML exports have the same names ending in `.html`.

- `followers_N.json`: an array of `{ title, string_list_data: [{ href, value, timestamp }] }`. Username = `value` (fallback: last path segment of `href`, fallback `title`). `timestamp` is **seconds**.
- `following.json`: `{ relationships_following: [ { title, string_list_data: [{ href, value?, timestamp }] } ] }`. Newer exports put the username in `title` and omit `value`; handle both. Usernames compared lowercase.

Derived: mutuals = in both; fans = follower not followed; notBack = followed not following-you. Merge timestamps onto one `Account`.

Per-tab meaning:

| Tab | Label | Headline (N people / serif line) | Row meta | Date used for sorting | Filters |
|---|---|---|---|---|---|
| notBack | Don't follow back | "N people" / "don't follow you back." | "You followed · 3 years ago" | youFollowedAt | All, Followed over a year ago (`overAYear`) |
| fans | Fans | "N people" / "you don't follow back." | "Followed you · 2 months ago" | followedYouAt | All, Followed you this year (`thisYear`) |
| mutuals | Mutuals | "N people" / "follow you back." | "Mutual · since 2019" (year it became mutual = later of the two dates) | that later date | All, You followed first (`youFirst`), They followed first (`theyFirst`) |

Singular: "1 person" / "doesn't follow you back." etc. Relative time: "2 weeks ago", "11 months ago", "1 year ago", "3 years ago" (`Intl.RelativeTimeFormat` or hand-rolled). Missing timestamp → omit the date part.

Stats row: Followers, Following, Mutuals, Fans.

Default tab: notBack. Default sort: oldest. Tab, filter, sort, search are reflected in the URL query (`?tab=fans&sort=az&q=ar&filter=thisYear`) so reload/back works; filter and page reset when the tab changes; page resets when filter/sort/search changes.

Export CSV: the current tab's visible list (after filter/sort/search, all pages) → `mutual-<tab>-YYYY-MM-DD.csv` with columns `username,profile_url,date` (ISO date), downloaded via Blob + object URL. Then toast.

Store: `AnalysisProvider` keeps the `Analysis` in React state and mirrors it to `sessionStorage` (key `mutual:analysis`) so a refresh of `/results` keeps working in the same tab; cleared when the tab closes. `/results` with no analysis → shows an EmptyState-style prompt with a primary button to `/upload`.

## Pages

- **Home** (`design/01-home.png`) — centred hero: "Who doesn't" / *follow you back?*, one sentence, primary "Upload your export →" (to /upload) and ghost "How to get your export →" (to /docs). Nothing below the fold.
- **Docs** (`design/02-docs.png`) — left sticky "Quick summary" card (3 steps, "Start analysis" button → /upload); right: H1 "Export your Instagram data", lead, a card "All parsing runs in your browser. Nothing is uploaded." with shield-check icon, divider, "Step by step" with outline button "Open Instagram’s export page ↗" (https://accountscenter.instagram.com/info_and_permissions/, new tab) + mono URL under it, 5 numbered steps (number in a muted circle), divider, "What’s inside the .zip" with folder-tree icon and a mono tree in a card, caption, primary "Go to Upload →".
- **Upload** (`design/03…07`) — H1 "Drop in your export.", lead "The .zip file Instagram emailed you. No need to unzip it first.", Dropzone (or ProgressCard / ErrorCard), "Don’t have it yet? Request your export on Instagram ↗", then primary "Analyze →" (disabled until a file is selected) and a lock icon + "Processed on this device. Nothing is uploaded." Analyze → read zip with progress → store result → navigate to `/results` and show the "Export analyzed" toast.
- **Results** (`design/08…13`) — headline for the active tab (count + serif italic line in brand), Stats row, then a toolbar row: Tabs (left) · SortTrigger · SearchField · ghost "Export CSV" with download icon (right), a hairline under the row; FilterChips; the list (ResultRows); LoadMore. Empty tab → EmptyState all-clear; search with no hits → EmptyState no-matches. First render shows the skeleton loading state (Stat/Loading + ResultRow/Loading ×8) for at least 300ms only if computing takes noticeable time — don't add a fake delay otherwise.
- **NotFound** — small centred message + button home.

## Code quality

- TypeScript strict, no `any`. Small focused files. Named exports for components.
- Accessible names on every control; semantic landmarks (`header`, `nav`, `main`).
- No literal hex colors in components — tokens only.
- `npm run build` must pass with zero TS errors before you report.
- Don't edit files owned by another agent (listed in your brief). If you need a change there, say so in your report.
