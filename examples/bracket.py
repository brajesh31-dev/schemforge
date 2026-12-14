"""An invented parametric part (F-006-T01): a flat bracket with two screw holes.

The named parameters (millimetres) are the part's `model.parameters` in part.json. Run
`python bracket.py <out-folder> [name=value ...]` to write bracket.stl, bracket.3mf and bracket.step;
`uploadModel` then stores them by hash as a new part revision.
"""

import sys
from pathlib import Path

from build123d import Box, Cylinder, Mesher, Pos, export_step, export_stl

PARAMETERS = {"length": 40.0, "width": 12.0, "thickness": 3.0, "hole_diameter": 3.4}


def build(length, width, thickness, hole_diameter):
    part = Box(length, width, thickness)
    for x in (-length / 4, length / 4):
        part -= Pos(x, 0, 0) * Cylinder(hole_diameter / 2, thickness)
    return part


def export(out: Path, **overrides):
    unknown = set(overrides) - set(PARAMETERS)
    if unknown:
        raise SystemExit(f"unknown parameter(s): {', '.join(sorted(unknown))}")
    part = build(**{**PARAMETERS, **overrides})
    out.mkdir(parents=True, exist_ok=True)
    export_stl(part, str(out / "bracket.stl"))
    export_step(part, str(out / "bracket.step"))
    mesher = Mesher()
    mesher.add_shape(part)
    mesher.write(str(out / "bracket.3mf"))


if __name__ == "__main__":
    export(Path(sys.argv[1]), **{k: float(v) for k, v in (a.split("=") for a in sys.argv[2:])})
