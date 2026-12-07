"""
Tiplouf in crochet, the amigurumi Thibaut's girlfriend made for his
twentieth birthday (refs/piece/18-tiplouf.jpg, refs/models/tiplouf/).

Measured on the photo, for a plush 22 cm tall (57 px per cm): a head
12.8 cm wide, wider than the body (10 cm); flippers 6.5 cm long hanging
from the shoulders; a dark blue collar with two lobes under the beak;
two white dots on the belly; yellow feet with three black toe lines.

The head's colours follow the crochet: a dark blue cap over the top and
the back, its edge in spikes over the forehead; a light blue shield from
the forehead down to the beak; white cheeks and chin. The colour of
each face of a dense sphere is picked by its direction, which gives the
stepped edges of colour changes in crochet.

Origin: on the shelf, under the plush. Facing the room (-y).
"""

import math
import os
import sys

import bmesh
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(__file__))
from common import args, finish, lathe, material, object_from_bmesh, reset  # noqa: E402

reset()

DARK = "#1f4fae"
LIGHT = "#8cc6ea"
WHITE = "#ecebe6"
YELLOW = "#f5b41c"
BLACK = "#16151a"


def ellipsoid(name, centre, radii, tint, segments=(48, 24)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segments[0], v_segments=segments[1], radius=1)
    obj = object_from_bmesh(name, bm, tint)
    obj.data.transform(Matrix.LocRotScale(Vector(centre), None, Vector(radii)))
    return obj


def paint(obj, pick):
    """Sets each face's material from pick(unit direction from the centre)."""
    centre = sum((v.co for v in obj.data.vertices), Vector()) / len(obj.data.vertices)
    slots = {m.name: i for i, m in enumerate(obj.data.materials)}
    for poly in obj.data.polygons:
        direction = (poly.center - centre).normalized()
        tint = pick(direction)
        if tint not in slots:
            obj.data.materials.append(material(tint))
            slots[tint] = len(slots)
        poly.material_index = slots[tint]


def on_ellipsoid(centre, radii, azimuth, elevation):
    """Point and normal on an ellipsoid; azimuth 0 faces the room (-y)."""
    d = Vector((math.sin(azimuth) * math.cos(elevation), -math.cos(azimuth) * math.cos(elevation), math.sin(elevation)))
    point = Vector(centre) + Vector((d.x * radii[0], d.y * radii[1], d.z * radii[2]))
    normal = Vector((d.x / radii[0], d.y / radii[1], d.z / radii[2])).normalized()
    return point, normal


def stick_on(obj, point, normal, sink=0.0, roll_up=Vector((0, 0, 1))):
    """Moves obj (modelled around its origin, its face along +z) onto a surface."""
    rotation = normal.to_track_quat("Z", "Y").to_matrix().to_4x4()
    obj.data.transform(Matrix.Translation(point - normal * sink) @ rotation)


def smoothstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


# Body: an egg, a little narrower than the head.
BODY_C, BODY_R = (0, 0, 6.0), (5.1, 4.6, 5.4)
body = ellipsoid("body", BODY_C, BODY_R, LIGHT)

# Head.
HEAD_C, HEAD_R = (0, -0.3, 15.3), (6.4, 5.9, 5.9)
head = ellipsoid("head", HEAD_C, HEAD_R, WHITE, segments=(72, 36))


def head_colour(d):
    azimuth = math.atan2(d.x, -d.y)  # 0 at the front
    elevation = math.asin(max(-1, min(1, d.z)))
    side = abs(azimuth)
    # The dark cap: high over the face, lower round the back, with spikes
    # pointing down over the forehead.
    edge = 0.6 + 0.2 * smoothstep(0.5, 1.1, side) - 1.1 * smoothstep(1.4, 2.5, side)
    if side < 0.62:
        # Triangles pointing down, a gap between each.
        t = abs(((azimuth + 0.04) / 0.21) % 1 - 0.5) * 2  # 0 at a spike's tip
        edge -= 0.34 * max(0.0, 1 - t * 1.7)
    if elevation > edge:
        return DARK
    # The light shield, wide on the forehead, narrowing down to the beak.
    width = 0.12 + 0.6 * smoothstep(-0.25, 0.6, elevation)
    if elevation > -0.25 and side < width:
        return LIGHT
    return WHITE


