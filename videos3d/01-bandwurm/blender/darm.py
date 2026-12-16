# Darm-Innenraum (Ringfalten, Zotten) + Rinderbandwurm (Kopf mit 4 Saugnäpfen, Hals, Glieder) als organische Meshes.
# Aufruf: python darm.py <kopf|wurm> [w h samples]
import sys, os, math, random, time; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."))
from lib import *
import bmesh
from mathutils import noise
shot = sys.argv[1]; W, H, S = (int(a) for a in (sys.argv[2:5] or (1080, 1920, 64)))
setup(W, H, S); world((0.03, 0.006, 0.006), 0.4); random.seed(3)


def grid_mesh(name, nu, nv, fn, smooth=True, flip=False, closed=True):
    """Mesh aus Gitter (u rund, v längs); fn(u,v)->Vector. u geschlossen."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    vs = [[bm.verts.new(fn(i / nu, j / (nv - 1))) for i in range(nu)] for j in range(nv)]
    for j in range(nv - 1):
        for i in range(nu if closed else nu - 1):
            q = (vs[j][i], vs[j][(i + 1) % nu], vs[j + 1][(i + 1) % nu], vs[j + 1][i])
            bm.faces.new(q[::-1] if flip else q)
    bm.to_mesh(me); bm.free()
    if smooth: me.shade_smooth() if hasattr(me, "shade_smooth") else [setattr(p, "use_smooth", True) for p in me.polygons]
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o


# Darm: Ringfalten (Kerckring-Falten) als Einschnürungen + weiches Rauschen; Normalen nach innen
Y0, Y1 = -2.0, 22.0
def gut_r(a, y):
    fold = max(0.0, math.sin(y / 0.55 * 2 * math.pi + 0.6 * math.sin(a * 2 + y))) ** 2
    return 1.0 - 0.12 * fold + 0.05 * noise.noise(Vector((math.cos(a) * 2, y * 0.8, math.sin(a) * 2)))
def gut_pt(u, v):
    y = Y0 + (Y1 - Y0) * v; a = u * 2 * math.pi; r = gut_r(a, y)
    return Vector((math.cos(a) * r, y, math.sin(a) * r))
tube = grid_mesh("Darm", 192, 1800, gut_pt, flip=True)
gut = mat("Darmwand", (0.62, 0.16, 0.12), rough=0.38, bump=0.25, scale=14, sss=0.45)
gp = gut.node_tree.nodes["Principled BSDF"]; gp.inputs["Coat Weight"].default_value = 0.35; gp.inputs["Subsurface Radius"].default_value = (1, 0.3, 0.2)
put(tube, gut)

# Zotten: kleine Finger auf der Wand im Kamerabereich (Partikel-Instanzen entlang der Normalen)
bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=0.013, location=(0, -60, 0)); vil = bpy.context.object
vil.scale = (1, 1, 4.0); bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth()
for vt in vil.data.vertices: vt.co.z += 0.045
put(vil, mat("Zotte", (0.8, 0.3, 0.24), rough=0.25, sss=0.7))
def em_pt(u, v):  # nur untere Hälfte, y -0.5..4.5, minimal unter der Wand
    a = math.radians(195 + 150 * u); y = -0.5 + 5 * v; r = gut_r(a, y) + 0.004
    return Vector((math.cos(a) * r, y, math.sin(a) * r))
em = grid_mesh("Zottenfeld", 120, 400, em_pt, flip=True, closed=False)
em.hide_render = False; put(em, gut)
ps = em.modifiers.new("z", "PARTICLE_SYSTEM").particle_system.settings
ps.type = "HAIR"; ps.count = 120000; ps.hair_length = 1; ps.render_type = "OBJECT"; ps.instance_object = vil
ps.use_advanced_hair = True; ps.use_rotations = True; ps.rotation_mode = "NOR"; ps.use_rotation_instance = True
ps.particle_size = 0.45; ps.size_random = 0.5; ps.rotation_factor_random = 0.06; ps.phase_factor_random = 2
ps.distribution = "RAND"; ps.use_emit_random = True

# Bandwurm-Pfad: Kopf haftet unten an der Wand, Körper schlängelt den Darm entlang
FLOOR = -0.78
HY = 0.9 - 0.035; HZ = -gut_r(math.radians(270), HY) + 0.022
def path(s):  # s = Bogenlänge ab Kopf
    f = min(1, s / 5)
    x, y = math.sin(s * 0.5) * 0.32 * f + 0.05, 0.9 + s
    a = math.atan2(-1, x)  # Wand direkt unter dem Wurm
    zc = -min(gut_r(a % (2 * math.pi), y), 0.9) + 0.018 + 0.01 * f  # liegt auf den Faltenkämmen
    k = min(1, s / 0.8); return Vector((x, y, HZ * (1 - k) + zc * k))
def width(s):
    f = min(1, s / 6) ** 1.3
    seg = 0.012 + 0.07 * f                        # Gliedlänge wächst nach hinten
    ph = (s % seg) / seg if s > 0.3 else 0.5
    saw = 0.86 + 0.14 * ph                        # jedes Glied hinten breiter -> überlappende Kanten
    neck = 0.014 if s < 0.3 else 0.014 + 0.1 * f
    return neck * saw, (0.006 + 0.006 * f) * (0.9 + 0.1 * ph)
L = 20.0
def worm_pt(u, v):
    s = 0.012 + v * L; p = path(s); t = (path(s + 0.01) - p).normalized()
    side = t.cross(Vector((0, 0, 1))).normalized(); up = side.cross(t)
    w, th = width(s); a = u * 2 * math.pi
    ca, sa = math.cos(a), math.sin(a)
    return p + side * (w * ca) + up * (th * sa * (1 - 0.3 * abs(ca) ** 3))
body = grid_mesh("Wurm", 24, 9000, worm_pt)
cream = mat("Wurm", (0.96, 0.86, 0.66), rough=0.3, bump=0.1, scale=30, sss=0.6)
cp = cream.node_tree.nodes["Principled BSDF"]; cp.inputs["Coat Weight"].default_value = 0.5; cp.inputs["Subsurface Radius"].default_value = (1, 0.8, 0.5)
put(body, cream)

# Kopf (Scolex): kleine Kugel mit 4 eingesenkten Saugnäpfen mit Wulstrand, keine Haken (Rinderbandwurm)
R = 0.03; hp = Vector((0.0, HY, HZ - 0.002))
sdirs = [Vector((math.cos(math.radians(a)) * 0.8, -0.6, math.sin(math.radians(a)) * 0.8)).normalized() for a in (45, 135, 225, 315)]
def head_pt(u, v):
    a = u * 2 * math.pi; b = (v - 0.5) * math.pi * 0.999
    n = Vector((math.cos(b) * math.cos(a), math.sin(b) * -1, math.cos(b) * math.sin(a)))  # Pol zeigt nach -Y
    r = R * (1 + 0.15 * max(0, -n.y) * 0 + 0.0)
    for sd in sdirs:
        ang = n.angle(sd)
        if ang < 0.45: r -= R * 0.32 * (1 - (ang / 0.45) ** 2)          # Napf-Vertiefung
        r += R * 0.16 * math.exp(-((ang - 0.48) / 0.08) ** 2)             # Wulstrand
    if n.y > 0.5: r *= 1 - 0.45 * (n.y - 0.5) / 0.5                      # Übergang zum Hals
    return hp + Vector((n.x * r, n.y * r * 1.1, n.z * r))
head = grid_mesh("Kopf", 96, 96, head_pt)
put(head, cream)
# Saugnäpfe innen etwas dunkler
dk = mat("Napf", (0.6, 0.45, 0.35), rough=0.25, sss=0.5)
for sd in sdirs:
    bpy.ops.mesh.primitive_uv_sphere_add(radius=R * 0.22, location=hp + sd * R * 0.62); c = bpy.context.object; c.scale = (1, 1, 1); put(c, dk); bpy.ops.object.shade_smooth()

# Kamera + Licht (Endoskop-Licht, rötliches Fülllicht in der Tiefe, Dunst)
if shot == "kopf":
    c = cam(hp + Vector((0.12, -0.2, 0.16)), hp + Vector((-0.01, 0.05, 0)), 45, 5.6, focus=Vector((0.12, -0.2, 0.16)).length)
    light("SPOT", c.location + Vector((0.08, 0.0, 0.12)), 18, (1, 0.93, 0.86), 0.06, look=hp, spot=math.radians(70))
else:
    c = cam((0.4, 1.4, FLOOR + 0.5), (0.0, 6.5, FLOOR + 0.05), 22, 5.6, focus=1.8)
    light("SPOT", c.location + Vector((0.1, 0, 0.15)), 120, (1, 0.93, 0.86), 0.1, look=(0, 4, FLOOR), spot=math.radians(90))
light("POINT", (0, 9, 0.0), 300, (1, 0.55, 0.45), 0.6)
light("POINT", (0, 3.5, 0.3), 60, (1, 0.7, 0.6), 0.4)
wn = bpy.context.scene.world.node_tree; vs = wn.nodes.new("ShaderNodeVolumePrincipled"); vs.inputs["Density"].default_value = 0.035
vs.inputs["Color"].default_value = (1, 0.75, 0.65, 1); wn.links.new(vs.outputs[0], wn.nodes["World Output"].inputs["Volume"])
t0 = time.time(); render(os.path.join(os.path.dirname(os.path.abspath(__file__)), f"../stills/{shot}.png")); print("render s", round(time.time() - t0))
