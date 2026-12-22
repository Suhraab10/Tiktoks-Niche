# Blender-Testszene (Knete-Look): Kony liegt im Tattoo-Stuhl, Tätowierer mit Bart daneben.
# Aufruf: <venv>/bin/python tools/blender/test_tattoo.py OUT.png [samples] [frame]
import bpy, math, sys, time
from mathutils import Vector
out = sys.argv[1]; SAMPLES = int(sys.argv[2]) if len(sys.argv) > 2 else 48
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

def mat(name, col, rough=0.55, sss=0.12, emit=0, bump=True):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Radius"].default_value = (0.4, 0.2, 0.15)
    b.inputs["Subsurface Scale"].default_value = 0.05
    if emit: b.inputs["Emission Color"].default_value = (*col, 1); b.inputs["Emission Strength"].default_value = emit
    if bump:  # Knete: feine Unebenheiten + Fingerabdruck-Dellen
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 38; n.inputs["Detail"].default_value = 6
        v = nt.nodes.new("ShaderNodeTexVoronoi"); v.inputs["Scale"].default_value = 9
        mx = nt.nodes.new("ShaderNodeMath"); mx.operation = "ADD"
        nt.links.new(n.outputs["Fac"], mx.inputs[0]); nt.links.new(v.outputs["Distance"], mx.inputs[1])
        bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.18; bp.inputs["Distance"].default_value = 0.02
        nt.links.new(mx.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m

def obj(kind, loc, scale, m, rot=(0, 0, 0), sub=2, parent=None):
    if kind == "sphere": bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16)
    elif kind == "cyl": bpy.ops.mesh.primitive_cylinder_add(vertices=32)
    else: bpy.ops.mesh.primitive_cube_add()
    o = bpy.context.object; o.location = loc; o.scale = scale; o.rotation_euler = rot
    o.data.materials.append(m)
    if sub:
        md = o.modifiers.new("s", "SUBSURF"); md.levels = md.render_levels = sub
        if kind == "cube": bv = o.modifiers.new("b", "BEVEL"); bv.width = 0.08; bv.segments = 3; o.modifiers.move(1, 0)
    bpy.ops.object.shade_smooth()
    if parent: o.parent = parent
    return o

SKIN = mat("skin", (0.93, 0.68, 0.52), 0.5, 0.25); SKIN2 = mat("skin2", (0.85, 0.6, 0.45), 0.5, 0.25)
YEL = mat("yel", (0.98, 0.78, 0.1)); JEANS = mat("jeans", (0.12, 0.2, 0.42)); BLK = mat("blk", (0.04, 0.04, 0.045), 0.6, 0)
WHITE = mat("white", (0.97, 0.97, 0.97), 0.2, 0, bump=False); PUP = mat("pup", (0.01, 0.01, 0.012), 0.15, 0, bump=False)
HAIR = mat("hair", (0.05, 0.035, 0.03), 0.7, 0); CHAIR = mat("chair", (0.08, 0.08, 0.09), 0.35, 0, bump=False)
METAL = mat("metal", (0.7, 0.7, 0.72), 0.25, 0, bump=False); METAL.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = 1
PINK = mat("pink", (1.0, 0.1, 0.6), 0.3, 0, 18, False); CYAN = mat("cyan", (0.1, 0.9, 1.0), 0.3, 0, 14, False)
RED = mat("red", (0.85, 0.25, 0.3), 0.5, 0.1)

def eyes(head, r, look=(0, -1, 0), z=0.15, x=0.33, closed=False):  # große Cartoon-Augen auf der Kopf-Vorderseite (−y)
    for s in (-1, 1):
        e = obj("sphere", (s * x, -0.86, z), (0.26, 0.12, 0.3), WHITE, sub=1, parent=head)
        p = obj("sphere", (s * x + look[0] * 0.05, -0.97, z - 0.03), (0.15, 0.06, 0.18), PUP, sub=1, parent=head)
        obj("sphere", (s * x + 0.06, -1.02, z + 0.06), (0.05, 0.02, 0.05), WHITE, sub=1, parent=head)

