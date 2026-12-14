"""Godzilla teaser (5 s) — Blender version of the three-shot look test.
Render (from the repo folder):  blender -b -P blender/episodes/godzilla_teaser.py
Options after "--":  --preview (quarter size, fast)   --still N (one frame of the edit as PNG)   --save (also writes a .blend)
Output: blender/out/godzilla_teaser.mp4"""
import os, sys, math, random
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "lib"))
import bpy
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
import kit, monster as M
from kit import FPS

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
PREVIEW = 0.25 if "--preview" in ARGS else 1.0
STILL = int(ARGS[ARGS.index("--still") + 1]) if "--still" in ARGS else None
OUT = os.path.join(ROOT, "out"); os.makedirs(OUT, exist_ok=True)

HEIGHT = 110.0
# edit timing (seconds) -> each shot gets its own frame range inside the shared world (1001.., 2001.., 3001..)
SHOTS = [("window", 0.0, 1.6), ("street", 1.6, 3.1), ("charge", 3.1, 5.0)]
def rng(i):
    a, b = SHOTS[i][1:]; f0 = (i + 1) * 1000 + 1; return f0, f0 + round((b - a) * FPS) - 1

# ------------------------------------------------------------------ shared world: monster + city + ground
K = M.build_monster("kaiju", HEIGHT)
world = bpy.data.collections.new("world"); bpy.context.scene.collection.children.link(world)
kit.ground(world)
kit.fog_box(world, (0, 200, 120), (500, 700, 240), 0.0012)   # rain haze over the district: searchlight beams
CAM1 = Vector((40, 12, 95))
kit.city(world, 34, -160, 520, 30, 95, seed=2, clear=[(CAM1.x, CAM1.y, 30), (-40, 95, 34)])   # gap = the charge shot's side view
kit.city(world, 110, -160, 700, 60, 160, seed=9, step=22, clear=[(-120, 95, 40)])   # second, taller ring of towers behind
# the tower the window shot is filmed from (the camera sits inside it, 40th floor)
kit.box(world, "home_tower", (CAM1.x + 9, CAM1.y, 70), (16, 22, 140), kit.window_mat("home"))
fire_glow = kit.glow_card(world, "fire_haze", (20, 560, 40), 700, (1.0, 0.35, 0.1), 5.0)     # burning city on the horizon
kit.point(world, "fire_light", (0, 520, 20), 1.5e6, (1.0, 0.45, 0.15), 40)
moon = kit.sun_dir(world, "moon_rim", (0.3, -1, -0.3), 5.0, (0.6, 0.75, 1.0))   # cold rim light from behind him
fill = kit.sun_dir(world, "fill", (-0.4, 1, -0.6), 0.7, (0.45, 0.55, 0.8))

# ------------------------------------------------------------------ shot scenes
def shot_scene(i):
    name = SHOTS[i][0]; f0, f1 = rng(i)
    sc = kit.new_scene(name, f0, f1, preview=PREVIEW)
    sc.collection.children.link(K.coll); sc.collection.children.link(world)
    own = bpy.data.collections.new(name + "_own"); sc.collection.children.link(own)
    return sc, own, f0, f1

def lightning(sun_obj, frames, f0, f1, base):
    for f in range(f0, f1 + 1):
        v = base
        for lf in frames:
            if 0 <= f - lf < 5: v = base + [40, 8, 30, 6, 2][f - lf]
        sun_obj.data.energy = v; sun_obj.data.keyframe_insert("energy", frame=f)

# ---- 1) WINDOW: he's right outside your window, 40th floor. Head turns to look at you, eye lights up.
sc1, own1, a1, b1 = shot_scene(0)
cam1 = kit.camera(own1, "cam_window", 30); sc1.camera = cam1
MON1 = Vector((12, 44, 0))
head_at = MON1 + Vector((3, -0.15 * HEIGHT, 0.92 * HEIGHT))
kit.cam_keys(cam1, a1, b1, (CAM1, head_at + Vector((2, 0, -1)), 30), (CAM1 + (head_at - CAM1).normalized() * 2.0, head_at + Vector((3, 0, 0)), 34))
# window frame between camera and the head: a wall with an opening + mullions, facing the monster
dirv = (head_at - CAM1).normalized(); wc = CAM1 + dirv * 4.5
wall_m = kit.mat("wall", (0.02, 0.018, 0.016), 0.7); frame_m = kit.mat("frame", (0.05, 0.05, 0.055), 0.35, metal=0.6)
yaw = math.atan2(dirv.y, dirv.x)
holder = bpy.data.objects.new("window_rig", None); own1.objects.link(holder); holder.location = wc; holder.rotation_euler = (0, 0, yaw)
for nm, loc, size, m in [("wall_l", (0, -6.5, 0), (0.3, 6, 12), wall_m), ("wall_r", (0, 6.5, 0), (0.3, 6, 12), wall_m),
                         ("wall_t", (0, 0, 4.6), (0.3, 8, 3), wall_m), ("wall_b", (0, 0, -3.6), (0.3, 8, 3), wall_m),
                         ("mull_v", (0, 0.3, 0.5), (0.12, 0.12, 6.5), frame_m), ("mull_h", (0, 0, 0.0), (0.12, 7, 0.12), frame_m),
                         ("sill", (0.25, 0, -2.05), (0.6, 7, 0.1), frame_m)]:
    o = kit.box(own1, nm, loc, size, m); o.parent = holder
