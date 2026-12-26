#!/usr/bin/env python3
"""London Horror v1.420 - layered parchment board: orchestrated Blender (bpy) pipeline.

Stages:
  1 bones      slab, molded dark frame, recessed winding Thames, arched bridges,
               five raised beveled platforms, small rotunda platform, locked camera, anchors
  2 carve      buildings and landmarks per district, rotunda = Royal Observatory, Greenwich
  3 materials  procedural parchment veneer, engraved lines, woods, soot, near-black river
  4 light      day and dusk lighting, antique finish, final WebP exports, concept comparison
"""
from __future__ import annotations

import hashlib
import json
import math
import os
import random
import sys

try:
    import bmesh
    import bpy
    from bpy_extras.object_utils import world_to_camera_view
    from mathutils import Vector
except ImportError:
    bpy = None

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BLUEPRINT_DIR = os.path.join(os.path.dirname(__file__), "blueprints", "board")
CONCEPT = os.path.join(BLUEPRINT_DIR, "concept-board-layered-parchment.png")
OUT = os.path.join(ROOT, "public", "assets", "3d", "board")
PROOF = os.path.join(os.path.dirname(__file__), "board-proofs")
STATE = os.path.join(os.path.dirname(__file__), "_board_state")
TMP = os.path.join(os.path.dirname(__file__), "_tmp_board")

MASTER = (3600, 2400)
FINAL = (1800, 1200)
PHONE = (900, 600)
BUDGET = {
    "london-board-day.webp": 320 * 1024,
    "london-board-dusk.webp": 320 * 1024,
    "london-board-day-sm.webp": 120 * 1024,
    "london-board-dusk-sm.webp": 120 * 1024,
    "board-anchors.json": 8 * 1024,
}

DISTRICTS = {
    "mayfair": {"where": "upper left", "sites": ["L-MB1", "L-MB2", "L-MB3", "L-MBH"]},
    "city": {"where": "upper center", "sites": ["L-TC1", "L-TC2", "L-TC3", "L-TC4", "L-TCH"]},
    "whitechapel": {"where": "upper right", "sites": ["L-WC1", "L-WC2", "L-WC3", "L-WCH"]},
    "southwark": {"where": "lower left", "sites": ["L-SB1", "L-SB2", "L-SB3", "L-SB4", "L-SBH"]},
    "docks": {"where": "right side, reaching lower right", "sites": ["L-DL1", "L-DL2", "L-DL3", "L-DL4", "L-DLH"]},
}

CAMERA = {"elevation_deg": 56.0, "azimuth_deg": 22.0, "lens_mm": 58.0, "aspect": 1.5}
SEED = 1856
BOARD_W = 30.0
BOARD_D = 20.0
BOARD_H = 1.12
PLATFORM_H = 0.42
RIVER_DEPTH = 0.56
FRAME_W = 1.18
GLB_BUDGET = int(4.5 * 1024 * 1024)
SITE_IDS = [
    "L-MB1", "L-MB2", "L-MB3", "L-MBH",
    "L-TC1", "L-TC2", "L-TC3", "L-TC4", "L-TCH",
    "L-WC1", "L-WC2", "L-WC3", "L-WCH",
    "L-SB1", "L-SB2", "L-SB3", "L-SB4", "L-SBH",
    "L-DL1", "L-DL2", "L-DL3", "L-DL4", "L-DLH",
]

# Board plan: +Y is the far/north edge, -Y is the near/south edge.
PLATFORM_BASE = {
    "mayfair": [(-13.5, 3.5), (-7.4, 3.3), (-7.0, 8.7), (-13.6, 8.8)],
    "city": [(-5.5, 3.0), (-2.4, 2.55), (1.6, 2.7), (3.6, 4.0), (3.8, 8.7), (-5.4, 8.8), (-6.1, 5.6)],
    "whitechapel": [(6.4, 3.7), (13.5, 3.5), (13.6, 8.9), (6.2, 8.8)],
    "southwark": [(-13.5, -8.7), (-1.6, -8.8), (-0.8, -3.6), (-5.0, -2.4), (-13.4, -2.7)],
    "docks": [(7.3, -1.7), (10.4, -2.5), (13.5, -4.7), (13.5, -8.4), (9.5, -8.5), (9.1, -5.7), (7.1, -5.3)],
}
LABEL_XY = {
    "mayfair": (-10.3, 6.55),
    "city": (-0.6, 4.7),
    "whitechapel": (11.35, 4.85),
    "southwark": (-8.4, -3.8),
    "docks": (10.8, -3.3),
}
SITE_XY = {
    "mayfair": {"L-MB1": (-12.55, 7.85), "L-MB2": (-10.15, 7.85), "L-MB3": (-7.85, 7.85), "L-MBH": (-11.35, 6.55)},
    "city": {"L-TC1": (-4.15, 7.15), "L-TC2": (-0.55, 6.55), "L-TC3": (-3.15, 6.15), "L-TC4": (2.35, 7.05), "L-TCH": (2.55, 5.55)},
    "whitechapel": {"L-WC1": (8.35, 7.25), "L-WC2": (10.55, 7.15), "L-WC3": (12.85, 7.85), "L-WCH": (7.35, 6.35)},
    "southwark": {"L-SB1": (-9.55, -6.85), "L-SB2": (-12.35, -7.25), "L-SB3": (-11.25, -7.45), "L-SB4": (-4.25, -7.15), "L-SBH": (-3.15, -6.85)},
    "docks": {"L-DL1": (8.15, -4.55), "L-DL2": (9.70, -5.15), "L-DL3": (11.55, -5.05), "L-DL4": (11.30, -7.15), "L-DLH": (12.70, -4.35)},
}
ROTUNDA_XY = (11.3, -7.15)
RIVER_LINE = [
    (-15.3, 0.9),
    (-11.4, 1.7),
    (-7.6, 2.35),
    (-3.6, 1.7),
    (0.2, 0.7),
    (3.8, 1.55),
    (7.4, 0.85),
    (10.4, -1.3),
    (12.8, -3.4),
    (15.3, -5.5),
]
BRIDGE_SPANS = [
    ((-8.8, 2.15), (-8.6, -2.55)),
    ((-1.2, 1.15), (-1.4, -2.7)),
    ((6.6, 1.05), (6.4, -2.35)),
    ((11.4, -2.55), (10.2, -5.35)),
]

ANCHOR_POINTS: dict = {}
PLATFORM_POLYS: dict = {}


def fail(msg: str) -> None:
    print("BOARD ERROR:", msg, file=sys.stderr)
    raise SystemExit(1)


def rng_for(tag: str) -> random.Random:
    return random.Random(f"{SEED}:{tag}")


def ensure_collection(name: str):
    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(col)
    return col


def link_obj(obj, col_name: str):
    col = ensure_collection(col_name)
    if obj.name not in col.objects:
        col.objects.link(obj)
    root = bpy.context.scene.collection
    if obj.name in root.objects:
        root.objects.unlink(obj)
    return obj


def reset_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.samples = 16
    s.cycles.use_denoising = True
    s.render.film_transparent = False
    try:
        s.view_settings.view_transform = "AgX"
        s.view_settings.look = "AgX - Low Contrast"
    except TypeError:
        s.view_settings.view_transform = "Filmic"
    s.unit_settings.system = "METRIC"
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGB"
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.refresh_devices()
        metal = [d for d in prefs.devices if d.type == "METAL"]
        if metal:
            for d in prefs.devices:
                d.use = d.type == "METAL"
            s.cycles.device = "GPU"
        else:
            s.cycles.device = "CPU"
    except Exception:
        s.cycles.device = "CPU"
    for name in (
        "BOARD",
        "RIVER",
        "PLATFORMS",
        "BUILDINGS_MAYFAIR",
        "BUILDINGS_CITY",
        "BUILDINGS_WHITECHAPEL",
        "BUILDINGS_SOUTHWARK",
        "BUILDINGS_DOCKS",
        "ROTUNDA",
        "SITES",
        "ANCHORS",
        "LIGHTS",
        "CAMERA",
    ):
        ensure_collection(name)


def shade_smooth(obj) -> None:
    mesh = obj.data
    if hasattr(mesh, "shade_smooth"):
        mesh.shade_smooth()
    else:
        for poly in mesh.polygons:
            poly.use_smooth = True


def add_mod(obj, kind: str, **kw):
    mod = obj.modifiers.new(name=kind, type=kind)
    for key, val in kw.items():
        setattr(mod, key, val)
    return mod


def apply_mods(obj) -> None:
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.select_set(False)


def new_mat(name: str):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.node_tree.nodes.clear()
    return mat


def principled(mat):
    nt = mat.node_tree
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return nt, bsdf


def assign(obj, mat) -> None:
    if obj.type != "MESH":
        return
    obj.data.materials.clear()
    obj.data.materials.append(mat)


def mesh_from_bm(name: str, bm) -> object:
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def rounded_rect(width: float, depth: float, radius: float, steps: int = 6) -> list[tuple[float, float]]:
    hw, hd = width / 2.0, depth / 2.0
    r = min(radius, hw - 0.05, hd - 0.05)
    corners = [
        (hw - r, hd - r, 0.0),
        (-hw + r, hd - r, math.pi / 2),
        (-hw + r, -hd + r, math.pi),
        (hw - r, -hd + r, 3 * math.pi / 2),
    ]
    pts = []
    for cx, cy, a0 in corners:
        for i in range(steps):
            a = a0 + (math.pi / 2) * i / steps
            pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    return pts


def molded_profile(kind: str) -> list[tuple[float, float]]:
    if kind == "frame":
        # cove + bead + fillet, wide picture-frame molding
        return [
            (0.00, 0.00),
            (1.18, 0.00),
            (1.18, 0.28),
            (1.02, 0.48),
            (0.88, 0.38),
            (0.74, 0.72),
            (0.58, 0.60),
            (0.42, 0.96),
            (0.28, 0.84),
            (0.12, 1.24),
            (0.00, 1.08),
        ]
    if kind == "slab":
        return [
            (0.00, 0.00),
            (0.22, 0.00),
            (0.30, 0.12),
            (0.22, 0.30),
            (0.12, 0.46),
            (0.00, 0.54),
        ]
    return [
        (0.00, 0.00),
        (0.10, 0.00),
        (0.16, 0.06),
        (0.10, 0.13),
        (0.04, 0.17),
        (0.00, 0.15),
    ]


