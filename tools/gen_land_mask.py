#!/usr/bin/env python3
"""
Generate the dot-map land mask used by the world clock screen.

Reads Natural Earth land polygons (public domain) and samples an equirectangular
grid. Each cell is marked as land when enough of its sub-samples fall on land.
Only the Python standard library is used.

Usage:
    python3 tools/gen_land_mask.py                      # downloads 50m land GeoJSON (cached)
    python3 tools/gen_land_mask.py --geojson land.json  # use a local file
Output:
    app/src/main/assets/land_mask.txt

Output format (plain text):
    line 1: "<cols> <rows> <lat_top> <lat_bottom> <lon_left> <lon_right>"
    next <rows> lines: <cols> chars each, '1' = land, '0' = sea, north to south.
Cell (c, r) is centred at lon = lon_left + (c + 0.5) * step, lat = lat_top - (r + 0.5) * step.
"""
import argparse
import json
import os
import urllib.request

SOURCE_URL = (
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/"
    "geojson/ne_50m_land.geojson"
)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, "tools", ".cache", "ne_50m_land.geojson")
OUT = os.path.join(ROOT, "app", "src", "main", "assets", "land_mask.txt")


def load_rings(path):
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    polys = []  # list of (outer_ring, [holes]); ring = list of (lon, lat)
    for feat in data["features"]:
        geom = feat["geometry"]
        if geom["type"] == "Polygon":
            parts = [geom["coordinates"]]
        elif geom["type"] == "MultiPolygon":
            parts = geom["coordinates"]
        else:
            continue
        for poly in parts:
            rings = [[(p[0], p[1]) for p in ring] for ring in poly]
            polys.append((rings[0], rings[1:]))
    return polys


def bbox(ring):
    xs = [p[0] for p in ring]
    ys = [p[1] for p in ring]
    return min(xs), min(ys), max(xs), max(ys)


def in_ring(x, y, ring):
    inside = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i]
        xj, yj = ring[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            inside = not inside
        j = i
    return inside


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--geojson", help="local Natural Earth land GeoJSON")
    ap.add_argument("--step", type=float, default=2.5, help="cell size in degrees")
    ap.add_argument("--lat-top", type=float, default=80.0)
    ap.add_argument("--lat-bottom", type=float, default=-57.5)
    ap.add_argument("--sub", type=int, default=4, help="sub-samples per cell side")
    ap.add_argument("--threshold", type=float, default=0.25, help="land fraction to mark a cell")
    args = ap.parse_args()

    path = args.geojson
    if not path:
        path = CACHE
        if not os.path.exists(path):
            os.makedirs(os.path.dirname(path), exist_ok=True)
            print("downloading", SOURCE_URL)
            urllib.request.urlretrieve(SOURCE_URL, path)

    polys = [(outer, holes, bbox(outer)) for outer, holes in load_rings(path)]
    step = args.step
    cols = int(round(360.0 / step))
    rows = int(round((args.lat_top - args.lat_bottom) / step))
    n = args.sub

    def is_land(lon, lat):
        for outer, holes, (x0, y0, x1, y1) in polys:
            if x0 <= lon <= x1 and y0 <= lat <= y1 and in_ring(lon, lat, outer):
                if not any(in_ring(lon, lat, h) for h in holes):
                    return True
        return False

    lines = []
    land_cells = 0
    for r in range(rows):
        row = []
        for c in range(cols):
            hits = 0
            for sy in range(n):
                for sx in range(n):
                    lon = -180.0 + (c + (sx + 0.5) / n) * step
                    lat = args.lat_top - (r + (sy + 0.5) / n) * step
                    hits += is_land(lon, lat)
            land = hits / (n * n) >= args.threshold
            land_cells += land
            row.append("1" if land else "0")
        lines.append("".join(row))

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="ascii") as f:
        f.write(f"{cols} {rows} {args.lat_top} {args.lat_bottom} -180.0 180.0\n")
        f.write("\n".join(lines) + "\n")
    print(f"wrote {OUT}: {cols}x{rows}, {land_cells} land cells")


if __name__ == "__main__":
    main()
