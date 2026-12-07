"""
The Xbox Series controller, black, lying on the desk.

The body is a cage drawn from the controller's outline seen from above,
taller at the top edge, its grips sloping down towards the player, then
smoothed with a subdivision surface. Sticks, d-pad and buttons are sat on
the curved top by casting down onto it.
"""

import math
import os
import sys

import bmesh

sys.path.insert(0, os.path.dirname(__file__))
from common import Surface, args, cylinder, finish, object_from_bmesh, reset, rounded_box, sphere, subdivide  # noqa: E402

reset()

# Right half of the outline, from the top edge's middle round the outside
# to the middle of the bottom edge, in cm. y grows towards the player.
HALF = [
    (0.0, 0.9),
    (1.6, 0.7),
    (3.6, 0.3),
    (5.4, 0.2),
    (6.7, 0.7),
    (7.5, 1.9),
    (7.9, 3.6),
    (7.9, 5.4),
    (7.6, 7.3),
    (7.0, 9.0),
    (6.0, 10.2),
    (4.8, 10.5),
    (3.8, 9.9),
    (3.1, 8.6),
    (2.3, 7.4),
    (1.2, 6.9),
    (0.0, 6.8),
]
OUTLINE = HALF + [(-x, y) for x, y in reversed(HALF[1:-1])]
# Centre of the outline: Blender y = CY - y, so the player's side is -y.
CY = 5.3


def to_blender(x, y):
    return x, CY - y


def grip(x, y):
    """0 on the body, 1 at the far end of a grip."""
    return max(0.0, min(1.0, (y - 4.5) / 5.5)) * max(0.0, min(1.0, (abs(x) - 1.5) / 3.0))


def top(x, y):
    # Highest across the top edge, sloping down along the grips.
    return 3.5 - 1.1 * grip(x, y) - 0.25 * max(0.0, min(1.0, (y - 5) / 2))


def bottom(x, y):
    # The body rides high; the grips reach down to the desk.
    return 1.3 - 1.3 * grip(x, y)


# Pairs of outline points joined across the top: three across the body,
# four across each grip (the left side mirrors them).
CUTS = [(5, 27), (6, 26), (7, 15), (8, 14), (9, 13), (10, 12)]

bm = bmesh.new()
lower = [bm.verts.new((*to_blender(x, y), bottom(x, y))) for x, y in OUTLINE]
upper = [bm.verts.new((*to_blender(x, y), top(x, y))) for x, y in OUTLINE]
n = len(OUTLINE)
for i in range(n):
    j = (i + 1) % n
    bm.faces.new((lower[i], lower[j], upper[j], upper[i]))
bm.faces.new(upper)
bottom_face = bm.faces.new(list(reversed(lower)))
# The top is concave between the grips: a subdivision surface creases a
# face like that. Cut it into strips across the body and the grips.
for a, b in CUTS[:2] + CUTS[2:] + [(n - a, n - b) for a, b in CUTS[2:]] + [(7, 25)]:
    bmesh.ops.connect_verts(bm, verts=[upper[a], upper[b]])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
top_faces = [f for f in bm.faces if all(v in set(upper) for v in f.verts)]
# Support loops: a shoulder round the top, a softer one underneath.
bmesh.ops.inset_region(bm, faces=top_faces, thickness=0.55, depth=0.35)
bmesh.ops.inset_region(bm, faces=[bottom_face], thickness=0.7, depth=0.15)
body = object_from_bmesh("body", bm, "black")
subdivide(body, 2)
surface = Surface(body)


def stick(name, x, y):
    """A thumbstick in its ring: shaft, concave cap with a raised rim."""
    bx, by = to_blender(x, y)
    ring = cylinder(f"{name}-ring", 1.45, 0.3, "black", segments=40, bevel=0.12)
    surface.place(ring, bx, by, lift=0.05)
    shaft = cylinder(f"{name}-shaft", 0.55, 1.1, "black", location=(0, 0, 0.55), segments=20)
    surface.place(shaft, bx, by)
    cap = cylinder(f"{name}-cap", 1.1, 0.45, "blackSoft", location=(0, 0, 1.25), segments=40, bevel=0.15)
    surface.place(cap, bx, by)


stick("left-stick", -3.3, 3.1)
stick("right-stick", 1.9, 5.6)

# D-pad in its dish.
dx, dy = to_blender(-1.9, 5.6)
dish = cylinder("dpad-dish", 1.35, 0.2, "blackSoft", segments=40, bevel=0.08)
surface.place(dish, dx, dy)
for angle in (0, math.pi / 2):
    arm = rounded_box("dpad", (2.3, 0.75, 0.35), "black", location=(0, 0, 0.25), rotation=(0, 0, angle), bevel=0.12)
    surface.place(arm, dx, dy)

# A, B, X, Y round a point on the right.
ax, ay = 3.4, 3.1
for label, ox, oy, colour in (
    ("A", 0, 1.05, "#3fb84a"),
    ("B", 1.05, 0, "#e0392f"),
    ("X", -1.05, 0, "#3a7fe0"),
    ("Y", 0, -1.05, "#f2c230"),
):
    button = sphere(f"button-{label}", 0.5, colour, scale=(1, 1, 0.6))
    surface.place(button, *to_blender(ax + ox, ay + oy), lift=0.05)

# The Xbox button, and view, share and menu.
guide = cylinder("guide", 0.62, 0.28, "#c9c5d1", segments=40, bevel=0.1)
surface.place(guide, *to_blender(0, 1.9), lift=0.02)
for gx, gy in ((-1.3, 3.5), (0, 4.1), (1.3, 3.5)):
    small = cylinder("small-button", 0.3, 0.25, "blackSoft", segments=20, bevel=0.06)
    surface.place(small, *to_blender(gx, gy))

# Bumpers along the top edge, triggers behind them.
for side in (-1, 1):
    rounded_box(
        "bumper",
        (3.4, 0.9, 0.75),
        "blackSoft",
        location=(side * 4.6, CY - 0.4, 2.45),
        rotation=(0, 0, side * -0.26),
        bevel=0.34,
    )
    rounded_box(
        "trigger",
        (2.0, 1.1, 1.3),
        "black",
        location=(side * 4.4, CY - 0.15, 1.45),
        rotation=(0.3, 0, side * -0.2),
        bevel=0.5,
    )

out, preview = args()
finish("controller", preview)
