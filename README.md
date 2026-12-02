# Connectly: market access and intelligence for Northern Nigeria

The corporate website and market intelligence tools for Connectly Technologies Ltd's market
access business. It is separate from the managed WiFi platform (getconnectly.net) and from
Connectly Intelligence; it shares no code or data with either.

| | |
| --- | --- |
| Pages | Home, Platform (Connectly Intelligence, with early access sign-up), Solutions, Industries (9 sector pages with sector data), Market Opportunities (regional comparison by sector), Market Opportunity Assessment, About Us (experience and team), Contact, Privacy |
| Tools | Market Opportunity Assessment (eleven report sections), regional comparison by sector and region |
| Backend | Assessment API; enquiry API with validation, spam protection and rate limiting; Postgres storage; Resend notification and confirmation emails; admin dashboard |
| Stack | Next.js 16 (App Router) + TypeScript, Tailwind CSS 4, PostgreSQL (PostGIS optional), Resend, Zod, Vitest |
| Cost | ₦0 by default: no paid tiles, fonts or APIs. Database, email and hosting can all run on free tiers. AI is off unless configured. |

## Data display policy

A figure is shown only if it has a source, reference period, publication date, geographic
coverage, a definition and a population denominator (`checkPublishable` in
`src/lib/evidence.ts`). Missing figures are left out and named in a "Not shown yet" list,
never shown as zero, N/A or an estimate. National figures are always labelled "Nigeria" and
never shown as regional or state figures. Places are sorted only when every place being
compared has a figure from the same source. SIM subscriptions, phone owners, smartphone
owners, internet subscriptions and internet users are separate indicators. The assessment
never turns population into a number of customers. Full audit: [docs/data-audit.md](docs/data-audit.md).

Loaded datasets (`src/data/evidence/`):

| Source | Level | Used for |
| --- | --- | --- |
| NDHS 2024 Key Indicators Report (SR294) | National; state table | Phones, smartphones, internet, literacy (women 15–49); finance and health by state |
| EFInA Access to Financial Services 2023 | National; North West and North East | Financial inclusion and exclusion (adults 18+) |
| World Bank Global Findex 2025 | National | Account and mobile money account ownership |
| NCC industry statistics, September 2026 (via secondary report) | National | Active mobile lines, internet subscriptions, broadband penetration |
| ITU (via FRED) | National | Share of the population using the internet |
| NBS Demographic Statistics Bulletin 2022 | National | Projected population by age |

Each value has a verification status: cross-checked, transcribed ("Awaiting manual check"),
or secondary. `NEXT_PUBLIC_DATA_MIN_STATUS` (`any` | `cross-checked` | `verified`) hides
anything below the chosen status. To add data: add the source to `sources.ts`, the indicator
definition to `indicators.ts` and the values to `observations.ts`; pages pick it up and
`tests/evidence.test.ts` checks it.

## Quick start

Requires Node.js 22 (20.9+ works).

```bash
npm install
cp .env.example .env.local      # everything is optional for local browsing
npm run dev                     # http://localhost:3000
```

The site and assessment work with no configuration. Enquiries need a database or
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
Market Opportunity Assessment adds a short restatement of the visitor's own product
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
| `npm run data:build` | Rebuild state areas and shared borders from `data/raw` (needs `pip install shapely pyproj`) |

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
src/content/         company, team, industries, case studies (editable copy)
src/data/            geography, sector configurations, evidence/ (sources, indicators, observations)
src/lib/             evidence gate, assessment engine, AI providers, email, server helpers
src/components/      layout, UI, evidence displays, forms, assessment
db/                  migrations (core) and optional PostGIS schema
scripts/             borders build, migrations, password hashing
data/raw/            GRID3 boundary source file and metadata
docs/                architecture, email/DNS setup, brand assets
tests/               unit tests and Postgres integration tests
```

See [docs/architecture.md](docs/architecture.md) for how the pieces fit together.
