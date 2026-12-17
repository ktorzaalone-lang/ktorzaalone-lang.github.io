# Alonek27 Football — génération des arènes (stade 5 contre 5 + beach soccer)
# Lancer dans Blender : Scripting > Ouvrir ce fichier > Run Script (ou Alt+P)
# Exporte : stade5.glb et plage.glb dans le même dossier que ce script.
import bpy, bmesh, math, random, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else os.path.expanduser('~/Downloads/Alonek27 Football/arenes')
os.makedirs(HERE, exist_ok=True)
L, HW = 20.0, 12.8          # demi-longueur / demi-largeur du terrain 5v5 du jeu (mètres)
BOXX, BOXZ = 14.5, 6.5      # surface de réparation (|x|>BOXX, |z|<BOXZ)
GW = 1.75                   # demi-largeur des cages (les cages sont dessinées par le jeu)

# ------------------------------------------------------------------ outils
def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.curves):
        for b in list(coll):
            if b.users == 0: coll.remove(b)

MATS = {}
def mat(name, col, rough=.8, metal=0., img=None, emit=0.):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if img is not None:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = img
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if emit:
        b.inputs['Emission Color'].default_value = (*col, 1)
        b.inputs['Emission Strength'].default_value = emit
    MATS[name] = m; return m

def obj_from(name, verts, faces, m, uvs=None):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    if uvs is not None:
        uv = me.uv_layers.new(name='UVMap')
        for poly in me.polygons:
            for li in poly.loop_indices:
                uv.data[li].uv = uvs[me.loops[li].vertex_index]
    o = bpy.data.objects.new(name, me); o.data.materials.append(m)
    bpy.context.collection.objects.link(o); return o

def box(name, cx, cy, cz, sx, sy, sz, m, rz=0.):
    """pavé centré (cx,cy,cz) de taille (sx,sy,sz), tourné de rz autour de Z"""
    hx, hy, hz = sx/2, sy/2, sz/2
    c, s = math.cos(rz), math.sin(rz)
    P = []
    for dz in (-hz, hz):
        for dx, dy in ((-hx,-hy),(hx,-hy),(hx,hy),(-hx,hy)):
            P.append((cx + dx*c - dy*s, cy + dx*s + dy*c, cz + dz))
    F = [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    o = obj_from(name, P, F, m)
    # UV simples par face (pour les panneaux pub)
    me = o.data; uv = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        q = [(0,0),(1,0),(1,1),(0,1)]
        for k, li in enumerate(poly.loop_indices): uv.data[li].uv = q[k % 4]
    return o

def cyl(name, x, y, z0, z1, r, m, seg=10, r1=None, tilt=(0,0)):
    r1 = r if r1 is None else r1
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r1, depth=z1-z0)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.data.materials.append(m)
    bpy.context.collection.objects.link(o)
    o.location = (x, y, (z0+z1)/2); o.rotation_euler = (tilt[0], tilt[1], 0)
    return o

def plane(name, x0, y0, x1, y1, z, m, uvrep=(1,1)):
    V = [(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)]
    U = [(0,0),(uvrep[0],0),(uvrep[0],uvrep[1]),(0,uvrep[1])]
    return obj_from(name, V, [(0,1,2,3)], m, U)

def image(name, arr):
    h, w = arr.shape[:2]
    im = bpy.data.images.new(name, w, h, alpha=False)
    a = np.ones((h, w, 4), np.float32); a[..., :3] = np.clip(arr, 0, 1)
    im.pixels.foreach_set(a.ravel()); im.pack(); return im