paint(head, head_colour)

# Eyes: tall black ovals far apart, a white glint high on the outer side.
for side in (-1, 1):
    point, normal = on_ellipsoid(HEAD_C, HEAD_R, side * 0.74, 0.02)
    eye = ellipsoid(f"eye{side}", (0, 0, 0), (0.66, 1.35, 0.3), BLACK, segments=(24, 12))
    eye.data.transform(Matrix.Rotation(side * 0.3, 4, "Z"))  # tops leaning in
    stick_on(eye, point, normal, sink=0.1)
    point, normal = on_ellipsoid(HEAD_C, HEAD_R, side * 0.8, 0.13)
    glint = ellipsoid(f"glint{side}", (0, 0, 0), (0.3, 0.3, 0.12), WHITE, segments=(12, 8))
    stick_on(glint, point + normal * 0.2, normal)

# Beak: a short round cone, its tip turned down.
beak = lathe(
    "beak",
    [(0.0, 0.0), (1.8, 0.0), (1.75, 0.5), (1.45, 1.3), (0.95, 1.95), (0.4, 2.4), (0.0, 2.48)],
    YELLOW,
    segments=32,
    sharp=80,
)
point, normal = on_ellipsoid(HEAD_C, HEAD_R, 0.0, -0.52)
down = Matrix.Rotation(-0.55, 4, "X")
beak.data.transform(Matrix.Translation(point - normal * 0.5) @ normal.to_track_quat("Z", "Y").to_matrix().to_4x4() @ down)

# Collar: a dark blue ring round the neck, two lobes under the beak.
ring = ellipsoid("collar", (0, 0, 0), (1, 1, 1), DARK, segments=(48, 16))
ring.data.transform(Matrix.LocRotScale(Vector((0, 0.0, 10.3)), None, Vector((5.6, 5.1, 0.85))))
for side in (-1, 1):
    lobe = ellipsoid(f"lobe{side}", (0, 0, 0), (2.3, 1.45, 0.5), DARK, segments=(24, 12))
    point, normal = on_ellipsoid(BODY_C, BODY_R, side * 0.42, 0.62)
    tilt = Matrix.Rotation(side * 0.35, 4, "Z")
    lobe.data.transform(Matrix.Translation(point + normal * 0.35 + Vector((0, 0, 0.2))) @ normal.to_track_quat("Z", "Y").to_matrix().to_4x4() @ tilt)

# Flippers, hanging from the shoulders, tips out a little.
for side in (-1, 1):
    flipper = ellipsoid(f"flipper{side}", (0, 0, -3.1), (1.05, 0.6, 3.4), LIGHT, segments=(24, 16))
    flipper.data.transform(
        Matrix.Translation(Vector((side * 5.2, -0.4, 10.0))) @ Matrix.Rotation(side * -0.3, 4, "Y")
    )

# Two white dots on the belly.
for side in (-1, 1):
    point, normal = on_ellipsoid(BODY_C, BODY_R, side * 0.5, -0.1)
    dot = ellipsoid(f"dot{side}", (0, 0, 0), (1.05, 1.15, 0.25), WHITE, segments=(24, 12))
    stick_on(dot, point, normal, sink=0.1)

# Feet: yellow, pointing forward, three black toe lines over the front.
for side in (-1, 1):
    centre = Vector((side * 2.7, -2.9, 0.85))
    foot = ellipsoid(f"foot{side}", centre, (1.9, 2.3, 0.9), YELLOW, segments=(48, 24))

    def toes(d):
        if d.y > -0.3 or d.z < -0.2:
            return YELLOW
        for line in (-0.45, 0.0, 0.45):
            if abs(d.x - line) < 0.06:
                return BLACK
        return YELLOW

    paint(foot, toes)

_, preview = args()
finish("tiplouf", preview, {"front": (0, 12), "three-quarter": (-35, 20), "side": (-90, 8)})