def mitered_picture_frame(name, profile, inner_w, inner_d):
    """Four straight molding runs with 45-degree miters and no corner gaps."""
    hw, hd = inner_w / 2.0, inner_d / 2.0
    # outward normals and along-edge directions for S, E, N, W
    sides = [
        ((0.0, -1.0), (1.0, 0.0), hd),
        ((1.0, 0.0), (0.0, 1.0), hw),
        ((0.0, 1.0), (-1.0, 0.0), hd),
        ((-1.0, 0.0), (0.0, -1.0), hw),
    ]
    bm = bmesh.new()
    rings = []
    samples = 18
    for nx, ny, _half in [(s[0][0], s[0][1], s[2]) for s in sides]:
        pass
    corners = [(-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)]
    for i in range(4):
        a = corners[i]
        b = corners[(i + 1) % 4]
        nx, ny = sides[i][0]
        for s in range(samples):
            t = s / samples
            x = a[0] + (b[0] - a[0]) * t
            y = a[1] + (b[1] - a[1]) * t
            # pull the end samples onto the miter so neighbouring runs meet
            if s == 0:
                x += nx * 0.0
            ring = []
            for px, pz in profile:
                ring.append(bm.verts.new((x + nx * px, y + ny * px, pz)))
            rings.append(ring)
        # miter corner ring: average of this side's outward and the next
        nx2, ny2 = sides[(i + 1) % 4][0]
        mx, my = nx + nx2, ny + ny2
        ml = math.hypot(mx, my) or 1.0
        mx, my = mx / ml, my / ml
        # scale so the miter reaches the outer corner
        reach = 1.0 / max(abs(mx * nx + my * ny), 0.35)
        ring = []
        cx, cy = b
        for px, pz in profile:
            ring.append(bm.verts.new((cx + mx * px * reach, cy + my * px * reach, pz)))
        rings.append(ring)
    n = len(rings)
    for i in range(n):
        a = rings[i]
        b = rings[(i + 1) % n]
        for k in range(len(profile) - 1):
            bm.faces.new((a[k], b[k], b[k + 1], a[k + 1]))
        bm.faces.new((a[-1], b[-1], b[0], a[0]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0008)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = mesh_from_bm(name, bm)
    return obj


def sweep_profile_along_rect(name, profile, width, depth, corner_radius):
    path = rounded_rect(width, depth, corner_radius, steps=7)
    bm = bmesh.new()
    rings = []
    n = len(path)
    for i, (x, y) in enumerate(path):
        prev = path[(i - 1) % n]
        nxt = path[(i + 1) % n]
        tx, ty = nxt[0] - prev[0], nxt[1] - prev[1]
        length = math.hypot(tx, ty) or 1.0
        nx, ny = ty / length, -tx / length
        ring = []
        for px, pz in profile:
            ring.append(bm.verts.new((x + nx * px, y + ny * px, pz)))
        rings.append(ring)
    for i in range(n):
        a = rings[i]
        b = rings[(i + 1) % n]
        for k in range(len(profile) - 1):
            bm.faces.new((a[k], b[k], b[k + 1], a[k + 1]))
        bm.faces.new((a[-1], b[-1], b[0], a[0]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = mesh_from_bm(name, bm)
    shade_smooth(obj)
    return obj


def hand_cut_polygon(points, jitter, seed):
    rnd = random.Random(seed)
    out = []
    n = len(points)
    for i, (x, y) in enumerate(points):
        nx, ny = points[(i + 1) % n]
        out.append((x + (rnd.random() - 0.5) * jitter, y + (rnd.random() - 0.5) * jitter))
        mx = (x + nx) * 0.5 + (rnd.random() - 0.5) * jitter * 0.45
        my = (y + ny) * 0.5 + (rnd.random() - 0.5) * jitter * 0.45
        out.append((mx, my))
    return out


def extrude_beveled_slab(name, polygon, z0, height, bevel_width, bevel_segments=3):
    bm = bmesh.new()
    bot = [bm.verts.new((x, y, z0)) for x, y in polygon]
    top = [bm.verts.new((x, y, z0 + height)) for x, y in polygon]
    bm.faces.new(list(reversed(bot)))
    bm.faces.new(top)
    for i in range(len(polygon)):
        j = (i + 1) % len(polygon)
        bm.faces.new((bot[i], bot[j], top[j], top[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = mesh_from_bm(name, bm)
    add_mod(obj, "BEVEL", width=bevel_width, segments=bevel_segments, limit_method="ANGLE", angle_limit=math.radians(30))
    apply_mods(obj)
    shade_smooth(obj)
    return obj


def resample_line(points, count):
    if len(points) < 2:
        return points[:]
    segs = []
    total = 0.0
    for a, b in zip(points, points[1:]):
        d = math.hypot(b[0] - a[0], b[1] - a[1])
        segs.append(d)
        total += d
    out = []
    for i in range(count):
        t = total * i / (count - 1)
        acc = 0.0
        for (a, b), d in zip(zip(points, points[1:]), segs):
            if acc + d >= t or (a, b) == (points[-2], points[-1]):
                u = 0.0 if d == 0 else (t - acc) / d
                out.append((a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u))
                break
            acc += d
    return out


def river_normals(line):
    norms = []
    for i, (x, y) in enumerate(line):
        if i == 0:
            dx, dy = line[1][0] - x, line[1][1] - y
        elif i == len(line) - 1:
            dx, dy = x - line[i - 1][0], y - line[i - 1][1]
        else:
            dx, dy = line[i + 1][0] - line[i - 1][0], line[i + 1][1] - line[i - 1][1]
        length = math.hypot(dx, dy) or 1.0
        norms.append((-dy / length, dx / length))
    return norms


def carve_river_channel(board, centerline, width, depth):
    rnd = rng_for("river")
    line = resample_line(centerline, 48)
    norms = river_normals(line)
    bm = bmesh.new()
    top_l, top_r, bot_l, bot_r = [], [], [], []
    for i, ((x, y), (nx, ny)) in enumerate(zip(line, norms)):
        wobble = 0.08 * math.sin(i * 0.7) + (rnd.random() - 0.5) * 0.06
        half = width * 0.5 + wobble
        top_l.append(bm.verts.new((x + nx * half, y + ny * half, 0.08)))
        top_r.append(bm.verts.new((x - nx * half, y - ny * half, 0.08)))
        bot_l.append(bm.verts.new((x + nx * (half - 0.28), y + ny * (half - 0.28), -depth)))
        bot_r.append(bm.verts.new((x - nx * (half - 0.28), y - ny * (half - 0.28), -depth)))
    for i in range(len(line) - 1):
        bm.faces.new((top_l[i], top_l[i + 1], bot_l[i + 1], bot_l[i]))
        bm.faces.new((top_r[i + 1], top_r[i], bot_r[i], bot_r[i + 1]))
        bm.faces.new((bot_l[i], bot_l[i + 1], bot_r[i + 1], bot_r[i]))
        bm.faces.new((top_l[i + 1], top_l[i], top_r[i], top_r[i + 1]))
    bm.faces.new((top_l[0], top_r[0], bot_r[0], bot_l[0]))
    bm.faces.new((top_r[-1], top_l[-1], bot_l[-1], bot_r[-1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    cutter = mesh_from_bm("RiverCutter", bm)
    cutter.hide_render = True
    mod = board.modifiers.new("RiverCut", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.object = cutter
    if hasattr(mod, "solver"):
        try:
            mod.solver = "EXACT"
        except TypeError:
            pass
    bpy.context.view_layer.update()
    before = len(board.data.vertices)
    apply_mods(board)
    bpy.data.objects.remove(cutter, do_unlink=True)
    carved = min((v.co.z for v in board.data.vertices), default=0.0)
    if len(board.data.vertices) <= before or carved > -depth * 0.5:
        fail(f"river cut did not carve the slab (verts {before}->{len(board.data.vertices)}, min z {carved:.3f})")

    water_bm = bmesh.new()
    left, right = [], []
    for (x, y), (nx, ny) in zip(line, norms):
        half = width * 0.34
        left.append(water_bm.verts.new((x + nx * half, y + ny * half, -depth + 0.03)))
        right.append(water_bm.verts.new((x - nx * half, y - ny * half, -depth + 0.03)))
    for i in range(len(line) - 1):
        water_bm.faces.new((left[i], left[i + 1], right[i + 1], right[i]))
    water = mesh_from_bm("ThamesWater", water_bm)
    link_obj(water, "RIVER")
    shade_smooth(water)

    bank_bm = bmesh.new()
    for side in (1, -1):
        a, b = [], []
        for (x, y), (nx, ny) in zip(line, norms):
            a.append(bank_bm.verts.new((x + nx * side * width * 0.36, y + ny * side * width * 0.36, -depth + 0.06)))
            b.append(bank_bm.verts.new((x + nx * side * (width * 0.50 + 0.10), y + ny * side * (width * 0.50 + 0.10), 0.012)))
        for i in range(len(line) - 1):
            if side > 0:
                bank_bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
            else:
                bank_bm.faces.new((a[i + 1], a[i], b[i], b[i + 1]))
    banks = mesh_from_bm("ThamesBanks", bank_bm)
    link_obj(banks, "RIVER")
    return water, banks


def arched_bridge(name, start, end, arches=2, camber=0.02):
    sx, sy = start
    ex, ey = end
    dx, dy = ex - sx, ey - sy
    length = math.hypot(dx, dy) or 1.0
    ux, uy = dx / length, dy / length
    px, py = -uy, ux
    width = 0.86
    z_deck = 0.34
    parts = []

    deck_pts = []
    steps = 10
    for i in range(steps + 1):
        t = i / steps
        x = sx + dx * t
        y = sy + dy * t
        z = z_deck + math.sin(t * math.pi) * max(camber, 0.08) * 4.2
        deck_pts.append((x, y, z))
    bm = bmesh.new()
    left, right = [], []
    for x, y, z in deck_pts:
        left.append(bm.verts.new((x + px * width * 0.5, y + py * width * 0.5, z)))
        right.append(bm.verts.new((x - px * width * 0.5, y - py * width * 0.5, z)))
    for i in range(steps):
        bm.faces.new((left[i], left[i + 1], right[i + 1], right[i]))
    # thickness
    left_b, right_b = [], []
    for x, y, z in deck_pts:
        left_b.append(bm.verts.new((x + px * width * 0.5, y + py * width * 0.5, z - 0.08)))
        right_b.append(bm.verts.new((x - px * width * 0.5, y - py * width * 0.5, z - 0.08)))
    for i in range(steps):
        bm.faces.new((left[i + 1], left[i], left_b[i], left_b[i + 1]))
        bm.faces.new((right[i], right[i + 1], right_b[i + 1], right_b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    deck = mesh_from_bm(name + "_deck", bm)
    add_mod(deck, "BEVEL", width=0.015, segments=2)
    apply_mods(deck)
    parts.append(deck)

    for side in (1, -1):
        pbm = bmesh.new()
        top, bot = [], []
        for x, y, z in deck_pts:
            top.append(pbm.verts.new((x + px * side * width * 0.48, y + py * side * width * 0.48, z + 0.22)))
            bot.append(pbm.verts.new((x + px * side * width * 0.48, y + py * side * width * 0.48, z)))
        for i in range(steps):
            pbm.faces.new((bot[i], bot[i + 1], top[i + 1], top[i]))
        parapet = mesh_from_bm(f"{name}_parapet_{side}", pbm)
        add_mod(parapet, "SOLIDIFY", thickness=0.05)
        apply_mods(parapet)
        parts.append(parapet)

    for i in range(arches):
        t = (i + 1) / (arches + 1)
        cx = sx + dx * t
        cy = sy + dy * t
        # proud arch ring under the deck, open at the bottom so the river shows through
        ring = bmesh.new()
        segs = 14
        outer_f, outer_b, inner_f, inner_b = [], [], [], []
        for s in range(segs + 1):
            a = math.pi * s / segs
            ox = math.cos(a) * 0.40
            oz = math.sin(a) * 0.36
            ix = math.cos(a) * 0.28
            iz = math.sin(a) * 0.24
            for bucket, rad_x, rad_z, along in (
                (outer_f, ox, oz, 0.52),
                (outer_b, ox, oz, -0.52),
                (inner_f, ix, iz, 0.52),
                (inner_b, ix, iz, -0.52),
            ):
                bucket.append(ring.verts.new((
                    cx + ux * along + px * rad_x,
                    cy + uy * along + py * rad_x,
                    0.02 + rad_z,
                )))
        for s in range(segs):
            ring.faces.new((outer_f[s], outer_f[s + 1], outer_b[s + 1], outer_b[s]))
            ring.faces.new((inner_b[s], inner_b[s + 1], inner_f[s + 1], inner_f[s]))
            ring.faces.new((outer_f[s], inner_f[s], inner_f[s + 1], outer_f[s + 1]))
            ring.faces.new((outer_b[s + 1], inner_b[s + 1], inner_b[s], outer_b[s]))
        arch = mesh_from_bm(f"{name}_arch_{i}", ring)
        add_mod(arch, "BEVEL", width=0.012, segments=2)
        apply_mods(arch)
        shade_smooth(arch)
        parts.append(arch)

    for tag, (x, y) in (("a", start), ("b", end)):
        abut = extrude_beveled_slab(
            f"{name}_abut_{tag}",
            [
                (x + px * 0.48 + ux * 0.18, y + py * 0.48 + uy * 0.18),
                (x - px * 0.48 + ux * 0.18, y - py * 0.48 + uy * 0.18),
                (x - px * 0.48 - ux * 0.18, y - py * 0.48 - uy * 0.18),
                (x + px * 0.48 - ux * 0.18, y + py * 0.48 - uy * 0.18),
            ],
            -0.22,
            0.30,
            0.03,
            2,
        )
        parts.append(abut)

    for obj in parts:
        link_obj(obj, "RIVER")
    return parts


def box_mesh(name, sx, sy, sz, loc, bevel=0.02):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    add_mod(obj, "BEVEL", width=bevel, segments=2, limit_method="ANGLE", angle_limit=math.radians(25))
    apply_mods(obj)
    return obj


def add_windows(prefix, loc, size, rows, cols, col_name):
    x, y, z = loc
    w, d, h = size
    made = []
    for r in range(rows):
        for c in range(cols):
            wx = x - w * 0.32 + (c + 0.5) * (w * 0.64 / max(cols, 1))
            wz = z - h * 0.28 + (r + 0.55) * (h * 0.55 / max(rows, 1))
            win = box_mesh(f"{prefix}_win_{r}_{c}", 0.10, 0.04, 0.14, (wx, y - d * 0.5 - 0.005, wz), bevel=0.006)
            sill = box_mesh(f"{prefix}_sill_{r}_{c}", 0.12, 0.05, 0.02, (wx, y - d * 0.5 - 0.01, wz - 0.08), bevel=0.004)
            lintel = box_mesh(f"{prefix}_lintel_{r}_{c}", 0.12, 0.045, 0.02, (wx, y - d * 0.5 - 0.01, wz + 0.08), bevel=0.004)
            for obj in (win, sill, lintel):
                link_obj(obj, col_name)
                made.append(obj)
    return made


def pitched_roof(name, loc, size, rise, col_name):
    x, y, z = loc
    w, d, h = size
    bm = bmesh.new()
    hw, hd = w * 0.54, d * 0.54
    z0 = z + h * 0.5
    v = [
        bm.verts.new((x - hw, y - hd, z0)),
        bm.verts.new((x + hw, y - hd, z0)),
        bm.verts.new((x + hw, y + hd, z0)),
        bm.verts.new((x - hw, y + hd, z0)),
        bm.verts.new((x - hw, y, z0 + rise)),
        bm.verts.new((x + hw, y, z0 + rise)),
    ]
    bm.faces.new((v[0], v[1], v[5], v[4]))
    bm.faces.new((v[2], v[3], v[4], v[5]))
    bm.faces.new((v[0], v[4], v[3]))
    bm.faces.new((v[1], v[2], v[5]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    roof = mesh_from_bm(name, bm)
    add_mod(roof, "BEVEL", width=0.012, segments=2)
    apply_mods(roof)
    link_obj(roof, col_name)
    # slate rows
    for i in range(4):
        t = (i + 1) / 5
        strip = box_mesh(
            f"{name}_slate_{i}",
            w * 0.52,
            0.025,
            0.012,
            (x, y - hd * (1 - t) * 0.7, z0 + rise * t),
            bevel=0.003,
        )
        link_obj(strip, col_name)
    return roof


def chimney(name, loc, height, col_name, lean=0.0):
    x, y, z = loc
    stack = box_mesh(name, 0.10, 0.10, height, (x, y, z + height * 0.5), bevel=0.012)
    stack.rotation_euler[1] = math.radians(lean)
    link_obj(stack, col_name)
    cap = box_mesh(name + "_cap", 0.13, 0.13, 0.03, (x, y, z + height + 0.02), bevel=0.006)
    link_obj(cap, col_name)
    pot = lathe(name + "_pot", [(0.025, 0.0), (0.03, 0.02), (0.022, 0.07), (0.028, 0.09)], segments=16)
    pot.location = (x, y, z + height + 0.03)
    link_obj(pot, col_name)
    return [stack, cap, pot]


def building(name, footprint, height, roof, **details):
    x, y = footprint
    w = details.get("w", 0.9)
    d = details.get("d", 0.7)
    z0 = details.get("z0", PLATFORM_H)
    col = details.get("collection", "BUILDINGS_MAYFAIR")
    rows = details.get("rows", 3)
    cols = details.get("cols", 2)
    lean = details.get("lean", 0.0)
    body = box_mesh(name, w, d, height, (x, y, z0 + height * 0.5), bevel=0.025)
    body.rotation_euler[1] = math.radians(lean)
    link_obj(body, col)
    add_windows(name, (x, y, z0 + height * 0.5), (w, d, height), rows, cols, col)
    door = box_mesh(name + "_door", 0.14, 0.04, 0.22, (x, y - d * 0.5 - 0.01, z0 + 0.12), bevel=0.008)
    step = box_mesh(name + "_step", 0.18, 0.08, 0.03, (x, y - d * 0.5 - 0.05, z0 + 0.015), bevel=0.006)
    link_obj(door, col)
    link_obj(step, col)
    if roof == "pitch":
        pitched_roof(name + "_roof", (x, y, z0 + height * 0.5), (w, d, height), details.get("rise", 0.28), col)
    chim_n = details.get("chimneys", 1)
    for i in range(chim_n):
        chimney(
            f"{name}_chim_{i}",
            (x - w * 0.25 + i * 0.22, y + d * 0.15, z0 + height + details.get("rise", 0.22)),
            details.get("chim_h", 0.28),
            col,
            lean=details.get("chim_lean", 0.0) if i == 0 else 0.0,
        )
    return body


def lathe(name, profile, segments=64):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts = [bm.verts.new((r, 0.0, z)) for r, z in profile]
    for a, b in zip(verts, verts[1:]):
        bm.edges.new((a, b))
    geom = list(bm.verts) + list(bm.edges)
    bmesh.ops.spin(bm, geom=geom, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=segments, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0004)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    shade_smooth(obj)
    add_mod(obj, "BEVEL", width=0.006, segments=2)
    apply_mods(obj)
    return obj


def dome(name, radius, ribs=8, lantern=True):
    profile = []
    for i in range(13):
        a = (math.pi / 2) * i / 12
        profile.append((math.cos(a) * radius, math.sin(a) * radius))
    obj = lathe(name, profile, segments=32)
    parts = [obj]
    for i in range(ribs):
        ang = math.tau * i / ribs
        bm = bmesh.new()
        steps = 10
        left, right = [], []
        for j in range(steps + 1):
            a = (math.pi / 2) * j / steps
            r = math.cos(a) * radius + 0.02
            z = math.sin(a) * radius + 0.012
            tx, ty = -math.sin(ang) * 0.016, math.cos(ang) * 0.016
            cx, cy = math.cos(ang) * r, math.sin(ang) * r
            left.append(bm.verts.new((cx + tx, cy + ty, z)))
            right.append(bm.verts.new((cx - tx, cy - ty, z)))
        for j in range(steps):
            bm.faces.new((left[j], left[j + 1], right[j + 1], right[j]))
        rib = mesh_from_bm(f"{name}_rib_{i}", bm)
        shade_smooth(rib)
        parts.append(rib)
    if lantern:
        drum = lathe(name + "_lantern", [(radius * 0.18, 0.0), (radius * 0.20, 0.04), (radius * 0.16, 0.16), (radius * 0.18, 0.20)], segments=20)
        drum.location.z = radius * 0.92
        ball = lathe(name + "_ball", [(0.0, 0.0), (0.05, 0.03), (0.0, 0.08)], segments=16)
        ball.location.z = radius * 0.92 + 0.20
        parts.extend([drum, ball])
    return parts


def colonnade(name, count, radius, column_profile):
    cols = []
    for i in range(count):
        ang = math.tau * i / count
        col = lathe(f"{name}_{i}", column_profile, segments=24)
        col.location = (math.cos(ang) * radius, math.sin(ang) * radius, 0.0)
        cols.append(col)
    return cols


def arched_train_shed(name, length, span, ribs=9):
    parts = []
    bm = bmesh.new()
    steps = 16
    left, right = [], []
    for i in range(steps + 1):
        a = math.pi * i / steps
        y = math.cos(a) * span * 0.5
        z = math.sin(a) * span * 0.42
        left.append(bm.verts.new((-length * 0.5, y, z)))
        right.append(bm.verts.new((length * 0.5, y, z)))
    for i in range(steps):
        bm.faces.new((left[i], left[i + 1], right[i + 1], right[i]))
    shed = mesh_from_bm(name, bm)
    shade_smooth(shed)
    parts.append(shed)
    for end, x in (("w", -length * 0.5), ("e", length * 0.5)):
        wall = box_mesh(f"{name}_end_{end}", 0.06, span * 0.92, span * 0.38, (x, 0.0, span * 0.18), bevel=0.01)
        parts.append(wall)
    for i in range(ribs):
        t = -length * 0.5 + length * i / (ribs - 1)
        bm = bmesh.new()
        steps = 14
        left, right = [], []
        for j in range(steps + 1):
            a = math.pi * j / steps
            y = math.cos(a) * span * 0.5
            z = math.sin(a) * span * 0.42 + 0.025
            left.append(bm.verts.new((t - 0.018, y, z)))
            right.append(bm.verts.new((t + 0.018, y, z)))
        for j in range(steps):
            bm.faces.new((left[j], left[j + 1], right[j + 1], right[j]))
        rib = mesh_from_bm(f"{name}_rib_{i}", bm)
        shade_smooth(rib)
        parts.append(rib)
    for i in range(5):
        y = -span * 0.32 + i * span * 0.16
        z = math.sqrt(max(0.0, 1.0 - (y / (span * 0.5)) ** 2)) * span * 0.42 + 0.02
        seam = box_mesh(f"{name}_seam_{i}", length * 0.92, 0.018, 0.018, (0.0, y, z), bevel=0.003)
        parts.append(seam)
    return parts


def crane(name, height, jib_angle):
    base = box_mesh(name + "_base", 0.28, 0.28, 0.10, (0, 0, 0.05), bevel=0.015)
    post = box_mesh(name + "_post", 0.08, 0.08, height, (0, 0, height * 0.5), bevel=0.01)
    jib = box_mesh(name + "_jib", height * 0.7, 0.05, 0.05, (height * 0.28, 0, height * 0.92), bevel=0.008)
    jib.rotation_euler[1] = math.radians(jib_angle)
    tie = box_mesh(name + "_tie", height * 0.45, 0.02, 0.02, (height * 0.16, 0, height * 0.78), bevel=0.004)
    tie.rotation_euler[1] = math.radians(jib_angle + 18)
    return [base, post, jib, tie]


def ship_hull(name, length, masts=2):
    hull = box_mesh(name, length, 0.28, 0.16, (0, 0, 0.08), bevel=0.03)
    parts = [hull]
    for i in range(masts):
        x = -length * 0.25 + i * (length * 0.5 / max(masts - 1, 1) if masts > 1 else 0)
        mast = box_mesh(f"{name}_mast_{i}", 0.03, 0.03, 0.85, (x, 0, 0.55), bevel=0.004)
        yard = box_mesh(f"{name}_yard_{i}", 0.03, 0.42, 0.03, (x, 0, 0.78), bevel=0.004)
        parts.extend([mast, yard])
    return parts


def mat_clay():
    mat = new_mat("Clay")
    _, bsdf = principled(mat)
    bsdf.inputs["Base Color"].default_value = (0.62, 0.58, 0.52, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = 0.72
    return mat


def _noise_chain(nt, scale, detail=6.0):
    tex = nt.nodes.new("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = scale
    tex.inputs["Detail"].default_value = detail
    return tex


def mat_parchment_veneer():
    mat = new_mat("ParchmentVeneer")
    nt, bsdf = principled(mat)
    coord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (14.0, 2.4, 1.0)
    nt.links.new(coord.outputs["Object"], mapping.inputs["Vector"])
    noise = _noise_chain(nt, 42.0, 8.0)
    nt.links.new(mapping.outputs["Vector"], noise.inputs["Vector"])
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "X"
    wave.inputs["Scale"].default_value = 28.0
    wave.inputs["Distortion"].default_value = 1.4
    nt.links.new(mapping.outputs["Vector"], wave.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMixRGB")
    mix.inputs["Fac"].default_value = 0.28
    mix.inputs["Color1"].default_value = (0.796, 0.722, 0.588, 1)  # #cbb896
    mix.inputs["Color2"].default_value = (0.725, 0.635, 0.486, 1)  # #b9a27c
    nt.links.new(wave.outputs["Fac"], mix.inputs["Fac"])
    grain = nt.nodes.new("ShaderNodeMixRGB")
    grain.inputs["Fac"].default_value = 0.18
    nt.links.new(mix.outputs["Color"], grain.inputs["Color1"])
    grain.inputs["Color2"].default_value = (0.62, 0.52, 0.38, 1)
    nt.links.new(noise.outputs["Fac"], grain.inputs["Fac"])
    hair = nt.nodes.new("ShaderNodeTexNoise")
    hair.inputs["Scale"].default_value = 90.0
    hair.inputs["Detail"].default_value = 2.0
    nt.links.new(mapping.outputs["Vector"], hair.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.46
    ramp.color_ramp.elements[1].position = 0.50
    nt.links.new(hair.outputs["Fac"], ramp.inputs["Fac"])
    craze = nt.nodes.new("ShaderNodeMixRGB")
    craze.inputs["Fac"].default_value = 0.06
    nt.links.new(grain.outputs["Color"], craze.inputs["Color1"])
    craze.inputs["Color2"].default_value = (0.42, 0.34, 0.24, 1)
    nt.links.new(ramp.outputs["Color"], craze.inputs["Fac"])
    # engraved hairlines
    wave2 = nt.nodes.new("ShaderNodeTexWave")
    wave2.inputs["Scale"].default_value = 36.0
    wave2.inputs["Distortion"].default_value = 2.2
    nt.links.new(mapping.outputs["Vector"], wave2.inputs["Vector"])
    line_ramp = nt.nodes.new("ShaderNodeValToRGB")
    line_ramp.color_ramp.elements[0].position = 0.485
    line_ramp.color_ramp.elements[1].position = 0.498
    nt.links.new(wave2.outputs["Fac"], line_ramp.inputs["Fac"])
    engraved = nt.nodes.new("ShaderNodeMixRGB")
    engraved.inputs["Fac"].default_value = 0.10
    nt.links.new(craze.outputs["Color"], engraved.inputs["Color1"])
    engraved.inputs["Color2"].default_value = (0.28, 0.22, 0.14, 1)
    nt.links.new(line_ramp.outputs["Color"], engraved.inputs["Fac"])
    nt.links.new(engraved.outputs["Color"], bsdf.inputs["Base Color"])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    bump2 = nt.nodes.new("ShaderNodeBump")
    bump2.inputs["Strength"].default_value = -0.06
    nt.links.new(line_ramp.outputs["Color"], bump2.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bump2.inputs["Normal"])
    nt.links.new(bump2.outputs["Normal"], bsdf.inputs["Normal"])
    bsdf.inputs["Roughness"].default_value = 0.68
    bsdf.inputs["Metallic"].default_value = 0.0
    return mat


def mat_platform_edge():
    mat = new_mat("PlatformEdge")
    nt, bsdf = principled(mat)
    bsdf.inputs["Base Color"].default_value = (0.48, 0.38, 0.26, 1)
    bsdf.inputs["Roughness"].default_value = 0.70
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.45
    ramp.color_ramp.elements[1].position = 0.62
    mix = nt.nodes.new("ShaderNodeMixRGB")
    mix.inputs["Color1"].default_value = (0.46, 0.36, 0.24, 1)
    mix.inputs["Color2"].default_value = (0.70, 0.60, 0.44, 1)
    nt.links.new(geo.outputs["Pointiness"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], mix.inputs["Fac"])
    nt.links.new(mix.outputs["Color"], bsdf.inputs["Base Color"])
    noise = _noise_chain(nt, 40.0, 4.0)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.05
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def mat_dark_frame():
    mat = new_mat("DarkFrame")
    nt, bsdf = principled(mat)
    coord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (1.0, 10.0, 1.0)
    nt.links.new(coord.outputs["Object"], mapping.inputs["Vector"])
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.inputs["Scale"].default_value = 9.0
    wave.inputs["Distortion"].default_value = 2.4
    nt.links.new(mapping.outputs["Vector"], wave.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMixRGB")
    mix.inputs["Color1"].default_value = (0.05, 0.035, 0.025, 1)
    mix.inputs["Color2"].default_value = (0.11, 0.07, 0.045, 1)
    nt.links.new(wave.outputs["Fac"], mix.inputs["Fac"])
    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.inputs["Distance"].default_value = 0.2
    soot = nt.nodes.new("ShaderNodeMixRGB")
    soot.inputs["Fac"].default_value = 0.35
    nt.links.new(mix.outputs["Color"], soot.inputs["Color1"])
    soot.inputs["Color2"].default_value = (0.02, 0.018, 0.015, 1)
    nt.links.new(ao.outputs["AO"], soot.inputs["Fac"])
    nt.links.new(soot.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.48
    bsdf.inputs["Metallic"].default_value = 0.0
    return mat


def mat_building(tone: str):
    colors = {
        "boxwood": ((0.70, 0.60, 0.44, 1), (0.58, 0.48, 0.34, 1), 0.64),
        "mid": ((0.46, 0.36, 0.26, 1), (0.34, 0.26, 0.18, 1), 0.66),
        "soot": ((0.22, 0.18, 0.15, 1), (0.12, 0.10, 0.09, 1), 0.70),
        "roof": ((0.18, 0.16, 0.14, 1), (0.10, 0.09, 0.08, 1), 0.62),
    }
    c1, c2, rough = colors.get(tone, colors["mid"])
    mat = new_mat("Building_" + tone)
    nt, bsdf = principled(mat)
    noise = _noise_chain(nt, 22.0, 6.0)
    mix = nt.nodes.new("ShaderNodeMixRGB")
    mix.inputs["Color1"].default_value = c1
    mix.inputs["Color2"].default_value = c2
    nt.links.new(noise.outputs["Fac"], mix.inputs["Fac"])
    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.inputs["Distance"].default_value = 0.12
    soot = nt.nodes.new("ShaderNodeMixRGB")
    soot.blend_type = "MULTIPLY"
    soot.inputs["Fac"].default_value = 0.55 if tone == "soot" else 0.35
    nt.links.new(mix.outputs["Color"], soot.inputs["Color1"])
    soot.inputs["Color2"].default_value = (0.08, 0.07, 0.06, 1)
    inv = nt.nodes.new("ShaderNodeMath")
    inv.operation = "SUBTRACT"
    inv.inputs[0].default_value = 1.0
    nt.links.new(ao.outputs["AO"], inv.inputs[1])
    nt.links.new(inv.outputs["Value"], soot.inputs["Fac"])
    nt.links.new(soot.outputs["Color"], bsdf.inputs["Base Color"])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.06
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = 0.0
    return mat


def mat_river():
    mat = new_mat("ThamesWater")
    nt, bsdf = principled(mat)
    bsdf.inputs["Base Color"].default_value = (0.071, 0.082, 0.098, 1)  # #121519
    bsdf.inputs["Roughness"].default_value = 0.32
    bsdf.inputs["Metallic"].default_value = 0.0
    noise = _noise_chain(nt, 30.0, 4.0)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.04
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def mat_river_banks():
    mat = new_mat("ThamesBanks")
    nt, bsdf = principled(mat)
    bsdf.inputs["Base Color"].default_value = (0.290, 0.243, 0.192, 1)  # #4a3e31
    bsdf.inputs["Roughness"].default_value = 0.74
    noise = _noise_chain(nt, 24.0, 5.0)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def mat_hitbox():
    mat = new_mat("SiteHitbox")
    _, bsdf = principled(mat)
    bsdf.inputs["Base Color"].default_value = (0.8, 0.6, 0.3, 1)
    bsdf.inputs["Roughness"].default_value = 0.7
    bsdf.inputs["Alpha"].default_value = 0.0
    mat.blend_method = "BLEND"
    return mat


def mat_bridge():
    mat = new_mat("BridgeWood")
    nt, bsdf = principled(mat)
    bsdf.inputs["Base Color"].default_value = (0.28, 0.20, 0.13, 1)
    bsdf.inputs["Roughness"].default_value = 0.66
    noise = _noise_chain(nt, 16.0, 5.0)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.05
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def mat_simple_parchment():
    mat = new_mat("SimpleParchment")
    _, bsdf = principled(mat)
    bsdf.inputs["Base Color"].default_value = (0.70, 0.58, 0.40, 1)
    bsdf.inputs["Roughness"].default_value = 0.68
    return mat


def mat_simple_frame():
    mat = new_mat("SimpleFrame")
    _, bsdf = principled(mat)
    bsdf.inputs["Base Color"].default_value = (0.07, 0.05, 0.035, 1)
    bsdf.inputs["Roughness"].default_value = 0.50
    return mat


def apply_all(mat) -> None:
    for obj in bpy.data.objects:
        if obj.type == "MESH" and not obj.hide_render:
            assign(obj, mat)


def look_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def camera_location():
    elev = math.radians(CAMERA["elevation_deg"])
    azim = math.radians(CAMERA["azimuth_deg"])
    dist = 38.0
    horiz = math.cos(elev) * dist
    x = -math.sin(azim) * horiz
    y = -math.cos(azim) * horiz
    z = math.sin(elev) * dist
    return (x, y, z)


def lock_camera():
    cam_data = bpy.data.cameras.new("BoardCamera")
    cam_data.lens = CAMERA["lens_mm"]
    cam = bpy.data.objects.new("BoardCamera", cam_data)
    bpy.context.collection.objects.link(cam)
    link_obj(cam, "CAMERA")
    cam.location = camera_location()
    look_at(cam, (0.0, 0.0, 0.2))
    bpy.context.scene.camera = cam
    bpy.context.scene.render.resolution_x = FINAL[0]
    bpy.context.scene.render.resolution_y = FINAL[1]
    bpy.context.view_layer.update()
    frame_corners = [(-16.7, -11.7, 0.7), (16.7, -11.7, 0.7), (-16.7, 11.7, 0.7), (16.7, 11.7, 0.7)]
    target = [0.0, 0.0, 0.2]

    def place(scale, aim):
        bx, by, bz = camera_location()
        cam.location = (bx * scale, by * scale, bz * scale)
        look_at(cam, tuple(aim))
        bpy.context.view_layer.update()
        return [project(c) for c in frame_corners]

    def fit_scale(aim):
        lo, hi = 0.55, 3.20
        best = None
        for _ in range(24):
            mid = (lo + hi) * 0.5
            pts = place(mid, aim)
            inside = all(0.035 <= u <= 0.965 and 0.035 <= v <= 0.965 for u, v in pts)
            if inside:
                best = mid
                hi = mid
            else:
                lo = mid
        return best

    best = fit_scale(target)
    if best is None:
        fail("camera could not frame the whole board")
    for _ in range(6):
        pts = place(best, target)
        us = [p[0] for p in pts]
        vs = [p[1] for p in pts]
        cx = (min(us) + max(us)) * 0.5
        cy = (min(vs) + max(vs)) * 0.5
        target[0] += (cx - 0.5) * 8.0
        target[1] += (0.5 - cy) * 6.0
        nxt = fit_scale(target)
        if nxt is None:
            break
        best = nxt
    place(best, target)
    data = {
        "location": list(cam.location),
        "rotation": list(cam.rotation_euler),
        "lens": cam_data.lens,
        "resolution": [FINAL[0], FINAL[1]],
        "elevation_deg": CAMERA["elevation_deg"],
        "azimuth_deg": CAMERA["azimuth_deg"],
    }
    os.makedirs(STATE, exist_ok=True)
    with open(os.path.join(STATE, "camera.json"), "w", encoding="utf8") as fh:
        json.dump(data, fh, indent=2)
    return cam


def restore_locked_camera():
    path = os.path.join(STATE, "camera.json")
    if not os.path.isfile(path):
        fail("camera.json missing")
    with open(path, encoding="utf8") as fh:
        data = json.load(fh)
    cam_data = bpy.data.cameras.new("BoardCamera")
    cam_data.lens = data["lens"]
    cam = bpy.data.objects.new("BoardCamera", cam_data)
    bpy.context.collection.objects.link(cam)
    link_obj(cam, "CAMERA")
    cam.location = data["location"]
    cam.rotation_euler = data["rotation"]
    bpy.context.scene.camera = cam
    bpy.context.view_layer.update()
    bpy.context.scene.render.resolution_x = data["resolution"][0]
    bpy.context.scene.render.resolution_y = data["resolution"][1]
    if abs(cam_data.lens - CAMERA["lens_mm"]) > 0.01:
        fail("camera lens drifted")
    return cam


def lights_day():
    for obj in list(bpy.data.objects):
        if obj.type == "LIGHT":
            bpy.data.objects.remove(obj, do_unlink=True)
    key = bpy.data.lights.new("KeyDay", "AREA")
    key.energy = 1800
    key.size = 14
    key.color = (1.0, 0.86, 0.70)
    key_obj = bpy.data.objects.new("KeyDay", key)
    key_obj.location = (-12, -10, 16)
    look_at(key_obj, (0, 0, 0))
    bpy.context.collection.objects.link(key_obj)
    link_obj(key_obj, "LIGHTS")
    fill = bpy.data.lights.new("FillDay", "AREA")
    fill.energy = 420
    fill.size = 18
    fill.color = (0.92, 0.86, 0.76)
    fill_obj = bpy.data.objects.new("FillDay", fill)
    fill_obj.location = (10, -6, 10)
    look_at(fill_obj, (0, 0, 0))
    bpy.context.collection.objects.link(fill_obj)
    link_obj(fill_obj, "LIGHTS")
    world = bpy.data.worlds.new("WorldDay")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.16, 0.11, 0.07, 1)
    bg.inputs["Strength"].default_value = 0.55
    bpy.context.scene.world = world


def lights_dusk():
    for obj in list(bpy.data.objects):
        if obj.type == "LIGHT":
            bpy.data.objects.remove(obj, do_unlink=True)
    key = bpy.data.lights.new("KeyDusk", "AREA")
    key.energy = 1280
    key.size = 10
    key.color = (0.86, 0.78, 0.70)
    key_obj = bpy.data.objects.new("KeyDusk", key)
    key_obj.location = (-8, -12, 9)
    look_at(key_obj, (0, 0, 0))
    bpy.context.collection.objects.link(key_obj)
    link_obj(key_obj, "LIGHTS")
    fill = bpy.data.lights.new("FillDusk", "AREA")
    fill.energy = 260
    fill.size = 16
    fill.color = (0.55, 0.60, 0.68)
    fill_obj = bpy.data.objects.new("FillDusk", fill)
    fill_obj.location = (8, -4, 7)
    look_at(fill_obj, (0, 0, 0))
    bpy.context.collection.objects.link(fill_obj)
    link_obj(fill_obj, "LIGHTS")
    rim = bpy.data.lights.new("RimDusk", "AREA")
    rim.energy = 180
    rim.size = 8
    rim.color = (1.0, 0.78, 0.55)
    rim_obj = bpy.data.objects.new("RimDusk", rim)
    rim_obj.location = (0, -14, 2.2)
    look_at(rim_obj, (0, 0, 0))
    bpy.context.collection.objects.link(rim_obj)
    link_obj(rim_obj, "LIGHTS")
    world = bpy.data.worlds.new("WorldDusk")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.10, 0.08, 0.06, 1)
    bg.inputs["Strength"].default_value = 0.42
    bpy.context.scene.world = world


def lights_neutral():
    lights_day()
    bpy.context.scene.cycles.samples = 16


def project(point) -> list[float]:
    scene = bpy.context.scene
    bpy.context.view_layer.update()
    co = world_to_camera_view(scene, scene.camera, Vector(point))
    return [round(co.x, 4), round(1.0 - co.y, 4)]


def add_empty(name, loc, col="ANCHORS"):
    empty = bpy.data.objects.new(name, None)
    empty.empty_display_size = 0.15
    empty.location = loc
    bpy.context.collection.objects.link(empty)
    link_obj(empty, col)
    return empty


def write_anchors(anchor_points: dict) -> str:
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, "board-anchors.json")
    with open(path, "w", encoding="utf8") as fh:
        json.dump(anchor_points, fh, indent=2)
        fh.write("\n")
    digest = hashlib.sha256(open(path, "rb").read()).hexdigest()
    with open(os.path.join(STATE, "anchors.sha256"), "w", encoding="utf8") as fh:
        fh.write(digest)
    return path


def render_png(path: str, w: int, h: int) -> None:
    scene = bpy.context.scene
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.filepath = path
    scene.render.image_settings.file_format = "PNG"
    bpy.ops.render.render(write_still=True)
    if not os.path.isfile(path) or os.path.getsize(path) < 1000:
        fail(f"render failed: {path}")


def render_proof(path: str, size=FINAL, clay=False, crop=None) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if clay:
        apply_all(mat_clay())
    render_png(path, size[0], size[1])


def save_webp(png_path: str, webp_path: str, w: int, h: int, quality: int = 86) -> None:
    img = bpy.data.images.load(png_path)
    img.scale(w, h)
    img.file_format = "WEBP"
    scene = bpy.context.scene
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.quality = quality
    img.save_render(webp_path, scene=scene)
    bpy.data.images.remove(img)
    if not os.path.isfile(webp_path) or os.path.getsize(webp_path) < 1000:
        fail(f"webp write failed: {webp_path}")


def image_metrics(path: str) -> dict:
    img = bpy.data.images.load(path)
    px = list(img.pixels)
    n = img.size[0] * img.size[1]
    r = g = b = 0.0
    lum = 0.0
    edge = 0.0
    w, h = img.size
    for i in range(n):
        rr, gg, bb = px[i * 4], px[i * 4 + 1], px[i * 4 + 2]
        r += rr
        g += gg
        b += bb
        lum += 0.2126 * rr + 0.7152 * gg + 0.0722 * bb
    # cheap edge density on a stride
    stride = max(1, w // 180)
    samples = 0
    for y in range(0, h - stride, stride):
        for x in range(0, w - stride, stride):
            i = (y * w + x) * 4
            j = (y * w + x + stride) * 4
            k = ((y + stride) * w + x) * 4
            l1 = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]
            l2 = 0.2126 * px[j] + 0.7152 * px[j + 1] + 0.0722 * px[j + 2]
            l3 = 0.2126 * px[k] + 0.7152 * px[k + 1] + 0.0722 * px[k + 2]
            edge += abs(l1 - l2) + abs(l1 - l3)
            samples += 1
    bpy.data.images.remove(img)
    return {
        "mean_luminance": round(lum / n, 4),
        "warm_cool": round((r - b) / n, 4),
        "edge_density": round(edge / max(samples, 1), 4),
    }


def compare_with_concept(render_path: str, out_path: str) -> dict:
    concept = bpy.data.images.load(CONCEPT)
    render = bpy.data.images.load(render_path)
    cw, ch = concept.size
    # crop concept to the board, leaving out lamp and table
    x0, y0 = int(cw * 0.02), int(ch * 0.08)
    x1, y1 = int(cw * 0.90), int(ch * 0.94)
    crop_w, crop_h = x1 - x0, y1 - y0
    out_w, out_h = 1800, 1200
    half = out_w // 2
    # rebuild a side-by-side image from the unscaled concept crop
    sheet = bpy.data.images.new("compare", out_w, out_h)
    cp = list(concept.pixels)
    rp = list(render.pixels)
    rw, rh = render.size
    sp = [0.0] * (out_w * out_h * 4)
    for y in range(out_h):
        for x in range(out_w):
            di = (y * out_w + x) * 4
            if x < half:
                sx = x0 + int((x / half) * crop_w)
                sy = y0 + int((y / out_h) * crop_h)
                si = (min(sy, ch - 1) * cw + min(sx, cw - 1)) * 4
                sp[di : di + 4] = cp[si : si + 4]
            else:
                sx = int(((x - half) / half) * rw)
                sy = int((y / out_h) * rh)
                si = (min(sy, rh - 1) * rw + min(sx, rw - 1)) * 4
                sp[di : di + 4] = rp[si : si + 4]
    sheet.pixels = sp
    sheet.filepath_raw = out_path
    sheet.file_format = "PNG"
    sheet.save()
    metrics = {"concept": image_metrics(CONCEPT), "render": image_metrics(render_path)}
    bpy.data.images.remove(concept)
    bpy.data.images.remove(render)
    bpy.data.images.remove(sheet)
    return metrics


def point_in_poly(x, y, poly) -> bool:
    inside = False
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        if ((y1 > y) != (y2 > y)) and (x < (x2 - x1) * (y - y1) / ((y2 - y1) or 1e-9) + x1):
            inside = not inside
    return inside


def font_count() -> int:
    return sum(1 for obj in bpy.data.objects if obj.type == "FONT")


def collection_meshes(name: str):
    col = bpy.data.collections.get(name)
    if not col:
        return []
    return [o for o in col.objects if o.type == "MESH"]


def write_check(stage: int, checks: list[dict]) -> list[str]:
    os.makedirs(PROOF, exist_ok=True)
    path = os.path.join(PROOF, f"pass{stage}-check.json")
    with open(path, "w", encoding="utf8") as fh:
        json.dump({"stage": stage, "checks": checks}, fh, indent=2)
        fh.write("\n")
    return [c["name"] for c in checks if c["result"] != "PASS"]


def stage1_bones() -> dict:
    global ANCHOR_POINTS, PLATFORM_POLYS
    # slab
    slab_poly = rounded_rect(BOARD_W, BOARD_D, 0.35, steps=5)
    slab = extrude_beveled_slab("BoardSlab", slab_poly, -BOARD_H, BOARD_H, 0.06, 3)
    link_obj(slab, "BOARD")
    edge = sweep_profile_along_rect("SlabEdge", molded_profile("slab"), BOARD_W + 0.05, BOARD_D + 0.05, 0.38)
    edge.location.z = -0.48
    link_obj(edge, "BOARD")
    frame = mitered_picture_frame("DarkFrame", molded_profile("frame"), BOARD_W + 0.04, BOARD_D + 0.04)
    frame.location.z = -BOARD_H
    link_obj(frame, "BOARD")
    # shallow corner scrolls, seated on the molding
    for i, (cx, cy) in enumerate(((-15.55, -10.55), (15.55, -10.55), (-15.55, 10.55), (15.55, 10.55))):
        scroll = lathe(f"CornerScroll_{i}", [(0.08, 0.0), (0.22, 0.04), (0.12, 0.10), (0.24, 0.16), (0.08, 0.22)], segments=24)
        scroll.location = (cx, cy, 0.02)
        link_obj(scroll, "BOARD")

    carve_river_channel(slab, RIVER_LINE, 1.72, RIVER_DEPTH)
    for i, (a, b) in enumerate(BRIDGE_SPANS):
        arched_bridge(f"Bridge_{i}", a, b, arches=2 if i < 3 else 1, camber=0.018)

    PLATFORM_POLYS = {}
    for key, base in PLATFORM_BASE.items():
        poly = hand_cut_polygon(base, 0.12, SEED + sum(ord(ch) for ch in key))
        PLATFORM_POLYS[key] = poly
        plat = extrude_beveled_slab(f"Platform_{key}", poly, 0.0, PLATFORM_H, 0.07, 4)
        link_obj(plat, "PLATFORMS")
        # shadow line
        shadow = extrude_beveled_slab(f"PlatformShadow_{key}", poly, -0.02, 0.02, 0.01, 2)
        link_obj(shadow, "PLATFORMS")

    rot = extrude_beveled_slab(
        "RotundaPlatform",
        [(ROTUNDA_XY[0] + math.cos(a) * 1.15, ROTUNDA_XY[1] + math.sin(a) * 1.15) for a in [math.tau * i / 24 for i in range(24)]],
        0.0,
        0.26,
        0.04,
        3,
    )
    link_obj(rot, "PLATFORMS")

    lock_camera()
    lights_neutral()

    districts = {}
    for key, meta in DISTRICTS.items():
        lx, ly = LABEL_XY[key]
        add_empty(f"label_{key}", (lx, ly, PLATFORM_H + 0.02))
        poly_proj = [project((x, y, PLATFORM_H)) for x, y in PLATFORM_POLYS[key]]
        sites = {}
        for sid, (sx, sy) in SITE_XY[key].items():
            add_empty(f"site_{sid}", (sx, sy, PLATFORM_H + 0.02))
            sites[sid] = project((sx, sy, PLATFORM_H + 0.02))
        districts[key] = {"label": project((lx, ly, PLATFORM_H + 0.02)), "polygon": poly_proj, "sites": sites}
    add_empty("rotunda", (ROTUNDA_XY[0], ROTUNDA_XY[1], 0.28))
    ANCHOR_POINTS = {
        "version": 1,
        "image": {"width": 1800, "height": 1200},
        "districts": districts,
        "rotunda": {"district": "docks", "landmark": project((ROTUNDA_XY[0], ROTUNDA_XY[1], 0.28))},
    }
    write_anchors(ANCHOR_POINTS)

    apply_all(mat_clay())
    render_proof(os.path.join(PROOF, "pass1-board-clay.png"), clay=True)
    # shaded
    parchment = mat_simple_parchment()
    frame_mat = mat_simple_frame()
    for obj in bpy.data.objects:
        if obj.type != "MESH" or obj.hide_render:
            continue
        if obj.name.startswith("DarkFrame") or obj.name.startswith("CornerScroll"):
            assign(obj, frame_mat)
        elif obj.name.startswith("ThamesWater"):
            assign(obj, mat_river())
        elif obj.name.startswith("ThamesBanks"):
            assign(obj, mat_platform_edge())
        else:
            assign(obj, parchment)
    render_proof(os.path.join(PROOF, "pass1-board-shaded.png"))

    # anchors proof: temporary markers and labels
    markers = []
    for key, data in districts.items():
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.18, location=(LABEL_XY[key][0], LABEL_XY[key][1], PLATFORM_H + 0.2))
        sph = bpy.context.active_object
        sph.name = f"ProofMark_{key}"
        markers.append(sph)
        curve = bpy.data.curves.new(f"ProofText_{key}", "FONT")
        curve.body = key
        text = bpy.data.objects.new(f"ProofText_{key}", curve)
        text.location = (LABEL_XY[key][0], LABEL_XY[key][1], PLATFORM_H + 0.45)
        text.scale = (0.45, 0.45, 0.45)
        bpy.context.collection.objects.link(text)
        markers.append(text)
    render_proof(os.path.join(PROOF, "pass1-board-anchors.png"))
    for obj in markers:
        bpy.data.objects.remove(obj, do_unlink=True)

    # side angle
    cam = bpy.context.scene.camera
    saved = (cam.location.copy(), cam.rotation_euler.copy())
    cam.location = (-18, -22, 8)
    look_at(cam, (0, 0, 0))
    render_proof(os.path.join(PROOF, "pass1-side-angle.png"))
    cam.location, cam.rotation_euler = saved
    bpy.context.view_layer.update()
    return ANCHOR_POINTS


def stage2_carve() -> dict:
    # Mayfair terrace, kept on the back of the platform so the label stays open
    for i, x in enumerate((-12.55, -11.35, -10.15, -8.95, -7.75)):
        building(
            f"MayfairHouse_{i}",
            (x, 7.85),
            1.18 + (i % 3) * 0.16 + (0.08 if i == 2 else 0.0),
            "pitch",
            w=0.96 + (i % 2) * 0.14,
            d=0.86 + (i % 3) * 0.04,
            rows=3 + (i % 2),
            cols=2,
            chimneys=2,
            collection="BUILDINGS_MAYFAIR",
            rise=0.26 + (i % 3) * 0.04,
        )
        if i % 2 == 0:
            mansard = box_mesh(f"MayfairMansard_{i}", 0.92, 0.78, 0.22, (x, 7.85, PLATFORM_H + 1.48), bevel=0.02)
            link_obj(mansard, "BUILDINGS_MAYFAIR")
        dormer = box_mesh(f"MayfairDormer_{i}", 0.22, 0.18, 0.16, (x, 7.48, PLATFORM_H + 1.42), bevel=0.01)
        link_obj(dormer, "BUILDINGS_MAYFAIR")
        for r in range(4):
            rail = box_mesh(f"MayfairRail_{i}_{r}", 0.018, 0.018, 0.18, (x - 0.28 + r * 0.18, 7.28, PLATFORM_H + 0.12), bevel=0.003)
            link_obj(rail, "BUILDINGS_MAYFAIR")
    plinth = box_mesh("MayfairPlinth", 5.8, 0.10, 0.05, (-10.15, 7.28, PLATFORM_H + 0.025), bevel=0.008)
    link_obj(plinth, "BUILDINGS_MAYFAIR")

    # City: St Paul's
    cx, cy = -0.55, 6.55
    nave = box_mesh("CityNave", 2.7, 1.2, 0.78, (cx, cy, PLATFORM_H + 0.39), bevel=0.03)
    link_obj(nave, "BUILDINGS_CITY")
    add_windows("CityNave", (cx, cy, PLATFORM_H + 0.39), (2.7, 1.2, 0.78), 2, 4, "BUILDINGS_CITY")
    aisle_l = box_mesh("CityAisleL", 2.45, 0.38, 0.46, (cx, cy - 0.78, PLATFORM_H + 0.23), bevel=0.02)
    aisle_r = box_mesh("CityAisleR", 2.45, 0.38, 0.46, (cx, cy + 0.78, PLATFORM_H + 0.23), bevel=0.02)
    link_obj(aisle_l, "BUILDINGS_CITY")
    link_obj(aisle_r, "BUILDINGS_CITY")
    pitched_roof("CityNaveRoof", (cx, cy, PLATFORM_H + 0.39), (2.7, 1.2, 0.78), 0.26, "BUILDINGS_CITY")
    transept = box_mesh("CityTransept", 0.7, 2.15, 0.62, (cx + 0.15, cy, PLATFORM_H + 0.31), bevel=0.02)
    link_obj(transept, "BUILDINGS_CITY")
    pitched_roof("CityTranseptRoof", (cx + 0.15, cy, PLATFORM_H + 0.31), (0.7, 2.15, 0.62), 0.2, "BUILDINGS_CITY")
    drum = lathe("CityDrum", [(0.62, 0.0), (0.66, 0.08), (0.58, 0.48), (0.64, 0.56)], segments=28)
    drum.location = (cx, cy, PLATFORM_H + 0.78)
    link_obj(drum, "BUILDINGS_CITY")
    for col in colonnade("CityDrumCol", 12, 0.70, [(0.038, 0.0), (0.044, 0.04), (0.032, 0.42), (0.05, 0.50)]):
        col.location.x += cx
        col.location.y += cy
        col.location.z += PLATFORM_H + 0.78
        link_obj(col, "BUILDINGS_CITY")
    for part in dome("CityDome", 0.64, ribs=8, lantern=True):
        part.location.x += cx
        part.location.y += cy
        part.location.z += PLATFORM_H + 1.34
        link_obj(part, "BUILDINGS_CITY")
    for i, yoff in enumerate((-0.48, -0.16, 0.16, 0.48)):
        col = lathe(f"CityPorticoCol_{i}", [(0.045, 0.0), (0.05, 0.04), (0.038, 0.46), (0.055, 0.54)], segments=24)
        col.location = (cx - 1.55, cy + yoff, PLATFORM_H)
        link_obj(col, "BUILDINGS_CITY")
    ped = box_mesh("CityPediment", 0.16, 1.25, 0.16, (cx - 1.62, cy, PLATFORM_H + 0.68), bevel=0.012)
    link_obj(ped, "BUILDINGS_CITY")
    ped_cap = box_mesh("CityPedimentCap", 0.14, 0.7, 0.12, (cx - 1.62, cy, PLATFORM_H + 0.82), bevel=0.01)
    link_obj(ped_cap, "BUILDINGS_CITY")
    for i, yoff in enumerate((-0.95, 0.95)):
        tower = box_mesh(f"CityTower_{i}", 0.42, 0.42, 1.22, (cx - 1.42, cy + yoff, PLATFORM_H + 0.61), bevel=0.02)
        link_obj(tower, "BUILDINGS_CITY")
        add_windows(f"CityTower_{i}", (cx - 1.42, cy + yoff, PLATFORM_H + 0.61), (0.42, 0.42, 1.22), 3, 1, "BUILDINGS_CITY")
        tier = box_mesh(f"CityTowerTier_{i}", 0.32, 0.32, 0.32, (cx - 1.42, cy + yoff, PLATFORM_H + 1.38), bevel=0.015)
        link_obj(tier, "BUILDINGS_CITY")
        cap = lathe(f"CityTowerCap_{i}", [(0.12, 0.0), (0.10, 0.08), (0.04, 0.22)], segments=16)
        cap.location = (cx - 1.42, cy + yoff, PLATFORM_H + 1.54)
        link_obj(cap, "BUILDINGS_CITY")
    bank = box_mesh("CityBank", 1.55, 0.85, 0.72, (-4.15, 7.15, PLATFORM_H + 0.36), bevel=0.02)
    link_obj(bank, "BUILDINGS_CITY")
    for i in range(6):
        col = lathe(f"CityBankCol_{i}", [(0.04, 0.0), (0.046, 0.04), (0.034, 0.48), (0.05, 0.54)], segments=16)
        col.location = (-4.75 + i * 0.24, 6.68, PLATFORM_H)
        link_obj(col, "BUILDINGS_CITY")
    museum = box_mesh("CityMuseum", 1.7, 0.9, 0.68, (2.35, 7.05, PLATFORM_H + 0.34), bevel=0.02)
    link_obj(museum, "BUILDINGS_CITY")
    for i in range(7):
        col = lathe(f"CityMuseumCol_{i}", [(0.038, 0.0), (0.044, 0.04), (0.032, 0.46), (0.048, 0.52)], segments=16)
        col.location = (1.62 + i * 0.24, 6.55, PLATFORM_H)
        link_obj(col, "BUILDINGS_CITY")
    for i, (x, y, h) in enumerate(((-4.05, 6.15, 0.62), (2.55, 6.45, 0.58), (-3.2, 7.55, 0.66), (-1.9, 7.7, 0.6))):
        building(f"CityBlock_{i}", (x, y), h, "pitch", w=0.88, d=0.7, rows=2, cols=2, chimneys=1, collection="BUILDINGS_CITY")

    # Whitechapel rookery, packed behind the label
    rnd = rng_for("rookery")
    idx = 0
    for row in range(3):
        for coln in range(5):
            x = 7.05 + coln * 1.12 + (rnd.random() - 0.5) * 0.22
            y = 6.45 + row * 0.74 + (rnd.random() - 0.5) * 0.16
            h = 0.70 + rnd.random() * 0.78
            building(
                f"Rookery_{idx}",
                (x, y),
                h,
                "pitch",
                w=0.62 + rnd.random() * 0.16,
                d=0.52,
                rows=2 + int(h > 1.05),
                cols=1,
                chimneys=1 + int(rnd.random() > 0.55),
                lean=(rnd.random() - 0.5) * 4,
                chim_lean=7 if idx in (2, 8) else 0,
                collection="BUILDINGS_WHITECHAPEL",
                rise=0.20,
            )
            idx += 1
    church = box_mesh("SpitalfieldsTower", 0.46, 0.46, 1.45, (12.85, 7.85, PLATFORM_H + 0.72), bevel=0.02)
    link_obj(church, "BUILDINGS_WHITECHAPEL")
    add_windows("SpitalfieldsTower", (12.85, 7.85, PLATFORM_H + 0.72), (0.46, 0.46, 1.45), 3, 1, "BUILDINGS_WHITECHAPEL")
    spire = lathe("SpitalfieldsSpire", [(0.18, 0.0), (0.13, 0.22), (0.02, 0.78)], segments=16)
    spire.location = (12.85, 7.85, PLATFORM_H + 1.45)
    link_obj(spire, "BUILDINGS_WHITECHAPEL")
    wash = box_mesh("WashingLine", 1.5, 0.015, 0.015, (9.6, 7.15, PLATFORM_H + 0.95), bevel=0.002)
    link_obj(wash, "BUILDINGS_WHITECHAPEL")

    # Southwark terminus and borough houses, label left open in front
    for part in arched_train_shed("TerminusShed", 3.1, 1.7, ribs=11):
        part.location.x += -9.6
        part.location.y += -6.85
        part.location.z += PLATFORM_H
        link_obj(part, "BUILDINGS_SOUTHWARK")
    front = box_mesh("TerminusFront", 0.52, 1.85, 1.18, (-7.55, -6.85, PLATFORM_H + 0.59), bevel=0.02)
    link_obj(front, "BUILDINGS_SOUTHWARK")
    add_windows("TerminusFront", (-7.55, -6.85, PLATFORM_H + 0.59), (0.52, 1.85, 1.18), 2, 3, "BUILDINGS_SOUTHWARK")
    for i, y in enumerate((-7.45, -6.85, -6.25)):
        arch = box_mesh(f"TerminusArch_{i}", 0.08, 0.28, 0.42, (-7.28, y, PLATFORM_H + 0.28), bevel=0.01)
        link_obj(arch, "BUILDINGS_SOUTHWARK")
    for i, y in enumerate((-7.55, -6.85, -6.15)):
        pin = lathe(f"TerminusPinnacle_{i}", [(0.055, 0.0), (0.042, 0.2), (0.012, 0.42)], segments=12)
        pin.location = (-7.55, y, PLATFORM_H + 1.18)
        link_obj(pin, "BUILDINGS_SOUTHWARK")
    gable = box_mesh("TerminusGable", 0.14, 0.78, 0.32, (-7.38, -6.85, PLATFORM_H + 1.28), bevel=0.01)
    link_obj(gable, "BUILDINGS_SOUTHWARK")
    for i, (x, y, h) in enumerate(((-12.4, -7.3, 0.72), (-11.3, -7.45, 0.64), (-4.3, -7.2, 0.7), (-3.2, -6.9, 0.58), (-12.6, -5.9, 0.6))):
        building(f"BoroughHouse_{i}", (x, y), h, "pitch", w=0.78, d=0.62, rows=2, cols=2, chimneys=1, collection="BUILDINGS_SOUTHWARK")

    # Docks
    for i, (x, y, w, d, h) in enumerate(((8.15, -4.55, 1.35, 0.85, 0.78), (9.7, -5.15, 1.15, 0.78, 0.68), (11.55, -5.05, 1.25, 0.88, 0.82), (12.7, -4.35, 0.95, 0.7, 0.64))):
        building(f"Warehouse_{i}", (x, y), h, "pitch", w=w, d=d, rows=2, cols=2, chimneys=1, collection="BUILDINGS_DOCKS")
        door = box_mesh(f"WarehouseDoor_{i}", 0.30, 0.05, 0.34, (x, y - d * 0.5, PLATFORM_H + 0.18), bevel=0.008)
        hoist = box_mesh(f"Hoist_{i}", 0.08, 0.38, 0.06, (x, y - d * 0.5 - 0.16, PLATFORM_H + h + 0.16), bevel=0.006)
        link_obj(door, "BUILDINGS_DOCKS")
        link_obj(hoist, "BUILDINGS_DOCKS")
    for i, (x, y, ang) in enumerate(((7.85, -5.85, -18), (12.85, -6.35, 22), (9.4, -7.35, 8))):
        for part in crane(f"Crane_{i}", 1.25, ang):
            part.location.x += x
            part.location.y += y
            part.location.z += PLATFORM_H
            link_obj(part, "BUILDINGS_DOCKS")
    for i, (x, y) in enumerate(((8.7, -7.15), (12.15, -7.45))):
        for part in ship_hull(f"Hull_{i}", 1.45, masts=2):
            part.location.x += x
            part.location.y += y
            part.location.z += 0.04
            link_obj(part, "BUILDINGS_DOCKS")
    quay = box_mesh("QuayWall", 5.8, 0.24, 0.24, (10.5, -6.35, PLATFORM_H + 0.08), bevel=0.02)
    link_obj(quay, "BUILDINGS_DOCKS")
    steps = box_mesh("QuaySteps", 0.55, 0.38, 0.12, (8.35, -6.35, PLATFORM_H + 0.04), bevel=0.01)
    link_obj(steps, "BUILDINGS_DOCKS")
    tower = box_mesh("DockTower", 0.48, 0.48, 1.05, (12.95, -5.55, PLATFORM_H + 0.52), bevel=0.02)
    link_obj(tower, "BUILDINGS_DOCKS")
    add_windows("DockTower", (12.95, -5.55, PLATFORM_H + 0.52), (0.48, 0.48, 1.05), 2, 1, "BUILDINGS_DOCKS")

    # Rotunda
    drum = lathe("RotundaDrum", [(0.46, 0.0), (0.50, 0.06), (0.44, 0.40), (0.48, 0.46)], segments=28)
    drum.location = (ROTUNDA_XY[0], ROTUNDA_XY[1], 0.26)
    link_obj(drum, "ROTUNDA")
    for col in colonnade("RotundaCol", 8, 0.52, [(0.032, 0.0), (0.038, 0.03), (0.03, 0.34), (0.044, 0.38)]):
        col.location.x += ROTUNDA_XY[0]
        col.location.y += ROTUNDA_XY[1]
        col.location.z += 0.26
        link_obj(col, "ROTUNDA")
    for part in dome("RotundaDome", 0.44, ribs=8, lantern=True):
        part.location.x += ROTUNDA_XY[0]
        part.location.y += ROTUNDA_XY[1]
        part.location.z += 0.72
        link_obj(part, "ROTUNDA")

    tag_site_groups()

    apply_all(mat_clay())
    restore_locked_camera()
    lights_neutral()
    render_proof(os.path.join(PROOF, "pass2-board-clay.png"), clay=True)

    close_targets = {
        "mayfair": (-10.2, 7.4, 0.9),
        "city": (-0.6, 6.3, 1.0),
        "whitechapel": (9.8, 6.6, 0.9),
        "southwark": (-8.8, -6.4, 0.8),
        "docks": (10.6, -5.6, 0.8),
    }
    cam = bpy.context.scene.camera
    saved = (cam.location.copy(), cam.rotation_euler.copy(), cam.data.lens)
    for key, target in close_targets.items():
        cam.location = (target[0] - 3.2, target[1] - 4.0, 3.6)
        look_at(cam, target)
        cam.data.lens = 70
        render_proof(os.path.join(PROOF, f"pass2-{key}.png"), clay=True)
    cam.location, cam.rotation_euler, cam.data.lens = saved
    restore_locked_camera()
    return {}


def stage3_materials() -> None:
    veneer = mat_parchment_veneer()
    edge = mat_platform_edge()
    frame = mat_dark_frame()
    boxwood = mat_building("boxwood")
    mid = mat_building("mid")
    soot = mat_building("soot")
    roof = mat_building("roof")
    river = mat_river()
    bridge = mat_bridge()
    banks = mat_river_banks()
    for obj in bpy.data.objects:
        if obj.type != "MESH" or obj.hide_render:
            continue
        name = obj.name
        if name.startswith("DarkFrame") or name.startswith("CornerScroll"):
            assign(obj, frame)
        elif name.startswith("ThamesWater"):
            assign(obj, river)
        elif name.startswith("ThamesBanks"):
            assign(obj, banks)
        elif name.startswith("Bridge"):
            assign(obj, bridge)
        elif name.startswith("PlatformShadow"):
            assign(obj, edge)
        elif name.startswith("BoardSlab") or name.startswith("SlabEdge") or name.startswith("Platform_") or name.startswith("RotundaPlatform"):
            assign(obj, veneer)
        elif any(name.startswith(p) for p in ("Mayfair", "City")):
            assign(obj, roof if "roof" in name.lower() or "Roof" in name or "slate" in name else boxwood)
        elif name.startswith("Rookery") or name.startswith("Spital") or name.startswith("Washing"):
            assign(obj, soot)
        elif name.startswith("Terminus"):
            assign(obj, roof if "Shed" in name else mid)
        elif any(name.startswith(p) for p in ("Warehouse", "Crane", "Hull", "Quay", "Dock", "Hoist")):
            assign(obj, soot)
        elif name.startswith("Rotunda"):
            assign(obj, boxwood)
        elif name.startswith("site_") or name.startswith("SiteHit_"):
            assign(obj, mat_hitbox())
        else:
            assign(obj, veneer)
    restore_locked_camera()
    lights_neutral()
    render_proof(os.path.join(PROOF, "pass3-board-materials.png"))
    cam = bpy.context.scene.camera
    saved = (cam.location.copy(), cam.rotation_euler.copy(), cam.data.lens)
    cam.location = (-4.5, -2.2, 3.4)
    look_at(cam, (-2.0, 0.4, 0.1))
    cam.data.lens = 70
    render_proof(os.path.join(PROOF, "pass3-detail-surface.png"))
    cam.location = (8.2, 3.4, 3.2)
    look_at(cam, (9.6, 6.4, 0.8))
    render_proof(os.path.join(PROOF, "pass3-detail-rookery.png"))
    cam.location, cam.rotation_euler, cam.data.lens = saved
    restore_locked_camera()


def export_webp_budget(png_path: str, webp_name: str, size, budget: int) -> int:
    dest = os.path.join(OUT, webp_name)
    quality = 86
    save_webp(png_path, dest, size[0], size[1], quality)
    while os.path.getsize(dest) > budget and quality > 70:
        quality -= 2
        save_webp(png_path, dest, size[0], size[1], quality)
    return os.path.getsize(dest)


def tag_site_groups() -> None:
    for sites in SITE_XY.values():
        for sid, (sx, sy) in sites.items():
            z = 0.26 if sid == "L-DL4" else PLATFORM_H
            group = bpy.data.objects.get(f"site_{sid}")
            if group is None:
                group = add_empty(f"site_{sid}", (sx, sy, z + 0.55), col="SITES")
            group.location = (sx, sy, z + 0.55)
            group.name = f"site_{sid}"
            group["siteId"] = sid
            hit = box_mesh(f"SiteHit_{sid}", 1.15, 1.05, 1.45, (sx, sy, z + 0.72), bevel=0.02)
            hit["siteId"] = sid
            link_obj(hit, "SITES")
            hit.parent = group
            hit.matrix_parent_inverse = group.matrix_world.inverted()
            hit.hide_render = True
            hit.hide_viewport = True


def _ensure_uv(obj) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    if not obj.data.uv_layers:
        obj.data.uv_layers.new(name="UVMap")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.012)
    bpy.ops.object.mode_set(mode="OBJECT")


def _bake_image(name: str, size: int, non_color: bool = False):
    img = bpy.data.images.new(name, width=size, height=size, alpha=False)
    if non_color:
        img.colorspace_settings.name = "Non-Color"
    return img


def _attach_bake_target(mat, img) -> None:
    nt = mat.node_tree
    node = nt.nodes.new("ShaderNodeTexImage")
    node.image = img
    node.select = True
    nt.nodes.active = node


def bake_and_export_glb() -> None:
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(TMP, exist_ok=True)
    visuals = [
        o for o in bpy.data.objects
        if o.type == "MESH" and not o.name.startswith("SiteHit_") and not o.hide_render
    ]
    if not visuals:
        fail("no meshes to bake")
    bpy.ops.object.select_all(action="DESELECT")
    for obj in visuals:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = visuals[0]
    bpy.ops.object.join()
    board = bpy.context.view_layer.objects.active
    board.name = "LondonBoard"
    _ensure_uv(board)

    size = 2048
    color = _bake_image("board_basecolor", size)
    rough = _bake_image("board_roughness", size, non_color=True)
    normal = _bake_image("board_normal", size, non_color=True)
    scene = bpy.context.scene
    scene.cycles.samples = 8
    scene.render.bake.margin = 4

    # bake each pass onto the joined board
    bake_mat = board.data.materials[0] if board.data.materials else mat_parchment_veneer()
    if not board.data.materials:
        board.data.materials.append(bake_mat)

    def bake_pass(img, bake_type, pass_filter=None):
        for mat in board.data.materials:
            if mat and mat.use_nodes:
                _attach_bake_target(mat, img)
        bpy.ops.object.select_all(action="DESELECT")
        board.select_set(True)
        bpy.context.view_layer.objects.active = board
        kwargs = {"type": bake_type}
        if bake_type == "DIFFUSE":
            scene.render.bake.use_pass_direct = False
            scene.render.bake.use_pass_indirect = False
            scene.render.bake.use_pass_color = True
        bpy.ops.object.bake(**kwargs)
        path = os.path.join(TMP, img.name + ".png")
        img.filepath_raw = path
        img.file_format = "PNG"
        img.save()

    bake_pass(color, "DIFFUSE")
    bake_pass(rough, "ROUGHNESS")
    bake_pass(normal, "NORMAL")

    baked = new_mat("BoardBaked")
    nt, bsdf = principled(baked)
    tex_c = nt.nodes.new("ShaderNodeTexImage")
    tex_c.image = color
    nt.links.new(tex_c.outputs["Color"], bsdf.inputs["Base Color"])
    tex_r = nt.nodes.new("ShaderNodeTexImage")
    tex_r.image = rough
    nt.links.new(tex_r.outputs["Color"], bsdf.inputs["Roughness"])
    tex_n = nt.nodes.new("ShaderNodeTexImage")
    tex_n.image = normal
    nmap = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(tex_n.outputs["Color"], nmap.inputs["Color"])
    nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    bsdf.inputs["Metallic"].default_value = 0.0
    board.data.materials.clear()
    board.data.materials.append(baked)

    hit_mat = mat_hitbox()
    for obj in bpy.data.objects:
        if obj.type == "MESH" and obj.name.startswith("SiteHit_"):
            assign(obj, hit_mat)
            obj.hide_render = False
            obj.hide_viewport = False
            obj.hide_set(False)

    # keep the board centered on the world origin
    board.location = (0.0, 0.0, 0.0)

    glb = os.path.join(OUT, "london-board.glb")
    bpy.ops.object.select_all(action="DESELECT")
    export_objs = [board] + [o for o in bpy.data.objects if o.name.startswith("site_") or o.name.startswith("SiteHit_")]
    for obj in export_objs:
        obj.select_set(True)
        obj.hide_set(False)
    bpy.context.view_layer.objects.active = board

    def do_export(draco: bool) -> None:
        kwargs = dict(
            filepath=glb,
            export_format="GLB",
            use_selection=True,
            export_extras=True,
            export_apply=True,
            export_texcoords=True,
            export_normals=True,
            export_materials="EXPORT",
            export_image_format="WEBP",
            export_yup=True,
        )
        if draco:
            kwargs["export_draco_mesh_compression_enable"] = True
            kwargs["export_draco_mesh_compression_level"] = 6
        bpy.ops.export_scene.gltf(**kwargs)

    try:
        do_export(False)
    except TypeError:
        bpy.ops.export_scene.gltf(
            filepath=glb,
            export_format="GLB",
            use_selection=True,
            export_extras=True,
            export_apply=True,
        )
    if not os.path.isfile(glb):
        fail("glb export failed")
    if os.path.getsize(glb) > GLB_BUDGET:
        try:
            do_export(True)
        except Exception as exc:
            fail(f"glb over budget and Draco failed: {exc}")
    if os.path.getsize(glb) > GLB_BUDGET:
        fail(f"glb is {os.path.getsize(glb)} bytes, over {GLB_BUDGET}")


def stage4_light_and_export() -> None:
    os.makedirs(TMP, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    restore_locked_camera()
    stage3_materials()
    bpy.context.scene.cycles.samples = 64
    lights_day()
    day_master = os.path.join(TMP, "day-master.png")
    render_png(day_master, MASTER[0], MASTER[1])
    day_final = os.path.join(TMP, "day-final.png")
    img = bpy.data.images.load(day_master)
    img.scale(FINAL[0], FINAL[1])
    img.filepath_raw = day_final
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)
    lights_dusk()
    dusk_master = os.path.join(TMP, "dusk-master.png")
    render_png(dusk_master, MASTER[0], MASTER[1])
    dusk_final = os.path.join(TMP, "dusk-final.png")
    img = bpy.data.images.load(dusk_master)
    img.scale(FINAL[0], FINAL[1])
    img.filepath_raw = dusk_final
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)

    export_webp_budget(day_final, "london-board-day.webp", FINAL, BUDGET["london-board-day.webp"])
    export_webp_budget(dusk_final, "london-board-dusk.webp", FINAL, BUDGET["london-board-dusk.webp"])
    export_webp_budget(day_final, "london-board-day-sm.webp", PHONE, BUDGET["london-board-day-sm.webp"])
    export_webp_budget(dusk_final, "london-board-dusk-sm.webp", PHONE, BUDGET["london-board-dusk-sm.webp"])

    metrics = {
        "day": compare_with_concept(day_final, os.path.join(PROOF, "pass4-compare-day.png")),
        "dusk": compare_with_concept(dusk_final, os.path.join(PROOF, "pass4-compare-dusk.png")),
        "day_render": image_metrics(day_final),
        "dusk_render": image_metrics(dusk_final),
    }
    with open(os.path.join(PROOF, "pass4-metrics.json"), "w", encoding="utf8") as fh:
        json.dump(metrics, fh, indent=2)
        fh.write("\n")
    bake_and_export_glb()


def self_check(stage: int) -> list[str]:
    checks = []

    def add(name, value, ok):
        checks.append({"name": name, "value": value, "result": "PASS" if ok else "FAIL"})

    add("no FONT objects", font_count(), font_count() == 0)
    if stage == 1:
        add("camera elevation", CAMERA["elevation_deg"], 55 <= CAMERA["elevation_deg"] <= 62)
        add("camera azimuth", CAMERA["azimuth_deg"], 20 <= CAMERA["azimuth_deg"] <= 30)
        add("camera lens", CAMERA["lens_mm"], 50 <= CAMERA["lens_mm"] <= 70)
        corners = [project(p) for p in ((-16.7, -11.7, 0.7), (16.7, -11.7, 0.7), (-16.7, 11.7, 0.7), (16.7, 11.7, 0.7))]
        add("board corners in frame", corners, all(0.02 <= u <= 0.98 and 0.02 <= v <= 0.98 for u, v in corners))
        span_u = max(c[0] for c in corners) - min(c[0] for c in corners)
        span_v = max(c[1] for c in corners) - min(c[1] for c in corners)
        add("board fills most of the frame", [round(span_u, 3), round(span_v, 3)], span_u >= 0.80 and span_v >= 0.84)
        data = ANCHOR_POINTS or json.load(open(os.path.join(OUT, "board-anchors.json"), encoding="utf8"))
        labels = {k: data["districts"][k]["label"] for k in DISTRICTS}
        for key in DISTRICTS:
            lab = LABEL_XY[key]
            add(f"{key} label inside platform", lab, point_in_poly(lab[0], lab[1], PLATFORM_POLYS[key]))
            for sid, xy in SITE_XY[key].items():
                if sid == "L-DL4":
                    add(f"{sid} on rotunda platform", xy, math.hypot(xy[0] - ROTUNDA_XY[0], xy[1] - ROTUNDA_XY[1]) <= 1.15)
                else:
                    add(f"{sid} inside platform", xy, point_in_poly(xy[0], xy[1], PLATFORM_POLYS[key]))
        add(
            "label reading order",
            labels,
            labels["mayfair"][0] < labels["city"][0] < labels["whitechapel"][0]
            and labels["southwark"][0] < labels["docks"][0]
            and labels["mayfair"][1] < labels["southwark"][1]
            and labels["city"][1] < labels["docks"][1]
            and labels["whitechapel"][1] < labels["southwark"][1],
        )
        rot = data["rotunda"]["landmark"]
        add("rotunda lower-right quarter", rot, rot[0] >= 0.5 and rot[1] >= 0.5)
        ranges = {
            "mayfair": ((0.08, 0.28), (0.18, 0.45)),
            "city": ((0.36, 0.62), (0.12, 0.48)),
            "whitechapel": ((0.60, 0.92), (0.12, 0.42)),
            "southwark": ((0.08, 0.40), (0.60, 0.88)),
            "docks": ((0.64, 0.92), (0.42, 0.70)),
        }
        for key, ((x0, x1), (y0, y1)) in ranges.items():
            x, y = labels[key]
            add(f"{key} label soft range", [x, y], x0 <= x <= x1 and y0 <= y <= y1)
    if stage == 2:
        tagged = []
        for sid in SITE_IDS:
            group = bpy.data.objects.get(f"site_{sid}")
            hit = bpy.data.objects.get(f"SiteHit_{sid}")
            ok = bool(group) and group.get("siteId") == sid and bool(hit) and hit.get("siteId") == sid
            if not ok:
                tagged.append(sid)
        add("all 23 sites tagged", tagged, not tagged)
        mins = {
            "BUILDINGS_MAYFAIR": 8,
            "BUILDINGS_CITY": 12,
            "BUILDINGS_WHITECHAPEL": 14,
            "BUILDINGS_SOUTHWARK": 8,
            "BUILDINGS_DOCKS": 12,
            "ROTUNDA": 3,
        }
        for col, need in mins.items():
            n = len(collection_meshes(col))
            add(f"{col} object count", n, n >= need)
        cubes = 0
        for col in mins:
            for obj in collection_meshes(col):
                if len(obj.data.vertices) == 8:
                    cubes += 1
        add("no unmodified 8-vertex cubes", cubes, cubes == 0)
        for key, (lx, ly) in LABEL_XY.items():
            blocked = False
            col = {
                "mayfair": "BUILDINGS_MAYFAIR",
                "city": "BUILDINGS_CITY",
                "whitechapel": "BUILDINGS_WHITECHAPEL",
                "southwark": "BUILDINGS_SOUTHWARK",
                "docks": "BUILDINGS_DOCKS",
            }[key]
            for obj in collection_meshes(col):
                if math.hypot(obj.location.x - lx, obj.location.y - ly) < 0.55:
                    blocked = True
            add(f"{key} label kept clear", blocked, not blocked)
    if stage == 3:
        missing = [o.name for o in bpy.data.objects if o.type == "MESH" and not o.hide_render and not o.data.materials]
        add("every visible mesh has a material", missing, not missing)
        low = []
        for mat in bpy.data.materials:
            if not mat.use_nodes:
                continue
            for node in mat.node_tree.nodes:
                if node.type == "BSDF_PRINCIPLED" and node.inputs["Roughness"].default_value < 0.25:
                    low.append(mat.name)
        add("roughness at least 0.25", low, not low)
    if stage == 4:
        def webp_size(path):
            data = open(path, "rb").read(32)
            if data[:4] != b"RIFF" or data[8:12] != b"WEBP":
                return None
            # VP8X
            if data[12:16] == b"VP8X":
                w = 1 + int.from_bytes(data[24:27], "little")
                h = 1 + int.from_bytes(data[27:30], "little")
                return w, h
            img = bpy.data.images.load(path)
            size = tuple(img.size)
            bpy.data.images.remove(img)
            return size

        for name, size, budget in (
            ("london-board-day.webp", FINAL, BUDGET["london-board-day.webp"]),
            ("london-board-dusk.webp", FINAL, BUDGET["london-board-dusk.webp"]),
            ("london-board-day-sm.webp", PHONE, BUDGET["london-board-day-sm.webp"]),
            ("london-board-dusk-sm.webp", PHONE, BUDGET["london-board-dusk-sm.webp"]),
        ):
            path = os.path.join(OUT, name)
            ok = os.path.isfile(path)
            got = webp_size(path) if ok else None
            add(f"{name} exists and sized", {"size": got, "bytes": os.path.getsize(path) if ok else 0}, ok and got == size and os.path.getsize(path) <= budget)
        anchors = os.path.join(OUT, "board-anchors.json")
        digest = hashlib.sha256(open(anchors, "rb").read()).hexdigest()
        saved = open(os.path.join(STATE, "anchors.sha256"), encoding="utf8").read().strip()
        add("anchors unchanged from stage 1", digest, digest == saved)
        day = image_metrics(os.path.join(TMP, "day-final.png"))
        dusk = image_metrics(os.path.join(TMP, "dusk-final.png"))
        diff = abs(day["mean_luminance"] - dusk["mean_luminance"]) / max(day["mean_luminance"], 1e-6)
        add("day dusk luminance difference", round(diff, 4), diff <= 0.25)
        cam = json.load(open(os.path.join(STATE, "camera.json"), encoding="utf8"))
        cur = bpy.context.scene.camera
        add("camera matches lock", list(cur.location), all(abs(a - b) < 1e-4 for a, b in zip(cur.location, cam["location"])))
        glb = os.path.join(OUT, "london-board.glb")
        glb_ok = os.path.isfile(glb)
        glb_bytes = os.path.getsize(glb) if glb_ok else 0
        add("london-board.glb exists within budget", glb_bytes, glb_ok and 1000 < glb_bytes <= GLB_BUDGET)
        blob = open(glb, "rb").read() if glb_ok else b""
        missing_sites = [sid for sid in SITE_IDS if f"site_{sid}".encode() not in blob or sid.encode() not in blob]
        add("glb carries all 23 site tags", missing_sites, not missing_sites)
    return write_check(stage, checks)


def parse_stage(argv: list[str]) -> str:
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    if "--stage" in argv:
        return argv[argv.index("--stage") + 1]
    if "--pass" in argv:
        return argv[argv.index("--pass") + 1]
    return "all"


def main() -> None:
    if bpy is None:
        fail("run this script inside Blender")
    stage = parse_stage(sys.argv)
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(PROOF, exist_ok=True)
    os.makedirs(STATE, exist_ok=True)
    os.makedirs(TMP, exist_ok=True)
    order = ["1", "2", "3", "4"] if stage == "all" else [stage]
    report = {}
    for st in order:
        reset_scene()
        stage1_bones()
        if st in ("2", "3", "4"):
            stage2_carve()
        if st in ("3", "4"):
            stage3_materials()
        if st == "4":
            stage4_light_and_export()
        if st != "1":
            restore_locked_camera()
        failures = self_check(int(st))
        report[st] = failures
        if failures:
            print(json.dumps(report, indent=2))
            fail(f"stage {st} self-check failed: {failures}")
    log = os.path.join(PROOF, "pipeline-log.md")
    with open(log, "w", encoding="utf8") as fh:
        fh.write("# London Horror v1.420 — Board pipeline log\n\n")
        fh.write("Blender pipeline finished. Proofs and checks are in this folder.\n")
        fh.write(json.dumps(report, indent=2))
        fh.write("\n")
    print("BOARD PIPELINE OK", json.dumps(report))


if __name__ == "__main__":
    main()
