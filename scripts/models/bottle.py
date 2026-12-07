"""
The insulated steel bottle, matte black, 500 ml, standing in the IKEA cup
holder (scripts/models/cup-holder.py).

Measured on refs/piece/01-bureau.jpg (refs/models/bottle/side.jpg),
against the common 500 ml size (6.8 cm wide, about 26 cm tall): a straight
body, a long shoulder that flows into the neck, and a long shoulder (4.8 cm)
into the neck, and a brushed steel cap two thirds as wide as the body,
its height 0.6 of its width.

Origin: the holder's axis, at the height of the worktop's top. The bottle
stands on the holder's floor, 8.5 cm lower, with room all round it.
"""

import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import args, finish, lathe, reset  # noqa: E402

reset()

FLOOR = -8.5  # the cup holder's floor
R, NECK = 3.4, 1.9
SHOULDER, NECK_TOP = 18.2, 23.0

# The shoulder eases out of the body and into the neck: vertical at both ends.
shoulder = [
    (NECK + (R - NECK) * (1 + math.cos(math.pi * t)) / 2, SHOULDER + (NECK_TOP - SHOULDER) * t)
    for t in (i / 14 for i in range(1, 15))
]
BODY = [(0.0, 0.0), (3.0, 0.0), (3.28, 0.12), (R, 0.5), (R, SHOULDER)] + shoulder + [(0.0, NECK_TOP)]
lathe("bottle", BODY, "blackSoft", location=(0, 0, FLOOR))

CAP = [
    (0.0, 23.0),
    (1.95, 23.0),
    (2.18, 23.04),
    (2.24, 23.12),
    (2.24, 25.4),
    (2.21, 25.6),
    (2.1, 25.72),
    (1.9, 25.76),
    (0.0, 25.76),
]
lathe("cap", CAP, "#a9a7ad", location=(0, 0, FLOOR), sharp=60)

_, preview = args()
finish("bottle", preview, {"side": (-90, 10), "three-quarter": (-35, 30)})
