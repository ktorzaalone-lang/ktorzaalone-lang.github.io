# Alonek27 Football — lieux de la ville : grand stade (style Vélodrome), gare, aéroport + avions,
# boutiques de luxe, restos (boulangerie, burger, pizzeria, supermarché) et intérieur de maison.
# Exporte lieux.glb (un objet par lieu, centré à l'origine).
import os, math, random, traceback
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 'build_arenes.py')).read().split('# ------------------------------------------------------------------ STADE')[0]
exec(_src, globals())
HERE = os.path.dirname(os.path.abspath(__file__))
import bpy, bmesh
LOG = os.path.join(HERE, 'lieux_log.txt')

def group(name, objs):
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

def grid_mesh(name, f, nu, nv, m, closed_u=True):
    """surface paramétrique f(u,v)->(x,y,z), u in [0,1) autour, v in [0,1]"""
    V, F = [], []
    cu = nu if closed_u else nu + 1
    for i in range(cu):
        for j in range(nv + 1): V.append(f(i/nu, j/nv))
    for i in range(nu if closed_u else nu):
        i2 = (i + 1) % cu if closed_u else i + 1
        for j in range(nv): F.append((i*(nv+1)+j, i2*(nv+1)+j, i2*(nv+1)+j+1, i*(nv+1)+j+1))
    return obj_from(name, V, F, m)

def ellipse(a, b, t): return a*math.cos(t*2*math.pi), b*math.sin(t*2*math.pi)

# ------------------------------------------------------------------ GRAND STADE (style Vélodrome)
def stade_grand():
    P = []
    # pelouse 11v11 rayée + lignes
    Lh, Wh = 52.5, 34.
    W_, H_ = 1024, 680
    X, Y = np.meshgrid(np.linspace(-Lh - 4, Lh + 4, W_), np.linspace(-Wh - 4, Wh + 4, H_))
    col = np.where((np.floor((X + Lh) / 5.25) % 2)[..., None] > .5, np.array([.12, .42, .14]), np.array([.15, .5, .17]))
    ax, ay = np.abs(X), np.abs(Y); w = .14
    lm = ((np.abs(ax - Lh) < w/2) & (ay <= Wh)) | ((np.abs(ay - Wh) < w/2) & (ax <= Lh)) | ((np.abs(X) < w/2) & (ay <= Wh)) | (np.abs(np.hypot(X, Y) - 9.15) < w/2)
    lm |= (np.abs(ax - (Lh - 16.5)) < w/2) & (ay <= 20.16); lm |= (np.abs(ay - 20.16) < w/2) & (ax >= Lh - 16.5) & (ax <= Lh)
    lm |= (np.abs(ax - (Lh - 5.5)) < w/2) & (ay <= 9.16); lm |= (np.abs(ay - 9.16) < w/2) & (ax >= Lh - 5.5) & (ax <= Lh)
    col = np.where(lm[..., None], np.array([.93, .93, .9]), col)
    im = image('pelouse_grand', col)
    P.append(plane('pelouse', -Lh - 4, -Wh - 4, Lh + 4, Wh + 4, .02, mat('pelouse_grand', (1, 1, 1), .95, img=im)))
    P.append(plane('piste', -80, -64, 80, 64, 0., mat('piste_beton', (.35, .36, .38), .9)))
    foule = mat('foule', (.5, .5, .5), .9); beton = mat('beton_stade', (.78, .78, .8), .8)
    blanc = mat('toit_blanc', (.96, .97, .98), .35, .1); bleu = mat('bleu_vel', (.16, .62, .86), .5)
    # tribune basse puis tribune haute (ellipses)
    def tier(a0, b0, a1, b1, z0, z1, name):
        return grid_mesh(name, lambda u, v: (*ellipse(a0 + (a1 - a0)*v, b0 + (b1 - b0)*v, u), z0 + (z1 - z0)*v), 72, 6, foule)
    P.append(tier(60, 42, 74, 56, .8, 14, 'tribune_basse'))
    P.append(tier(75, 57, 86, 68, 17, 32, 'tribune_haute'))
    # coursive entre les tribunes + bandeau bleu
    P.append(grid_mesh('coursive', lambda u, v: (*ellipse(74 + v, 56 + v, u), 14 + 3*v), 72, 1, beton))
    P.append(grid_mesh('bandeau', lambda u, v: (*ellipse(74.2, 56.2, u), 14 + 3*v), 72, 1, bleu))
    # façade extérieure (mur elliptique + nervures blanches)
    P.append(grid_mesh('facade', lambda u, v: (*ellipse(87 + 2*v, 69 + 2*v, u), 34*(1 - v) + 0*v if False else 34*v), 72, 1, beton))
    for k in range(48):
        t = k/48; x, y = ellipse(89.2, 71.2, t); a = math.atan2(y, x)
        P.append(box('nervure', x, y, 19, 1.2, .9, 38, blanc, rz=a))
    # toit en vagues blanches (signature du Vélodrome)
    P.append(grid_mesh('toit', lambda u, v: (*ellipse(62 + 30*v, 44 + 30*v, u), 36 + 4.5*math.sin(u*2*math.pi*10)*v + 2*v), 120, 4, blanc))
    P.append(grid_mesh('toit_bord', lambda u, v: (*ellipse(62, 44, u), 35.5 + 1.2*v), 120, 1, mat('led_toit', (1, .98, .9), .3, emit=5.)))
    # parvis + escaliers d'accès
    P.append(plane('parvis', -110, -90, 110, 90, -.02, mat('parvis', (.72, .7, .66), .9)))
    for k in range(8):
        t = k/8; x, y = ellipse(92, 74, t); a = math.atan2(y, x)
        P.append(box('escalier', x, y, 4, 6, 3, 8, beton, rz=a))
    return group('stade_grand', P)

