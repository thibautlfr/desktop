"""
Builds a popsicle skate deck, hung on a wall: the helper behind
scripts/models/deck-*.py, one script per real deck.

A deck is a 7-ply maple board, flat between the trucks, its nose and tail
kicked up, and dished across its width (the concave). It is built as one
closed tube: every row across the deck is a flat loop (the graphic side,
a round rail, the top side, the other rail) set on a centreline that bends
up into the kicks. The rows are dense at the tips, where the outline turns
fast; there the loop shrinks to a point, which rounds the tip like the
real rails.

Typical figures, where the maker publishes none:
- 7 plies of about 1.6 mm: 1.1 cm thick;
- medium concave: 0.375 in (0.95 cm) from the middle to the rails
  (evo.com, Girl Mike Mo 3D OG 8.0, the one listing giving a figure);
- kicks of about 20 degrees, the bend starting where the trucks' base
  plates end, about 2.5 cm past the outer bolts, eased over 10 cm.

Hung on the wall the graphic faces the room (-y), so the kicks bend
towards the wall (+y). Origin: the middle of the deck's length, on the
graphic side's centre line; z up along the deck, nose up.

The graphic side carries its own UV map, the flat print laid over it:
u across, v down the length (1 at the nose tip), so the page lays the
artwork on it (src/data/decks.ts). Its material is named "graphic".
"""

import math
import os

import bmesh
import bpy

from common import args, finish, linear, material, reset

IN = 2.54

THICKNESS = 1.1
CONCAVE = 0.95
KICK = math.radians(20)
BEND = 10.0
RAIL_SEGMENTS = 6
ACROSS = 16
ROWS = 140

# Width of the outline at a distance from the tip, as fractions of the
# length and of the width (the F of the profiles measured on the artwork).
F = [0, .0025, .005, .0075, .01, .0125, .015, .02, .025, .03, .04, .05, .06, .07, .08, .1, .12, .14, .16, .18, .2, .25, .3, .4, .5]


def _interp(xs, ys, x):
    if x >= xs[-1]:
        return ys[-1]
    for i in range(1, len(xs)):
        if x <= xs[i]:
            t = (x - xs[i - 1]) / (xs[i] - xs[i - 1])
            return ys[i - 1] + t * (ys[i] - ys[i - 1])
    return ys[-1]


