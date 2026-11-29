"use client";

// MapLibre map of the northern states. Draws only our own layers on a plain background, so it
// needs no tile service, key or subscription. Set NEXT_PUBLIC_BASEMAP_STYLE_URL to a MapLibre
// style URL to add a basemap. If WebGL or the boundary file is unavailable, onError fires and
// the dashboard falls back to the static SVG map.

import "maplibre-gl/dist/maplibre-gl.css";

import type { FeatureCollection } from "geojson";
import type { ExpressionSpecification, Map as MlMap, Popup, StyleSpecification } from "maplibre-gl";
import { useEffect, useRef } from "react";

import { BOUNDARY_ATTRIBUTION } from "@/data/sources";

const BASEMAP_URL = process.env.NEXT_PUBLIC_BASEMAP_STYLE_URL;
const NO_DATA = "#e4e1e6";
const PLAIN_STYLE: StyleSpecification = { version: 8, sources: {}, layers: [{ id: "bg", type: "background", paint: { "background-color": "#f4f3f6" } }] };

export interface Choropleth {
  values: Record<string, number>;
  stops: number[];
  colors: string[];
  format: (v: number) => string;
  label: string;
}

interface Props {
  bounds: [number, number, number, number] | null;
  selected: string | null;
  visible: string[];
  choropleth: Choropleth | null;
  onSelect: (slug: string) => void;
  onError: () => void;
}

function fill(stops: number[], colors: string[]): ExpressionSpecification {
  const step: unknown[] = ["step", ["feature-state", "value"], colors[0]];
  stops.forEach((s, i) => step.push(s, colors[i + 1]));
  return ["case", ["==", ["feature-state", "value"], null], NO_DATA, step] as unknown as ExpressionSpecification;
}

export default function DashboardMap(props: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<MlMap | null>(null);
  const loaded = useRef(false);
  const latest = useRef(props);
  const slugs = useRef<string[]>([]);
  const lastBounds = useRef<string | null>(null);
  const lastFill = useRef<Choropleth | null | undefined>(undefined);

  function apply() {
    const m = map.current;
    if (!m || !loaded.current) return;
    const { choropleth, selected, visible, bounds } = latest.current;
    for (const slug of slugs.current) {
      m.setFeatureState(
        { source: "states", id: slug },
        { value: choropleth ? (choropleth.values[slug] ?? null) : null, selected: slug === selected, dim: !visible.includes(slug) },
      );
    }
    if (lastFill.current !== choropleth) {
      lastFill.current = choropleth;
      m.setPaintProperty("states-fill", "fill-color", choropleth ? fill(choropleth.stops, choropleth.colors) : "#d7dbea");
    }
    const key = bounds?.join(",") ?? null;
    if (bounds && key !== lastBounds.current) {
      lastBounds.current = key;
      m.fitBounds([[bounds[0], bounds[1]], [bounds[2], bounds[3]]], { padding: 28, duration: 650 });
    }
  }

  useEffect(() => {
    let cancelled = false;
    let popup: Popup | null = null;
    let ro: ResizeObserver | null = null;
    (async () => {
      try {
        const ml = await import("maplibre-gl");
        if (cancelled || !el.current) return;
        ml.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        const geo = (await (await fetch("/geo/northern-states.geojson")).json()) as FeatureCollection;
        if (cancelled) return;
        slugs.current = geo.features.map((f) => String(f.id));
        const m = new ml.Map({
          container: el.current,
          style: BASEMAP_URL ?? PLAIN_STYLE,
          bounds: [2.6, 6.4, 14.7, 13.9],
          fitBoundsOptions: { padding: 20 },
          attributionControl: { compact: true, customAttribution: BOUNDARY_ATTRIBUTION },
          dragRotate: false,
          cooperativeGestures: true,
        });
        map.current = m;
        m.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
        popup = new ml.Popup({ closeButton: false, closeOnClick: false, offset: 10 });
        m.on("error", (e) => console.warn("map", e.error?.message));
        m.on("load", () => {
          m.addSource("states", { type: "geojson", data: geo, promoteId: "slug" });
          m.addLayer({ id: "states-fill", type: "fill", source: "states", paint: { "fill-color": "#d7dbea", "fill-opacity": ["case", ["boolean", ["feature-state", "dim"], false], 0.25, BASEMAP_URL ? 0.8 : 1] } });
          m.addLayer({ id: "states-line", type: "line", source: "states", paint: { "line-color": "#ffffff", "line-width": 1.2 } });
          m.addLayer({
            id: "states-selected",
            type: "line",
            source: "states",
            paint: { "line-color": "#6b1420", "line-width": ["case", ["boolean", ["feature-state", "selected"], false], 3, ["boolean", ["feature-state", "hover"], false], 2, 0] },
          });
          let hovered: string | null = null;
          m.on("mousemove", "states-fill", (e) => {
            const f = e.features?.[0];
            if (!f) return;
            const slug = String(f.properties?.slug ?? f.id);
            if (hovered && hovered !== slug) m.setFeatureState({ source: "states", id: hovered }, { hover: false });
            hovered = slug;
            m.setFeatureState({ source: "states", id: slug }, { hover: true });
            m.getCanvas().style.cursor = "pointer";
            const c = latest.current.choropleth;
            const v = c?.values[slug];
            popup?.setLngLat(e.lngLat).setText(`${f.properties?.name}${c ? `: ${v === undefined ? "Data unavailable" : c.format(v)}` : ""}`).addTo(m);
          });
          m.on("mouseleave", "states-fill", () => {
            if (hovered) m.setFeatureState({ source: "states", id: hovered }, { hover: false });
            hovered = null;
            m.getCanvas().style.cursor = "";
            popup?.remove();
          });
          m.on("click", "states-fill", (e) => {
            const f = e.features?.[0];
            if (f) latest.current.onSelect(String(f.properties?.slug ?? f.id));
          });
          loaded.current = true;
          apply();
        });
        ro = new ResizeObserver(() => m.resize());
        ro.observe(el.current);
      } catch (e) {
        console.warn("map failed", e);
        if (!cancelled) latest.current.onError();
      }
    })();
    return () => {
      cancelled = true;
      ro?.disconnect();
      popup?.remove();
      map.current?.remove();
      map.current = null;
      loaded.current = false;
    };
  }, []);

  useEffect(() => {
    latest.current = props;
    apply();
  });

  return <div ref={el} className="h-full w-full" role="application" aria-label="Interactive map of Northern Nigeria. Use the state list for keyboard access." />;
}
