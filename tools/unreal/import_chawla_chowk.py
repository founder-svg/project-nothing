# -*- coding: utf-8 -*-
"""Chawla Chowk (Gandhidham) -> Unreal Engine 5 placement importer.

STATUS: UNTESTED. This script was written without access to an Unreal Engine
installation, an Unreal Python interpreter or any exported .glb/.fbx meshes.
It has been reviewed for syntax and logic only; expect to adjust API calls for
your exact UE 5.x minor version if anything differs.

What it does
------------
Reads ``game-3d/chawla-chowk-manifest.json`` and converts every individually
modelled asset (the 12 records whose ``model`` is a real scene-graph path such
as ``ChawlaChowk/CHAWLA_B001`` or ``ChawlaChowk/CHAWLA_FLYOVER/NH141_Northbound``)
from the manifest's local ENU centimetres frame to Unreal coordinates:

    UE +X = East, UE +Y = South (= -North), UE +Z = Up
    UE location = (origin_x + x_cm,  origin_y - y_cm,  origin_z + z_cm)
    UE yaw      = -rotation_z      (UE yaw is clockwise seen from above)

Records without a standalone group (roads, footpaths, props, vendors, poles,
roundabout, ramps, reference records) are NOT spawned; they are listed in the
report so nothing is silently dropped.

Two modes
---------
1. Inside Unreal Editor's Python environment (``import unreal`` succeeds):
   spawns one StaticMeshActor per asset whose mesh exists at
   ``<mesh_root>/<asset id>``, labels it, puts it in the outliner folder
   ``ChawlaChowk/<type>`` and writes manifest metadata into actor tags.
   With ``--placeholder-cube`` a scaled ``/Engine/BasicShapes/Cube`` is spawned
   when the real mesh is missing (useful for a layout check).
2. Plain Python 3 (no ``unreal`` module): performs manifest validation and the
   same coordinate conversion, prints the planned placements and, with
   ``--dry-run``, never tries to touch an editor.

Exit codes (plain Python CLI): 0 = manifest valid and plan produced / all
assets spawned, 1 = at least one asset could not be spawned or its mesh is
missing, 2 = manifest invalid or unreadable.

Prerequisites before a real Unreal import
-----------------------------------------
* Each group must be exported/baked to glTF or FBX with its origin at the
  manifest anchor, ENU axes (X East, Y North, Z Up) and no residual rotation.
  The procedural Three.js groups do NOT all satisfy this yet: building groups
  carry their own Y rotation (south row), the arch is rotated 90 degrees and
  the flyover deck child groups use zone-absolute coordinates. Baking is an
  export-side step and is not done by this script.
* Geometry in centimetres needs no scaling; geometry in metres needs
  ``--mesh-unit m``.
* The manifest's local_z_cm is 0 for every asset (ground datum). If your
  exported meshes were baked to metres and you want the UE ground plane at a
  different height, use ``--ground-offset-cm``.

Usage
-----
    # Inside Unreal Editor: Tools > Execute Python Script... pick this file.
    # Optional commandlet:
    #   UnrealEditor-Cmd.exe <Project>.uproject -run=pythonscript ^
    #       -script="<repo>/tools/unreal/import_chawla_chowk.py" -unattended
    # Any Python 3 for a dry run:
    python tools/unreal/import_chawla_chowk.py --dry-run
    python tools/unreal/import_chawla_chowk.py --dry-run --mesh-unit m --report plan.json

Author: Gandhidham Metro 3D — Chawla Chowk reconstruction (2026-12-28).
"""

from __future__ import print_function

import argparse
import json
import math
import os
import re
import sys

try:  # pragma: no cover - depends on the host
    import unreal  # type: ignore
except Exception:  # plain Python 3 or an editor without the Python plugin
    unreal = None

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
DEFAULT_MANIFEST = os.path.join(REPO_ROOT, "game-3d", "chawla-chowk-manifest.json")
DEFAULT_MESH_ROOT = "/Game/ChawlaChowk/Meshes"
PLACEHOLDER_CUBE = "/Engine/BasicShapes/Cube"
CUBE_SIZE_CM = 100.0

# A standalone scene-graph group: "ChawlaChowk/<Group>" or a nested path.
GROUP_PATH_RE = re.compile(r"^ChawlaChowk/[A-Za-z0-9_]+(/[A-Za-z0-9_]+)*$")

