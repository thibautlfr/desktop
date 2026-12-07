"""
Bakes the room's light in Blender (run by scripts/bake.mjs).

    Blender -b --factory-startup -P scripts/bake.py -- bake/scene.glb public/bake

In: the room exported by the page, one mesh per part, each with its glTF
extras (tint, albedo, glow, live, cull, map).
Out: room.glb (the parts with a second UV set, the lightmap's) and
lightmap.webp (light only, no colour: the page multiplies it with the
palette, so palettes keep working on the baked room).

Light only means a DIFFUSE bake without its colour pass: direct and
indirect light as they reach each surface, with the soft shadows, the
contact shadows and the colour that bounces off the walls.
"""

import math
import os
import sys
import time

import bmesh
import bpy
import numpy as np
from mathutils import Vector

ARGS = sys.argv[sys.argv.index("--") + 1 :]
SOURCE, OUT = ARGS[0], ARGS[1]
SIZE = int(os.environ.get("BAKE_SIZE", 4096))
SAMPLES = int(os.environ.get("BAKE_SAMPLES", 512))

# Light is stored divided by this (see LIGHT_RANGE in BakedRoom.tsx).
LIGHT_RANGE = 2.0
# Overall brightness of the bake: lit white wall near 1.
EXPOSURE = 1.0

# Walls get fewer texels than objects: their light is smooth. The floor
# keeps its full share, for the contact shadows under the furniture.
BIG = {"wallBack", "wallRight", "slab", "wallCap"}
BIG_SCALE = 0.5
# Gap between UV islands, as a fraction of the map: light never bleeds
# from one part onto another.
ISLAND_MARGIN = 0.0015


def log(*parts):
    print("[bake]", *parts, flush=True)


def three_to_blender(v):
    """three is y-up, Blender z-up: (x, y, z) -> (x, -z, y)."""
    return Vector((v[0], -v[2], v[1]))


def linear(hex_color):
    h = hex_color.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


# --- Scene -------------------------------------------------------------------

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SOURCE)
scene = bpy.context.scene
parts = [o for o in scene.objects if o.type == "MESH"]
log(f"{len(parts)} parts")

scene.render.engine = "CYCLES"
# BAKE_DEVICE=CPU when Metal cannot compile its kernels (it crashes Blender).
try:
    if os.environ.get("BAKE_DEVICE", "GPU") != "GPU":
        raise RuntimeError("CPU asked")
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    # The GPU only: with the CPU too, the bake takes every core and the
    # whole Mac slows down while it runs.
    for device in prefs.devices:
        device.use = device.type != "CPU"
    scene.cycles.device = "GPU"
    log("GPU:", ", ".join(d.name for d in prefs.devices if d.use))
except Exception as error:  # noqa: BLE001
    log("GPU unavailable, baking on CPU:", error)
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 6
scene.cycles.diffuse_bounces = 4
scene.cycles.glossy_bounces = 1
scene.cycles.caustics_reflective = False
scene.cycles.caustics_refractive = False


def is_baked(o):
    return not (o.get("glow") or o.get("live"))


baked = [o for o in parts if is_baked(o)]

# --- Materials: the palette's colours, so light bounces in colour --------------

EMISSION = {
    # The monitor shows the portfolio: a mostly white page.
    "screenOff": ("#f5ede0", 1.2),
    "lightbarGlow": (None, 6.0),
    "screenGlow": (None, 3.0),
}
materials = {}


def material_for(o):
    tint, albedo, glow = o.get("tint", ""), o.get("albedo", "#ffffff"), bool(o.get("glow"))
    key = (albedo, glow, tint if glow else "")
    if key in materials:
        return materials[key]
    mat = bpy.data.materials.new(f"{tint}-{albedo}")
    tree = mat.node_tree if mat.node_tree else None
    if tree is None:
        mat.use_nodes = True
        tree = mat.node_tree
    bsdf = tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*linear(albedo), 1)
    bsdf.inputs["Roughness"].default_value = 0.8
    if glow:
        color, strength = EMISSION.get(tint, (None, 1.0))
        bsdf.inputs["Emission Color"].default_value = (*linear(color or albedo), 1)
        bsdf.inputs["Emission Strength"].default_value = strength
    materials[key] = mat
    return mat


