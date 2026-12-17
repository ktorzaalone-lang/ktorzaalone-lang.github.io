# Alonek27 Football — city stades (quartier de jour, quartier de nuit, toit)
# Utilise les outils de build_arenes.py (même dossier). Exporte city.glb, citynuit.glb, toit.glb
import os, math, random
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 'build_arenes.py')).read().split('# ------------------------------------------------------------------ STADE')[0]
exec(_src, globals())
HERE = os.path.dirname(os.path.abspath(__file__))

def facade(name, night, seed, wall=(.78, .74, .66), floors=10, cols=6):
    rs = np.random.RandomState(seed); H, W = 512, 320
    img = np.ones((H, W, 3)) * np.array(wall) * (.9 + .1*rs.rand(H, W, 1))
    fh, cw = H/floors, W/cols
    for f in range(floors):
        for c in range(cols):
            y0, x0 = int(f*fh + fh*.25), int(c*cw + cw*.2); y1, x1 = int(f*fh + fh*.8), int(c*cw + cw*.8)
            if night:
                lit = rs.rand() < .45
                col = np.array([1., .82, .5])*(.8 + .4*rs.rand()) if lit else np.array([.04, .05, .08])
            else:
                col = np.array([.35, .5, .62])*(.7 + .5*rs.rand())
                if rs.rand() < .25: col = np.array([.85, .85, .8])   # volet / rideau
            img[y0:y1, x0:x1] = col
            if not night and rs.rand() < .3:   # balcon
                img[y1:y1+5, x0-3:x1+3] = np.array(wall)*.6
    if night: img[:, :, :] *= 1.0
    return image(name, img)

def building(x, y, w, d, h, mfac, roofm):
    b = box('immeuble', x, y, h/2, w, d, h, mfac)
    box('toit_imm', x, y, h + .15, w + .3, d + .3, .3, roofm)
    return b

def court_floor(name, inside_col, out_col, line_col, seed, keycol=None):
    GX, GY = L + 3, HW + 3
    W_, H_ = 2048, int(2048*GY/GX)
    X, Y = np.meshgrid(np.linspace(-GX, GX, W_), np.linspace(-GY, GY, H_))
    n = noise(H_, W_, 30, seed)*.6 + noise(H_, W_, 5, seed+1)*.4
    inside = (np.abs(X) <= L) & (np.abs(Y) <= HW)
    col = np.where(inside[..., None], np.array(inside_col), np.array(out_col)) * (.88 + .2*n[..., None])
    if keycol is not None:
        key = (np.abs(X) >= BOXX) & (np.abs(Y) <= BOXZ) & inside
        col = np.where(key[..., None], np.array(keycol)*(.88 + .2*n[..., None]), col)
    col = np.where(pitch_lines(X, Y, .1)[..., None], np.array(line_col), col)
    im = image(name, col)
    plane(name, -GX, -GY, GX, GY, 0., mat(name, (1, 1, 1), .9, img=im))
    return GX, GY

def cage(post_m, bar_m, top_m=None, h=4.0, step=.55):
    """grillage du city : poteaux, lisses et barreaux tout autour (ouvert devant les cages)"""
    xe, ye = L + 1.0, HW + 1.0
    for s in (-1, 1):
        for x in np.arange(-xe, xe + .01, 3.3):
            box('poteau_city', x, s*ye, h/2, .1, .1, h, post_m)
        for z in (1.0, h*.55, h):
            box('lisse', 0, s*ye, z, 2*xe, .06, .06, post_m)
        for x in np.arange(-xe, xe, step):
            box('barreau', x, s*ye, (1.0 + h)/2, .025, .025, h - 1.0, bar_m)
        box('bande_basse', 0, s*ye, .5, 2*xe, .08, 1.0, mat('panneaux', (.9, .9, .9), .5))
    for s in (-1, 1):
        for t in (-1, 1):
            y0, y1 = GW + 1.4, ye
            for y in np.arange(y0, y1 + .01, 2.2): box('poteau_city', s*xe, t*y, h/2, .1, .1, h, post_m)
            for z in (1.0, h*.55, h): box('lisse', s*xe, t*(y0 + y1)/2, z, .06, y1 - y0, .06, post_m)
            for y in np.arange(y0, y1, step): box('barreau', s*xe, t*y, (1.0 + h)/2, .025, .025, h - 1.0, bar_m)
            box('bande_basse', s*xe, t*(y0 + y1)/2, .5, .08, y1 - y0, 1.0, mat('panneaux', (.9, .9, .9), .5))
        # fronton au-dessus des cages + panier de basket
        box('fronton', s*xe, 0, h - .3, .08, 2*(GW + 1.4), .6, post_m)
        box('panneau_basket', s*(xe - .25), 0, 3.35, .06, 1.8, 1.05, mat('plexi', (.92, .95, 1.), .2))
        ring = mat('cercle', (1., .4, .1), .4, .3)
        for k in range(12):
            a = k/12*6.283; box('cercle', s*(xe - .55) + math.cos(a)*.23, math.sin(a)*.23, 3.05, .05, .05, .03, ring)
    if top_m is not None:
        for s in (-1, 1): box('neon', 0, s*(ye - .05), h + .08, 2*xe, .06, .06, top_m)
        for s in (-1, 1):
            for t in (-1, 1): box('neon', s*(xe - .05), t*(GW + 1.4 + ye)/2, h + .08, .06, ye - GW - 1.4, .06, top_m)

