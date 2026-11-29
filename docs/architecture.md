# Architecture

## Phase 1 findings (29 November 2026)

Two existing Connectly repositories were inspected before starting:

| Repository | What it is | Decision |
| --- | --- | --- |
| `ahmad-khalifah/Connectly` | getconnectly.net: managed WiFi captive portal, Korapay payments, Termii SMS, MikroTik integration, admin (Next.js 16, Supabase) | Not used. getconnectly.net is connectivity only and must not carry consultancy content. |
| `ahmad-khalifah/connectly-intelligence` | Community intelligence platform (Next.js 16 + FastAPI + PostGIS, GRID3 data, Gemini free tier) | Not modified. Its conventions were reused: provenance on every value, GRID3 boundaries via geoBoundaries, MapLibre without paid tiles, the MapLibre worker copy script, pluggable free AI providers. |

As instructed, this site is a **new repository** with no runtime dependency on either.

## Overview

```
Browser ──▶ Next.js (App Router, server components by default)
             │
             ├─ (site) pages ─────────▶ src/content (copy) + src/data (sourced figures)
             ├─ /markets/dashboard ───▶ MapLibre + /public/geo/northern-states.geojson
             ├─ POST /api/explorer ───▶ lib/explorer/engine ──(optional)──▶ lib/ai/provider
             ├─ POST /api/readiness ──▶ lib/readiness/engine
             ├─ GET  /api/form-token ─▶ signed timestamp (anti-spam)
             ├─ POST /api/enquiries ──▶ validate → rate limit → Postgres → Resend
             └─ /admin (proxy.ts gate + server session check) ──▶ Postgres
```

## Data model for indicators

`src/data/` is the single source of truth for statistics:

- `sources.ts`: each dataset with publisher, URL, publication date, licence and an access note
  that says honestly how the figures reached us (for example "secondary copy").
- `indicators.ts`: the catalogue of indicators the brief asks for, including those with no
  data yet (each with candidate sources).
- `observations.ts`: values. Each has indicator, geography (state or national), value,
  period, source, measurement type, verification status, coverage and notes.
- `generated/`: outputs of `scripts/build_geo.py` from the GRID3 boundary file (land area,
  shared borders, bounding boxes, SVG paths). Never edited by hand.

`src/lib/indicators.ts` is the only way pages read figures. `stateIndicator()` never falls back
to a national or regional value, and `regionSum()` returns nothing unless every state has data.
`tests/data-integrity.test.ts` enforces these rules.

The files are small and versioned, so they ship with the site at no cost. When datasets grow
(LGAs, wards, facilities), `db/optional/101_postgis_geography.sql` provides PostGIS tables
with the same fields; the loader would then read from Postgres instead of files.

## Tools

Both tools are deterministic rule engines whose output items are typed: `fact` (always with a
source), `assumption`, `recommendation`, `gap` or `ai`. The UI labels each type, and tests
check that no figure appears outside a sourced fact.

- **Opportunity Explorer** (`lib/explorer/engine.ts`): reads keywords in the product
  description, picks candidate states from the visitor's preferences, ranks them with a
  published heuristic (50% relative 2006 census size, 30% proximity to current operations
  using GRID3 shared borders, 20% stated preference) and assembles sections A–K.
- **Readiness Assessment** (`lib/readiness/engine.ts`): maps answers to four levels on six
  dimensions with a published rubric and stage rules. It presents levels in words, not a score,
  and says it is not validated.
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