for o in parts:
    o.data.materials.clear()
    o.data.materials.append(material_for(o))

# --- Light -------------------------------------------------------------------


def add_sun(name, from_three, strength, color, angle):
    light = bpy.data.lights.new(name, "SUN")
    light.energy = strength
    light.color = linear(color)
    light.angle = angle
    obj = bpy.data.objects.new(name, light)
    scene.collection.objects.link(obj)
    toward = -three_to_blender(from_three).normalized()
    obj.rotation_euler = toward.to_track_quat("-Z", "Y").to_euler()
    return obj


# Key light from the front left, the side the camera looks from: soft
# shadows thrown onto the two walls.
add_sun("Sun", (-3, 6.5, 3.5), 2.5, "#fff0dc", math.radians(9))
# A faint pink fill from the right, to open the shadows.
add_sun("Fill", (4, 2.5, 5), 0.35, "#ffe6f0", math.radians(30))

# Sky: warm ivory above, the oak floor's tone below.
world = bpy.data.worlds.new("Sky")
scene.world = world
world.use_nodes = True
nodes, links = world.node_tree.nodes, world.node_tree.links
background = nodes["Background"]
background.inputs["Strength"].default_value = 0.5
coords = nodes.new("ShaderNodeTexCoord")
split = nodes.new("ShaderNodeSeparateXYZ")
ramp = nodes.new("ShaderNodeValToRGB")
mapping = nodes.new("ShaderNodeMapRange")
mapping.inputs["From Min"].default_value = -1
mapping.inputs["From Max"].default_value = 1
links.new(coords.outputs["Generated"], split.inputs["Vector"])
links.new(split.outputs["Z"], mapping.inputs["Value"])
links.new(mapping.outputs["Result"], ramp.inputs["Fac"])
ramp.color_ramp.elements[0].position = 0.42
ramp.color_ramp.elements[0].color = (*linear("#c9a27a"), 1)
ramp.color_ramp.elements[1].position = 0.62
ramp.color_ramp.elements[1].color = (*linear("#f5ede0"), 1)
links.new(ramp.outputs["Color"], background.inputs["Color"])

# The lightbar washes the desk below the monitor, warm, tilted forward.
lightbar = next((o for o in parts if o.get("tint") == "lightbarGlow"), None)
if lightbar:
    corners = [lightbar.matrix_world @ Vector(c) for c in lightbar.bound_box]
    centre = sum(corners, Vector()) / 8
    area = bpy.data.lights.new("Lightbar", "AREA")
    area.shape = "RECTANGLE"
    area.size, area.size_y = 0.42, 0.03
    area.energy = 14
    area.color = linear("#ffe2b0")
    obj = bpy.data.objects.new("Lightbar", area)
    scene.collection.objects.link(obj)
    obj.location = centre + Vector((0, -0.02, -0.01))
    obj.rotation_euler = Vector((0, -0.6, -1)).normalized().to_track_quat("-Z", "Y").to_euler()

# --- Which faces can ever be seen ----------------------------------------------
# The camera only turns a little around the corner and always looks down:
# faces turned away from every allowed view (wall backs, undersides) need
# no light and are dropped from the export.

views = []
for azimuth in np.linspace(-math.pi / 4 - 0.45, -math.pi / 4 + 0.45, 7):
    for polar in np.linspace(0.72, 1.24, 5):
        views.append(
            Vector((math.sin(polar) * math.sin(azimuth), -math.sin(polar) * math.cos(azimuth), math.cos(polar)))
        )


def visible_faces(o):
    normal_matrix = o.matrix_world.to_3x3().inverted().transposed()
    result = []
    for poly in o.data.polygons:
        n = (normal_matrix @ poly.normal).normalized()
        result.append(any(n.dot(v) > -0.05 for v in views))
    return result


# Faces something always covers (the slab's top, under the floor).
for o in parts:
    if o.get("cull") == "up":
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z > 0.5], context="FACES")
        bm.to_mesh(o.data)
        bm.free()

visibility = {o.name: visible_faces(o) for o in parts}

# --- Lightmap UVs ----------------------------------------------------------------

