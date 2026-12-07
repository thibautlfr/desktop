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
from common import Surface, args, cylinder, finish, object_from_bmesh, reset, rounded_box, subdivide  # noqa: E402

reset()

# Right half of the outline, from the top edge's middle round the outside
# to the middle of the bottom edge, in cm, measured on a photo of the
# Series controller (refs/piece/17-manette-xbox.png): a nearly straight
# top edge, the widest point a third of the way down, long grips, the
# arch between them reaching three quarters of the way up.
HALF = [
    (0.0, 0.35),
    (2.0, 0.25),
    (4.0, 0.25),
    (5.6, 0.45),
    (6.8, 1.2),
    (7.5, 2.5),
    (7.75, 3.8),
    (7.6, 5.4),
    (7.2, 7.0),
    (6.7, 8.6),
    (6.0, 9.9),
    (5.0, 10.45),
    (3.9, 10.25),
    (3.1, 9.4),
    (2.4, 8.5),
    (1.3, 8.0),
    (0.0, 7.85),
]
OUTLINE = HALF + [(-x, y) for x, y in reversed(HALF[1:-1])]
# Centre of the outline: Blender y = CY - y, so the player's side is -y.
CY = 5.3


def to_blender(x, y):
    return x, CY - y


def grip(x, y):
    """0 on the body, 1 at the far end of a grip."""
    return max(0.0, min(1.0, (y - 5.0) / 5.4)) * max(0.0, min(1.0, (abs(x) - 1.2) / 3.0))


def top(x, y):
    # Highest across the top edge, sloping down along the grips.
    return 3.5 - 1.1 * grip(x, y) - 0.25 * max(0.0, min(1.0, (y - 5) / 2))


def bottom(x, y):
    # The body rides high; the grips reach down to the desk.
    return 1.3 - 1.3 * grip(x, y)


# Pairs of outline points joined across the top: across the body, then
# across each grip (the left side mirrors them).
CUTS = [(4, 28), (5, 27), (6, 26), (7, 15), (8, 14), (9, 13), (10, 12)]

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
for a, b in CUTS + [(n - a, n - b) for a, b in CUTS[3:]] + [(7, 25)]:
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
    """A thumbstick in its ring: a short shaft, a wide concave cap."""
    bx, by = to_blender(x, y)
    ring = cylinder(f"{name}-ring", 1.4, 0.3, "black", segments=40, bevel=0.12)
    surface.place(ring, bx, by, lift=0.02)
    shaft = cylinder(f"{name}-shaft", 0.5, 0.7, "black", location=(0, 0, 0.35), segments=20)
    surface.place(shaft, bx, by)
    cap = cylinder(f"{name}-cap", 1.08, 0.36, "black", location=(0, 0, 0.85), segments=40, bevel=0.14)
    surface.place(cap, bx, by)
    dip = cylinder(f"{name}-dip", 0.78, 0.04, "blackSoft", location=(0, 0, 1.04), segments=32)
    surface.place(dip, bx, by)


# Positions measured on the photo.
stick("left-stick", -3.7, 3.9)
stick("right-stick", 1.7, 6.3)

# The hybrid d-pad: a faceted cross in a round dish.
dx, dy = to_blender(-1.6, 6.2)
dish = cylinder("dpad-dish", 1.25, 0.2, "blackSoft", segments=40, bevel=0.08)
surface.place(dish, dx, dy)
for angle in (0, math.pi / 2):
    arm = rounded_box("dpad", (2.0, 0.66, 0.3), "black", location=(0, 0, 0.22), rotation=(0, 0, angle), bevel=0.1)
    surface.place(arm, dx, dy)

# A, B, X, Y: dark buttons, their letters in colour (a coloured dot here).
ax, ay = 3.8, 4.0
for label, ox, oy, colour in (
    ("A", 0, 1.15, "#4cb050"),
    ("B", 1.15, 0, "#d8443a"),
    ("X", -1.15, 0, "#3f7fd4"),
    ("Y", 0, -1.15, "#e8c43c"),
):
    bx, by = to_blender(ax + ox, ay + oy)
    button = cylinder(f"button-{label}", 0.5, 0.36, "blackSoft", location=(0, 0, 0.12), segments=28, bevel=0.14)
    surface.place(button, bx, by)
    letter = cylinder(f"letter-{label}", 0.22, 0.04, colour, location=(0, 0, 0.31), segments=20)
    surface.place(letter, bx, by)

# The Xbox button near the top edge, its logo light; view, share, menu.
guide = cylinder("guide", 0.62, 0.26, "blackSoft", segments=40, bevel=0.1)
surface.place(guide, *to_blender(0, 1.5), lift=0.02)
logo = cylinder("logo", 0.36, 0.04, "#bdb9c4", location=(0, 0, 0.15), segments=28)
surface.place(logo, *to_blender(0, 1.5), lift=0.02)
for gx, gy in ((-1.4, 3.6), (0, 4.5), (1.4, 3.6)):
    small = cylinder("small-button", 0.28, 0.22, "blackSoft", segments=20, bevel=0.06)
    surface.place(small, *to_blender(gx, gy))

# Bumpers along the top edge, triggers behind them.
for side in (-1, 1):
    rounded_box(
        "bumper",
        (3.6, 0.75, 0.62),
        "blackSoft",
        location=(side * 4.6, CY - 0.75, 2.6),
        rotation=(0, 0, side * -0.18),
        bevel=0.28,
    )
    rounded_box(
        "trigger",
        (2.0, 1.1, 1.3),
        "black",
        location=(side * 4.3, CY - 0.75, 1.6),
        rotation=(0.3, 0, side * -0.2),
        bevel=0.5,
    )

out, preview = args()
finish("controller", preview)