# ------------------------------------------------------------------ GARE
def gare():
    P = []; pierre = mat('pierre_gare', (.82, .76, .66), .8); verre = mat('verre_gare', (.55, .72, .82), .05, .6); metal = mat('metal_gare', (.25, .3, .35), .4, .8)
    P.append(box('batiment', 0, 0, 9, 60, 16, 18, pierre))
    P.append(box('corniche', 0, 0, 18.4, 61, 17, .8, mat('pierre_fonce_g', (.7, .64, .55), .8)))
    # grande verrière en arc sur la façade
    arc = [(math.cos(t)*12, -8.05, 6 + math.sin(t)*10) for t in np.linspace(0, math.pi, 17)]
    P.append(obj_from('verriere', arc, [tuple(range(len(arc)))], verre))
    P.append(box('verriere_bas', 0, -8.05, 3, 24, .1, 6, verre))
    for x in np.linspace(-11, 11, 9): P.append(box('meneau', x, -8.15, 8, .25, .2, 16, metal))
    # horloge + tour
    P.append(box('tour', 26, 0, 16, 7, 7, 32, pierre)); P.append(box('toit_tour', 26, 0, 33, 8, 8, 2, metal))
    P.append(cyl('horloge', 26, -3.6, 24, 24.2, 2.2, mat('cadran', (.97, .96, .9), .4), 32)); P[-1].rotation_euler = (math.pi/2, 0, 0); P[-1].location = (26, -3.6, 24)
    P.append(box('aiguille', 26, -3.8, 24.6, .15, .05, 1.6, metal)); P.append(box('aiguille', 26.5, -3.8, 24, 1.1, .05, .15, metal))
    # halle des quais (voûte vitrée) derrière
    def vault(u, v): t = v*math.pi; return (-30 + 60*u, 8 + 14 + 14*math.cos(t), 2 + 14*math.sin(t))
    P.append(grid_mesh('halle', lambda u, v: (-30 + 60*v, 8 + 14 - 14*math.cos(u*math.pi), 2 + 14*math.sin(u*math.pi)), 16, 1, verre, closed_u=False))
    for x in np.linspace(-30, 30, 11):
        for k in range(16):
            a0, a1 = k/16*math.pi, (k + 1)/16*math.pi
            P.append(obj_from('arc', [(x - .2, 22 - 14*math.cos(a0), 2 + 14*math.sin(a0)), (x + .2, 22 - 14*math.cos(a0), 2 + 14*math.sin(a0)), (x + .2, 22 - 14*math.cos(a1), 2 + 14*math.sin(a1)), (x - .2, 22 - 14*math.cos(a1), 2 + 14*math.sin(a1))], [(0, 1, 2, 3)], metal))
    for y in (14, 22, 30):
        P.append(box('quai', 0, y, .5, 60, 3, 1, mat('quai', (.6, .6, .6), .9)))
        P.append(box('ligne_jaune', 0, y - 1.4, 1.02, 60, .15, .02, mat('jaune', (1, .82, .1), .6)))
    for y in (18, 26):
        for dy in (-.72, .72): P.append(box('rail', 0, y + dy, .15, 64, .1, .15, metal))
        P.append(box('ballast', 0, y, .05, 64, 3, .1, mat('ballast', (.35, .32, .3), 1)))
    # TGV
    tgv = mat('tgv_blanc', (.95, .96, .97), .3, .2); bande = mat('tgv_bleu', (.1, .25, .6), .4)
    for k in range(3):
        P.append(bevel_box('voiture', -18 + k*20, 18, 2.4, 19, 3, 3.6, tgv, .4, 3))
        P.append(box('fenetres', -18 + k*20, 18, 3, 17, 3.06, .7, mat('vitre_tgv', (.08, .1, .14), .1, .5)))
        P.append(box('bande', -18 + k*20, 18, 1.6, 19.05, 3.06, .35, bande))
    P.append(obj_from('nez', [(11.5, 16.5, .7), (11.5, 19.5, .7), (11.5, 19.5, 4.2), (11.5, 16.5, 4.2), (18, 18, 1.4)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], tgv))
    return group('gare', P)

