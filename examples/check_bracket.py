"""Checks that bracket.py's named parameters change its exports (F-006-T03).

Run `python check_bracket.py` with build123d installed. It writes two runs to a temporary folder, reads the STL and
3MF back as meshes and compares their bounding boxes and the two hole centres with what the parameters say.
"""

import struct
import tempfile
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

from bracket import PARAMETERS, export


def stl_vertices(path):
    data = path.read_bytes()
    if data[:5] == b"solid" and b"facet" in data[:300]:
        return [tuple(map(float, line.split()[1:4])) for line in data.decode().splitlines() if line.strip().startswith("vertex")]
    count = struct.unpack("<I", data[80:84])[0]
    return [struct.unpack("<3f", data[84 + 50 * i + 12 + 12 * j : 84 + 50 * i + 24 + 12 * j]) for i in range(count) for j in range(3)]


def threemf_vertices(path):
    with zipfile.ZipFile(path) as z:
        model = next(n for n in z.namelist() if n.endswith(".model"))
        root = ET.fromstring(z.read(model))
    return [(float(v.get("x")), float(v.get("y")), float(v.get("z"))) for v in root.iter() if v.tag.endswith("}vertex")]


def bbox(points):
    return [max(p[i] for p in points) - min(p[i] for p in points) for i in range(3)]


def hole_xs(points, thickness, hole_diameter):
    # Hole wall vertices lie off the box's outer faces: x of those vertices, grouped into the two holes.
    xs = sorted({round(p[0], 3) for p in points if abs(p[1]) < hole_diameter / 2 + 1e-3})
    half = (min(points)[0] + max(points)[0]) / 2
    left = [x for x in xs if x < half]
    right = [x for x in xs if x > half]
    return (min(left), max(left)), (min(right), max(right))


def check(out, **overrides):
    params = {**PARAMETERS, **overrides}
    export(out, **overrides)
    expected = [params["length"], params["width"], params["thickness"]]
    for name, points in (("stl", stl_vertices(out / "bracket.stl")), ("3mf", threemf_vertices(out / "bracket.3mf"))):
        got = bbox(points)
        assert all(abs(g - e) < 1e-3 for g, e in zip(got, expected)), (name, got, expected)
        # Each hole's wall spans its centre +- radius along x (a polygonal circle reaches the radius at its vertices).
        (l0, l1), (r0, r1) = hole_xs([p for p in points if abs(p[2]) < params["thickness"] / 2 + 1e-3], params["thickness"], params["hole_diameter"])
        centre = params["length"] / 4
        assert abs((l0 + l1) / 2 + centre) < 0.05 and abs((r0 + r1) / 2 - centre) < 0.05, (name, l0, l1, r0, r1, centre)
        assert abs((l1 - l0) - params["hole_diameter"]) < 0.05, (name, l1 - l0, params["hole_diameter"])
    assert (out / "bracket.step").stat().st_size > 0
    return expected


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        base = check(Path(tmp) / "base")
        changed = check(Path(tmp) / "changed", length=60.0, thickness=4.0, hole_diameter=5.0)
        assert base != changed
        print("ok", base, changed)
