"""
The insulated bottle in its cup holder, clamped to the front edge of the
desk (refs/piece/01-bureau.jpg, 06-bureau-dessus.jpg).

The origin is on the bottle's axis, at the height of the worktop's top:
the desk's front edge is 4.5 cm behind it (+y). The bottle and the cup
are turned on a lathe from their profiles; the clamp is a plate in front
of the edge with a jaw above and below the worktop, and a white lever.
"""

import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import args, finish, lathe, reset, rounded_box  # noqa: E402

reset()

WORKTOP = 3.8  # thickness, cm
EDGE = 4.5  # from the bottle's axis to the desk's front edge
CUP_BOTTOM = -15.2  # inner floor of the cup, where the bottle stands

# A 500 ml bottle: straight body, a long round shoulder, a steel cap.
BODY = [
    (0.0, 0.0),
    (2.9, 0.0),
    (3.3, 0.15),
    (3.4, 0.6),
    (3.4, 16.0),
    (3.33, 17.6),
    (3.1, 19.0),
    (2.75, 20.4),
    (2.35, 21.7),
    (2.05, 22.7),
    (1.98, 23.3),
    (1.98, 23.6),
    (0.0, 23.6),
]
CAP = [
    (0.0, 23.4),
    (2.0, 23.4),
    (2.08, 23.55),
    (2.08, 26.55),
    (1.95, 26.9),
    (1.6, 27.0),
    (0.0, 27.0),
]
lathe("bottle", BODY, "blackSoft", location=(0, 0, CUP_BOTTOM))
lathe("cap", CAP, "#bcb8c0", location=(0, 0, CUP_BOTTOM), sharp=60)

# The cup: an open ring with a floor, its rim under the worktop.
RIM = -6.6
CUP = [
    (0.0, CUP_BOTTOM - 0.4),
    (3.95, CUP_BOTTOM - 0.4),
    (4.15, CUP_BOTTOM - 0.2),
    (4.15, RIM - 0.15),
    (4.05, RIM),
    (3.85, RIM),
    (3.75, RIM - 0.15),
    (3.75, CUP_BOTTOM + 0.1),
    (3.6, CUP_BOTTOM),
    (0.0, CUP_BOTTOM),
]
lathe("cup", CUP, "black", sharp=50)

# The clamp: a plate against the edge, a jaw above and one below the worktop.
plate_top, plate_bottom = 0.8, -12.0
rounded_box(
    "plate",
    (5.0, 0.6, plate_top - plate_bottom),
    "black",
    location=(0, EDGE - 0.3, (plate_top + plate_bottom) / 2),
    bevel=0.25,
)
for name, z in (("jaw-top", 0.35), ("jaw-bottom", -WORKTOP - 0.35)):
    rounded_box(name, (5.0, 4.2, 0.7), "black", location=(0, EDGE + 1.8, z), bevel=0.25)
rounded_box("lever", (1.4, 0.5, 2.6), "#ebe8e2", location=(0, EDGE + 2.4, 0.7 + 1.3), bevel=0.24)

_, preview = args()
finish("bottle", preview, {"three-quarter": (-35, 25), "front": (0, 12), "side": (-90, 8)})
