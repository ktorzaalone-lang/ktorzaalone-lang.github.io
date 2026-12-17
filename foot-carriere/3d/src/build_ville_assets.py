# Alonek27 Football — décor de ville réaliste (bâtiments, maisons, arbres, mobilier, voitures)
# Exporte ville_assets.glb : un objet par élément, centré à l'origine (le jeu les duplique en instances).
import os, math, random
import bmesh
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 'build_arenes.py')).read().split('# ------------------------------------------------------------------ STADE')[0]
exec(_src, globals())
HERE = os.path.dirname(os.path.abspath(__file__))
import bpy

def group(name, objs):
    """fusionne les pièces d'un élément en un seul objet (plusieurs matériaux gardés)"""
    objs = [o for o in objs if o]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = objs[0]; o.name = name; o.data.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return o

def bevel_box(name, cx, cy, cz, sx, sy, sz, m, w=.08, seg=2):
    o = box(name, cx, cy, cz, sx, sy, sz, m)
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=w, segments=seg, affect='EDGES', profile=.5)
    bm.to_mesh(o.data); bm.free(); return o

def blob(name, x, y, z, r, m, seed, sub=1, sq=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    rs = random.Random(seed)
    for v in bm.verts:
        k = 1 + rs.uniform(-.16, .16); v.co.x *= k*sq[0]; v.co.y *= k*sq[1]; v.co.z *= k*sq[2]
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = False
    o = bpy.data.objects.new(name, me); o.data.materials.append(m); bpy.context.collection.objects.link(o); o.location = (x, y, z)
    return o

# ------------------------------------------------------------------ matériaux communs
def M():
    return dict(
        pierre=mat('pierre', (.86, .8, .69), .85), pierre2=mat('pierre_fonce', (.74, .68, .58), .85),
        zinc=mat('zinc', (.36, .4, .45), .45, .6), vitre=mat('vitre', (.12, .18, .24), .08, .6),
        cadre=mat('cadre', (.93, .93, .9), .5), fer=mat('fer_forge', (.06, .06, .07), .5, .6),
        store=mat('store', (.65, .12, .12), .8), store2=mat('store_vert', (.12, .4, .26), .8),
        beton=mat('beton', (.62, .62, .63), .9), verre=mat('verre_bleu', (.35, .55, .7), .05, .7),
        brique=mat('brique', (.55, .25, .18), .85), crepi=mat('crepi', (.93, .88, .8), .9),
        tuile=mat('tuile', (.55, .2, .12), .8), bois=mat('bois', (.42, .27, .15), .8),
        tronc=mat('tronc', (.33, .24, .17), .9), feuille=mat('feuillage', (.2, .42, .16), .85), feuille2=mat('feuillage_clair', (.32, .52, .2), .85),
        haie=mat('haie', (.15, .36, .14), .9), metal=mat('metal_rue', (.18, .19, .21), .45, .7),
        lampe=mat('lampe', (1., .93, .75), .3, emit=6.), rouge=mat('feu_rouge', (1, .1, .05), .3, emit=4.), vert=mat('feu_vert', (.1, 1, .3), .3, emit=4.),
        pneu=mat('pneu', (.04, .04, .045), .9), jante=mat('jante', (.75, .76, .78), .3, .9),
        phare=mat('phare', (1, 1, .95), .2, emit=3.), feu_ar=mat('feu_arriere', (.8, .05, .05), .3, emit=1.5),
        carro=mat('carrosserie', (.8, .8, .82), .25, .6), plastique=mat('plastique', (.08, .08, .09), .6))

# ------------------------------------------------------------------ immeuble haussmannien
def haussmann(m):
    P = []; W, D, fl, fh = 20., 12., 6, 3.4
    P.append(box('h', 0, 0, fh*fl/2, W, D, fh*fl, m['pierre']))
    P.append(box('h', 0, 0, fh/2, W + .1, D + .1, fh, m['pierre2']))                 # rez-de-chaussée
    for z in (fh, fh*2, fh*5): P.append(box('h', 0, 0, z + .08, W + .3, D + .3, .16, m['pierre2']))   # corniches
    # toit mansardé + lucarnes + cheminées
    bmv = [(-W/2-.1, -D/2-.1, fh*fl), (W/2+.1, -D/2-.1, fh*fl), (W/2+.1, D/2+.1, fh*fl), (-W/2-.1, D/2+.1, fh*fl),
           (-W/2+1.2, -D/2+1.5, fh*fl + 3.2), (W/2-1.2, -D/2+1.5, fh*fl + 3.2), (W/2-1.2, D/2-1.5, fh*fl + 3.2), (-W/2+1.2, D/2-1.5, fh*fl + 3.2)]
    P.append(obj_from('toit', bmv, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], m['zinc']))
    for sy in (-1, 1):
        for x in (-6, -2, 2, 6):
            P.append(box('lucarne', x, sy*(D/2 - .9), fh*fl + 1.2, 1.2, 1.0, 1.6, m['pierre']))
            P.append(box('lucarne_v', x, sy*(D/2 - .38), fh*fl + 1.2, .8, .05, 1.0, m['vitre']))
    for x in (-7.5, 0, 7.5): P.append(box('chem', x, 0, fh*fl + 3.8, 1.4, .7, 1.6, m['brique']))
    # fenêtres sur les 4 faces
    for sy in (-1, 1):
        for f in range(1, fl):
            for x in (-7.5, -4.5, -1.5, 1.5, 4.5, 7.5):
                zc = f*fh + 1.6
                P.append(box('fen', x, sy*(D/2 + .02), zc, 1.25, .08, 1.9, m['vitre']))
                P.append(box('cad', x, sy*(D/2 + .05), zc + 1.02, 1.45, .1, .14, m['cadre']))
                P.append(box('cad', x, sy*(D/2 + .05), zc - 1.0, 1.45, .14, .12, m['pierre2']))
                if f in (2, 5): P.append(box('balcon', x, sy*(D/2 + .35), zc - .95, 1.6, .55, .08, m['pierre2']))
                if f in (2, 5): P.append(box('garde', x, sy*(D/2 + .6), zc - .5, 1.6, .04, .8, m['fer']))
        if f == fl - 1: pass
        # commerces au rez-de-chaussée + stores
        for k, x in enumerate((-6, 0, 6)):
            P.append(box('vitrine', x, sy*(D/2 + .03), 1.5, 4.4, .08, 2.4, m['vitre']))
            st = m['store'] if (k + (sy > 0)) % 2 else m['store2']
            P.append(obj_from('store', [(x-2.3, sy*(D/2+.02), 3.0), (x+2.3, sy*(D/2+.02), 3.0), (x+2.3, sy*(D/2+1.4), 2.55), (x-2.3, sy*(D/2+1.4), 2.55)], [(0, 1, 2, 3)], st))
    for sx in (-1, 1):
        for f in range(1, fl):
            for y in (-3, 0, 3):
                P.append(box('fen', sx*(W/2 + .02), y, f*fh + 1.6, .08, 1.25, 1.9, m['vitre']))
    return group('imm_haussmann', P)

