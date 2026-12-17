# Alonek27 Football — intérieurs de boutiques : magasin de chaussures (rayons, présentoirs, bancs, caisse)
# + modèles de chaussures (basket, crampon) dont la tige est teintée par le jeu.
# Exporte boutiques.glb
import os, math, random, traceback
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 'build_arenes.py')).read().split('# ------------------------------------------------------------------ STADE')[0]
exec(_src, globals())
HERE = os.path.dirname(os.path.abspath(__file__))
import bpy, bmesh
LOG = os.path.join(HERE, 'boutiques_log.txt')

def group(name, objs):
    objs = [o for o in objs if o]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = objs[0]; o.name = name; o.data.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return o

def bevel_box(name, cx, cy, cz, sx, sy, sz, m, w=.05, seg=2):
    o = box(name, cx, cy, cz, sx, sy, sz, m)
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=w, segments=seg, affect='EDGES', profile=.5)
    bm.to_mesh(o.data); bm.free()
    for p in o.data.polygons: p.use_smooth = True
    return o

def loft(name, sections, m, smooth=True):
    """surface fermée passant par des sections (listes de points 3D de même taille)"""
    V, F = [], []; n = len(sections[0])
    for s in sections: V += s
    for i in range(len(sections) - 1):
        for j in range(n): F.append((i*n + j, i*n + (j + 1) % n, (i + 1)*n + (j + 1) % n, (i + 1)*n + j))
    F.append(tuple(range(n))[::-1]); F.append(tuple(range((len(sections) - 1)*n, len(sections)*n)))
    o = obj_from(name, V, F, m)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o

# ------------------------------------------------------------------ chaussure (pied droit, longueur ~0.30 m, pointe vers +X)
def chaussure(name, crampon=False):
    tige = mat('tige', (.9, .9, .9), .55); semelle = mat('semelle', (.95, .95, .93), .6); detail = mat('detail_chaussure', (.08, .08, .09), .5)
    P = []
    # semelle : contour de pied extrudé
    L, W = .30, .105
    pts = []
    for k in range(20):
        t = k / 20 * 2 * math.pi
        x = math.cos(t) * L/2; y = math.sin(t) * W/2 * (1.0 if x > 0 else .82) * (1 - .15 * (x / (L/2))**4)
        pts.append((x, y))
    P.append(loft('semelle', [[(x, y, 0) for x, y in pts], [(x*1.01, y*1.03, .03) for x, y in pts]], semelle))
    # tige : sections de plus en plus hautes vers le talon
    secs = []
    for k, x in enumerate([.15, .12, .07, .0, -.06, -.11, -.145]):
        h = [.035, .055, .075, .09, .12, .13, .125][k]; w = [.03, .045, .05, .052, .048, .044, .036][k]
        sec = []
        for j in range(12):
            a = j / 12 * 2 * math.pi
            sec.append((x, math.cos(a) * w, .03 + (math.sin(a) * .5 + .5) * h))
        secs.append(sec)
    P.append(loft('tige', secs, tige))
    # col (ouverture) et lacets
    P.append(box('col', -.09, 0, .15, .07, .07, .015, detail))
    for k in range(5): P.append(box('lacet', .07 - k*.025, 0, .108 + k*.008, .006, .05, .006, mat('lacets', (.97, .97, .97), .7)))
    # bande latérale (logo maison, pas de marque réelle)
    P.append(obj_from('bande', [(.06, .0525, .05), (-.07, .0505, .075), (-.08, .0505, .095), (.05, .053, .07)], [(0, 1, 2, 3)], detail))
    P.append(obj_from('bande', [(.06, -.0525, .05), (.05, -.053, .07), (-.08, -.0505, .095), (-.07, -.0505, .075)], [(0, 1, 2, 3)], detail))
    if crampon:
        for (x, y) in [(.11, .025), (.11, -.025), (.06, .035), (.06, -.035), (.01, .03), (.01, -.03), (-.08, .028), (-.08, -.028), (-.12, 0)]:
            P.append(cyl('crampon', x, y, -.018, 0, .009, detail, 8, .007))
    o = group(name, P)
    return o

