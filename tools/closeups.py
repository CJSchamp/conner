"""Renders the close-ups in img/close/ with Blender (pip install bpy). Everything is modelled here in code.
python tools/closeups.py <out folder> <full|draft> [names...]"""
import bpy, sys, math, random
import numpy as np
from mathutils import Vector, noise, Matrix
out, mode, names = sys.argv[1], sys.argv[2], sys.argv[3:]
D = bpy.data; pi = math.pi

# ---------- materials ----------
def mat(name, color=(.5, .5, .5), rough=.5, metal=0, sss=0, sssc=None, coat=0, trans=0, ior=1.45, sheen=0, emit=0, bump=None, vary=None):
    m = D.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = (*color, 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['IOR'].default_value = ior
    I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .04; I['Transmission Weight'].default_value = trans; I['Sheen Weight'].default_value = sheen
    if sss: I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = sssc or (.3, .12, .08); I['Subsurface Scale'].default_value = .3
    if emit: I['Emission Color'].default_value = (*color, 1); I['Emission Strength'].default_value = emit
    c = n.new('ShaderNodeTexCoord')
    if bump:
        prev = None
        for scale, dist, detail in bump:
            t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = detail; l.new(c.outputs['Object'], t.inputs['Vector'])
            u = n.new('ShaderNodeBump'); u.inputs['Distance'].default_value = dist; u.inputs['Strength'].default_value = 1; l.new(t.outputs['Fac'], u.inputs['Height'])
            if prev: l.new(prev.outputs['Normal'], u.inputs['Normal'])
            prev = u
        l.new(prev.outputs['Normal'], I['Normal'])
    if vary: # [scale, color, color, ...]
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = vary[0]; t.inputs['Detail'].default_value = 9; l.new(c.outputs['Object'], t.inputs['Vector']); r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; cs = vary[1:]
        e[0].position = .32; e[0].color = (*cs[0], 1); e[1].position = .68; e[1].color = (*cs[-1], 1)
        for i, q in enumerate(cs[1:-1]): x = e.new(.32 + .36 * (i + 1) / (len(cs) - 1)); x.color = (*q, 1)
        l.new(t.outputs['Fac'], r.inputs['Fac']); l.new(r.outputs['Color'], I['Base Color'])
    return m
def hairmat(name, color, rough=.35):
    m = D.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); h = n.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'COLOR'
    h.inputs['Color'].default_value = (*color, 1); h.inputs['Roughness'].default_value = rough; h.inputs['Radial Roughness'].default_value = .5
    for k in ('Random Roughness', 'Random Color'):
        if k in h.inputs: h.inputs[k].default_value = .3
    l.new(h.outputs[0], o.inputs['Surface']); return m
def eyemat(name, iris=(.12, .3, .1), pupil=.24, ir=.52, veins=.35, white=(.86, .82, .76)):
    """An eye that looks along its own -Y."""
    m = mat(name, rough=.12, coat=1, sss=.15); n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; c = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); l.new(c.outputs['Object'], s.inputs[0])
    a = n.new('ShaderNodeMath'); a.operation = 'ARCCOSINE'; neg = n.new('ShaderNodeMath'); neg.operation = 'MULTIPLY'; neg.inputs[1].default_value = -1; l.new(s.outputs['Y'], neg.inputs[0]); l.new(neg.outputs[0], a.inputs[0])
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (0, 0, 0, 1); e[1].position = 1; e[1].color = (white[0] * .9, white[1] * .62, white[2] * .55, 1)
    for p, k in [(pupil, (0, 0, 0)), (pupil + .02, tuple(x * .55 for x in iris)), ((pupil + ir) / 2, tuple(min(1, x * 2.2) for x in iris)), (ir - .03, tuple(x * .5 for x in iris)), (ir + .015, white), (ir + .25, white)]: q = e.new(p); q.color = (*k, 1)
    l.new(a.outputs[0], r.inputs['Fac'])
    v = n.new('ShaderNodeTexNoise'); v.inputs['Scale'].default_value = 3.2; v.inputs['Detail'].default_value = 7; v.inputs['Distortion'].default_value = 1.6; l.new(c.outputs['Object'], v.inputs['Vector']); vr = n.new('ShaderNodeValToRGB'); q = vr.color_ramp.elements; q[0].position = .485; q[0].color = (0, 0, 0, 1); q[1].position = .515; q[1].color = (0, 0, 0, 1); w = q.new(.5); w.color = (1, 1, 1, 1); l.new(v.outputs['Fac'], vr.inputs['Fac'])
    lim = n.new('ShaderNodeMapRange'); lim.inputs['From Min'].default_value = ir; lim.inputs['From Max'].default_value = ir + .5; lim.inputs['To Max'].default_value = veins; l.new(a.outputs[0], lim.inputs['Value']); mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; l.new(vr.outputs['Color'], mu.inputs[0]); l.new(lim.outputs[0], mu.inputs[1])
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(mu.outputs[0], mx.inputs['Factor']); l.new(r.outputs['Color'], mx.inputs[6]); mx.inputs[7].default_value = (.55, .02, .02, 1); l.new(mx.outputs[2], b.inputs['Base Color']); return m
WATER = lambda: mat('water', (.92, .97, 1), .02, trans=1, ior=1.33)

# ---------- shapes ----------
def link(o, m=None):
    if o.name not in bpy.context.scene.collection.all_objects: bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.clear(); o.data.materials.append(m)
    return o
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
    return o
def ball(p, r, m=None, seg=48, scale=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=p, rotation=rot); o = bpy.context.object; r = (r,) * 3 if isinstance(r, (int, float)) else r; o.scale = [a * b for a, b in zip(r, scale)]; smooth(o); return link(o, m)
def cyl(p, r, h, m=None, rot=(0, 0, 0), r2=None, bev=.02, v=96):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=p, rotation=rot); o = bpy.context.object; 
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 4; b.limit_method = 'ANGLE'
    smooth(o); return link(o, m)
def box(p, s, m=None, rot=(0, 0, 0), bev=.05, seg=5):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg
    smooth(o); return link(o, m)
def tube(pts, r, m=None, closed=False, radii=None, res=12):
    c = D.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res // 2; c.use_fill_caps = True; s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = closed; s.use_smooth = True
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = radii[i] if radii else 1
    o = D.objects.new('t', c); return link(o, m)
def lathe(prof, m=None, p=(0, 0, 0), rot=(0, 0, 0), n=128): # prof: [(radius, height)]
    v, f = [], []
    for r, z in prof: v += [(r * math.cos(a), r * math.sin(a), z) for a in np.linspace(0, 2 * pi, n, endpoint=False)]
    for i in range(len(prof) - 1): f += [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for j in range(n)]
    me = D.meshes.new('l'); me.from_pydata(v, [], f); me.update(); o = D.objects.new('l', me); o.location = p; o.rotation_euler = rot; smooth(o); return link(o, m)
def bake(o): # apply the modifiers
    bpy.context.view_layer.update(); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = D.meshes.new_from_object(e); m = list(o.data.materials); o.modifiers.clear(); o.data = me
    if not me.materials: [me.materials.append(x) for x in m]
    return smooth(o)
def blend(parts, voxel=.045, relax=6, m=None): # melt several shapes into one
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = relax; bake(o); return link(o, m)
def rough(o, amp, scale, seed=0, layers=4): # push the surface about
    for v in o.data.vertices: p = Vector(v.co); v.co = p + v.normal * amp * noise.fractal(p * scale + Vector((seed, seed * 2, 0)), 1, 2, layers, noise_basis='PERLIN_NEW')
    o.data.update(); return o
def dense(p, r, m, sub=6, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=p); o = bpy.context.object; o.scale = scale; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); smooth(o); return link(o, m)
def fur(o, n, length, m, radius=.004, droop=.5, mess=.35, comb=None, skip=None, curl=0, seed=1, k=7):
    """Hair on a mesh. comb: direction to lie in. skip(p): True where there should be none."""
    rs = np.random.RandomState(seed); bpy.context.view_layer.update(); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); me.calc_loop_triangles(); M = np.array(o.matrix_world)
    V = np.array([v.co[:] for v in me.vertices]) @ M[:3, :3].T + M[:3, 3]; T = np.array([t.vertices[:] for t in me.loop_triangles]); a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; N = np.cross(b - a, c - a); A = np.linalg.norm(N, axis=1); N = N / np.maximum(A, 1e-9)[:, None]
    i = rs.choice(len(T), n, p=A / A.sum()); u, v = rs.rand(n), rs.rand(n); q = u + v > 1; u[q], v[q] = 1 - u[q], 1 - v[q]; P = a[i] + (b[i] - a[i]) * u[:, None] + (c[i] - a[i]) * v[:, None]; Q = N[i]
    if skip: keep = np.array([not skip(x) for x in P]); P, Q = P[keep], Q[keep]
    n = len(P); d = Q + rs.normal(size=(n, 3)) * mess
    if comb is not None: d = d * .55 + np.array(comb(P) if callable(comb) else comb) 
    d /= np.linalg.norm(d, axis=1)[:, None]; L = length * rs.uniform(.55, 1.15, n)[:, None]; pts = np.zeros((n, k, 3)); w = rs.normal(size=(n, 3)); w2 = rs.normal(size=(n, 3)); ph = rs.rand(n)[:, None] * 6
    for j in range(k): t = j / (k - 1); pts[:, j] = P + d * L * t + np.array([0, 0, -1]) * L * droop * t * t + (np.sin(t * 9 + ph) * w + np.cos(t * 7 + ph) * w2) * L * curl * t
    h = D.hair_curves.new('fur'); h.add_curves([k] * n); h.position_data.foreach_set('vector', pts.astype(np.float32).ravel()); rad = np.tile(np.linspace(1, .25, k) * radius, n).astype(np.float32); at = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); at.data.foreach_set('value', rad)
    f = D.objects.new('fur', h); bpy.context.scene.collection.objects.link(f); h.materials.append(m); return f
