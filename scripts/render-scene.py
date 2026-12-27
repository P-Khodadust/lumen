"""Renders the pictures behind the movable light. Run it with Blender:

    blender -b --factory-startup -P scripts/render-scene.py -- <models folder> <output folder> [width]

It writes four WebP files and camera.json, which belongs in src/components/relight:
  flat      the set under even light, as a camera would see it; alpha holds the roughness
  albedo    surface colors without any light; alpha is high on objects and low on paper
  surface   normal x, normal z and depth as red, green and blue, without compression losses
  shadows   one grey tile per lamp position: 1 is lit, 0 is in shadow
"""
import json
import math
import os
import sys
import tempfile

import bpy
import numpy as np
import OpenImageIO as oiio
from mathutils import Vector

models, out = sys.argv[sys.argv.index("--") + 1 :][:2]
extra = sys.argv[sys.argv.index("--") + 3 :]
WIDTH = int(extra[0]) if extra else 1920
HEIGHT = WIDTH * 9 // 16
FINAL = WIDTH >= 1920

# The backdrop: a floor that curves up into a wall. The shader repeats this shape, so it has to match.
WALL_Y, CURVE = 0.95, 0.55
# Lamp positions. Each lamp is as large as the gap between two of them, so blending neighbours
# looks like one soft light that slides along.
LAMPS_X, LAMPS_Z, LAMP_Y, LAMP_GAP = 7, 4, -0.5, 0.3
LAMP_MIN = (-1.0, 0.1)
DEPTH = 0.35  # objects lie between y = -DEPTH and y = DEPTH