# ------------------------------------------------------------------ immeuble moderne
def moderne(m):
    P = []; W, D, fl, fh = 18., 18., 10, 3.3
    P.append(box('core', 0, 0, fh*fl/2, W - .6, D - .6, fh*fl, m['verre']))
    for f in range(fl + 1): P.append(box('dalle', 0, 0, f*fh, W, D, .35, m['beton']))
    for s in (-1, 1):
        for k in range(-4, 5):
            P.append(box('meneau', k*2.0, s*(D/2 - .25), fh*fl/2, .12, .12, fh*fl, m['metal']))
            P.append(box('meneau', s*(W/2 - .25), k*2.0, fh*fl/2, .12, .12, fh*fl, m['metal']))
    P.append(box('hall', 0, -D/2 - .2, 2.2, 8, .3, 4.4, m['vitre']))
    P.append(box('auvent', 0, -D/2 - 1.6, 4.5, 9, 3, .2, m['beton']))
    P.append(box('techn', 3, 2, fh*fl + 1.2, 6, 5, 2.2, m['beton']))
    return group('imm_moderne', P)

# ------------------------------------------------------------------ maison individuelle
def maison(m):
    P = []; W, D, H = 11., 8., 5.6
    P.append(box('murs', 0, 0, H/2, W, D, H, m['crepi']))
    P.append(box('soubass', 0, 0, .3, W + .1, D + .1, .6, m['pierre2']))
    rv = [(-W/2-.5, -D/2-.6, H), (W/2+.5, -D/2-.6, H), (W/2+.5, D/2+.6, H), (-W/2-.5, D/2+.6, H), (-W/2-.5, 0, H + 3.2), (W/2+.5, 0, H + 3.2)]
    P.append(obj_from('toit', rv, [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5)], m['tuile']))
    for sx in (-1, 1): P.append(obj_from('pignon', [(sx*W/2, -D/2, H), (sx*W/2, D/2, H), (sx*W/2, 0, H + 3.0)], [(0, 1, 2)], m['crepi']))
    P.append(box('chem', 3, 1.5, H + 3, .9, .9, 2.2, m['brique']))
    for x, z in ((-3.2, 1.6), (3.2, 1.6), (-3.2, 4.2), (0, 4.2), (3.2, 4.2)):
        P.append(box('fen', x, -D/2 - .02, z, 1.4, .08, 1.3, m['vitre'])); P.append(box('volet', x - 1.0, -D/2 - .06, z, .5, .06, 1.4, m['store2'])); P.append(box('volet', x + 1.0, -D/2 - .06, z, .5, .06, 1.4, m['store2']))
    P.append(box('porte', 0, -D/2 - .03, 1.15, 1.2, .1, 2.3, m['bois']))
    P.append(box('perron', 0, -D/2 - .8, .12, 2.6, 1.4, .24, m['pierre2']))
    P.append(box('auvent', 0, -D/2 - .8, 2.7, 2.4, 1.5, .12, m['tuile']))
    P.append(box('garage', W/2 + 2.2, 0, 1.4, 4, 6.5, 2.8, m['crepi'])); P.append(box('porte_g', W/2 + 2.2, -3.27, 1.15, 3, .06, 2.2, m['cadre']))
    P.append(box('toit_g', W/2 + 2.2, 0, 2.9, 4.3, 6.8, .2, m['zinc']))
    return group('maison', P)