def eye(p, r, look=(0, -1, 0), m=None, lid=None, droop=.35, tilt=0):
    q = Vector(look).normalized().to_track_quat('-Y', 'Z'); o = ball(p, r, m or eyemat('eye'), 64); o.rotation_euler = q.to_euler()
    if lid: # the top half of a slightly larger ball, tipped forward for a heavy, sad eyelid
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=48, location=p); h = bpy.context.object; me = h.data; import bmesh; b = bmesh.new(); b.from_mesh(me); bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.z < 0], context='VERTS'); b.to_mesh(me); h.scale = (r * 1.09,) * 3; h.rotation_euler = (-droop, tilt, 0); s = h.modifiers.new('s', 'SOLIDIFY'); s.thickness = .07; s.offset = 0; smooth(h); link(h, lid)
    return o
def tear(p, r, long=1.6): # a hanging drop
    prof = [(0, -1)] + [(math.sin(t) * (1 - max(0, -math.cos(t)) * 0) * (1 if t < pi / 2 else max(0, 1 - (t - pi / 2) / (pi / 2)) ** .8 * 1), -math.cos(t) if t < pi / 2 else (t - pi / 2) / (pi / 2) * long) for t in np.linspace(.08, pi - .02, 26)]
    return lathe([(a * r, b * r) for a, b in prof], WATER(), p, n=40)

# ---------- the studio ----------
def studio(bg=(.012, .008, .02), key=(1, .86, .68), rim=(.35, .5, 1), kp=520, rp=700, fill=60, floor=None, floorz=-1.35, h=3.6, tilt=0, spot=None, cam=(0, -9, .35), aim=(0, 0, 0)):
    s = bpy.context.scene; w = s.world = D.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*bg, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1
    def area(p, c, e, size, to=(0, 0, 0)):
        l = D.lights.new('a', 'AREA'); l.energy = e; l.color = c; l.size = size; o = D.objects.new('a', l); o.location = p; o.rotation_euler = (Vector(to) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o); return o
    area((-3.4, -4.2, 4.2), key, kp, 2.2); area((4, 2.6, 2.6), rim, rp, 1.6); area((-4, 3, 1), (1, .35, .5), rp * .45, 1.4); area((2.5, -6, -.5), (1, .9, .85), fill, 4)
    if spot: l = D.lights.new('s', 'SPOT'); l.energy = spot; l.spot_size = .5; l.spot_blend = .6; l.color = (1, .93, .78); o = D.objects.new('s', l); o.location = (0, -.6, 7); o.rotation_euler = (Vector((0, 0, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o)
    if floor: bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, floorz)); link(bpy.context.object, floor)
    c = D.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.sensor_height = 24; o = D.objects.new('c', c); o.location = cam; dist = (Vector(cam) - Vector(aim)).length; c.lens = 24 * dist / h; o.rotation_euler = (Vector(aim) - Vector(cam)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o); s.camera = o; c.dof.use_dof = True; c.dof.focus_distance = dist - .9; c.dof.aperture_fstop = 1.1
def velvet(z=-.75, w=1.75): # a cushion, for treasures
    o = dense((0, 0, z), 1, mat('velvet', (.23, .006, .025), .85, sheen=1, bump=[(5, .05, 3), (160, .004, 2)]), 6)
    for v in o.data.vertices:
        x, y, q = v.co; p = 3.2; f = (abs(x) ** p + abs(y) ** p + 1e-9) ** (1 / p); r = math.hypot(x, y); g = r / f if f > 1e-6 else 1; corner = max(0, abs(x * y) / (r * r + 1e-6) * 2 - .5)
        v.co = Vector((x * g * w * .62, y * g * w * .55, q * .5 * (1 - corner * .35))); v.co.z -= .16 * math.exp(-(v.co.x ** 2 + v.co.y ** 2) * 1.6) * (q > 0); v.co += Vector((0, 0, 1)) * .03 * noise.noise(Vector((x * 5, y * 5, q * 3)))
    o.data.update(); gold = mat('gold', (1, .62, .18), .22, 1, bump=[(60, .01, 2)])
    P = [(math.copysign(abs(math.cos(t)) ** .62, math.cos(t)) * w * .635, math.copysign(abs(math.sin(t)) ** .62, math.sin(t)) * w * .565, z - .02) for t in np.linspace(0, 2 * pi, 160, endpoint=False)]; tube(P, .035, gold, True)
    for sx in (-1, 1): ball((sx * w * .54, -w * .47, z - .04), .085, gold); fur(cyl((sx * w * .55, -w * .5, z - .2), .05, .12, gold), 900, .36, hairmat('tassel', (.8, .45, .1)), .007, 1.2, .1, (0, 0, -1.6))
    return o

# ---------- the pictures ----------
def lint():
    studio(rim=(.6, .5, 1), kp=330, h=3.9); core = rough(dense((0, 0, 0), 1.02, mat('core', (.2, .18, .25), 1), 5, (1.1, .95, 1)), .22, 1.5, 3); f = lambda p: any((p[0] - a) ** 2 + (p[2] - b) ** 2 < c * c and p[1] < 0 for a, b, c in [(-.36, .3, .33), (.38, .27, .38), (0, -.44, .27)])
    fur(core, 60000, .27, hairmat('l1', (.42, .38, .5), .6), .0035, .2, .8, skip=f, curl=.5); fur(core, 7000, .4, hairmat('l2', (.62, .6, .68), .6), .003, .2, 1.1, skip=f, curl=.7, seed=2)
    for i, c in enumerate([(.6, .05, .08), (.08, .3, .55), (.7, .5, .06)]): fur(core, 200, .5, hairmat(f'c{i}', c, .5), .006, .3, 1.3, skip=f, curl=.8, seed=5 + i)
    m = eyemat('e', (.1, .16, .34), .44, .74, .25); lid = mat('lid', (.27, .23, .34), .9, sheen=1)
    eye((-.36, -1.04, .3), .29, (.12, -1, .22), m, lid, .34, -.3); eye((.38, -1.02, .27), .34, (-.1, -1, .22), m, lid, .34, .3)
    for x, z, r in [(-.5, -.12, .075), (-.42, -.42, .05), (.56, -.17, .095), (.5, -.6, .06)]: tear((x, -1.36, z), r)
    for x, z in [(-.36, .055), (.38, -.03)]: ball((x, -1.29, z), .09, WATER(), scale=(2.1, .7, .55))
    tube([(math.cos(t) * .2, -1.32 + abs(math.cos(t)) * .06, -.52 + math.sin(t) * .13) for t in np.linspace(.25, pi - .25, 24)], .035, mat('mouth', (.05, .012, .02), .5))
    b = lathe([(.0, .02), (.12, .02), (.14, .05), (.19, .05), (.2, .02), (.19, -.03), (0, -.03)], mat('button', (.75, .1, .1), .2, coat=1), (.74, -1.12, -.42), (1.2, .1, .5)); 
    for a in range(4): cyl(b.matrix_basis @ Vector((.045 * math.cos(a * pi / 2 + .8), .045 * math.sin(a * pi / 2 + .8), .02)), .017, .02, mat('hole', (.02, 0, 0), 1), (1.2, .1, .5), bev=0)
