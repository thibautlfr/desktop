"""
Element "Sand" Vincent Milou pro deck, 8.25 in (ELYXD00207), the graphic
a grey photo of a wall with a small colour print of Milou and his board.

Source: elementbrand.co.uk/8.25--sand-vincent-milou---skateboard-deck-ELYXD00207.html
(flat front and top renders saved in refs/models/deck-milou/). Published:
8.25 x 31.61 in, nose 6.985 in, tail 6.6 in (tip to the nearest truck
bolt), wheelbase 14 in, Element's pro shape. The outline was measured on
the flat render (1117 x 1396 px, the deck 306 x 1167 px: 31.48 in long
for 8.25 wide, the published length within 0.5 %): its width every few
millimetres from each tip, below. The nose is the wider end, at the top
of the render. Top ply: a blue stain with the Element logo, against the wall.
"""

import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from deck_builder import IN, build  # noqa: E402

NOSE = [0.118, 0.219, 0.297, 0.363, 0.415, 0.454, 0.48, 0.549, 0.601, 0.647, 0.722, 0.781, 0.82, 0.863, 0.889, 0.931, 0.954, 0.971, 0.974, 0.974, 0.98, 0.987, 0.993, 0.997, 1.0]
TAIL = [0.023, 0.19, 0.275, 0.343, 0.395, 0.431, 0.464, 0.526, 0.578, 0.621, 0.699, 0.745, 0.791, 0.824, 0.85, 0.895, 0.922, 0.941, 0.951, 0.961, 0.967, 0.977, 0.987, 0.997, 1.0]

# The kicks start bending 2.5 cm past the outer truck bolts, towards the tips.
build(
    "deck-milou",
    width=8.25 * IN,
    length=31.61 * IN,
    nose_kick=6.985 * IN - 2.5,
    tail_kick=6.6 * IN - 2.5,
    nose_profile=NOSE,
    tail_profile=TAIL,
    top="#356cb4",
    edge="#d8bd92",
)
