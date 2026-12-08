"""
Shared helpers for the objects modelled in Blender (scripts/models/*.py).

A model script builds its object in centimetres, Blender axes (z up, the
side facing the room towards -y), then calls finish(): every object is
scaled to metres, given a UV map, and exported to public/models/<name>.glb.
Each material is named after a palette role or a hex colour: the scene
dresses it like any other part (src/scene/Model.tsx).

  node scripts/model.mjs controller             # export
  node scripts/model.mjs controller --preview   # export + close-up renders
"""

import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

# Colours of the palette roles, for the preview renders only.
ROLES = {"black": "#2a2730", "blackSoft": "#45404f", "metal": "#6c6578", "laptop": "#d8d4df"}


def args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    out = argv[0]
    preview = argv[1] if len(argv) > 1 else None
    return out, preview


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def linear(hex_color):
    h = hex_color.lstrip("#")
    srgb = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb] + [1]


_materials = {}


def material(tint):
    if tint not in _materials:
        m = bpy.data.materials.new(tint)
        m.use_nodes = True
        bsdf = m.node_tree.nodes["Principled BSDF"]
        bsdf.inputs["Base Color"].default_value = linear(ROLES.get(tint, tint))
        bsdf.inputs["Roughness"].default_value = 0.55
        _materials[tint] = m
    return _materials[tint]


def object_from_bmesh(name, bm, tint, smooth=True):
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(material(tint))
    for poly in mesh.polygons:
        poly.use_smooth = smooth
    return obj


def subdivide(obj, levels=3):
    """Smooth a cage with a subdivision surface, applied."""
    mod = obj.modifiers.new("subsurf", "SUBSURF")
    mod.levels = levels
    mod.render_levels = levels
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    for poly in obj.data.polygons:
        poly.use_smooth = True


def rounded_box(name, size, tint, location=(0, 0, 0), rotation=(0, 0, 0), bevel=0.2, segments=3):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bm.verts.ensure_lookup_table()
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    obj = object_from_bmesh(name, bm, tint)
    mod = obj.modifiers.new("bevel", "BEVEL")
    mod.width = bevel
    mod.segments = segments
    mod.limit_method = "NONE"
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    obj.data.transform(Matrix.LocRotScale(Vector(location), _euler(rotation), None))
    return obj


def cylinder(name, radius, depth, tint, location=(0, 0, 0), rotation=(0, 0, 0), segments=32, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=segments, radius1=radius, radius2=radius, depth=depth)
    obj = object_from_bmesh(name, bm, tint, smooth=False)
    if bevel:
        mod = obj.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        mod.limit_method = "ANGLE"
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
    _smooth_by_angle(obj)
    obj.data.transform(Matrix.LocRotScale(Vector(location), _euler(rotation), None))
    return obj


def lathe(name, profile, tint, segments=48, location=(0, 0, 0), sharp=40):
    """Spins a profile of (radius, z) points round the z axis, like a lathe."""
    bm = bmesh.new()
    verts = [bm.verts.new((r, 0, z)) for r, z in profile]
    for a, b in zip(verts, verts[1:]):
        bm.edges.new((a, b))
    bmesh.ops.spin(
        bm, geom=bm.verts[:] + bm.edges[:], angle=math.tau, steps=segments, axis=(0, 0, 1), cent=(0, 0, 0)
    )
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-4)
    # The spin leaves the faces looking inward: the bake would light the inside.
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    obj = object_from_bmesh(name, bm, tint)
    _smooth_by_angle(obj, sharp)
    obj.data.transform(Matrix.Translation(Vector(location)))
    return obj


def sphere(name, radius, tint, location=(0, 0, 0), scale=(1, 1, 1)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=radius)
    obj = object_from_bmesh(name, bm, tint)
    obj.data.transform(Matrix.LocRotScale(Vector(location), None, Vector(scale)))
    return obj


def _euler(rotation):
    from mathutils import Euler

    return Euler(rotation).to_quaternion()