REQUIRED_TOP_KEYS = ("assets", "local_frame", "game_scale", "model_format")
REQUIRED_ASSET_KEYS = (
    "id", "type", "latitude", "longitude",
    "local_x_cm", "local_y_cm", "local_z_cm", "rotation_z",
    "width_m", "depth_m", "height_m",
)


def _round(value, digits=3):
    return float(round(float(value), digits))


def load_manifest(path):
    """Load and validate the placement manifest. Raises ValueError on failure."""
    if not os.path.isfile(path):
        raise ValueError("manifest not found: %s" % path)
    with open(path, "r", encoding="utf-8") as handle:
        manifest = json.load(handle)
    for key in REQUIRED_TOP_KEYS:
        if key not in manifest:
            raise ValueError("manifest is missing top-level key '%s'" % key)
    assets = manifest["assets"]
    if not isinstance(assets, list) or not assets:
        raise ValueError("manifest has no assets")
    problems = []
    seen = set()
    for index, asset in enumerate(assets):
        # Reference-only records (the OSM building and the Seema Electronics POI)
        # carry only a subset of the placement fields; they are skipped anyway.
        required = list(REQUIRED_ASSET_KEYS)
        if (asset.get("in_game") is False
                or str(asset.get("type", "")).startswith("reference_")
                or str(asset.get("id", "")).startswith("CHAWLA_REF")):
            required = [k for k in required
                        if k in ("id", "type", "latitude", "longitude",
                                 "local_x_cm", "local_y_cm", "local_z_cm")]
        for key in required:
            if key not in asset or asset[key] is None:
                problems.append("assets[%d] (%s) missing %s" % (index, asset.get("id", "?"), key))
        asset_id = asset.get("id")
        if asset_id in seen:
            problems.append("duplicate asset id: %s" % asset_id)
        seen.add(asset_id)
    if problems:
        raise ValueError("manifest validation failed:\n  " + "\n  ".join(problems))
    return manifest


def classify(asset):
    """Return 'importable', 'reference' or 'composite'."""
    model = asset.get("model")
    asset_type = str(asset.get("type", ""))
    if asset.get("in_game") is False or asset_type.startswith("reference_") or asset_id(asset).startswith("CHAWLA_REF"):
        return "reference"
    if isinstance(model, str) and GROUP_PATH_RE.match(model):
        return "importable"
    return "composite"


def asset_id(asset):
    return str(asset.get("id", ""))


def unreal_transform(asset, origin=(0.0, 0.0, 0.0), ground_offset_cm=0.0):
    """Manifest ENU cm -> Unreal location (cm) and yaw (degrees)."""
    ox, oy, oz = origin
    x = ox + float(asset["local_x_cm"])
    y = oy - float(asset["local_y_cm"])
    z = oz + float(asset["local_z_cm"]) + float(ground_offset_cm)
    yaw = -float(asset["rotation_z"])
    # normalise to (-180, 180] for readability, and normalise -0.0 to 0.0
    yaw = math.fmod(yaw, 360.0)
    if yaw <= -180.0:
        yaw += 360.0
    elif yaw > 180.0:
        yaw -= 360.0
    if yaw == 0.0:
        yaw = 0.0
    return {"x": _round(x, 2), "y": _round(y, 2), "z": _round(z, 2), "yaw": _round(yaw, 3)}


def mesh_scale(args):
    return 100.0 if args.mesh_unit == "m" else 1.0


def placeholder_scale(asset):
    """Engine cube is 100 cm on each side and pivots on its centre.

    The cube is spawned with the asset's Unreal yaw, so its local X/Y become the
    asset's local axes. width_m/depth_m are local extents for the arch and the
    flyover decks. CHAWLA_B001 is the exception: its manifest width_m/depth_m
    report the placed world E-W x N-S extents while rotation_z is 90, so X/Y
    are swapped for it (it is the only record carrying ``supplied_record``).
    """
    sx = float(asset["width_m"]) * 100.0 / CUBE_SIZE_CM
    sy = float(asset["depth_m"]) * 100.0 / CUBE_SIZE_CM
    if asset.get("supplied_record"):
        sx, sy = sy, sx
    return {
        "x": _round(sx, 4),
        "y": _round(sy, 4),
        "z": _round(float(asset["height_m"]) * 100.0 / CUBE_SIZE_CM, 4),
    }