# --- Raum: Schachbrettboden, dunkle Wände, Neon
bpy.ops.mesh.primitive_plane_add(size=30); fl = bpy.context.object
fm = bpy.data.materials.new("floor"); fm.use_nodes = True; nt = fm.node_tree
ck = nt.nodes.new("ShaderNodeTexChecker"); ck.inputs["Scale"].default_value = 18
ck.inputs["Color1"].default_value = (0.9, 0.9, 0.9, 1); ck.inputs["Color2"].default_value = (0.05, 0.05, 0.06, 1)
nt.links.new(ck.outputs["Color"], nt.nodes["Principled BSDF"].inputs["Base Color"]); nt.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.25
fl.data.materials.append(fm)
WALL = mat("wall", (0.08, 0.16, 0.2), 0.8, 0)
obj("cube", (0, 4, 4), (12, 0.2, 4), WALL, sub=0); obj("cube", (-6, 0, 4), (0.2, 12, 4), WALL, sub=0)
bpy.ops.object.text_add(location=(-1.2, 3.75, 4.6), rotation=(math.radians(90), 0, 0)); t = bpy.context.object
t.data.body = "TATTOO"; t.data.extrude = 0.05; t.data.size = 1.3; t.data.align_x = "CENTER"; t.data.materials.append(PINK)
for i in range(5):  # Farb-Flaschen im Regal
    obj("cyl", (-5.6, -1.5 + i * 0.6, 2.6), (0.18, 0.18, 0.35), mat(f"b{i}", [(1, .3, .5), (.3, .9, 1), (1, .9, .2), (.4, 1, .4), (.9, .9, .9)][i], 0.3, 0, 2, False), sub=0)

# --- Stuhl (zurückgelehnt)
obj("cube", (0, 0, 0.55), (0.55, 1.2, 0.12), CHAIR); obj("cube", (0, 1.5, 1.2), (0.55, 0.6, 0.12), CHAIR, rot=(math.radians(-55), 0, 0))
obj("cube", (0, -1.55, 0.45), (0.5, 0.5, 0.1), CHAIR, rot=(math.radians(15), 0, 0)); obj("cyl", (0, 0, 0.25), (0.15, 0.15, 0.3), METAL, sub=0)

# --- Kony: Glatze, gelbes Shirt, liegt mit dem Kopf am oberen Ende
K = bpy.data.objects.new("K", None); S.collection.objects.link(K); K.location = (0, 0, 0.75)
obj("cube", (0, 0.3, 0.35), (0.62, 0.75, 0.3), YEL, rot=(math.radians(-8), 0, 0), parent=K)          # Rumpf
for s in (-1, 1):
    obj("cube", (s * 0.28, -0.9, 0.2), (0.24, 0.7, 0.22), JEANS, parent=K)                             # Beine
    obj("cube", (s * 0.28, -1.75, 0.35), (0.22, 0.16, 0.28), BLK, parent=K)                            # Schuhe
    obj("cube", (s * 0.78, 0.3, 0.42), (0.18, 0.6, 0.18), YEL, parent=K)                               # Arme
    obj("sphere", (s * 0.78, -0.35, 0.42), (0.2, 0.2, 0.2), SKIN, parent=K)                            # Hände
H = obj("sphere", (0, 1.55, 1.05), (0.78, 0.74, 0.8), SKIN, rot=(math.radians(-50), 0, 0), parent=K)   # Kopf
eyes(H, 0.78, z=0.1); obj("sphere", (0, -0.98, -0.22), (0.12, 0.08, 0.09), SKIN2, parent=H)            # Nase
obj("cube", (0, -0.84, -0.48), (0.28, 0.06, 0.08), RED, rot=(0, 0, 0), parent=H)                       # Grinsen
obj("sphere", (-0.85, 0, 0), (0.14, 0.2, 0.22), SKIN, parent=H); obj("sphere", (0.85, 0, 0), (0.14, 0.2, 0.22), SKIN, parent=H)
obj("cube", (-0.34, -0.9, 0.48), (0.2, 0.05, 0.05), HAIR, parent=H); obj("cube", (0.34, -0.9, 0.48), (0.2, 0.05, 0.05), HAIR, parent=H)
obj("cube", (0, -0.62, 0.62), (0.22, 0.08, 0.1), PUP, parent=H, sub=1)                                  # Mini-Tattoo auf der Stirn

