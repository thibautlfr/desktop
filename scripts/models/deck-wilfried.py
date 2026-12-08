"""
Supraw "Wilfried Family" deck, the Wilfried one: a yellow character in a
red beanie, his hands on his face, on blue, drawn in oil pastel.

Source: supraw.com/products/wilfried-family-skate-deck (the flat artwork of
each of the five decks; Wilfried's saved in refs/models/deck-wilfried/).
Published: 7-ply Canadian maple, 8.25 in. Supraw gives no length nor
truck holes: the length is measured on the flat artwork (2000 px, the
deck 510 x 1898 px, 3.72 times its width: 30.7 in), a near twin shape;
its width every few millimetres from each tip, below. The kicks are set
like the Element deck's, 15 cm from each tip. The top and rails: plain
maple, as on Supraw's photo of the five decks.
"""

import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from deck_builder import IN, build  # noqa: E402

NOSE = [0.035, 0.231, 0.294, 0.355, 0.406, 0.427, 0.482, 0.539, 0.59, 0.631, 0.72, 0.778, 0.829, 0.865, 0.896, 0.939, 0.963, 0.978, 0.986, 0.99, 0.996, 0.996, 0.996, 0.996, 0.996]
TAIL = [0.131, 0.21, 0.267, 0.329, 0.375, 0.404, 0.447, 0.512, 0.561, 0.602, 0.678, 0.729, 0.78, 0.816, 0.853, 0.898, 0.941, 0.965, 0.969, 0.98, 0.984, 0.992, 0.992, 0.992, 0.992]

build(
    "deck-wilfried",
    width=8.25 * IN,
    length=8.25 * IN * 1898 / 510,
    nose_kick=15.0,
    tail_kick=15.0,
    nose_profile=NOSE,
    tail_profile=TAIL,
    top="#dcc29a",
    edge="#d8bd92",
)
