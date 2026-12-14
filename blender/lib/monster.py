"""The kaiju, built procedurally in Blender (4.2 and 5.x).

build_monster(height) -> Kaiju with .rig (armature object; move/turn/scale it), .coll (collection to link into shots),
.plate_glow (a node socket to keyframe for the back plates charging), .eye_glow, and pose helpers.
The model is built ~1 unit tall in three.js-style coords (x right, y up, z forward) and converted with B().
It faces -Y in Blender."""
import math, random, bpy, bmesh
from mathutils import Vector, Euler, Matrix

def B(p):  # (x, y-up, z-forward) -> Blender (x, -z, y)
    return Vector((p[0], -p[2], p[1]))

# ------------------------------------------------------------------ skeleton (also used for the armature)
P = {}
def _pt(name, pos): P[name] = pos
_pt("root", (0, 0.36, 0.0)); _pt("pelvis", (0, 0.42, 0.0)); _pt("belly", (0, 0.53, 0.035)); _pt("chest", (0, 0.65, 0.03))
_pt("shoulders", (0, 0.75, 0.005)); _pt("neck0", (0, 0.83, 0.02)); _pt("neck1", (0, 0.885, 0.075)); _pt("skull", (0, 0.93, 0.125))
_pt("snout", (0, 0.925, 0.185)); _pt("hinge", (0, 0.902, 0.1)); _pt("chin", (0, 0.885, 0.225))
for s, n in ((-1, "R"), (1, "L")):
    _pt("hip" + n, (s * 0.13, 0.4, 0.01)); _pt("knee" + n, (s * 0.14, 0.2, 0.05)); _pt("ankle" + n, (s * 0.14, 0.055, -0.005))
    _pt("toe" + n, (s * 0.14, 0.03, 0.13)); _pt("sh" + n, (s * 0.2, 0.73, 0.055)); _pt("elbow" + n, (s * 0.255, 0.6, 0.1))
    _pt("wrist" + n, (s * 0.245, 0.485, 0.155)); _pt("hand" + n, (s * 0.24, 0.44, 0.2))
TAIL = [(0, 0.4, -0.1), (0, 0.3, -0.33), (0.02, 0.17, -0.62), (0.08, 0.08, -0.92), (0.22, 0.04, -1.2), (0.42, 0.025, -1.45)]
for i, p in enumerate(TAIL): _pt(f"t{i}", p)
# bone name: (head point, tail point, parent)
BONES = {
    "root": ("root", "pelvis", None), "spine1": ("pelvis", "belly", "root"), "spine2": ("belly", "chest", "spine1"),
    "chest": ("chest", "shoulders", "spine2"), "neck0": ("shoulders", "neck0", "chest"), "neck1": ("neck0", "neck1", "neck0"),
    "head": ("neck1", "skull", "neck1"), "snout": ("skull", "snout", "head"),
}
for n in ("R", "L"):
    BONES.update({"thigh" + n: ("hip" + n, "knee" + n, "root"), "shin" + n: ("knee" + n, "ankle" + n, "thigh" + n),
                  "foot" + n: ("ankle" + n, "toe" + n, "shin" + n), "upper" + n: ("sh" + n, "elbow" + n, "chest"),
                  "fore" + n: ("elbow" + n, "wrist" + n, "upper" + n), "hand" + n: ("wrist" + n, "hand" + n, "fore" + n)})
for i in range(len(TAIL) - 1):
    BONES[f"tail{i + 1}"] = (f"t{i}", f"t{i + 1}", f"tail{i}" if i else "root")

def _seg_dist(p, a, b):
    p, a, b = Vector(p), Vector(a), Vector(b); ab = b - a
    t = max(0.0, min(1.0, (p - a).dot(ab) / max(1e-9, ab.length_squared))); return (a + ab * t - p).length

def nearest_bone(p, only=None):
    names = only or [k for k in BONES if k not in ("root",)]
    return min(names, key=lambda k: _seg_dist(p, P[BONES[k][0]], P[BONES[k][1]]))