for o in parts:
    uv = o.data.uv_layers
    if len(uv) == 0:
        uv.new(name="UVMap")
    uv.active = uv.new(name="Lightmap")

bpy.ops.object.select_all(action="DESELECT")
for o in baked:
    o.select_set(True)
bpy.context.view_layer.objects.active = baked[0]
scene.tool_settings.use_uv_select_sync = True
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_mode(type="FACE")
bpy.ops.mesh.select_all(action="DESELECT")
# Select in edit mode, face by face: a face selected outside edit mode is
# re-derived from its vertices on entry, and some come out unselected.
for o in baked:
    bm = bmesh.from_edit_mesh(o.data)
    bm.faces.ensure_lookup_table()
    for face, seen in zip(bm.faces, visibility[o.name]):
        if seen:
            face.select_set(True)
    bmesh.update_edit_mesh(o.data)
log("unwrapping")


def scale_room_surfaces(factor):
    """Room surfaces shrunk for the unwrap only: their islands come out smaller."""
    for o in baked:
        if o.get("tint") in BIG:
            bm = bmesh.from_edit_mesh(o.data)
            for v in bm.verts:
                v.co *= factor
            bmesh.update_edit_mesh(o.data)


scale_room_surfaces(BIG_SCALE)
bpy.ops.uv.smart_project(
    angle_limit=math.radians(66),
    margin_method="FRACTION",
    island_margin=ISLAND_MARGIN,
    area_weight=0.0,
    scale_to_bounds=False,
)
scale_room_surfaces(1 / BIG_SCALE)
bpy.ops.object.mode_set(mode="OBJECT")

# Faces left out (never seen, or not baked) cover no texel.
for o in parts:
    layer = o.data.uv_layers["Lightmap"]
    for poly, seen in zip(o.data.polygons, visibility[o.name]):
        if not (seen and is_baked(o)):
            for i in poly.loop_indices:
                layer.data[i].uv = (0, 0)

# --- Bake ------------------------------------------------------------------------

image = bpy.data.images.new("Lightmap", SIZE, SIZE, alpha=False, float_buffer=True)
for mat in {o.active_material for o in baked}:
    tree = mat.node_tree
    node = tree.nodes.new("ShaderNodeTexImage")
    node.image = image
    tree.nodes.active = node

# Cycles bakes object by object over the whole image: hundreds of parts
# would take hundreds of passes. Bake one joined copy instead, the parts
# themselves hidden meanwhile (same UVs, so the lightmap fits them).
copies = []
for o in baked:
    copy = o.copy()
    copy.data = o.data.copy()
    scene.collection.objects.link(copy)
    copies.append(copy)
    o.hide_render = True
bpy.ops.object.select_all(action="DESELECT")
for copy in copies:
    copy.select_set(True)
bpy.context.view_layer.objects.active = copies[0]
bpy.ops.object.join()
proxy = bpy.context.view_layer.objects.active
# Rounded edges are few polygons with smooth normals: without an offset,
# rays leaving them hit their own facets and draw dark lines.
proxy.cycles.shadow_terminator_offset = 0.15
proxy.cycles.shadow_terminator_geometry_offset = 0.3
log(f"baking {SIZE}px at {SAMPLES} samples")
started = time.time()
bpy.ops.object.bake(
    type="DIFFUSE",
    pass_filter={"DIRECT", "INDIRECT"},
    # Fill the gaps between islands with their edge colour, so the
    # denoiser never sees black next to an island.
    margin=16,
    margin_type="EXTEND",
    use_clear=True,
    target="IMAGE_TEXTURES",
    uv_layer="Lightmap",
)
log(f"baked in {time.time() - started:.0f} s")
bpy.data.objects.remove(proxy)
for o in baked:
    o.hide_render = False


