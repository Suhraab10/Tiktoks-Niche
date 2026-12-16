# Gemeinsame Bausteine für die Blender-Shots (alle 3D-Stories): Render-Setup, MPFB-Figuren, PBR-Materialien, Greifen.
# Aufruf aus einem Shot-Skript: /root/blender-venv/bin/python shot_xx.py
import bpy, addon_utils, math, os, json
from mathutils import Vector, Euler

D = os.path.dirname(os.path.abspath(__file__))
U = os.path.expanduser("~/.config/blender/5.3/extensions/.user/user_default/mpfb/data")


def setup(w=1080, h=1920, samples=64):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    addon_utils.enable("bl_ext.user_default.mpfb", default_set=True)
    s = bpy.context.scene
    s.render.engine = "BLENDER_EEVEE"
    s.render.resolution_x, s.render.resolution_y = w, h
    e = s.eevee
    e.taa_render_samples = samples
    for k, v in (("use_raytracing", True), ("use_shadows", True), ("shadow_ray_count", 2), ("shadow_step_count", 8),
                 ("use_volumetric_shadows", True), ("fast_gi_method", "GLOBAL_ILLUMINATION"), ("use_fast_gi", True)):
        if hasattr(e, k): setattr(e, k, v)
    if hasattr(e, "ray_tracing_options"): e.ray_tracing_options.resolution_scale = "1"
    s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Medium High Contrast"
    s.render.film_transparent = False
    return s


def world(color=(0.05, 0.07, 0.1), strength=1.0, sky=None):
    w = bpy.data.worlds.new("W"); bpy.context.scene.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes["Background"]
    if sky:  # Physikalischer Himmel (Sonnenstand)
        sk = nt.nodes.new("ShaderNodeTexSky"); sk.sky_type = "NISHITA" if "NISHITA" in [i.identifier for i in sk.bl_rna.properties["sky_type"].enum_items] else sk.sky_type
        for k, v in sky.items():
            if hasattr(sk, k): setattr(sk, k, v)
        nt.links.new(sk.outputs[0], bg.inputs[0])
    else:
        bg.inputs[0].default_value = (*color, 1)
    bg.inputs[1].default_value = strength
    return w