def rat():
    studio(cam=(0, -9, .7), aim=(0, 0, -.1), h=3.7); skin = mat('skin', (.72, .36, .32), .42, sss=.6, coat=.25, bump=[(24, .02, 4), (90, .006, 3)])
    o = blend([ball((0, .15, .15), (.88, .85, .82)), ball((0, -.45, -.08), (.62, .6, .52)), ball((0, -.95, -.2), (.36, .45, .3)), ball((-.42, -.3, -.2), .5), ball((.42, -.3, -.2), .5), ball((0, .5, -1.3), (1.05, .8, 1))], .05, 12, mat('under', (.16, .1, .07), 1)); 
    f = lambda p: (p[1] < -1.33 and abs(p[2] + .12) < .1) or any((abs(p[0]) - .43) ** 2 + (p[2] - .24) ** 2 < .23 ** 2 for _ in [0]) and p[1] < -.3
    co = lambda P: np.stack([P[:, 0] * .5, .9 + 0 * P[:, 0], -.25 + P[:, 2] * .2], 1); br = hairmat('fur', (.27, .16, .1)); fur(o, 90000, .2, br, .0032, .25, .28, co, f); fur(o, 9000, .3, hairmat('fur2', (.55, .42, .32)), .003, .3, .4, co, f, seed=4)
    for s in (-1, 1):
        e = dense((s * .72, .12, .88), .46, skin, 5, (1, .22, 1)); e.rotation_euler = (-.15, s * .25, s * -.35)
        for v in e.data.vertices: v.co.y += .55 * (v.co.x ** 2 + v.co.z ** 2) * 1 - .06
        fur(e, 2500, .07, br, .0025, .2, .5, seed=7)
        eye((s * .4, -.62, .24), .25, (s * .1, -1, .25), eyemat('e', (.16, .07, .03), .62, .86, .3), mat('lid', (.22, .13, .09), .8), .3, s * .4); ball((s * .4, -.83, .05), .08, WATER(), scale=(1.9, .8, .6)); tear((s * .47, -1.0, -.2), .07); tear((s * .52, -.98, -.52), .05)
        for i in range(7): a = (i - 3) * .17; tube([(s * (.2 + t * 1.25), -1.12 + t * .5, -.2 + math.sin(a) * t * 1.2 - t * t * .25) for t in np.linspace(0, 1, 16)], .006, mat('wh', (.9, .87, .8), .4), radii=list(np.linspace(1, .15, 16)))
        P = blend([ball((s * .24, -1.05, -1.02), (.17, .13, .2))] + [tube([(s * (.24 - .1 * j + .1), -1.15, -.98), (s * (.16 - .11 * j + .1), -1.3, -.9), (s * (.1 - .1 * j + .1), -1.33, -1.02)], .05) for j in range(4)], .018, 5, skin)
    ball((0, -1.4, -.12), (.13, .1, .1), mat('nose', (.75, .25, .27), .18, sss=.5, coat=1, bump=[(50, .012, 3)])); 
    for s in (-1, 1): box((s * .052, -1.2, -.52), (.095, .05, .2), mat('tooth', (.9, .78, .45), .2, sss=.3, coat=.6), (.1, 0, 0), .025)
def spider():
    studio(key=(1, .8, .7), rim=(.6, .4, 1), aim=(0, 0, .2), cam=(0, -9, .55), h=3.7, kp=900, fill=260); u = mat('under', (.012, .01, .014), .6); o = blend([ball((0, 0, 0), (.92, .8, .72)), ball((0, -.5, -.1), (.6, .45, .5)), ball((0, 1.4, .5), (1.2, 1.2, 1.1))], .05, 8, u); E = [(-.23, -.93, .12, .23), (.23, -.93, .12, .23), (-.56, -.78, .26, .16), (.56, -.78, .26, .16), (-.46, -.9, -.12, .1), (.46, -.9, -.12, .1), (-.78, -.6, .08, .1), (.78, -.6, .08, .1)]
    f = lambda p: p[1] < -.2 and any((p[0] - a) ** 2 + (p[2] - c) ** 2 < (r * .95) ** 2 for a, b, c, r in E); dk = hairmat('dk', (.07, .045, .085)); lt = hairmat('lt', (.38, .24, .2)); fur(o, 45000, .24, dk, .004, .2, .5, skip=f); fur(o, 9000, .32, lt, .003, .2, .6, skip=f, seed=3)
    for a, b, c, r in E: ball((a, b, c), r, mat('eye', (.02, .003, .004), .03, coat=1)); ball((a, b - r * .82, c - r * .72), r * .42, WATER(), scale=(1.4, .6, .6))
    for x, y, z, r in [(-.27, -1.22, -.24, .07), (.24, -1.22, -.34, .08), (.5, -1.1, -.4, .055), (-.55, -1.06, -.46, .06)]: tear((x, y, z), r)
    for s in (-1, 1):
        g = ball((s * .17, -.98, -.45), (.14, .15, .27), u, rot=(.2, 0, 0)); fur(g, 2600, .12, lt, .003, .4, .5); tube([(s * .17, -1.08, -.66), (s * .14, -1.14, -.8), (s * .06, -1.1, -.92)], .045, mat('fang', (.05, .008, .008), .12, coat=1), radii=[1, .7, .1])
        for i in range(4): a = -.35 + i * .33; P = [(s * (.55 + t * 1.55), -.45 + i * .3 - math.sin(t * pi) * .15, -.15 + math.sin(t * pi * .8) * (1.15 - i * .12) - t * t * 1.9) for t in np.linspace(0, 1, 26)]; q = tube(P, .085, u, radii=list(np.linspace(1.2, .5, 26))); bpy.context.view_layer.objects.active = q; q.select_set(True); bpy.ops.object.select_all(action='DESELECT'); q.select_set(True); bpy.ops.object.convert(target='MESH'); fur(q, 5000, .13, dk, .003, .2, .6, seed=i); fur(q, 900, .16, lt, .003, .2, .6, seed=i + 9)
    # a very small party hat
    c = D.materials.new('hat'); c = mat('hat', (.05, .5, .6), .45, coat=.4); n, l = c.node_tree.nodes, c.node_tree.links; tc = n.new('ShaderNodeTexCoord'); w = n.new('ShaderNodeTexWave'); w.bands_direction = 'DIAGONAL'; w.inputs['Scale'].default_value = 2.2; r = n.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; r.color_ramp.elements[0].color = (.85, .06, .2, 1); r.color_ramp.elements[1].color = (1, .72, .12, 1); r.color_ramp.elements[1].position = .5; l.new(tc.outputs['Object'], w.inputs['Vector']); l.new(w.outputs['Fac'], r.inputs['Fac']); l.new(r.outputs['Color'], n['Principled BSDF'].inputs['Base Color'])
    cyl((.12, -.2, 1.13), .36, .85, c, (.08, .16, 0), .02, 0); fur(ball((.19, -.23, 1.6), .06, u), 2600, .14, hairmat('pom', (.9, .85, .7)), .004, 0, .6)
def eyeball():
    studio(rim=(.4, .7, 1), floor=mat('floor', (.05, .06, .09), .12, coat=.6, bump=[(3, .02, 3)]), floorz=-1.12, h=3.5, cam=(0, -9, 1), aim=(0, 0, -.05)); eye((0, 0, 0), 1.12, (.12, -1, .1), eyemat('big', (.06, .22, .32), .2, .5, 1.5, (.88, .84, .76)))
    ne = tube([(0, .9, -.3), (.3, 1.6, -.9), (.9, 1.8, -1), (1.6, 1.3, -1.02)], .16, mat('nerve', (.5, .05, .05), .2, sss=.4, coat=1, bump=[(20, .04, 3)])); film = mat('film', (1, 1, 1), .02, trans=1, ior=1.12); film.node_tree.nodes['Principled BSDF'].inputs['Thin Film Thickness'].default_value = 420; rs = random.Random(4); placed = []
    for i in range(420): # suds, piled on top and round the bottom
        if i < 230: a, t = rs.uniform(-pi, pi), abs(rs.gauss(0, .36)); p = Vector((math.sin(t) * math.cos(a), math.sin(t) * math.sin(a) - .12, math.cos(t))) * 1.17; r = rs.uniform(.03, .15)
        else: a = rs.uniform(-pi, pi); d = 1.1 + abs(rs.gauss(0, .25)); r = rs.uniform(.03, .15); p = Vector((math.cos(a) * d, math.sin(a) * d * .8, -1.12 + r * .7))
        if all((p - q).length > (r + s) * .72 for q, s in placed): placed.append((p, r)); ball(p, r, film, 24)
    box((.95, -1.05, -.98), (.62, .36, .24), mat('soap', (.95, .5, .62), .3, sss=.6, coat=.7), (0, 0, .4), .09, 8); tear((-.35, -1.12, -.62), .08); ball((-.35, -1.0, -.42), .05, WATER())