kit.point(own1, "lamp", CAM1 + Vector((1, -2, -0.5)), 1500, (1.0, 0.65, 0.35), 1)
key1 = kit.spot(own1, "head_key", CAM1 + Vector((-6, 30, 30)), 2e5, (0.6, 0.72, 1.0), 25, 0.8); kit.look_at(key1, head_at)   # helicopter light on his face
kit.rain(own1, CAM1, look=dirv, size=(30, 45, 30), count=2500, f0=a1, f1=b1, near=6)
lightning(moon, [a1 + 6, a1 + 30], a1, b1, 5.0)
M.place(K, a1, MON1, 0)
for f in range(a1, b1 + 1):
    t = (f - a1) / (b1 - a1); s = t * t * (3 - 2 * t); br = math.sin(f / FPS * 2 * math.pi * 0.7)
    M.pose(K, f, chest=(2 * br, 0, 0), neck0=(-6 - 2 * br, 0, 6 * s), neck1=(0, 0, 20 * s), head=(-6, 0, 8 * s),
           jaw=(-2 - 2 * max(0, br), 0, 0), upperR=(0, 0, 8), upperL=(0, 0, -8), foreR=(20, 0, 0), foreL=(20, 0, 0), tail2=(0, 0, 6 * br))
    M.key_value(K.eye_glow, f, 6 + 40 * s)

# ---- 2) STREET: you're on the street, he's walking right at you. Two heavy steps; the ground shakes.
sc2, own2, a2, b2 = shot_scene(1)
cam2 = kit.camera(own2, "cam_street", 24); sc2.camera = cam2
PL = [a2 + 4, a2 + 34]        # foot plants (stomp sounds at 1.733 s and 2.733 s)
shakes = [(PL[0], 0.25, 12), (PL[1], 0.45, 14)]
kit.cam_keys(cam2, a2, b2, (Vector((7, -20, 1.8)), Vector((0, 120, 58)), 24), (Vector((7.5, -22, 1.7)), Vector((0, 100, 62)), 24), shakes=shakes)
kit.rain(own2, (7, -20, 12), look=(0, 1, 0), size=(30, 60, 40), count=3000, f0=a2, f1=b2)
for i, (x, y) in enumerate([(-18, 40), (20, 160), (-10, 250)]):  # street lamps
    kit.point(own2, f"street{i}", (x, y, 8), 2e3, (1.0, 0.6, 0.3), 2)
heli = kit.spot(own2, "heli", (-40, 40, 140), 1.2e6, (0.75, 0.85, 1.0), 7, 0.6)   # helicopter light on his chest
for f in range(a2, b2 + 1, 3):
    kit.look_at(heli, (4 * math.sin(f / 7), 128 - (f - a2) * 0.5, 96 + 3 * math.cos(f / 9))); heli.keyframe_insert("rotation_euler", frame=f)
kit.searchlights(own2, [(-15, 230), (18, 330), (-8, 420)], a2, b2)   # behind him, so he stands against the beams
lightning(moon, [a2 + 20], a2, b2, 5.0)
y0, y1 = 150, 128
for f in range(a2, b2 + 1):
    t = (f - a2) / (b2 - a2); ph = 2 * math.pi * (f - PL[0]) / 60.0      # one full stride = 2 steps = 60 frames
    bob = -abs(math.cos(ph / 2 * 2)) * 0.012   # body dips at each plant
    M.place(K, f, (2 * math.sin(ph / 2), y0 + (y1 - y0) * t, HEIGHT * (0.012 + bob)), 6 * math.sin(ph / 2))
    thL = 18 * math.cos(ph); thR = -thL
    shL = 32 * max(0.0, -math.sin(ph)); shR = 32 * max(0.0, math.sin(ph))
    sway = 6 * math.sin(ph / 2 + 0.0)
    M.pose(K, f, thighL=(thL, 0, 0), shinL=(shL, 0, 0), footL=(-thL * 0.6 - shL * 0.5, 0, 0),
           thighR=(thR, 0, 0), shinR=(shR, 0, 0), footR=(-thR * 0.6 - shR * 0.5, 0, 0),
           spine1=(4, sway * 0.5, 0), spine2=(6, 0, 0), chest=(4, -sway * 0.6, 0), neck0=(-6, 0, sway * 0.4), neck1=(8, 0, 0), head=(-6, 0, 0),
           upperR=(-10 * math.cos(ph), 0, 10), upperL=(10 * math.cos(ph), 0, -10), foreR=(25, 0, 0), foreL=(25, 0, 0),
           tail1=(0, 0, -sway), tail2=(0, 0, -sway * 1.4), tail3=(0, 0, -sway * 1.8), tail4=(0, 0, -sway * 2.0), jaw=(-3, 0, 0))
    M.key_value(K.eye_glow, f, 40)