def denoise(source):
    """Open Image Denoise through the compositor of an empty scene."""
    path = os.path.join(bpy.app.tempdir, "denoised.exr")
    raw = os.path.join(bpy.app.tempdir, "raw.exr")
    source.filepath_raw = raw
    source.file_format = "OPEN_EXR"
    source.save()
    loaded = bpy.data.images.load(raw)

    pass_scene = bpy.data.scenes.new("Denoise")
    pass_scene.render.resolution_x = SIZE
    pass_scene.render.resolution_y = SIZE
    pass_scene.render.resolution_percentage = 100
    pass_scene.render.image_settings.file_format = "OPEN_EXR"
    pass_scene.render.image_settings.color_depth = "32"
    pass_scene.render.filepath = path
    pass_scene.view_settings.view_transform = "Standard"
    camera = bpy.data.objects.new("Camera", bpy.data.cameras.new("Camera"))
    pass_scene.collection.objects.link(camera)
    pass_scene.camera = camera
    pass_scene.render.engine = "CYCLES"
    pass_scene.cycles.samples = 1

    tree = bpy.data.node_groups.new("Denoise", "CompositorNodeTree")
    tree.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    pass_scene.compositing_node_group = tree
    node_image = tree.nodes.new("CompositorNodeImage")
    node_image.image = loaded
    node_denoise = tree.nodes.new("CompositorNodeDenoise")
    output = tree.nodes.new("NodeGroupOutput")
    tree.links.new(node_image.outputs["Image"], node_denoise.inputs["Image"])
    tree.links.new(node_denoise.outputs["Image"], output.inputs["Image"])
    bpy.ops.render.render(write_still=True, scene=pass_scene.name)
    result = bpy.data.images.load(path)
    pixels = np.empty(SIZE * SIZE * 4, dtype=np.float32)
    result.pixels.foreach_get(pixels)
    return pixels


pixels = np.empty(SIZE * SIZE * 4, dtype=np.float32)
image.pixels.foreach_get(pixels)
try:
    clean = denoise(image)
    if np.isfinite(clean).all() and clean[0::4].max() > 0:
        pixels = clean
        log("denoised")
    else:
        log("denoise gave an empty image, keeping the raw bake")
except Exception as error:  # noqa: BLE001
    log("denoise failed, keeping the raw bake:", error)

light = pixels.reshape(-1, 4)[:, :3] * EXPOSURE
covered = light.max(axis=1) > 0
log(
    "light: median %.2f, p95 %.2f, max %.2f"
    % (np.median(light[covered]), np.percentile(light[covered], 95), light.max())
)

# Encode: divide by the range, then sRGB, into 8 bits.
v = np.clip(light / LIGHT_RANGE, 0, 1)
v = np.where(v <= 0.0031308, v * 12.92, 1.055 * np.power(v, 1 / 2.4) - 0.055)
encoded = np.ones((SIZE * SIZE, 4), dtype=np.float32)
encoded[:, :3] = v
out_image = bpy.data.images.new("LightmapOut", SIZE, SIZE, alpha=False)
out_image.colorspace_settings.name = "Non-Color"
out_image.pixels.foreach_set(encoded.ravel())
os.makedirs(OUT, exist_ok=True)
out_image.filepath_raw = os.path.join(OUT, "lightmap.webp")
out_image.file_format = "WEBP"
try:
    out_image.save(quality=92)
except TypeError:
    out_image.save()
log("wrote", out_image.filepath_raw)

# --- Export ------------------------------------------------------------------------

kept = [o for o in parts if not o.get("live")]
for o in [o for o in parts if o.get("live")]:
    bpy.data.objects.remove(o)
for o in kept:
    seen = visibility[o.name]
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[f for f, s in zip(bm.faces, seen) if not s], context="FACES")
    bm.to_mesh(o.data)
    bm.free()

for light_obj in [o for o in scene.objects if o.type == "LIGHT"]:
    bpy.data.objects.remove(light_obj)

bpy.ops.export_scene.gltf(
    filepath=os.path.join(OUT, "room.glb"),
    export_format="GLB",
    export_extras=True,
    export_materials="NONE",
    export_texcoords=True,
    export_normals=True,
    export_yup=True,
    # Draco: a quarter of the size. 14 bits on UVs keeps each lightmap
    # coordinate within a fraction of a texel at 4096 px.
    export_draco_mesh_compression_enable=True,
    export_draco_position_quantization=14,
    export_draco_texcoord_quantization=14,
)
log("wrote", os.path.join(OUT, "room.glb"))
