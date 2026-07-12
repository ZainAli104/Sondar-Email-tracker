# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## ⚠️ Next.js version drift

This project pins **Next.js 16.2.10** (bundled with React 19 and Tailwind CSS 4) — APIs, conventions, and file structure may differ from training data for "Next.js" in general. Before writing App Router code, check `node_modules/next/dist/docs/01-app/` for the current behavior rather than assuming an older convention. Heed any deprecation notices found there.

## Commands

```bash
npm run dev      # dev server, Turbopack, http://localhost:3000
npm run build    # production build (Turbopack) — also runs the TypeScript check
npm run start    # serve the production build
npm run lint     # eslint (flat config, eslint.config.mjs)
```

There is no test suite configured in this repo.

### Local server gotcha

If you rebuild while a previous `npm run start` is still bound to the port, the old process keeps serving the prior build's HTML while `.next` has moved on, which serves 404/500s for chunk files that no longer exist. Kill the actual listener before rebuilding, not just the `next start` npm script:

```bash
kill $(lsof -tnP -iTCP:<port> -sTCP:LISTEN)
```

## Architecture

This is the marketing site + web app dashboard for **Sondar**, a self-hosted Gmail open/click tracking product. Both surfaces are one design system, reproduced 1:1 from the design source at `requirements/Sondar.dc.html` (that file is the visual spec of record — match it when changing UI). See `requirements.md` for the full product brief (brand voice, palette, feature list).

The type system is **Hanken Grotesk** (UI/headings) + **JetBrains Mono** (timestamps, email addresses, terminal, data), loaded via `next/font/google` in `app/layout.tsx` as the `--font-hanken` / `--font-jetbrains` CSS variables.

### Data layer (currently mock-only)

- `lib/data.ts` is the single source of truth for all tracked-email/event/analytics data on both the landing page and dashboard. It exports typed mock fixtures (`emails`, `feedSeeds`, `webhooks`, `analyticsStats`, `analyticsBars`, `analyticsSpark`) plus the shared vocabulary types (`EmailStatus`, `Confidence`, `EventType`), their display metadata (`STATUS_META`/`statusMeta()`, `CONFIDENCE_META`/`confidenceMeta()`, `EVENT_COLOR`/`EVENT_ICON`), and helpers (`pipelineSegments()`, `initials()`, `getEmail()`). Colors here are literal hex strings matching the design source, not CSS-var references.
- `lib/supabase.ts` exposes `getSupabase()`, which returns `null` until `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set in `.env.local`. No code currently calls it — wiring a real backend means replacing the fixture reads in `lib/data.ts` with Supabase queries, keeping the same exported shapes so page components don't need to change.
- `lib/hooks.ts` has `useLiveTick()` (increments a counter on an interval that the activity feed rotates its seed list by; holds at 0 under `prefers-reduced-motion` for a static snapshot) and `useReveal()` (IntersectionObserver-driven scroll-reveal, adds `.is-seen` to `.reveal` children).

### Shared design vocabulary

`components/ui.tsx` defines the cross-page primitives that encode the product's core brand differentiator — honest confidence levels — and must stay visually identical between the landing page and the dashboard:

- `ConfidenceBadge` — the "high confidence" vs "possibly opened" badge with a hover/focus tooltip explaining *why* (proxy detected, self-open filtered, etc.). This is the single most brand-critical component; changes here should be deliberate.
- `StatusPill`, `Pipeline`, `EventGlyph` — status/pipeline/event iconography driven by the metadata maps and `pipelineSegments()` in `lib/data.ts`.
- `Logo` / `Wordmark` — the concentric sonar-ring mark used in both the landing nav and footer.

`components/Nav.tsx` is the shared sticky top nav (client component); it reads `usePathname()` to swap between the landing links + "Open dashboard →" CTA and the in-app "← Landing page" CTA.

Design tokens (palette, motion keyframes like `sdrIn`/`sdrBlink`, `.reveal` utility) live in `app/globals.css` as CSS custom properties consumed via Tailwind v4's `@theme inline`. Any new color must be added there, not as an ad-hoc Tailwind arbitrary value, to keep the landing page and dashboard visually consistent.

### Landing page (`app/page.tsx` + `components/landing/`)

Composed as a sequence of full-bleed sections, each its own component (`Hero`, `Product`, `Features`, `SelfHost`, `Honesty`, `OpenSource`, `Comparison`, `Footer`), wrapped in a single `Reveal` for scroll-triggered animation. Notable pieces:

- `HeroScene.tsx` — the hero's "live signal" scene, a 2D `<canvas>` animation (imperative `useEffect` + `requestAnimationFrame`, no WebGL) ported from the design source: packets travel from a sender node to recipient nodes and echo back as open/click pings, reporting the latest event into the header chrome. Pauses spawning under `prefers-reduced-motion`.
- `SelfHost.tsx` — the dark "one command" section with a static `docker compose up -d` terminal (blinking caret via the `sdrBlink` keyframe).
- `Product.tsx` — renders a static replica of the dashboard list + event timeline inside fake browser chrome, using the same status/pipeline vocabulary as the real dashboard.
- `CopyCommand.tsx` — the click-to-copy docker chip, with `hero` (dark-on-light) and `cta` (bordered dark panel) variants.

### Dashboard (`app/dashboard/`)

Standard Next.js App Router nested layout: `app/dashboard/layout.tsx` renders the shared `components/Nav.tsx` on top and `components/dashboard/Sidebar.tsx` (client component, active-link state via `usePathname`) beside each route's page, inside the same 1240px shell as the landing page. Routes: `page.tsx` (tracked-emails inbox), `emails/[id]/page.tsx` (per-email timeline + per-recipient breakdown, uses `generateStaticParams` over the mock `emails` array; `params` is a `Promise` per Next 16), `activity/page.tsx` (live feed, client, rotates via `useLiveTick()`), `analytics/page.tsx` (hand-rolled bar chart + SVG sparkline, no charting library), `webhooks/page.tsx` (client — endpoint list with working toggle + test-fire feedback + example payload).
