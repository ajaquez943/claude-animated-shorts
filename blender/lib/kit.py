"""Shared Blender helpers for Crazy Theory episodes (works in Blender 4.2 and 5.x).
Coordinates: Blender is Z-up; a monster/person faces -Y. Units: meters-ish (the monster is ~100 tall)."""
import math, random, bpy
from mathutils import Vector, Euler, Matrix

FPS = 30
W, H = 1080, 1920

def engines():
    return [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]

def eevee_id():
    return "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines() else "BLENDER_EEVEE"

def new_scene(name, f0, f1, world_color=(0.018, 0.026, 0.06), fog=0.0, preview=1.0):
    """fog: world volume density. Keep 0: a world volume also dims the sun/moon on everything; use fog_box() instead."""
    """A shot scene with its own frame range (shots use distinct ranges so shared animated objects can differ per shot)."""
    sc = bpy.data.scenes.new(name)
    sc.frame_start, sc.frame_end = f0, f1
    r = sc.render; r.engine = eevee_id(); r.fps = FPS
    r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, int(100 * preview)
    r.use_motion_blur = False  # rain streaks are modelled; blur would smear the rain wrap
    ee = sc.eevee
    ee.taa_render_samples = 24 if preview >= 1 else 8
    for k, v in (("use_volumetric_shadows", True), ("volumetric_end", 900.0), ("volumetric_tile_size", "8"), ("use_shadows", True), ("use_raytracing", False)):
        if hasattr(ee, k):
            try: setattr(ee, k, v)
            except Exception: pass
    vs = sc.view_settings
    vs.exposure = 1.3   # night scenes: lift everything so silhouettes read against the sky
    try: vs.view_transform = "AgX"; vs.look = "AgX - Punchy"
    except Exception:
        try: vs.view_transform = "Filmic"; vs.look = "High Contrast"
        except Exception: pass
    # world: dark sky + a thin volumetric haze so lights make beams
    w = bpy.data.worlds.new(name + "_world"); sc.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes["Background"]; bg.inputs["Color"].default_value = (*world_color, 1); bg.inputs["Strength"].default_value = 1.0
    if fog > 0:
        vol = nt.nodes.new("ShaderNodeVolumePrincipled"); vol.inputs["Density"].default_value = fog
        vol.inputs["Color"].default_value = (0.55, 0.65, 0.9, 1)
        nt.links.new(vol.outputs[0], nt.nodes["World Output"].inputs["Volume"])
    return sc

def link(sc, obj):
    sc.collection.objects.link(obj); return obj

def coll(name, *scenes):
    c = bpy.data.collections.new(name)
    for sc in scenes: sc.collection.children.link(c)
    return c

def put(c, obj):
    c.objects.link(obj); return obj

