# Darm-Innenraum (Ringfalten, Zotten) + Rinderbandwurm (Kopf mit 4 Saugnäpfen, Hals, Glieder) als organische Meshes.
# Aufruf: L=<Wurmlänge> VY="a,b;c,d" python darm.py <shot,shot,...> [w h samples]   (mehrere Kameras pro Aufbau)
import sys, os, math, random, time; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."))
from lib import *
import bmesh
from mathutils import noise, Matrix
shots = sys.argv[1].split(","); W, H, S = (int(a) for a in (sys.argv[2:5] or (1080, 1920, 32)))
L = float(os.environ.get("L", "20")); VY = [tuple(map(float, r.split(","))) for r in os.environ.get("VY", "-0.5,4.5").split(";")]
setup(W, H, S); world((0.03, 0.006, 0.006), 0.4); random.seed(3)


# Darm: Ringfalten (Kerckring-Falten) als Einschnürungen + weiches Rauschen; Normalen nach innen
Y0, Y1 = -2.0, max(22.0, L + 4)
def gut_r(a, y):
    fold = max(0.0, math.sin(y / 0.55 * 2 * math.pi + 0.6 * math.sin(a * 2 + y))) ** 2
    return 1.0 - 0.12 * fold + 0.05 * noise.noise(Vector((math.cos(a) * 2, y * 0.8, math.sin(a) * 2)))
def gut_pt(u, v):
    y = Y0 + (Y1 - Y0) * v; a = u * 2 * math.pi; r = gut_r(a, y)
    return Vector((math.cos(a) * r, y, math.sin(a) * r))
tube = grid_mesh("Darm", 192, int(75 * (Y1 - Y0)), gut_pt, flip=True)
gut = mat("Darmwand", (0.62, 0.16, 0.12), rough=0.38, bump=0.25, scale=14, sss=0.45)
gp = gut.node_tree.nodes["Principled BSDF"]; gp.inputs["Coat Weight"].default_value = 0.35; gp.inputs["Subsurface Radius"].default_value = (1, 0.3, 0.2)
put(tube, gut)

# Zotten: eigenes Mesh (numpy), jede Zotte ein kleiner Finger entlang der Wandnormalen nach innen
import numpy as np
rng = np.random.default_rng(5); N = int(12000 * sum(b - a for a, b in VY))
A = np.radians(rng.uniform(200, 340, N))
wts = np.array([b - a for a, b in VY]); ri = rng.choice(len(VY), N, p=wts / wts.sum())
Yv = np.array([rng.uniform(*VY[k]) for k in ri])
Rw = np.array([gut_r(x, y) for x, y in zip(A, Yv)]) - 0.003
P = np.stack([np.cos(A) * Rw, Yv, np.sin(A) * Rw], 1)
n = -np.stack([np.cos(A), np.zeros(N), np.sin(A)], 1)            # nach innen
t1 = np.tile([0.0, 1.0, 0.0], (N, 1)); t2 = np.cross(n, t1)
n = n + rng.normal(0, 0.15, (N, 3)); n /= np.linalg.norm(n, axis=1)[:, None]
hs = [0, .3, .6, .8, .92, 1.0]; rs = [1, .95, .9, .75, .45, 0]; K = 6
rad = rng.uniform(0.004, 0.006, N)[:, None]; hei = rng.uniform(0.014, 0.026, N)[:, None]
vs = []
for h, r in zip(hs, rs):
    for k in range(K if r > 0 else 1):
        ang = 2 * math.pi * k / K
        vs.append(P + (t1 * math.cos(ang) + t2 * math.sin(ang)) * rad * r + n * hei * h)
V = np.stack(vs, 1).reshape(-1, 3)                                   # N * (5*K+1)
nv = 5 * K + 1; F = []
for ri in range(4):
    for k in range(K):
        F.append((ri * K + k, ri * K + (k + 1) % K, (ri + 1) * K + (k + 1) % K, (ri + 1) * K + k))
F = np.array(F); tip = 5 * K
Ft = np.array([(4 * K + k, 4 * K + (k + 1) % K, tip, tip) for k in range(K)])
me = bpy.data.meshes.new("Zotten")
me.vertices.add(len(V)); me.vertices.foreach_set("co", V.ravel())
quads = (F[None] + (np.arange(N) * nv)[:, None, None]).reshape(-1, 4)
tris = (Ft[None] + (np.arange(N) * nv)[:, None, None]).reshape(-1, 4)[:, :3]
loops = np.concatenate([quads.ravel(), tris.ravel()])
me.loops.add(len(loops)); me.loops.foreach_set("vertex_index", loops)
nq, nt = len(quads), len(tris)
me.polygons.add(nq + nt)
me.polygons.foreach_set("loop_start", np.concatenate([np.arange(nq) * 4, nq * 4 + np.arange(nt) * 3]))
me.update(calc_edges=True); me.validate()
[setattr(pg, "use_smooth", True) for pg in me.polygons]
zo = bpy.data.objects.new("Zotten", me); bpy.context.scene.collection.objects.link(zo)
put(zo, mat("Zotte", (0.7, 0.16, 0.12), rough=0.22, sss=0.6))
print("zotten verts", len(V))