def linear(hex_color):
    channels = [int(hex_color[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels] + [1]


def material(name, color, roughness):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    shader.inputs["Base Color"].default_value = linear(color)
    shader.inputs["Roughness"].default_value = roughness
    return mat


def mesh(name, verts, faces, mat, smooth=True):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.materials.append(mat)
    if smooth:
        data.shade_smooth()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    return obj


def lathe(name, profile, mat, steps=128):
    """Turns a (radius, height) outline around the z axis."""
    verts = [
        (r * math.cos(2 * math.pi * s / steps), r * math.sin(2 * math.pi * s / steps), z)
        for s in range(steps)
        for r, z in profile
    ]
    n = len(profile)
    faces = [
        (s * n + i, (s + 1) % steps * n + i, (s + 1) % steps * n + i + 1, s * n + i + 1)
        for s in range(steps)
        for i in range(n - 1)
    ]
    return mesh(name, verts, faces, mat)


def rounded(points, radius, steps=10):
    """Rounds the corners of an outline."""
    result = [points[0]]
    for before, corner, after in zip(points, points[1:], points[2:]):
        c = Vector(corner)
        a, b = Vector(before) - c, Vector(after) - c
        r = min(radius, a.length / 2, b.length / 2)
        a, b = c + a.normalized() * r, c + b.normalized() * r
        for i in range(steps + 1):
            t = i / steps
            result.append(tuple((1 - t) ** 2 * a + 2 * t * (1 - t) * c + t**2 * b))
    return result + [points[-1]]


def load(asset, names):
    path = os.path.join(models, asset, f"{asset}.blend")
    with bpy.data.libraries.load(path) as (_, target):
        target.objects = list(names)
    for obj in target.objects:
        bpy.context.collection.objects.link(obj)
    return target.objects


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# --- The set ---------------------------------------------------------------------------------
paper = material("paper", "#E88BA4", 0.9)
curve = [
    (WALL_Y - CURVE + CURVE * math.sin(a), CURVE - CURVE * math.cos(a))
    for a in np.linspace(0, math.pi / 2, 48)
]
outline = [(-4, 0), *curve, (WALL_Y, 5)]
backdrop = mesh(
    "backdrop",
    [(x, y, z) for y, z in outline for x in (-6, 6)],
    [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(outline) - 1)],
    paper,
)

glaze = material("glaze", "#EDEAE4", 0.22)
cobalt = material("cobalt", "#1C3FA8", 0.16)
block = material("block", "#C4506B", 0.8)

plinth = lathe("plinth", rounded([(0, 0.1), (0.13, 0.1), (0.13, 0), (0, 0)], 0.006), block)
plinth.location = (0.03, 0.05, 0)

(jug,) = load("jug_01", ["jug_01"])
jug.data.materials.clear()
jug.data.materials.append(glaze)
jug.location = (0.04, 0.05, 0.1)
jug.rotation_euler.z = math.radians(8)

cup = lathe(
    "cup",
    rounded(
        [(0, 0.006), (0.026, 0.006), (0.028, 0), (0.034, 0), (0.044, 0.075), (0.0405, 0.075), (0.031, 0.012), (0, 0.012)],
        0.006,
    ),
    cobalt,
)
cup.location = (-0.17, -0.06, 0)

pears = load("food_pears_asian_01", [f"food_pears_asian_01_{c}" for c in "bcd"])
places = [
    ((0.2, -0.1, 0), (0, 0, 20)),
    ((0.265, -0.02, 0), (0, 0, 130)),
    ((-0.075, -0.15, 0), (86, 0, 62)),
]
for pear, (place, turn) in zip(pears, places):
    pear.parent = None
    pear.scale = (1.7,) * 3
    pear.rotation_euler = [math.radians(d) for d in turn]
    pear.location = (0, 0, 0)
    bpy.context.view_layer.update()
    lowest = min((pear.matrix_world @ v.co).z for v in pear.data.vertices)
    pear.location = Vector(place) - Vector((0, 0, lowest))

objects = [plinth, jug, cup, *pears]


def report(mat, **values):
    """Adds extra outputs to a material that show up as passes in the render."""
    for name, value in values.items():
        node = mat.node_tree.nodes.new("ShaderNodeOutputAOV")
        node.aov_name = name
        node.inputs["Value"].default_value = value


report(glaze, object=1, roughness=0.22)
report(cobalt, object=1, roughness=0.16)
report(block, object=1, roughness=0.8)
report(pears[0].data.materials[0], object=1, roughness=0.42)

# --- Camera ----------------------------------------------------------------------------------
camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
bpy.context.collection.objects.link(camera)
camera.location = (0, -2.7, 0.62)
camera.rotation_euler = (Vector((0, 0, 0.17)) - camera.location).to_track_quat("-Z", "Y").to_euler()
camera.data.lens = 90
# Moves the set to the right, so the headline has room on the left.
camera.data.shift_x = -0.18
scene.camera = camera
bpy.context.view_layer.update()

# --- Rendering -------------------------------------------------------------------------------
scene.render.engine = "CYCLES"
scene.render.resolution_x, scene.render.resolution_y = WIDTH, HEIGHT
scene.render.image_settings.media_type = "MULTI_LAYER_IMAGE"
scene.render.image_settings.file_format = "OPEN_EXR_MULTILAYER"
scene.render.image_settings.color_depth = "32"
scene.cycles.use_denoising = True
scene.world = bpy.data.worlds.new("world")
scene.world.use_nodes = True
sky = next(n for n in scene.world.node_tree.nodes if n.type == "BACKGROUND")
sky.inputs[0].default_value = (1, 1, 1, 1)
layer = bpy.context.view_layer
layer.use_pass_normal = layer.use_pass_position = True
layer.use_pass_diffuse_color = True
for name in ("object", "roughness"):
    aov = layer.aovs.add()
    aov.name, aov.type = name, "VALUE"
scratch = tempfile.mkdtemp()


def render(samples, scale=100):
    scene.cycles.samples = samples
    scene.render.resolution_percentage = scale
    scene.render.filepath = os.path.join(scratch, "pass.exr")
    bpy.ops.render.render(write_still=True)
    # Blender writes every pass as its own part of the file.
    parts = {}
    for part in range(oiio.ImageBuf(scene.render.filepath).nsubimages):
        image = oiio.ImageBuf(scene.render.filepath, part, 0)
        pixels = image.get_pixels(oiio.FLOAT)
        for i, name in enumerate(image.spec().channelnames):
            parts[name.split(".", 1)[-1]] = pixels[..., i]

    def channels(name):
        found = [parts[key] for key in (name, *(f"{name}.{c}" for c in "RGBXYZ")) if key in parts]
        if not found:
            raise SystemExit(f"No pass called {name}, only {sorted(parts)}")
        return np.stack(found, axis=-1)

    return channels


def save(name, pixels, compression="webp:92"):
    pixels = (np.clip(pixels, 0, 1) * 255 + 0.5).astype(np.uint8)
    if pixels.ndim == 2:
        pixels = np.repeat(pixels[..., None], 3, axis=2)
    path = os.path.join(out, f"{name}.webp")
    height, width, count = pixels.shape
    spec = oiio.ImageSpec(width, height, count, "uint8")
    spec.attribute("Compression", compression)
    image = oiio.ImageOutput.create(path)
    if not image.open(path, spec):
        raise SystemExit(image.geterror())
    image.write_image(np.ascontiguousarray(pixels))
    image.close()


def with_alpha(color, value):
    """Adds a map as alpha. It stays above 0.75, because browsers and WebP drop color where alpha is low."""
    return np.dstack([srgb(color), 0.75 + 0.25 * np.clip(value, 0, 1)])


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - 0.055)


