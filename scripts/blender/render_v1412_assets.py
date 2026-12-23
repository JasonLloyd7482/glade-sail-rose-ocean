#!/usr/bin/env python3
"""London Horror v1.412 — 1856 tabletop hero assets.

Standalone Blender script. Builds a watchman's gas-lantern (lit + low),
a thumb-pressed dark-wax seal, and a turned-brass investigator pawn from
the Hermes blueprints, then writes transparent WebP masters and a
three-angle proof sheet.
"""
from __future__ import annotations

import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "public", "assets", "3d")
PROOF = os.path.join(OUT, "_proof")
TMP = os.path.join(ROOT, "scripts", "blender", "_tmp_v1412")
os.makedirs(OUT, exist_ok=True)
os.makedirs(PROOF, exist_ok=True)
os.makedirs(TMP, exist_ok=True)

BLUEPRINTS = [
    os.path.join(os.path.dirname(__file__), "blueprints", "concept-gas-lantern.png"),
    os.path.join(os.path.dirname(__file__), "blueprints", "concept-wax-seal.png"),
    os.path.join(os.path.dirname(__file__), "blueprints", "concept-brass-pawn.png"),
]


def fail(msg: str) -> None:
    print("ERROR:", msg, file=sys.stderr)
    raise SystemExit(1)


for path in BLUEPRINTS:
    if not os.path.isfile(path):
        fail(f"missing blueprint {path}")


def reset_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 72
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    try:
        scene.view_settings.view_transform = "AgX"
        scene.view_settings.look = "AgX - Low Contrast"
    except TypeError:
        scene.view_settings.view_transform = "Filmic"
        scene.view_settings.look = "None"
    scene.view_settings.exposure = -0.35
    scene.unit_settings.system = "METRIC"


def shade_smooth(obj: bpy.types.Object) -> None:
    mesh = obj.data
    if hasattr(mesh, "shade_smooth"):
        mesh.shade_smooth()
    else:
        for poly in mesh.polygons:
            poly.use_smooth = True
    if hasattr(mesh, "use_auto_smooth"):
        mesh.use_auto_smooth = True
        mesh.auto_smooth_angle = math.radians(40)


def add_mod(obj: bpy.types.Object, kind: str, **kw) -> None:
    mod = obj.modifiers.new(name=kind, type=kind)
    for key, val in kw.items():
        setattr(mod, key, val)


def brass_finish(obj: bpy.types.Object) -> None:
    add_mod(obj, "BEVEL", segments=3, limit_method="ANGLE", angle_limit=math.radians(30), width=0.012)
    add_mod(obj, "SUBSURF", levels=2, render_levels=2)
    shade_smooth(obj)


def new_mat(name: str) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.node_tree.nodes.clear()
    return mat


def principled(mat: bpy.types.Material):
    nt = mat.node_tree
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return nt, bsdf