def lamp(x, y, h, metal, led, toward=(0, 0)):
    cyl('lampadaire', x, y, 0, h, .08, metal, 8)
    a = math.atan2(toward[1] - y, toward[0] - x)
    box('lampe', x + math.cos(a)*.6, y + math.sin(a)*.6, h, 1.2, .35, .15, led, rz=a)

def tree(x, y, trunk, leaf, h=5):
    cyl('tronc_arbre', x, y, 0, h*.55, .18, trunk, 8)
    cyl('feuillage', x, y, h*.45, h, 1.6, leaf, 10, .4)
    cyl('feuillage', x, y, h*.3, h*.7, 1.9, leaf, 10, 1.2)

# ------------------------------------------------------------------ CITY DE QUARTIER (jour)
def build_city(night=False):
    clear(); MATS.clear(); random.seed(11 if not night else 12)
    if night: GX, GY = court_floor('sol_city', (.08, .3, .12), (.12, .12, .14), (.95, .95, .95), 21)
    else: GX, GY = court_floor('sol_city', (.12, .3, .62), (.85, .38, .16), (.97, .97, .97), 31, keycol=(.82, .2, .18))
    asph = mat('asphalte', (.16, .16, .18) if night else (.36, .36, .38), .95)
    for (x0, y0, x1, y1) in [(-90, -90, 90, -GY), (-90, GY, 90, 90), (-90, -GY, -GX, GY), (GX, -GY, 90, GY)]:
        plane('asphalte', x0, y0, x1, y1, -.01, asph)
    metal = mat('metal_city', (.2, .45, .3) if not night else (.12, .12, .14), .4, .6)
    bars = mat('barreaux', (.55, .58, .6), .4, .7)
    neon = mat('neon_rose', (1., .15, .6), .3, emit=8.) if night else None
    cage(metal, bars, neon)
    # immeubles HLM autour
    walls = [(.78, .74, .66), (.86, .8, .7), (.7, .66, .62), (.9, .88, .84)]
    roof = mat('toit_imm', (.3, .3, .32), .9)
    facs = [mat('facade%d' % k, (1, 1, 1), .85, img=facade('facade%d' % k, night, 40 + k, walls[k], 12, 7), emit=(.9 if night else 0)) for k in range(4)]
    if night:
        for m in facs:   # les fenêtres allumées éclairent
            nt = m.node_tree; b = nt.nodes.get('Principled BSDF'); t = [n for n in nt.nodes if n.type == 'TEX_IMAGE'][0]
            nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .9
    blds = [(-14, HW + 18, 22, 10, 28), (14, HW + 20, 18, 10, 34), (0, HW + 34, 40, 10, 40), (-L - 16, 0, 10, 30, 24),
            (L + 18, -4, 10, 26, 30), (-L - 12, -HW - 20, 16, 10, 20), (L + 10, -HW - 24, 20, 10, 26), (-2, -HW - 30, 26, 10, 22)]
    for k, (x, y, w, d, h) in enumerate(blds): building(x, y, w, d, h, facs[k % 4], roof)
    # graffitis : murs bas colorés
    for k, (x, y, w) in enumerate([(-L - 6, 8, 10), (L + 6, -8, 10)]):
        cols = [(.95, .3, .6), (.2, .8, .95), (1, .8, .1)]
        for j in range(5): box('mur_graff', x, y - w/2 + j*w/5 + w/10, 1.2, .3, w/5, 2.4, mat('graff%d' % ((j + k) % 3), cols[(j + k) % 3], .8))
    # bancs, lampadaires, arbres
    wood = mat('bois_banc', (.5, .32, .18), .8)
    for x in (-12, -4, 4, 12):
        box('banc', x, -(HW + 3.2), .45, 2.4, .5, .08, wood); box('pied_banc', x, -(HW + 3.2), .22, 2.2, .1, .44, metal)
    led = mat('lampe_led', (1., .95, .8), .3, emit=(10 if night else 1.5))
    for (x, y) in [(-L - 3, -HW - 3), (L + 3, -HW - 3), (-L - 3, HW + 3), (L + 3, HW + 3), (0, -HW - 5), (0, HW + 5)]:
        lamp(x, y, 9 if night else 6, metal, led)
    trunk = mat('tronc_arbre', (.35, .25, .17), .9); leaf = mat('feuillage', (.18, .4, .16) if not night else (.06, .15, .07), .8)
    for (x, y) in [(-L - 8, -HW - 8), (L + 8, HW + 8), (-L - 9, HW + 6), (L + 9, -HW - 9), (-22, -HW - 12), (22, HW + 12)]:
        tree(x, y, trunk, leaf)
    # petits gradins béton (supporters)
    conc = mat('beton_gradin', (.55, .55, .57), .9); foule = mat('foule', (.5, .5, .5), .9)
    for r in range(3):
        yy = HW + 2.6 + r*.8; zz = .35 + r*.38
        box('marche_city', 0, yy, zz/2, 26, .8, zz, conc); box('gradins', 0, yy, zz + .25, 25.6, .62, .5, foule)
    join_by_material('citynuit' if night else 'city')
    export('citynuit.glb' if night else 'city.glb')