def ghost(tint=(.82, .82, .86), bill=False):
    studio(key=(1, .9, .75), rim=(.4, .6, 1), rp=520, h=4, floor=mat('wood', (.07, .035, .02), .35, bump=[(9, .02, 5)]), floorz=-1.5, cam=(0, -9, .5), aim=(0, 0, -.1)); head = ball((0, 0, .45), (.62, .62, .72)); arm = [ball((s * .72, -.2, -.38), .2) for s in (-1, 1)]; body = cyl((0, 0, -.6), .55, 1.8, r2=.42); fl = D.objects.get('Plane')
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=170, y_subdivisions=170, size=4.5, location=(0, 0, 1.35)); c = bpy.context.object; c.rotation_euler = (0, 0, .5)
    for o in [head, body, fl, *arm]: k = o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = .02; o.collision.cloth_friction = 12
    k = c.modifiers.new('cloth', 'CLOTH'); k.settings.quality = 8; k.settings.mass = .25; k.settings.tension_stiffness = 12; k.settings.bending_stiffness = .12; k.collision_settings.use_self_collision = True; k.collision_settings.self_distance_min = .012; k.collision_settings.distance_min = .012; k.point_cache.frame_end = 75; s = bpy.context.scene
    for f in range(1, 76): s.frame_set(f); bpy.context.view_layer.update()
    bake(c); bpy.context.view_layer.update(); W = c.matrix_world
    for o in [head, body, *arm]: o.hide_render = True
    m = mat('sheet', tint, .85, sheen=.5, bump=[(420, .003, 2)]); n, l = m.node_tree.nodes, m.node_tree.links; at = n.new('ShaderNodeAttribute'); at.attribute_name = 'hole'; tr = n.new('ShaderNodeMix'); tr.data_type = 'RGBA'; tr.inputs[6].default_value = (*tint, 1); tr.inputs[7].default_value = (.002, .002, .003, 1); rm = n.new('ShaderNodeMapRange'); rm.inputs['From Min'].default_value = .47; rm.inputs['From Max'].default_value = .53; l.new(at.outputs['Fac'], rm.inputs['Value']); l.new(rm.outputs[0], tr.inputs['Factor']); l.new(tr.outputs[2], n['Principled BSDF'].inputs['Base Color'])
    a = c.data.attributes.new('hole', 'FLOAT', 'POINT')
    for i, v in enumerate(c.data.vertices): p = W @ v.co; q = min(math.hypot((p.x - s * .24) / .13, (p.z - .52 - s * .02) / .18) for s in (-1, 1)); q = min(q, math.hypot(p.x / .1, (p.z - .13) / .07)); a.data[i].value = max(0, min(1, 1.5 - q)) if p.y < 0 else 0
    sub = c.modifiers.new('s', 'SUBSURF'); sub.render_levels = 1; link(c, m)
    if bill: # it has been stamped
        tag((0, -1.42, -.62), 'UNPAID', .27, (1.15, .03, .42), (.12, 0, .1)); [tear((s * .26, -1.0, .2), .06) for s in (-1, 1)]; return
    wax = mat('wax', (.9, .82, .62), .4, sss=.8); cyl((1.02, -1.1, -1.2), .11, .6, wax); f = lathe([(0, 0), (.035, .03), (.045, .08), (.025, .16), (0, .24)], mat('flame', (1, .45, .08), emit=30), (1.02, -1.1, -.87)); L = D.lights.new('p', 'POINT'); L.energy = 40; L.color = (1, .5, .18); L.shadow_soft_size = .1; o = D.objects.new('p', L); o.location = (1.02, -1.25, -.72); s.collection.objects.link(o)
def dryer():
    studio(h=4, aim=(0, 0, 0), cam=(.0, -9, .4), floor=mat('fl', (.1, .13, .16), .15, coat=.5), floorz=-1.62, kp=420); en = mat('enamel', (.78, .77, .72), .22, coat=.8, vary=(2.2, (.8, .79, .74), (.74, .72, .66), (.6, .5, .38)), bump=[(3, .004, 3)]); ch = mat('chrome', (.8, .82, .85), .14, 1); dk = mat('dark', (.015, .012, .02), .7)
    b = box((0, .75, 0), (2.5, 1.9, 3.1), en, bev=.1); k = cyl((0, -.3, -.48), .74, 1.3, rot=(pi / 2, 0, 0), bev=0); q = b.modifiers.new('x', 'BOOLEAN'); q.object = k; q.operation = 'DIFFERENCE'; q.solver = 'EXACT'; k.hide_render = True; cyl((0, .36, -.48), .8, .04, dk, (pi / 2, 0, 0)); 
    bpy.ops.mesh.primitive_torus_add(major_radius=.78, minor_radius=.09, major_segments=96, minor_segments=24, location=(0, -.24, -.48), rotation=(pi / 2, 0, 0)); link(smooth(bpy.context.object), ch); bpy.ops.mesh.primitive_torus_add(major_radius=.66, minor_radius=.06, major_segments=96, minor_segments=24, location=(0, -.2, -.48), rotation=(pi / 2, 0, 0)); link(smooth(bpy.context.object), mat('rubber', (.03, .03, .035), .5))
    for i, (x, z, r, c) in enumerate([(-.3, -.88, .27, (.1, .45, .42)), (.12, -.92, .3, (.7, .12, .14)), (.42, -.78, .24, (.75, .55, .12)), (-.02, -.68, .2, (.75, .73, .7))]): rough(dense((x, .0, z), r, mat(f'cl{i}', c, .95, sheen=.6, bump=[(150, .006, 2)]), 5), .22, 4, i)
    box((0, -.2, 1.2), (2.3, .1, .5), mat('panel', (.13, .11, .16), .3, coat=.5), bev=.04); 
    for s in (-1, 1): eye((s * .43, -.24, .72), .31, (s * -.06, -1, -.12), eyemat('e', (.3, .16, .04), .3, .6, .7), en, .3, s * .4); ball((s * .43, -.5, .47), .1, WATER(), scale=(2.1, .7, .5)); tear((s * .5, -.42, .18), .085, 2.2); tear((s * .56, -.4, -.12 - s * .06), .06, 2.2); cyl((s * .8, -.3, 1.2), .15, .16, ch, (pi / 2, 0, 0)); box((s * .8, -.4, 1.25), (.02, .03, .13), mat('mk', (.9, .1, .08)), bev=0)
    t = D.curves.new('tx', 'FONT'); t.body = 'NORMAL'; t.size = .19; t.align_x = 'CENTER'; t.align_y = 'CENTER'; t.extrude = .004; o = D.objects.new('tx', t); o.location = (0, -.26, 1.2); o.rotation_euler = (pi / 2, 0, 0); link(o, mat('led', (1, .3, .08), emit=6)); w = dense((.05, -1.3, -1.62), 1, WATER(), 5, (1.25, .7, .05)); rough(w, .12, 1.2, 2, 2)
def brick():
    studio(spot=900, kp=260, cam=(0, -9, 3), aim=(0, 0, -.45), h=3.5); velvet(); o = box((0, 0, 0), (1.75, .84, .56), bev=.03); o.modifiers.clear(); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .016; bake(o)
    for v in o.data.vertices:
        p = v.co.copy(); e = noise.fractal(p * 2.4, 1, 2, 5); g = noise.fractal(p * 14, 1, 2, 3); near = sum(1 for a, b in zip(p, (.875, .42, .28)) if b - abs(a) < .05); v.co = p + v.normal * (.014 * e + .008 * g - (.05 * max(0, e) if near > 1 else 0) - (.03 if noise.noise(p * 9) > .52 else 0))
    o.data.update(); link(o, mat('clay', (.45, .1, .05), .9, vary=(4, (.24, .045, .03), (.46, .12, .06), (.55, .18, .09), (.62, .38, .28)), bump=[(60, .012, 6), (220, .004, 3)])); o.location = (0, -.05, -.05); o.rotation_euler = (.0, -.03, .42)
def spoon():
    studio(spot=700, kp=700, fill=120, cam=(0, -9, 3.4), aim=(0, 0, -.5), h=3.4); velvet(); m = mat('silver', (.88, .87, .85), .09, 1, bump=[(3, .004, 3)]); n = 90; k = 24; V, F = [], []
    for i in range(n):
        t = i / (n - 1); x = -1.25 + t * 2.5; b = max(0, (t - .62) / .38); w = (.43 * math.sqrt(max(0, 1 - ((b - .52) / .52) ** 2)) if b > 0 else 0); w = max(w, .055 + .07 * max(0, 1 - t * 5) + (.0 if b < .2 else -.2 * b)); dip = .25 * math.sin(min(1, b) * pi) ** .8 if b > 0 else 0; z = .5 * math.exp(-((t - .38) / .1) ** 2) + .02
        for j in range(k): q = j / (k - 1) * 2 - 1; V.append((x, q * max(.004, w), z - dip * (1 - q * q) + .09 * b))
    for i in range(n - 1): F += [(i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j) for j in range(k - 1)]
    me = D.meshes.new('s'); me.from_pydata(V, [], F); o = D.objects.new('s', me); smooth(o); link(o, m); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .035; u = o.modifiers.new('u', 'SUBSURF'); u.render_levels = 2; o.location = (0, -.1, -.3); o.rotation_euler = (.1, 0, .85)
def pretzel():
    studio(spot=800, kp=420, cam=(0, -9, 2.2), aim=(0, 0, -.1), h=3.9, key=(1, .8, .55)); velvet(-1.05); P, R = [], []
    for t in np.linspace(0, 1, 150): # the classic bow
        u = (t - .5) * 2; s = 1 if u > 0 else -1; a = abs(u); 
        if a < .62: g = a / .62; an = -pi / 2 + g * pi * .9; x = .98 * math.cos(an) * (1 - .1 * g); z = .72 * math.sin(an) + .12 * g
        else: g = (a - .62) / .38; x0 = .98 * math.cos(-pi / 2 + pi * .9) * .9; z0 = .72 * math.sin(-pi / 2 + pi * .9) + .12; x = x0 + (-.6 - x0) * g; z = z0 + (-.5 - z0) * g
        P.append((x * s, -.2 * math.sin(max(0, (a - .62) / .38) * pi) * (1 if s > 0 else -.5) - .24 * max(0, (a - .82) / .18), z)); R.append(1.12 - .42 * a ** 2)
    def sm(P): return [P[0]] + [tuple((P[i - 1][k] + P[i][k] * 2 + P[i + 1][k]) / 4 for k in range(3)) for i in range(1, len(P) - 1)] + [P[-1]]
    for _ in range(12): P = sm(P)
    c = mat('crust', (.35, .12, .03), .34, sss=.1, coat=.55, vary=(2.6, (.16, .04, .01), (.36, .13, .03), (.5, .22, .06), (.75, .5, .24)), bump=[(7, .03, 6), (60, .005, 4)]); t = tube(P, .2, c, radii=R, res=24); bpy.ops.object.select_all(action='DESELECT'); t.select_set(True); bpy.context.view_layer.objects.active = t; bpy.ops.object.convert(target='MESH'); o = bpy.context.object; rough(o, .02, 3, 2); o.location = (0, -.05, .22); o.rotation_euler = (-.22, 0, 0); bpy.context.view_layer.update(); rs = random.Random(3); sl = mat('salt', (.95, .95, .95), .15, sss=.5, trans=.4); vs = [v for v in o.data.vertices if v.normal.y < -.35]
    for v in rs.sample(vs, min(150, len(vs))): p = o.matrix_world @ (v.co + v.normal * .015); r = rs.uniform(.025, .062); box(p, (r, r * rs.uniform(.7, 1.2), r), sl, (rs.random() * 3, rs.random() * 3, rs.random() * 3), .008, 2)
