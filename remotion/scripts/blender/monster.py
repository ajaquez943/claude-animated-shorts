# Builds the monster as one seamless rigged mesh in Blender (run with the bpy module, headless):
#   python monster.py OUT.glb [preview.png]
# Skeleton points (three.js coords: x right, y up, z forward; ~1 unit tall) -> Skin modifier -> subdivide ->
# voxel remesh (fuses everything into one clean surface) -> smooth -> fold displacement -> decimate ->
# armature built from the same skeleton, auto-weighted. The jaw is a separate mesh with its origin on the hinge.
import sys, math, bpy, bmesh
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else "monster.glb"
PREVIEW = sys.argv[2] if len(sys.argv) > 2 else None

def B(p):  # three.js (x, y, z) -> Blender (x, -z, y)
    return Vector((p[0], -p[2], p[1]))

bpy.ops.wm.read_factory_settings(use_empty=True)

# ------------------------------------------------------------------ skeleton: name -> (pos, radius)
P = {}
def pt(name, pos, r, rz=None): P[name] = (pos, r, rz if rz is not None else r)
E_ = []
def edge(a, b, bone=None): E_.append((a, b, bone))

pt("pelvis", (0, 0.42, 0.0), 0.165, 0.2)
pt("belly", (0, 0.53, 0.035), 0.19, 0.215)
pt("chest", (0, 0.65, 0.03), 0.18, 0.225)
pt("shoulders", (0, 0.75, 0.005), 0.15, 0.215)
pt("neck0", (0, 0.83, 0.02), 0.12, 0.14)
pt("neck1", (0, 0.885, 0.075), 0.095)
pt("skull", (0, 0.93, 0.125), 0.066)
pt("snout", (0, 0.925, 0.185), 0.05)
pt("nose", (0, 0.918, 0.235), 0.036)
for s, n in ((-1, "R"), (1, "L")):
    pt("brow" + n, (s * 0.042, 0.958, 0.15), 0.026)
    pt("cheek" + n, (s * 0.052, 0.912, 0.12), 0.034)
    pt("hip" + n, (s * 0.125, 0.4, 0.005), 0.13)
    pt("thigh" + n, (s * 0.135, 0.3, 0.03), 0.132)
    pt("knee" + n, (s * 0.14, 0.2, 0.045), 0.098)
    pt("ankle" + n, (s * 0.14, 0.055, -0.005), 0.088)
    pt("toe" + n, (s * 0.14, 0.03, 0.115), 0.062)
    pt("sh" + n, (s * 0.2, 0.73, 0.055), 0.075)
    pt("elbow" + n, (s * 0.255, 0.6, 0.1), 0.055)
    pt("wrist" + n, (s * 0.245, 0.485, 0.155), 0.043)
    pt("hand" + n, (s * 0.24, 0.45, 0.19), 0.038)
pt("tail1", (0, 0.37, -0.16), 0.155)
pt("tail2", (0, 0.27, -0.4), 0.12)
pt("tail3", (0.03, 0.15, -0.67), 0.09)
pt("tail4", (0.1, 0.07, -0.95), 0.064)
pt("tail5", (0.24, 0.035, -1.22), 0.04)
pt("tail6", (0.42, 0.025, -1.45), 0.014)

edge("pelvis", "belly", "spine1"); edge("belly", "chest", "spine2"); edge("chest", "shoulders", "chest")
edge("shoulders", "neck0", "neck0"); edge("neck0", "neck1", "neck1"); edge("neck1", "skull", "head")
edge("skull", "snout", "snout"); edge("snout", "nose", None)
for n in ("R", "L"):
    edge("skull", "brow" + n, None); edge("skull", "cheek" + n, None)
    edge("pelvis", "hip" + n, None); edge("hip" + n, "thigh" + n, "thigh" + n); edge("thigh" + n, "knee" + n, None)
    edge("knee" + n, "ankle" + n, "shin" + n); edge("ankle" + n, "toe" + n, "foot" + n)
    edge("shoulders", "sh" + n, "clav" + n); edge("sh" + n, "elbow" + n, "upper" + n); edge("elbow" + n, "wrist" + n, "fore" + n); edge("wrist" + n, "hand" + n, "hand" + n)
edge("pelvis", "tail1", "tail1"); edge("tail1", "tail2", "tail2"); edge("tail2", "tail3", "tail3")
edge("tail3", "tail4", "tail4"); edge("tail4", "tail5", "tail5"); edge("tail5", "tail6", "tail6")

def skin_mesh(name, pts, edges, root):
    names = list(pts.keys()); idx = {k: i for i, k in enumerate(names)}
    me = bpy.data.meshes.new(name); me.from_pydata([B(pts[k][0]) for k in names], [(idx[a], idx[b]) for a, b, _ in edges], [])
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    sk = ob.modifiers.new("skin", "SKIN"); sk.use_smooth_shade = True; sk.branch_smoothing = 1.0
    for k, i in idx.items():
        d = me.skin_vertices[0].data[i]; d.radius = (pts[k][1], pts[k][2]); d.use_root = (k == root)
    sub = ob.modifiers.new("sub", "SUBSURF"); sub.levels = 2; sub.render_levels = 2
    for m in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    return ob