# ------------------------------------------------------------------ geometry helpers
class Builder:
    def __init__(self): self.bm = bmesh.new()
    def ell(self, c, r, rot=(0, 0, 0), seg=(28, 18)):
        tmp = bmesh.new(); bmesh.ops.create_uvsphere(tmp, u_segments=seg[0], v_segments=seg[1], radius=1.0)
        M = Euler(rot, "XYZ").to_matrix()
        for v in tmp.verts:
            q = M @ Vector((v.co.x * r[0], v.co.y * r[1], v.co.z * r[2])); v.co = B((q.x + c[0], q.y + c[1], q.z + c[2]))
        self._merge(tmp)
    def tube(self, a, b, ra, rb, wa=None, wb=None):
        L = math.dist(a, b); n = max(3, int(L / (0.4 * min(ra, rb))) + 1)
        for i in range(n):
            t = i / (n - 1); c = [a[k] + (b[k] - a[k]) * t for k in range(3)]; r = ra + (rb - ra) * t
            w = (wa or ra) + ((wb or rb) - (wa or ra)) * t; self.ell(c, (w, r, r))
    def _merge(self, tmp):
        me = bpy.data.meshes.new("t"); tmp.to_mesh(me); tmp.free(); self.bm.from_mesh(me); bpy.data.meshes.remove(me)
    def obj(self, name, coll):
        me = bpy.data.meshes.new(name); self.bm.to_mesh(me); self.bm.free()
        o = bpy.data.objects.new(name, me); coll.objects.link(o); return o

def _apply(ob, mod):
    bpy.context.view_layer.objects.active = ob
    with bpy.context.temp_override(object=ob, active_object=ob):
        bpy.ops.object.modifier_apply(modifier=mod.name)

def _finish(ob, voxel, smooth_iter, folds, target_tris):
    rm = ob.modifiers.new("remesh", "REMESH"); rm.mode = "VOXEL"; rm.voxel_size = voxel; _apply(ob, rm)
    sm = ob.modifiers.new("smooth", "CORRECTIVE_SMOOTH"); sm.iterations = smooth_iter; sm.smooth_type = "LENGTH_WEIGHTED"; sm.use_only_smooth = True; _apply(ob, sm)
    for i, (kind, size, strength) in enumerate(folds):  # muscle folds and knobbly crags baked into the shape
        tex = bpy.data.textures.new(f"fold{i}", "VORONOI" if kind == "knobs" else "CLOUDS")
        if kind == "knobs": tex.distance_metric = "DISTANCE"; tex.noise_scale = size; tex.weight_1 = 1.0; tex.weight_2 = 0.0
        else: tex.noise_scale = size; tex.noise_depth = 3; tex.noise_basis = "VORONOI_F2_F1"
        dp = ob.modifiers.new(f"fold{i}", "DISPLACE"); dp.texture = tex; dp.strength = strength; dp.mid_level = 0.5; dp.texture_coords = "OBJECT"; _apply(ob, dp)
    tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    if tris > target_tris:
        dm = ob.modifiers.new("dec", "DECIMATE"); dm.ratio = target_tris / tris; _apply(ob, dm)
    for p in ob.data.polygons: p.use_smooth = True
    return ob

# ------------------------------------------------------------------ materials
def _nodes(m):
    m.use_nodes = True; return m.node_tree.nodes, m.node_tree.links

