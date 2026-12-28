"""WGS84 <-> local ENU (meters) <-> game tile projection for Gandhidham Metro 3D.

Pure Python standard library. Used for offline GIS / landmark placement checks;
Unity runtime code stays in C# (Assets/Scripts, Assets/Editor).

Anchor: Oslo Circle (Sector 1A) verified Google Maps coordinate from
unity-project/Assets/References/MANIFEST.md mapped to game tile (144, 68).
Note: web grid uses 16 m/tile, Unity grid uses 12 m/tile; use --scale accordingly.
"""
import argparse
import json
import math
import sys
from pathlib import Path

R_EARTH = 6378137.0
ANCHOR_LAT = 23.0608323
ANCHOR_LNG = 70.131647
ANCHOR_TILE = (144.0, 68.0)


def wgs84_to_enu(lat: float, lng: float, origin_lat: float = ANCHOR_LAT, origin_lng: float = ANCHOR_LNG):
    """Local tangent-plane (East, North) meters relative to origin."""
    lat0 = math.radians(origin_lat)
    dlat = math.radians(lat - origin_lat)
    dlng = math.radians(lng - origin_lng)
    east = R_EARTH * math.cos(lat0) * dlng
    north = R_EARTH * dlat
    return east, north


def enu_to_wgs84(east: float, north: float, origin_lat: float = ANCHOR_LAT, origin_lng: float = ANCHOR_LNG):
    lat0 = math.radians(origin_lat)
    lat = origin_lat + math.degrees(north / R_EARTH)
    lng = origin_lng + math.degrees(east / (R_EARTH * math.cos(lat0)))
    return lat, lng


def geo_to_tile(lat: float, lng: float, scale: float = 16.0):
    east, north = wgs84_to_enu(lat, lng)
    return ANCHOR_TILE[0] + east / scale, ANCHOR_TILE[1] - north / scale


def tile_to_geo(tx: float, ty: float, scale: float = 16.0):
    east = (tx - ANCHOR_TILE[0]) * scale
    north = (ANCHOR_TILE[1] - ty) * scale
    return enu_to_wgs84(east, north)


def check_json(path: Path, scale: float):
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    found = 0
    for b in data.get("buildings", []):
        if "lat" not in b or "lng" not in b:
            continue
        found += 1
        px, py = geo_to_tile(float(b["lat"]), float(b["lng"]), scale)
        stored = (float(b.get("tx", 0)), float(b.get("ty", 0)))
        err = math.hypot(px - stored[0], py - stored[1]) * scale
        flag = "APPROXIMATE" if "approximate" in str(b.get("verification", "")) else "verified"
        print(f"{b['id']} [{flag}]: stored tile=({stored[0]:.1f},{stored[1]:.1f}) "
              f"projected=({px:.1f},{py:.1f}) offset={err:.0f} m")
    if not found:
        print("No buildings with lat/lng metadata.")


def main():
    p = argparse.ArgumentParser(description="Gandhidham WGS84 <-> game tile projection")
    p.add_argument("--scale", type=float, default=16.0, help="meters per tile (web=16, Unity=12)")
    g = p.add_mutually_exclusive_group(required=True)
    g.add_argument("--to-tile", nargs=2, type=float, metavar=("LAT", "LNG"))
    g.add_argument("--to-geo", nargs=2, type=float, metavar=("TX", "TY"))
    g.add_argument("--check-json", type=Path)
    a = p.parse_args()
    if a.to_tile:
        tx, ty = geo_to_tile(*a.to_tile, a.scale)
        print(f"tile=({tx:.2f}, {ty:.2f}) at {a.scale} m/tile")
    elif a.to_geo:
        lat, lng = tile_to_geo(*a.to_geo, a.scale)
        print(f"lat={lat:.7f}, lng={lng:.7f}")
    else:
        check_json(a.check_json, a.scale)


if __name__ == "__main__":
    main()