def finish(ob, voxel, smooth_iter, fold, target_tris):
    bpy.context.view_layer.objects.active = ob
    bm = bmesh.new(); bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free()
    print("pre-remesh", ob.name, len(ob.data.polygons))
    rm = ob.modifiers.new("remesh", "REMESH"); rm.mode = "VOXEL"; rm.voxel_size = voxel; rm.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier=rm.name)
    print("post-remesh", ob.name, len(ob.data.polygons))
    sm = ob.modifiers.new("smooth", "CORRECTIVE_SMOOTH"); sm.iterations = smooth_iter; sm.smooth_type = "LENGTH_WEIGHTED"; sm.use_only_smooth = True
    bpy.ops.object.modifier_apply(modifier=sm.name)
    if fold > 0:  # big skin folds / muscle lumps
        tex = bpy.data.textures.new("folds", "CLOUDS"); tex.noise_scale = 0.06; tex.noise_depth = 3; tex.noise_basis = "VORONOI_F2_F1"
        dp = ob.modifiers.new("fold", "DISPLACE"); dp.texture = tex; dp.strength = fold; dp.mid_level = 0.5; dp.texture_coords = "OBJECT"
        bpy.ops.object.modifier_apply(modifier=dp.name)
    tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    if tris > target_tris:
        dm = ob.modifiers.new("dec", "DECIMATE"); dm.ratio = target_tris / tris
        bpy.ops.object.modifier_apply(modifier=dm.name)
    for p in ob.data.polygons: p.use_smooth = True
    return ob

# ------------------------------------------------------------------ blockout: hand-placed shapes, fused by a voxel remesh
from mathutils import Matrix, Euler
BM = bmesh.new()
def ell(c, r, rot=(0, 0, 0), seg=(28, 18)):
    """ellipsoid in three.js coords: centre c, radii r=(x,y,z), euler rot (x,y,z)"""
    tmp = bmesh.new(); bmesh.ops.create_uvsphere(tmp, u_segments=seg[0], v_segments=seg[1], radius=1.0)
    M = Euler(rot, "XYZ").to_matrix()
    for v in tmp.verts:
        q = M @ Vector((v.co.x * r[0], v.co.y * r[1], v.co.z * r[2])); v.co = B((q.x + c[0], q.y + c[1], q.z + c[2]))
    tmp.to_mesh(_m := bpy.data.meshes.new("t")); BM.from_mesh(_m); tmp.free(); bpy.data.meshes.remove(_m)
def tube(a, b, ra, rb, n=None, wa=None, wb=None):
    """tapered tube a->b as overlapping ellipsoids (width w optional)"""
    L = math.dist(a, b); n = n or max(3, int(L / (0.45 * min(ra, rb))) + 1)
    for i in range(n):
        t = i / (n - 1); c = [a[k] + (b[k] - a[k]) * t for k in range(3)]; r = ra + (rb - ra) * t
        w = (wa if wa else ra) + ((wb if wb else rb) - (wa if wa else ra)) * t
        ell(c, (w, r, r))
mirror = lambda f: [f(s) for s in (-1, 1)]
# trunk
ell((0, 0.43, 0.0), (0.19, 0.15, 0.17))
ell((0, 0.54, 0.045), (0.2, 0.14, 0.185))
ell((0, 0.655, 0.03), (0.215, 0.13, 0.17))
mirror(lambda s: ell((s * 0.088, 0.665, 0.105), (0.105, 0.075, 0.07), (0.25, 0, -s * 0.15)))      # pecs
ell((0, 0.6, 0.14), (0.12, 0.13, 0.06))                                                             # belly plate
ell((0, 0.745, -0.035), (0.2, 0.095, 0.14))                                                         # trapezius hump
mirror(lambda s: ell((s * 0.195, 0.725, 0.035), (0.085, 0.08, 0.085)))                              # shoulder caps
ell((0, 0.815, 0.025), (0.135, 0.09, 0.12))                                                         # neck base
ell((0, 0.865, 0.07), (0.1, 0.07, 0.095), (0.5, 0, 0))                                              # neck
# head: small, wedge, heavy brow
ell((0, 0.918, 0.118), (0.068, 0.052, 0.072))
ell((0, 0.91, 0.178), (0.054, 0.038, 0.064))
ell((0, 0.904, 0.222), (0.042, 0.03, 0.036))
mirror(lambda s: ell((s * 0.04, 0.944, 0.138), (0.034, 0.016, 0.045), (0.25, s * 0.2, -s * 0.35)))  # brows
mirror(lambda s: ell((s * 0.05, 0.893, 0.118), (0.028, 0.034, 0.048)))                              # jowls
ell((0, 0.94, 0.09), (0.05, 0.03, 0.06))                                                            # crown
# arms
mirror(lambda s: tube((s * 0.2, 0.72, 0.05), (s * 0.252, 0.6, 0.1), 0.058, 0.05))
mirror(lambda s: ell((s * 0.232, 0.665, 0.07), (0.06, 0.075, 0.062)))                               # biceps
mirror(lambda s: tube((s * 0.252, 0.6, 0.1), (s * 0.245, 0.49, 0.155), 0.05, 0.04))
mirror(lambda s: ell((s * 0.242, 0.455, 0.18), (0.042, 0.03, 0.05), (0.6, 0, 0)))                   # hands
# legs
mirror(lambda s: ell((s * 0.13, 0.33, 0.03), (0.13, 0.155, 0.14)))                                  # thighs
mirror(lambda s: ell((s * 0.14, 0.205, 0.055), (0.095, 0.085, 0.09)))                               # knees
mirror(lambda s: tube((s * 0.14, 0.2, 0.04), (s * 0.14, 0.06, 0.0), 0.088, 0.085))
mirror(lambda s: ell((s * 0.14, 0.15, -0.025), (0.088, 0.075, 0.08)))                               # calves
mirror(lambda s: ell((s * 0.14, 0.04, 0.055), (0.1, 0.045, 0.13)))                                  # feet
# tail
tail = [((0, 0.4, -0.1), 0.16), ((0, 0.34, -0.25), 0.145), ((0, 0.27, -0.4), 0.12), ((0.03, 0.15, -0.67), 0.09),
        ((0.1, 0.07, -0.95), 0.064), ((0.24, 0.035, -1.22), 0.04), ((0.42, 0.025, -1.45), 0.012)]
