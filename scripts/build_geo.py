#!/usr/bin/env python3
"""Build the geographic assets the site ships with.

Input:  data/raw/geoBoundaries-NGA-ADM1.geojson  (GRID3 state boundaries, CC BY 4.0,
        distributed by geoBoundaries gbOpen, build Dec 12 2023)
Output: public/geo/northern-states.geojson      simplified polygons for MapLibre
        src/data/generated/state-shapes.json     projected SVG paths for static maps
        src/data/generated/state-derived.json    land area and shared borders, with provenance

Everything written here is *derived* from the boundary file. Nothing is typed in by hand.
Requires: pip install shapely pyproj
Run:      npm run data:build
"""

from __future__ import annotations

import hashlib
import json
import math
from datetime import date
from pathlib import Path

from pyproj import Geod
from shapely.geometry import mapping, shape
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw" / "geoBoundaries-NGA-ADM1.geojson"

# Source name -> (slug, display name, region). Region membership follows the six
# geopolitical zones as listed in the project brief.
NORTH = {
    "Kano": ("kano", "Kano", "north-west"),
    "Kaduna": ("kaduna", "Kaduna", "north-west"),
    "Katsina": ("katsina", "Katsina", "north-west"),
    "Kebbi": ("kebbi", "Kebbi", "north-west"),
    "Jigawa": ("jigawa", "Jigawa", "north-west"),
    "Sokoto": ("sokoto", "Sokoto", "north-west"),
    "Zamfara": ("zamfara", "Zamfara", "north-west"),
    "Adamawa": ("adamawa", "Adamawa", "north-east"),
    "Bauchi": ("bauchi", "Bauchi", "north-east"),
    "Borno": ("borno", "Borno", "north-east"),
    "Gombe": ("gombe", "Gombe", "north-east"),
    "Taraba": ("taraba", "Taraba", "north-east"),
    "Yobe": ("yobe", "Yobe", "north-east"),
    "Benue": ("benue", "Benue", "north-central"),
    "Kogi": ("kogi", "Kogi", "north-central"),
    "Kwara": ("kwara", "Kwara", "north-central"),
    "Nasarawa": ("nasarawa", "Nasarawa", "north-central"),
    "Niger": ("niger", "Niger", "north-central"),
    "Plateau": ("plateau", "Plateau", "north-central"),
    "Abuja Federal Capital Territory": ("fct", "Federal Capital Territory", "north-central"),
}

GEOD = Geod(ellps="WGS84")


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    h.update(path.read_bytes())
    return h.hexdigest()


def round_coords(obj, nd=4):
    if isinstance(obj, (list, tuple)):
        if obj and isinstance(obj[0], (int, float)):
            return [round(obj[0], nd), round(obj[1], nd)]
        return [round_coords(o, nd) for o in obj]
    return obj


def main() -> None:
    data = json.loads(RAW.read_text())
    feats = {f["properties"]["shapeName"]: f for f in data["features"]}
    missing = [n for n in NORTH if n not in feats]
    if missing:
        raise SystemExit(f"names not found in boundary file: {missing}")

    geoms = {}
    for src_name, (slug, _name, _region) in NORTH.items():
        geoms[slug] = shape(feats[src_name]["geometry"]).buffer(0)

    # --- derived values -------------------------------------------------------------
    derived = {}
    for src_name, (slug, name, region) in NORTH.items():
        g = geoms[slug]
        area_m2, _ = GEOD.geometry_area_perimeter(g)
        neighbours = []
        for other_src, (oslug, _n, _r) in NORTH.items():
            if oslug == slug:
                continue
            # Boundaries are digitised separately, so neighbours can be separated by
            # slivers. ~100 m tolerance; a shared border must be longer than ~2 km.
            inter = g.buffer(0.001).intersection(geoms[oslug].buffer(0.001))
            if not inter.is_empty and inter.length > 0.02:
                neighbours.append(oslug)
        derived[slug] = {
            "name": name,
            "region": region,
            "iso": feats[src_name]["properties"].get("shapeISO"),
            "areaKm2": round(abs(area_m2) / 1e6),
            "neighbours": sorted(neighbours),
            "bbox": [round(v, 3) for v in g.bounds],
        }

    # --- web polygons ----------------------------------------------------------------
    web_features = []
    for src_name, (slug, name, region) in NORTH.items():
        simple = geoms[slug].simplify(0.006, preserve_topology=True)
        web_features.append(
            {
                "type": "Feature",
                "id": slug,
                "properties": {"slug": slug, "name": name, "region": region},
                "geometry": {
                    "type": mapping(simple)["type"],
                    "coordinates": round_coords(mapping(simple)["coordinates"]),
                },
            }
        )
    (ROOT / "public" / "geo").mkdir(parents=True, exist_ok=True)
    (ROOT / "public" / "geo" / "northern-states.geojson").write_text(
        json.dumps({"type": "FeatureCollection", "features": web_features}, separators=(",", ":"))
    )

    # --- projected SVG paths ---------------------------------------------------------
    union = unary_union(list(geoms.values()))
    minx, miny, maxx, maxy = union.bounds
    lat0 = math.radians((miny + maxy) / 2)
    kx = math.cos(lat0)
    width = 1000.0
    scale = width / ((maxx - minx) * kx)
    height = (maxy - miny) * scale

    def project(x, y):
        return ((x - minx) * kx * scale, (maxy - y) * scale)

    def ring_path(coords):
        pts = [project(x, y) for x, y in coords]
        return "M" + "L".join(f"{px:.1f} {py:.1f}" for px, py in pts) + "Z"

    shapes = []
    for src_name, (slug, name, region) in NORTH.items():
        simple = geoms[slug].simplify(0.012, preserve_topology=True)
        polys = [simple] if simple.geom_type == "Polygon" else list(simple.geoms)
        d = ""
        for p in polys:
            d += ring_path(p.exterior.coords)
            for hole in p.interiors:
                d += ring_path(hole.coords)
        c = geoms[slug].representative_point()
        cx, cy = project(c.x, c.y)
        shapes.append({"slug": slug, "name": name, "region": region, "d": d, "label": [round(cx, 1), round(cy, 1)]})

    out_dir = ROOT / "src" / "data" / "generated"
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "state-shapes.json").write_text(
        json.dumps({"viewBox": [0, 0, round(width), round(height)], "shapes": shapes}, separators=(",", ":"))
    )
    (out_dir / "state-derived.json").write_text(
        json.dumps(
            {
                "generatedOn": date.today().isoformat(),
                "input": {
                    "file": "data/raw/geoBoundaries-NGA-ADM1.geojson",
                    "sha256": sha256(RAW),
                },
                "method": {
                    "areaKm2": "Geodesic area on the WGS84 ellipsoid (pyproj.Geod) of the full-resolution GRID3 state polygon, rounded to the nearest km².",
                    "neighbours": "States whose GRID3 polygons share a border longer than about 2 km, allowing about 100 m for digitising gaps. Only northern states and the FCT are compared.",
                },
                "states": derived,
            },
            indent=2,
        )
        + "\n"
    )
    print(f"wrote {len(derived)} states")


if __name__ == "__main__":
    main()
