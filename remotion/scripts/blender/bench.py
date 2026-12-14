# GPU benchmark for the Blender pipeline. Run on your PC (from the repo folder):
#   blender -b -P remotion/scripts/blender/bench.py
# Builds the monster + a small night city, renders 3 frames at 1080x1920 with EEVEE, prints seconds per frame,
# and saves the frames next to this script as bench_*.png.
import os, sys, time, runpy, tempfile, math, bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
# 1) the monster (monster.py builds it into the current scene and exports a throwaway GLB)
sys.argv = [sys.argv[0], os.path.join(tempfile.gettempdir(), "bench_monster.glb")]
runpy.run_path(os.path.join(HERE, "monster.py"), run_name="__main__")
sc = bpy.context.scene
body = bpy.data.objects["body"]; rig = bpy.data.objects["rig"]
rig.scale = (100, 100, 100); rig.location = (0, 120, 0)
# hide: dark rough skin
m = bpy.data.materials["hide"]; m.use_nodes = True
bsdf = m.node_tree.nodes["Principled BSDF"]; bsdf.inputs["Base Color"].default_value = (0.05, 0.055, 0.065, 1); bsdf.inputs["Roughness"].default_value = 0.7
# 2) a night street of towers with lit windows
win = bpy.data.materials.new("tower"); win.use_nodes = True
nt = win.node_tree; b2 = nt.nodes["Principled BSDF"]; b2.inputs["Base Color"].default_value = (0.02, 0.025, 0.04, 1)
b2.inputs["Emission Color"].default_value = (1.0, 0.75, 0.35, 1); b2.inputs["Emission Strength"].default_value = 0.6
for i in range(24):
    side = -1 if i % 2 else 1; h = 20 + (i * 37 % 50)
    bpy.ops.mesh.primitive_cube_add(location=(side * (22 + (i * 13 % 6)), 20 + (i // 2) * 14, h / 2), scale=(5, 6, h / 2))
    bpy.context.object.data.materials.append(win)
bpy.ops.mesh.primitive_plane_add(size=600, location=(0, 100, 0))
# 3) lights, rain-dark sky, camera low in the street looking up
w = bpy.data.worlds.new("night"); w.color = (0.01, 0.012, 0.025); sc.world = w
rim = bpy.data.objects.new("rim", bpy.data.lights.new("rim", "SUN")); rim.data.energy = 3; rim.data.color = (0.6, 0.8, 1.0); rim.rotation_euler = (math.radians(-60), 0, 0); sc.collection.objects.link(rim)
fire = bpy.data.objects.new("fire", bpy.data.lights.new("fire", "POINT")); fire.data.energy = 4e6; fire.data.color = (1, 0.4, 0.15); fire.location = (0, 200, 30); sc.collection.objects.link(fire)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 22; cam.location = (2, -10, 2)
cam.rotation_euler = (Vector((0, 120, 60)) - cam.location).to_track_quat("-Z", "Y").to_euler()
# 4) render settings: EEVEE on the GPU, vertical 1080x1920
engines = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
sc.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"   # 4.x vs 5.x name
sc.eevee.taa_render_samples = 32
print("Blender", bpy.app.version_string, "engine", sc.render.engine)
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, 100
times = []
for f in range(3):
    sc.frame_set(f + 1); rig.location.y = 120 - f * 3
    sc.render.filepath = os.path.join(HERE, f"bench_{f}.png")
    t = time.time(); bpy.ops.render.render(write_still=True); times.append(time.time() - t)
print("\n==== BENCHMARK ====")
print("Blender", bpy.app.version_string, "| GPU:", getattr(bpy.context.preferences.system, "gpu_backend", "?"))
print("seconds per frame:", [round(x, 1) for x in times])
print("estimated full 75 s video (2250 frames):", round(min(times[1:]) * 2250 / 60), "minutes")
