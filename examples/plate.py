"""An invented parametric carbon plate (F-008-T03): a milled part whose cut file is a DXF.

The named parameters (millimetres) are the part's `model.parameters` in part.json. Run
`python plate.py <out-folder> [name=value ...]` to write plate.dxf and print the milling notes; `uploadModel` then
stores the source and the DXF by hash as the milled part's next revision, the DXF as its cut file, with the notes.
The milling workflow drills 2 and 3 mm holes and cuts every other edge with a 3 mm end mill, so every hole is one of
those drills and every inside corner of a cut-out is rounded at least to the end mill's radius.
"""

import sys
from pathlib import Path

from build123d import BuildSketch, Circle, ExportDXF, Locations, Mode, RectangleRounded, Unit

PARAMETERS = {
    "length": 60.0,
    "width": 30.0,
    "corner_radius": 3.0,
    "mount_hole_diameter": 3.0,
    "mount_inset": 4.0,
    "tie_hole_diameter": 2.0,
    "tie_hole_spacing": 20.0,
    "window_length": 24.0,
    "window_width": 8.0,
    "window_corner_radius": 2.0,
}
DRILLS = (2.0, 3.0)
END_MILL = 3.0


def check(p):
    for name in ("mount_hole_diameter", "tie_hole_diameter"):
        if p[name] not in DRILLS:
            raise SystemExit(f"{name} must be a drill of the workflow: {', '.join(f'{d:g}' for d in DRILLS)} mm")
    if p["window_corner_radius"] < END_MILL / 2:
        raise SystemExit(f"window_corner_radius must be at least the end mill's radius, {END_MILL / 2:g} mm")
    if min(p["window_length"], p["window_width"]) < END_MILL:
        raise SystemExit(f"the window must be at least the end mill's diameter wide, {END_MILL:g} mm")


def build(p):
    half_l, half_w = p["length"] / 2 - p["mount_inset"], p["width"] / 2 - p["mount_inset"]
    with BuildSketch() as plate:
        RectangleRounded(p["length"], p["width"], p["corner_radius"])
        with Locations(*[(x, y) for x in (-half_l, half_l) for y in (-half_w, half_w)]):
            Circle(p["mount_hole_diameter"] / 2, mode=Mode.SUBTRACT)
        # The strap holes sit on the lower mounting line, between the mounting holes; the window is centred.
        with Locations(*[(x, -half_w) for x in (-p["tie_hole_spacing"] / 2, p["tie_hole_spacing"] / 2)]):
            Circle(p["tie_hole_diameter"] / 2, mode=Mode.SUBTRACT)
        RectangleRounded(p["window_length"], p["window_width"], p["window_corner_radius"], mode=Mode.SUBTRACT)
    return plate.sketch


def notes(p):
    holes = sorted({p["mount_hole_diameter"], p["tie_hole_diameter"]})
    return (
        f"Drill {' and '.join(f'{d:g} mm' for d in holes)} holes, then cut the window and the outline with the "
        f"{END_MILL:g} mm end mill."
    )


def export(out: Path, **overrides):
    unknown = set(overrides) - set(PARAMETERS)
    if unknown:
        raise SystemExit(f"unknown parameter(s): {', '.join(sorted(unknown))}")
    p = {**PARAMETERS, **overrides}
    check(p)
    out.mkdir(parents=True, exist_ok=True)
    dxf = ExportDXF(unit=Unit.MM)
    dxf.add_shape(build(p))
    dxf.write(str(out / "plate.dxf"))
    return notes(p)


if __name__ == "__main__":
    print(export(Path(sys.argv[1]), **{k: float(v) for k, v in (a.split("=") for a in sys.argv[2:])}))