# ------------------------------------------------------------------ AÉROPORT + avions
def avion(name, L, span, col_tail):
    P = []; blanc = mat('avion_blanc', (.96, .96, .97), .3, .3); gris = mat('avion_gris', (.7, .72, .75), .35, .6)
    fus = cyl('fuselage', 0, 0, 0, L, L*.055, blanc, 20); fus.rotation_euler = (0, math.pi/2, 0); fus.location = (0, 0, L*.08); P.append(fus)
    nose = cyl('nez', 0, 0, 0, L*.12, L*.055, blanc, 20, .02); nose.rotation_euler = (0, math.pi/2, 0); nose.location = (L/2 + L*.06, 0, L*.08); P.append(nose)
    tail = cyl('queue', 0, 0, 0, L*.14, L*.055, blanc, 20, .03); tail.rotation_euler = (0, -math.pi/2, 0); tail.location = (-L/2 - L*.07, 0, L*.09); P.append(tail)
    P.append(obj_from('aile', [(L*.12, 0, L*.06), (-L*.08, -span/2, L*.07), (-L*.14, -span/2, L*.07), (-L*.1, 0, L*.06)], [(0, 1, 2, 3)], gris))
    P.append(obj_from('aile', [(L*.12, 0, L*.06), (-L*.1, 0, L*.06), (-L*.14, span/2, L*.07), (-L*.08, span/2, L*.07)], [(0, 1, 2, 3)], gris))
    P.append(obj_from('derive', [(-L*.36, 0, L*.12), (-L*.52, 0, L*.12), (-L*.56, 0, L*.32), (-L*.47, 0, L*.32)], [(0, 1, 2, 3)], mat('derive_' + name, col_tail, .4)))
    P.append(obj_from('stab', [(-L*.44, 0, L*.12), (-L*.54, -L*.16, L*.13), (-L*.57, -L*.16, L*.13), (-L*.55, 0, L*.12), (-L*.57, L*.16, L*.13), (-L*.54, L*.16, L*.13)], [(0, 1, 2, 3), (0, 3, 4, 5)], gris))
    for s in (-1, 1):
        e = cyl('reacteur', 0, 0, 0, L*.12, L*.03, gris, 14); e.rotation_euler = (0, math.pi/2, 0); e.location = (L*.02, s*span*.22, L*.035); P.append(e)
    P.append(box('hublots', L*.05, 0, L*.1, L*.75, L*.112, L*.012, mat('hublots', (.06, .08, .12), .1, .5)))
    for x in (L*.3, -L*.05): P.append(cyl('train', x, 0, 0, L*.04, L*.012, mat('pneu_av', (.05, .05, .05), .9), 8))
    return group(name, P)