def mat(name, base, rough=0.5, metal=0.0, bump=0.0, scale=40.0, sss=0.0, trans=0.0, ior=1.45, emit=None, alpha=1.0):
    """PBR-Material (Principled BSDF) mit optionaler Rauschstruktur als Bump – nie graues Standardmaterial."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*base, 1)
    p.inputs["Roughness"].default_value = rough; p.inputs["Metallic"].default_value = metal
    p.inputs["IOR"].default_value = ior
    if sss: p.inputs["Subsurface Weight"].default_value = sss
    if trans: p.inputs["Transmission Weight"].default_value = trans
    if emit: p.inputs["Emission Color"].default_value = (*emit[0], 1); p.inputs["Emission Strength"].default_value = emit[1]
    if alpha < 1: p.inputs["Alpha"].default_value = alpha
    if bump:
        tc = nt.nodes.new("ShaderNodeTexCoord"); n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale
        n.inputs["Detail"].default_value = 8; b = nt.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = bump
        nt.links.new(tc.outputs["Object"], n.inputs["Vector"]); nt.links.new(n.outputs["Fac"], b.inputs["Height"]); nt.links.new(b.outputs["Normal"], p.inputs["Normal"])
        r = nt.nodes.new("ShaderNodeMapRange"); r.inputs[3].default_value = max(0, rough - .12); r.inputs[4].default_value = min(1, rough + .12)
        nt.links.new(n.outputs["Fac"], r.inputs[0]); nt.links.new(r.outputs[0], p.inputs["Roughness"])
    return m


def put(obj, m):
    obj.data.materials.clear(); obj.data.materials.append(m); return obj


def cam(loc, look, lens=50, fstop=2.8, focus=None):
    c = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam")); bpy.context.scene.collection.objects.link(c)
    c.location = loc; d = Vector(look) - Vector(loc); c.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    c.data.lens = lens; c.data.dof.use_dof = True; c.data.dof.aperture_fstop = fstop
    c.data.dof.focus_distance = focus or d.length; bpy.context.scene.camera = c
    return c


def light(kind, loc, energy, color=(1, 1, 1), size=1.0, look=None, spot=None):
    l = bpy.data.lights.new(kind, kind); l.energy = energy; l.color = color
    if hasattr(l, "shadow_soft_size"): l.shadow_soft_size = size
    if kind == "AREA": l.size = size
    if spot: l.spot_size = spot
    o = bpy.data.objects.new(kind, l); bpy.context.scene.collection.objects.link(o); o.location = loc
    if look: o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


def human(gender=0.0, age=0.5, muscle=0.5, weight=0.5, skin="young_caucasian_female", hair="ponytail01", eyes="brown",
          brow="eyebrow010", lashes="eyelashes02", clothes=(), rig="default", hair_color=None):
    """MPFB-Figur mit Enhanced-SSS-Haut, Augen, Brauen, Wimpern, Haaren, Kleidung und Skelett inkl. Fingerknochen."""
    from bl_ext.user_default.mpfb.services.humanservice import HumanService
    macro = {"gender": gender, "age": age, "muscle": muscle, "weight": weight, "height": 0.5, "proportions": 0.5,
             "cupsize": 0.5, "firmness": 0.5, "race": {"african": 0.0, "asian": 0.0, "caucasian": 1.0}}
    b = HumanService.create_human(macro_detail_dict=macro)
    HumanService.set_character_skin(f"{U}/skins/{skin}/{skin}.mhmat", b, skin_type="ENHANCED_SSS")
    HumanService.add_builtin_rig(b, rig)
    for kind, name, t in (("eyes", "high-poly", "Eyes"), ("eyebrows", brow, "Eyebrows"), ("eyelashes", lashes, "Eyelashes"),
                          ("hair", hair, "Hair"), ("teeth", "teeth_base", "Teeth")):
        f = f"{U}/{kind}/{name}/{name}.mhclo"
        if os.path.exists(f): HumanService.add_mhclo_asset(f, b, asset_type=t, subdiv_levels=1)
    for c in clothes:
        HumanService.add_mhclo_asset(f"{U}/clothes/{c}/{c}.mhclo", b, asset_type="Clothes", subdiv_levels=1)
    arm = b.parent if b.parent and b.parent.type == "ARMATURE" else next((o for o in bpy.data.objects if o.type == "ARMATURE"), None)
    if eyes:  # Augenfarbe
        for o in bpy.data.objects:
            if o.type == "MESH" and o.parent == arm and ("high-poly" in o.name or "low-poly" in o.name) and o.active_material:
                nt = o.active_material.node_tree
                for n in nt.nodes:
                    if n.type == "TEX_IMAGE" and n.image and "eye" in n.image.name.lower():
                        p = f"{U}/eyes/materials/{eyes}_eye.png"
                        if os.path.exists(p): n.image = bpy.data.images.load(p)
    if hair_color:
        for o in bpy.data.objects:
            if o.type == "MESH" and hair in o.name.lower() and o.active_material:
                for n in o.active_material.node_tree.nodes:
                    if n.type == "BSDF_PRINCIPLED": n.inputs["Base Color"].default_value = (*hair_color, 1)
                    if n.type == "BSDF_HAIR_PRINCIPLED" and "Color" in n.inputs: n.inputs["Color"].default_value = (*hair_color, 1)
    for o in bpy.data.objects:  # glatte, unterteilte Haut
        if o.type == "MESH" and o.parent == arm and not any(m.type == "SUBSURF" for m in o.modifiers):
            o.modifiers.new("sub", "SUBSURF").levels = 1; o.modifiers["sub"].render_levels = 2 if o == b else 1
    return b, arm


def pose(arm, bone, x=0, y=0, z=0):
    pb = arm.pose.bones[bone]; pb.rotation_mode = "XYZ"; pb.rotation_euler = Euler((math.radians(x), math.radians(y), math.radians(z)))


def grip(arm, side="R", curl=60, thumb=35, spread=0):
    """Faust/Griff: jedes Fingerglied beugen (Grundglied etwas weniger), Daumen gegenüberstellen."""
    for f in (2, 3, 4, 5):
        for j, k in ((1, .8), (2, 1.0), (3, .8)):
            pose(arm, f"finger{f}-{j}.{side}", x=curl * k, z=(f - 3.5) * spread if j == 1 else 0)
    for j in (1, 2, 3):
        pose(arm, f"finger1-{j}.{side}", x=thumb * (0.6 if j == 1 else 1.0), z=(-20 if side == "R" else 20) if j == 1 else 0)


def attach(obj, arm, bone, loc=(0, 0, 0), rot=(0, 0, 0)):
    """Objekt fest an einen Knochen hängen (bewegt sich mit der Hand, kein Schweben)."""
    obj.parent = arm; obj.parent_type = "BONE"; obj.parent_bone = bone
    obj.location = loc; obj.rotation_euler = [math.radians(a) for a in rot]


def bone_world(arm, bone, tail=False):
    pb = arm.pose.bones[bone]; return arm.matrix_world @ (pb.tail if tail else pb.head)


def render(path):
    """Standbild – oder, wenn ANIM=<json {shot: [bewegung, sekunden]}> den Shot enthält, eine Kamerafahrt als shots/<shot>.mp4."""
    bpy.context.view_layer.update()
    name = os.path.splitext(os.path.basename(path))[0]
    spec = json.loads(os.environ.get("ANIM", "{}")).get(name)
    if spec: return render_move(path, *spec)
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


ANIM_HOOKS = []  # Funktionen f(frames) für Objekt-Animation im Shot (z. B. Gabel hebt sich)
ANIM_FPS = 12  # gerendert; beim Kodieren per Bewegungsinterpolation auf 24 fps


def move_target(c, mv, k=1.0):
    """Endlage der Kamera für eine benannte Bewegung (push, pull, orbitL/R, up, down, slideL/R, crane), k = Stärke."""
    loc = c.matrix_world.translation.copy(); d = c.matrix_world.to_3x3() @ Vector((0, 0, -c.data.dof.focus_distance))
    look = loc + d; dist = d.length; side = d.cross(Vector((0, 0, 1))).normalized(); up = Vector((0, 0, 1))
    if mv == "push": return loc + d * 0.28 * k, look
    if mv == "pull": return loc - d * 0.35 * k, look
    if mv in ("orbitL", "orbitR"):
        a = math.radians(22 * k) * (1 if mv == "orbitL" else -1); r = loc - look
        return look + Vector((r.x * math.cos(a) - r.y * math.sin(a), r.x * math.sin(a) + r.y * math.cos(a), r.z)) + d * 0.08, look
    if mv in ("up", "down"):
        s_ = 0.18 * dist * k * (1 if mv == "up" else -1); return loc + up * s_, look + up * s_ * 0.5
    if mv in ("slideL", "slideR"):
        s_ = 0.2 * dist * k * (1 if mv == "slideR" else -1); return loc + side * s_ + d * 0.05, look + side * s_ * 0.7
    if mv == "crane": return loc + up * 0.25 * dist * k - d * 0.15, look
    raise ValueError(mv)


def render_move(path, mv, sec, k=1.0):
    import subprocess, shutil
    c = bpy.context.scene.camera; frames = math.ceil(sec * ANIM_FPS) + 2
    loc2, look2 = move_target(c, mv, k)
    for h in ANIM_HOOKS: h(frames)
    out = os.path.splitext(path)[0] + "_frames"
    s = bpy.context.scene; s.render.image_settings.file_format = "JPEG"; s.render.image_settings.quality = 94
    fahrt(c, loc2, look2, frames, out=out, fps=ANIM_FPS)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(ANIM_FPS), "-i", os.path.join(out, "%04d.jpg"),
                    "-vf", "minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:vsbmc=1,scale=1080:1920:flags=lanczos",
                    "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-an", os.path.splitext(path)[0] + ".mp4"], check=True)
    shutil.rmtree(out)
    for o in list(c.constraints): c.constraints.remove(o)
    c.animation_data_clear(); c.data.animation_data_clear()


def grid_mesh(name, nu, nv, fn, smooth=True, flip=False, closed=True):
    """Mesh aus Gitter (u rund, v längs); fn(u,v)->Vector."""
    import bmesh
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    vs = [[bm.verts.new(fn(i / nu, j / (nv - 1))) for i in range(nu)] for j in range(nv)]
    for j in range(nv - 1):
        for i in range(nu if closed else nu - 1):
            q = (vs[j][i], vs[j][(i + 1) % nu], vs[j + 1][(i + 1) % nu], vs[j + 1][i])
            bm.faces.new(q[::-1] if flip else q)
    bm.to_mesh(me); bm.free()
    if smooth: [setattr(p, "use_smooth", True) for p in me.polygons]
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o


def tube(name, pts, radius, nu=16, flat=1.0):
    """Schlauch entlang einer Punktliste (Parallel-Transport-Rahmen, kein Verdrehen); radius = Zahl oder fn(t); flat < 1 = Band."""
    n = len(pts); T = [(pts[min(k + 1, n - 1)] - pts[max(k - 1, 0)]).normalized() for k in range(n)]
    ref = Vector((0, 0, 1)) if abs(T[0].z) < 0.9 else Vector((1, 0, 0)); A = [T[0].cross(ref).normalized()]
    for k in range(1, n):
        a = A[-1] - T[k] * A[-1].dot(T[k]); A.append(a.normalized() if a.length > 1e-9 else A[-1])
    def fn(u, v):
        k = min(n - 1, round(v * (n - 1))); a = A[k]; b = a.cross(T[k]); r = radius(v) if callable(radius) else radius
        ang = u * 2 * math.pi; return pts[k] + a * (math.cos(ang) * r) + b * (math.sin(ang) * r * flat)
    return grid_mesh(name, nu, n, fn)


def fahrt(c, loc2, look2, frames=48, out=None, fps=24, lens2=None):
    """Kamerafahrt von c's aktueller Lage zu loc2/look2 (weich ein-/ausgeblendet), rendert die Bildfolge nach out/####.
    Ohne out wird nur keyframed (z. B. für zusätzliche Objekt-Animation) und muss mit render_anim() gerendert werden."""
    s = bpy.context.scene; s.render.fps = fps; s.frame_start, s.frame_end = 1, frames
    look1 = c.location + (c.matrix_world.to_3x3() @ Vector((0, 0, -c.data.dof.focus_distance)))
    t = bpy.data.objects.new("CamZiel", None); s.collection.objects.link(t); t.location = look1
    tr = c.constraints.new("TRACK_TO"); tr.target = t; tr.track_axis = "TRACK_NEGATIVE_Z"; tr.up_axis = "UP_Y"
    c.data.dof.focus_object = t
    for f, l, k, ln in ((1, c.location.copy(), look1, c.data.lens), (frames, Vector(loc2), Vector(look2), lens2 or c.data.lens)):
        c.location = l; t.location = k; c.data.lens = ln
        c.keyframe_insert("location", frame=f); t.keyframe_insert("location", frame=f); c.data.keyframe_insert("lens", frame=f)
    if out: render_anim(out)


def render_anim(out):
    s = bpy.context.scene; os.makedirs(out, exist_ok=True)
    s.render.use_motion_blur = False
    if os.environ.get("FAST"):  # Test: billigere Schatten/kein Raytracing
        e = s.eevee; e.use_raytracing = False; e.shadow_ray_count = 1; e.shadow_step_count = 4
        if hasattr(e, "shadow_resolution_scale"): e.shadow_resolution_scale = 0.5
        if hasattr(e, "use_fast_gi"): e.use_fast_gi = False
    s.render.filepath = os.path.join(out, "")
    bpy.ops.render.render(animation=True)