def noise(h, w, cell, seed):
    rs = np.random.RandomState(seed)
    g = rs.rand(h//cell + 2, w//cell + 2)
    yy = np.linspace(0, h/cell, h, endpoint=False); xx = np.linspace(0, w/cell, w, endpoint=False)
    y0 = yy.astype(int); x0 = xx.astype(int); fy = (yy - y0)[:, None]; fx = (xx - x0)[None, :]
    fy = fy*fy*(3-2*fy); fx = fx*fx*(3-2*fx)
    a = g[y0][:, x0]; b = g[y0][:, x0+1]; c = g[y0+1][:, x0]; d = g[y0+1][:, x0+1]
    return (a*(1-fx)+b*fx)*(1-fy) + (c*(1-fx)+d*fx)*fy

def pitch_lines(X, Y, w):
    """masque des lignes du terrain 5v5 (X le long, Y en largeur, en mètres)"""
    ax, ay = np.abs(X), np.abs(Y)
    def band(d): return (np.abs(d) < w/2)
    m = (band(ax - L) & (ay <= HW + w/2)) | (band(ay - HW) & (ax <= L + w/2))
    m |= band(X) & (ay <= HW)
    m |= band(np.hypot(X, Y) - 3.0)
    m |= np.hypot(X, Y) < .15
    m |= band(ax - BOXX) & (ay <= BOXZ)
    m |= band(ay - BOXZ) & (ax >= BOXX) & (ax <= L)
    m |= np.hypot(ax - (L - 6.0), Y) < .12            # point de penalty
    for sx in (-1, 1):                                  # quarts de cercle des corners
        for sy in (-1, 1):
            m |= band(np.hypot(X - sx*L, Y - sy*HW) - .6) & (ax <= L) & (ay <= HW)
    return m

def join_by_material(prefix):
    groups = {}
    for o in bpy.context.scene.objects:
        if o.type == 'MESH' and o.data.materials:
            groups.setdefault(o.data.materials[0].name, []).append(o)
    for mname, objs in groups.items():
        if len(objs) < 2: continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.join()
        objs[0].name = prefix + '_' + mname

def export(fname):
    bpy.ops.object.select_all(action='DESELECT')
    path = os.path.join(HERE, fname)
    kw = dict(filepath=path, export_format='GLB', use_selection=False, export_apply=True,
              export_yup=True, export_materials='EXPORT')
    try: bpy.ops.export_scene.gltf(export_image_format='JPEG', export_jpeg_quality=86, **kw)
    except TypeError: bpy.ops.export_scene.gltf(**kw)
    print('EXPORT', path, os.path.getsize(path))

# ------------------------------------------------------------------ STADE 5 CONTRE 5
def build_stade5():
    clear(); MATS.clear(); random.seed(5)
    GX, GY = L + 4, HW + 4                      # zone texturée autour du terrain
    W_, H_ = 2048, int(2048 * GY / GX)
    xs = np.linspace(-GX, GX, W_); ys = np.linspace(-GY, GY, H_)
    X, Y = np.meshgrid(xs, ys)
    n = noise(H_, W_, 24, 1)*.6 + noise(H_, W_, 6, 2)*.4
    stripe = ((np.floor((X + L) / 4.0)) % 2).astype(np.float32)
    inside = (np.abs(X) <= L) & (np.abs(Y) <= HW)
    g1 = np.array([.10, .36, .12]); g2 = np.array([.13, .43, .15]); out = np.array([.07, .26, .09])
    col = np.where(stripe[..., None] > .5, g1, g2) * (.82 + .3*n[..., None])
    col = np.where(inside[..., None], col, out*(.85 + .3*n[..., None]))
    lm = pitch_lines(X, Y, .1)
    col = np.where(lm[..., None], np.array([.92, .93, .9])*(.92 + .08*n[..., None]), col)
    turf = image('gazon_5v5', col)
    plane('gazon', -GX, -GY, GX, GY, 0.0, mat('gazon', (1, 1, 1), .95, img=turf))
    # sol béton autour
    conc = mat('beton', (.32, .33, .35), .9)
    for (x0, y0, x1, y1) in [(-70, -60, 70, -GY), (-70, GY, 70, 60), (-70, -GY, -GX, GY), (GX, -GY, 70, GY)]:
        plane('beton', x0, y0, x1, y1, -.01, conc)
    # bandes publicitaires (le jeu y met ses pubs animées : matériau "panneaux")
    pan = mat('panneaux', (.9, .9, .9), .5)
    bh, bt = .9, .15
    for s in (-1, 1):
        box('bande', 0, s*(HW + 1.2), bh/2, 2*L + 2.6, bt, bh, pan)
        for t in (-1, 1):
            z0, z1 = GW + 1.2, HW + 1.2; ln = z1 - z0
            box('bande', s*(L + 1.3), t*(z0 + ln/2), bh/2, bt, ln, bh, pan)
    # filets pare-ballons derrière les cages : poteaux + câbles
    metal = mat('metal', (.55, .57, .6), .35, .8)
    netm = mat('filet_pareballon', (.06, .07, .08), .9)
    for s in (-1, 1):
        x = s*(L + 2.4)
        for k in range(-4, 5):
            cyl('poteau', x, k*3.4, 0, 6, .06, metal, 8)
        for zz in (1.5, 3, 4.5, 6):
            box('cable', x, 0, zz, .04, 27.2, .04, netm)
        for k in range(-27, 28):
            box('maille', x, k*.5, 3.0, .02, .02, 6, netm)
    # tribunes sur les deux longueurs (sièges = matériau "foule" → le jeu y met des supporters)
    struct = mat('structure', (.18, .19, .22), .7, .3)
    foule = mat('foule', (.5, .5, .5), .9)
    for s in (-1, 1):
        y0 = s*(HW + 2.4)
        for r in range(6):
            yy = y0 + s*(r*.85 + .42); zz = .45 + r*.45
            box('marche', 0, yy, zz/2, 2*L - 2, .85, zz, struct)
            box('gradins', 0, yy, zz + .25, 2*L - 2.4, .7, .5, foule)
        # dos de tribune + toit
        box('mur_tribune', 0, y0 + s*5.4, 2.6, 2*L - 2, .3, 5.2, struct)
        for k in range(-3, 4):
            cyl('pilier', k*6.2, y0 + s*5.2, 0, 6.2, .12, metal, 8)
        box('toit', 0, y0 + s*3.0, 6.35, 2*L + 1, 6.4, .18, mat('toit', (.75, .78, .82), .4, .6))
    # projecteurs aux 4 coins
    led = mat('led', (1., .97, .9), .3, emit=6.)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx*(L + 1.5), sy*(HW + 2.0)
            cyl('mat', x, y, 0, 13, .16, metal, 10, .1)
            box('cadre_proj', x, y, 13.4, 2.4, .5, 1.2, struct, rz=math.atan2(-y, -x) + math.pi/2)
            box('led', x - sx*.2, y - sy*.2, 13.4, 2.1, .1, .9, led, rz=math.atan2(-y, -x) + math.pi/2)
    # club-house derrière le but
    brick = mat('brique', (.45, .2, .15), .85)
    box('clubhouse', -(L + 9), 0, 2.2, 6, 14, 4.4, brick)
    box('clubhouse_toit', -(L + 9), 0, 4.55, 6.6, 14.6, .3, struct)
    for k in range(-2, 3):
        box('fenetre', -(L + 5.98), k*2.6, 2.6, .05, 1.6, 1.2, mat('vitre', (.25, .45, .6), .1, .6))
    box('enseigne', -(L + 5.95), 0, 4.0, .08, 8, .7, mat('enseigne', (1., .42, .24), .4, emit=1.5))
    # bancs de touche (côté caméra)
    for s in (-1, 1):
        box('banc', s*5, -(HW + 1.9), .5, 4.2, .6, .1, struct)
        box('abri', s*5, -(HW + 2.2), 1.2, 4.4, .08, 1.6, mat('abri', (.6, .8, .95), .1, .2))
    join_by_material('stade5')
    export('stade5.glb')

# ------------------------------------------------------------------ BEACH SOCCER
def build_plage():
    clear(); MATS.clear(); random.seed(7)
    GX, GY = L + 6, HW + 6
    W_, H_ = 2048, int(2048 * GY / GX)
    xs = np.linspace(-GX, GX, W_); ys = np.linspace(-GY, GY, H_)
    X, Y = np.meshgrid(xs, ys)
    n = noise(H_, W_, 40, 3)*.5 + noise(H_, W_, 9, 4)*.3 + noise(H_, W_, 2, 5)*.2
    rip = .5 + .5*np.sin(X*2.2 + noise(H_, W_, 60, 6)*9)        # rides de sable
    sand = np.array([.86, .74, .52]) * (.82 + .2*n[..., None] + .05*rip[..., None])
    inside = (np.abs(X) <= L) & (np.abs(Y) <= HW)
    sand = np.where(inside[..., None], sand*np.array([1.0, .99, .97]) * (.95 + .08*noise(H_, W_, 14, 8)[..., None]), sand)
    # traces de pas / ballon : petites taches plus sombres
    rs = np.random.RandomState(9)
    for _ in range(220):
        cx, cy = rs.uniform(-L, L), rs.uniform(-HW, HW)
        sand -= (np.hypot(X - cx, Y - cy) < .13)[..., None] * .06
    lm = pitch_lines(X, Y, .14) & ~(np.hypot(X, Y) < .15) & ~(np.hypot(np.abs(X) - (L - 6.0), Y) < .12)
    sand = np.where(lm[..., None], np.array([.05, .3, .75]), sand)   # lignes bleues (bandes de beach soccer)
    simg = image('sable_terrain', sand)
    plane('sable_terrain', -GX, -GY, GX, GY, 0.0, mat('sable_terrain', (1, 1, 1), .98, img=simg))
    # sable tout autour (texture répétée)
    t = noise(512, 512, 16, 11)*.6 + noise(512, 512, 4, 12)*.4
    tile = np.array([.86, .74, .52]) * (.82 + .22*t[..., None])
    tim = image('sable_tuile', tile)
    sm = mat('sable', (1, 1, 1), .98, img=tim)
    for (x0, y0, x1, y1) in [(-90, -90, 90, -GY), (-90, GY, 90, 34), (-90, -GY, -GX, GY), (GX, -GY, 90, GY)]:
        plane('sable', x0, y0, x1, y1, -.005, sm, uvrep=((x1-x0)/8, (y1-y0)/8))
    # mer (côté opposé à la caméra) + écume
    plane('mer', -300, 34, 300, 400, -.25, mat('mer', (.03, .38, .55), .08, .1))
    plane('ecume', -300, 32.5, 300, 34.6, -.1, mat('ecume', (.95, .97, 1.0), .6))
    plane('sable_mouille', -300, 28, 300, 32.6, -.02, mat('sable_mouille', (.6, .5, .34), .35))
    # piquets + cordes autour du terrain
    wood = mat('bois', (.45, .3, .17), .85)
    rope = mat('corde', (.05, .3, .75), .7)
    for x in np.arange(-L - 1.5, L + 1.6, 3.0):
        for s in (-1, 1): cyl('piquet', x, s*(HW + 1.5), 0, .9, .05, wood, 6)
    for s in (-1, 1):
        box('corde', 0, s*(HW + 1.5), .82, 2*L + 3, .03, .03, rope)
    # drapeaux de coin
    flag = mat('drapeau', (1., .35, .1), .6)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cyl('mat_drapeau', sx*L, sy*HW, 0, 1.5, .025, mat('blanc', (.95, .95, .95), .5), 6)
            obj_from('drapeau', [(sx*L, sy*HW, 1.5), (sx*L, sy*HW, 1.15), (sx*L + .4*sx, sy*HW, 1.35)], [(0, 1, 2)], flag)
    # gradins en bois (côté mer + derrière les buts) — matériau "foule" pour les supporters
    foule = mat('foule', (.5, .5, .5), .9)
    for r in range(5):
        yy = HW + 3.2 + r*.9; zz = .4 + r*.42
        box('marche_bois', 0, yy, zz/2, 2*L - 4, .9, zz, wood)
        box('gradins', 0, yy, zz + .25, 2*L - 4.4, .72, .5, foule)
    for s in (-1, 1):
        for r in range(4):
            xx = s*(L + 3.4 + r*.9); zz = .4 + r*.42
            box('marche_bois', xx, 0, zz/2, .9, 2*HW - 6, zz, wood)
            box('gradins', xx, 0, zz + .25, .72, 2*HW - 6.4, .5, foule)
    # palmiers
    trunk = mat('tronc', (.42, .3, .2), .9)
    leaf = mat('palme', (.12, .45, .12), .7)
    coco = mat('coco', (.3, .2, .1), .7)
    spots = [(-L - 9, -HW - 6), (-L - 4, HW + 9), (L + 5, HW + 10), (L + 10, -HW - 4), (-8, -HW - 9), (9, -HW - 10),
             (-L - 14, 6), (L + 15, 3), (0, HW + 14), (-16, HW + 13), (17, HW + 14), (-L - 6, -HW - 14), (L + 4, -HW - 13)]
    for (px, py) in spots:
        h = random.uniform(6.5, 10); lean = random.uniform(-.25, .25); dirn = random.uniform(0, 6.28)
        segs = 7; x, y, z = px, py, 0
        for k in range(segs):
            dz = h/segs; nx = x + math.cos(dirn)*lean*dz*.5; ny = y + math.sin(dirn)*lean*dz*.5
            cyl('tronc', (x+nx)/2, (y+ny)/2, z, z + dz + .05, .2 - k*.015, trunk, 8, .19 - k*.015)
            x, y, z = nx, ny, z + dz
        for k in range(9):
            a = k/9*6.283 + random.uniform(-.2, .2); ln = random.uniform(2.6, 3.6)
            V, F = [], []
            for j in range(6):
                t2 = j/5; r = ln*t2; droop = -1.6*t2*t2 + .5*t2
                wdt = .55*math.sin(math.pi*min(1, t2*1.1 + .05))
                cx2, cy2, cz2 = x + math.cos(a)*r, y + math.sin(a)*r, z + droop
                ox, oy = -math.sin(a)*wdt, math.cos(a)*wdt
                V += [(cx2 + ox, cy2 + oy, cz2 - .12*wdt), (cx2 - ox, cy2 - oy, cz2 - .12*wdt), (cx2, cy2, cz2 + .05)]
            for j in range(5):
                b0 = j*3; b1 = b0 + 3
                F += [(b0, b1, b1 + 2, b0 + 2), (b0 + 2, b1 + 2, b1 + 1, b0 + 1)]
            obj_from('palme', V, F, leaf)
        for k in range(3):
            a = k*2.1; cyl('coco', x + math.cos(a)*.25, y + math.sin(a)*.25, z - .45, z - .15, .14, coco, 8, .12)
    # parasols + transats côté caméra
    cols = [(.95, .2, .2), (.1, .55, .95), (1, .8, .1), (.2, .8, .4), (1, .45, .7)]
    for k, px in enumerate(np.arange(-22, 23, 7.5)):
        py = -HW - 6.5 - (k % 2)*2.5; c = cols[k % len(cols)]
        cyl('pied_parasol', px, py, 0, 2.3, .03, mat('blanc', (.95, .95, .95), .5), 6)
        cyl('toile', px, py, 2.05, 2.5, 1.3, mat('toile%d' % (k % 5), c, .7), 12, .03)
        box('transat', px + .9, py - .6, .25, .7, 1.8, .12, mat('transat', (.95, .95, .92), .6), rz=.3)
    # paillote / bar de plage
    roof = mat('paille', (.72, .6, .35), .95)
    for (bx, by) in [(-L - 10, HW + 3), (L + 11, -HW - 2)]:
        for dx in (-1.8, 1.8):
            for dy in (-1.3, 1.3): cyl('poteau_bois', bx + dx, by + dy, 0, 2.6, .1, wood, 6)
        box('comptoir', bx, by - 1.3, .55, 3.8, .5, 1.1, wood)
        cyl('toit_paille', bx, by, 2.5, 3.9, 3.4, roof, 4, .05).rotation_euler[2] = math.pi/4
    # tableau d'affichage
    struct = mat('structure', (.12, .13, .16), .6)
    box('ecran_support', 0, HW + 9.6, 3, .3, .3, 6, struct)
    box('ecran', 0, HW + 9.4, 6.2, 7, .2, 2.4, mat('ecran', (.05, .4, .9), .3, emit=2.))
    join_by_material('plage')
    export('plage.glb')

build_stade5()
build_plage()
print('ARENES OK')