def aeroport():
    P = []; verre = mat('verre_aero', (.45, .65, .8), .04, .7); blanc = mat('blanc_aero', (.95, .95, .96), .3, .2); beton = mat('beton_aero', (.6, .61, .63), .9)
    P.append(box('terminal', 0, 0, 7, 90, 30, 14, verre))
    P.append(grid_mesh('toit_vague', lambda u, v: (-48 + 96*u, -17 + 34*v, 14.5 + 3*math.sin(u*math.pi*3) + 2*math.sin(v*math.pi)), 30, 6, blanc, closed_u=False))
    for x in np.linspace(-44, 44, 23): P.append(box('pilier', x, -15.3, 7, .5, .5, 14, blanc))
    for k, x in enumerate((-30, -10, 10, 30)):   # passerelles
        P.append(box('passerelle', x, 24, 5, 3.4, 18, 3.4, beton)); P.append(box('passerelle_v', x, 15.4, 5, 3.6, .3, 3, verre))
    P.append(cyl('tour', 60, 30, 0, 38, 2.6, beton, 16, 2.0)); P.append(cyl('vigie', 60, 30, 38, 43, 5, verre, 16, 6)); P.append(cyl('toit_vigie', 60, 30, 43, 44, 6.2, blanc, 16, 1))
    P.append(plane('tarmac', -100, 15, 100, 90, .01, mat('tarmac', (.38, .39, .41), .9)))
    P.append(box('parking_auvent', 0, -24, 4, 60, 10, .3, blanc))
    for x in np.linspace(-28, 28, 8): P.append(box('pied_auvent', x, -24, 2, .3, .3, 4, blanc))
    return group('aeroport', P)

def piste():
    P = [plane('piste', -260, -22, 260, 22, .02, mat('piste_avion', (.2, .2, .22), .85))]
    w = mat('marquage', (.95, .95, .95), .5)
    for x in np.arange(-240, 241, 30): P.append(box('axe', x, 0, .04, 14, .8, .02, w))
    for s in (-1, 1):
        for k in range(-5, 6): P.append(box('seuil', s*250, k*3.2, .04, 18, 1.6, .02, w))
        P.append(box('bord', 0, s*20.5, .04, 520, .6, .02, w))
    return group('piste', P)

# ------------------------------------------------------------------ BOUTIQUE DE LUXE (moderne)
def boutique_luxe():
    P = []; marbre = mat('marbre_noir', (.06, .06, .07), .15, .1); or_ = mat('or', (.86, .68, .3), .2, 1.); verre = mat('vitrine_luxe', (.75, .85, .9), .02, .5)
    lum = mat('lumiere_vitrine', (1, .95, .85), .3, emit=3.); blanc = mat('marbre_blanc', (.94, .93, .9), .15)
    P.append(box('socle', 0, 0, .25, 26, 16, .5, blanc))
    P.append(box('fond', 0, 3, 6, 26, 10, 12, marbre))
    P.append(box('vitrine', 0, -2.05, 4, 24, .12, 7.4, verre))
    for x in (-12.6, 12.6): P.append(box('pilier', x, -2.2, 6, 1, 1, 12, marbre))
    P.append(box('linteau', 0, -2.2, 10, 26.2, 1.1, 4, marbre))
    for z in (8.2, 11.8): P.append(box('filet_or', 0, -2.78, z, 26.2, .06, .12, or_))
    P.append(box('auvent', 0, -4, 8, 20, 3.6, .25, marbre)); P.append(box('auvent_led', 0, -4, 7.85, 19, 3.2, .05, lum))
    for x in (-8, -3, 3, 8):    # présentoirs éclairés derrière la vitrine
        P.append(box('podium', x, .3, .9, 2.2, 2.2, 1.3, blanc)); P.append(box('spot', x, .3, 7.2, 1.2, 1.2, .1, lum))
    P.append(box('tapis', 0, -3.5, .52, 4, 3, .04, mat('tapis_rouge', (.55, .05, .08), .9)))
    for x in (-2.6, 2.6): P.append(cyl('poteau_or', x, -4.8, .5, 1.5, .08, or_, 10))
    return group('boutique_luxe', P)