def _smooth_by_angle(obj, angle=40):
    mesh = obj.data
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    bm = bmesh.new()
    bm.from_mesh(mesh)
    for e in bm.edges:
        if len(e.link_faces) == 2 and e.calc_face_angle() > math.radians(angle):
            e.smooth = False
    bm.to_mesh(mesh)
    bm.free()


class Surface:
    """Casts down onto an object to sit details on its curved top."""

    def __init__(self, obj):
        self.tree = BVHTree.FromObject(obj, bpy.context.evaluated_depsgraph_get())

    def at(self, x, y):
        hit, normal, _, _ = self.tree.ray_cast(Vector((x, y, 50)), Vector((0, 0, -1)))
        return hit, normal

    def place(self, obj, x, y, lift=0.0):
        """Moves obj (modelled around its origin, z up) onto the surface at (x, y)."""
        hit, normal = self.at(x, y)
        rotation = Vector((0, 0, 1)).rotation_difference(normal).to_matrix().to_4x4()
        obj.data.transform(Matrix.Translation(hit + normal * lift) @ rotation)
        return hit


def finish(name, preview_dir=None, views=None, before_preview=None):
    """
    Scales to metres, unwraps, exports, and renders the previews. An object
    that already has a UV map keeps it: its texture is laid out on it (a
    skate deck's graphic). before_preview runs after the export, to dress
    the previews with what must not go into the file (a reference image).
    """
    objects = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    for o in objects:
        o.data.transform(Matrix.Scale(0.01, 4))
    # A texture map, so the bake's light map lands on the second UV channel.
    unwrap = [o for o in objects if not o.data.uv_layers]
    if unwrap:
        for o in objects:
            o.select_set(o in unwrap)
        bpy.context.view_layer.objects.active = unwrap[0]
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.01)
        bpy.ops.object.mode_set(mode="OBJECT")
    for o in objects:
        o.select_set(True)
    out, _ = args()
    os.makedirs(os.path.dirname(out), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=out,
        export_format="GLB",
        export_apply=True,
        export_materials="EXPORT",
        export_draco_mesh_compression_enable=True,
    )
    tris = sum(len(p.vertices) - 2 for o in objects for p in o.data.polygons)
    print(f"[model] wrote {out}: {len(objects)} objects, {tris} triangles")
    if preview_dir:
        if before_preview:
            before_preview()
        render_previews(name, preview_dir, views or DEFAULT_VIEWS)


# Camera directions for the close-ups: (azimuth, elevation) in degrees,
# azimuth 0 looking from the room side (-y).
DEFAULT_VIEWS = {"three-quarter": (-35, 35), "top": (0, 89), "side": (-90, 8)}


def render_previews(name, folder, views):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 64
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 900
    scene.render.resolution_y = 700
    scene.view_settings.view_transform = "Standard"
    world = bpy.data.worlds.new("studio")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = linear("#d9d4cc")
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.8
    scene.world = world
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.data.energy = 3.5
    sun.data.angle = math.radians(10)
    sun.rotation_euler = (math.radians(40), 0, math.radians(-30))
    scene.collection.objects.link(sun)
    meshes = [o for o in scene.objects if o.type == "MESH"]
    lo = Vector((min(v[i] for o in meshes for v in o.bound_box) for i in range(3)))
    hi = Vector((max(v[i] for o in meshes for v in o.bound_box) for i in range(3)))
    # Ground under the lowest point, to see the object sit.
    bpy.ops.mesh.primitive_plane_add(size=2, location=(0, 0, lo.z))
    bpy.context.object.data.materials.append(material("#b98a5e"))
    center = (lo + hi) / 2
    radius = (hi - lo).length / 2
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = radius * 2.6
    scene.collection.objects.link(cam)
    scene.camera = cam
    os.makedirs(folder, exist_ok=True)
    for label, (azimuth, elevation) in views.items():
        a, e = math.radians(azimuth), math.radians(elevation)
        direction = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
        cam.location = center + direction * radius * 6
        cam.rotation_euler = (-direction).to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = os.path.join(folder, f"{name}-{label}.png")
        bpy.ops.render.render(write_still=True)
        print(f"[model] preview {scene.render.filepath}")