def spread(values, mask, steps=6):
    """Grows object values over the edge, so smoothing in the browser does not mix in the paper."""
    values, mask = values.copy(), mask.copy()
    for _ in range(steps):
        total, count = np.zeros_like(values), np.zeros(mask.shape)
        for axis, shift in ((0, 1), (0, -1), (1, 1), (1, -1)):
            near = np.roll(mask, shift, axis)
            # np.roll wraps around, so ignore what comes in from the opposite side.
            near[(slice(None),) * axis + (0 if shift > 0 else -1,)] = False
            total += np.roll(values, shift, axis) * near[..., None]
            count += near
        grow = ~mask & (count > 0)
        values[grow] = total[grow] / count[grow][:, None]
        mask |= grow
    return values


os.makedirs(out, exist_ok=True)

channels = render(256 if FINAL else 48)
normal, position = channels("Normal"), channels("Position")
coverage, roughness = channels("object")[..., 0], channels("roughness")[..., 0]
# Pixels on an edge mix two surfaces, which also shortens their normal. Take only clean ones
# and grow them outwards.
clean = (coverage > 0.99) & (np.linalg.norm(normal, axis=-1) > 0.985)
maps = np.stack(
    [
        normal[..., 0] / 2 + 0.5,
        normal[..., 2] / 2 + 0.5,
        position[..., 1] / DEPTH / 2 + 0.5,
        roughness,
    ],
    axis=-1,
)
maps[~clean] = 0.5
maps = spread(maps, clean)
save("flat", with_alpha(channels("Combined"), maps[..., 3]))
save("albedo", with_alpha(channels("Diffuse Color"), coverage))
save("surface", maps[..., :3], "lossless")

# Shadows: direct light on white surfaces, once with and once without objects in the way.
sky.inputs[1].default_value = 0
scene.cycles.max_bounces = 0
white = bpy.data.materials.new("white")
white.use_nodes = True
shader = next(n for n in white.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
shader.inputs["Base Color"].default_value = (1, 1, 1, 1)
shader.inputs["Specular IOR Level"].default_value = 0
shader.inputs["Roughness"].default_value = 1
layer.material_override = white
layer.use_pass_normal = layer.use_pass_position = False
layer.use_pass_diffuse_color = False

lamp = bpy.data.objects.new("lamp", bpy.data.lights.new("lamp", "AREA"))
lamp.data.shape, lamp.data.size, lamp.data.energy = "SQUARE", LAMP_GAP, 20
lamp.visible_camera = False
bpy.context.collection.objects.link(lamp)
rows = []
for j in range(LAMPS_Z):
    row = []
    for i in range(LAMPS_X):
        lamp.location = (LAMP_MIN[0] + i * LAMP_GAP, LAMP_Y, LAMP_MIN[1] + j * LAMP_GAP)
        lamp.rotation_euler = (Vector((0, 0.1, 0.1)) - lamp.location).to_track_quat("-Z", "Y").to_euler()
        lit = []
        for shadow in (True, False):
            for obj in objects:
                obj.visible_shadow = shadow
            lit.append(render(32 if FINAL else 16, 25 if FINAL else 50)("Combined").mean(axis=-1))
        row.append(np.where(lit[1] > 1e-3, lit[0] / np.maximum(lit[1], 1e-3), 1))
    rows.append(row)
save("shadows", np.block(rows))

# --- What the shader has to know about the camera ----------------------------------------------
frame = [camera.matrix_world @ v for v in camera.data.view_frame(scene=scene)]
top_right, bottom_right, bottom_left, top_left = frame
rounded_list = lambda v: [round(c, 5) for c in v]
with open(os.path.join(out, "camera.json"), "w") as file:
    json.dump(
        {
            "eye": rounded_list(camera.location),
            "corner": rounded_list(bottom_left - camera.location),
            "right": rounded_list(bottom_right - bottom_left),
            "up": rounded_list(top_left - bottom_left),
        },
        file,
        indent=2,
    )