# ------------------------------------------------------------------ végétation
def arbre(m, name='arbre', seed=1, h=7.):
    P = [cyl('tronc', 0, 0, 0, h*.55, .28, m['tronc'], 8, .18)]
    rs = random.Random(seed)
    for k in range(5):
        a = k*1.3; r = rs.uniform(1.6, 2.3)
        P.append(blob('cime', math.cos(a)*1.1*(k > 0), math.sin(a)*1.1*(k > 0), h*.62 + rs.uniform(0, 1.6) + (1.4 if k == 0 else 0), r, m['feuille'] if k % 2 else m['feuille2'], seed*10 + k, 1, (1, 1, .85)))
    return group(name, P)
def haie(m):
    return group('haie', [blob('haie', x, 0, .55, .7, m['haie'], 40 + i, 1, (1.1, .75, .8)) for i, x in enumerate((-1.6, -.5, .6, 1.6))])
def buisson(m):
    return group('buisson', [blob('b', 0, 0, .5, .75, m['feuille2'], 77, 1, (1, 1, .8)), blob('b', .5, .3, .45, .55, m['haie'], 78, 1)])

# ------------------------------------------------------------------ mobilier urbain
def lampadaire(m):
    P = [cyl('pied', 0, 0, 0, 6.2, .1, m['metal'], 8, .07), box('bras', .7, 0, 6.15, 1.5, .1, .1, m['metal']),
         box('tete', 1.45, 0, 6.05, .7, .32, .14, m['metal']), box('led', 1.45, 0, 5.97, .6, .26, .03, m['lampe']),
         cyl('socle', 0, 0, 0, .5, .18, m['metal'], 8)]
    return group('lampadaire', P)
def banc(m):
    P = [box('assise', 0, 0, .45, 1.8, .45, .06, m['bois']), box('dos', 0, .22, .78, 1.8, .06, .4, m['bois'])]
    for x in (-.75, .75): P += [box('pied', x, 0, .22, .08, .45, .45, m['metal']), box('pied', x, .22, .55, .08, .06, .6, m['metal'])]
    return group('banc', P)
def poubelle(m):
    return group('poubelle', [cyl('p', 0, 0, .1, .95, .26, m['store2'], 10), cyl('p', 0, 0, 0, .1, .2, m['metal'], 8), cyl('cou', 0, 0, .95, 1.0, .28, m['metal'], 10)])
def abribus(m):
    P = [box('toit', 0, 0, 2.6, 4, 1.6, .1, m['metal']), box('fond', 0, .75, 1.35, 4, .04, 2.3, m['vitre']),
         box('pub', 1.98, 0, 1.4, .06, 1.4, 2.0, m['lampe']), box('banc', 0, .5, .48, 2.6, .35, .06, m['metal'])]
    for x in (-1.95, 1.95): P.append(box('pied', x, .7, 1.3, .08, .08, 2.6, m['metal']))
    return group('abribus', P)
def feu(m):
    P = [cyl('mat', 0, 0, 0, 3.4, .07, m['metal'], 8), box('boitier', 0, 0, 3.1, .32, .28, .95, m['plastique'])]
    P += [box('r', 0, -.15, 3.42, .2, .03, .2, m['rouge']), box('o', 0, -.15, 3.12, .2, .03, .2, mat('feu_orange', (1, .55, .05), .3, emit=1.)), box('v', 0, -.15, 2.82, .2, .03, .2, m['vert'])]
    return group('feu', P)