def build_plan(manifest, args):
    """Return the list of per-asset plan entries and the skipped lists."""
    plan = []
    skipped_reference = []
    skipped_composite = []
    origin = tuple(args.origin)
    for asset in manifest["assets"]:
        kind = classify(asset)
        entry = {"id": asset_id(asset), "type": asset.get("type"), "kind": kind}
        if kind == "reference":
            skipped_reference.append(entry)
            continue
        if kind == "composite":
            skipped_composite.append(entry)
            continue
        tr = unreal_transform(asset, origin, args.ground_offset_cm)
        mesh_name = asset_id(asset)
        entry.update({
            "model": asset["model"],
            "mesh_name": mesh_name,
            "mesh_path": args.mesh_root.rstrip("/") + "/" + mesh_name,
            "location_cm": {"x": tr["x"], "y": tr["y"], "z": tr["z"]},
            "yaw_deg": tr["yaw"],
            "scale": _round(mesh_scale(args), 3),
            "confidence": asset.get("confidence", ""),
            "status": "planned",
        })
        plan.append(entry)
    return plan, skipped_reference, skipped_composite


# ---------------------------------------------------------------------------
# Unreal Editor mode
# ---------------------------------------------------------------------------

def _get_actor_subsystem():
    if hasattr(unreal, "get_editor_subsystem") and hasattr(unreal, "EditorActorSubsystem"):
        return unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    return None


def _asset_exists(path):
    if hasattr(unreal, "EditorAssetLibrary"):
        try:
            return bool(unreal.EditorAssetLibrary.does_asset_exist(path))
        except Exception:
            return False
    return False


def _load_asset(path):
    if hasattr(unreal, "EditorAssetLibrary"):
        return unreal.EditorAssetLibrary.load_asset(path)
    if hasattr(unreal, "load_asset"):
        return unreal.load_asset(path)
    return None


def _spawn_from_asset(actor_subsystem, mesh, location, yaw):
    if actor_subsystem is not None and hasattr(actor_subsystem, "spawn_actor_from_object"):
        rot = unreal.Rotator(roll=0.0, pitch=0.0, yaw=float(yaw))
        loc = unreal.Vector(float(location["x"]), float(location["y"]), float(location["z"]))
        return actor_subsystem.spawn_actor_from_object(mesh, loc, rot)
    # Legacy fallback (UE 4.2x style editor scripting)
    if hasattr(unreal, "EditorLevelLibrary"):
        rot = unreal.Rotator(roll=0.0, pitch=0.0, yaw=float(yaw))
        loc = unreal.Vector(float(location["x"]), float(location["y"]), float(location["z"]))
        return unreal.EditorLevelLibrary.spawn_actor_from_object(mesh, loc, rot)
    raise RuntimeError("no actor spawning API found on unreal module")


def _tag_actor(actor, entry):
    tags = [
        "ChawlaId:" + entry["id"],
        "ChawlaType:" + str(entry["type"]),
        "ChawlaConfidence:" + str(entry["confidence"]),
    ]
    try:
        actor.set_editor_property("tags", [unreal.Name(tag) for tag in tags])
    except Exception:
        pass
    for method, value in (("set_actor_label", entry["id"]), ("set_folder_path", "ChawlaChowk/" + str(entry["type"]))):
        if hasattr(actor, method):
            try:
                getattr(actor, method)(value)
            except Exception:
                pass