# ------------------------------------------------------------------ RESTOS
def boulangerie():
    P = []; facade = mat('bois_bleu', (.12, .22, .4), .6); creme = mat('creme', (.95, .9, .8), .8)
    P.append(box('murs', 0, 2, 6, 18, 10, 12, creme))
    P.append(box('devanture', 0, -3.05, 3, 16, .4, 6, facade))
    P.append(box('vitre', 0, -3.3, 2.6, 12, .1, 3.6, mat('vitre_b', (.6, .72, .8), .05, .4)))
    P.append(box('pains', 0, -2.9, 1.3, 11, 1, .5, mat('pain', (.78, .52, .25), .8)))
    P.append(obj_from('store', [(-8, -3.3, 6.2), (8, -3.3, 6.2), (8, -6, 5), (-8, -6, 5)], [(0, 1, 2, 3)], mat('store_raye', (.85, .2, .2), .8)))
    for x in (-5, 5):
        P.append(cyl('table', x, -7.5, 0, .75, .5, mat('table_metal', (.2, .2, .22), .4, .6), 12)); P.append(cyl('chaise', x + 1, -7.5, 0, .45, .25, facade, 8))
    return group('boulangerie', P)
def fastfood():
    P = []; rouge = mat('rouge_burger', (.82, .12, .1), .5); jaune = mat('jaune_burger', (1, .76, .1), .5); verre = mat('vitre_ff', (.5, .6, .7), .05, .5)
    P.append(box('corps', 0, 0, 4, 22, 14, 8, rouge)); P.append(box('bandeau', 0, 0, 8.6, 22.4, 14.4, 1.2, jaune))
    P.append(box('vitrine', 0, -7.05, 3.2, 18, .1, 4.6, verre))
    P.append(box('drive', 12, 0, 2.5, 2, 6, 5, jaune))
    P.append(box('totem', -14, -10, 7, 1, 1, 14, rouge)); P.append(box('totem_tete', -14, -10, 14, 4, 1.2, 3, jaune))
    for x in (-6, 0, 6): P.append(box('parasol_t', x, -11, 2.6, 2.6, 2.6, .15, jaune)); P.append(cyl('pied', x, -11, 0, 2.6, .05, rouge, 6))
    return group('fastfood', P)
def pizzeria():
    P = []; brique = mat('brique_pizza', (.62, .3, .2), .85); vert = mat('vert_it', (.1, .5, .25), .6)
    P.append(box('corps', 0, 1, 5, 16, 12, 10, brique))
    P.append(box('vitrine', 0, -5.05, 2.8, 12, .1, 3.8, mat('vitre_p', (.7, .55, .35), .05, .3, emit=.6)))
    P.append(obj_from('store', [(-7, -5.1, 5.6), (7, -5.1, 5.6), (7, -7.8, 4.6), (-7, -7.8, 4.6)], [(0, 1, 2, 3)], vert))
    P.append(box('four', 0, 6.9, 7, 3, 1.5, 6, brique)); P.append(cyl('cheminee', 0, 7, 10, 13, .6, brique, 10))
    for x in (-4, 0, 4): P.append(cyl('table', x, -9, 0, .75, .55, mat('nappe', (.9, .9, .88), .8), 12))
    return group('pizzeria', P)
def supermarche():
    P = []; blanc = mat('blanc_sm', (.93, .93, .94), .6); vert = mat('vert_sm', (.1, .55, .3), .5)
    P.append(box('hall', 0, 4, 5, 36, 20, 10, blanc)); P.append(box('bandeau', 0, -6.1, 8.5, 36.2, .4, 2.6, vert))
    P.append(box('entree', 0, -6.05, 2.5, 10, .1, 5, mat('vitre_sm', (.55, .7, .8), .05, .5)))
    P.append(box('auvent', 0, -9, 4.5, 30, 6, .3, blanc))
    for x in np.linspace(-14, 14, 6): P.append(cyl('pilier', x, -11.6, 0, 4.5, .15, vert, 8))
    for k in range(6): P.append(box('caddies', -15 + k*.6, -11, .5, .5, 1, 1, mat('caddie', (.75, .75, .78), .3, .8)))
    return group('supermarche', P)