def panneau(m):
    return group('panneau', [cyl('mat', 0, 0, 0, 2.6, .04, m['metal'], 6), box('pan', 0, -.03, 2.55, .7, .03, .7, mat('panneau_bleu', (.1, .3, .75), .5)),
                             box('fleche', 0, -.05, 2.55, .45, .02, .12, m['cadre'])])

# ------------------------------------------------------------------ voitures
def wheel(x, y, r, m):
    P = [cyl('pneu', x, y, r, r, r, m['pneu'], 16)]
    o = P[0]; o.rotation_euler = (math.pi/2, 0, 0); o.location = (x, y, r)
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=r, radius2=r, depth=.24)
    me = bpy.data.meshes.new('roue'); bm.to_mesh(me); bm.free(); o.data = me; o.data.materials.append(m['pneu'])
    j = cyl('jante', x, y, r, r, r*.6, m['jante'], 10); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=r*.62, radius2=r*.62, depth=.26)
    me = bpy.data.meshes.new('jante'); bm.to_mesh(me); bm.free(); j.data = me; j.data.materials.append(m['jante']); j.rotation_euler = (math.pi/2, 0, 0); j.location = (x, y, r)
    return [o, j]
def car(m, name, L, W, H, cab, cabL, cabOff, low, r=.34, spoiler=False):
    """voiture orientée vers +X ; carrosserie (teintée par le jeu), vitres, phares, roues"""
    P = [bevel_box('caisse', 0, 0, low + (H - cab)/2, L, W, H - cab, m['carro'], .14, 3)]
    P.append(bevel_box('habitacle', cabOff, 0, low + H - cab + cab/2 - .02, cabL, W - .18, cab, m['vitre'], .16, 3))
    P.append(box('toit', cabOff - .05, 0, low + H - .04, cabL*.72, W - .3, .07, m['carro']))
    for s in (-1, 1):
        P.append(box('phare', L/2 - .02, s*(W/2 - .3), low + (H - cab)*.72, .06, .38, .14, m['phare']))
        P.append(box('feu_ar', -L/2 + .02, s*(W/2 - .3), low + (H - cab)*.72, .06, .38, .13, m['feu_ar']))
        P.append(box('retro', cabOff + cabL/2 - .15, s*(W/2 + .08), low + H - cab + .1, .18, .16, .1, m['carro']))
    P.append(box('calandre', L/2 - .01, 0, low + .3, .05, W*.5, .22, m['plastique']))
    P.append(box('parechoc', -L/2 + .01, 0, low + .22, .08, W - .1, .2, m['plastique']))
    if spoiler: P += [box('aileron', -L/2 + .25, 0, low + H - cab + .38, .35, W - .2, .05, m['plastique']), box('a_pied', -L/2 + .3, .5, low + H - cab + .2, .1, .06, .35, m['plastique']), box('a_pied', -L/2 + .3, -.5, low + H - cab + .2, .1, .06, .35, m['plastique'])]
    for x in (L/2 - .8, -L/2 + .8):
        for s in (-1, 1): P += wheel(x, s*(W/2 - .12), r, m)
    return group(name, P)

import traceback
LOG=os.path.join(HERE,'ville_assets_log.txt')
try:
    clear(); MATS.clear(); m = M()
    items = [haussmann(m), moderne(m), maison(m), arbre(m, 'arbre', 1, 7.5), arbre(m, 'arbre2', 2, 6.0), haie(m), buisson(m), lampadaire(m), banc(m), poubelle(m), abribus(m), feu(m), panneau(m),
             car(m, 'voiture_citadine', 3.9, 1.75, 1.5, .62, 2.0, -.15, .12),
             car(m, 'voiture_berline', 4.8, 1.85, 1.45, .55, 2.4, -.2, .14),
             car(m, 'voiture_suv', 4.7, 1.95, 1.8, .7, 2.6, -.25, .22, .4),
             car(m, 'voiture_sport', 4.5, 1.95, 1.22, .45, 1.8, -.35, .1, .36, True),
             car(m, 'voiture_supercar', 4.6, 2.05, 1.12, .42, 1.6, -.1, .08, .37, True)]
    for o in items: o.location = (0, 0, 0)
    path = os.path.join(HERE, 'ville_assets.glb')
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=False, export_apply=True, export_yup=True, export_materials='EXPORT')
    print('EXPORT', path, os.path.getsize(path)); print('ASSETS OK')
    
    open(LOG,'w').write('OK')
except Exception:
    open(LOG,'w').write(traceback.format_exc())