def plunger():
    studio(spot=9000, kp=160, rp=420, rim=(.5, .7, 1), h=5, aim=(0, 0, .55), cam=(0, -9, .7)); s = rough(dense((0, .1, -1.55), 1, mat('rock', (.2, .2, .22), .85, vary=(3, (.09, .09, .1), (.2, .2, .22), (.3, .3, .3), (.1, .14, .07)), bump=[(7, .08, 8), (50, .01, 4)]), 6, (1.5, 1, .95)), .4, 1.5, 9, 6)
    rb = mat('rubber', (.42, .05, .025), .36, coat=.35, bump=[(14, .008, 5)]); wd = mat('wood', (.4, .2, .08), .4, coat=.4, vary=(5, (.28, .12, .04), (.45, .24, .1), (.55, .32, .15)), bump=[(12, .01, 6)]); lathe([(0, .52), (.12, .54), (.17, .5), (.18, .36), (.22, .3), (.42, .22), (.58, .05), (.64, -.15), (.655, -.3), (.7, -.34), (.69, -.38), (.6, -.38), (.58, -.3), (0, -.3)], rb, (0, -.1, -.5)); cyl((0, -.1, 1.1), .085, 2.3, wd, bev=.04); ball((0, -.1, 2.25), .115, wd)
    v = D.materials.new('air'); v.use_nodes = True; n, l = v.node_tree.nodes, v.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); q = n.new('ShaderNodeVolumeScatter'); q.inputs['Density'].default_value = .035; q.inputs['Anisotropy'].default_value = .3; l.new(q.outputs[0], o.inputs['Volume']); box((0, 1, 1), (9, 6, 9), v, bev=0); rs = random.Random(2)
    for _ in range(70): ball((rs.uniform(-1.2, 1.2), rs.uniform(-1.5, .8), rs.uniform(-.6, 2.9)), rs.uniform(.003, .009), mat('mote', (1, .8, .4), emit=9), 8)
def cheese():
    studio(kp=480, key=(1, .85, .6), rim=(.6, .5, 1), cam=(-.1, -9, 2), aim=(-.12, 0, -.1), h=4.1, floor=mat('board', (.12, .05, .02), .4, coat=.3, bump=[(6, .02, 6)]), floorz=-.8); a = 1.05; me = D.meshes.new('w'); V = [(-1.3, -.55, z) for z in (-.8, .55)]; arc = [(1.15 * 1.05 * math.cos(t) - .1, 1.15 * math.sin(t) + .05) for t in np.linspace(-.62, 1.0, 14)]; pts = [(-1.35, -.4)] + arc; n = len(pts); V = [(x, y, -.8) for x, y in pts] + [(x, y, .55) for x, y in pts]; F = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]; me.from_pydata(V, [], F); o = D.objects.new('w', me); link(o); rs = random.Random(8); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .022; bake(o); H = [(-.18, -.62, -.08, .36), (.5, -.7, .28, .17), (-.75, -.52, .2, .14), (.55, -.72, -.42, .2), (-.62, -.52, -.5, .15), (.1, -.68, -.6, .1), (.12, -.66, .43, .08), (-.4, -.1, .6, .2), (.35, .3, .6, .16), (.55, -.25, .58, .1), (-1, -.42, -.2, .09), (.8, -.66, -.05, .08)]
    q = blend([ball(h[:3], h[3]) for h in H], .02, 1); b = o.modifiers.new('b', 'BOOLEAN'); b.object = q; b.solver = 'EXACT'; q.hide_render = True; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 5; bake(o); rough(o, .012, 3, 1); link(o, mat('cheese', (.95, .52, .06), .36, sss=.8, sssc=(.5, .28, .06), coat=.3, bump=[(5, .015, 4), (70, .003, 3)])); eye((-.18, -.42, -.09), .27, (.25, -1, .25), eyemat('e', (.1, .3, .1), .2, .56, .8)); fl = mat('fly', (.02, .025, .03), .2, coat=1); ball((.72, -.35, .62), (.06, .035, .035), fl, 20); ball((.79, -.36, .63), .03, mat('fe', (.4, .02, .02), .2), 16)
    for s in (-1, 1): ball((.68, -.35 + s * .035, .655), (.075, .03, .004), mat('wing', (.8, .85, .9), .1, trans=.8), 16, rot=(0, .15, s * .4))
def rock():
    studio(spot=700, kp=380, cam=(0, -9, 1), aim=(0, 0, -.1), h=3.5, floor=mat('cloth', (.05, .1, .2), .95, sheen=1, bump=[(200, .004, 2), (2, .06, 3)]), floorz=-.93); o = rough(dense((0, 0, 0), 1, mat('stone', (.35, .35, .36), .8, vary=(3.5, (.2, .2, .21), (.36, .36, .38), (.5, .48, .46)), bump=[(10, .035, 8), (90, .006, 4)]), 6, (1.18, .9, .95)), .13, 1.0, 21, 3); from mathutils.bvhtree import BVHTree; t = BVHTree.FromPolygons([v.co[:] for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons]); ink = mat('ink', (.012, .012, .02), .3)
    def draw(pts, r): tube([(x, t.ray_cast(Vector((x, -5, z)), Vector((0, 1, 0)))[0].y - r * .15, z) for x, z in pts], r, ink)
    for s in (-1, 1): draw([(s * .36 + .085 * math.cos(a) * (1 - i / 60), .2 + .11 * math.sin(a) * (1 - i / 60)) for i, a in enumerate(np.linspace(0, 6 * pi, 60))], .035)
    draw([(x, -.2 - .2 * math.cos(x * 2.9) + .02 * math.sin(x * 19)) for x in np.linspace(-.5, .48, 40)], .034); draw([(-.6 + .3 * k, .47 + .06 * math.sin(k * 3)) for k in np.linspace(0, 1, 14)], .025); draw([(.25 + .32 * k, .5 + .05 * k) for k in np.linspace(0, 1, 14)], .025)
    for s in (-1, 1): draw([(s * .68 + dx, -.14 + dz) for dx, dz in [(-.05, -.05), (.05, .05)]], .015)
