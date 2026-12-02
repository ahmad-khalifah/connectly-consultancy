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
