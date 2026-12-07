"""
IKEA LÅNESPELARE mug holder, black, clamped to the front edge of the desk.

Source: ikea.com product page and photos (article 40504065 / 90507844),
saved in refs/models/cup-holder/. Published: diameter 11 cm, height 9 to
10 cm, clamps a top up to 4.2 cm thick. Measured on the product photo
(43 px per cm): height 9.5 cm, walls 0.6 cm (a cup up to 9.8 cm fits),
a slot for a mug's handle 3 cm wide, its round end 5.7 cm under the
rim, 45 degrees round from the front. The steel clamp is fixed to the cup:
a flat tongue on the rim rests on the desk, an arm 3.8 cm lower carries
the screw, its round pad and a knurled knob.

Origin: the cup's axis, at the height of the worktop's top. The clamp
points to +y, where the desk's front edge touches the cup (5.5 cm).
"""

import math
import os
import sys

import bmesh
import bpy

sys.path.insert(0, os.path.dirname(__file__))
from common import _smooth_by_angle, args, cylinder, finish, lathe, object_from_bmesh, reset, rounded_box  # noqa: E402

reset()

OUTER, INNER = 5.5, 4.9
HEIGHT, FLOOR = 9.5, 1.0
WORKTOP = 3.8
WOOD = "black"
STEEL = "#a9a7ad"

cup = lathe(
    "cup",
    [
        (0.0, -HEIGHT),
        (OUTER - 0.25, -HEIGHT),
        (OUTER, -HEIGHT + 0.25),
        (OUTER, -0.12),
        (OUTER - 0.12, 0.0),
        (INNER + 0.12, 0.0),
        (INNER, -0.12),
        (INNER, -HEIGHT + FLOOR + 0.3),
        (INNER - 0.3, -HEIGHT + FLOOR),
        (0.0, -HEIGHT + FLOOR),
    ],
    WOOD,
    segments=64,
)

# The slot for a mug's handle: a box down from the rim and its round end,
# cut through the wall, facing front-right (away from the clamp, like on
# the product photo where the clamp is on the right and the slot front-left).
SLOT_WIDTH, SLOT_DEPTH = 3.0, 5.7
angle = math.radians(-47)
end_z = -SLOT_DEPTH + SLOT_WIDTH / 2
radial = (math.cos(angle), math.sin(angle))
centre = (radial[0] * (OUTER - 0.3), radial[1] * (OUTER - 0.3))
cutters = [
    rounded_box(
        "slot",
        (2.0, SLOT_WIDTH, 4.0 - end_z),
        WOOD,
        location=(centre[0], centre[1], (4.0 + end_z) / 2),
        rotation=(0, 0, angle),
        bevel=0.001,
        segments=1,
    ),
    cylinder(
        "slot-end",
        SLOT_WIDTH / 2,
        2.0,
        WOOD,
        location=(centre[0], centre[1], end_z),
        rotation=(0, math.pi / 2, angle),
        segments=40,
    ),
]
for cutter in cutters:
    mod = cup.modifiers.new("cut", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.solver = "EXACT"
    mod.object = cutter
    bpy.context.view_layer.objects.active = cup
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cutter)
_smooth_by_angle(cup, 35)

def bar(name, start, end, width, z_top, thickness, tint):
    """A flat steel bar along +y, its far end round, edges softened."""
    half = width / 2
    centre = end - half
    outline = [(-half, start), (half, start)]
    outline += [(half * math.cos(a), centre + half * math.sin(a)) for a in (math.pi * i / 16 for i in range(17))]
    bm = bmesh.new()
    face = bm.faces.new([bm.verts.new((x, y, z_top - thickness)) for x, y in outline])
    if face.normal.z > 0:
        face.normal_flip()
    extruded = bmesh.ops.extrude_face_region(bm, geom=[face])
    bmesh.ops.translate(bm, vec=(0, 0, thickness), verts=[v for v in extruded["geom"] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    obj = object_from_bmesh(name, bm, tint)
    mod = obj.modifiers.new("bevel", "BEVEL")
    mod.width = min(0.12, thickness / 3)
    mod.segments = 2
    mod.limit_method = "ANGLE"
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    _smooth_by_angle(obj, 40)
    return obj


# The clamp, steel, at +y, tight against the cup: the screw 1.1 cm out.
SCREW_Y = OUTER + 1.1
bar("tongue", INNER + 0.3, OUTER + 2.4, 2.4, 0.45, 0.45, STEEL)
bar("arm", OUTER - 0.4, OUTER + 2.2, 2.4, -WORKTOP - 0.8, 0.9, STEEL)
cylinder("pad", 0.95, 0.35, STEEL, location=(0, SCREW_Y, -WORKTOP - 0.275), segments=32, bevel=0.06)
cylinder("rubber", 0.85, 0.1, "black", location=(0, SCREW_Y, -WORKTOP - 0.05), segments=32)
cylinder("rod", 0.3, 3.0, STEEL, location=(0, SCREW_Y, -WORKTOP - 1.9), segments=16)
cylinder("knob", 0.9, 1.1, STEEL, location=(0, SCREW_Y, -WORKTOP - 2.55 - 0.15), segments=40, bevel=0.15)

_, preview = args()
finish("cup-holder", preview, {"product": (90, 14), "three-quarter": (-35, 30), "top": (0, 89)})
