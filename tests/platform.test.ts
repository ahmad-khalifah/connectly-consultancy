import { describe, expect, it } from "vitest";

import { ENQUIRY_TYPES } from "@/content/company";
import { IN_DEVELOPMENT, LAYERS } from "@/content/platform";
import { previewLayers } from "@/lib/platform-preview";

describe("platform preview", () => {
  it("shows only comparable state layers, with every northern state and the FCT", () => {
    const layers = previewLayers();
    expect(layers.length).toBeGreaterThan(0);
    for (const l of layers) {
      expect(l.tiles).toHaveLength(20);
      expect(new Set(l.tiles.map((t) => t.slug)).size).toBe(20);
      expect(l.source).toBeTruthy();
      expect(l.period).toBeTruthy();
      expect(l.population).toMatch(/^of /);
    }
  });
});

describe("platform copy", () => {
  it("labels the field data layer as in development and accepts early access enquiries", () => {
    expect(LAYERS.find((l) => /field data/i.test(l.title))?.status).toBe("development");
    expect(IN_DEVELOPMENT.length).toBeGreaterThan(0);
    expect(ENQUIRY_TYPES.some((t) => t.value === "early-access")).toBe(true);
  });
});

import MAP from "@/data/generated/north-map.json";
import { intelligencePlaces, mapLayer } from "@/lib/home-data";

describe("homepage map and intelligence card", () => {
  it("draws all 20 northern places and the six cities", () => {
    expect(Object.keys(MAP.states)).toHaveLength(20);
    expect(Object.keys(MAP.cities).sort()).toEqual(["abuja", "jos", "kaduna", "kano", "maiduguri", "sokoto"]);
  });
  it("colours the map only from a comparable published series", () => {
    const { values, meta } = mapLayer();
    if (meta) expect(Object.keys(values)).toHaveLength(20);
    else expect(values).toEqual({});
  });
  it("shows gaps instead of estimates for smartphones, internet and addressable users", () => {
    for (const p of intelligencePlaces()) {
      const gaps = p.rows.filter((r) => r.tone === "gap");
      expect(gaps.map((g) => g.label)).toEqual(["Smartphone ownership", "Internet use", "Addressable users"]);
      for (const g of gaps) expect(g.value).toBeNull();
    }
  });
});