# ---------------------------------------------------------------- materials
def mat(name, color, rough=0.6, metal=0.0, emit=None, emit_strength=0.0, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit is not None:
        b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = emit_strength
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
        if hasattr(m, "surface_render_method"): m.surface_render_method = "BLENDED"
        elif hasattr(m, "blend_method"): m.blend_method = "BLEND"
    return m

def emissive(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != "OUTPUT_MATERIAL": nt.nodes.remove(n)
    e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = (*color, 1); e.inputs["Strength"].default_value = strength
    nt.links.new(e.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
    return m

def window_mat(name="towers", seed=0):
    """Night towers: dark facade + a grid of windows, some lit warm, some cool, the rest dark (world-space Brick texture)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N["Principled BSDF"]; b.inputs["Base Color"].default_value = (0.015, 0.018, 0.03, 1); b.inputs["Roughness"].default_value = 0.4
    geo = N.new("ShaderNodeNewGeometry"); sx = N.new("ShaderNodeSeparateXYZ"); L.new(geo.outputs["Position"], sx.inputs[0])
    uu = N.new("ShaderNodeMath"); uu.operation = "ADD"; L.new(sx.outputs[0], uu.inputs[0]); L.new(sx.outputs[1], uu.inputs[1])
    cx = N.new("ShaderNodeCombineXYZ"); L.new(uu.outputs[0], cx.inputs[0]); L.new(sx.outputs[2], cx.inputs[1])  # walls: (x+y, z)
    brick = N.new("ShaderNodeTexBrick"); brick.offset = 0.0; brick.squash = 1.0
    brick.inputs["Scale"].default_value = 0.3; brick.inputs["Mortar Size"].default_value = 0.35
    brick.inputs["Brick Width"].default_value = 1.0; brick.inputs["Row Height"].default_value = 1.2
    brick.inputs["Color1"].default_value = (0, 0, 0, 1); brick.inputs["Color2"].default_value = (1, 1, 1, 1)
    L.new(cx.outputs[0], brick.inputs["Vector"])
    sep = N.new("ShaderNodeSeparateColor"); L.new(brick.outputs["Color"], sep.inputs[0])
    lit = N.new("ShaderNodeMath"); lit.operation = "GREATER_THAN"; lit.inputs[1].default_value = 0.72; L.new(sep.outputs[0], lit.inputs[0])
    win = N.new("ShaderNodeMath"); win.operation = "SUBTRACT"; win.inputs[0].default_value = 1.0; L.new(brick.outputs["Fac"], win.inputs[1])
    mask = N.new("ShaderNodeMath"); mask.operation = "MULTIPLY"; L.new(lit.outputs[0], mask.inputs[0]); L.new(win.outputs[0], mask.inputs[1])
    cool = N.new("ShaderNodeMath"); cool.operation = "GREATER_THAN"; cool.inputs[1].default_value = 0.93; L.new(sep.outputs[0], cool.inputs[0])
    mix = N.new("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs[6].default_value = (1.0, 0.72, 0.35, 1); mix.inputs[7].default_value = (0.55, 0.8, 1.0, 1)
    L.new(cool.outputs[0], mix.inputs[0])
    L.new(mix.outputs[2], b.inputs["Emission Color"])
    st = N.new("ShaderNodeMath"); st.operation = "MULTIPLY"; st.inputs[1].default_value = 6.0; L.new(mask.outputs[0], st.inputs[0])
    L.new(st.outputs[0], b.inputs["Emission Strength"])
    return m

# ---------------------------------------------------------------- objects
def box(c, name, loc, size, m):
    me = bpy.data.meshes.new(name); import bmesh; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new(name, me); o.location = loc; c.objects.link(o); return o

def city(c, x_street, y0, y1, hmin=20, hmax=80, seed=1, step=14, clear=()):
    """Two rows of towers along Y either side of a street; `clear` = [(x, y, r)] spots to leave empty."""
    rnd = random.Random(seed); m = window_mat(f"towers{seed}"); out = []
    y = y0
    while y < y1:
        for side in (-1, 1):
            w = rnd.uniform(9, 15); h = rnd.uniform(hmin, hmax); d = rnd.uniform(10, 13)
            x = side * (x_street + w / 2 + rnd.uniform(0, 2))
            if any(math.hypot(x - cx, y - cy) < r for cx, cy, r in clear): continue
            out.append(box(c, "tower", (x, y, h / 2), (w, d, h), m))
            if rnd.random() < 0.4:  # red aircraft light on top
                bpy.ops.mesh.primitive_uv_sphere_add(radius=0.5, location=(x, y, h + 0.6)); s = bpy.context.object
                for cc in s.users_collection: cc.objects.unlink(s)
                c.objects.link(s); s.data.materials.append(emissive("redlight", (1, 0.05, 0.05), 40))
        y += step
    return out

def ground(c, size=1200, color=(0.012, 0.013, 0.017), rough=0.25):
    """Wet asphalt: dark and fairly glossy so lights streak in it."""
    me = bpy.data.meshes.new("ground"); me.from_pydata([(-size, -size, 0), (size, -size, 0), (size, size, 0), (-size, size, 0)], [], [(0, 1, 2, 3)])
    me.materials.append(mat("asphalt", color, rough)); o = bpy.data.objects.new("ground", me); c.objects.link(o); return o

def look_at(obj, target):
    d = Vector(target) - obj.location; obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

def camera(c, name, lens=24):
    cam = bpy.data.objects.new(name, bpy.data.cameras.new(name)); c.objects.link(cam); cam.data.lens = lens
    cam.data.clip_start = 0.1; cam.data.clip_end = 3000; cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 36  # lens -> vertical FOV
    return cam

def cam_keys(cam, f0, f1, a, b, shakes=(), ease=True):
    """Keyframe a camera move from a=(pos, target, lens) to b over frames f0..f1, plus shakes [(frame, amp, dur_frames)]."""
    for f in range(f0, f1 + 1):
        t = (f - f0) / max(1, f1 - f0); t = t * t * (3 - 2 * t) if ease else t
        pos = Vector(a[0]).lerp(Vector(b[0]), t); tgt = Vector(a[1]).lerp(Vector(b[1]), t)
        for (sf, amp, dur) in shakes:
            if sf <= f < sf + dur:
                k = 1 - (f - sf) / dur; pos += Vector((math.sin(f * 3.1) * amp * k, 0, math.cos(f * 2.3) * amp * k))
        cam.location = pos; look_at(cam, tgt); cam.data.lens = a[2] + (b[2] - a[2]) * t
        cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f); cam.data.keyframe_insert("lens", frame=f)

def sun(c, name, rot_deg, energy, color):
    l = bpy.data.objects.new(name, bpy.data.lights.new(name, "SUN")); l.data.energy = energy; l.data.color = color
    l.rotation_euler = Euler([math.radians(a) for a in rot_deg]); c.objects.link(l); return l

def fog_box(c, center, size, density=0.0015, color=(0.6, 0.7, 0.95)):
    """Local haze (a box with a volume material): makes light beams visible without dimming the moon."""
    o = box(c, "fog", center, size, bpy.data.materials.new("fogmat")); m = o.data.materials[0]; m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != "OUTPUT_MATERIAL": nt.nodes.remove(n)
    v = nt.nodes.new("ShaderNodeVolumePrincipled"); v.inputs["Density"].default_value = density; v.inputs["Color"].default_value = (*color, 1)
    nt.links.new(v.outputs[0], nt.nodes["Material Output"].inputs["Volume"]); return o

def sun_dir(c, name, travel, energy, color, angle_deg=2.0):
    """Sun light travelling along `travel` (e.g. (0, -1, -0.5) = coming from behind +Y and above, toward -Y)."""
    l = bpy.data.objects.new(name, bpy.data.lights.new(name, "SUN")); l.data.energy = energy; l.data.color = color
    l.data.angle = math.radians(angle_deg); l.rotation_euler = Vector(travel).to_track_quat("-Z", "Y").to_euler(); c.objects.link(l); return l

def point(c, name, loc, energy, color, radius=5):
    l = bpy.data.objects.new(name, bpy.data.lights.new(name, "POINT")); l.data.energy = energy; l.data.color = color
    l.data.shadow_soft_size = radius; l.location = loc; c.objects.link(l); return l

def spot(c, name, loc, energy, color, angle_deg=6, blend=0.3):
    l = bpy.data.objects.new(name, bpy.data.lights.new(name, "SPOT")); l.data.energy = energy; l.data.color = color
    l.data.spot_size = math.radians(angle_deg); l.data.spot_blend = blend; l.location = loc; c.objects.link(l); return l

def searchlights(c, spots, f0, f1, seed=3):
    """Spotlights from the ground sweeping the sky; with world fog they draw beams."""
    rnd = random.Random(seed); out = []
    for i, (x, y) in enumerate(spots):
        s = spot(c, f"search{i}", (x, y, 1), 8e6, (0.8, 0.88, 1.0), 4, 0.2); ph = rnd.uniform(0, 6)
        for f in range(f0, f1 + 1, 3):
            t = f / FPS; s.rotation_euler = (math.radians(180 - 22 - 12 * math.sin(t * 0.5 + ph)), math.radians(20 * math.sin(t * 0.35 + ph * 2)), 0)  # up into the sky
            s.keyframe_insert("rotation_euler", frame=f)
        out.append(s)
    return out

def rain(c, center, look=(0, 1, 0), size=(50, 60, 40), count=2500, f0=1, f1=200, speed=28.0, seed=5, length=1.1, width=0.012, near=5.0):
    """Rain in front of a camera at `center` looking along `look`: thin vertical streaks (from `near` m out to size[1]),
    tiled twice vertically and scrolled down so it wraps seamlessly."""
    rnd = random.Random(seed); sx, sy, sz = size; verts, faces = [], []
    d = Vector((look[0], look[1], 0)).normalized(); side = Vector((d.y, -d.x, 0))
    for k in range(count):
        depth = near + sy * rnd.random() ** 1.5; u = rnd.uniform(-0.5, 0.5) * sx * (0.3 + depth / sy)
        base = Vector(center) + side * u + d * depth; z0 = rnd.uniform(0, sz)
        for rep in (0, sz):
            z = center[2] - sz / 2 + z0 + rep; n = len(verts); a = base - side * width; b = base + side * width
            verts += [(a.x, a.y, z), (b.x, b.y, z), (base.x + side.x * width * 0.3, base.y + side.y * width * 0.3, z + length), (base.x - side.x * width * 0.3, base.y - side.y * width * 0.3, z + length)]
            faces.append((n, n + 1, n + 2, n + 3))
    me = bpy.data.meshes.new("rain"); me.from_pydata(verts, [], faces)
    me.materials.append(mat("rainmat", (0.7, 0.8, 0.95), 0.1, emit=(0.6, 0.72, 0.95), emit_strength=0.35, alpha=0.2))
    o = bpy.data.objects.new("rain", me); c.objects.link(o)
    for f in range(f0, f1 + 1):
        o.location.z = -((f - f0) * speed / FPS % sz); o.keyframe_insert("location", index=2, frame=f)
    return o

def glow_card(c, name, loc, size, color, strength, facing=(0, -1, 0)):
    """A soft additive glow (fire on the horizon, city haze) as an emissive plane with a radial falloff."""
    me = bpy.data.meshes.new(name); h = size / 2
    me.from_pydata([(-h, 0, -h), (h, 0, -h), (h, 0, h), (-h, 0, h)], [], [(0, 1, 2, 3)])
    me.uv_layers.new(); 
    for i, uv in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): me.uv_layers[0].data[i].uv = uv
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes
    for n in list(N):
        if n.type != "OUTPUT_MATERIAL": N.remove(n)
    tc = N.new("ShaderNodeTexCoord"); gr = N.new("ShaderNodeTexGradient"); gr.gradient_type = "SPHERICAL"
    mp = N.new("ShaderNodeMapping"); mp.inputs["Location"].default_value = (-0.5, -0.5, 0); mp.inputs["Scale"].default_value = (2, 2, 2)
    nt.links.new(tc.outputs["UV"], mp.inputs[0]); nt.links.new(mp.outputs[0], gr.inputs[0])
    pw = N.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 2.0; nt.links.new(gr.outputs["Fac"], pw.inputs[0])
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*color, 1)
    st = N.new("ShaderNodeMath"); st.operation = "MULTIPLY"; st.inputs[1].default_value = strength; nt.links.new(pw.outputs[0], st.inputs[0]); nt.links.new(st.outputs[0], em.inputs["Strength"])
    tr = N.new("ShaderNodeBsdfTransparent"); ad = N.new("ShaderNodeAddShader")
    nt.links.new(em.outputs[0], ad.inputs[0]); nt.links.new(tr.outputs[0], ad.inputs[1]); nt.links.new(ad.outputs[0], N["Material Output"].inputs["Surface"])
    if hasattr(m, "surface_render_method"): m.surface_render_method = "BLENDED"
    elif hasattr(m, "blend_method"): m.blend_method = "BLEND"
    me.materials.append(m); o = bpy.data.objects.new(name, me); o.location = loc; c.objects.link(o)
    o.rotation_euler = Vector(facing).to_track_quat("-Y", "Z").to_euler()
    return o

# ---------------------------------------------------------------- the edit: shots, sound, captions -> MP4
def strips(se):
    return se.strips if hasattr(se, "strips") else se.sequences

def edit(name, shots, sounds=(), captions=(), out_path="//out.mp4", preview=1.0):
    """shots: [(scene, start_frame_in_edit)]; sounds: [(path, start_frame)]; captions: [(text, f0, f1)] -> master scene"""
    m = bpy.data.scenes.new(name); se = m.sequence_editor_create(); S = strips(se)
    end = 1
    for i, (sc, at) in enumerate(shots):
        st = S.new_scene(name=sc.name, scene=sc, channel=1 + (i % 2), frame_start=at)
        end = max(end, at + (sc.frame_end - sc.frame_start + 1))
    for p, at in sounds:
        try: S.new_sound(name="snd", filepath=p, channel=5, frame_start=at)
        except RuntimeError as e: print("[kit] WARNING: no sound in this Blender build:", e)
    for j, (txt, f0, f1) in enumerate(captions):
        try: t = S.new_effect(name=f"cap{j}", type="TEXT", channel=7, frame_start=f0, frame_end=f1)
        except TypeError: t = S.new_effect(name=f"cap{j}", type="TEXT", channel=7, frame_start=f0, length=f1 - f0)
        t.text = txt; t.font_size = 92; t.use_shadow = True; t.location = (0.5, 0.28); t.align_x = "CENTER"; t.wrap_width = 0.85
        if hasattr(t, "use_outline"): t.use_outline = True; t.outline_width = 0.12
    m.frame_start, m.frame_end = 1, end - 1
    r = m.render; r.fps = FPS; r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, int(100 * preview)
    if hasattr(r.image_settings, "media_type"): r.image_settings.media_type = "VIDEO"   # 5.x
    r.image_settings.file_format = "FFMPEG"; r.ffmpeg.format = "MPEG4"; r.ffmpeg.codec = "H264"
    for k, v in (("constant_rate_factor", "HIGH"), ("ffmpeg_preset", "GOOD"), ("audio_codec", "AAC"), ("audio_bitrate", 192), ("audio_channels", "STEREO"), ("audio_mixrate", 48000)):
        try: setattr(r.ffmpeg, k, v)
        except Exception as e: print("[kit] ffmpeg", k, e)
    r.filepath = out_path
    try: m.view_settings.view_transform = "Standard"
    except Exception: pass
    return m
