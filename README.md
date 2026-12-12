# mutual.

See who doesn't follow you back on Instagram. Upload your Instagram data export (.zip, JSON format); it is read in your browser with JSZip and never uploaded.

## Run

```
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
npm run test:parse # zip reader tests against fixtures/
npm run fixtures   # regenerate the test zips
```

Dev extras: `/kitchen` shows every component in every state; `/upload?sample=1` adds a "Use sample data" button.

## Layout

- `SPEC.md` — the build spec (from the Figma design system); `design/` — reference screenshots.
- `src/index.css` — design tokens (shadcn names, Tailwind v4), light and dark.
- `src/components/ui/` — components; `src/components/layout/` — nav and page shell.
- `src/lib/instagram/` — zip parsing and analysis; `src/lib/results/` — filter, sort, search, CSV, URL state.
- `src/pages/` — Home, Docs, Upload, Results.

Stack: Vite, React 19, TypeScript, Tailwind CSS v4, react-router, motion, GSAP, JSZip, lucide-react.
