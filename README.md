# Sondar — sonar for your sent mail

Open-source, self-hosted email tracking for Gmail. This repo contains the complete
web presence: the marketing landing page and the app dashboard, built as one
design system.

**Concept:** an email goes out as a signal, an open comes back as an echo.
The brand is built on honesty about tracking accuracy — every open is labeled
**high confidence** (direct fetch) or **possibly opened** (proxy detected), and
self-opens/scanner fetches are shown as **filtered**, never counted.

## Stack

- Next.js 16 (App Router, Turbopack) + React 19
- Tailwind CSS 4 (design tokens in `app/globals.css`)
- Three.js — the hero scene (signal → recipient → echo ping, live clock)
- Supabase JS (optional, see below)
- Inter + JetBrains Mono via `next/font`

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Pages

| Route | What it is |
| --- | --- |
| `/` | Landing: 3D hero, live demo (real dashboard components), signal field guide, honesty manifesto, `docker compose up` terminal scene, comparison table, open-source section |
| `/dashboard` | Inbox-style tracked emails with signal paths, filters, search |
| `/dashboard/emails/[id]` | Full event timeline, per-recipient breakdown, confidence reasons |
| `/dashboard/activity` | Live streaming activity feed |
| `/dashboard/analytics` | Open/click rates, best-send-time heatmap (honest rates: possible opens excluded) |
| `/dashboard/webhooks` | Slack / Discord / n8n endpoints, test-fire, example payload |

## Design system

Tokens live in `app/globals.css`: paper `#FAFAF8`, ink `#16181D`, teal `#0D7377`
(primary), green `#16A34A` (opened), amber `#D97706` (possibly opened), slate-blue
`#3B5BDB` (clicked). The event-color language is identical on the landing page and
in the app. Mono type carries timestamps, addresses, and micro-labels.

Motion respects `prefers-reduced-motion` (the hero renders a static frame, the
terminal prints instantly, reveals are disabled).

## Data

The UI currently runs on a deterministic mock layer (`lib/data.ts`) so it works
with no backend. To wire up Supabase, add to `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

`lib/supabase.ts` exposes `getSupabase()` (returns `null` until keys exist);
swap the reads in `lib/data.ts` for queries when the schema is ready.

## License

Apache License 2.0 — see [LICENSE](LICENSE). Copyright © 2026 Zain Ali.
