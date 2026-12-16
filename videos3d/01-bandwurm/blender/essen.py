# Tag eins: Mann hält eine Gabel mit rohem Rindfleisch vor den Mund. Arm per IK, Finger im Griff, Gabel am Handknochen.
# Aufruf: python essen.py [w h samples]
import sys, os, math, time; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."))
from lib import *
import bmesh
from mathutils import Matrix, noise
W, H, S = (int(a) for a in (sys.argv[1:4] or (1080, 1920, 64)))
setup(W, H, S); world((0.05, 0.04, 0.035), 0.5)
b, arm = human(gender=1.0, age=0.45, muscle=0.55, weight=0.5, skin="young_caucasian_male", hair="short02", eyes="brown",
               brow="eyebrow001", lashes="eyelashes01", clothes=("male_casualsuit03",))
for o in bpy.data.objects:  # Brauen/Wimpern: Alpha sauber ausblenden
    if o.type == "MESH" and any(k in o.name for k in ("eyebrow", "eyelash")):
        for m in o.data.materials:
            if m: m.surface_render_method = "DITHERED"

NOFORK = os.environ.get("NOFORK") == "1"
# Arm per IK zur Hand-Zielposition vor dem Kinn, Ellbogen nach unten außen
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="POSE")
def empty(name, loc):
    e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e); e.location = loc; return e
HEAD0 = bone_world(arm, "head")
HAND = HEAD0 + Vector(tuple(float(x) for x in os.environ.get("HAND", "-0.1,-0.3,-0.12").split(",")))
tgt = empty("ziel", HAND); pole = empty("pol", HEAD0 + Vector((-0.45, 0.1, -0.5)))
ik = arm.pose.bones["lowerarm02.R"].constraints.new("IK"); ik.mute = NOFORK; ik.target = tgt; ik.pole_target = pole; ik.chain_count = 4
ik.pole_angle = math.radians(float(os.environ.get("POLE", "-90")))
WR = [float(x) for x in os.environ.get("WRIST", "0,0,0").split(",")]
pose(arm, "wrist.R", *WR)
grip(arm, "R", curl=float(os.environ.get("CURL", "62")), thumb=float(os.environ.get("THUMB", "60")))
bpy.ops.object.mode_set(mode="OBJECT"); bpy.context.view_layer.update()

# Gabel (Edelstahl): Griff, Hals, 4 Zinken; lokale Achse +X = Richtung Zinken
steel = mat("Stahl", (0.7, 0.7, 0.72), rough=0.2, metal=1.0, bump=0.02, scale=300)
parts = []
def box(sx, sy, sz, loc, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = (sx, sy, sz)
    bv = o.modifiers.new("b", "BEVEL"); bv.width = min(sy, sz) * 0.45; bv.segments = 4; put(o, steel); parts.append(o); return o
box(0.11, 0.013, 0.004, (-0.055, 0, 0))
box(0.04, 0.008, 0.003, (0.02, 0, 0.002), (0, math.radians(-8), 0))
box(0.012, 0.022, 0.003, (0.045, 0, 0.005), (0, math.radians(-8), 0))
for k in range(4):
    box(0.035, 0.0032, 0.0025, (0.068, -0.0081 + k * 0.0054, 0.008), (0, math.radians(-8), 0))
# Bissen rohes Rindfleisch (Tatar-Klumpen) auf den Zinken
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=0.014, location=(0.072, 0, 0.016)); bite = bpy.context.object
bite.scale = (1.3, 1.0, 0.8)
for v in bite.data.vertices:
    v.co += v.co.normalized() * (0.0022 * noise.noise(v.co * 140) + 0.0008 * noise.noise(v.co * 600))
bpy.ops.object.shade_smooth()
meat = mat("Rind roh", (0.22, 0.015, 0.02), rough=0.5, bump=0.5, scale=180, sss=0.15)
mp = meat.node_tree.nodes["Principled BSDF"]; mp.inputs["Coat Weight"].default_value = 0.2; mp.inputs["Subsurface Radius"].default_value = (1, 0.2, 0.1)
put(bite, meat); parts.append(bite)
fork = bpy.data.objects.new("Gabel", None); bpy.context.scene.collection.objects.link(fork)
for p in parts: p.parent = fork
# In die Hand: Griff liegt in der Handfläche, Zinken zeigen zum Mund (Weltlage berechnen, dann an den Handknochen hängen)
head = bone_world(arm, "head"); mouth = head + Vector((0, -0.1, 0.005))
wm = arm.matrix_world @ arm.pose.bones["wrist.R"].matrix
palm = wm @ Vector(tuple(float(x) for x in os.environ.get("PALM", "0,0.05,0").split(",")))
x = (mouth + Vector((0, 0, -0.01)) - palm).normalized(); x = (x - Vector((0, 0, 0))).normalized()
z = (wm.to_3x3() @ Vector((0, 0, 1))).normalized(); y = z.cross(x).normalized(); z = x.cross(y)
M = Matrix((x, y, z)).transposed().to_4x4(); M.translation = palm - x * float(os.environ.get("BACK", "-0.075"))
attach(fork, arm, "wrist.R"); bpy.context.view_layer.update(); fork.matrix_world = M
if NOFORK:
    for p_ in parts: p_.hide_render = True
bpy.context.view_layer.update()
print("hand", bone_world(arm, "wrist.R"), "mund", mouth, "gabelspitze", fork.matrix_world @ Vector((0.075, 0, 0)))
CAM = os.environ.get("CAM", "nah")
if NOFORK:  # Alltag: Büro-Hintergrund (Fensterlicht unscharf), Gesicht frontal
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0.2, 1.6, 1.4), rotation=(math.radians(90), 0, 0)); bg = bpy.context.object; bg.scale = (3, 2, 1)
    put(bg, mat("Fenster", (0.6, 0.75, 0.9), emit=((0.7, 0.85, 1.0), 2.5)))
    for k in range(5):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(-1 + k * 0.5, 1.5, 1.4)); m_ = bpy.context.object; m_.scale = (0.06, 0.06, 2); put(m_, mat("Rahmen", (0.1, 0.1, 0.1), rough=0.5))
    c = cam(mouth + Vector((0.08, -0.55, 0.04)), mouth + Vector((0, 0, 0.04)), 70, 1.8)
elif CAM == "nah":
    c = cam(mouth + Vector((0.22, -0.52, -0.08)), mouth + Vector((-0.05, -0.08, -0.08)), 50, 5.6)
else:
    c = cam(mouth + Vector((-0.5, -0.9, -0.1)), mouth + Vector((-0.1, 0, -0.15)), 40, 4)
light("AREA", mouth + Vector((-0.6, -0.5, 0.4)), 60, (1, 0.85, 0.7), 0.8, look=mouth)
light("AREA", mouth + Vector((0.6, 0.3, 0.3)), 40, (0.6, 0.75, 1.0), 0.6, look=mouth)
light("AREA", mouth + Vector((0.2, -0.6, -0.3)), 8, (1, 0.9, 0.8), 1.0, look=mouth)
t0 = time.time(); render(os.path.join(os.path.dirname(os.path.abspath(__file__)), f"../shots/{os.environ.get('OUT', 'essen')}.png")); print("render s", round(time.time() - t0))