# --- Tätowierer: schwarzes Shirt, Bart, kurze Haare, steht rechts und beugt sich vor
A = bpy.data.objects.new("A", None); S.collection.objects.link(A); A.location = (1.55, 1.2, 0); A.rotation_euler = (0, 0, math.radians(70))
for s in (-1, 1): obj("cube", (s * 0.25, 0, 0.8), (0.22, 0.24, 0.8), BLK, parent=A); obj("cube", (s * 0.25, -0.08, 0.08), (0.24, 0.34, 0.1), BLK, parent=A)
obj("cube", (0, 0, 2.15), (0.6, 0.38, 0.65), BLK, rot=(math.radians(18), 0, 0), parent=A)
obj("cube", (-0.72, -0.35, 2.2), (0.17, 0.5, 0.17), BLK, rot=(math.radians(-40), 0, 0), parent=A)
obj("cube", (0.72, -0.45, 2.05), (0.17, 0.55, 0.17), BLK, rot=(math.radians(-55), 0, 0), parent=A)
obj("cyl", (0.72, -1.0, 1.75), (0.06, 0.06, 0.28), METAL, rot=(math.radians(60), 0, 0), parent=A, sub=0)   # Maschine
G = obj("sphere", (0, -0.35, 3.35), (0.7, 0.66, 0.74), SKIN2, rot=(math.radians(20), 0, 0), parent=A)
eyes(G, 0.7, z=0.12, x=0.3); obj("sphere", (0, -0.96, -0.12), (0.11, 0.08, 0.08), SKIN2, parent=G)
obj("sphere", (0, -0.55, -0.45), (0.62, 0.42, 0.45), HAIR, parent=G)                                    # Vollbart
obj("sphere", (0, 0.05, 0.42), (0.74, 0.7, 0.45), HAIR, parent=G)                                       # kurze Haare
for s in (-1, 1): obj("cube", (s * 0.3, -0.88, 0.45), (0.2, 0.05, 0.06), HAIR, parent=G)

# --- Licht + Kamera (Figuren komplett im Bild)
bpy.ops.object.light_add(type="AREA", location=(2.5, -4, 6)); L = bpy.context.object; L.data.energy = 900; L.data.size = 4
L.rotation_euler = (math.radians(50), 0, math.radians(30))
bpy.ops.object.light_add(type="AREA", location=(-3, -2, 3)); L2 = bpy.context.object; L2.data.energy = 250; L2.data.size = 3; L2.data.color = (0.4, 0.8, 1)
L2.rotation_euler = (math.radians(70), 0, math.radians(-60))
bpy.ops.object.light_add(type="POINT", location=(-1.2, 3.2, 4.6)); L3 = bpy.context.object; L3.data.energy = 300; L3.data.color = (1, 0.2, 0.6)
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.02, 0.03, 0.04, 1)
bpy.ops.object.camera_add(location=(4.6, -6.4, 4.2)); C = bpy.context.object; S.camera = C; C.data.lens = 30
tg = Vector((0.4, 0.6, 1.6)); C.rotation_euler = (tg - C.location).to_track_quat("-Z", "Y").to_euler()

S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.samples = SAMPLES; S.cycles.use_denoising = True
S.cycles.max_bounces = 4; S.render.resolution_x, S.render.resolution_y = 1080, 1920; S.render.filepath = out
S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"
t0 = time.time(); bpy.ops.render.render(write_still=True); print("RENDER", round(time.time() - t0, 1), "s", out)