# ------------------------------------------------------------------ INTÉRIEUR DE MAISON (salon, cuisine, chambre)
def interieur():
    P = []; parquet = mat('parquet', (.55, .38, .22), .6); mur = mat('mur_int', (.93, .9, .85), .9); plafond = mat('plafond', (.97, .97, .96), .9)
    tissu = mat('canape', (.2, .24, .3), .9); bois = mat('bois_int', (.35, .23, .14), .6); noir = mat('noir_brillant', (.03, .03, .04), .15, .3)
    ecran = mat('ecran_tv', (.15, .35, .6), .2, emit=2.); blanc = mat('blanc_int', (.96, .96, .96), .4); lampe = mat('lampe_int', (1, .93, .78), .3, emit=6.)
    W, D, H = 20, 14, 3.4
    P.append(plane('sol', -W/2, -D/2, W/2, D/2, 0, parquet, (6, 4)))
    P.append(box('plafond', 0, 0, H + .05, W, D, .1, plafond))
    for (x, y, w, d) in [(0, -D/2, W, .2), (0, D/2, W, .2), (-W/2, 0, .2, D), (W/2, 0, .2, D), (2, 0, .2, 8)]:
        P.append(box('mur', x, y, H/2, w, d, H, mur))
    # fenêtres lumineuses
    for x in (-6, 0, 6): P.append(box('fenetre', x, D/2 - .12, 1.8, 2.4, .05, 1.8, mat('fenetre_jour', (.75, .88, 1.), .1, emit=1.5)))
    # salon
    P.append(box('tapis', -5, 0, .02, 5, 3.6, .03, mat('tapis', (.6, .55, .48), 1)))
    P.append(bevel_box('canape', -5, 2.4, .45, 4, 1.1, .9, tissu, .12)); P.append(bevel_box('dossier', -5, 2.95, .95, 4, .3, 1, tissu, .1))
    P.append(box('table_basse', -5, .3, .25, 1.8, .9, .5, bois))
    P.append(box('meuble_tv', -5, -6.4, .3, 3.6, .6, .6, noir)); P.append(box('tv', -5, -6.5, 1.5, 3.2, .08, 1.8, noir)); P.append(box('tv_ecran', -5, -6.44, 1.5, 3.0, .02, 1.66, ecran))
    P.append(cyl('plante_pot', -9, -6, 0, .6, .3, blanc, 10)); P.append(cyl('plante', -9, -6, .6, 1.8, .55, mat('plante', (.15, .45, .18), .8), 8, .1))
    # cuisine
    P.append(box('plan_travail', -7, 6.2, .45, 6, .7, .9, blanc)); P.append(box('frigo', -9.3, 6.2, 1, .9, .8, 2, mat('inox', (.75, .76, .78), .25, .9)))
    P.append(box('ilot', -5.5, 3.9, .45, 3, 1, .9, bois))
    # chambre (derrière la cloison)
    P.append(bevel_box('lit', 6.5, 3.5, .35, 2.4, 3.2, .7, blanc, .08)); P.append(box('tete_lit', 6.5, 5.2, .9, 2.6, .2, 1.4, bois))
    P.append(box('couette', 6.5, 3.2, .72, 2.4, 2.4, .1, mat('couette', (.25, .35, .55), .9)))
    P.append(box('armoire', 9.2, -4, 1.2, 1, 2.4, 2.4, bois)); P.append(box('miroir', 8.65, -1.8, 1.2, .05, 1, 2, mat('miroir', (.85, .9, .95), .02, 1.)))
    # porte d'entrée + plafonniers
    P.append(box('porte', -2, -D/2 + .12, 1.1, 1.2, .08, 2.2, bois))
    for (x, y) in [(-5, 0), (-6, 5), (6, 2)]: P.append(cyl('plafonnier', x, y, H - .1, H, .4, lampe, 12))
    return group('interieur', P)

try:
    clear(); MATS.clear()
    items = [stade_grand(), gare(), aeroport(), piste(), avion('avion_ligne', 38, 34, (.9, .3, .15)), avion('jet_prive', 16, 14, (.1, .2, .4)),
             boutique_luxe(), boulangerie(), fastfood(), pizzeria(), supermarche(), interieur()]
    for o in items: o.location = (0, 0, 0)
    path = os.path.join(HERE, 'lieux.glb')
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=False, export_apply=True, export_yup=True, export_materials='EXPORT', export_image_format='JPEG')
    open(LOG, 'w').write('OK %d' % os.path.getsize(path))
except Exception:
    open(LOG, 'w').write(traceback.format_exc())