def sock():
    studio(spot=800, kp=430, h=4, aim=(.05, 0, 0), cam=(0, -9, .2)); n, k = 130, 72; V, F = [], []; C = []
    for i in range(n): # down the leg, round the heel, along to the toe
        t = i / (n - 1)
        if t < .5: c = Vector((-.42, 0, 1.45 - t * 2 * 1.75)); d = Vector((0, 0, -1)); r = .44 - .05 * math.sin(t * 2 * pi)
        elif t < .68: g = (t - .5) / .18; a = g * pi / 2; c = Vector((-.42 + .5 * (1 - math.cos(a)), 0, -.3 - .5 * math.sin(a))); d = Vector((math.sin(a), 0, -math.cos(a))); r = .42 + .1 * math.sin(g * pi)
        else: g = (t - .68) / .32; c = Vector((.08 + g * 1.15, 0, -.8 + g * .06)); d = Vector((1, 0, .05)).normalized(); r = .42 * math.sqrt(max(.0005, 1 - max(0, (g - .62) / .38) ** 2.4))
        u = Vector((0, 1, 0)); w = d.cross(u); fold = .035 * math.sin(t * 60) * math.exp(-((t - .55) / .13) ** 2)
        for j in range(k): a = j / k * 2 * pi; p = c + (u * math.sin(a) * .55 + w * math.cos(a)) * (r + fold * math.cos(a - .5) + (.012 * math.cos(a * 18) if t < .14 else 0)); V.append(p + Vector((.05, .05, .04)) * noise.noise(p * 1.7 + Vector((3, 0, 0))) * 2)
    for i in range(n - 1): F += [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for j in range(k)]
    me = D.meshes.new('s'); me.from_pydata(V, [], F); uv = me.uv_layers.new(); 
    for p in me.polygons:
        for li, vi in zip(p.loop_indices, p.vertices): uv.data[li].uv = ((vi % k) / k if not (p.index % k == k - 1 and vi % k == 0) else 1, vi // k / n)
    o = D.objects.new('s', me); smooth(o); link(o); q = o.modifiers.new('q', 'SOLIDIFY'); q.thickness = .035; q = o.modifiers.new('u', 'SUBSURF'); q.render_levels = 2; m = mat('knit', (.2, .7, .55), .95, sheen=.7); N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; c = N.new('ShaderNodeUVMap'); s = N.new('ShaderNodeSeparateXYZ'); L.new(c.outputs[0], s.inputs[0]); r = N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements; e[0].color = (.8, .1, .16, 1); e[1].position = .05; e[1].color = (.16, .62, .47, 1)
    for p, cc in [(.09, (.8, .1, .16)), (.13, (.16, .62, .47)), (.5, (.8, .1, .16)), (.66, (.16, .62, .47)), (.86, (.8, .1, .16))]: x = e.new(p); x.color = (*cc, 1)
    L.new(s.outputs['Y'], r.inputs['Fac']); L.new(r.outputs[0], b.inputs['Base Color'])
    def M(op, a, bb): x = N.new('ShaderNodeMath'); x.operation = op; L.new(a, x.inputs[0]); (setattr(x.inputs[1], 'default_value', bb) if isinstance(bb, (int, float)) else L.new(bb, x.inputs[1])) if bb is not None else 0; return x.outputs[0]
    col = M('MULTIPLY', s.outputs['X'], 74 * 2 * pi); ab = M('ABSOLUTE', M('SINE', M('MULTIPLY', col, .5), None), None); h = M('MULTIPLY', M('ADD', M('SINE', M('ADD', M('MULTIPLY', s.outputs['Y'], 105 * 2 * pi), M('MULTIPLY', ab, 2.6)), None), 1.4), ab); u = N.new('ShaderNodeBump'); u.inputs['Distance'].default_value = .02; L.new(h, u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal']); link(o, m); fur(o, 7000, .035, hairmat('fz', (.6, .8, .75), .6), .0014, .1, 1, curl=.6)
    wd = mat('peg', (.6, .36, .16), .5, bump=[(12, .01, 5)]); tube([(-2.6, -.05, 1.66), (0, -.05, 1.5), (2.6, -.05, 1.62)], .02, mat('rope', (.6, .52, .4), .9, bump=[(80, .02, 2)])); [box((x, -.28, 1.45), (.1, .1, .5), wd, (.12, .03, 0), .02) for x in (-.7, -.2)]

def tag(p, text, size, dim, rot): # a card with red letters on it
    box(p, dim, mat('card', (.9, .87, .78), .5, coat=.3), rot, .02); c = D.curves.new('t', 'FONT'); c.body = text; c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .006; o = D.objects.new('t', c); R = Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[0], 4, 'X')
    o.matrix_world = Matrix.Translation(Vector(p) + R @ Vector((0, -.022, 0))) @ R @ Matrix.Rotation(pi / 2, 4, 'X'); link(o, mat('red', (.7, .02, .03), .5))
def star(): # a star mite: warm, soft, five points, and very sorry
    studio(key=(1, .85, .6), rim=(.5, .45, 1), kp=430, rp=760, h=4.3, aim=(0, 0, .05), cam=(0, -9, .3)); gold = mat('gold', (.95, .6, .1), .38, sss=.55, sssc=(.4, .2, .05), coat=.5, bump=[(9, .02, 4), (70, .005, 2)], vary=(2.4, (.98, .68, .16), (.95, .55, .07), (.85, .38, .04)))
    P = [ball((0, 0, 0), (.8, .55, .8))]
    for i in range(5):
        a = pi / 2 + i * 2 * pi / 5
        for t in np.linspace(.35, 1, 9): q = .5 * (1 - t) ** .75 + .07; P.append(ball((math.cos(a) * t * 1.5, .05, math.sin(a) * t * 1.5), (q, q * .8, q), seg=24))
    blend(P, .035, 14, gold); m = eyemat('e', (.24, .12, .38), .36, .74, .2); 
    for s in (-1, 1):
        eye((s * .34, -.42, .2), .25, (s * .04, -1, .1), m, gold, .32, s * .5); ball((s * .34, -.66, -.01), .06, WATER(), scale=(2, .8, .6)); tear((s * .42, -.72, -.26), .075); ball((s * .62, -.46, -.18), (.14, .05, .1), mat('blush', (.95, .25, .12), .6, sss=.4), rot=(0, 0, s * .6))
        tube([(s * (.14 + t * .42), -.62 + t * .12, .64 - t * .18 + .05 * math.sin(t * pi)) for t in np.linspace(0, 1, 12)], .04, mat('brow', (.4, .16, .02), .5), radii=list(np.linspace(1.1, .4, 12)))
    tube([(x, -.575 + x * x * .4, -.36 - x * x * 1.5) for x in np.linspace(-.2, .2, 20)], .028, mat('mouth', (.12, .03, .01), .5)); rs = random.Random(3)
    for i in range(46): a, d = rs.uniform(0, 2 * pi), rs.uniform(1.35, 2.6); ball((math.cos(a) * d, rs.uniform(.6, 2), math.sin(a) * d), rs.uniform(.008, .026), mat(f's{i}', rs.choice([(1, .85, .5), (.7, .8, 1), (1, .6, .8)]), emit=9), 12)
def doll():
    studio(kp=430, rim=(.5, .6, 1), h=3.7, aim=(0, 0, -.12), cam=(0, -9, .4)); por = mat('por', (.86, .7, .64), .13, sss=.35, coat=1, bump=[(2.5, .012, 3)]); o = blend([ball((0, 0, .1), (.86, .8, .92)), ball((0, -.22, -.5), (.6, .5, .42)), ball((-.4, -.42, -.3), .34), ball((.4, -.42, -.3), .34), cyl((0, .1, -1.1), .3, .8, bev=0)], .035, 14, por)
    for s in (-1, 1):
        eye((s * .33, -.63, .12), .215, (s * .05, -1, .1), eyemat('e', (.08, .22, .42), .32, .74, .05), por, .28, s * .25); ball((s * .5, -.735, -.27), (.17, .05, .13), mat('blush', (.85, .22, .24), .5, sss=.3), rot=(0, 0, s * .5)); ball((s * .33, -.84, -.06), .05, WATER(), scale=(2, .7, .6)); tear((s * .4, -.96, -.35), .055)
        for i in range(7): a = (i - 3) * .24; tube([(s * .33 + math.sin(a) * .2, -.8, .2 + math.cos(a) * .1), (s * .33 + math.sin(a) * .29, -.93, .25 + math.cos(a) * .15)], .008, mat('lash', (.02, .01, .01)))
        tube([(s * (.18 + t * .34), -.8 + t * .1, .52 - t * .1 + math.sin(t * pi) * .05) for t in np.linspace(0, 1, 12)], .016, mat('brow', (.1, .04, .02)))
    ball((0, -.86, -.13), (.075, .08, .06), por); lip = mat('lip', (.6, .03, .05), .15, coat=1); [ball((x, -.74, z), (r, .06, k), lip) for x, z, r, k in [(-.055, -.45, .075, .04), (.055, -.45, .075, .04), (0, -.5, .08, .045)]]
    ck = mat('crack', (.01, .005, .005), 1); rs = random.Random(6); sf = lambda x, z: -math.sqrt(max(.01, 1 - (x / .87) ** 2 - ((z - .1) / .93) ** 2)) * .8 - .012
    def crack(x, z, dx, dz, n, w):
        P = []
        for i in range(n): P.append((x, sf(x, z), z)); x += dx + rs.uniform(-.045, .045); z += dz + rs.uniform(-.04, .04)
        tube(P, w, ck, radii=list(np.linspace(1, .3, n))); return P
    P = crack(.2, .82, .03, -.06, 7, .012); [crack(*P[i][::2], rs.uniform(-.06, .09), rs.uniform(-.05, .03), 4, .007) for i in (2, 3, 4)]
    hair = hairmat('hair', (.22, .09, .03)); cap = dense((0, .12, .2), .9, mat('cap', (.05, .02, .01)), 5, (1, .92, 1)); f = lambda p: p[1] < -.12 and p[2] < .86 - abs(p[0]) * .3; fur(cap, 26000, .34, hair, .004, 1.1, .12, lambda P: np.stack([P[:, 0] * 1.3, P[:, 1] * 0 - .1, 0 * P[:, 0] - .5], 1), f)
    for s in (-1, 1):
        for k in range(3): # ringlets
            c = tube([(s * (.86 + k * .13) + math.cos(t * 15 + k) * .1, -.25 + k * .2 + math.sin(t * 15 + k) * .1, .3 - t * 1.6) for t in np.linspace(0, 1, 70)], .075, mat('cl', (.09, .035, .012), .3, sheen=.5, bump=[(60, .01, 2)]), radii=list(np.linspace(1, .5, 70)))
    lace = mat('lace', (.85, .82, .78), .9, sheen=.6, bump=[(120, .01, 2)]); n = 90; V = [(math.cos(a) * r, math.sin(a) * r * .8 - .05, -1.12 + .07 * math.sin(a * 16) * (r - .3) * 2 - (r - .3) * .3) for r in (.3, .5, .72, .95) for a in np.linspace(0, 2 * pi, n, endpoint=False)]; me = D.meshes.new('l'); me.from_pydata(V, [], [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(3) for j in range(n)]); q = link(smooth(D.objects.new('l', me)), lace); q.modifiers.new('s', 'SOLIDIFY').thickness = .03; q.modifiers.new('u', 'SUBSURF').render_levels = 2
    bow = mat('bow', (.12, .25, .6), .5, sheen=.8); [ball((s * .24, -.55, 1.06), (.25, .1, .16), bow, rot=(0, s * .35, 0)) for s in (-1, 1)]; ball((0, -.6, 1.03), .09, bow)
def crab():
    studio(kp=480, rim=(.5, .7, 1), h=4.2, aim=(0, 0, .02), cam=(0, -9, 1.4), floor=mat('fl', (.09, .08, .075), .5, bump=[(5, .03, 5)]), floorz=-1.2); tin = mat('tin', (.62, .65, .68), .24, 1, bump=[(4, .03, 3), (60, .003, 2)]); pn = mat('paint', (.72, .05, .03), .12, coat=1, bump=[(2, .02, 2)])
    lathe([(0, -.75), (.8, -.75), (.84, -.72), (.8, -.68), (.8, .55), (.86, .6), (.84, .66), (.74, .66), (.72, .5), (0, .5)], tin, (0, .2, 0)); lathe([(.807, -.45), (.812, -.44), (.812, .3), (.807, .31)], mat('label', (.86, .82, .7), .7), (0, .2, 0)); t = D.curves.new('t', 'FONT'); t.body = 'RED'; t.size = .42; t.align_x = 'CENTER'; t.align_y = 'CENTER'; t.extrude = .01; o = D.objects.new('t', t); o.location = (0, -.64, -.08); o.rotation_euler = (pi / 2, 0, 0); link(o, mat('ink', (.6, .03, .02), .6)); ball((0, .2, .57), (.73, .73, .06), pn)
    rs = random.Random(3)
    for i in range(15): a = -pi / 2 + (i - 7) * .3 + rs.uniform(-.08, .08); l = rs.uniform(.15, .75); x, y = math.cos(a), math.sin(a); tube([(x * .74, y * .74 + .2, .62), (x * .88, y * .88 + .2, .66), (x * .885, y * .885 + .2, .5), (x * .87, y * .87 + .2, .62 - l)], .055, pn, radii=[1.2, 1.1, .8, 1.3])
    sh = mat('shell', (.62, .13, .05), .3, sss=.3, coat=.7, vary=(4, (.6, .1, .03), (.75, .25, .1), (.4, .06, .03)), bump=[(14, .03, 4), (60, .008, 3)]); cm = mat('cream', (.8, .55, .4), .4, sss=.4, coat=.5, bump=[(30, .015, 3)])
    for s in (-1, 1):
        tube([(s * .3, .0, .55), (s * .34, -.1, .95), (s * .37, -.2, 1.12)], .07, sh); eye((s * .39, -.26, 1.3), .24, (s * -.1, -1, -.12), eyemat('e', (.35, .2, .04), .4, .68, .5), sh, .3, s * .45); ball((s * .39, -.5, 1.12), .055, WATER(), scale=(2, .7, .6)); tear((s * .42, -.54, .86), .055)
        for i in range(3): y = -.25 + i * .32; tube([(s * .75, y + .1, -.55), (s * 1.12, y - .05, -.2 + i * .05), (s * 1.45, y - .15, -.6), (s * 1.55, y - .2, -1.18)], .085, sh, radii=[1.2, 1, .75, .2])
        tube([(s * .7, -.25, -.35), (s * 1.05, -.65, -.45), (s * .82, -1.0, -.42)], .13, sh, radii=[1, .9, 1.1]); a = blend([ball((s * .58, -1.12, -.42), (.36, .2, .25)), ball((s * .3, -1.2, -.25), (.24, .11, .1), rot=(0, s * .4, 0)), ball((s * .32, -1.2, -.56), (.22, .1, .08), rot=(0, s * -.4, 0))], .03, 6, sh); rough(a, .02, 9, 4)
def bat():
    studio(kp=470, rim=(.7, .5, 1), h=3.8, aim=(0, 0, 0), cam=(0, -9, .3)); sk = mat('skin', (.2, .1, .12), .5, sss=.5, bump=[(26, .015, 4)]); pk = mat('pink', (.62, .28, .26), .45, sss=.7, coat=.2, bump=[(18, .02, 4)]); o = blend([ball((0, 0, .15), (.78, .7, .7)), ball((0, -.5, -.02), (.42, .4, .3)), ball((0, .25, -1.0), (.8, .65, .9))], .045, 12, mat('u', (.05, .03, .04), 1)); f = lambda p: p[1] < -.35 and ((abs(p[0]) - .34) ** 2 + (p[2] - .3) ** 2 < .055 or p[0] ** 2 + (p[2] + .02) ** 2 < .04)
    fur(o, 70000, .2, hairmat('f', (.17, .1, .11)), .0032, .3, .4, skip=f); fur(o, 9000, .32, hairmat('f2', (.5, .34, .26)), .003, .3, .5, skip=f, seed=3)
    for s in (-1, 1):
        n, k = 26, 16; V = []
        for i in range(n):
            t = i / (n - 1); w = .36 * math.sin(pi * min(1, t * .85 + .15)) ** .8 * (1 if t < .97 else .4)
            for j in range(k): u = j / (k - 1) * 2 - 1; V.append((s * (.42 + t * .5 + u * w), -.05 - .0 * t + .28 * u * u * -1 + .3, .55 + t * 1.0 - abs(u) * .06))
        me = D.meshes.new('e'); me.from_pydata(V, [], [(i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j) for i in range(n - 1) for j in range(k - 1)]); q = link(smooth(D.objects.new('e', me)), pk); q.modifiers.new('s', 'SOLIDIFY').thickness = .05; q.modifiers.new('u', 'SUBSURF').render_levels = 2; [tube([(s * (.42 + t * .5 + u * .55 * .3), .2, .6 + t * .9) for t in np.linspace(0, 1, 9)], .008, mat('vein', (.4, .08, .09))) for u in (-.6, 0, .6)]
        eye((s * .34, -.62, .3), .23, (s * .06, -1, .22), eyemat('e', (.2, .09, .03), .6, .84, .15), sk, .26, s * .4); ball((s * .34, -.83, .12), .07, WATER(), scale=(1.9, .8, .6)); tear((s * .42, -.98, -.18), .065)
        W = mat('wing', (.13, .055, .075), .5, sss=.5, coat=.15, bump=[(7, .05, 5), (40, .008, 3)]); tip = [(s * .5, -.45, -.25), (s * 1.25, -.15, .35), (s * 1.75, .1, -.2), (s * 1.6, -.1, -1.5), (s * 1.05, -.4, -1.75), (s * .4, -.7, -1.8), (s * .12, -.72, -1.0)]; V = [(s * .85, -.62, -.75)] + tip; me = D.meshes.new('w'); me.from_pydata(V, [], [(0, i, i % 7 + 1) for i in range(1, 8)]); q = link(smooth(D.objects.new('w', me)), W); q.modifiers.new('u', 'SUBSURF').render_levels = 4; q.modifiers.new('s', 'SOLIDIFY').thickness = .03
        [tube([(s * 1.2, -.22, .25), tuple((np.array(tip[i]) + np.array((s * .85, -.7, -.75))) / 2 + np.array((0, -.05, .2))), tip[i]], .035, sk, radii=[1.3, .8, .3]) for i in (3, 4, 5)]
        ball((s * .07, -1.0, .06), .035, mat('nos', (.02, .005, .005), 1)); cyl((s * .1, -.87, -.24), .035, .17, mat('fang', (.9, .85, .7), .2, coat=1), (pi, 0, 0), .003, 0)
    b = blend([ball((0, -.92, .05), (.15, .1, .11)), ball((0, -.9, .16), (.07, .06, .1))], .02, 4, pk)
def toad():
    studio(kp=470, rim=(.4, .8, .8), h=4, aim=(0, 0, -.05), cam=(0, -9, .7), floor=mat('fl', (.05, .08, .07), .08, coat=1, bump=[(2.5, .03, 3)]), floorz=-1.25); g = mat('toad', (.25, .33, .07), .3, sss=.35, coat=.9, vary=(2.6, (.2, .3, .05), (.4, .45, .14), (.12, .17, .04), (.35, .3, .1)), bump=[(9, .03, 5), (50, .01, 3)]); cr = mat('belly', (.75, .7, .42), .3, sss=.5, coat=.9, bump=[(16, .025, 4)])
    o = blend([ball((0, .35, -.4), (1.25, 1, .85)), ball((0, -.3, .1), (.98, .72, .5)), ball((-.5, -.42, .5), .36), ball((.5, -.42, .5), .36), ball((-1, 0, -.85), (.5, .7, .4)), ball((1, 0, -.85), (.5, .7, .4))], .04, 10, g); rs = random.Random(8); bpy.context.view_layer.update(); V = [v for v in o.data.vertices if v.co.z > -.6]
    for v in rs.sample(V, 170): r = rs.uniform(.02, .075); ball(v.co, r, g, 16, scale=(1, 1, .8))
    ball((0, -.48, -.5), (.82, .55, .52), cr); tube([(x, -1.0 + abs(x) ** 2 * .55, -.02 - .16 * (abs(x) / .85) ** 2 + .03 * math.cos(x * 9)) for x in np.linspace(-.85, .85, 40)], .035, mat('mouth', (.09, .05, .03), .4)); 
    for s in (-1, 1):
        eye((s * .5, -.6, .62), .31, (s * -.04, -1, .08), eyemat('e', (.45, .3, .03), .34, .74, .3), g, .26, s * .4); ball((s * .5, -.88, .4), .08, WATER(), scale=(2, .7, .55)); tear((s * .56, -1.0, .08), .075); ball((s * .12, -1.02, .22), .03, mat('nos', (.03, .02, .01), 1))
        tube([(s * .75, -.5, -.6), (s * .85, -.85, -.85), (s * .6, -1.05, -1.12)], .16, g, radii=[1.2, .9, .8]); [tube([(s * .6, -1.05, -1.13), (s * .6 + math.sin(a) * .3, -1.05 - math.cos(a) * .3, -1.2)], .06, g, radii=[1, .8]) or ball((s * .6 + math.sin(a) * .31, -1.05 - math.cos(a) * .31, -1.19), .075, g, 24) for a in (-.9, -.3, .3, .9)]
    leaf = ball((.1, -.2, .72), (.5, .4, .03), mat('leaf', (.12, .4, .08), .35, coat=.6, bump=[(8, .03, 2)]), rot=(-.1, .12, .3)); tube([(.1, -.1, .74), (.2, 0, 1.0), (.36, 0, 1.12)], .025, mat('st', (.2, .4, .1)))
def bones():
    studio(kp=480, rim=(.6, .5, 1), h=3.7, aim=(0, 0, -.05), cam=(0, -9, .3)); bn = mat('bone', (.74, .66, .5), .45, sss=.35, coat=.15, vary=(3, (.78, .7, .54), (.6, .5, .34), (.82, .76, .62), (.45, .34, .2)), bump=[(7, .03, 6), (40, .008, 4)]); dk = mat('dk', (.012, .008, .008), 1); o = blend([ball((0, .15, .38), (.88, .92, .8)), ball((0, -.5, -.1), (.5, .4, .4)), ball((-.52, -.4, -.05), (.25, .3, .2)), ball((.52, -.4, -.05), (.25, .3, .2)), ball((0, -.62, -.4), (.4, .28, .2))], .025, 10, bn)
    cut = [ball((s * .33, -.86, .22), (.26, .42, .25)) for s in (-1, 1)] + [ball((s * .06, -.95, -.13), (.075, .3, .13), rot=(0, s * -.3, 0)) for s in (-1, 1)]
    for c in cut: q = o.modifiers.new('x', 'BOOLEAN'); q.object = c; q.solver = 'EXACT'; c.hide_render = True
    j = blend([tube([(math.cos(a) * .52, -.35 - math.sin(a) * .5, -.92 + abs(math.cos(a)) ** 3 * .35) for a in np.linspace(.0, pi, 24)], .13), ball((0, -.83, -.98), (.24, .13, .13))], .025, 5, bn); tt = mat('tooth', (.86, .8, .6), .2, sss=.3, coat=.8)
    for i in range(8): a = (i - 3.5) * .2; x = math.sin(a) * .46; y = -.35 - math.cos(a) * .5; box((x, y, -.57), (.085, .07, .17), tt, (0, 0, a), .025); box((x * .96, y + .02, -.79), (.08, .07, .15), tt, (0, 0, a), .025)
    for s in (-1, 1): eye((s * .33, -.62, .22), .21, (s * -.06, -1, .16), eyemat('e', (.22, .1, .4), .34, .7, .4), bn, .22, s * .4); ball((s * .33, -.86, .02), .06, WATER(), scale=(2, .8, .6)); tear((s * .42, -.98, -.25), .065)
    for i in range(4): cyl((0, .1, -1.2 - i * .19), .17, .13, bn, bev=.04)
    # great-grandmother's hat and pearls
    ht = mat('felt', (.2, .06, .28), .9, sheen=.8, bump=[(60, .01, 3)]); lathe([(0, .52), (.35, .5), (.55, .4), (.62, .1), (.66, .04), (1.05, -.02), (1.1, -.05), (1.02, -.07), (.6, -.03)], ht, (0, .15, 1.02), (.1, .1, 0)); lathe([(.625, .05), (.655, .05), (.645, .18), (.615, .18)], mat('band', (.6, .45, .12), .5), (0, .15, 1.02), (.1, .1, 0)); [ball((.42 + math.cos(a) * .13, -.5 - .02, 1.2 + math.sin(a) * .13), (.1, .05, .075), mat('ros', (.75, .15, .3), .6, sss=.3), 24, rot=(0, -a, 0)) for a in np.linspace(0, 2 * pi, 7)[:-1]]; ball((.42, -.58, 1.2), .07, mat('mid', (.9, .65, .15), .7)); [ball((math.sin(a) * .5, .05 - math.cos(a) * .5, -1.33 - math.cos(a) * .16), .07, mat('pearl', (.85, .82, .8), .12, sss=.4, coat=1), 24) for a in np.linspace(-1.5, 1.5, 17)]
def imp():
    studio(key=(1, .8, .6), rim=(1, .4, .2), kp=460, h=3.9, aim=(0, 0, .08), cam=(0, -9, .4), bg=(.018, .006, .008)); r = mat('red', (.62, .06, .035), .36, sss=.45, coat=.35, vary=(3, (.62, .05, .03), (.72, .14, .06), (.42, .03, .03)), bump=[(12, .025, 5), (60, .006, 3)]); o = blend([ball((0, 0, .1), (.88, .8, .84)), ball((0, -.3, -.35), (.66, .58, .4)), ball((0, -.72, -.02), (.16, .22, .15)), ball((-.45, -.45, -.25), .3), ball((.45, -.45, -.25), .3), ball((0, -.7, -.62), (.2, .16, .13)), cyl((0, .1, -1.0), .32, .7, bev=0), ball((0, .15, -1.6), (.95, .6, .5))], .035, 10, r); hn = mat('horn', (.16, .1, .07), .3, coat=.6, bump=[(3, .05, 2), (30, .02, 3)])
    for s in (-1, 1):
        tube([(s * (.42 + .35 * math.sin(t * 1.7)), -.1, .72 + t * .75) for t in np.linspace(0, 1, 22)], .16, hn, radii=[(1 - t) ** .8 + .03 + .07 * math.sin(t * 40) * (1 - t) for t in np.linspace(0, 1, 22)])
        e = blend([ball((s * .98, .1, .22), (.34, .07, .2), rot=(0, s * -.45, 0)), ball((s * 1.3, .12, .42), (.2, .045, .08), rot=(0, s * -.7, 0)), ball((s * .8, .05, .1), (.18, .12, .18))], .025, 6, r)
        eye((s * .35, -.68, .26), .25, (s * .04, -1, .24), eyemat('e', (.5, .28, .03), .3, .74, .45), r, .2, s * .5); ball((s * .35, -.91, .06), .07, WATER(), scale=(2, .8, .6)); tear((s * .44, -.99, -.22), .07); tube([(s * (.12 + t * .45), -.88 + t * .16, .62 - t * .14 + .04 * math.sin(t * pi)) for t in np.linspace(0, 1, 10)], .045, hn, radii=list(np.linspace(1, .4, 10)))
        cyl((s * .16, -.89, -.36), .035, .13, mat('fang', (.9, .84, .66), .2, coat=1), (0, 0, 0), .004, 0)
    tube([(x, -.89 + x * x * .7, -.4 - x * x * 1.1) for x in np.linspace(-.28, .28, 20)], .025, mat('mouth', (.06, .005, .005), .5)); fur(ball((0, -.8, -.78), (.09, .05, .08), r), 2500, .3, hairmat('goat', (.05, .025, .02)), .004, .5, .25, (0, 0, -1))
    tg = box((.42, -.72, -1.42), (.56, .03, .34), mat('tag', (.88, .86, .8), .4, coat=.6), (-.35, 0, .12), .02)
    for t, z, k, c in [('HELLO', -1.34, .1, (.7, .05, .05)), ('I am new', -1.5, .11, (.05, .05, .2))]: c1 = D.curves.new('t', 'FONT'); c1.body = t; c1.size = k; c1.align_x = 'CENTER'; c1.align_y = 'CENTER'; c1.extrude = .004; q = D.objects.new('t', c1); q.location = (.42, -.76 - (z + 1.42) * -.36, z); q.rotation_euler = (pi / 2 - .35, 0, .12); link(q, mat('ink', c, .6))

ALL = dict(star=star, soul=lambda: ghost((.86, .42, .45), True), doll=doll, crab=crab, bat=bat, toad=toad, bones=bones, imp=imp, lint=lint, rat=rat, spider=spider, eye=eyeball, ghost=ghost, dryer=dryer, brick=brick, spoon=spoon, pretzel=pretzel, plunger=plunger, cheese=cheese, rock=rock, sock=sock)
for nm in names or ALL:
    bpy.ops.wm.read_factory_settings(use_empty=True); ALL[nm](); s = bpy.context.scene; s.render.engine = 'CYCLES'; full = mode == 'full'; s.cycles.samples = (40 if nm == 'lint' else 72) if full else 24; s.cycles.use_denoising = True; s.cycles.max_bounces = 10; s.cycles.transparent_max_bounces = 12
    s.render.resolution_x, s.render.resolution_y = (600, 800) if full else (270, 360); s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.render.image_settings.file_format = 'JPEG' if full else 'PNG'; s.render.image_settings.quality = 82; s.render.filepath = f'{out}/{nm}.' + ('jpg' if full else 'png'); bpy.ops.render.render(write_still=True); print('DONE', nm, flush=True)
