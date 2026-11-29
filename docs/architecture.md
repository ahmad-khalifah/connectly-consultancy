# Architecture

## Phase 1 findings (29 November 2026)

Two existing Connectly repositories were inspected before starting:

| Repository | What it is | Decision |
| --- | --- | --- |
| `ahmad-khalifah/Connectly` | getconnectly.net: managed WiFi captive portal, Korapay payments, Termii SMS, MikroTik integration, admin (Next.js 16, Supabase) | Not used. getconnectly.net is connectivity only and must not carry consultancy content. |
| `ahmad-khalifah/connectly-intelligence` | Community intelligence platform (Next.js 16 + FastAPI + PostGIS, GRID3 data, Gemini free tier) | Not modified. Its conventions were reused: provenance on every value, GRID3 boundaries via geoBoundaries, pluggable free AI providers. |

As instructed, this site is a **new repository** with no runtime dependency on either.

## Overview

```
Browser ──▶ Next.js (App Router, server components by default)
             │
             ├─ (site) pages ─────────▶ src/content (copy) + src/data (sourced figures)
             ├─ /market-opportunities ▶ lib/evidence (display gate) + data/sectors
             ├─ POST /api/assessment ─▶ lib/assessment/engine ──(optional)──▶ lib/ai/provider
             ├─ GET  /api/form-token ─▶ signed timestamp (anti-spam)
             ├─ POST /api/enquiries ──▶ validate → rate limit → Postgres → Resend
             └─ /admin (proxy.ts gate + server session check) ──▶ Postgres
```

## Redesign (29 November 2026)

The first version (20 state profiles, maps, a dashboard, an Explorer, a Readiness tool,
insights) read like a research centre. It was reduced to six top-level pages around one
flagship tool. Removed: `/markets/**`, `/methodology`, `/insights`, `/team`, `/case-studies`,
`/expansion-readiness`, `/market-opportunity-explorer`, their APIs, MapLibre and the 2006
census figures. Kept unchanged: the enquiry backend, admin, security, database and brand.

## Evidence model

`src/data/evidence/` is the single source of truth for statistics:

- `sources.ts`: publisher, URL, publication date, coverage and how the figures were read.
- `indicators.ts`: what each indicator measures, its denominator, unit and cautions.
  Lookalikes (SIM lines vs phone owners, phone vs smartphone, subscriptions vs users) are
  separate indicators.
- `observations.ts`: values with geography (national, zone, state), reference period,
  source, page locator and verification status.

`src/lib/evidence.ts` is the only way pages read figures. `checkPublishable()` rejects any
value missing an essential field or below `NEXT_PUBLIC_DATA_MIN_STATUS`. `zoneSeries()` and
`stateSeries()` report missing places and mark a series comparable only when every expected
place has a value from one source; only comparable series are sorted. Nothing falls back from
state to region or national. `src/data/sectors.ts` lists, per sector, which national, zone and
state indicators to show and which wanted indicators are not yet available.
`tests/evidence.test.ts` enforces these rules.

`scripts/build_geo.py` now produces only state areas and shared borders
(`generated/state-derived.json`), used for proximity in the assessment.

## Market Opportunity Assessment

A deterministic rule engine (`lib/assessment/engine.ts`) whose output items are typed:
`fact` (always with full source details), `assumption`, `recommendation`, `gap` or `ai`. It
returns the eleven sections of the brief. Population figures are national projections for
the chosen ages and are stated not to be the market. Candidate states are ranked only on a
sector indicator every candidate has, plus proximity to current operations (shared borders)
and stated preference, with published weights (40/35/25); without comparable evidence it
does not rank. `tests/assessment.test.ts` checks that no figure appears outside a sourced
fact and that population is never presented as customers.

- **AI** (`lib/ai/provider.ts`): optional and provider-agnostic (Gemini free tier, Ollama, any
  OpenAI-compatible server). It only restates the visitor's own description; output with any
  digit or quantity word is discarded. New providers implement one `generate()` method.

## Enquiries

`POST /api/enquiries` checks same origin, rate-limits per hashed address and per email, validates
with Zod, rejects honeypot fills silently, requires a signed form token at least 3 seconds old,
stores the enquiry and an event row in a transaction, then sends the team notification and
the visitor confirmation through Resend in parallel. If storage fails the email still goes; if
both fail the visitor is told to retry. Delivery times are recorded on the enquiry.

## Admin

A single administrator configured by environment variables (scrypt hash, signed session
cookie). `src/proxy.ts` redirects to the login page when there is no cookie; every protected
page and API call verifies the signature and expiry on the server. Moving to multiple users
means adding a `users` table and replacing `currentAdmin()`.