def brass_material() -> bpy.types.Material:
    mat = new_mat("AntiqueBrass")
    nt, bsdf = principled(mat)
    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 16
    ao.inputs["Distance"].default_value = 0.18
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.28
    ramp.color_ramp.elements[1].position = 0.72
    mix = nt.nodes.new("ShaderNodeMixRGB")
    mix.blend_type = "MIX"
    mix.inputs["Color1"].default_value = (0.42, 0.29, 0.14, 1.0)
    mix.inputs["Color2"].default_value = (0.10, 0.08, 0.06, 1.0)
    nt.links.new(ao.outputs["AO"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], mix.inputs["Fac"])
    nt.links.new(mix.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Metallic"].default_value = 0.90
    rough = nt.nodes.new("ShaderNodeMapRange")
    rough.inputs["From Min"].default_value = 0.0
    rough.inputs["From Max"].default_value = 1.0
    rough.inputs["To Min"].default_value = 0.62
    rough.inputs["To Max"].default_value = 0.28
    nt.links.new(ao.outputs["AO"], rough.inputs["Value"])
    nt.links.new(rough.outputs["Result"], bsdf.inputs["Roughness"])
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 85
    noise.inputs["Detail"].default_value = 8
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.04
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    _ = geo
    return mat


def ebony_material() -> bpy.types.Material:
    mat = new_mat("EbonyWood")
    nt, bsdf = principled(mat)
    bsdf.inputs["Base Color"].default_value = (0.018, 0.014, 0.012, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = 0.52
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "Z"
    wave.inputs["Scale"].default_value = 18
    wave.inputs["Distortion"].default_value = 4.5
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.05
    nt.links.new(wave.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def wax_material() -> bpy.types.Material:
    mat = new_mat("MourningWax")
    nt, bsdf = principled(mat)
    bsdf.inputs["Base Color"].default_value = (0.045, 0.018, 0.016, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = 0.64
    if "Subsurface Weight" in bsdf.inputs:
        bsdf.inputs["Subsurface Weight"].default_value = 0.07
    if "Subsurface Radius" in bsdf.inputs:
        bsdf.inputs["Subsurface Radius"].default_value = (0.18, 0.06, 0.04)
    return mat


def glass_material() -> bpy.types.Material:
    mat = new_mat("SmokedGlass")
    nt, bsdf = principled(mat)
    bsdf.inputs["Base Color"].default_value = (0.42, 0.40, 0.34, 1.0)
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = 0.85
    elif "Transmission" in bsdf.inputs:
        bsdf.inputs["Transmission"].default_value = 0.85
    bsdf.inputs["IOR"].default_value = 1.52
    if "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = 0.28
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 12
    rough = nt.nodes.new("ShaderNodeMapRange")
    rough.inputs["To Min"].default_value = 0.18
    rough.inputs["To Max"].default_value = 0.26
    nt.links.new(noise.outputs["Fac"], rough.inputs["Value"])
    nt.links.new(rough.outputs["Result"], bsdf.inputs["Roughness"])
    mat.blend_method = "HASHED"
    return mat


def flame_material(strength: float) -> bpy.types.Material:
    mat = new_mat(f"Flame{strength}")
    nt = mat.node_tree
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs["Color"].default_value = (1.0, 0.56, 0.18, 1.0)
    emit.inputs["Strength"].default_value = strength
    nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return mat


def clay_material() -> bpy.types.Material:
    mat = new_mat("Clay")
    _, bsdf = principled(mat)
    bsdf.inputs["Base Color"].default_value = (0.62, 0.58, 0.52, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = 0.72
    return mat


def assign(obj: bpy.types.Object, mat: bpy.types.Material) -> None:
    obj.data.materials.clear()
    obj.data.materials.append(mat)


def spin_profile(name: str, profile: list[tuple[float, float]], steps: int = 64) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts = [bm.verts.new((r, 0.0, z)) for r, z in profile]
    for a, b in zip(verts, verts[1:]):
        bm.edges.new((a, b))
    geom = list(bm.verts) + list(bm.edges)
    bmesh.ops.spin(bm, geom=geom, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=steps, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0004)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def icosphere(name: str, loc: tuple[float, float, float], radius: float) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=radius)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    bpy.context.collection.objects.link(obj)
    shade_smooth(obj)
    return obj


def hex_shell(name: str, radius: float, height: float, z: float, taper: float = 1.0, thickness: float = 0.016) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    outer_b, outer_t, inner_b, inner_t = [], [], [], []
    for i in range(6):
        a = math.tau * i / 6.0 + math.pi / 6.0
        c, s = math.cos(a), math.sin(a)
        outer_b.append(bm.verts.new((c * radius, s * radius, z)))
        outer_t.append(bm.verts.new((c * radius * taper, s * radius * taper, z + height)))
        inner_b.append(bm.verts.new((c * (radius - thickness), s * (radius - thickness), z + 0.01)))
        inner_t.append(bm.verts.new((c * (radius * taper - thickness), s * (radius * taper - thickness), z + height - 0.01)))
    for i in range(6):
        j = (i + 1) % 6
        bm.faces.new((outer_b[i], outer_b[j], outer_t[j], outer_t[i]))
        bm.faces.new((inner_b[j], inner_b[i], inner_t[i], inner_t[j]))
        bm.faces.new((outer_t[i], outer_t[j], inner_t[j], inner_t[i]))
        bm.faces.new((outer_b[j], outer_b[i], inner_b[i], inner_b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def extrude_poly(name: str, pts: list[tuple[float, float]], z0: float, z1: float) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bot = [bm.verts.new((x, y, z0)) for x, y in pts]
    top = [bm.verts.new((x, y, z1)) for x, y in pts]
    bm.faces.new(list(reversed(bot)))
    bm.faces.new(top)
    for i in range(len(pts)):
        j = (i + 1) % len(pts)
        bm.faces.new((bot[i], bot[j], top[j], top[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def hex_prism(name: str, radius: float, height: float, z: float, taper: float = 1.0) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    top, bot = [], []
    for i in range(6):
        a = math.tau * i / 6.0 + math.pi / 6.0
        bot.append(bm.verts.new((math.cos(a) * radius, math.sin(a) * radius, z)))
        top.append(bm.verts.new((math.cos(a) * radius * taper, math.sin(a) * radius * taper, z + height)))
    bm.faces.new(bot)
    bm.faces.new(list(reversed(top)))
    for i in range(6):
        bm.faces.new((bot[i], bot[(i + 1) % 6], top[(i + 1) % 6], top[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def flute_dome(name: str, radius: float, height: float, z: float, flutes: int = 24) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings, segs = 18, 64
    grid = []
    for i in range(rings + 1):
        t = i / rings
        row = []
        rr = radius * math.cos(t * math.pi * 0.5)
        zz = z + height * math.sin(t * math.pi * 0.5)
        for j in range(segs):
            a = math.tau * j / segs
            flute = 1.0 + 0.045 * math.sin(a * flutes)
            row.append(bm.verts.new((math.cos(a) * rr * flute, math.sin(a) * rr * flute, zz)))
        grid.append(row)
    for i in range(rings):
        for j in range(segs):
            bm.faces.new((grid[i][j], grid[i][(j + 1) % segs], grid[i + 1][(j + 1) % segs], grid[i + 1][j]))
    cap = bm.verts.new((0, 0, z + height))
    for j in range(segs):
        bm.faces.new((grid[-1][j], grid[-1][(j + 1) % segs], cap))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def make_bail() -> bpy.types.Object:
    curve = bpy.data.curves.new("Bail", type="CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 0.018
    curve.bevel_resolution = 4
    curve.resolution_u = 24
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(4)
    pts = [(-0.34, 0, 1.62), (-0.28, 0, 1.92), (0.0, 0, 2.08), (0.28, 0, 1.92), (0.34, 0, 1.62)]
    for bp, co in zip(spline.bezier_points, pts):
        bp.co = co
        bp.handle_left_type = "AUTO"
        bp.handle_right_type = "AUTO"
    obj = bpy.data.objects.new("Bail", curve)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj = bpy.context.active_object
    obj.name = "Bail"
    return obj


def torus(name: str, loc, major: float, minor: float) -> bpy.types.Object:
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major,
        minor_radius=minor,
        major_segments=48,
        minor_segments=24,
        location=loc,
    )
    obj = bpy.context.active_object
    obj.name = name
    shade_smooth(obj)
    return obj


def build_lantern(lit: bool) -> list[bpy.types.Object]:
    brass = brass_material()
    glass = glass_material()
    flame = flame_material(6.0 if lit else 0.45)
    objs: list[bpy.types.Object] = []

    base = spin_profile(
        "LanternBase",
        [
            (0.02, 0.00),
            (0.38, 0.00),
            (0.40, 0.04),
            (0.36, 0.08),
            (0.34, 0.12),
            (0.38, 0.16),
            (0.32, 0.20),
            (0.28, 0.26),
            (0.30, 0.30),
            (0.22, 0.34),
            (0.18, 0.38),
        ],
    )
    assign(base, brass)
    brass_finish(base)
    objs.append(base)

    cup = spin_profile(
        "BurnerCup",
        [(0.02, 0.38), (0.12, 0.38), (0.13, 0.44), (0.08, 0.48), (0.04, 0.50)],
    )
    assign(cup, brass)
    brass_finish(cup)
    objs.append(cup)

    flame_mesh = spin_profile(
        "Flame",
        [(0.00, 0.50), (0.035, 0.54), (0.028, 0.62), (0.012, 0.70), (0.00, 0.76)],
        steps=32,
    )
    assign(flame_mesh, flame)
    shade_smooth(flame_mesh)
    objs.append(flame_mesh)

    chamber = hex_shell("GlassChamber", 0.30, 0.78, 0.40, taper=0.92, thickness=0.014)
    assign(chamber, glass)
    shade_smooth(chamber)
    objs.append(chamber)

    for i in range(6):
        a = math.tau * i / 6.0 + math.pi / 6.0
        bpy.ops.mesh.primitive_cylinder_add(
            radius=0.016,
            depth=0.80,
            vertices=16,
            location=(math.cos(a) * 0.305, math.sin(a) * 0.305, 0.79),
        )
        rib = bpy.context.active_object
        rib.name = f"Rib{i}"
        assign(rib, brass)
        brass_finish(rib)
        objs.append(rib)

    collar_lo = spin_profile("CollarLo", [(0.26, 0.38), (0.34, 0.38), (0.35, 0.44), (0.28, 0.46)])
    collar_hi = spin_profile("CollarHi", [(0.24, 1.16), (0.33, 1.16), (0.34, 1.24), (0.22, 1.26)])
    for collar in (collar_lo, collar_hi):
        assign(collar, brass)
        brass_finish(collar)
        objs.append(collar)

    for i in range(12):
        a = math.tau * i / 12.0
        objs.append(icosphere(f"Rivet{i}", (math.cos(a) * 0.33, math.sin(a) * 0.33, 0.42), 0.018))
        assign(objs[-1], brass)

    vent = spin_profile("VentCollar", [(0.18, 1.26), (0.28, 1.26), (0.28, 1.36), (0.16, 1.36)])
    assign(vent, brass)
    brass_finish(vent)
    objs.append(vent)
    for i in range(14):
        a = math.tau * i / 14.0
        bpy.ops.mesh.primitive_cylinder_add(radius=0.018, depth=0.04, location=(math.cos(a) * 0.26, math.sin(a) * 0.26, 1.31))
        port = bpy.context.active_object
        port.rotation_euler = (math.pi / 2, 0, a)
        assign(port, brass)
        objs.append(port)

    dome = flute_dome("FlutedDome", 0.24, 0.22, 1.36, 24)
    assign(dome, brass)
    brass_finish(dome)
    objs.append(dome)

    finial = spin_profile("Finial", [(0.00, 1.58), (0.04, 1.58), (0.05, 1.64), (0.025, 1.70), (0.00, 1.74)])
    assign(finial, brass)
    brass_finish(finial)
    objs.append(finial)

    ring = torus("HangRing", (0, 0, 1.80), 0.045, 0.010)
    assign(ring, brass)
    objs.append(ring)

    bail = make_bail()
    assign(bail, brass)
    shade_smooth(bail)
    objs.append(bail)

    for side in (-1, 1):
        lug = icosphere(f"Lug{side}", (side * 0.32, 0, 1.22), 0.03)
        assign(lug, brass)
        objs.append(lug)

    return objs


def build_seal() -> list[bpy.types.Object]:
    wax = wax_material()
    brass = brass_material()
    objs: list[bpy.types.Object] = []

    mesh = bpy.data.meshes.new("WaxSeal")
    bm = bmesh.new()
    rings, segs = 16, 64
    grid = []
    for i in range(rings + 1):
        t = i / rings
        row = []
        r = 0.92 * t
        for j in range(segs):
            a = math.tau * j / segs
            wobble = 1.0 + 0.035 * math.sin(a * 5.0) + 0.018 * math.sin(a * 11.0 + 0.7)
            rr = r * wobble
            lip = 0.10 if t > 0.78 else 0.04 + 0.04 * t
            dish = -0.035 * (1.0 - t) ** 1.4
            row.append(bm.verts.new((math.cos(a) * rr, math.sin(a) * rr, lip + dish)))
        grid.append(row)
    for i in range(rings):
        for j in range(segs):
            bm.faces.new((grid[i][j], grid[i][(j + 1) % segs], grid[i + 1][(j + 1) % segs], grid[i + 1][j]))
    # underside
    under = []
    for j in range(segs):
        a = math.tau * j / segs
        wobble = 1.0 + 0.03 * math.sin(a * 5.0)
        under.append(bm.verts.new((math.cos(a) * 0.90 * wobble, math.sin(a) * 0.90 * wobble, 0.0)))
    bm.faces.new(list(reversed(under)))
    for j in range(segs):
        bm.faces.new((grid[-1][j], under[j], under[(j + 1) % segs], grid[-1][(j + 1) % segs]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    seal = bpy.data.objects.new("WaxSeal", mesh)
    bpy.context.collection.objects.link(seal)
    assign(seal, wax)
    clouds = bpy.data.textures.new("WaxClouds", "CLOUDS")
    clouds.noise_scale = 0.55
    fine = bpy.data.textures.new("WaxFine", "VORONOI" if hasattr(bpy.types, "VoronoiTexture") else "CLOUDS")
    try:
        fine.noise_scale = 0.12
    except Exception:
        pass
    add_mod(seal, "DISPLACE", texture=clouds, strength=0.045, mid_level=0.5)
    add_mod(seal, "DISPLACE", texture=fine, strength=0.008, mid_level=0.5)
    add_mod(seal, "SUBSURF", levels=3, render_levels=3)
    shade_smooth(seal)
    objs.append(seal)

    # side-view watchman's lantern stamp sitting in the recessed wax bed
    z0, z1 = 0.052, 0.086
    relief_parts = [
        extrude_poly("ReliefFoot", [(-0.18, -0.34), (0.18, -0.34), (0.16, -0.28), (-0.16, -0.28)], z0, z1),
        extrude_poly("ReliefStep", [(-0.14, -0.28), (0.14, -0.28), (0.12, -0.23), (-0.12, -0.23)], z0, z1 + 0.003),
        extrude_poly("ReliefNeck", [(-0.07, -0.23), (0.07, -0.23), (0.06, -0.16), (-0.06, -0.16)], z0, z1),
        extrude_poly("ReliefCollar", [(-0.13, -0.16), (0.13, -0.16), (0.12, -0.12), (-0.12, -0.12)], z0, z1 + 0.004),
        extrude_poly("ReliefChamber", [(-0.12, -0.12), (0.12, -0.12), (0.11, 0.14), (-0.11, 0.14)], z0, z1 + 0.005),
        extrude_poly("ReliefCap", [(-0.14, 0.14), (0.14, 0.14), (0.12, 0.18), (-0.12, 0.18)], z0, z1 + 0.006),
        extrude_poly("ReliefRoof", [(-0.13, 0.18), (0.13, 0.18), (0.035, 0.30), (-0.035, 0.30)], z0, z1 + 0.008),
        extrude_poly("ReliefFinial", [(-0.022, 0.30), (0.022, 0.30), (0.014, 0.35), (-0.014, 0.35)], z0, z1 + 0.002),
        extrude_poly("ReliefRing", [(-0.028, 0.35), (0.028, 0.35), (0.028, 0.40), (-0.028, 0.40)], z0, z1 - 0.006),
    ]
    for part in relief_parts:
        assign(part, wax)
        add_mod(part, "BEVEL", segments=2, width=0.005, limit_method="ANGLE")
        shade_smooth(part)
        objs.append(part)
    for i, x in enumerate((-0.055, 0.0, 0.055)):
        pane = extrude_poly(
            f"ReliefPane{i}",
            [(x - 0.018, -0.08), (x + 0.018, -0.08), (x + 0.016, 0.10), (x - 0.016, 0.10)],
            z0 + 0.002,
            z1 - 0.012,
        )
        assign(pane, wax)
        objs.append(pane)
    _ = brass
    return objs


def build_pawn() -> list[bpy.types.Object]:
    brass = brass_material()
    ebony = ebony_material()
    objs: list[bpy.types.Object] = []

    base = spin_profile(
        "PawnBase",
        [
            (0.02, 0.00),
            (0.42, 0.00),
            (0.44, 0.04),
            (0.38, 0.08),
            (0.40, 0.12),
            (0.34, 0.16),
            (0.30, 0.20),
            (0.32, 0.24),
            (0.22, 0.28),
            (0.16, 0.32),
        ],
    )
    assign(base, brass)
    brass_finish(base)
    objs.append(base)

    stem = spin_profile(
        "PawnStem",
        [
            (0.14, 0.32),
            (0.13, 0.40),
            (0.11, 0.70),
            (0.10, 1.05),
            (0.12, 1.18),
            (0.14, 1.24),
        ],
    )
    assign(stem, ebony)
    add_mod(stem, "SUBSURF", levels=2, render_levels=2)
    shade_smooth(stem)
    objs.append(stem)

    collar = spin_profile("PawnCollar", [(0.12, 1.22), (0.18, 1.24), (0.17, 1.30), (0.12, 1.32)])
    assign(collar, brass)
    brass_finish(collar)
    objs.append(collar)
    waist = spin_profile("PawnWaist", [(0.11, 0.78), (0.145, 0.80), (0.145, 0.84), (0.11, 0.86)])
    assign(waist, brass)
    brass_finish(waist)
    objs.append(waist)

    crown = hex_prism("PawnCrown", 0.16, 0.22, 1.32, taper=0.78)
    assign(crown, brass)
    brass_finish(crown)
    objs.append(crown)
    roof = hex_prism("PawnRoof", 0.15, 0.10, 1.54, taper=0.12)
    assign(roof, brass)
    brass_finish(roof)
    objs.append(roof)
    spire = spin_profile("PawnSpire", [(0.00, 1.64), (0.03, 1.64), (0.018, 1.74), (0.00, 1.80)], steps=32)
    assign(spire, brass)
    brass_finish(spire)
    objs.append(spire)

    # shadow catcher plus a soft contact disc so the transparent WebP stays grounded
    bpy.ops.mesh.primitive_plane_add(size=2.4, location=(0, 0, -0.001))
    floor = bpy.context.active_object
    floor.name = "ShadowCatcher"
    floor.is_shadow_catcher = True
    objs.append(floor)
    shadow = spin_profile("ContactShadow", [(0.00, 0.001), (0.46, 0.001), (0.50, 0.000)], steps=48)
    shadow_mat = new_mat("ContactShadow")
    nt = shadow_mat.node_tree
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.01, 0.01, 0.01, 1.0)
    bsdf.inputs["Roughness"].default_value = 1.0
    if "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = 0.38
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    shadow_mat.blend_method = "BLEND"
    assign(shadow, shadow_mat)
    objs.append(shadow)
    return objs


def setup_lights() -> None:
    def area(name, loc, rot, color, energy, size=2.4):
        data = bpy.data.lights.new(name, "AREA")
        data.energy = energy
        data.color = color
        data.size = size
        obj = bpy.data.objects.new(name, data)
        obj.location = loc
        obj.rotation_euler = rot
        bpy.context.collection.objects.link(obj)

    area("Key", (2.2, -2.4, 2.6), (math.radians(55), 0, math.radians(35)), (1.0, 0.72, 0.42), 140)
    area("Rim", (-2.4, 2.0, 1.8), (math.radians(65), 0, math.radians(-140)), (0.62, 0.74, 0.86), 80)
    area("Fill", (0.4, -2.8, 0.6), (math.radians(80), 0, math.radians(10)), (0.85, 0.72, 0.55), 36, 3.2)


def setup_camera(loc, look, ortho=False, ortho_scale=3.2, lens=50) -> bpy.types.Object:
    for obj in list(bpy.data.objects):
        if obj.type == "CAMERA":
            bpy.data.objects.remove(obj, do_unlink=True)
    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = lens
    if ortho:
        cam_data.type = "ORTHO"
        cam_data.ortho_scale = ortho_scale
    cam = bpy.data.objects.new("Cam", cam_data)
    cam.location = loc
    direction = Vector(look) - Vector(loc)
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(cam)
    bpy.context.scene.camera = cam
    return cam


def render_png(path: str, w: int, h: int) -> None:
    scene = bpy.context.scene
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    if not os.path.isfile(path) or os.path.getsize(path) < 1000:
        fail(f"render failed: {path}")


def save_webp(png_path: str, webp_path: str, w: int, h: int, quality: int = 90) -> None:
    img = bpy.data.images.load(png_path)
    img.scale(w, h)
    img.file_format = "WEBP"
    scene = bpy.context.scene
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.quality = quality
    img.save_render(webp_path, scene=scene)
    bpy.data.images.remove(img)
    if not os.path.isfile(webp_path) or os.path.getsize(webp_path) < 1000:
        fail(f"webp write failed: {webp_path}")


def clear_objects() -> None:
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)


def render_hero(builder, png_name: str, webp_name: str, size: tuple[int, int], cam_loc, look, master=1024, ortho=False, ortho_scale=3.2) -> None:
    reset_scene()
    builder()
    setup_lights()
    setup_camera(cam_loc, look, ortho=ortho, ortho_scale=ortho_scale, lens=55)
    png = os.path.join(TMP, png_name)
    mw = master if size[0] >= size[1] else int(master * size[0] / size[1])
    mh = master if size[1] >= size[0] else int(master * size[1] / size[0])
    render_png(png, mw, mh)
    save_webp(png, os.path.join(OUT, webp_name), size[0], size[1])


def render_proof() -> None:
    reset_scene()
    # place three models side by side
    lantern = build_lantern(True)
    for obj in lantern:
        obj.location.x -= 2.1
    seal = build_seal()
    pawn = build_pawn()
    for obj in pawn:
        obj.location.x += 2.1
    setup_lights()
    # dark slate sweep
    world = bpy.data.worlds.new("Studio")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.08, 0.09, 0.10, 1.0)
    bg.inputs["Strength"].default_value = 0.35
    bpy.context.scene.render.film_transparent = False

    shots = []
    cams = [
        ((0.0, -7.6, 2.7), (0.0, 0.0, 0.9)),
        ((4.9, -5.8, 2.9), (0.0, 0.0, 0.9)),
        ((7.8, 0.5, 2.5), (0.0, 0.0, 0.9)),
    ]
    for i, (loc, look) in enumerate(cams):
        setup_camera(loc, look, lens=45)
        path = os.path.join(TMP, f"proof_{i}.png")
        render_png(path, 512, 512)
        shots.append(path)

    # clay pass of the same three angles, smaller, stacked under
    clay = clay_material()
    for obj in bpy.data.objects:
        if obj.type == "MESH" and obj.name != "ShadowCatcher":
            assign(obj, clay)
    clay_shots = []
    for i, (loc, look) in enumerate(cams):
        setup_camera(loc, look, lens=45)
        path = os.path.join(TMP, f"clay_{i}.png")
        render_png(path, 512, 512)
        clay_shots.append(path)

    # composite 1536x1024 contact sheet with Blender images
    sheet = bpy.data.images.new("proof", 1536, 1024, alpha=False)
    pixels = [0.10, 0.11, 0.12, 1.0] * (1536 * 1024)
    def blit(src_path: str, ox: int, oy: int, tw: int, th: int) -> None:
        src = bpy.data.images.load(src_path)
        src.scale(tw, th)
        sp = list(src.pixels)
        for y in range(th):
            for x in range(tw):
                si = (y * tw + x) * 4
                di = ((oy + y) * 1536 + (ox + x)) * 4
                pixels[di : di + 4] = sp[si : si + 4]
        bpy.data.images.remove(src)

    for i, path in enumerate(shots):
        blit(path, i * 512, 512, 512, 512)
    for i, path in enumerate(clay_shots):
        blit(path, i * 512, 0, 512, 512)
    sheet.pixels = pixels
    sheet.file_format = "JPEG"
    jpg = os.path.join(PROOF, "turnaround-proof.jpg")
    sheet.filepath_raw = jpg
    sheet.save()
    if not os.path.isfile(jpg) or os.path.getsize(jpg) < 1000:
        fail("proof sheet missing")


def main() -> None:
    render_hero(lambda: build_lantern(True), "lantern-lit.png", "gas-lantern-lit.webp", (512, 640), (2.6, -3.6, 1.7), (0, 0, 0.95))
    render_hero(lambda: build_lantern(False), "lantern-low.png", "gas-lantern-low.webp", (512, 640), (2.6, -3.6, 1.7), (0, 0, 0.95))
    render_hero(build_seal, "seal.png", "wax-seal.webp", (384, 384), (0.42, -1.05, 2.7), (0, 0, 0.06), master=768)
    render_hero(build_pawn, "pawn.png", "investigator-pawn.webp", (256, 384), (2.4, -3.4, 1.25), (0, 0, 0.88))
    render_proof()
    print("v1.412 3D assets written to", OUT)


if __name__ == "__main__":
    main()