# ---- 3) CHARGE: his back plates light up blue from the tail to the head... then he roars.
sc3, own3, a3, b3 = shot_scene(2)
cam3 = kit.camera(own3, "cam_charge", 22); sc3.camera = cam3
MON3 = Vector((0, 80, 0))
ROAR = a3 + round((5.0 - 3.1) * 0.55 * FPS)
C3a, C3b = Vector((-118, 108, 6)), Vector((-104, 104, 5))
kit.cam_keys(cam3, a3, b3, (C3a, Vector((0, 92, 62)), 22), (C3b, Vector((0, 90, 70)), 22), shakes=[(ROAR, 0.5, 26)])
kit.rain(own3, C3a, look=(1, -0.1, 0), size=(30, 60, 40), count=3000, f0=a3, f1=b3)
kit.searchlights(own3, [(-15, 200), (16, 280), (22, 140), (-20, 360)], a3, b3, seed=8)
blue = kit.point(own3, "charge_light", MON3 + Vector((0, 20, 85)), 0, (0.3, 0.6, 1.0), 20)
for f in range(a3, b3 + 1):
    t = (f - a3) / (b3 - a3)
    c = min(1.0, (f - a3) / (ROAR - a3)); c2 = c * c * (3 - 2 * c)          # charge 0 -> 1 until the roar
    r = max(0.0, min(1.0, (f - ROAR + 6) / 8.0))                              # roar pose 0 -> 1 quickly
    M.place(K, f, (MON3.x, MON3.y, HEIGHT * 0.012), 0)
    br = math.sin(f / FPS * 2 * math.pi * 1.2)
    M.pose(K, f, spine1=(4 - 10 * r, 0, 0), spine2=(5 - 8 * r, 0, 0), chest=(6 * c2 - 10 * r, 0, 0),
           neck0=(10 * c2 - 34 * r, 0, 0), neck1=(10 * c2 - 20 * r, 0, 0), head=(6 * c2 - 16 * r, 0, 0),
           jaw=(-2 - 34 * r + 3 * br * r, 0, 0), upperR=(-10 - 30 * r, 0, 15 + 25 * r), upperL=(-10 - 30 * r, 0, -15 - 25 * r),
           foreR=(30 + 20 * r, 0, 0), foreL=(30 + 20 * r, 0, 0), thighL=(6, 0, 0), thighR=(-8, 0, 0), shinR=(8, 0, 0),
           tail2=(0, 0, 8 * math.sin(f / 9)), tail3=(0, 0, 10 * math.sin(f / 9 - 1)), tail4=(0, 0, 12 * math.sin(f / 9 - 2)))
    M.key_value(K.plate_front, f, 1.6 - 1.85 * c2)
    M.key_value(K.plate_glow, f, 0.5 + 3.0 * c2 + 2.5 * r + 0.8 * r * math.sin(f * 1.7))
    M.key_value(K.eye_glow, f, 40 + 60 * r)
    blue.data.energy = 2e6 * c2 + 4e6 * r; blue.data.keyframe_insert("energy", frame=f)
# plates are dark before the charge shot
for f in (a1, b2): M.key_value(K.plate_glow, f, 0.0); M.key_value(K.plate_front, f, -1.0)

# ------------------------------------------------------------------ the edit
shots = [(sc, int(SHOTS[i][1] * FPS) + 1) for i, sc in enumerate((sc1, sc2, sc3))]
ed = kit.edit("edit", shots, sounds=[(os.path.join(ROOT, "assets", "godzilla_teaser.wav"), 1)],
              out_path=os.path.join(OUT, "godzilla_teaser" + ("_preview" if PREVIEW < 1 else "") + ".mp4"), preview=PREVIEW)
if "--save" in ARGS: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "godzilla_teaser.blend"))
if STILL is not None:
    # one frame of the edit: render the shot scene directly
    for i, (sc, at) in enumerate(shots):
        if at <= STILL < at + (sc.frame_end - sc.frame_start + 1):
            with bpy.context.temp_override(scene=sc):   # make it the active scene so its animation is evaluated
                sc.frame_set(sc.frame_start + STILL - at); sc.render.image_settings.file_format = "PNG"
                sc.render.filepath = os.path.join(OUT, f"still_{STILL:04d}.png"); bpy.ops.render.render(write_still=True)
            print("[teaser] still ->", sc.render.filepath)
else:
    import time; t = time.time()
    bpy.ops.render.render(animation=True, scene=ed.name)
    print(f"[teaser] done in {(time.time() - t) / 60:.1f} min ->", ed.render.filepath)
