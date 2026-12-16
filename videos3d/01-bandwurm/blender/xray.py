# Röntgen-Schnittbild: MPFB-Figur mit gläsernem Körper, Magen, Dünndarm, Dickdarm und Bandwurm darin.
# Aufruf: python xray.py [w h samples]
import sys, os, math, time; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."))
from lib import *
from mathutils import noise
W, H, S = (int(a) for a in (sys.argv[1:4] or (1080, 1920, 64)))
setup(W, H, S); world((0.012, 0.02, 0.035), 1.0)

b, arm = human(gender=1.0, age=0.45, muscle=0.55, weight=0.45, skin="young_caucasian_male", hair="short02", brow="eyebrow001", clothes=())
bpy.context.view_layer.update()
bb = [b.matrix_world @ Vector(c) for c in b.bound_box]; zmin = min(v.z for v in bb); zmax = max(v.z for v in bb); Hh = zmax - zmin
print("höhe", round(Hh, 3))
Z = lambda f: zmin + f * Hh   # Höhe als Anteil der Körpergröße

# Gläserner Körper: Fresnel-Rand leuchtet bläulich, Mitte fast durchsichtig
xm = bpy.data.materials.new("Roentgen"); xm.use_nodes = True; xm.surface_render_method = "BLENDED"; xm.use_backface_culling = True
nt = xm.node_tree; nt.nodes.clear()
out = nt.nodes.new("ShaderNodeOutputMaterial"); lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.35
tr = nt.nodes.new("ShaderNodeBsdfTransparent"); em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (0.35, 0.65, 1.0, 1); em.inputs["Strength"].default_value = 1.6
gl = nt.nodes.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = 0.15
ad = nt.nodes.new("ShaderNodeAddShader"); mx = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(em.outputs[0], ad.inputs[0]); nt.links.new(gl.outputs[0], ad.inputs[1])
nt.links.new(lw.outputs["Facing"], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(ad.outputs[0], mx.inputs[2])
nt.links.new(mx.outputs[0], out.inputs[0])
for o in list(bpy.data.objects):
    if o.type == "MESH" and o.parent == arm:
        if o == b: put(o, xm)
        else: o.hide_render = True   # Haare, Augen usw. stören im Röntgenbild

# Organe (Person schaut nach -Y; ihre linke Seite = +X)
org = lambda name, col, a=1.0: mat(name, col, rough=0.3, sss=0.5, bump=0.15, scale=30, alpha=a)
cy = -0.02
gut = org("Duenndarm", (0.85, 0.35, 0.32), 0.55); gut.surface_render_method = "BLENDED"
colon = org("Dickdarm", (0.75, 0.42, 0.32), 0.6); colon.surface_render_method = "BLENDED"
stom = org("Magen", (0.8, 0.3, 0.3), 0.6); stom.surface_render_method = "BLENDED"
# Dünndarm: dichte Schlingen in der Bauchmitte (geglättete 3D-Rauschbahn in einer Ellipsoid-Box)
pts = []
for i in range(3000):  # verknäulte Schlingen: hochfrequentes 3D-Rauschen in einer flachen Box
    t = i / 2999; nv = noise.noise_vector(Vector((t * 34, 1.3, 2.7))); nw = noise.noise_vector(Vector((t * 7, 5.1, 0.4)))
    pts.append(Vector((0.15 * nv.x + 0.06 * nw.x, cy + 0.022 * nv.y, Z(0.55) + 0.11 * nv.z + 0.045 * nw.z)))
put(tube("Duenndarm", pts, 0.0105, 14), gut)
# Dickdarm: Rahmen (rechts hoch, quer, links runter)
cpts = [Vector((-0.085, cy, Z(0.5))), Vector((-0.095, cy, Z(0.6))), Vector((-0.07, cy - 0.01, Z(0.635))), Vector((0.0, cy - 0.02, Z(0.625))),
        Vector((0.075, cy - 0.01, Z(0.635))), Vector((0.095, cy, Z(0.6))), Vector((0.09, cy, Z(0.5))), Vector((0.03, cy, Z(0.47)))]
from mathutils import geometry
sm = []
for i in range(len(cpts) - 1):
    a, bq = cpts[i], cpts[i + 1]; m0 = cpts[max(0, i - 1)]; m1 = cpts[min(len(cpts) - 1, i + 2)]
    sm += geometry.interpolate_bezier(a, a + (bq - m0) / 6, bq - (m1 - a) / 6, bq, 24)[:-1]
put(tube("Dickdarm", sm, lambda v: 0.019 * (1 + 0.15 * math.sin(v * 140)), 16), colon)
# Magen + Speiseröhre
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=0.06, location=(0.04, cy, Z(0.68))); st = bpy.context.object
st.scale = (1.0, 0.65, 0.75); st.rotation_euler = (0, math.radians(-35), 0); bpy.ops.object.shade_smooth(); put(st, stom)
oes = [Vector((0.0, cy + 0.02, Z(0.86))).lerp(Vector((0.03, cy, Z(0.71))), k / 30) for k in range(31)]
put(tube("Speiseroehre", oes, 0.007, 12), stom)