def apply_plan_in_unreal(plan, args):
    """Spawn actors inside Unreal Editor. Returns the number of errors."""
    actor_subsystem = _get_actor_subsystem()
    errors = 0
    for entry in plan:
        mesh = None
        mode = "mesh"
        if _asset_exists(entry["mesh_path"]):
            mesh = _load_asset(entry["mesh_path"])
            if mesh is None or not isinstance(mesh, unreal.StaticMesh):
                entry["status"] = "error"
                entry["detail"] = "asset at %s is not a StaticMesh" % entry["mesh_path"]
                errors += 1
                continue
        elif args.placeholder_cube:
            mesh = _load_asset(PLACEHOLDER_CUBE)
            mode = "placeholder-cube"
            if mesh is None:
                entry["status"] = "error"
                entry["detail"] = "placeholder cube not available at %s" % PLACEHOLDER_CUBE
                errors += 1
                continue
        else:
            entry["status"] = "missing-mesh"
            entry["detail"] = "no mesh at %s (use --placeholder-cube for a layout check)" % entry["mesh_path"]
            errors += 1
            continue

        location = dict(entry["location_cm"])
        scale = entry["scale"]
        if mode == "placeholder-cube":
            # Cube pivots on its centre: lift by half the height.
            location["z"] = _round(location["z"] + float(entry_height_cm(entry)), 2)
            scale = placeholder_scale_by_id(entry)
        try:
            actor = _spawn_from_asset(actor_subsystem, mesh, location, entry["yaw_deg"])
            if actor is None:
                raise RuntimeError("spawn_actor_from_object returned None")
            if mode == "placeholder-cube":
                actor.set_actor_scale3d(unreal.Vector(scale["x"], scale["y"], scale["z"]))
            elif abs(scale - 1.0) > 1e-6:
                actor.set_actor_scale3d(unreal.Vector(scale, scale, scale))
            _tag_actor(actor, entry)
            entry["status"] = "spawned" if mode == "mesh" else "spawned-placeholder-cube"
        except Exception as exc:  # pragma: no cover - depends on the editor
            entry["status"] = "error"
            entry["detail"] = "spawn failed: %s" % exc
            errors += 1
    return errors


def entry_height_cm(entry):
    return entry.get("_height_m", 0.0) * 100.0


def placeholder_scale_by_id(entry):
    return entry.get("_placeholder_scale", {"x": 1.0, "y": 1.0, "z": 1.0})


# ---------------------------------------------------------------------------
# Reporting and CLI
# ---------------------------------------------------------------------------

def print_plan(plan, skipped_reference, skipped_composite, args):
    print("Chawla Chowk UE import plan (manifest: %s)" % os.path.basename(args.manifest))
    print("mode: %s | mesh unit: %s | origin cm: %s | ground offset cm: %s" % (
        "dry-run" if unreal is None else "Unreal Editor", args.mesh_unit,
        tuple(args.origin), args.ground_offset_cm))
    print("")
    header = "%-22s %-20s %11s %11s %11s %8s  %s" % ("ID", "TYPE", "UE X (cm)", "UE Y (cm)", "UE Z (cm)", "YAW", "MESH")
    print(header)
    print("-" * len(header))
    for entry in plan:
        loc = entry["location_cm"]
        print("%-22s %-20s %11.2f %11.2f %11.2f %8.2f  %s" % (
            entry["id"], str(entry["type"]), loc["x"], loc["y"], loc["z"], entry["yaw_deg"], entry["mesh_path"]))
    print("")
    print("importable assets: %d" % len(plan))
    print("composite / no standalone group (not spawned): %d" % len(skipped_composite))
    print("reference records (not spawned): %d" % len(skipped_reference))