def hide_material(name="kaiju_hide", base=(0.03, 0.032, 0.036), cell=160.0):
    """Armoured hide: Voronoi scales (dark grooves between them) + crag noise, as bump; slightly wet."""
    m = bpy.data.materials.new(name); N, L = _nodes(m); b = N["Principled BSDF"]
    tc = N.new("ShaderNodeTexCoord")
    warp = N.new("ShaderNodeTexNoise"); warp.inputs["Scale"].default_value = cell * 0.08
    L.new(tc.outputs["Object"], warp.inputs["Vector"])
    wv = N.new("ShaderNodeMix"); wv.data_type = "VECTOR"; wv.inputs[0].default_value = 0.012
    L.new(tc.outputs["Object"], wv.inputs[4]); L.new(warp.outputs["Color"], wv.inputs[5])
    vor = N.new("ShaderNodeTexVoronoi"); vor.feature = "DISTANCE_TO_EDGE"; vor.inputs["Scale"].default_value = cell
    L.new(wv.outputs[1], vor.inputs["Vector"])
    vor2 = N.new("ShaderNodeTexVoronoi"); vor2.feature = "DISTANCE_TO_EDGE"; vor2.inputs["Scale"].default_value = cell * 0.33
    L.new(tc.outputs["Object"], vor2.inputs["Vector"])
    noi = N.new("ShaderNodeTexNoise"); noi.inputs["Scale"].default_value = cell * 0.25; noi.inputs["Detail"].default_value = 8; noi.inputs["Roughness"].default_value = 0.65
    L.new(tc.outputs["Object"], noi.inputs["Vector"])
    g1 = N.new("ShaderNodeMapRange"); g1.inputs["From Max"].default_value = 0.12; L.new(vor.outputs["Distance"], g1.inputs["Value"])
    g2 = N.new("ShaderNodeMapRange"); g2.inputs["From Max"].default_value = 0.08; L.new(vor2.outputs["Distance"], g2.inputs["Value"])
    mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; L.new(g1.outputs[0], mul.inputs[0]); L.new(g2.outputs[0], mul.inputs[1])
    h = N.new("ShaderNodeMath"); h.operation = "MULTIPLY_ADD"; h.inputs[1].default_value = 0.5; L.new(noi.outputs["Fac"], h.inputs[0]); L.new(mul.outputs[0], h.inputs[2])
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.9; bump.inputs["Distance"].default_value = 0.004
    L.new(h.outputs[0], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    col = N.new("ShaderNodeMix"); col.data_type = "RGBA"; L.new(mul.outputs[0], col.inputs[0])
    col.inputs[6].default_value = (base[0] * 0.25, base[1] * 0.25, base[2] * 0.25, 1); col.inputs[7].default_value = (*base, 1)
    tint = N.new("ShaderNodeMix"); tint.data_type = "RGBA"; tint.blend_type = "MULTIPLY"; tint.inputs[0].default_value = 0.6
    L.new(col.outputs[2], tint.inputs[6]); L.new(noi.outputs["Color"], tint.inputs[7]); L.new(tint.outputs[2], b.inputs["Base Color"])
    rough = N.new("ShaderNodeMapRange"); rough.inputs["To Min"].default_value = 0.85; rough.inputs["To Max"].default_value = 0.55
    L.new(mul.outputs[0], rough.inputs["Value"]); L.new(rough.outputs[0], b.inputs["Roughness"])
    if "Specular IOR Level" in b.inputs: b.inputs["Specular IOR Level"].default_value = 0.6
    return m

def plate_material(name="kaiju_plates", glow=(0.12, 0.42, 1.0)):
    """Pale, stony dorsal plates. Their emission strength (returned socket) is keyframed for the charge-up glow;
    the glow is strongest along the plate cores (veins) and the base."""
    m = hide_material(name, base=(0.16, 0.16, 0.17), cell=70.0); N, L = _nodes(m); b = N["Principled BSDF"]
    tc = N["Texture Coordinate"]
    vein = N.new("ShaderNodeTexNoise"); vein.inputs["Scale"].default_value = 40; vein.inputs["Detail"].default_value = 4
    L.new(tc.outputs["Object"], vein.inputs["Vector"])
    ramp = N.new("ShaderNodeMapRange"); ramp.inputs["From Min"].default_value = 0.45; ramp.inputs["From Max"].default_value = 0.62
    L.new(vein.outputs["Fac"], ramp.inputs["Value"])
    # charge front: plates light up from the tail tip (object y ~ +1.5) to the neck (y ~ -0.1) as "front" goes 1.6 -> -0.2
    sxyz = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Object"], sxyz.inputs[0])
    front = N.new("ShaderNodeValue"); front.name = "front"; front.outputs[0].default_value = -1.0
    dy = N.new("ShaderNodeMath"); dy.operation = "SUBTRACT"; L.new(sxyz.outputs[1], dy.inputs[0]); L.new(front.outputs[0], dy.inputs[1])
    fm = N.new("ShaderNodeMapRange"); fm.inputs["From Min"].default_value = -0.05; fm.inputs["From Max"].default_value = 0.1; L.new(dy.outputs[0], fm.inputs["Value"])
    strength = N.new("ShaderNodeValue"); strength.name = "glow"; strength.outputs[0].default_value = 0.0
    mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY_ADD"; mul.inputs[2].default_value = 0.0
    L.new(ramp.outputs[0], mul.inputs[0]); L.new(strength.outputs[0], mul.inputs[1])
    add = N.new("ShaderNodeMath"); add.operation = "MULTIPLY"; add.inputs[1].default_value = 0.35; L.new(strength.outputs[0], add.inputs[0])
    tot = N.new("ShaderNodeMath"); tot.operation = "ADD"; L.new(mul.outputs[0], tot.inputs[0]); L.new(add.outputs[0], tot.inputs[1])
    gated = N.new("ShaderNodeMath"); gated.operation = "MULTIPLY"; L.new(tot.outputs[0], gated.inputs[0]); L.new(fm.outputs[0], gated.inputs[1])
    b.inputs["Emission Color"].default_value = (*glow, 1); L.new(gated.outputs[0], b.inputs["Emission Strength"])
    return m, strength.outputs[0], front.outputs[0]

def glow_material(name, color, strength):
    m = bpy.data.materials.new(name); N, L = _nodes(m); b = N["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Emission Color"].default_value = (*color, 1)
    b.inputs["Emission Strength"].default_value = strength; b.inputs["Roughness"].default_value = 0.2
    return m, b.inputs["Emission Strength"]

# ------------------------------------------------------------------ dorsal plates
def _leaf(h, w, seed):
    """2D outline of one jagged, maple-leaf-ish plate (u along the spine, v up), base at v=0."""
    rnd = random.Random(seed); pts = []
    n = 5
    for i in range(n + 1):  # back edge going up, with notches
        t = i / n; v = h * t; u = -w * 0.5 * (1 - t) ** 0.8 - (0.13 * w if 0 < i < n and i % 2 else 0)
        pts.append((u - 0.12 * w * t, v));
    pts.append((0.05 * w, h * 1.04))  # tip leans back
    for i in range(n, -1, -1):
        t = i / n; v = h * t; u = w * 0.5 * (1 - t) ** 0.9 + (0.12 * w if 0 < i < n and i % 2 == 0 else 0) * rnd.uniform(0.7, 1.2)
        pts.append((u - 0.12 * w * t, v))
    return pts

def _plate_into(bm, base, up, fwd, h, w, thick, seed):
    side = up.cross(fwd).normalized(); outline = _leaf(h, w, seed)
    front, back = [], []
    for (u, v) in outline:
        th = thick * (1 - 0.8 * v / h)
        p = base + fwd * u + up * v
        front.append(bm.verts.new(p + side * th)); back.append(bm.verts.new(p - side * th))
    core = bm.verts.new(base + up * (h * 0.35) + side * thick * 1.6); core2 = bm.verts.new(base + up * (h * 0.35) - side * thick * 1.6)
    k = len(outline)
    for i in range(k):
        j = (i + 1) % k
        bm.faces.new((front[i], front[j], core)); bm.faces.new((back[j], back[i], core2))
        bm.faces.new((front[i], back[i], back[j], front[j]))

# ------------------------------------------------------------------ the build
class Kaiju: pass

def build_monster(name="kaiju", height=110.0, seed=7):
    """Builds into a new collection linked to the current scene (needed for ops). Returns a Kaiju."""
    sc = bpy.context.scene
    coll = bpy.data.collections.new(name); sc.collection.children.link(coll)
    K = Kaiju(); K.coll = coll
    # --- body blockout: massive shoulders, small wedge head, columnar legs, long tail
    b = Builder(); m2 = lambda f: [f(s) for s in (-1, 1)]
    b.ell((0, 0.43, 0.0), (0.19, 0.15, 0.17)); b.ell((0, 0.54, 0.035), (0.195, 0.15, 0.17)); b.ell((0, 0.655, 0.03), (0.215, 0.13, 0.17))
    m2(lambda s: b.ell((s * 0.088, 0.665, 0.105), (0.105, 0.075, 0.07), (0.25, 0, -s * 0.15)))      # pecs
    b.ell((0, 0.6, 0.12), (0.11, 0.14, 0.05))                                                          # belly plate
    b.ell((0, 0.75, -0.04), (0.21, 0.1, 0.15))                                                         # trapezius hump
    m2(lambda s: b.ell((s * 0.195, 0.725, 0.035), (0.085, 0.08, 0.085)))                               # shoulder caps
    b.ell((0, 0.815, 0.02), (0.14, 0.095, 0.125)); b.ell((0, 0.865, 0.065), (0.105, 0.075, 0.1), (0.5, 0, 0))   # thick neck
    b.ell((0, 0.918, 0.118), (0.066, 0.05, 0.07)); b.ell((0, 0.91, 0.178), (0.052, 0.036, 0.062)); b.ell((0, 0.903, 0.222), (0.04, 0.028, 0.034))
    m2(lambda s: b.ell((s * 0.04, 0.944, 0.138), (0.034, 0.016, 0.046), (0.25, s * 0.2, -s * 0.35)))  # heavy brows
    m2(lambda s: b.ell((s * 0.05, 0.893, 0.115), (0.03, 0.036, 0.05)))                                 # jowls
    b.ell((0, 0.94, 0.09), (0.05, 0.03, 0.06))
    m2(lambda s: b.tube((s * 0.2, 0.72, 0.05), (s * 0.25, 0.59, 0.1), 0.046, 0.038))
    m2(lambda s: b.ell((s * 0.23, 0.665, 0.07), (0.047, 0.065, 0.05)))
    m2(lambda s: b.tube((s * 0.25, 0.59, 0.1), (s * 0.245, 0.47, 0.16), 0.038, 0.03))
    m2(lambda s: b.ell((s * 0.243, 0.44, 0.18), (0.034, 0.026, 0.044), (0.6, 0, 0)))
    for s in (-1, 1):  # claws on the hands
        for k in range(3): b.ell((s * (0.232 + 0.012 * k), 0.43, 0.215), (0.007, 0.02, 0.007), (0.4, 0, 0), (8, 6))
    m2(lambda s: b.ell((s * 0.13, 0.32, 0.03), (0.13, 0.17, 0.14), (0.15, 0, 0)))
    m2(lambda s: b.tube((s * 0.135, 0.28, 0.04), (s * 0.14, 0.06, 0.0), 0.1, 0.085))
    m2(lambda s: b.ell((s * 0.14, 0.15, -0.03), (0.088, 0.09, 0.08)))
    m2(lambda s: b.ell((s * 0.14, 0.04, 0.055), (0.105, 0.045, 0.135)))
    for s in (-1, 1):  # toes
        for k in (-1, 0, 1): b.ell((s * 0.14 + k * 0.05, 0.03, 0.18), (0.022, 0.025, 0.035), (0, 0, 0), (10, 8))
    rads = [0.16, 0.13, 0.095, 0.064, 0.04, 0.012]
    for (a, ra), (c, rc) in zip(zip(TAIL, rads), list(zip(TAIL, rads))[1:]): b.tube(a, c, ra, rc, wa=ra * 1.05, wb=rc * 1.05)
    body = b.obj(name + "_body", coll)
    _finish(body, 0.004, 3, [("folds", 0.06, 0.006), ("knobs", 0.012, 0.0025)], 180000)
    # --- jaw: separate mesh so it can open
    j = Builder(); j.tube((0, 0.893, 0.1), (0, 0.887, 0.215), 0.042, 0.026, wa=0.052, wb=0.03)
    jaw = j.obj(name + "_jaw", coll); _finish(jaw, 0.004, 3, [("knobs", 0.012, 0.002)], 20000)
    # --- plates along the spine and tail (3 rows; the centre row biggest)
    path = [(0, 0.93, 0.07), (0, 0.9, 0.0), (0, 0.85, -0.07), (0, 0.8, -0.15), (0, 0.7, -0.16), (0, 0.6, -0.15), (0, 0.5, -0.16)]
    path += [(p[0], p[1] + r * 0.9, p[2]) for p, r in zip(TAIL, rads)]
    def along(t):
        seg = t * (len(path) - 1); i = min(int(seg), len(path) - 2); f = seg - i
        a, c = Vector(path[i]), Vector(path[i + 1]); return a.lerp(c, f), (c - a).normalized()
    pbm = bmesh.new(); plate_bones = []
    rnd = random.Random(seed); count = 30
    for i in range(count):
        t = i / (count - 1); p, d = along(0.02 + t * 0.95)
        size = (0.07 + 0.15 * math.sin(math.pi * min(1, t * 1.7) ** 0.9)) * (1.0 - 0.6 * t)
        for row in (-1, 0, 1):
            if row and i % 2: continue
            hh = size * (1.0 if row == 0 else 0.6); ww = hh * 0.9
            base = Vector((p.x + row * 0.035 * (1 - t * 0.6), p.y - 0.01, p.z))
            up = Vector((row * 0.45, 1.0, -0.25)).normalized(); fwd = Vector(-d)
            up = (up - fwd * up.dot(fwd)).normalized()
            nb = len(pbm.verts)
            # build in three coords then convert
            tmp = bmesh.new(); _plate_into(tmp, base, up, fwd, hh, ww, hh * 0.06, seed + i * 3 + row)
            for v in tmp.verts: v.co = B(v.co)
            me = bpy.data.meshes.new("t"); tmp.to_mesh(me); tmp.free(); pbm.from_mesh(me); bpy.data.meshes.remove(me)
            plate_bones.append((nb, len(pbm.verts) if False else None, nearest_bone(tuple(base))))
    pme = bpy.data.meshes.new(name + "_plates"); pbm.to_mesh(pme); pbm.free()
    plates = bpy.data.objects.new(name + "_plates", pme); coll.objects.link(plates)
    # --- teeth (upper on the skull, lower on the jaw) and eyes
    def teeth(y, sign, zs):
        tb = bmesh.new()
        for z in zs:
            for s in (-1, 1):
                x = s * 0.036 * math.sqrt(max(0.05, 1 - ((z - 0.1) / 0.135) ** 2)) if z < 0.215 else s * 0.012
                cone = bmesh.new(); bmesh.ops.create_cone(cone, cap_ends=True, segments=6, radius1=0.004, radius2=0.0004, depth=0.013)
                for v in cone.verts: v.co = B((v.co.x + x, y - sign * (0.009 - v.co.z), v.co.y + z))
                me = bpy.data.meshes.new("t"); cone.to_mesh(me); cone.free(); tb.from_mesh(me); bpy.data.meshes.remove(me)
        me = bpy.data.meshes.new("teeth"); tb.to_mesh(me); tb.free(); return me
    up_me = teeth(0.876, 1, [0.13, 0.15, 0.17, 0.19, 0.205, 0.222]); up_t = bpy.data.objects.new(name + "_teeth_up", up_me); coll.objects.link(up_t)
    lo_me = teeth(0.9, -1, [0.135, 0.155, 0.175, 0.195, 0.212]); lo_t = bpy.data.objects.new(name + "_teeth_lo", lo_me); coll.objects.link(lo_t)
    eb = bmesh.new()
    for s in (-1, 1):
        bmesh.ops.create_uvsphere(eb, u_segments=12, v_segments=8, radius=0.009, matrix=Matrix.Translation(B((s * 0.054, 0.928, 0.156))))
    eme = bpy.data.meshes.new("eyes"); eb.to_mesh(eme); eb.free(); eyes = bpy.data.objects.new(name + "_eyes", eme); coll.objects.link(eyes)
    # --- materials
    hide = hide_material(name + "_hide"); body.data.materials.append(hide); jaw.data.materials.append(hide)
    pm, K.plate_glow, K.plate_front = plate_material(name + "_plates"); plates.data.materials.append(pm)
    tm = bpy.data.materials.new(name + "_teeth"); tm.use_nodes = True; tm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.3, 0.27, 0.22, 1)
    up_t.data.materials.append(tm); lo_t.data.materials.append(tm)
    em, K.eye_glow = glow_material(name + "_eyes", (1.0, 0.55, 0.12), 25.0); eyes.data.materials.append(em)
    # --- armature
    ad = bpy.data.armatures.new(name + "_rig"); rig = bpy.data.objects.new(name + "_rig", ad); coll.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    with bpy.context.temp_override(active_object=rig, object=rig, selected_objects=[rig]):
        bpy.ops.object.mode_set(mode="EDIT")
    for k, (a, c, par) in BONES.items():
        e = ad.edit_bones.new(k); e.head = B(P[a]); e.tail = B(P[c]); e.roll = 0.0
        if par: e.parent = ad.edit_bones[par]
    bpy.ops.object.mode_set(mode="OBJECT")
    # body: automatic (heat) weights
    for o in bpy.context.view_layer.objects: o.select_set(False)
    body.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    # jaw bone added after weighting so the body never follows the jaw
    bpy.ops.object.mode_set(mode="EDIT")
    e = ad.edit_bones.new("jaw"); e.head = B(P["hinge"]); e.tail = B(P["chin"]); e.parent = ad.edit_bones["head"]; e.roll = 0.0
    bpy.ops.object.mode_set(mode="OBJECT")
    # rigid parts: explicit weights
    def rigid(ob, bone_of_vertex):
        groups = {}
        for v in ob.data.vertices:
            bn = bone_of_vertex(v)
            if bn not in groups: groups[bn] = ob.vertex_groups.new(name=bn)
            groups[bn].add([v.index], 1.0, "REPLACE")
        ob.parent = rig; md = ob.modifiers.new("rig", "ARMATURE"); md.object = rig
    def by_pos(v):
        c = v.co; return nearest_bone((c.x, c.z, -c.y), [k for k in BONES if k.startswith(("tail", "spine", "chest", "neck", "head"))])
    rigid(plates, by_pos)
    rigid(jaw, lambda v: "jaw"); rigid(lo_t, lambda v: "jaw"); rigid(up_t, lambda v: "head"); rigid(eyes, lambda v: "head")
    # pose bones: rotate in XYZ euler
    for pb in rig.pose.bones: pb.rotation_mode = "XYZ"
    rig.scale = (height,) * 3
    K.rig, K.body, K.jaw, K.plates = rig, body, jaw, plates
    print(f"[monster] body tris {sum(len(p.vertices) - 2 for p in body.data.polygons)}, groups {len(body.vertex_groups)}")
    return K

# ------------------------------------------------------------------ posing
def pose(K, frame, **rots):
    """rots: bone=(x_deg, y_deg, z_deg). Unlisted bones are keyed back to rest at this frame."""
    for pb in K.rig.pose.bones:
        r = rots.get(pb.name, (0, 0, 0)); pb.rotation_euler = [math.radians(a) for a in r]
        pb.keyframe_insert("rotation_euler", frame=frame)

def place(K, frame, loc, yaw_deg=0.0):
    K.rig.location = loc; K.rig.rotation_euler = (0, 0, math.radians(yaw_deg))
    K.rig.keyframe_insert("location", frame=frame); K.rig.keyframe_insert("rotation_euler", frame=frame)

def key_value(socket, frame, value):
    socket.default_value = value; socket.keyframe_insert("default_value", frame=frame)