# Bandwurm im Dünndarm: flaches, leuchtend-weißes Band entlang der Darmbahn; je Wachstumsstufe eine Länge
worm = mat("Wurm", (0.96, 0.9, 0.75), rough=0.35, sss=0.5, emit=((1, 0.95, 0.85), 1.5))
glow = mat("Leuchten", (1, 0.95, 0.8), emit=((1, 0.9, 0.6), 8))
def worm_of(frac, name, wide=1.0):
    n = max(12, int(2500 * frac)); w = pts[200:200 + n]
    return put(tube(name, w, lambda v: (0.0015 + 0.0045 * min(1, v * frac * 3)) * wide, 10, flat=0.35), worm)
worms = {k: worm_of(f, "Wurm" + k, wd) for k, f, wd in (("w", 0.03, 1), ("m", 0.3, 1), ("v", 1.0, 1), ("j", 1.0, 1.35))}
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=0.009); bite = bpy.context.object; put(bite, glow)
bpy.ops.mesh.primitive_cube_add(size=0.012); seg = bpy.context.object; seg.scale = (1, 0.5, 0.25); put(seg, glow)
light("AREA", (0.6, -0.6, Z(0.75)), 25, (1, 0.85, 0.7), 1.0, look=(0, 0, Z(0.58)))
light("AREA", (-0.5, 0.6, Z(0.9)), 40, (0.5, 0.7, 1.0), 1.5, look=(0, 0, Z(0.6)))
# Shot: (Kamera-Ort, Blickpunkt, Brennweite, Wurm, Bissen-Ort, Glied-Ort)
SH = {
    "x_hook": ((0.22, -0.7, Z(0.6)), (0.0, cy, Z(0.585)), 50, "v", None, None),
    "x_speise": ((0.18, -0.55, Z(0.8)), (0.01, cy, Z(0.77)), 50, None, (0.012, cy + 0.012, Z(0.79)), None),
    "x_magen": ((0.2, -0.5, Z(0.7)), (0.04, cy, Z(0.68)), 50, None, (0.035, cy, Z(0.675)), None),
    "x_woche": ((0.15, -0.48, Z(0.57)), (0.0, cy, Z(0.56)), 50, "w", None, None),
    "x_monat": ((0.2, -0.62, Z(0.58)), (0.0, cy, Z(0.57)), 50, "m", None, None),
    "x_glied": ((-0.25, -0.6, Z(0.5)), (-0.02, cy, Z(0.52)), 50, "v", None, (0.07, cy - 0.01, Z(0.49))),
    "x_jahre": ((-0.45, -0.55, Z(0.62)), (0.0, cy, Z(0.56)), 45, "j", None, None),
}
only = sys.argv[4].split(",") if len(sys.argv) > 4 else list(SH)
for name in only:
    loc, look, lens, wk, bl, sg = SH[name]
    for k, o in worms.items(): o.hide_render = (k != wk)
    bite.hide_render = bl is None; seg.hide_render = sg is None
    if bl: bite.location = bl
    if sg: seg.location = sg
    c = cam(loc, look, lens, 11.0); c.data.dof.use_dof = False
    ANIM_HOOKS.clear(); bite.animation_data_clear(); seg.animation_data_clear()
    def slide(o, a, b):  # Objekt gleitet während der Einstellung von a nach b (Bissen in den Magen, Glied nach unten)
        def h(F):
            o.location = a; o.keyframe_insert("location", frame=1); o.location = b; o.keyframe_insert("location", frame=F)
        ANIM_HOOKS.append(h)
    if name == "x_speise": slide(bite, Vector(bl), Vector(SH["x_magen"][4]))
    if name == "x_glied": slide(seg, Vector(sg), Vector(sg) + Vector((0.0, 0, -0.06)))
    t0 = time.time(); render(os.path.join(os.path.dirname(os.path.abspath(__file__)), f"../shots/{name}.png")); print(name, "render s", round(time.time() - t0))
    bpy.data.objects.remove(c)