def run(manifest_path=DEFAULT_MANIFEST, mesh_root=DEFAULT_MESH_ROOT, origin=(0.0, 0.0, 0.0),
        mesh_unit="cm", placeholder_cube=False, dry_run=False, ground_offset_cm=0.0, report_path=None):
    """Programmatic entry point.

    ``dry_run=True`` (or a missing ``unreal`` module) only validates and plans.
    Returns a report dict; raises ValueError if the manifest is invalid.
    """
    args = argparse.Namespace(
        manifest=manifest_path, mesh_root=mesh_root, origin=tuple(float(v) for v in origin),
        mesh_unit=mesh_unit, placeholder_cube=bool(placeholder_cube),
        dry_run=bool(dry_run) or unreal is None, ground_offset_cm=float(ground_offset_cm),
        report=report_path,
    )
    manifest = load_manifest(args.manifest)
    plan, skipped_reference, skipped_composite = build_plan(manifest, args)

    # Extra data used only for placeholder cubes (kept out of the JSON report).
    by_id = {}
    for asset in manifest["assets"]:
        by_id[asset_id(asset)] = asset
    for entry in plan:
        asset = by_id[entry["id"]]
        entry["_height_m"] = float(asset["height_m"])
        entry["_placeholder_scale"] = placeholder_scale(asset)

    editor_available = unreal is not None and not args.dry_run
    errors = 0
    if editor_available:
        errors = apply_plan_in_unreal(plan, args)
    else:
        for entry in plan:
            entry["status"] = "planned-dry-run"
        if unreal is not None and args.dry_run:
            print("note: the unreal module is importable but --dry-run was given; nothing was spawned.")

    print_plan(plan, skipped_reference, skipped_composite, args)
    print("runtime errors: %d" % errors)
    if editor_available:
        spawned = [e for e in plan if str(e.get("status", "")).startswith("spawned")]
        print("spawned in editor: %d / %d" % (len(spawned), len(plan)))

    clean_plan = []
    for entry in plan:
        item = dict((k, v) for k, v in entry.items() if not k.startswith("_"))
        clean_plan.append(item)

    report = {
        "project": manifest.get("project"),
        "manifest_version": manifest.get("version"),
        "manifest_path": os.path.abspath(args.manifest),
        "mode": "unreal-editor" if editor_available else "dry-run",
        "unreal_module_available": unreal is not None,
        "mesh_root": args.mesh_root,
        "mesh_unit": args.mesh_unit,
        "origin_cm": list(args.origin),
        "ground_offset_cm": args.ground_offset_cm,
        "note": "Chawla Chowk importer has not been executed inside Unreal Engine; see module docstring.",
        "placements": clean_plan,
        "skipped_composite": skipped_composite,
        "skipped_reference": skipped_reference,
        "errors": errors,
    }
    if args.report:
        with open(args.report, "w", encoding="utf-8") as handle:
            json.dump(report, handle, indent=2)
        print("report written: %s" % args.report)
    return report


def parse_args(argv):
    parser = argparse.ArgumentParser(description="Place Chawla Chowk manifest assets in Unreal Engine 5 (UNTESTED helper).")
    parser.add_argument("--manifest", default=DEFAULT_MANIFEST, help="path to chawla-chowk-manifest.json")
    parser.add_argument("--mesh-root", default=DEFAULT_MESH_ROOT, help="UE content folder holding one StaticMesh per asset id")
    parser.add_argument("--origin", nargs=3, type=float, default=[0.0, 0.0, 0.0], metavar=("X", "Y", "Z"),
                        help="Unreal world position of the manifest origin in cm (default 0 0 0)")
    parser.add_argument("--mesh-unit", choices=("cm", "m"), default="cm",
                        help="unit the exported meshes were authored in (cm -> scale 1, m -> scale 100)")
    parser.add_argument("--ground-offset-cm", type=float, default=0.0,
                        help="extra Z offset added to every placement (cm)")
    parser.add_argument("--placeholder-cube", action="store_true",
                        help="spawn a scaled /Engine/BasicShapes/Cube when the real mesh is missing")
    parser.add_argument("--dry-run", action="store_true", help="validate and print the plan without touching the editor")
    parser.add_argument("--report", default=None, help="optional path for a JSON report")
    parser.add_argument("--list", action="store_true", help="alias for --dry-run")
    return parser.parse_args(argv)


def main(argv=None):
    if argv is None:
        if unreal is not None:
            # Inside Unreal Editor sys.argv holds editor/commandlet flags. Only
            # parse arguments passed after a literal "--"; otherwise use the
            # defaults so "Tools > Execute Python Script" works with no setup.
            argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
        else:
            argv = sys.argv[1:]
    args = parse_args(argv)
    try:
        report = run(
            manifest_path=args.manifest, mesh_root=args.mesh_root, origin=args.origin,
            mesh_unit=args.mesh_unit, placeholder_cube=args.placeholder_cube,
            dry_run=bool(args.dry_run or args.list), ground_offset_cm=args.ground_offset_cm,
            report_path=args.report,
        )
    except ValueError as exc:
        print("ERROR: %s" % exc)
        return 2
    return 1 if report.get("errors") else 0


if __name__ == "__main__":
    _exit_code = main()
    # Never call sys.exit() inside Unreal Editor (it can be reported as a
    # script error); only the plain-Python CLI returns a process exit code.
    if unreal is None:
        sys.exit(_exit_code or 0)
    if _exit_code:
        print("Chawla Chowk importer finished with code %s — see the report above." % _exit_code)
