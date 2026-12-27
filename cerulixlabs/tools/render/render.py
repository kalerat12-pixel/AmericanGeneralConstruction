"""Step 2: renders the vials with Blender's Python module (pip install bpy).
python render.py <dir from step 1> product <slug,slug|all>   or   hero | heromobile | pair
"""
import bpy, json, math, sys, os
from mathutils import Vector
D, MODE = os.path.abspath(sys.argv[1]), sys.argv[2]
JOBS = {j['slug']: j for j in json.load(open(f'{D}/jobs.json'))}
SAMPLES = int(os.environ.get('SAMPLES', 110)); SCALE = float(os.environ.get('SCALE', 1))

def lin(h, k=1.0):
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return tuple((x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4)*k for x in c)+(1,)

def mat(name, color, rough=.5, trans=0, ior=1.45, coat=0, metal=0, bump=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = color; b.inputs['Roughness'].default_value = rough
    b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = ior
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Metallic'].default_value = metal
    if bump:
        n = m.node_tree.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 26; n.inputs['Detail'].default_value = 9
        u = m.node_tree.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .03
        m.node_tree.links.new(n.outputs[0], u.inputs['Height']); m.node_tree.links.new(u.outputs[0], b.inputs['Normal'])
    return m

def lathe(name, prof, m, loc, seg=96, ribs=0):
    v, f = [], []
    for r, z in prof:
        for i in range(seg):
            a = 2*math.pi*i/seg; k = r*(1-(.018 if ribs and i % 4 < 2 else 0)) if ribs else r
            v.append((k*math.cos(a), k*math.sin(a), z))
    for j in range(len(prof)-1):
        for i in range(seg):
            n = (i+1) % seg; f.append((j*seg+i, j*seg+n, (j+1)*seg+n, (j+1)*seg+i))
    f.append(tuple(range(seg))[::-1]); f.append(tuple((len(prof)-1)*seg+i for i in range(seg)))
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = loc
    me.materials.append(m)
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    es = o.modifiers.new('e', 'EDGE_SPLIT'); es.split_angle = math.radians(38)
    return o

def arc(cx, cz, r, a0, a1, n=8):
    return [(cx+r*math.cos(math.radians(a0+(a1-a0)*i/n)), cz+r*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]

def vial(j, loc=(0, 0, 0), rot=0):
    s = j['slug']; H = 3.38; N0 = .26  # N0: visible length of the glass neck
    glass = mat(s+'g', lin({'clear': '#fbfbf8', 'amber': '#a4632b'}[j['glass']]), .015, 1, 1.47)
    outer = [(.001, 0)] + arc(.9, .1, .1, -90, 0) + [(1, H-.4)] + arc(.68, H-.4, .32, 0, 72, 12) + [(.62, H-.02), (.6, H+.06), (.6, H+.25+N0)]
    inner = [(.5, H+.25+N0), (.5, H-.02), (.62, H-.12)] + arc(.62, H-.42, .29, 68, 0, 10) + [(.92, .24)] + arc(.8, .24, .12, 0, -90) + [(.001, .12)]
    lathe(s+'gl', outer+inner, glass, loc)
    # freeze-dried powder: a softly uneven cake
    seg, rings, top = 72, 16, .47; import random; random.seed(s)
    ph = [random.uniform(0, 6.28) for _ in range(6)]
    hgt = lambda x, y: top + .035*math.sin(3*x+ph[0])*math.cos(2.6*y+ph[1]) + .018*math.sin(8*x+ph[2]+3*y) + .012*math.sin(15*y+ph[3]) + .008*math.sin(27*x+ph[4])*math.sin(23*y+ph[5])
    v = [(0, 0, hgt(0, 0))]; f = []
    for r in range(1, rings+1):
        for i in range(seg):
            t = 2*math.pi*i/seg; x, y = .9*r/rings*math.cos(t), .9*r/rings*math.sin(t); v.append((x, y, hgt(x, y)))
    for i in range(seg): f.append((0, 1+i, 1+(i+1) % seg))
    for r in range(rings-1):
        for i in range(seg): n = (i+1) % seg; f.append((1+r*seg+i, 1+(r+1)*seg+i, 1+(r+1)*seg+n, 1+r*seg+n))
    last = 1+(rings-1)*seg
    for rr, zz in ((.9, .27), (.8, .14)):
        k = len(v); v += [(rr*math.cos(2*math.pi*i/seg), rr*math.sin(2*math.pi*i/seg), zz) for i in range(seg)]
        for i in range(seg): n = (i+1) % seg; f.append((last+i, k+i, k+n, last+n))
        last = k
    f.append(tuple(last+i for i in range(seg))[::-1])
    me = bpy.data.meshes.new(s+'pw'); me.from_pydata(v, [], f)
    for q in me.polygons: q.use_smooth = len(q.vertices) < 5
    pm = mat(s+'pm', lin(j['powder']), .95, bump=.5); pb = pm.node_tree.nodes['Principled BSDF']
    pb.inputs['Emission Color'].default_value = lin(j['powder']); pb.inputs['Emission Strength'].default_value = .64
    me.materials.append(pm); o = bpy.data.objects.new(s+'pw', me); bpy.context.collection.objects.link(o); o.location = loc
    # stopper, crimped metal collar, flip-off cap
    lathe(s+'st', [(.001, H+N0-.07), (.49, H+N0-.07), (.49, H+.25+N0), (.001, H+.25+N0)], mat(s+'sm', lin('#8d8780'), .7), loc)
    z = H+N0; metal = mat(s+'m', lin('#d9d5cf'), .3, metal=1)
    lathe(s+'cr', [(.6, z)] + arc(.66, z+.05, .05, -90, 0, 5) + [(.71, z+.09), (.71, z+.32)] + arc(.66, z+.32, .05, 0, 90, 5) + [(.3, z+.37)], metal, loc)
    cap = mat(s+'c', lin(j['color']), .36, coat=.25); z += .37
    lathe(s+'cap', [(.4, z), (.69, z)] + arc(.7, z+.045, .045, -90, 0, 5) + [(.745, z+.125)] + arc(.69, z+.125, .055, 0, 90, 6) + [(.53, z+.18), (.5, z+.16), (.001, z+.16)], cap, loc)
    # label
    R, A, LH, z0, N = 1.006, 2180/500, 1060/500, .6, 120; v, f, uv = [], [], []
    for i in range(N+1):
        a = -math.pi/2 - A/2 + A*i/N + rot
        for k in (0, 1): v.append((R*math.cos(a), R*math.sin(a), z0+LH*k))
    for i in range(N): f.append((2*i, 2*i+2, 2*i+3, 2*i+1))
    me = bpy.data.meshes.new(s+'lab'); me.from_pydata(v, [], f); u = me.uv_layers.new()
    for q in me.polygons:
        q.use_smooth = True
        for li in q.loop_indices: vi = me.loops[li].vertex_index; u.data[li].uv = ((vi//2)/N, vi % 2)
    o = bpy.data.objects.new(s+'lab', me); bpy.context.collection.objects.link(o); o.location = loc
    m = mat(s+'lm', (1, 1, 1, 1), .62); t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{D}/label-{s}.png')
    m.node_tree.links.new(t.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); me.materials.append(m)

def box(loc, size, m, rot=0, bevel=.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=(0, 0, rot)); o = bpy.context.object; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 4; o.data.materials.append(m); return o

def area(loc, target, size, power, color='#ffffff', sy=None):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.size = size; l.color = lin(color)[:3]
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = bpy.data.objects.new('a', l); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o

def camera(loc, target, lens, w, h, fstop=None):
    c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o)
    o.location = loc; d = Vector(target)-Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if fstop: c.dof.use_dof = True; c.dof.focus_distance = d.length-1; c.dof.aperture_fstop = fstop
    s = bpy.context.scene; s.camera = o; s.render.resolution_x = int(w*SCALE); s.render.resolution_y = int(h*SCALE); return o

def reset(world='#ffffff', k=.55):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.samples = SAMPLES; s.cycles.use_denoising = True; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .02
    s.cycles.max_bounces = 14; s.cycles.transmission_bounces = 12; s.cycles.caustics_refractive = False; s.cycles.caustics_reflective = False
    s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('THREADS', 4))
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
    s.render.image_settings.file_format = 'PNG'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = lin(world); w.node_tree.nodes['Background'].inputs[1].default_value = k

def shoot(name):
    bpy.context.scene.render.filepath = f'{D}/{name}.png'; bpy.ops.render.render(write_still=True); print('done', name, flush=True)

def mix(a, b, t):
    A, B = [[int(h[i:i+2], 16) for i in (1, 3, 5)] for h in (a, b)]
    return '#'+''.join(f'{round(x+(y-x)*t):02x}' for x, y in zip(A, B))

def product(slug):
    j = JOBS[slug]; reset('#ffffff', .62)
    wall = mat('w', lin(mix(j['color'], '#f7f5f1', .88)), .9)
    box((0, 7, 2), (40, .2, 30), wall)
    stone = mat('p', lin(mix(j['color'], '#e6e0d8', .34)), .8, bump=.12)
    box((0, .35, -1.5), (3.6, 3.6, 3), stone, math.radians(45), .035)
    vial(j)
    area((-5, -3.5, 6), (0, 0, 1.2), 3, 300, '#fffaf4'); area((5.5, -2, 3), (0, 0, 1.4), 2.4, 110, '#f7f8ff', 5)
    area((-3, 3, 7), (-1, 7, 2.5), 6, 150, '#fffaf4')
    camera((0, -13.5, 2.9), (0, 0, 1.76), 89, 800, 900); shoot('p-'+slug)

def gobo():
    """window light with soft leaf shadows"""
    sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 2.3; sun.angle = math.radians(1.6); sun.color = lin('#fff3e6')[:3]
    o = bpy.data.objects.new('s', sun); bpy.context.collection.objects.link(o); d = Vector((.62, .62, -.55)); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    m = mat('leaf', (.1, .1, .1, 1)); import random; random.seed(11)
    base = Vector((0, 4, 3)) - d.normalized()*13
    q = d.to_track_quat('-Z', 'Y')
    for stem in range(4):
        ang = random.uniform(.5, 1.3); ox, oy = -4.6+stem*2.6, -3.6+random.uniform(-.5, .5)
        for k in range(15):
            t = k*.44; cx, cy = ox+math.cos(ang)*t+.05*t*t*.4, oy+math.sin(ang)*t
            side = 1 if k % 2 else -1; la = ang+side*.85; L = 1.05*(1-k/24); W = .17
            pts = []
            for n in range(13):
                u = n/12; pts.append((u*L, W*math.sin(math.pi*u**.8)))
            pts += [(x, -y) for x, y in reversed(pts[1:-1])]
            vs = [base+q @ Vector((cx+x*math.cos(la)-y*math.sin(la), cy+x*math.sin(la)+y*math.cos(la), 0)) for x, y in pts]
            me = bpy.data.meshes.new('lf'); me.from_pydata(vs, [], [tuple(range(len(vs)))]); me.materials.append(m)
            lo = bpy.data.objects.new('lf', me); bpy.context.collection.objects.link(lo); lo.visible_camera = False; lo.visible_glossy = False; lo.visible_transmission = False

def scene(mobile=False):
    reset('#f6f4f1', .5)
    wall = mat('w', lin('#dfdad3'), .92, bump=.05); box((0, 5, 2), (60, .2, 40), wall); box((0, 0, -.6), (60, 30, .2), mat('f', lin('#d6d0c8'), .85, bump=.05))
    st = mat('s1', lin('#c4bbb0'), .8, bump=.16); st2 = mat('s2', lin('#aaa095'), .82, bump=.16); st3 = mat('s3', lin('#e6e1da'), .8, bump=.1)
    box((0, .2, -.1), (3.4, 2.7, .8), st3, .12); box((-2.6, 1.5, .1), (2.7, 2.6, 1.2), st, -.1); box((2.5, 1.5, -.1), (2.8, 2.6, .8), st2, -.06)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.5, segments=96, ring_count=48, location=(3.1, -1.1, 0)); o = bpy.context.object; o.data.materials.append(st3); bpy.ops.object.shade_smooth()
    vial(JOBS['cyrenth'], (-2.35, 1.5, .7), .1); vial(JOBS['velorin'], (0, 0, .3), 0); vial(JOBS['ondraxis'], (2.35, 1.5, .3), -.1)
    gobo(); area((-6, -7, 6), (0, 0, 1.5), 5, 260, '#fffaf4')
    if mobile: camera((0, -26, 4.2), (0, 0, 2.55), 92, 1080, 1160); shoot('hero-mobile')
    else: camera((-4.4, -30, 4.2), (-4.4, 0, 2.05), 62, 1980, 720); shoot('hero')

def pair():
    reset('#f6f4f1', .5)
    box((0, 5, 2), (60, .2, 40), mat('w', lin('#d3ccc3'), .92, bump=.05)); box((0, 0, -.6), (60, 30, .2), mat('f', lin('#c9c1b7'), .85, bump=.05))
    box((0, .3, -.2), (5.4, 2.9, .6), mat('s', lin('#e6e1da'), .8, bump=.1), -.05)
    vial(JOBS['velorin'], (-1.25, .1, .1), .06); vial(JOBS['velorin'], (1.25, .1, .1), -.06)
    gobo(); area((-6, -7, 6), (0, 0, 1.5), 5, 260, '#fffaf4'); camera((0, -17, 3), (0, 0, 1.75), 66, 1200, 1000); shoot('pair')

if MODE == 'product':
    for s in (JOBS if sys.argv[3] == 'all' else sys.argv[3].split(',')): product(s)
elif MODE == 'pair': pair()
else: scene(MODE == 'heromobile')