for (a, ra), (b, rb) in zip(tail, tail[1:]): tube(a, b, ra, rb, wa=ra * 1.05, wb=rb * 1.05)
me = bpy.data.meshes.new("body"); BM.to_mesh(me); BM.free()
body = bpy.data.objects.new("body", me); bpy.context.collection.objects.link(body)
body = finish(body, 0.0045, 3, 0.004, 150000)

# ------------------------------------------------------------------ jaw: own mesh, origin on the hinge
J = {}
J["hinge"] = ((0, 0.902, 0.1), 0.046, 0.046); J["mid"] = ((0, 0.893, 0.165), 0.04, 0.04); J["tip"] = ((0, 0.893, 0.222), 0.029, 0.029)
jaw = finish(skin_mesh("jaw", J, [("hinge", "mid", None), ("mid", "tip", None)], "hinge"), 0.004, 4, 0.002, 12000)
bpy.context.scene.cursor.location = B((0, 0.912, 0.1))
bpy.ops.object.select_all(action="DESELECT"); jaw.select_set(True); bpy.context.view_layer.objects.active = jaw
bpy.ops.object.origin_set(type="ORIGIN_CURSOR")

# ------------------------------------------------------------------ armature from the same skeleton
arm_data = bpy.data.armatures.new("rig"); arm = bpy.data.objects.new("rig", arm_data); bpy.context.collection.objects.link(arm)
bpy.ops.object.select_all(action="DESELECT"); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode="EDIT")
parent_of = {}
bones = {}
# pelvis root bone
rb = arm_data.edit_bones.new("root"); rb.head = B((0, 0.36, 0.0)); rb.tail = B(P["pelvis"][0]); bones["pelvis"] = rb
for a, b, nm in E_:
    if not nm: continue
    eb = arm_data.edit_bones.new(nm); eb.head = B(P[a][0]); eb.tail = B(P[b][0])
    par = bones.get(a)
    if par is not None: eb.parent = par; eb.use_connect = False
    bones[b] = eb
# legs/arms whose first edge has no bone: hang them on the nearest parent
for n in ("R", "L"):
    arm_data.edit_bones["thigh" + n].parent = rb
    arm_data.edit_bones["clav" + n].parent = arm_data.edit_bones["chest"]
    arm_data.edit_bones["shin" + n].parent = arm_data.edit_bones["thigh" + n]
bpy.ops.object.mode_set(mode="OBJECT")

bpy.ops.object.select_all(action="DESELECT"); body.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type="ARMATURE_AUTO")
print("weights:", len(body.vertex_groups), "groups; tris", sum(len(p.vertices) - 2 for p in body.data.polygons))

mat = bpy.data.materials.new("hide"); mat.diffuse_color = (0.09, 0.095, 0.105, 1); body.data.materials.append(mat); jaw.data.materials.append(mat)

if PREVIEW:
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.samples = 24; sc.cycles.device = "CPU"
    sc.render.resolution_x, sc.render.resolution_y = 900, 900
    mat.use_nodes = True; mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.25, 0.26, 0.28, 1)
    w = bpy.data.worlds.new("w"); w.color = (0.35, 0.37, 0.42); sc.world = w
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
    cam.location = B((1.9, 0.75, 2.2)); cam.data.lens = 50
    d = Vector((0, 0, 0.55)) - cam.location; cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); sun.data.energy = 3.5; sc.collection.objects.link(sun); sun.rotation_euler = (0.9, 0.3, 0.8)
    sc.render.filepath = PREVIEW; bpy.ops.render.render(write_still=True)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_skins=True, export_animations=False, export_materials="EXPORT", export_apply=False)
print("wrote", OUT)