# ------------------------------------------------------------------ magasin de chaussures (18 x 12 m, entrée côté -Y)
def magasin():
    P = []
    sol = mat('sol_beton_cire', (.72, .71, .69), .25); mur = mat('mur_boutique', (.93, .92, .9), .85); bois = mat('chene', (.62, .45, .3), .55)
    noir = mat('metal_noir', (.05, .05, .06), .35, .7); led = mat('led_rayon', (1, .97, .9), .3, emit=5.); vitre = mat('vitrine', (.7, .82, .9), .03, .5)
    cuir = mat('cuir_banc', (.32, .2, .13), .5); vert = mat('plante_b', (.15, .45, .2), .8); blanc = mat('blanc_comptoir', (.96, .96, .95), .3)
    W, D, H = 18, 12, 3.6
    P.append(plane('sol', -W/2, -D/2, W/2, D/2, 0, sol, (4, 3)))
    P.append(box('plafond', 0, 0, H + .05, W, D, .1, mat('plafond_b', (.15, .15, .16), .9)))
    P.append(box('mur_fond', 0, D/2, H/2, W, .2, H, mur)); P.append(box('mur_g', -W/2, 0, H/2, .2, D, H, mur)); P.append(box('mur_d', W/2, 0, H/2, .2, D, H, mur))
    # façade vitrée avec porte
    for x0, x1 in ((-W/2, -1.2), (1.2, W/2)): P.append(box('vitrine', (x0 + x1)/2, -D/2, H/2, x1 - x0, .08, H, vitre))
    P.append(box('linteau', 0, -D/2, H - .3, 2.4, .2, .6, noir))
    for x in (-1.2, 1.2): P.append(box('cadre_porte', x, -D/2, (H - .6)/2, .1, .2, H - .6, noir))
    # mur de chaussures au fond : montants + 4 étagères éclairées
    for x in [-7 + k*2 for k in range(8)]: P.append(box('montant', x, D/2 - .25, 1.4, .06, .4, 2.8, noir))
    for z in (.55, 1.05, 1.55, 2.05): P.append(box('etagere', 0, D/2 - .3, z, 14.2, .38, .04, bois)); P.append(box('led', 0, D/2 - .12, z + .3, 14, .03, .02, led))
    # rayons sur les murs latéraux
    for sx in (-1, 1):
        for y in [-3 + k*2.5 for k in range(4)]: P.append(box('montant', sx*(W/2 - .25), y - .25, 1.4, .4, .06, 2.8, noir))
        for z in (.55, 1.05, 1.55, 2.05): P.append(box('etagere', sx*(W/2 - .3), 1.0, z, .38, 8.2, .04, bois)); P.append(box('led', sx*(W/2 - .12), 1.0, z + .3, .02, 8, .02, led))
    # tables de présentation (plateau + pieds) et bancs d'essayage en cuir
    for x in (-3.5, 3.5):
        P.append(bevel_box('table', x, 0, .74, 2.6, 1.2, .06, bois, .02))
        for dx in (-1.15, 1.15):
            for dy in (-.5, .5): P.append(box('pied', x + dx, dy, .36, .05, .05, .72, noir))
        P.append(bevel_box('banc', x, -2.6, .42, 2.2, .55, .14, cuir, .04)); P.append(box('banc_pied', x, -2.6, .18, 2, .4, .36, noir))
    # caisse (comptoir + écran + terminal) et logo
    P.append(bevel_box('comptoir', 6.2, -3.2, .52, 2.8, .9, 1.04, blanc, .03)); P.append(box('plateau_c', 6.2, -3.2, 1.06, 2.9, 1, .04, bois))
    P.append(box('ecran_caisse', 6.6, -3.0, 1.3, .4, .05, .3, noir)); P.append(box('ecran_lum', 6.6, -3.03, 1.3, .36, .02, .26, mat('ecran_c', (.3, .6, 1), .2, emit=2.)))
    P.append(box('tpe', 5.8, -3.3, 1.12, .1, .16, .05, noir))
    P.append(box('logo_mur', 0, D/2 - .12, 3.05, 5, .04, .55, noir))
    # miroirs au sol, plantes, spots au plafond
    for (x, y) in ((-8.85, -4), (8.85, -4.6)): P.append(box('miroir', x, y, .6, .04, .8, 1.2, mat('miroir_b', (.88, .92, .96), .02, 1.)))
    for (x, y) in ((-8, -5.2), (8, -5.2), (-8.3, 5.3)): P.append(cyl('pot', x, y, 0, .5, .25, noir, 10)); P.append(cyl('plante', x, y, .5, 1.6, .45, vert, 7, .08))
    for x in (-6, -2, 2, 6):
        for y in (-3, 1, 4): P.append(cyl('spot', x, y, H - .1, H, .12, led, 10))
    # boîtes à chaussures empilées (réserve visible + sous les tables), vitrine sur podiums, affiches rétroéclairées, tapis, portant d'accessoires
    boites = [mat('boite_orange', (.95, .45, .12), .7), mat('boite_noire', (.08, .08, .09), .6), mat('boite_blanche', (.92, .92, .9), .6), mat('boite_bleue', (.12, .3, .7), .6)]
    rs = random.Random(4)
    for x in [-6.6 + k*1.0 for k in range(14)]:
        for lvl in range(2): P.append(box('boite', x + rs.uniform(-.05, .05), D/2 - .32, .12 + lvl*.18, .36, .24, .16, boites[int(abs(x)*10 + lvl) % 4]))
    for x in (-3.5, 3.5):
        for k in range(3): P.append(box('boite', x - .8 + k*.8, .2, .1 + (k % 2)*.0, .36, .24, .16, boites[k % 4])); P.append(box('boite', x - .8 + k*.8, .2, .27, .36, .24, .16, boites[(k + 1) % 4]))
    for x in (-6, -3.5, 3.5, 6):
        P.append(cyl('podium_vitrine', x, -D/2 + .9, 0, .35, .45, blanc, 24)); P.append(cyl('podium_led', x, -D/2 + .9, .35, .37, .46, led, 24))
    for x in (-5.5, 5.5):
        P.append(box('affiche_cadre', x, D/2 - .13, 2.95, 2.2, .05, .9, noir)); P.append(box('affiche', x, D/2 - .16, 2.95, 2.05, .02, .78, mat('affiche_lum', (.95, .55, .2), .4, emit=1.4)))
    P.append(box('tapis', 0, -1.2, .012, 3.2, 7.5, .02, mat('tapis_gris', (.25, .26, .28), 1)))
    P.append(box('portant', -6.4, -3.6, 1.5, 1.6, .05, .04, noir))
    for k in range(2): P.append(box('portant_pied', -7.15 + k*1.5, -3.6, .75, .05, .05, 1.5, noir))
    for k in range(6): P.append(box('chaussettes', -7.0 + k*.25, -3.6, 1.32, .12, .02, .3, [boites[0], boites[2], boites[3]][k % 3]))
    for x in (-6, -2, 2, 6): P.append(box('rail_spots', x, .5, H - .05, .06, 9, .06, noir))
    return group('magasin_chaussures', P)

try:
    clear(); MATS.clear()
    items = [magasin(), chaussure('basket', False), chaussure('crampon', True)]
    for o in items: o.location = (0, 0, 0)
    path = os.path.join(HERE, 'boutiques.glb')
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=False, export_apply=True, export_yup=True, export_materials='EXPORT', export_image_format='JPEG')
    open(LOG, 'w').write('OK %d' % os.path.getsize(path))
except Exception:
    open(LOG, 'w').write(traceback.format_exc())