# ------------------------------------------------------------------ TERRAIN SUR UN TOIT (coucher de soleil)
def build_toit():
    clear(); MATS.clear(); random.seed(13)
    GX, GY = court_floor('sol_toit', (.1, .38, .14), (.2, .2, .22), (.97, .97, .97), 51)
    roof = mat('toit_beton', (.42, .41, .4), .9)
    plane('toit_beton', -L - 9, -HW - 8, L + 9, HW + 8, -.01, roof)
    for (x0, y0, x1, y1) in [(-L - 9, -HW - 8, L + 9, -GY), (-L - 9, GY, L + 9, HW + 8), (-L - 9, -GY, -GX, GY), (GX, -GY, L + 9, GY)]:
        plane('toit_beton', x0, y0, x1, y1, .0, roof)
    # le bâtiment sous le toit (on voit le vide autour)
    box('batiment_sous_toit', 0, 0, -30.05, 2*L + 18, 2*HW + 16, 60, mat('facade_toit', (.55, .55, .6), .8))
    # parapet + filets hauts
    par = mat('parapet', (.6, .6, .62), .8)
    for s in (-1, 1):
        box('parapet', 0, s*(HW + 8), .6, 2*L + 18, .3, 1.2, par)
        box('parapet', s*(L + 9), 0, .6, .3, 2*HW + 16, 1.2, par)
    metal = mat('metal_toit', (.12, .12, .14), .4, .6); bars = mat('filet_toit', (.1, .1, .11), .8)
    cage(metal, bars, mat('neon_cyan', (.2, .9, 1.), .3, emit=6.), h=5.0, step=.45)
    # éléments de toit : climatisations, château d'eau, antennes, héliport
    ac = mat('clim', (.75, .76, .78), .5, .5)
    for (x, y) in [(-L - 5, -HW - 5), (-L - 5, -HW - 2.5), (L + 5, HW + 5), (L + 5, HW + 2.5), (L + 6, -HW - 5)]:
        box('clim', x, y, .6, 1.8, 1.4, 1.2, ac)
    wood = mat('bois_citerne', (.45, .32, .2), .85)
    cyl('citerne', -L - 5, HW + 4, 3, 6.5, 1.6, wood, 14); cyl('toit_citerne', -L - 5, HW + 4, 6.5, 7.5, 1.7, metal, 14, .1)
    for k in range(4): cyl('pied_citerne', -L - 5 + (k % 2 - .5)*2.2, HW + 4 + (k//2 - .5)*2.2, 0, 3, .1, metal, 6)
    cyl('antenne', L + 6, HW + 5, 0, 9, .06, metal, 6); box('balise', L + 6, HW + 5, 9.1, .25, .25, .25, mat('balise', (1, .1, .1), .3, emit=8))
    # skyline autour (immeubles de différentes hauteurs, fenêtres allumées)
    facs = [mat('sky%d' % k, (1, 1, 1), .6, img=facade('sky%d' % k, True, 60 + k, c, 20, 8)) for k, c in enumerate([(.3, .32, .4), (.4, .38, .36), (.25, .3, .35)])]
    for m in facs:
        nt = m.node_tree; b = nt.nodes.get('Principled BSDF'); t = [n for n in nt.nodes if n.type == 'TEX_IMAGE'][0]
        nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.1
    rr = random.Random(3); top = mat('toit_sky', (.2, .2, .22), .8)
    for k in range(46):
        a = k/46*6.283 + rr.uniform(-.05, .05); dist = rr.uniform(70, 150)
        x, y = math.cos(a)*dist*1.3, math.sin(a)*dist
        h = rr.uniform(10, 85); w = rr.uniform(12, 24)
        box('tour', x, y, h/2 - 60, w, w*rr.uniform(.6, 1.2), h + 60, facs[k % 3], rz=a)
    join_by_material('toit')
    export('toit.glb')

build_city(False)
build_city(True)
build_toit()
print('CITY OK')
