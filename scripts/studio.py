"""Helpers for building product sets in Blender. Used by the render-*.py scripts next to it."""
import math
import os

import bpy
import numpy as np
from mathutils import Vector

# The backdrop: a floor that curves up into a wall. The light shader repeats this shape, so it has
# to match src/components/relight/shader.ts.
WALL_Y, CURVE = 0.95, 0.55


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


def load(models, asset, names):
    """Adds objects from a downloaded Poly Haven model."""
    path = os.path.join(models, asset, f"{asset}.blend")
    with bpy.data.libraries.load(path) as (_, target):
        target.objects = list(names)
    for obj in target.objects:
        bpy.context.collection.objects.link(obj)
    return target.objects


def add_backdrop(color):
    curve = [
        (WALL_Y - CURVE + CURVE * math.sin(a), CURVE - CURVE * math.cos(a))
        for a in np.linspace(0, math.pi / 2, 48)
    ]
    outline = [(-4, 0), *curve, (WALL_Y, 5)]
    return mesh(
        "backdrop",
        [(x, y, z) for y, z in outline for x in (-6, 6)],
        [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(outline) - 1)],
        material("paper", color, 0.9),
    )


def stand(obj, place, turn=(0, 0, 0), scale=1):
    """Turns and scales an object, then puts its lowest point on a spot."""
    obj.parent = None
    obj.scale = (scale,) * 3
    obj.rotation_euler = [math.radians(d) for d in turn]
    obj.location = (0, 0, 0)
    bpy.context.view_layer.update()
    lowest = min((obj.matrix_world @ v.co).z for v in obj.data.vertices)
    obj.location = Vector(place) - Vector((0, 0, lowest))


def aim(obj, target):
    """Turns a camera or a light towards a point."""
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def add_softbox(place, target, size, power, color=(1, 1, 1)):
    lamp = bpy.data.objects.new("lamp", bpy.data.lights.new("lamp", "AREA"))
    lamp.data.shape, lamp.data.size = "SQUARE", size
    lamp.data.energy, lamp.data.color = power, color
    lamp.visible_camera = False
    lamp.location = place
    bpy.context.collection.objects.link(lamp)
    aim(lamp, target)
    return lamp


def add_sky(strength):
    """Even light from everywhere. Returns the node whose second input is the strength."""
    world = bpy.context.scene.world = bpy.data.worlds.new("world")
    world.use_nodes = True
    sky = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    sky.inputs[0].default_value = (1, 1, 1, 1)
    sky.inputs[1].default_value = strength
    return sky
