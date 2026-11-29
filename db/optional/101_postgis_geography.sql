-- Optional: PostGIS storage for geography and indicator observations.
--
-- The website ships its boundaries and observations as versioned files (public/geo and
-- src/data), which is enough for 20 states and costs nothing to host. Apply this when you
-- load larger datasets (LGAs, wards, facilities, settlements) that need spatial queries.
-- Requires the PostGIS extension (available on Supabase, Neon and most managed Postgres).
--   npm run db:migrate -- --with-postgis

CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS geo_areas (
  id          text PRIMARY KEY,                 -- e.g. state slug "kano", or an LGA code
  level       text NOT NULL CHECK (level IN ('region', 'state', 'lga', 'ward', 'settlement')),
  name        text NOT NULL,
  parent_id   text REFERENCES geo_areas (id),
  source_id   text NOT NULL,                    -- id in src/data/sources.ts
  geom        geometry(MultiPolygon, 4326)
);
CREATE INDEX IF NOT EXISTS geo_areas_geom_idx ON geo_areas USING gist (geom);

CREATE TABLE IF NOT EXISTS indicator_observations (
  id             bigserial PRIMARY KEY,
  indicator_id   text NOT NULL,
  area_id        text REFERENCES geo_areas (id),   -- NULL for national values
  value          double precision NOT NULL,
  period         text NOT NULL,
  source_id      text NOT NULL,
  measurement    text NOT NULL CHECK (measurement IN ('census', 'survey', 'administrative', 'projection', 'estimate', 'modelled', 'derived')),
  verification   text NOT NULL CHECK (verification IN ('verified', 'computed', 'secondary', 'pending-review')),
  coverage       text NOT NULL,
  note           text,
  loaded_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (indicator_id, area_id, period, source_id)
);
