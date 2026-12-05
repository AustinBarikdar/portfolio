"""Builds the hero solar system and exports it for the site.

Run:  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/make-solar-system.py
Writes assets/blender/solar-system.blend (editable source) and public/models/solar-system.glb.

Each planet hangs off an empty named Orbit_<Planet> at the sun's centre; src/components/Scene.tsx
spins those empties to move the planets, so keep the names if you edit the scene.
Sizes and distances are stylised, not to scale.
"""
import math
import os
import random

import bmesh
import bpy

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLEND = os.path.join(ROOT, "assets/blender/solar-system.blend")
GLB = os.path.join(ROOT, "public/models/solar-system.glb")
PREVIEW = os.environ.get("PREVIEW")  # optional PNG path

for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob)
scene = bpy.context.scene
col = scene.collection
random.seed(7)


def material(name, color, roughness=0.6, metallic=0.0, emission=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission:
        bsdf.inputs["Emission Color"].default_value = (*color, 1)
        bsdf.inputs["Emission Strength"].default_value = emission
    return mat


def add(name, bm, mat, parent=None):
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.materials.append(mat)
    ob = bpy.data.objects.new(name, mesh)
    col.objects.link(ob)
    ob.parent = parent
    return ob


def sphere(name, radius, mat, parent=None, segments=48):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segments, v_segments=segments // 2, radius=radius)
    return add(name, bm, mat, parent)


def ring(name, inner, outer, mat, parent=None, height=0.0):
    """Flat annulus in the XY plane; with height > 0, a thin band instead (used for orbit lines)."""
    bm = bmesh.new()
    n = 256
    a = [bm.verts.new((inner * math.cos(i * math.tau / n), inner * math.sin(i * math.tau / n), -height / 2)) for i in range(n)]
    b = [bm.verts.new((outer * math.cos(i * math.tau / n), outer * math.sin(i * math.tau / n), height / 2)) for i in range(n)]
    for i in range(n):
        bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    return add(name, bm, mat, parent)


sun = sphere("Sun", 0.34, material("Sun", (1.0, 0.62, 0.22), emission=6.0), segments=128)
path_mat = material("Orbit line", (0.55, 0.57, 0.62), roughness=0.5, emission=0.6)
saturn_ring_mat = material("Saturn rings", (0.72, 0.66, 0.52), roughness=0.7)

# name, radius, orbit distance, colour (linear RGB), roughness
PLANETS = (
    ("Mercury", 0.035, 0.56, (0.42, 0.40, 0.38), 0.8),
    ("Venus", 0.062, 0.76, (0.80, 0.62, 0.36), 0.6),
    ("Earth", 0.066, 0.98, (0.10, 0.28, 0.75), 0.45),
    ("Mars", 0.048, 1.20, (0.66, 0.22, 0.10), 0.75),
    ("Jupiter", 0.165, 1.56, (0.68, 0.50, 0.36), 0.55),
    ("Saturn", 0.135, 1.94, (0.78, 0.68, 0.46), 0.55),
    ("Uranus", 0.098, 2.24, (0.45, 0.78, 0.82), 0.4),
    ("Neptune", 0.094, 2.50, (0.16, 0.26, 0.80), 0.4),
)

for name, radius, dist, color, rough in PLANETS:
    pivot = bpy.data.objects.new(f"Orbit_{name}", None)
    col.objects.link(pivot)
    pivot.rotation_euler.z = random.uniform(0, math.tau)  # starting position on the orbit
    planet = sphere(name, radius, material(name, color, rough), parent=pivot)
    planet.location.x = dist
    if name == "Saturn":
        r = ring("Saturn_Rings", radius * 1.35, radius * 2.2, saturn_ring_mat, parent=planet)
        r.rotation_euler = (math.radians(24), math.radians(10), 0)
    if name == "Earth":
        moon = sphere("Moon", 0.018, material("Moon", (0.6, 0.6, 0.62), 0.9), parent=planet, segments=24)
        moon.location = (0.12, 0, 0.02)
    # Thin upright band so the orbit reads as a hairline from any camera angle.
    ring(f"Path_{name}", dist - 0.003, dist + 0.003, path_mat, height=0.004)

tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in col.objects if o.type == "MESH")
print(f"objects={len(col.objects)} tris={tris}")

os.makedirs(os.path.dirname(BLEND), exist_ok=True)
os.makedirs(os.path.dirname(GLB), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=GLB, export_format="GLB", export_apply=True, export_yup=True)

# Studio (not exported): camera and a light inside the sun so the .blend opens ready to render.
cam = bpy.data.objects.new("Camera", bpy.data.cameras.new("Camera"))
cam.location = (0, -7.2, 3.6)
cam.rotation_euler = (math.radians(63.5), 0, 0)
col.objects.link(cam)
scene.camera = cam
light = bpy.data.lights.new("Sunlight", "POINT")
light.energy, light.color, light.shadow_soft_size = 600, (1.0, 0.9, 0.8), 0.3
light_ob = bpy.data.objects.new("Sunlight", light)
col.objects.link(light_ob)
sun.visible_shadow = False
if scene.world and scene.world.node_tree:
    bg = next((n for n in scene.world.node_tree.nodes if n.type == "BACKGROUND"), None)
    if bg:
        bg.inputs[0].default_value = (0, 0, 0, 1)
bpy.ops.wm.save_as_mainfile(filepath=BLEND)

if PREVIEW:
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x, scene.render.resolution_y = 960, 640
    scene.render.filepath = PREVIEW
    bpy.ops.render.render(write_still=True)
print(f"glb_bytes={os.path.getsize(GLB)}")
