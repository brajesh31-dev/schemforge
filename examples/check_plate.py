"""Checks that plate.py's DXF cut file follows its parameters and the milling workflow (F-008-T03).

Run `python check_plate.py` with build123d installed (it brings ezdxf). It writes two runs to a temporary folder and
reads each DXF back: the outline's size, every hole a drill of the workflow (2 or 3 mm) at its count, every window
corner at least the 3 mm end mill's radius, and the notes naming the drills and the end mill. Parameters the workflow
cannot cut are refused.
"""

import tempfile
from pathlib import Path

import ezdxf
from ezdxf import bbox

from plate import DRILLS, END_MILL, PARAMETERS, export


def check(out, **overrides):
    p = {**PARAMETERS, **overrides}
    notes = export(out, **overrides)
    msp = ezdxf.readfile(out / "plate.dxf").modelspace()
    size = bbox.extents(msp).size
    assert (round(size.x, 3), round(size.y, 3)) == (p["length"], p["width"]), (size, p)
    holes = sorted(round(2 * e.dxf.radius, 3) for e in msp if e.dxftype() == "CIRCLE")
    assert holes == sorted([p["mount_hole_diameter"]] * 4 + [p["tie_hole_diameter"]] * 2), holes
    assert set(holes) <= set(DRILLS), holes
    # The window's corners are the arcs inside the outline's corner arcs.
    inner = [e.dxf.radius for e in msp if e.dxftype() == "ARC" and abs(e.dxf.center.x) < p["length"] / 2 - p["corner_radius"]]
    assert len(inner) == 4 and all(r >= END_MILL / 2 for r in inner), inner
    for d in set(holes):
        assert f"{d:g} mm" in notes, notes
    assert f"{END_MILL:g} mm end mill" in notes, notes


def refused(out, **overrides):
    try:
        export(out, **overrides)
    except SystemExit:
        return
    raise AssertionError(f"accepted {overrides}")


with tempfile.TemporaryDirectory() as tmp:
    check(Path(tmp) / "default")
    check(Path(tmp) / "long", length=80, window_length=40, mount_hole_diameter=2, tie_hole_spacing=30)
    refused(Path(tmp) / "x", mount_hole_diameter=2.5)
    refused(Path(tmp) / "y", window_corner_radius=1)
    refused(Path(tmp) / "z", window_width=2)
    print("plate.py: DXF outline, drills and end-mill corners match the parameters and the workflow")