# Bandwurm-Pfad: Kopf haftet unten an der Wand, Körper schlängelt den Darm entlang
FLOOR = -0.78
HY = 0.9 - 0.03; HZ = -gut_r(math.radians(270), HY) + 0.05
def path(s):  # s = Bogenlänge ab Kopf
    f = min(1, max(0, s) / 5)
    x, y = math.sin(s * 0.5) * 0.32 * f, 0.9 + s
    a = math.atan2(-1, x)  # Wand direkt unter dem Wurm
    zc = -min(gut_r(a % (2 * math.pi), y), 0.9) + 0.03 + 0.01 * f  # liegt auf den Faltenkämmen
    k = min(1, max(0, s) / 0.8); return Vector((x, y, HZ * (1 - k) + zc * k))
def width(s):
    f = min(1, max(0, s) / 6) ** 1.3
    seg = 0.012 + 0.07 * f                        # Gliedlänge wächst nach hinten
    ph = (s % seg) / seg if s > 0.3 else 0.5
    saw = 0.86 + 0.14 * ph                        # jedes Glied hinten breiter -> überlappende Kanten
    neck = 0.016 if s < 0.3 else 0.014 + 0.1 * f
    return neck * saw, (0.006 + 0.006 * f) * (0.9 + 0.1 * ph)
def worm_mesh(name, s0, s1, m):
    def fn(u, v):
        s = s0 + v * (s1 - s0); p = path(s); t = (path(s + 0.01) - p).normalized()
        side = t.cross(Vector((0, 0, 1))).normalized(); up = side.cross(t)
        w, th = width(s); a = u * 2 * math.pi; ca, sa = math.cos(a), math.sin(a)
        if s1 - s - 0.004 < 0 or s - s0 < 0.004: w, th = w * 0.97, th * 0.5   # Enden zu
        return p + side * (w * ca) + up * (th * sa * (1 - 0.3 * abs(ca) ** 3))
    return put(grid_mesh(name, 24, max(40, int(450 * (s1 - s0))), fn), m)
cream = mat("Wurm", (0.93, 0.84, 0.66), rough=0.38, bump=0.1, scale=30, sss=0.6)
cp = cream.node_tree.nodes["Principled BSDF"]; cp.inputs["Coat Weight"].default_value = 0.5; cp.inputs["Subsurface Radius"].default_value = (1, 0.8, 0.5)
TAIL = 1.2 if L > 10 else 0
worm_mesh("Wurm", -0.01, L - TAIL, cream)
if TAIL:  # reife Endglieder: durchscheinend, voller Eier
    ripe = mat("Endglied", (0.95, 0.9, 0.8), rough=0.3, sss=0.3, alpha=0.5); ripe.surface_render_method = "BLENDED"
    ripe.node_tree.nodes["Principled BSDF"].inputs["Coat Weight"].default_value = 0.6
    worm_mesh("Endglieder", L - TAIL, L, ripe)
    bm = bmesh.new(); rr = random.Random(9)
    for k in range(1800):
        s_ = rr.uniform(L - TAIL + 0.02, L - 0.02); p = path(s_); w, th = width(s_)
        t = (path(s_ + 0.01) - p).normalized(); side = t.cross(Vector((0, 0, 1))).normalized()
        q = p + side * rr.uniform(-0.75, 0.75) * w + Vector((0, 0, rr.uniform(-0.4, 0.4) * th))
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.0035, matrix=Matrix.Translation(q))
    me = bpy.data.meshes.new("Eier"); bm.to_mesh(me); bm.free(); eo = bpy.data.objects.new("Eier", me); bpy.context.scene.collection.objects.link(eo)
    put(eo, mat("Ei", (0.55, 0.42, 0.25), rough=0.4, sss=0.3))
    worm_mesh("Abgeloest", L + 0.12, L + 0.2, ripe)   # abgelöstes Glied
