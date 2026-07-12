# Design Prompt — Open-Source Email Tracking Platform (Landing Page + App Dashboard)

## THE PRODUCT

You are designing the complete web presence for a new **open-source, self-hosted email tracking platform for Gmail** — think "the privacy-respecting, self-hosted alternative to Mailsuite/Mailtrack," the same way Plausible is to Google Analytics and n8n is to Zapier.

**Suggested name (pick one and commit to it fully in the branding):**
- **Trackpost** — direct, memorable, dev-friendly
- **Openpixel** — nods to the tracking pixel + open source
- **Sondar** — sonar for your sent mail; short, brandable
If you can invent a better name that fits the concept, you may — but it must feel like a real product, not a placeholder.

**Core value proposition:** Know when your emails are opened and your links are clicked — without handing your email metadata to a third-party SaaS. Your data lives on YOUR server. One-command Docker deploy. Webhook-first notifications.

**Core features to represent in the design:**
1. Real-time email open tracking (pixel-based) with honest confidence levels — "Opened (high confidence)" vs "Possibly opened (proxy detected)". This transparency about tracking accuracy is a brand differentiator; competitors pretend to be 100% accurate, we don't.
2. Link click tracking (the reliable signal)
3. Real-time notifications via webhooks — Slack, Discord, n8n, generic webhook
4. Per-recipient tracking in group emails
5. Full tracking history / timeline per email
6. Self-open and false-open filtering (Apple MPP / Gmail proxy aware)
7. Self-hosted: Docker Compose, your server, your data
8. Gmail integration via Chrome extension + bring-your-own Google OAuth credentials

**Target audience:** developers, privacy-conscious professionals, agencies, and companies (legal, finance, EU/GDPR-sensitive) that cannot send email metadata to third-party SaaS. Technical buyers who chose self-hosted n8n, Plausible, Supabase.

**Brand personality:** trustworthy, transparent, precise, calm confidence. NOT growth-hacky, NOT surveillance-creepy. The tone flips email tracking from "spying" to "signal, honestly measured, on your own infrastructure." Open source is a badge of trust — GitHub stars, AGPL license, "audit the code yourself" belong in the story.

## SCOPE — DESIGN BOTH

### 1. Landing page (the showpiece)
Full marketing site experience: hero, product story, feature narrative, live-feeling product demo, self-hosting/deploy section (show the actual `docker compose up` moment — terminal aesthetics welcome), privacy/transparency manifesto section, open-source/community section (GitHub, contributors, license), comparison vs closed SaaS trackers, footer.

### 2. App dashboard (the product itself)
The logged-in experience, designed with the same care:
- **Inbox-style tracked-emails list**: subject, recipient(s), status (Sent → Delivered → Opened → Clicked), timestamps, confidence badges
- **Email detail view**: a timeline of events (sent, opened at 14:32 from Gmail proxy, link clicked at 14:35), per-recipient breakdown for group emails
- **Live activity feed**: real-time opens/clicks streaming in
- **Analytics overview**: open rates, click rates, best send times — clean charts, no vanity-metric clutter
- **Webhooks/integrations settings page**: connect Slack/Discord/n8n, test-fire a webhook
- **Confidence/transparency UI**: the honest-accuracy system must be a visible, designed element (badges, tooltips explaining WHY confidence is high/low)

The dashboard must feel like it belongs to the same brand as the landing page — one design system across both.

## COLOR SCHEME & ART DIRECTION

**Direction: clean light, trust-focused.** Precision-instrument feel — closer to Linear's discipline and Stripe's polish than to a generic SaaS template, but on a light canvas.

Palette:
- **Base:** warm paper-white `#FAFAF8` and soft off-white surfaces `#FFFFFF` with hairline borders `#E7E5E0` — light, airy, lots of breathing room
- **Ink:** near-black text `#16181D` with muted slate secondary text `#5C6470`
- **Primary accent — deep teal `#0D7377`:** trust + precision, distinct from the blue every email SaaS uses. Used for primary actions, links, active states
- **Signal green `#16A34A`:** "opened" / success events
- **Amber `#D97706`:** "possibly opened" / low-confidence states
- **Soft slate-blue `#3B5BDB`:** "clicked" events (used sparingly)
- Event colors form a consistent tracking-status language across landing demos AND dashboard
- Typography: a precise grotesque for UI/headings (e.g., a Söhne/Inter-class face used with real typographic care — tight display sizes, generous body leading) paired with a monospace (e.g., JetBrains Mono class) for timestamps, terminal snippets, email addresses, and data — the mono is part of the brand voice
- Motion should feel like instrumentation: signals traveling, pings arriving, timelines drawing themselves — never bouncy or playful

## BUILD BRIEF

Build the most impressive, interactive, scroll-stopping website you can imagine.

END GOAL
It should look and feel like a human senior developer was paid $100,000 to craft it: unique, dynamic, deeply engaging, and aesthetically stunning. Something people screen-record and share. It must NOT look AI-generated or vibe-coded. No generic hero + three feature cards + footer template.

SUBJECT
The subject is fixed: the open-source email tracking platform described above. Treat it as your chance to show off — the concept must feel deliberate and original, with a real point of view: *email tracking, made honest and self-hosted*.

HARD REQUIREMENTS
- Runs in a modern browser.
- Genuinely interactive and 3D: real motion, depth, and reaction to the user. WebGL/Three.js, scroll-driven scenes, physics, shaders, cursor interplay, whatever sells it. Not just CSS fade-ins on scroll.
- One signature "wow" moment in the first 5 seconds that makes someone stop scrolling. (Idea to beat: an email visualized as a signal leaving the sender, traveling across a 3D space to a recipient, and a live "Opened — 14:32:07" ping radiating back in real time as the visitor watches — the entire product story in one scene. If you have a stronger idea, use it.)
- Cohesive art direction: typography, color, spacing, and motion that read as one designed system — across BOTH the landing page and the dashboard screens.

BAR
Assume a world-class design studio is your competition. If it looks like a template or a typical AI landing page, you failed. Push past your first idea to something memorable. When you think you're done, open it, watch it like a first-time visitor, and raise the ceiling before handing it to me.

## SPECIFIC QUALITY CHECKS
- The hero must communicate "self-hosted email tracking" within 5 seconds without reading a paragraph
- Show real product UI (the dashboard you design) inside the landing page — not abstract illustrations
- The `docker compose up` / self-host moment deserves its own designed scene
- Confidence badges (high/possible) must appear in the demo UI — they are the brand's honesty made visible
- Accessible: light theme must maintain WCAG AA contrast; motion respects `prefers-reduced-motion`
- Responsive: the wow must survive on mobile, even if simplified

Use agent-browser and frontend skill that you have.

Note:
Please build this complete project in Next.js + react, tailwind css supabase latest versions.

I will add supabase keys later if we need database.