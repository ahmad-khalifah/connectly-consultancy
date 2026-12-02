#!/usr/bin/env python3
"""Build the simplified SVG map of the 19 northern states and the FCT used in the homepage hero.

Input:  data/raw/geoBoundaries-NGA-ADM1.geojson (GRID3 boundaries, CC BY 4.0, via geoBoundaries)
Output: src/data/generated/north-map.json  {viewBox, states: {slug: path}, cities: {slug: [x, y]}, source}
Projection: equirectangular scaled by cos(10°N), which is adequate for a schematic map.
City positions are the cities' published coordinates, projected the same way.
Run: python3 scripts/build_map.py   (needs shapely)
"""
from __future__ import annotations

import hashlib
import json
import math
from pathlib import Path

from shapely.geometry import shape
from shapely.ops import unary_union

import importlib.util

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw" / "geoBoundaries-NGA-ADM1.geojson"
OUT = ROOT / "src" / "data" / "generated" / "north-map.json"

spec = importlib.util.spec_from_file_location("build_geo", ROOT / "scripts" / "build_geo.py")
bg = importlib.util.module_from_spec(spec); spec.loader.exec_module(bg)  # reuse the NORTH mapping
NORTH = bg.NORTH

CITIES = {  # lon, lat
    "sokoto": ("Sokoto", 5.2339, 13.0622, "sokoto"),
    "kano": ("Kano", 8.5167, 12.0000, "kano"),
    "maiduguri": ("Maiduguri", 13.1571, 11.8333, "borno"),
    "kaduna": ("Kaduna", 7.4383, 10.5222, "kaduna"),
    "jos": ("Jos", 8.8583, 9.8965, "plateau"),
    "abuja": ("Abuja", 7.4951, 9.0579, "fct"),
}

K = math.cos(math.radians(10))
W = 1000


def main() -> None:
    gj = json.loads(RAW.read_text())
    geoms = {}
    for f in gj["features"]:
        name = f["properties"]["shapeName"]
        if name in NORTH:
            geoms[NORTH[name][0]] = shape(f["geometry"])
    assert len(geoms) == 20, sorted(geoms)
    allg = unary_union(list(geoms.values()))
    minx, miny, maxx, maxy = allg.bounds
    scale = W / ((maxx - minx) * K)
    H = round((maxy - miny) * scale)

    def pt(lon: float, lat: float) -> tuple[float, float]:
        return (round((lon - minx) * K * scale, 1), round((maxy - lat) * scale, 1))

    def path(g) -> str:
        g = g.simplify(0.02, preserve_topology=True)
        polys = [g] if g.geom_type == "Polygon" else list(g.geoms)
        parts = []
        for p in polys:
            if p.area < 0.01:
                continue
            ring = [pt(x, y) for x, y in p.exterior.coords]
            parts.append("M" + "L".join(f"{x},{y}" for x, y in ring) + "Z")
        return "".join(parts)

    out = {
        "viewBox": f"0 0 {W} {H}",
        "states": {slug: path(g) for slug, g in sorted(geoms.items())},
        "cities": {k: {"name": v[0], "state": v[3], "xy": pt(v[1], v[2])} for k, v in CITIES.items()},
        "source": {
            "boundaries": "GRID3 state boundaries (CC BY 4.0), distributed by geoBoundaries",
            "sha256": hashlib.sha256(RAW.read_bytes()).hexdigest(),
            "simplified": "Douglas-Peucker, 0.02 degrees",
        },
    }
    OUT.write_text(json.dumps(out, separators=(",", ":")))
    print(OUT, OUT.stat().st_size, "bytes", out["viewBox"])


if __name__ == "__main__":
    main()
