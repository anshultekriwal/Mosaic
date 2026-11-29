# ECHO. Every Choice Has an Impact.

**Small choices. A bigger ECHO.**

ECHO is a personal consumption and waste tracker for **food, plastic and clothing**, built for India. It turns everyday habits into a transparent score, shows progress over time, and suggests realistic, mostly free changes. Academic prototype for *Art and Ecology in the Wake of Climate Change*.

## Quick start

```bash
cd echo
npm install
npm run dev            # http://localhost:3000
```

No environment variables are needed. Guest mode and demo mode store everything in the browser's `localStorage`.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript rules) |
| `npm test` | Vitest unit tests: scoring engine, history, goals, points, recommendations, demo |
| `npm run e2e` | Playwright end-to-end tests, desktop and mobile (run `npm run build` first) |
| `npm run check` | Typecheck, lint, unit tests and build |

### Explore the demo

Open `/start?demo=1`, or choose **Explore the demo** on `/start`. A fictional person ("Ria") with ten weeks of history, scored by the same engine, with goals, badges and points. Every demo screen carries a "Demo mode" banner, and demo data is kept in a separate slot, so it never touches a guest's own data.

## Live site (GitHub Pages)

ECHO is published at **https://anshultekriwal.github.io/Mosaic/echo/**, alongside PLAY ON at the site root. To publish changes, commit them and run:

```bash
cd echo && npm run deploy:pages
```

This builds the single-file version and commits it to the `echo/` folder of the `gh-pages` branch, leaving everything else on that branch untouched. GitHub Pages updates within a minute or two.

## Single-file build (claude.ai artifact)

`npm run build:artifact` packages the same components into one self-contained `dist-artifact/index.html` (Vite, inlined fonts and styles), with `next/link` and `next/navigation` swapped for a hash router in `artifact/shims/`. Pages are addressed as `#impact`, `#log-checkin`, `#demo` and so on. This is the version published as a shareable link. Data still lives in each viewer's own browser storage, and file downloads are blocked inside the artifact viewer, so Profile also offers **Copy my data**.

## Stack

Next.js 16 (App Router, all routes static), React 19, TypeScript, Tailwind CSS 4, Recharts, Lucide, Zod, Vitest, Playwright, and optionally Supabase (auth and sync). UI primitives are hand-written in `src/components/ui.tsx` (shadcn-style) rather than generated, because the shadcn registry isn't reachable from the build environment. Type: Georgia for body text and Oswald (self-hosted via Fontsource) for headings. Buttons and selected controls use the light-green theme.

## Project map

```
src/lib/scoring/       Score engine (pure, versioned) + tests
src/lib/history.ts     Questionnaire → inputs, weekly series, rolling 90-day clothing, check-in prefill
src/lib/goals.ts       Goal metrics and verification against check-ins
src/lib/rewards.ts     Ripple Points ledger and badges (derived, never stored as a total)
src/lib/recommendations.ts  Rule-based suggestions with engine-simulated score gains
src/lib/demo.ts        Deterministic fictional demo history
src/lib/state/         Types, Zod schema, localStorage store (guest + demo slots)
src/lib/content/       India statistics, survey findings, explainers, how-to guides
src/app/page.tsx       Landing page
src/app/(app)/         start, assess, results, impact, log, insights, actions, goals,
                       rewards, community, explore, about, methodology, profile, account
supabase/migrations/   Phase 2 schema with row level security
public/brand/          Logo SVGs (mark, dark mark, wordmark light/dark); favicon at src/app/icon.svg
```

## Scoring, in brief

`ECHO Score = 0.35 × Food + 0.35 × Plastic + 0.30 × Clothing`, each 0 to 100, higher = more sustainable reported habits. The full method, generated from the engine's own constants, is at `/methodology`.

- **Missing answers are never zero.** Their weight is redistributed within the category; a category needs at least 50% coverage to be scored; incomplete results are flagged.
- **Diet isn't scored**, and buying nothing is never penalised for not buying second-hand.
- **Local infrastructure isn't scored.** Segregating when your area mixes waste counts fully as your effort.
- Each record stores `algorithmVersion` (`echo-score-0.1.0`). Past results are never rescored, and deltas only compare records from the same version.
- One score per ISO week. Quick logs only prefill the check-in, so nothing is counted twice.

These are provisional prototype weights, not validated environmental coefficients, and the survey (72 responses, mostly urban students) informed the questions and priorities only.

## Ripple Points and badges

Points come from a ledger derived from the person's data each time (first assessment +25, weekly check-in +10, first goal +15, completed goal +20, explainer +5, every 4-week streak +15). Because each entry has a unique key and nothing is stored as a running total, repeated taps, re-submitted weeks or re-opened explainers can't add points. Goals are verified only from check-ins on or after the week they were set.

## Accounts and community (Phase 2)

1. Create a Supabase project and run `supabase/migrations/0001_echo.sql`.
2. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. `/account` then offers email magic-link sign-in and save/load of the device's history.

The schema has relational tables for profiles, assessments, score records (unique check-in per user and week), events, goals, points and badges, all with owner-only RLS. `community_stats(city)` returns medians only for cohorts of at least 30 consenting people with a check-in in the last 28 days, and nothing otherwise. **Not yet done:** the client sync stores one validated snapshot per user (`echo_snapshots`) instead of writing the relational tables, and the auth/sync path hasn't been tested against a live Supabase project. Without these variables the app says plainly that accounts are off, and the Community page shows an honest empty state, plus a clearly labelled fictional example.

## Data sources: please verify

The national figures are taken from the project brief and link to:

- UNEP Food Waste Index Report 2024: about 55 kg household food waste per person per year in India (and the 79 kg global household average used for comparison). <https://wedocs.unep.org/handle/20.500.11822/45230>
- CPCB plastic waste, 2022–23: about 4.14 million tonnes per year. <https://www.pib.gov.in/PressReleasePage.aspx?PRID=2083801>
- Ministry of Textiles mapping study: about 7.07 million tonnes of textile waste per year, pre- and post-consumer. The full report title still needs adding to `src/lib/content/india.ts`.
- About 1.85 lakh tonnes of solid waste a day in India (home page, About Us, ripple): supplied in the content brief; add its source. <https://www.pib.gov.in/PressReleasePage.aspx?PRID=2237779>

These hosts weren't reachable from the build environment, so the figures and links could not be checked against the pages. Confirm them before presenting; they all live in `src/lib/content/india.ts`. Per-day and per-person figures are arithmetic on these totals and are labelled as such.

## Site structure

Header tabs: About Us, My ECHO Score, Community, Explore India, Methodology. The menu button holds only Profile and Settings. My ECHO Score is one area with side tabs (Overview, Log, Insights, Take Action, My Goals, Rewards), built as the `src/app/(app)/(score)/` route group sharing `ScoreShell`.

## Photographs

Real photos are registered in `src/lib/content/photos.ts` (keys `hero-food`, `hero-plastic`, `hero-textiles`, `explore-food-1/2`, `explore-plastic-1/2`, `explore-textiles-1/2`). Put the files in `src/assets/photos/`, import them in that file and fill in `src`, `alt` and `credit`. Both builds pick them up; any empty key falls back to ECHO's illustration. `scripts/brand-assets.mjs` regenerates the logo SVGs.

## Accessibility

Keyboard navigation with visible focus, skip link, ARIA on carousel, switches, radio groups and progress bars, a table view behind every chart (and always available to screen readers), reduced-motion support (the carousel starts paused and animations are disabled), and a chart palette validated for contrast and colour-vision separation.
