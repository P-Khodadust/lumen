"""Renders the use-case photos: every product once in plain light and once relit.

    blender -b --factory-startup -P scripts/render-products.py -- <models folder> <output folder> [size] [names]

The covers of the blog posts are the same sets in a wider picture:

    … -- <models folder> public/posts 1920x1280 chair-relit camera-plain
"""
import math
import os
import random
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studio import (
    add_backdrop,
    add_sky,
    add_softbox,
    aim,
    lathe,
    load,
    material,
    mesh,
    rounded,
    stand,
)

models, out = sys.argv[sys.argv.index("--") + 1 :][:2]
extra = sys.argv[sys.argv.index("--") + 3 :]
WIDTH, HEIGHT = map(int, extra[0].split("x")) if extra else (1000, 1250)

WARM, NEUTRAL, COOL = (1, 0.66, 0.38), (1, 0.93, 0.84), (0.55, 0.74, 1)


def block(size, place, color, turn=0):
    """A box with its base centre on a spot."""
    x, y, z = (s / 2 for s in size)
    corners = [(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
    faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    box = mesh("block", corners, faces, material("block", color, 0.8), smooth=False)
    bevel = box.modifiers.new("bevel", "BEVEL")
    bevel.width, bevel.segments = 0.003, 4
    stand(box, place, (0, 0, turn))
    return box


def erase(texture, left, top, right, bottom):
    """Takes a brand name off a model by filling a box, from 0 to 1, with the color right of it."""
    for image in bpy.data.images:
        if not any(f"{texture}_{kind}" in image.filepath for kind in ("diff", "nor")):
            continue
        width, height = image.size
        pixels = np.empty(width * height * 4, np.float32)
        image.pixels.foreach_get(pixels)
        pixels = pixels.reshape(height, width, 4)
        # Blender counts rows from the bottom.
        rows = slice(int((1 - bottom) * height), int((1 - top) * height))
        a, b = int(left * width), int(right * width)
        pixels[rows, a:b] = pixels[rows, b : b + 1]
        image.pixels.foreach_set(pixels.ravel())
        image.update()


def add_sun(place, target, power, color):
    """A small, strong lamp that throws clear shadows."""
    return add_softbox(place, target, 0.05, power, color)


def cut_out(shapes, middle, target):
    """Black shapes between a lamp and the set. Only their shadows show."""
    black = material("cut-out", "#000000", 1)
    for verts, faces in shapes:
        card = mesh("cut-out", verts, faces, black, smooth=False)
        card.location = middle
        aim(card, target)
        card.visible_camera = card.visible_glossy = card.visible_diffuse = False
        card.hide_render = True
        card["cut-out"] = True


def chair():
    add_backdrop("#D8A03C")
    (seat,) = load(models, "mid_century_lounge_chair", ["mid_century_lounge_chair"])
    stand(seat, (0, 0.05, 0), (0, 0, -28), 0.36)

    def light():
        # Late sun through a window with bars.
        bars = [(-0.2, 0.2, h, h + 0.018) for h in (-0.2, -0.1, 0, 0.1, 0.2)]
        bars += [(w, w + 0.018, -0.2, 0.2) for w in (-0.2, -0.07, 0.06, 0.19)]
        shapes = [([(a, c, 0), (b, c, 0), (b, d, 0), (a, d, 0)], [(0, 1, 2, 3)]) for a, b, c, d in bars]
        cut_out(shapes, (-0.85, -0.75, 0.75), (0, 0.2, 0.2))
        add_sun((-1.7, -1.6, 1.32), (0, 0.2, 0.2), 95, WARM)
        return 0.16

    return light


def watch():
    add_backdrop("#2C6B74")
    parts = load(models, "vintage_pocket_watch", ["vintage_pocket_watch"] + [
        f"vintage_pocket_watch_{hand}_hand" for hand in ("hour", "minute", "second")
    ])
    holder = bpy.data.objects.new("holder", None)
    bpy.context.collection.objects.link(holder)
    for part in parts:
        part.parent = holder
    holder.scale = (4.4,) * 3
    erase("vintage_pocket_watch", 0.622, 0.65, 0.672, 0.745)
    holder.rotation_euler = (math.radians(-14), 0, math.radians(14))
    bpy.context.view_layer.update()
    body = parts[0]
    lowest = min((body.matrix_world @ v.co).z for v in body.data.vertices)
    holder.location = (0, -0.06, 0.05 - lowest)
    block((0.34, 0.22, 0.05), (0, -0.02, 0), "#1F4F57", 14)
    block((0.2, 0.08, 0.27), (0.03, 0.05, 0.05), "#1F4F57", 14)

    def light():
        add_softbox((-0.6, -0.95, 0.8), (0, 0, 0.2), 0.45, 20, NEUTRAL)
        add_softbox((0.85, 0.2, 0.5), (0, 0, 0.2), 0.3, 10, NEUTRAL)
        return 0.1

    return light


def camera():
    add_backdrop("#DD6A3B")
    parts = load(models, "Camera_01", ["Camera_01", "Camera_01_strap"])
    holder = bpy.data.objects.new("holder", None)
    bpy.context.collection.objects.link(holder)
    for part in parts:
        part.parent = holder
    holder.scale = (2,) * 3
    erase("lens_body", 0.01, 0.2, 0.62, 0.23)
    erase("Camera_01_body", 0.612, 0.565, 0.856, 0.665)
    holder.rotation_euler.z = math.radians(-24)
    bpy.context.view_layer.update()
    lowest = min((parts[0].matrix_world @ v.co).z for v in parts[0].data.vertices)
    holder.location = (0.02, -0.02, 0.09 - lowest)
    block((0.52, 0.42, 0.09), (0, 0.02, 0), "#B94E26", -10)

    def light():
        add_softbox((0.1, 0.45, 0.95), (0, 0, 0.12), 0.4, 13, NEUTRAL)
        add_softbox((-0.65, -1, 0.5), (0, 0, 0.15), 0.4, 17, NEUTRAL)
        return 0.1

    return light


def fruit():
    add_backdrop("#86AEDB")
    (bowl,) = load(models, "wooden_bowl_01", ["wooden_bowl_01"])
    stand(bowl, (0, 0.03, 0), (0, 0, 20), 1.25)
    (apple,) = load(models, "food_apple_01", ["food_apple_01"])
    (lemon,) = load(models, "lemon", ["lemon"])

    def copy(obj, place, turn, scale):
        twin = obj.copy()
        bpy.context.collection.objects.link(twin)
        stand(twin, place, turn, scale)

    copy(lemon, (-0.075, 0.0, 0.055), (80, 0, 30), 1.05)
    copy(lemon, (0.04, 0.075, 0.06), (70, 20, 120), 1.05)
    copy(apple, (0.065, -0.02, 0.045), (8, 5, 40), 1.05)
    copy(apple, (-0.02, 0.09, 0.07), (0, -12, 200), 1.0)
    copy(lemon, (0.215, -0.14, 0), (88, 0, 70), 1.05)
    copy(apple, (-0.19, -0.16, 0), (0, 0, 300), 1.0)
    for original in (apple, lemon):
        original.hide_render = True

    def light():
        add_softbox((-0.95, -0.15, 0.5), (0, 0, 0.05), 0.1, 26, (1, 0.8, 0.58))
        return 0.2

    return light


def skincare():
    add_backdrop("#9DB794")
    cream, clay, dark = (
        material("cream", "#EFE7D8", 0.32),
        material("clay", "#B4552F", 0.28),
        material("dark", "#26231F", 0.35),
    )
    block((0.34, 0.24, 0.07), (0.05, 0.05, 0), "#7E9A76", 8)

    def bottle(radius, height, mat, place, cap_radius, cap_height):
        body = [(0, 0), (radius, 0), (radius, height), (cap_radius * 0.9, height + radius * 0.35)]
        lathe("bottle", rounded([*body, (0, height + radius * 0.35)], radius * 0.3), mat).location = place
        top = height + radius * 0.35 + 0.002
        cap = [(0, top), (cap_radius, top), (cap_radius, top + cap_height), (0, top + cap_height)]
        lathe("cap", rounded(cap, 0.003), dark).location = place

    bottle(0.05, 0.2, cream, (0.0, 0.05, 0.07), 0.024, 0.055)
    bottle(0.036, 0.12, clay, (0.125, 0.03, 0.07), 0.018, 0.045)
    bottle(0.058, 0.035, clay, (-0.13, -0.12, 0), 0.056, 0.03)
    bottle(0.028, 0.085, cream, (0.17, -0.14, 0), 0.013, 0.04)

    def light():
        # Sun through leaves.
        rng = random.Random(7)
        shapes = []
        for _ in range(46):
            x, y, turn = rng.uniform(-0.36, 0.36), rng.uniform(-0.3, 0.3), rng.uniform(0, 6.3)
            long, wide = rng.uniform(0.05, 0.085), rng.uniform(0.012, 0.022)
            leaf = []
            for step in range(16):
                a = 2 * math.pi * step / 16
                u, v = long * math.cos(a), wide * math.sin(a) * (1 - 0.35 * math.cos(a))
                leaf.append((x + u * math.cos(turn) - v * math.sin(turn), y + u * math.sin(turn) + v * math.cos(turn), 0))
            shapes.append((leaf, [tuple(range(16))]))
        cut_out(shapes, (0.75, -0.65, 0.85), (0, 0.1, 0.15))
        add_sun((1.5, -1.4, 1.55), (0, 0.1, 0.15), 95, NEUTRAL)
        return 0.22

    return light


sets = {"chair": chair, "watch": watch, "camera": camera, "fruit": fruit, "skincare": skincare}
for name in extra[1:] or sets:
    name, _, only = name.partition("-")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    light = sets[name]()

    view = bpy.data.objects.new("view", bpy.data.cameras.new("view"))
    bpy.context.collection.objects.link(view)
    view.location = (0, -2.6, 0.72)
    aim(view, (0, 0, 0.17))
    view.data.lens = 118
    view.data.sensor_fit = "VERTICAL"
    view.data.sensor_height = 30
    scene.camera = view

    scene.render.engine = "CYCLES"
    scene.cycles.samples = 144 if WIDTH >= 1000 else 32
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = WIDTH, HEIGHT
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.quality = 84

    sky = add_sky(0.9)
    for look in ("plain", "relit"):
        if look == "relit":
            sky.inputs[1].default_value = light()
            for obj in scene.objects:
                if obj.get("cut-out"):
                    obj.hide_render = False
        if only and look != only:
            continue
        scene.render.filepath = os.path.join(os.path.abspath(out), f"{name}-{look}.webp")
        bpy.ops.render.render(write_still=True)
