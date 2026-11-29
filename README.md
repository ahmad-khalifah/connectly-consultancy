# Connectly: market access and intelligence for Northern Nigeria

The corporate website and market intelligence tools for Connectly Technologies Ltd's market
access business. It is separate from the managed WiFi platform (getconnectly.net) and from
Connectly Intelligence; it shares no code or data with either.

| | |
| --- | --- |
| Pages | Home, About, Solutions, Industries (9 sector pages), Markets (region overview and 20 state profiles), Intelligence dashboard, Market Opportunity Explorer, Expansion Readiness Assessment, Insights, Case studies, Team, Contact, Data and methodology, Privacy |
| Tools | Opportunity Explorer (report sections A–K), Readiness Assessment (six-dimension rubric), MapLibre dashboard |
| Backend | Enquiry API with validation, spam protection and rate limiting; Postgres storage; Resend notification and confirmation emails; admin dashboard |
| Stack | Next.js 16 (App Router) + TypeScript, Tailwind CSS 4, MapLibre GL, PostgreSQL (PostGIS optional), Resend, Zod, Vitest |
| Cost | ₦0 by default: no paid map tiles, fonts or APIs. Database, email and hosting can all run on free tiers. AI is off unless configured. |

## Ground rules for data

Every figure carries its source, date, coverage, measurement type (census, survey,
projection, modelled, derived…) and verification status. Missing data is shown as "Data
unavailable", never filled in. National figures are labelled national and never shown as a
state's. See `/methodology` on the site and `src/data/`.

Currently loaded:

| Indicator | Level | Source | Status |
| --- | --- | --- | --- |
| Population, 2006 census | 19 states + FCT | NPC, via a secondary copy | Secondary copy; 3 states cross-checked |
| Land area, shared borders | 19 states + FCT | Computed from GRID3 boundaries (CC BY 4.0) | Computed, reproducible |
| Population density 2006 | 19 states + FCT | Derived from the two above | Computed |
| Local government areas | 19 states + FCT | Constitution, First Schedule | Pending second review |
| Age structure, 2022 projection | National only | NBS Demographic Statistics Bulletin 2022 | Verified against the PDF |

Everything else the brief lists (connectivity, financial inclusion, health and education
facilities, commercial, agricultural and transport indicators, urban/rural, state
projections) is catalogued with candidate sources in `src/data/indicators.ts` and shows as
unavailable until loaded. To add a dataset: add the source to `src/data/sources.ts`, then
its observations to `src/data/observations.ts`; the pages, dashboard and tools pick it up.

## Quick start

Requires Node.js 22 (20.9+ works).

```bash
npm install
cp .env.example .env.local      # everything is optional for local browsing
npm run dev                     # http://localhost:3000
```

The site, tools and dashboard work with no configuration. Enquiries need a database or
email (or both); the admin dashboard needs the admin variables.

### Database

Any PostgreSQL 14+ (the free tiers of Supabase or Neon are enough).

```bash
DATABASE_URL=postgres://... npm run db:migrate
# Optional PostGIS tables for loading larger geographic datasets later:
DATABASE_URL=postgres://... npm run db:migrate -- --with-postgis
```

### Email

See [docs/email-dns.md](docs/email-dns.md) for Resend and the DNS records to verify.

### Admin dashboard

```bash
npm run admin:hash -- 'a long password'     # prints ADMIN_PASSWORD_HASH
node -e "console.log(require('crypto').randomBytes(36).toString('base64url'))"   # SESSION_SECRET
```

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` and `SESSION_SECRET`, then sign in at `/admin`.
The dashboard lists, filters and searches enquiries, shows attached tool reports, and records
status changes and notes with a history. It also shows whether the database, email and AI are
configured.

### Optional AI

`AI_PROVIDER=none` is the default and the tools are fully rule-based. With `gemini` (free
tier key from a Google Cloud project without billing), `ollama` or `openai-compatible`, the
Opportunity Explorer adds a two-sentence restatement of the visitor's own product
description, labelled "AI-generated". Output containing any figure is discarded. AI is never
used to produce market statistics, and no provider is required.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Develop, build, serve |
| `npm run lint` / `typecheck` / `test` | ESLint, TypeScript, Vitest |
| `TEST_DATABASE_URL=... npm test` | Also runs the Postgres integration tests (use a disposable database) |
| `npm run db:migrate` | Apply database migrations |
| `npm run admin:hash -- 'pw'` | Hash an admin password |
| `npm run data:build` | Rebuild map shapes, areas and borders from `data/raw` (needs `pip install shapely pyproj`) |

## Security

- Secrets are read on the server only; nothing secret is prefixed `NEXT_PUBLIC_`.
- Enquiries: Zod validation on the server, same-origin check, signed time-stamped form token,
  honeypot field, rate limits per address (5/hour) and per email (3/hour), shared through
  Postgres when configured. Raw IP addresses are never stored, only a keyed hash.
- Confirmation emails do not repeat the visitor's message, so the form cannot be used to send
  arbitrary text to a third party.
- Admin: scrypt password hash, HMAC-signed HttpOnly SameSite=Strict session cookie (8 hours),
  sign-in rate limits per address and per account, admin routes gated in `src/proxy.ts` and
  verified again on the server.
- Security headers and a Content Security Policy are set in `next.config.ts`.
- Set `TRUSTED_PROXY_HOPS` correctly in production (usually `1`), otherwise all visitors share
  one rate-limit bucket.

## Deployment

The app is a standard Next.js server application. Free-tier options:

- **Cloudflare Workers** (free plan; Connectly already has an account) via the OpenNext
  Cloudflare adapter. This needs an adapter configuration step that has **not** been done yet;
  test on a preview before pointing a domain at it.
- **Vercel**: works without changes. Check Vercel's current terms: the Hobby plan is for
  non-commercial use.
- **Any Node host** (`npm run build && npm start`).

Before going live: set `NEXT_PUBLIC_SITE_URL` to the real domain (used in the sitemap,
canonical URLs, structured data and emails), configure the database, email and admin
variables, run the migrations, and add real team photographs to `public/team/` (set `photo`
in `src/content/company.ts`).

## Repository layout

```
src/app/(site)/      public pages            src/app/admin/        admin dashboard
src/app/api/         enquiries, tools, admin src/proxy.ts          admin route gate
src/content/         company, team, industries, case studies, insights (editable copy)
src/data/            geography, sources, indicators, observations, generated geo data
src/lib/             indicators, explorer and readiness engines, AI providers, email, server helpers
src/components/      layout, UI, maps, charts, forms, tools
db/                  migrations (core) and optional PostGIS schema
scripts/             geo build, migrations, password hashing, MapLibre worker copy
data/raw/            GRID3 boundary source file and metadata
docs/                architecture, email/DNS setup, brand assets
tests/               unit tests and Postgres integration tests
```

See [docs/architecture.md](docs/architecture.md) for how the pieces fit together.