def build(name, width, length, nose_kick, tail_kick, nose_profile, tail_profile, top, edge):
    """
    width, length: the flat print's size (cm). nose_kick, tail_kick: from
    each tip to where its kick starts bending (cm). The profiles: the
    outline's width at the distances F, as measured from that tip.
    top, edge: the tints of the top ply and of the rails.
    """
    reset()
    nose_profile = [0.0] + list(nose_profile[1:])
    tail_profile = [0.0] + list(tail_profile[1:])

    def half_width(s):
        from_nose, from_tail = s, length - s
        if from_nose < from_tail:
            return width / 2 * _interp(F, nose_profile, from_nose / length)
        return width / 2 * _interp(F, tail_profile, from_tail / length)

    flat_top = length / 2 - nose_kick  # z where the nose kick starts
    flat_bottom = tail_kick - length / 2

    def centreline(s):
        """Point (y, z) at arc length s from the nose tip, and the grip side's normal."""
        if nose_kick <= s <= length - tail_kick:
            return 0.0, length / 2 - s, (1.0, 0.0)
        nose = s < nose_kick
        e = nose_kick - s if nose else s - (length - tail_kick)
        if e <= BEND * KICK:
            phi = e / BEND
            along, up = BEND * math.sin(phi), BEND * (1 - math.cos(phi))
        else:
            phi = KICK
            rest = e - BEND * KICK
            along = BEND * math.sin(KICK) + rest * math.cos(KICK)
            up = BEND * (1 - math.cos(KICK)) + rest * math.sin(KICK)
        if nose:
            return up, flat_top + along, (math.cos(phi), -math.sin(phi))
        return up, flat_bottom - along, (math.cos(phi), math.sin(phi))

    # Arc lengths of the rows: tight at both tips.
    rows = [length / 2 * (1 - math.cos(math.pi * i / ROWS)) for i in range(ROWS + 1)]
    rail = THICKNESS / 2

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    grid = []
    uvs = []
    # Loop: graphic side (-x to +x), rail, top side (+x to -x), rail.
    for s in rows:
        hw = half_width(s)
        r = min(rail, hw)
        h = hw - r
        y0, z0, (ny, nz) = centreline(s)
        loop = []
        loop_uv = []
        for j in range(ACROSS + 1):
            a = -1 + 2 * j / ACROSS
            loop.append((a * h, rail - r))
            loop_uv.append((0.5 + a * hw / width, 1 - s / length))
        for k in range(1, RAIL_SEGMENTS):
            t = -math.pi / 2 + math.pi * k / RAIL_SEGMENTS
            loop.append((h + r * math.cos(t), rail + r * math.sin(t)))
            loop_uv.append((0.5 + hw / width, 1 - s / length))
        for j in range(ACROSS + 1):
            a = 1 - 2 * j / ACROSS
            loop.append((a * h, rail + r))
            loop_uv.append((0.5 + a * hw / width, 1 - s / length))
        for k in range(1, RAIL_SEGMENTS):
            t = math.pi / 2 + math.pi * k / RAIL_SEGMENTS
            loop.append((-h + r * math.cos(t), rail + r * math.sin(t)))
            loop_uv.append((0.5 - hw / width, 1 - s / length))
        verts = []
        for x, n in loop:
            # The concave: the rails stand higher than the middle.
            n += CONCAVE * min(1.0, (x / (width / 2 - rail)) ** 2)
            verts.append(bm.verts.new((x, y0 + n * ny, z0 + n * nz)))
        grid.append(verts)
        uvs.append(loop_uv)

    count = len(grid[0])
    graphic, edge_mat, top_mat = 0, 1, 2

    def kind(j):
        if j < ACROSS:
            return graphic
        if ACROSS + RAIL_SEGMENTS <= j < 2 * ACROSS + RAIL_SEGMENTS:
            return top_mat
        return edge_mat

    for i in range(ROWS):
        for j in range(count):
            k = (j + 1) % count
            quad = [grid[i][j], grid[i][k], grid[i + 1][k], grid[i + 1][j]]
            corners = [uvs[i][j], uvs[i][k], uvs[i + 1][k], uvs[i + 1][j]]
            # The tips collapse to a point: drop what folds to nothing there.
            if len({v.co.to_tuple(5) for v in quad}) < 3:
                continue
            face = bm.faces.new(quad)
            face.material_index = kind(j)
            for loop, uv in zip(face.loops, corners):
                loop[uv_layer].uv = uv
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    print_material = bpy.data.materials.new("graphic")
    print_material.use_nodes = True
    print_material.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = linear("#ffffff")
    for m in (print_material, material(edge), material(top)):
        mesh.materials.append(m)
    for poly in mesh.polygons:
        poly.use_smooth = True

    def dress_preview():
        """The artwork on the graphic side, for the comparison only."""
        ref = os.path.join("refs/models", name, "front.png")
        if not os.path.exists(ref):
            return
        nodes = print_material.node_tree.nodes
        image = nodes.new("ShaderNodeTexImage")
        image.image = bpy.data.images.load(os.path.abspath(ref))
        image.extension = "EXTEND"
        print_material.node_tree.links.new(image.outputs["Color"], nodes["Principled BSDF"].inputs["Base Color"])
        nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.4

    _, preview = args()
    views = {"front": (0, 0), "side": (-90, 0), "three-quarter": (-40, 20), "back": (180, 0)}
    finish(name, preview, views, dress_preview)