# Kopf (Scolex): kleine Kugel mit 4 eingesenkten Saugnäpfen mit Wulstrand, keine Haken (Rinderbandwurm)
R = 0.04; hp = Vector((0.0, HY, HZ - 0.002))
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
dk = mat("Napf", (0.42, 0.2, 0.15), rough=0.35, sss=0.5)
for sd in sdirs:
    bpy.ops.mesh.primitive_uv_sphere_add(radius=R * 0.26, location=hp + sd * R * 0.5); c = bpy.context.object; c.scale = (1, 1, 1); put(c, dk); bpy.ops.object.shade_smooth()

# Licht: rötliches Fülllicht in der Tiefe, Dunst; je Kamera ein Endoskop-Spot
for yy in range(0, int(L) + 6, 6): light("POINT", (0, yy + 3, 0.0), 200, (1, 0.6, 0.5), 0.6)
wn = bpy.context.scene.world.node_tree; vs = wn.nodes.new("ShaderNodeVolumePrincipled"); vs.inputs["Density"].default_value = 0.035
vs.inputs["Color"].default_value = (1, 0.75, 0.65, 1); wn.links.new(vs.outputs[0], wn.nodes["World Output"].inputs["Volume"])
if "blase" in shots:  # Larve: Blase, aus der der Kopf herausgestülpt ist
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=48, radius=0.075, location=hp + Vector((0, 0.085, 0.015))); bl = bpy.context.object
    bl.scale = (1, 1.15, 0.85); bpy.ops.object.shade_smooth()
    put(bl, mat("Blase", (0.97, 0.95, 0.9), rough=0.12, sss=0.5, trans=0.0, bump=0.05, scale=20))
if "nahrung" in shots:  # Nährstoffe wandern in die Haut
    m_ = mat("Nahrung", (1, 0.85, 0.3), emit=((1, 0.8, 0.3), 6)); rr = random.Random(4); p0 = path(2.5)
    for k in range(220):
        d = Vector((rr.uniform(-1, 1), rr.uniform(-0.4, 0.4), rr.uniform(-0.2, 1))).normalized() * rr.uniform(0.03, 0.35)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=rr.uniform(0.002, 0.006), location=p0 + d); put(bpy.context.object, m_)
CAMS = {
    "kopf": lambda: (hp + Vector((0.12, -0.2, 0.26)), hp + Vector((0, 0.07, -0.01)), 45, 5.6),
    "blase": lambda: (hp + Vector((0.16, -0.24, 0.22)), hp + Vector((0, 0.06, 0.0)), 45, 5.6),
    "napf": lambda: (hp + Vector((0.05, -0.11, 0.08)), hp + Vector((0, -0.02, 0)), 70, 4.0),
    "woche": lambda: (hp + Vector((0.32, 0.22, 0.14)), hp + Vector((0, 0.3, -0.02)), 40, 5.6),
    "nahrung": lambda: (path(2.5) + Vector((0.22, -0.22, 0.16)), path(2.5), 45, 5.6),
    "tunnel": lambda: (Vector((0.4, 1.4, FLOOR + 0.5)), Vector((0.0, 6.5, FLOOR + 0.05)), 22, 5.6),
    "glieder": lambda: (path(8.5) + Vector((0.42, -0.1, 0.22)), path(8.5), 35, 5.6),
    "eier": lambda: (path(L - 0.45) + Vector((0.2, -0.28, 0.22)), path(L - 0.35), 45, 5.6),
    "front": lambda: (hp + Vector((0.0, -0.18, 0.11)), hp + Vector((0, 0, -0.01)), 60, 4.0),
    "eier2": lambda: (path(L - 0.6) + Vector((0.07, -0.09, 0.11)), path(L - 0.6), 60, 4.0),
    "kriechen": lambda: (path(L + 0.16) + Vector((0.14, 0.1, 0.07)), path(L + 0.16), 50, 4.0),
    "abloesen": lambda: (path(L) + Vector((0.3, -0.35, 0.25)), path(L + 0.08), 40, 5.6),
}
for shot in shots:
    loc, look, lens, fs = CAMS[shot](); loc, look = Vector(loc), Vector(look)
    c = cam(loc, look, lens, fs, focus=(look - loc).length)
    sp = light("SPOT", loc + Vector((0.06, 0.0, 0.1)), min(250, max(4, 45 * (look - loc).length ** 2)), (1, 0.93, 0.86), 0.06, look=look, spot=math.radians(80))
    t0 = time.time(); render(os.path.join(os.path.dirname(os.path.abspath(__file__)), f"../shots/{os.environ.get('TAG', '')}{shot}.png")); print(shot, "render s", round(time.time() - t0))
    bpy.data.objects.remove(sp); bpy.data.objects.remove(c)
