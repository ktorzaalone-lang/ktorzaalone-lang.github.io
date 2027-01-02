// =====================================================================
//  VILLE RÉELLE — plus de ville inventée : on joue DANS la vraie ville.
//  Lyon : quartier Récamier → Part-Dieu (bâtiments, rues, arbres OpenStreetMap,
//  tours de la Part-Dieu faites dans Blender). Le Groupama Stadium et le
//  centre d'entraînement sont à l'est, l'aéroport à l'ouest.
//  Rues et bâtiments © contributeurs OpenStreetMap (ODbL).
//  Règle : aucun numéro de rue ni nom du joueur affiché sur un bâtiment.
// =====================================================================
import * as BX from './beaute.js';
const CELL = 24;
const STYLE = { paris: 'paris', londres: 'paris', marseille: 'marseille', madrid: 'marseille', barcelone: 'marseille', lyon: 'lyon' };
// texture posée à plat sur le monde (trottoirs, bitume, toits) : aucune déformation, aucun raccord visible
function worldMap(m, k, two) { const old = m.onBeforeCompile; m.onBeforeCompile = function (s, r) { old && old.call(this, s, r); s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n#ifdef USE_MAP\n{ vec4 wq = vec4(position, 1.0);\n#ifdef USE_INSTANCING\nwq = instanceMatrix * wq;\n#endif\nwq = modelMatrix * wq; vMapUv = vec2(wq.x, -wq.z) * ${k.toFixed(5)}; }\n#endif`) }; m.customProgramCacheKey = () => 'wm' + k.toFixed(5); return m }
// 📱 découpage en cases : un objet répété sur toute la carte (arbres, voitures garées, dalles, bordures…) n'est plus UN seul gros
// paquet de millions de triangles dessiné en entier à chaque image, mais un paquet par case de 96 m : la carte graphique ne
// dessine que les cases devant la caméra, et rien au-delà de la distance de vue (beaucoup plus court sur téléphone).
const CASE = 96;
export const CELLS = [];
export function cellInst(T, W, geo, mat, N, at, opt = {}) {
  const groups = new Map(), M = [];
  for (let i = 0; i < N; i++) { const m = at(i).clone(); M.push(m); const k = Math.floor(m.elements[12] / CASE) + ',' + Math.floor(m.elements[14] / CASE); (groups.get(k) || groups.set(k, []).get(k)).push(i) }
  const map = new Int32Array(N * 2), parts = [];
  for (const idx of groups.values()) { const im = new T.InstancedMesh(geo, mat, idx.length);
    idx.forEach((g, l) => { im.setMatrixAt(l, M[g]); if (opt.color) im.setColorAt(l, opt.color(g)); map[g * 2] = parts.length; map[g * 2 + 1] = l });
    im.castShadow = !!opt.cast; im.receiveShadow = opt.recv !== false; im.computeBoundingSphere(); W.add(im);
    const bs = im.boundingSphere; CELLS.push({ im, x: bs.center.x, z: bs.center.z, r: bs.radius, far: opt.far || 0 }); parts.push(im) }
  return { parts, map, M };
}
// cache les cases trop loin de la caméra (k : 1 = ordinateur, plus petit sur téléphone, plus grand en avion)
export function cullCells(cx, cz, k) { for (const c of CELLS) { if (!c.far || !c.im.parent) continue; const v = Math.hypot(c.x - cx, c.z - cz) - c.r < c.far * k; if (c.im.visible !== v) c.im.visible = v } }

export const REAL = {
  lyon: {
    lat0: 45.7645, lon0: 4.8555,
    osm: '3d/lyon/lyon_recamier_osm.json',
    glb: ['3d/lyon/lyon_recamier.glb', '3d/lyon/lyon_reperes.glb'],
    tree: '3d/lyon/arbre_vrai.glb',
    ground: [-500, 500, -560, 740], fog: [220, 1500],   // zone du quartier (x0,x1,z0,z1) – repère du jeu : z = -nord
    stadium: { glb: '3d/lyon/groupama.glb', x: 930, z: 60, w: 236, d: 200, name: 'Groupama Stadium' },
    airport: { x: -760, z: 60 },
    bounds: [-1010, 1360, -720, 780],
    // lieux du jeu posés sur de vraies rues : [type, rue, fraction le long de la rue, côté (+1/-1)]
    spots: [
      ['police', 'Cours Lafayette', .2, -1],
      ['h_studio', 'Rue Juliette Récamier', .55, 1],
      ['h_maison', 'Rue Masséna', .5, 1],
      ['h_villa', 'Boulevard des Brotteaux', .5, -1],
      ['h_penthouse', '@incity'],
      ['gare', '@gare'],
      ['boulangerie', 'Rue Bossuet', .45, 1],
      ['fastfood', 'Cours Lafayette', .4, -1],
      ['pizzeria', 'Rue de Sèze', .5, 1],
      ['supermarche', 'Rue Servient', .5, 1],
      ['apple', '@westfield', 0],
      ['maillots', '@westfield', 1],
      ['chaussures', '@westfield', 2],
      ['luxe', 'Rue Tête d\'Or', .5, 1],
      ['immo', 'Rue Vauban', .4, -1],
    ],
    landmarks: {
      incity: [45.76314, 4.8508],
      gare: [45.7605, 4.8593],
      westfield: [45.7612, 4.8551],
    },
    mall: ['westfield', 'WESTFIELD LA PART-DIEU'], partDieu: [45.7612, 4.8551],
    gareName: '🚆 GARE PART-DIEU'
  },
  marseille: {
    lat0: 43.2925, lon0: 5.37275,
    osm: '3d/marseille/marseille_osm.json',
    glb: ['3d/marseille/marseille.glb'],
    tree: '3d/lyon/arbre_vrai.glb',
    ground: [-600, 420, -680, 470],
    fog: [180, 1400],
    boats: '3d/marseille/bateaux.glb',
    stadium: { glb: '3d/marseille/velodrome.glb', x: 610, z: 0, w: 252, d: 204, name: 'Orange Vélodrome' },
    airport: { x: -760, z: 60 },
    bounds: [-1010, 900, -720, 760],
    extras: [{ glb: '3d/marseille/notre_dame_garde.glb', at: [43.2840, 5.3713], solidR: 172, name: 'Notre-Dame de la Garde' }],
    spots: [
      ['police', 'Rue de la Loge', .7, -1],
      ['h_studio', 'Rue Sainte', .5, 1],
      ['h_maison', 'Rue Breteuil', .5, 1],
      ['h_villa', 'Rue Paradis', .25, -1],
      ['h_penthouse', 'Quai de Rive-Neuve', .55, 1],
      ['gare', 'La Canebière', .92, 1],
      ['boulangerie', 'Rue Saint-Ferréol', .4, 1],
      ['fastfood', 'La Canebière', .5, -1],
      ['pizzeria', 'Quai de Rive-Neuve', .3, 1],
      ['supermarche', 'Rue de la Loge', .5, 1],
      ['apple', '@bourse', 0],
      ['maillots', '@bourse', 1],
      ['chaussures', '@bourse', 2],
      ['luxe', 'Rue Grignan', .5, 1],
      ['immo', 'Rue Paradis', .65, 1],
    ],
    landmarks: { bourse: [43.2961, 5.37542] },
    mall: ['bourse', 'CENTRE BOURSE'],
    gareName: '🚆 GARE SAINT-CHARLES'
  },
  madrid: {
    lat0: 40.41775, lon0: -3.70475,
    osm: '3d/madrid/madrid_osm.json', glb: ['3d/madrid/madrid.glb'], tree: '3d/lyon/arbre_vrai.glb',
    ground: [-580, 580, -570, 600], fog: [180, 1300],
    stadium: { glb: '3d/madrid/bernabeu.glb', x: 740, z: 0, w: 248, d: 204, name: 'Santiago Bernabéu' },
    airport: { x: -900, z: 60 }, bounds: [-1200, 900, -650, 700],
    spots: [
      ['police', 'Calle de Atocha', .3, -1],
      ['h_studio', 'Calle de Hortaleza', .5, 1], ['h_maison', 'Calle del Prado', .5, 1], ['h_villa', 'Carrera de San Jerónimo', .5, 1], ['h_penthouse', 'Gran Vía', .5, 1],
      ['gare', 'Calle de Atocha', .7, 1], ['boulangerie', 'Calle Mayor', .5, 1], ['fastfood', 'Calle de la Montera', .5, 1], ['pizzeria', 'Calle de la Cruz', .5, 1],
      ['supermarche', 'Calle del Carmen', .5, 1], ['apple', 'Plaza de la Puerta del Sol', .5, 1], ['maillots', 'Calle Preciados', .35, 1], ['chaussures', 'Calle Preciados', .55, 1],
      ['luxe', 'Calle de Fuencarral', .5, 1], ['immo', 'Calle de Alcalá', .4, 1],
    ],
    landmarks: {}, mallStreet: ['Calle Preciados', .8, -1], mallName: 'EL CORTE INGLÉS', gareName: '🚆 ESTACIÓN DE ATOCHA'
  },
  londres: {
    lat0: 51.50275, lon0: -0.1220,
    osm: '3d/londres/londres_osm.json', glb: ['3d/londres/londres.glb'], tree: '3d/lyon/arbre_vrai.glb',
    ground: [-540, 770, -520, 580], fog: [200, 1400],
    stadium: { glb: '3d/londres/stade.glb', x: 925, z: 0, w: 240, d: 196, name: 'Stade' },
    airport: { x: -900, z: 60 }, bounds: [-1200, 1100, -620, 660],
    extras: [{ glb: '3d/londres/westminster.glb', at: [51.50073, -0.12463], name: 'Big Ben & Westminster', solids: [[0, 0, 14]] },
             { glb: '3d/londres/london_eye.glb', at: [51.50330, -0.11955], rot: 1.34, name: 'London Eye' }],
    spots: [
      ['police', 'Whitehall', .45, -1],
      ['h_studio', 'Whitehall Place', .5, 1], ['h_maison', 'Great Scotland Yard', .5, 1], ['h_villa', 'King Charles Street', .5, 1], ['h_penthouse', 'Northumberland Avenue', .5, 1],
      ['gare', 'York Road', .6, 1], ['boulangerie', 'Whitehall', .3, 1], ['fastfood', 'Parliament Street', .5, 1], ['pizzeria', 'Belvedere Road', .5, 1],
      ['supermarche', 'Horse Guards Avenue', .5, 1], ['apple', 'Northumberland Avenue', .25, 1], ['maillots', 'Whitehall', .6, 1], ['chaussures', 'Whitehall', .75, 1],
      ['luxe', 'The Mall', .4, 1], ['immo', 'Great George Street', .5, 1],
    ],
    landmarks: {}, mallStreet: ['Belvedere Road', .25, 1], mallName: 'SOUTHBANK CENTRE', gareName: '🚆 WATERLOO STATION'
  },
  barcelone: {
    lat0: 41.3920, lon0: 2.1690,
    osm: ['3d/barcelone/barcelone_osm.json', '3d/barcelone/barcelone2_osm.json'],
    glb: ['3d/barcelone/barcelone.glb', '3d/barcelone/barcelone2.glb'],
    tree: '3d/lyon/arbre_vrai.glb',
    ground: [-630, 465, -612, 612], grounds: [[-630, 465, -612, 612], [-90, 840, -1550, -600]],
    fog: [220, 1500],
    stadium: { glb: '3d/barcelone/campnou.glb', x: 650, z: 160, w: 248, d: 204, name: 'Spotify Camp Nou' },
    airport: { x: -950, z: 60 },
    bounds: [[-1250, 900, -650, 660], [-110, 860, -1570, -590]],
    sights: [['Sagrada Família', 41.40363, 2.17435], ['Passeig de Gràcia', 41.3925, 2.1648], ['Plaça de Catalunya', 41.3870, 2.1701], ['Casa Batlló', 41.39165, 2.16494]],
    extras: [{ glb: '3d/barcelone/sagrada.glb', at: [41.40363, 2.17435], name: 'Sagrada Família', solids: [[0, 0, 33], [21, 21.3, 24], [-21, -21.3, 24], [-31.5, -32, 20]] }],
    boutiques: [['APPLE PASSEIG DE GRÀCIA', '@apple', '#111111', 'Passeig de Gràcia', .2, 1], ['ZARA', 'mode', '#000000', 'Passeig de Gràcia', .28, -1], ['MASSIMO DUTTI', 'mode', '#3b3026', 'Passeig de Gràcia', .34, 1], ['MANGO', 'mode', '#1a1a1a', 'Passeig de Gràcia', .4, -1],
      ['NIKE', 'baskets', '#111111', 'Passeig de Gràcia', .46, 1], ['LOUIS VUITTON', 'luxe', '#3b2a1a', 'Passeig de Gràcia', .56, -1], ['GUCCI', 'luxe', '#0f2a1d', 'Passeig de Gràcia', .62, 1], ['CHANEL', 'luxe', '#000000', 'Passeig de Gràcia', .68, -1], ['CARTIER', 'bijou', '#8a0c16', 'Passeig de Gràcia', .74, 1], ['DESIGUAL', 'mode', '#c4161c', 'Passeig de Gràcia', .8, -1]],
    spots: [
      ['police', 'Carrer de Casp', .4, -1],
      ['h_studio', 'Carrer del Consell de Cent', .5, 1],
      ['h_maison', 'Carrer de Pau Claris', .5, 1],
      ['h_villa', 'Carrer de Roger de Llúria', .5, -1],
      ['h_penthouse', 'Passeig de Gràcia', .3, 1],
      ['gare', 'Carrer d\'Aragó', .5, 1],
      ['boulangerie', 'Carrer de València', .5, 1],
      ['fastfood', 'Ronda de la Universitat', .5, 1],
      ['pizzeria', 'Carrer de Mallorca', .4, 1],
      ['supermarche', 'Carrer de la Diputació', .5, 1],
      ['apple', 'Passeig de Gràcia', .25, -1],
      ['maillots', 'Rambla de Catalunya', .4, 1],
      ['chaussures', 'Passeig de Gràcia', .5, -1],
      ['luxe', 'Passeig de Gràcia', .6, 1],
      ['immo', 'Carrer de Balmes', .5, 1],
    ],
    landmarks: {},
    mallStreet: ['Plaça de Catalunya', .3, 1], mallName: 'EL CORTE INGLÉS', gareName: '🚆 PASSEIG DE GRÀCIA'
  },
  paris: {
    lat0: 48.8585, lon0: 2.2930,
    osm: ['3d/paris/paris_osm.json', '3d/paris/paris_nord_osm.json'],
    glb: ['3d/paris/paris.glb', '3d/paris/paris_nord.glb'],
    tree: '3d/lyon/arbre_vrai.glb',
    ground: [-780, 780, -760, 860], grounds: [[-780, 780, -760, 860], [-180, 1500, -1950, -740]],
    fog: [220, 1500],
    stadium: { glb: '3d/paris/parc_princes.glb', x: 925, z: 40, w: 216, d: 170, name: 'Parc des Princes' },
    airport: { x: -1150, z: 60 },
    bounds: [[-1400, 1100, -800, 900], [-200, 1520, -1970, -720]],
    sights: [['Avenue des Champs-Élysées', 48.87005, 2.30645], ['Trocadéro', 48.86165, 2.28890]],
    boutiques: [['APPLE CHAMPS-ÉLYSÉES', '@apple', '#111111', 'Avenue des Champs-Élysées', .15, -1], ['NIKE', 'baskets', '#111111', 'Avenue des Champs-Élysées', .2, 1], ['SEPHORA', 'parfum', '#000000', 'Avenue des Champs-Élysées', .27, -1], ['ZARA', 'mode', '#000000', 'Avenue des Champs-Élysées', .3, 1],
      ['GUERLAIN', 'parfum', '#1a1a1a', 'Avenue des Champs-Élysées', .4, -1], ['LADURÉE', '#boulangerie', '#7fbfa7', 'Avenue des Champs-Élysées', .44, 1], ['LACOSTE', 'mode', '#0b5a33', 'Avenue des Champs-Élysées', .5, -1], ['DIOR', 'luxe', '#111111', 'Avenue des Champs-Élysées', .62, 1],
      ['CARTIER', 'bijou', '#8a0c16', 'Avenue des Champs-Élysées', .7, -1], ['ADIDAS', 'sport', '#0d0d0d', 'Avenue des Champs-Élysées', .74, 1], ['PUBLICIS DRUGSTORE', 'tech', '#1b1b1b', 'Avenue des Champs-Élysées', .82, -1], ['McDONALD\'S', '#fastfood', '#c4161c', 'Avenue des Champs-Élysées', .86, 1], ['FOUQUET\'S', '#pizzeria', '#7a1b1b', 'Avenue des Champs-Élysées', .58, -1], ['ABERCROMBIE & FITCH', 'mode', '#1a1a1a', 'Avenue des Champs-Élysées', .9, -1]],

    extras: [{ glb: '3d/paris/arc_triomphe.glb', at: [48.87378, 2.29504], name: 'Arc de Triomphe', double: true, dz: 0, dx: 45, solids: [[0.5, 16.7, 9], [-13.2, 10.2, 9], [13.2, -10.2, 9], [-0.5, -16.7, 9]] }, { glb: '3d/paris/tour_eiffel.glb', at: [48.85826, 2.29448], name: 'Tour Eiffel', solids: [[45, 45, 24], [-45, 45, 24], [45, -45, 24], [-45, -45, 24]] }],
    spots: [
      ['police', 'Rue de la Fédération', .7, -1],
      ['h_studio', 'Rue Scheffer', .5, 1],
      ['h_maison', 'Avenue Rapp', .5, 1],
      ['h_villa', 'Avenue Paul Doumer', .5, 1],
      ['h_penthouse', 'Avenue Kléber', .4, 1],
      ['gare', 'Avenue de New York', .35, 1],
      ['boulangerie', 'Rue de la Fédération', .5, 1],
      ['fastfood', 'Boulevard de Grenelle', .5, 1],
      ['pizzeria', 'Avenue de Suffren', .4, 1],
      ['supermarche', 'Rue de l\'Université', .5, 1],
      ['apple', 'Avenue des Champs-Élysées', .62, 1],
      ['maillots', 'Avenue des Champs-Élysées', .55, -1],
      ['chaussures', 'Avenue des Champs-Élysées', .47, 1],
      ['luxe', 'Avenue des Champs-Élysées', .36, -1],
      ['immo', 'Avenue Bosquet', .5, 1],
    ],
    landmarks: {},
    mallStreet: ['Rue de la Fédération', .25, -1], mallName: 'CENTRE COMMERCIAL BEAUGRENELLE',
    gareName: '🚆 RER · CHAMP DE MARS'
  }
};
export const isReal = id => !!REAL[id];
const GR = C => C.grounds || [C.ground];
const inGround = (C, x, z, m = 0) => GR(C).some(([a, b, c, d]) => x > a + m && x < b - m && z > c + m && z < d - m);
export const groundsOf = GR;

const cache = {}, flying = {};
export function loadReal(id) { return flying[id] = flying[id] || loadReal0(id).finally(() => { delete flying[id] }) }
async function loadReal0(id) {
  const C = REAL[id]; if (!C) return null;
  if (cache[id]) return cache[id];
  const osmL = await Promise.all([].concat(C.osm).map(u => fetch(u).then(r => r.json())));
  const osm = osmL[0]; for (const o of osmL.slice(1)) for (const k of Object.keys(o)) { const seen = new Set((osm[k] || []).map(e => e.id)); osm[k] = (osm[k] || []).concat(o[k].filter(e => !seen.has(e.id))) }
  const KX = 111320 * Math.cos(C.lat0 * Math.PI / 180), KY = 110540;
  const P = (lat, lon) => [(lon - C.lon0) * KX, -(lat - C.lat0) * KY];
  const R = { id, C, osm, P, polys: [], grid: new Map(), roads: [], nodes: [], adj: [], trees: [] };
  // bâtiments → polygones de collision
  for (const e of osm.b) {
    const geo = e.geometry; if (!geo || geo.length < 4) continue;
    const t = e.tags || {}; if (t.building === 'roof' || t.building === 'construction') continue;
    const pts = geo.map(q => P(q.lat, q.lon));
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) }
    if ((x1 - x0) * (z1 - z0) < 4) continue;
    const Q = { pts, x0, x1, z0, z1, name: t.name || '' }; R.polys.push(Q);
    for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) for (let cz = Math.floor(z0 / CELL); cz <= Math.floor(z1 / CELL); cz++) {
      const k = cx + ',' + cz; (R.grid.get(k) || R.grid.set(k, []).get(k)).push(Q);
    }
  }
  // plans d'eau (Vieux-Port…) : on ne marche pas dessus
  for (const e of osm.w || []) { const t = e.tags || {}; if (t.natural !== 'water') continue;
    const geos = e.geometry ? [e.geometry] : (e.members || []).filter(m => m.role === 'outer' && m.geometry).map(m => m.geometry);
    for (const geo of geos) { const pts = geo.map(q => P(q.lat, q.lon)); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) }
      const Q = { pts, x0, x1, z0, z1, name: t.name || 'eau', water: true }; R.polys.push(Q);
      for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) for (let cz = Math.floor(z0 / CELL); cz <= Math.floor(z1 / CELL); cz++) { const k = cx + ',' + cz; (R.grid.get(k) || R.grid.set(k, []).get(k)).push(Q) } } }
  // rues → polylignes + graphe (GPS, piétons, voitures)
  const key = (x, z) => Math.round(x * 2) + ',' + Math.round(z * 2), idx = new Map();
  const node = (x, z) => { const k = key(x, z); let i = idx.get(k); if (i == null) { i = R.nodes.length; idx.set(k, i); R.nodes.push([x, z]); R.adj.push([]) } return i };
  const WIDE = { primary: 7, secondary: 6, tertiary: 5.5, residential: 4.5, unclassified: 4.5, living_street: 3.5, service: 3, pedestrian: 4, footway: 1.5, cycleway: 1.5 };
  for (const w of osm.h) {
    const t = w.tags || {}, g = w.geometry; if (!g || g.length < 2) continue;
    const hw = t.highway; if (!WIDE[hw] || t.tunnel || t.layer < 0) continue;
    const pts = g.map(q => P(q.lat, q.lon)), car = !/footway|cycleway|pedestrian/.test(hw) && t.covered !== 'yes' && t.access !== 'private' && t.access !== 'no';
    const r = { pts, name: t.name || '', hw, half: WIDE[hw], car, len: 0, bridge: (!!t.bridge && t.bridge !== 'no') || /^(Pont|Passerelle|Viaduc) /.test(t.name || '') }; R.roads.push(r);
    let prev = node(...pts[0]);
    for (let i = 1; i < pts.length; i++) { const cur = node(...pts[i]), d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); r.len += d; if (cur !== prev) { const wc = car ? d * (r.half >= 5.5 ? 1 : r.half >= 4.5 ? 1.3 : 1.8) : d; R.adj[prev].push([cur, d, car, wc, r.half]); R.adj[cur].push([prev, d, car, wc, r.half]) } prev = cur }
  }
  R.addRoad = (pts, half = 7) => { const r = { pts, name: '', hw: 'primary', half, car: true, len: 0, added: true }; R.roads.push(r); let prev = node(...pts[0]); for (let i = 1; i < pts.length; i++) { const cur = node(...pts[i]), d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); r.len += d; if (cur !== prev) { R.adj[prev].push([cur, d, true, d * .9, half]); R.adj[cur].push([prev, d, true, d * .9, half]) } prev = cur } R.path2d = null; return r };
  // ponts : tablier praticable (à pied, en voiture) même au-dessus de l'eau
  // quais bas : rues (pas les petits chemins) posées sur l'eau de la carte → vrai quai en pierre
  for (const r of R.roads) if (!r.bridge && !/footway|cycleway/.test(r.hw) && Math.hypot(r.pts[0][0] - r.pts[r.pts.length - 1][0], r.pts[0][1] - r.pts[r.pts.length - 1][1]) > 2) { for (let i = 0; i < r.pts.length - 1 && !r.quai; i++) for (const f of [.25, .5, .75]) if (inWater(R, r.pts[i][0] + (r.pts[i + 1][0] - r.pts[i][0]) * f, r.pts[i][1] + (r.pts[i + 1][1] - r.pts[i][1]) * f)) { r.quai = true; break } }
  R.bgrid = new Map();
  for (const r of R.roads) if (r.bridge || r.quai) { const w = r.half + (r.car ? 3.4 : .7);
    for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], sg = [ax, az, bx, bz, w, r];
      for (let cx = Math.floor((Math.min(ax, bx) - w) / CELL); cx <= Math.floor((Math.max(ax, bx) + w) / CELL); cx++) for (let cz = Math.floor((Math.min(az, bz) - w) / CELL); cz <= Math.floor((Math.max(az, bz) + w) / CELL); cz++) { const k = cx + ',' + cz; (R.bgrid.get(k) || R.bgrid.set(k, []).get(k)).push(sg) } } }
  for (const t of osm.t || []) {
    if (t.lon != null) R.trees.push(P(t.lat, t.lon));
    else if (t.geometry) for (let i = 0; i < t.geometry.length; i += 3) R.trees.push(P(t.geometry[i].lat, t.geometry[i].lon));
  }
  return cache[id] = R;
}

export function inside(pts, x, z) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c } return c }
export function onBridge(R, x, z, not) { const L = R.bgrid && R.bgrid.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)); if (L) for (const [ax, az, bx, bz, w, r] of L) { if (r === not) continue; const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)); if ((ax + dx * t - x) ** 2 + (az + dz * t - z) ** 2 < w * w) return r } return null }
// vrai si (x,z) est sur la chaussée d'une rue carrossable (autre que `not`), marge m en plus de la demi-largeur
export function onCarRoad(R, x, z, m = 0, not) { if (!R.cgrid) { R.cgrid = new Map(); for (const r of R.roads) { if (!r.car || r.bridge) continue; for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], w = r.half + 2, sg = [ax, az, bx, bz, r.half, r];
      for (let cx = Math.floor((Math.min(ax, bx) - w) / CELL); cx <= Math.floor((Math.max(ax, bx) + w) / CELL); cx++) for (let cz = Math.floor((Math.min(az, bz) - w) / CELL); cz <= Math.floor((Math.max(az, bz) + w) / CELL); cz++) { const k = cx + ',' + cz; (R.cgrid.get(k) || R.cgrid.set(k, []).get(k)).push(sg) } } } }
  const L = R.cgrid.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)); if (L) for (const [ax, az, bx, bz, w, r] of L) { if (r === not) continue; const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)), W = w + m; if ((ax + dx * t - x) ** 2 + (az + dz * t - z) ** 2 < W * W) return r } return null }
export function inWater(R, x, z) { const L = R.grid.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)); if (L) for (const P of L) if (P.water && x >= P.x0 && x <= P.x1 && z >= P.z0 && z <= P.z1 && inside(P.pts, x, z)) return true; return false }
export function inBuilding(R, x, z) { const L = R.grid.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)); if (L) for (const P of L) if (x >= P.x0 && x <= P.x1 && z >= P.z0 && z <= P.z1 && inside(P.pts, x, z)) { if (P.water && onBridge(R, x, z)) continue; return P } return null }

// pousse p hors des vrais bâtiments + garde dans la carte
// murs pleins : on teste le corps (centre + 8 points autour, rayon r) ; si le pas entre dans un mur, on glisse le long du mur ou on reste où on était
const blockedAt = (R, x, z, r) => { if (inBuilding(R, x, z)) return true; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; if (inBuilding(R, x + Math.cos(a) * r, z + Math.sin(a) * r)) return true } return false };

// le point dehors le plus proche (pas dans un immeuble, pas dans une cour fermée : près d'une vraie rue)
export function escapeOut(R, x, z) {
  for (let rad = 1; rad < 120; rad += 1.5) { const n = Math.max(12, Math.round(rad * 2)); for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, px = x + Math.cos(a) * rad, pz = z + Math.sin(a) * rad; if (blockedAt(R, px, pz, .55)) continue; const q = roadNear(R, px, pz, false); if (Math.hypot(q.x - px, q.z - pz) < 14) return { x: px, z: pz } } }
  return { x, z };
}
export function collideReal(R, p, o, r = .5) {
  if (o && !blockedAt(R, o.x, o.z, r * .6)) {
    if (blockedAt(R, p.x, p.z, r)) { if (!blockedAt(R, p.x, o.z, r)) p.z = o.z; else if (!blockedAt(R, o.x, p.z, r)) p.x = o.x; else { p.x = o.x; p.z = o.z } }
    o = null;
  } else if (o && !inBuilding(R, o.x, o.z) && inBuilding(R, p.x, p.z)) { p.x = o.x; p.z = o.z }   // collé au mur : on ne rentre pas dedans
  const P = inBuilding(R, p.x, p.z);
  if (P) {
    let best = 1e9, bx = p.x, bz = p.z; const n = P.pts.length;
    for (let i = 0; i < n; i++) { const [ax, az] = P.pts[i], [cx, cz] = P.pts[(i + 1) % n], dx = cx - ax, dz = cz - az, L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / L2)), qx = ax + dx * t, qz = az + dz * t, d = (qx - p.x) ** 2 + (qz - p.z) ** 2;
      if (d < best) { best = d; const l = Math.sqrt(d) || 1; bx = qx + (qx - p.x) / l * .45; bz = qz + (qz - p.z) / l * .45 } }
    if (blockedAt(R, bx, bz, r * .6)) { const q = escapeOut(R, p.x, p.z); bx = q.x; bz = q.z }   // coincé entre deux immeubles mitoyens : on ressort vraiment dans la rue
    p.x = bx; p.z = bz;
  }
  const BB = Array.isArray(R.C.bounds[0]) ? R.C.bounds : [R.C.bounds];
  if (!BB.some(B => p.x >= B[0] && p.x <= B[1] && p.z >= B[2] && p.z <= B[3])) { let bd = 1e18, bx = p.x, bz = p.z; for (const B of BB) { const x = Math.max(B[0], Math.min(B[1], p.x)), z = Math.max(B[2], Math.min(B[3], p.z)), d = (x - p.x) ** 2 + (z - p.z) ** 2; if (d < bd) { bd = d; bx = x; bz = z } } p.x = bx; p.z = bz }
}

// point le plus proche sur une rue (axe) + direction de la rue
export function roadNear(R, x, z, carOnly = true) {
  let best = 1e9, out = { x, z, yaw: 0, r: null, i: 0 };
  for (const r of R.roads) { if (carOnly && !r.car) continue; const p = r.pts;
    for (let i = 0; i < p.length - 1; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)), qx = ax + dx * t, qz = az + dz * t, d = (qx - x) ** 2 + (qz - z) ** 2;
      if (d < best) { best = d; out = { x: qx, z: qz, yaw: Math.atan2(-dz, dx), r, i } } } }
  return out;
}

// un point de trottoir au hasard, avec la rue à suivre (pour les passants)
export function sidewalk(R) {
  const rs = R.roads.filter(r => r.len > 60 && r.hw !== 'cycleway');
  for (let k = 0; k < 30; k++) {
    const r = rs[(Math.random() * rs.length) | 0], i = (Math.random() * (r.pts.length - 1)) | 0, [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], t = Math.random(), L = Math.hypot(bx - ax, bz - az) || 1;
    const side = Math.random() < .5 ? -1 : 1, off = r.car ? r.half + 1.6 : 0, x = ax + (bx - ax) * t - (bz - az) / L * off * side, z = az + (bz - az) * t + (bx - ax) / L * off * side;
    if (!inBuilding(R, x, z)) return { x, z, path: { r, i, dir: 1, side, off } };
  }
  return { x: 0, z: 0, path: null };
}
// fait avancer un passant le long de sa rue (demi-tour en bout de rue)
export function walkStep(n, g, dt) {
  const P = n.path, p = P.r.pts, j = P.i + (P.dir > 0 ? 1 : 0), [tx0, tz0] = p[j], a = p[P.dir > 0 ? P.i : P.i + 1], L = Math.hypot(tx0 - a[0], tz0 - a[1]) || 1;
  const tx = tx0 - (tz0 - a[1]) / L * P.off * P.side * P.dir, tz = tz0 + (tx0 - a[0]) / L * P.off * P.side * P.dir;
  const dx = tx - g.position.x, dz = tz - g.position.z, d = Math.hypot(dx, dz);
  if (d < .6) { P.i += P.dir; if (P.i < 0 || P.i >= p.length - 1) { P.dir *= -1; P.side *= -1; P.i = Math.max(0, Math.min(p.length - 2, P.i)) } return }
  const s = Math.min(d, n.sp * dt); g.position.x += dx / d * s; g.position.z += dz / d * s; g.rotation.y = Math.atan2(dx, dz);
}

// GPS : plus court chemin sur les vraies rues
// le grand réseau de rues où roulent les voitures (on ignore les bouts de rue isolés : parkings, cours, impasses privées)
export function carMain(R) {
  if (R._cc && R._ccN === R.nodes.length) return R._cc; const n = R.nodes.length, lab = new Int32Array(n).fill(-1); let best = -1, bs = 0, k = 0;
  for (let i = 0; i < n; i++) { if (lab[i] >= 0 || !R.adj[i].some(e => e[2])) continue; const st = [i]; let sz = 0; lab[i] = k; while (st.length) { const u = st.pop(); sz++; for (const e of R.adj[u]) if (e[2] && lab[e[0]] < 0) { lab[e[0]] = k; st.push(e[0]) } } if (sz > bs) { bs = sz; best = k } k++ }
  const M = new Uint8Array(n); for (let i = 0; i < n; i++) M[i] = lab[i] === best ? 1 : 0; R._cc = M; R._ccN = n; return M;
}
export function route(R, x0, z0, x1, z1, carOnly) {
  const CM = carOnly ? carMain(R) : null;
  const near = (x, z) => { let b = 0, bd = 1e18; R.nodes.forEach(([nx, nz], i) => { const d = (nx - x) ** 2 + (nz - z) ** 2; if (d < bd && R.adj[i].length && (!carOnly || CM[i])) { bd = d; b = i } }); return b };
  const s = near(x0, z0), e = near(x1, z1), n = R.nodes.length, dist = new Float64Array(n).fill(1e18), prev = new Int32Array(n).fill(-1);
  const H = [[0, s]]; dist[s] = 0;
  const push = it => { H.push(it); let i = H.length - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break;[H[p], H[i]] = [H[i], H[p]]; i = p } };
  const pop = () => { const top = H[0], last = H.pop(); if (H.length) { H[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === i) break;[H[m], H[i]] = [H[i], H[m]]; i = m } } return top };
  while (H.length) { const [d, u] = pop(); if (d > dist[u]) continue; if (u === e) break; for (const [v, w0, car, wc] of R.adj[u]) { if (carOnly && !car) continue; const w = carOnly ? wc || w0 : w0; if (d + w < dist[v]) { dist[v] = d + w; prev[v] = u; push([dist[v], v]) } } }
  const pts = []; for (let u = e; u !== -1; u = prev[u]) { pts.push(R.nodes[u]); if (u === s) break }
  pts.reverse(); return [[x0, z0], ...pts, [x1, z1]];
}

// minicarte : les vraies rues
export function drawRoads(R, g, sc) {
  if (!R.path2d) { R.path2d = new Path2D(); for (const r of R.roads) { if (!r.car) continue; r.pts.forEach(([x, z], i) => i ? R.path2d.lineTo(x, z) : R.path2d.moveTo(x, z)) } }
  g.save(); g.scale(sc, sc); g.strokeStyle = '#59606e'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; g.stroke(R.path2d); g.restore();
}

// un lieu du jeu au bord d'une vraie rue
function streetPoint(R, name, f, side) {
  // tous les tronçons de la rue qui sont DANS le quartier modélisé (rues voitures d'abord, sinon piétonnes)
  const ok = ([x, z]) => inGround(R.C, x, z, 50);
  let segs = [];
  for (const car of [true, false]) {
    for (const r of R.roads) if (r.name === name && r.car === car) for (let i = 0; i < r.pts.length - 1; i++) if (ok(r.pts[i]) && ok(r.pts[i + 1])) segs.push([r, i, Math.hypot(r.pts[i + 1][0] - r.pts[i][0], r.pts[i + 1][1] - r.pts[i][1])]);
    if (segs.length) break;
  }
  if (!segs.length) return null;
  let want = segs.reduce((a, s) => a + s[2], 0) * f, r = segs[0][0], i = segs[0][1], L = segs[0][2];
  for (const [rr, k, l] of segs) { r = rr; i = k; L = l; if (want <= l) break; want -= l }
  const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], t = Math.min(1, want / (L || 1)); L = L || 1;
  const nx = -(bz - az) / L * side, nz = (bx - ax) / L * side;
  let off = r.half + 2; while (off > 1 && inBuilding(R, ax + (bx - ax) * t + nx * off, az + (bz - az) * t + nz * off)) off -= .5;
  return { x: ax + (bx - ax) * t + nx * off, z: az + (bz - az) * t + nz * off, face: Math.atan2(nx, nz) };   // face = direction du bâtiment
}
function landmarkPoint(R, lat, lon, k = 0) {
  const [x, z] = R.P(lat, lon), q = roadNear(R, x, z, false);
  const dx = x - q.x, dz = z - q.z, L = Math.hypot(dx, dz) || 1, along = [Math.cos(q.yaw), -Math.sin(q.yaw)];
  let px = q.x + dx / L * (q.r ? q.r.half + 2 : 3) + along[0] * k * 14, pz = q.z + dz / L * (q.r ? q.r.half + 2 : 3) + along[1] * k * 14;
  for (let s = 0; s < 8 && inBuilding(R, px, pz); s++) { px -= dx / L; pz -= dz / L }
  return { x: px, z: pz, face: Math.atan2(dx, dz) };
}

// vrais arbres (feuillage en images), posés d'un coup ; sert aussi aux villes sans plan réel
export function plantTrees(T, W, V, arb, trees) {
    arb.scene.updateMatrixWorld(true); const meshes = []; arb.scene.traverse(o => { if (o.isMesh) { meshes.push(o); const m = o.material; if (m && m.map && /feuille/i.test(m.name) && !m.userData.w) { m.userData.w = 1; try { const im = m.map.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const q2 = c.getContext('2d'); q2.beginPath(); q2.ellipse(c.width * .5, c.height * .46, c.width * .46, c.height * .4, 0, 0, 7); q2.clip(); q2.drawImage(im, 0, 0); const t2 = new T.CanvasTexture(c); t2.flipY = m.map.flipY; t2.colorSpace = T.SRGBColorSpace; t2.anisotropy = 4; t2.wrapS = m.map.wrapS; t2.wrapT = m.map.wrapT; m.map = t2 } catch (e) { console.warn('feuilles', e) } m.color.setRGB(1.5, 1.45, 1.15);   // feuillage plus clair, sans brindilles noires qui dépassent
      m.alphaTest = .5; m.transparent = false; m.side = T.DoubleSide; m.depthWrite = true } } });
    const m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p3 = new T.Vector3(), up = new T.Vector3(0, 1, 0); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const ms = trees.map(([x, z]) => { const k = .85 + rnd() * .4; q.setFromAxisAngle(up, rnd() * 6.28); s.set(k, k, k); p3.set(x, 0, z); return m4.compose(p3, q, s).clone() });
    const ims = []; for (const me of meshes) { const C2 = cellInst(T, W, me.geometry, me.material, ms.length, i => me.matrixWorld.clone().premultiply(ms[i]), { far: 330, cast: true }); ims.push({ parts: C2.parts, map: C2.map, full: C2.M }) }
    // cacher / remontrer un arbre (celui qui est entre la caméra et toi) : on retrouve sa case et sa place dedans
    const Z0 = new T.Matrix4().makeScale(0, 0, 0), dirty = new Set();
    V.treesI = { ims, pos: trees, hid: new Set(), put(i, hide) { for (const o of ims) { const im = o.parts[o.map[i * 2]]; im.setMatrixAt(o.map[i * 2 + 1], hide ? Z0 : o.full[i]); dirty.add(im) } }, flush() { for (const im of dirty) im.instanceMatrix.needsUpdate = true; dirty.clear() } };
}

// silhouette de la ville au loin : des pâtés d'immeubles simples tout autour, hors de la zone où l'on peut aller (plus de grand plat d'herbe à l'horizon)
function skyline(R, W, T) {
  const C = R.C, BB = Array.isArray(C.bounds[0]) ? C.bounds : [C.bounds], D = 620, ST = 40;
  const pal = { paris: [0xe0d6bf, 0xd8ccb2, 0xe6dfcc, 0xcfc3a8], lyon: [0xe3c9a0, 0xd9b48e, 0xe8d6b8, 0xcfa98a, 0xe0cfc0], marseille: [0xe8d2b0, 0xdcc09a, 0xefe2cc, 0xd6ae8c, 0xe6c8b4] }[R.id] || [0xd8d0c0, 0xcfc6b4, 0xe0d8c8];
  const hR = R.id === 'marseille' ? [11, 22] : R.id === 'lyon' ? [14, 24] : [17, 24];
  let seed = 4242; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const st = STYLE[R.id] || 'lyon', L0 = R.looks, floorM = new T.MeshStandardMaterial({ map: L0.floor, roughness: .9 }), roofM = new T.MeshStandardMaterial({ map: BX.roofTex(T, st, L0.an), roughness: .85 }); floorM.name = 'Facade_f';
  const MAT = [0, 1, 2, 3, 4].map(i => { const m = new T.MeshStandardMaterial({ map: L0.shop(i), roughness: .85 }); m.name = 'RDC_f' + i; return [m, floorM, roofM] });
  const VAR = []; for (const w of [16, 24, 34]) for (const d of [14, 22]) VAR.push({ g: BX.blockGeo(T, w, hR[0] + rnd() * (hR[1] - hR[0]), d, st), m: MAT[VAR.length % 5], list: [] });
  const distB = (x, z) => Math.min(...BB.map(([x0, x1, z0, z1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1))));
  const X0 = Math.min(...BB.map(b => b[0])) - D, X1 = Math.max(...BB.map(b => b[1])) + D, Z0 = Math.min(...BB.map(b => b[2])) - D, Z1 = Math.max(...BB.map(b => b[3])) + D;
  // jamais sur une vraie rue ni un vrai immeuble qui dépasse de la zone jouable
  const OC = new Set(), ok = k => OC.add(k), G = 20; for (const r of R.roads) for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 5) || 1; for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (distB(x, z) > 20) ok(Math.floor(x / G) + ',' + Math.floor(z / G)) } }
  for (const Q of R.polys) if (!Q.water && (distB(Q.x0, Q.z0) > 0 || distB(Q.x1, Q.z1) > 0)) for (let x = Math.floor(Q.x0 / G); x <= Math.floor(Q.x1 / G); x++) for (let z = Math.floor(Q.z0 / G); z <= Math.floor(Q.z1 / G); z++) ok(x + ',' + z);
  const busy = (x, z) => { const cx = Math.floor(x / G), cz = Math.floor(z / G); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (OC.has((cx + i) + ',' + (cz + j))) return true; return false };
  for (let x = X0; x <= X1; x += ST) for (let z = Z0; z <= Z1; z += ST) { const px = x + (rnd() - .5) * 8, pz = z + (rnd() - .5) * 8, d = distB(px, pz);
    if (d < 24 || d > D || busy(px, pz) || rnd() < (d > 380 ? .45 : .12)) continue; VAR[(rnd() * VAR.length) | 0].list.push([px, pz, rnd() < .5 ? 0 : Math.PI / 2, .85 + rnd() * .35, pal[(rnd() * pal.length) | 0]]) }
  // sol de ville (rues, places) sous ces pâtés, au lieu de l'herbe
  { const P = []; for (let x = X0; x < X1; x += ST) for (let z = Z0; z < Z1; z += ST) { if (Math.min(distB(x, z), distB(x + ST, z), distB(x, z + ST), distB(x + ST, z + ST)) < 40) continue; P.push(x, -.04, z, x, -.04, z + ST, x + ST, -.04, z + ST, x, -.04, z, x + ST, -.04, z + ST, x + ST, -.04, z) }
    if (P.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); W.add(new T.Mesh(g, R.looks.ground(5))) } }
  const M4 = new T.Matrix4(), qq = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), sc = new T.Vector3(), col = new T.Color();
  for (const { g, m, list } of VAR) { if (!list.length) continue; const im = new T.InstancedMesh(g, m, list.length);
    list.forEach(([x, z, ry, k, cc], i) => { M4.compose(v.set(x, 0, z), qq.setFromAxisAngle(up, ry), sc.set(1, k, 1)); im.setMatrixAt(i, M4); im.setColorAt(i, col.setHex(cc)) });
    im.computeBoundingSphere(); W.add(im) }
  return { VAR, pal, rnd };
}

// entre le quartier et le bord de la carte : des pâtés d'immeubles pleins (on ne passe pas à travers), jamais sur une rue, un lieu du jeu, un arbre ou l'eau
function remplir(R, W, T, V, SK) {
  const C = R.C;
  if (!R.fill) { R.fill = [];
    const BB = Array.isArray(C.bounds[0]) ? C.bounds : [C.bounds], A = C.airport, G = 12, ST = 40;
    const dGround = (x, z) => Math.min(...GR(C).map(([x0, x1, z0, z1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1))));
    // obstacles en grille : points des rues (avec leur largeur), arbres, vrais immeubles
    const RG = new Map(), add = (x, z, r) => { const k = Math.floor(x / G) + ',' + Math.floor(z / G); (RG.get(k) || RG.set(k, []).get(k)).push([x, z, r]) };
    for (const r of R.roads) for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 3) || 1; for (let k = 0; k <= n; k++) add(ax + (bx - ax) * k / n, az + (bz - az) * k / n, r.half + 7) }
    for (const [x, z] of R.trees) add(x, z, 5);
    const far = (V.spots || []).map(sp => [sp.x, sp.z, 50]); if (V.jet) far.push([V.jet.x, V.jet.z, 70]); far.push([A.x, A.z, 90]);
    const clearRect = (x0, x1, z0, z1) => { for (let cx = Math.floor((x0 - 15) / G); cx <= Math.floor((x1 + 15) / G); cx++) for (let cz = Math.floor((z0 - 15) / G); cz <= Math.floor((z1 + 15) / G); cz++) for (const [px, pz, r] of RG.get(cx + ',' + cz) || []) if (Math.hypot(Math.max(x0 - px, 0, px - x1), Math.max(z0 - pz, 0, pz - z1)) < r) return false; for (const [px, pz, r] of far) if (Math.hypot(Math.max(x0 - px, 0, px - x1), Math.max(z0 - pz, 0, pz - z1)) < r) return false; return true };
    const lx1 = C.ground[0] - 40 - 20 + 40, lx0 = C.ground[0] - 40 - 20 - 5 * 38 - 40;   // maisons avec jardin sur la route de l'aéroport
    const DIMS = [[16, 14], [16, 22], [24, 14], [24, 22], [34, 14], [34, 22]];
    const nearPoly = (x0, x1, z0, z1, m) => { for (let cx = Math.floor((x0 - m) / CELL); cx <= Math.floor((x1 + m) / CELL); cx++) for (let cz = Math.floor((z0 - m) / CELL); cz <= Math.floor((z1 + m) / CELL); cz++) for (const Q of R.grid.get(cx + ',' + cz) || []) if (!Q.water && x1 > Q.x0 - m && x0 < Q.x1 + m && z1 > Q.z0 - m && z0 < Q.z1 + m) return true; return false };
    const fits = (x, z, w, d) => { const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
      if (Math.min(dGround(x0, z0), dGround(x1, z0), dGround(x0, z1), dGround(x1, z1), dGround(x, z)) < 8) return null;
      if (x1 > lx0 && x0 < lx1 && z1 > A.z - 75 && z0 < A.z + 75) return null;
      if (x1 > A.x - 200 && x0 < A.x + 70 && z1 > A.z - 560 && z0 < A.z + 520) return null;   // l'aéroport : piste, avions, terminal, rien dessus
      if ((V.solids || []).some(S => x1 > S.x0 - 35 && x0 < S.x1 + 35 && z1 > S.z0 - 35 && z0 < S.z1 + 35)) return null;
      if (nearPoly(x0, x1, z0, z1, 9)) return null;
      if ([[x0, z0], [x1, z0], [x0, z1], [x1, z1], [x, z]].some(([a, b]) => inWater(R, a, b))) return null;
      if (!clearRect(x0, x1, z0, z1)) return null;
      return [x0, x1, z0, z1] };
    for (const B of BB) for (let x = B[0] + 12; x <= B[1] - 12; x += 28) for (let z = B[2] + 12; z <= B[3] - 12; z += 28) {
      const px = x + (SK.rnd() - .5) * 6, pz = z + (SK.rnd() - .5) * 6;
      if (Math.min(dGround(px, pz)) < 12) continue;
      // le plus grand pâté qui tient à cet endroit (6 tailles, 2 sens, puis en plus petit)
      const tries = []; for (const s of [1, .7]) { const o = []; for (let vi = 0; vi < DIMS.length; vi++) for (const rot of [false, true]) o.push([vi, rot, SK.rnd()]); o.sort((a, b) => (DIMS[b[0]][0] * DIMS[b[0]][1]) - (DIMS[a[0]][0] * DIMS[a[0]][1]) || a[2] - b[2]); for (const [vi, rot] of o) tries.push([vi, rot, s]) }
      for (const [vi, rot, s] of tries) { const [w, d] = DIMS[vi], bw = (rot ? d : w) * s, bd = (rot ? w : d) * s, r = fits(px, pz, bw, bd); if (!r) continue;
        const [x0, x1, z0, z1] = r, k = .85 + SK.rnd() * .35, col = SK.pal[(SK.rnd() * SK.pal.length) | 0];
        R.fill.push({ x0, x1, z0, z1, x: px, z: pz, vi, s, ry: rot ? Math.PI / 2 : 0, k, col });
        const Q = { pts: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], x0, x1, z0, z1, name: '', fill: true }; R.polys.push(Q);
        for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) for (let cz = Math.floor(z0 / CELL); cz <= Math.floor(z1 / CELL); cz++) { const kk = cx + ',' + cz; (R.grid.get(kk) || R.grid.set(kk, []).get(kk)).push(Q) }
        break }
    } }
  if (!R.fill.length) return;
  const M4 = new T.Matrix4(), qq = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), sc = new T.Vector3(), col = new T.Color();
  SK.VAR.forEach(({ g, m }, vi) => { const L = R.fill.filter(f => f.vi === vi); if (!L.length) return; const im = new T.InstancedMesh(g, m, L.length);
    L.forEach((f, i) => { M4.compose(v.set(f.x, 0, f.z), qq.setFromAxisAngle(up, f.ry), sc.set(f.s, f.k, f.s)); im.setMatrixAt(i, M4); im.setColorAt(i, col.setHex(f.col)) });
    im.computeBoundingSphere(); im.castShadow = im.receiveShadow = true; W.add(im) });
  // trottoir autour de chaque pâté (plus de pâté posé dans l'herbe)
  const DIMS = [[16, 14], [16, 22], [24, 14], [24, 22], [34, 14], [34, 22]], pv = new T.InstancedMesh(new T.BoxGeometry(1, .1, 1), R.looks.ground(0), R.fill.length);
  R.fill.forEach((f, i) => { const [w, d] = DIMS[f.vi]; M4.compose(v.set(f.x, .044, f.z), qq.setFromAxisAngle(up, f.ry), sc.set(w * f.s + 12, 1, d * f.s + 12)); pv.setMatrixAt(i, M4) }); pv.computeBoundingSphere(); pv.receiveShadow = true; W.add(pv);
}

// construit la ville réelle dans W (appelé par buildCity). H = fonctions du jeu (sign, label, model, place, …)
export function buildReal(R, W, T, X, V, H) {
  CELLS.length = 0; const C = R.C; V.real = R; V.solids = []; V.spots = []; V.homes = {}; V.garageAt = {};
  const mat = (c, r = .95) => new T.MeshStandardMaterial({ color: c, roughness: r });
  // sol : campagne, quartier, voie vers le stade et l'aéroport
  // l'apparence de la ville (sols, vitrines, étages, toits) : peinte une fois, partagée par tous les immeubles
  if (!R.trees0) R.trees0 = R.trees.slice(); R.trees = R.trees0.slice();
  if (!R.looks || R.looks.T !== T) { const st = STYLE[R.id] || 'lyon', an = V.aniso || 4, pav = BX.paving(T, an, R.id), asp = BX.asphalt(T, an), sh = {}, gr = {}; R.looks = { T, an, st, asp, shop: i => sh[i] = sh[i] || (t => { t.flipY = false; t.repeat.set(.5, 1); return t })(BX.rdc(T, i, st, V.mob, an)), floor: BX.floorTex(T, st, an), roof: BX.roofTex(T, st, an),
    ground: o => { if (gr[o]) return gr[o]; const m = worldMap(new T.MeshStandardMaterial({ map: pav, roughness: .92 }), 1 / 6.4); if (o) { m.polygonOffset = true; m.polygonOffsetFactor = o; m.polygonOffsetUnits = o * 2 } return gr[o] = m } } }
  const LK = R.looks, terreM = mat(0x6f8f55, 1); terreM.polygonOffset = true; terreM.polygonOffsetFactor = 9; terreM.polygonOffsetUnits = 18;   // l'herbe reste toujours SOUS les trottoirs, même au loin
  const terre = new T.Mesh(new T.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), terreM); terre.position.y = -.12; W.add(terre);
  let SK = null; try { SK = skyline(R, W, T) } catch (e) { console.warn('horizon', e) }
  const paveM = LK.ground(2);   // le trottoir passe toujours sous la route
  for (const [gx0, gx1, gz0, gz1] of GR(C)) { const pave = new T.Mesh(new T.PlaneGeometry(gx1 - gx0, gz1 - gz0).rotateX(-Math.PI / 2), paveM); pave.position.set((gx0 + gx1) / 2, .01, (gz0 + gz1) / 2); pave.receiveShadow = true; W.add(pave) }
  // vraies bordures de trottoir le long des rues + lignes blanches au milieu des grandes avenues
  { const kerb = [], dash = [], walk = [], walkJ = [], SGd = new Map(), GC = 20, key = (x, z) => Math.floor(x / GC) + ',' + Math.floor(z / GC);
    for (const r of R.roads) { if (!r.car) continue; for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1]; for (let cx = Math.floor(Math.min(ax, bx) / GC) - 1; cx <= Math.floor(Math.max(ax, bx) / GC) + 1; cx++) for (let cz = Math.floor(Math.min(az, bz) / GC) - 1; cz <= Math.floor(Math.max(az, bz) / GC) + 1; cz++) { const k = cx + ',' + cz; (SGd.get(k) || SGd.set(k, []).get(k)).push([r, ax, az, bx, bz]) } } }
    const onOther = (x, z, r0) => { for (const [r, ax, az, bx, bz] of SGd.get(key(x, z)) || []) { if (r === r0) continue; const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)); if (Math.hypot(ax + dx * t - x, az + dz * t - z) < r.half + .4) return true } return false };
    // bouts de bordure / dalle qui dépasseraient dans la rue qui croise : on les raccourcit (on ignore les rues qui continuent tout droit)
    const onCross = (x, z, r0, ux, uz) => { for (const [r, ax, az, bx, bz] of SGd.get(key(x, z)) || []) { if (r === r0) continue; const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1; if (Math.abs(dx * ux + dz * uz) > .87 * Math.sqrt(L2)) continue; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)); if (Math.hypot(ax + dx * t - x, az + dz * t - z) < r.half + .2) return true } return false };
    const trim = (cx, cz, ux, uz, Ls, hw, r0) => { const bad = s => onCross(cx + ux * s - uz * hw, cz + uz * s + ux * hw, r0, ux, uz) || onCross(cx + ux * s + uz * hw, cz + uz * s - ux * hw, r0, ux, uz);
      let a = -Ls / 2, b = Ls / 2; while (b - a > .4 && bad(a)) a += .25; while (b - a > .4 && bad(b)) b -= .25; if (b - a <= .4) return null; const m = (a + b) / 2; return [cx + ux * m, cz + uz * m, b - a] };
    // toute la carte (aussi entre le quartier et le bord, plus de rue posée dans l'herbe), sauf les routes du stade/aéroport déjà finies plus bas
    const BBk = Array.isArray(C.bounds[0]) ? C.bounds : [C.bounds], inMap = (x, z) => BBk.some(([a, b, c, d]) => Math.hypot(Math.max(a - x, 0, x - b), Math.max(c - z, 0, z - d)) < 600);
    for (const r of R.roads) { if (!r.car || r.half < 3 || r.added) continue;
      for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < .8) continue; const ux = (bx - ax) / L, uz = (bz - az) / L, mx = (ax + bx) / 2, mz = (az + bz) / 2, ry = -Math.atan2(uz, ux);
        if (!inMap(mx, mz)) continue;
        // bordure coupée en morceaux de ~3 m : on n'en pose pas là où une autre rue croise (carrefours ouverts)
        const n = Math.max(1, Math.round(L / 3));
        // côté intérieur d'un virage : la bordure s'arrête là où elle rencontre celle du tronçon voisin (plus de bordure qui dépasse dans le trottoir)
        const tanAt = (v, o) => { if (v <= 0 || v >= r.pts.length - 1) return 0; const [px, pz] = r.pts[v - 1], [qx, qz] = r.pts[v], [sx, sz] = r.pts[v + 1], l1 = Math.hypot(qx - px, qz - pz), l2 = Math.hypot(sx - qx, sz - qz); if (l1 < 1.5 || l2 < 1.5) return 0;
          const c1x = (qx - px) / l1, c1z = (qz - pz) / l1, c2x = (sx - qx) / l2, c2z = (sz - qz) / l2, cth = c1x * c2x + c1z * c2z; if (cth > .99 || cth < .2) return 0; return (o.x * (o.end ? c2x : -c1x) + o.z * (o.end ? c2z : -c1z)) > 0 ? Math.sqrt((1 - cth) / (1 + cth)) : 0 };
        for (const sd of [1, -1]) { const nx = -uz * sd, nz = ux * sd, tS = tanAt(i, { x: nx, z: nz }), tE = tanAt(i + 1, { x: nx, z: nz, end: 1 });
          const rng = c => { let a = tS * c, b = tE * c; if (a + b > L - .6) { const f = Math.max(0, L - .6) / (a + b); a *= f; b *= f } return [a, (L - a - b) / n] };
          const [ka, cl] = rng(r.half), [wa, wcl] = rng(r.half + 1.75);
        for (let k = 0; k < n; k++) { const t = ka + (k + .5) * cl, x = ax + ux * t - uz * r.half * sd, z = az + uz * t + ux * r.half * sd; if (onOther(x, z, r)) continue; { const K = trim(x, z, ux, uz, cl + .05, .15, r); if (K) kerb.push([K[0], K[1], ry, K[2]]) }
          const t2 = wa + (k + .5) * wcl, x2 = ax + ux * t2 - uz * r.half * sd, z2 = az + uz * t2 + ux * r.half * sd;
          const wx = x2 - uz * 1.75 * sd, wz = z2 + ux * 1.75 * sd; if (onOther(wx, wz, r) || inBuilding(R, wx, wz)) continue;
          // le trottoir va jusqu'à la façade (plus de bande d'herbe entre trottoir et immeuble)
          let wd = 3.2; for (let d = 3.6; d <= 9; d += .6) { const px = x2 - uz * d * sd, pz = z2 + ux * d * sd; if (onOther(px, pz, r)) break; if (inBuilding(R, px, pz)) { wd = d - .15 + .3; break } }
          const ns = Math.max(1, Math.round(wd / 3.2)), sw = wd / ns; for (let j = 0; j < ns; j++) { const o = .15 + sw * (j + .5); const K = trim(x2 - uz * o * sd, z2 + ux * o * sd, ux, uz, wcl + .05, sw / 2, r); if (K) walk.push([K[0], K[1], ry, K[2], sw / 3.2]) } } }
        if (r.half >= 5.5) for (let t = 2; t < L - 1; t += 9) dash.push([ax + ux * t + ux * 1.5, az + uz * t + uz * 1.5, ry, 3]) }
      // virages : bordure et trottoir raccordés en onglet côté extérieur (plus de trou en coin dans le trottoir)
      for (let i = 1; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i - 1], [vx, vz] = r.pts[i], [bx, bz] = r.pts[i + 1], L1 = Math.hypot(vx - ax, vz - az), L2 = Math.hypot(bx - vx, bz - vz); if (L1 < 1.5 || L2 < 1.5 || !inMap(vx, vz)) continue;
        const u1x = (vx - ax) / L1, u1z = (vz - az) / L1, u2x = (bx - vx) / L2, u2z = (bz - vz) / L2, cth = u1x * u2x + u1z * u2z; if (cth > .99 || cth < .2) continue;
        for (const sd of [1, -1]) { const n1x = -u1z * sd, n1z = u1x * sd, n2x = -u2z * sd, n2z = u2x * sd; if (n1x * u2x + n1z * u2z >= 0) continue;   // côté intérieur : déjà recouvert
          let nbx = n1x + n2x, nbz = n1z + n2z; const nl = Math.hypot(nbx, nbz) || 1; nbx /= nl; nbz /= nl; const cs = nbx * n1x + nbz * n1z; if (cs < .5) continue;
          const seg = (c, out, y0, wd) => { const p1x = vx + n1x * c, p1z = vz + n1z * c, p2x = vx + n2x * c, p2z = vz + n2z * c, mx = vx + nbx * c / cs, mz = vz + nbz * c / cs;
            for (const [qx, qz] of [[p1x, p1z], [p2x, p2z]]) { const l = Math.hypot(mx - qx, mz - qz); if (l < .05) continue; out.push([(mx + qx) / 2, (mz + qz) / 2, -Math.atan2(mz - qz, mx - qx), l + (wd ? .02 : .3), wd]) } };
          const kx = vx + nbx * r.half / cs, kz = vz + nbz * r.half / cs; if (onOther(kx, kz, r)) continue; seg(r.half, kerb, 0, 0);
          const c = r.half + .15 + 1.6, ox = vx + nbx * (c + 1.7) / cs, oz = vz + nbz * (c + 1.7) / cs; if (onOther(ox, oz, r) || inBuilding(R, ox, oz) || inBuilding(R, vx + nbx * c / cs, vz + nbz * c / cs)) continue; seg(c, walkJ, 0, 1) } } }
    const put = (list, geo, m, y) => { if (!list.length) return; const M4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
      cellInst(T, W, geo, m, list.length, i => { const [x, z, ry, L, Wd] = list[i]; e.set(0, ry, 0); q.setFromEuler(e); v.set(x, y, z); sc.set(L, 1, Wd || 1); return M4.compose(v, q, sc) }, { far: 260 }) };
    put(kerb, new T.BoxGeometry(1, .14, .3), mat(0xc9c5bc, .8), .07);
    // trottoir surélevé (dalles) le long des rues
    const dalM = LK.ground(0); put(walk, new T.BoxGeometry(1, .1, 3.2), dalM, .05); put(walkJ, new T.BoxGeometry(1, .1, 3.2), dalM, .053);
    const dm = new T.MeshBasicMaterial({ color: 0xe8e8e8 }); dm.polygonOffset = true; dm.polygonOffsetFactor = -2; dm.polygonOffsetUnits = -4; put(dash, new T.PlaneGeometry(1, .18).rotateX(-Math.PI / 2), dm, .045) }
  // plans d'eau (Vieux-Port…) : surface d'eau + quai
  const eauM = new T.MeshStandardMaterial({ color: 0x14506a, roughness: .08, metalness: .25, transparent: true, opacity: .93 });
  for (const Q of R.polys) if (Q.water) { const sh = new T.Shape(Q.pts.map(([x, z]) => new T.Vector2(x, -z))); const g = new T.ShapeGeometry(sh).rotateX(-Math.PI / 2); const m = new T.Mesh(g, eauM); m.position.y = .06; m.receiveShadow = true; W.add(m);
    const ql = new T.Line(new T.BufferGeometry().setFromPoints(Q.pts.map(([x, z]) => new T.Vector3(x, .1, z))), new T.LineBasicMaterial({ color: 0xd8d2c2 })); W.add(ql) }
  // vrais ponts en pierre au-dessus de l'eau : tablier, chaussée, parapets (seulement là où le pont passe sur l'eau)
  { const deck = [], top = [], para = [], mid = [];
    for (const r of R.roads) { if (!r.bridge && !r.quai) continue; const w = r.half + (r.car ? 3.4 : .7);
      for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < .3) continue; const ux = (bx - ax) / L, uz = (bz - az) / L, ry = -Math.atan2(uz, ux);
        const n = Math.max(1, Math.round(L / 3)), cl = L / n;
        for (let k = 0; k < n; k++) { const t = (k + .5) * cl, x = ax + ux * t, z = az + uz * t;
          let wet = false; for (const [ox, oz] of [[0, 0], [-uz * w, ux * w], [uz * w, -ux * w], [ux * 5, uz * 5], [-ux * 5, -uz * 5]]) if (inWater(R, x + ox, z + oz)) { wet = true; break } if (!wet) continue;
          deck.push([x, z, ry, cl + .5, 2 * w]); if (r.car) top.push([x, z, ry, cl + .3, 2 * r.half]);
          if (r.car && r.half >= 5.5 && k % 3 === 0) mid.push([x, z, ry, 3, .18]);
          if (r.bridge) for (const sd of [1, -1]) { const px = x - uz * (w - .22) * sd, pz = z + ux * (w - .22) * sd, ex = x - uz * (w + .6) * sd, ez = z + ux * (w + .6) * sd; if (onBridge(R, ex, ez, r)) continue; para.push([px, pz, ry, cl + .05, 1]);
            if (H.place && r.car && k % 8 === 4) H.place('lampadaire', x - uz * (w - .7) * sd, z + ux * (w - .7) * sd, Math.atan2(-uz * sd, ux * sd) + Math.PI / 2, 1) } } } }
    const put = (list, geo, m, y, sh) => { if (!list.length) return; const M4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
      cellInst(T, W, geo, m, list.length, i => { const [x, z, ry, L, Wd] = list[i]; e.set(0, ry, 0); q.setFromEuler(e); v.set(x, y, z); sc.set(L, 1, Wd); return M4.compose(v, q, sc) }, { far: 420, cast: sh }) };
    const pierre = mat(0xd3c9b1, .92), chaus = worldMap(new T.MeshStandardMaterial({ map: LK.asp, roughness: .9 }), 1 / 7); chaus.polygonOffset = true; chaus.polygonOffsetFactor = -1; chaus.polygonOffsetUnits = -2;
    const lig = new T.MeshBasicMaterial({ color: 0xe8e8e8 }); lig.polygonOffset = true; lig.polygonOffsetFactor = -3; lig.polygonOffsetUnits = -6;
    put(deck, new T.BoxGeometry(1, 1.3, 1), pierre, .09 - .65);
    put(top, new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), chaus, .1);
    put(mid, new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), lig, .102);
    put(para, new T.BoxGeometry(1, 1.0, .45), mat(0xb9ae94, .95), .09 + .5, true);
    put(para, new T.BoxGeometry(1, .12, .62), mat(0xeee6d2, .8), 1.15);
    put(para, new T.BoxGeometry(1, .25, .7), mat(0xa89d84, .95), .2) }
  const asph = worldMap(new T.MeshStandardMaterial({ map: LK.asp, roughness: .9 }), 1 / 7), road = (x0, z0, x1, z1, w) => { const L = Math.hypot(x1 - x0, z1 - z0), m = new T.Mesh(new T.PlaneGeometry(L, w).rotateX(-Math.PI / 2), asph); m.position.set((x0 + x1) / 2, .02, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); m.receiveShadow = true; W.add(m); ACC.push([x0, z0, x1, z1, w]) }, ACC = [];
  const S = C.stadium, A = C.airport, [gx0, gx1] = C.ground;
  road(gx1 - 30, S.z, S.x - S.w / 2, S.z, 14); road(A.x + 30, A.z, gx0 + 30, A.z, 14);
  // ces 2 routes deviennent de vraies rues pour le GPS, les passants et les voitures (une seule fois)
  if (!R.linked) { R.linked = true;
    const CM = carMain(R), nn = (x, z) => { let b = null, bd = 1e18; R.nodes.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < bd && CM[i]) { bd = d; b = p } }); return { x: b[0], z: b[1] } };
    const qe = nn(gx1 - 40, S.z), qw = nn(gx0 + 40, A.z);
    R.addRoad([[qe.x, qe.z], [gx1 - 30, S.z], [S.x - S.w / 2 - 10, S.z]]);
    R.addRoad([[qw.x, qw.z], [gx0 + 30, A.z], [A.x + 30, A.z]]);
    R.addRoad([[S.x - S.w / 2 - 10, S.z], [S.x - S.w / 2 - 10, S.z + S.d / 2 + 30], [S.x + 110, S.z + S.d / 2 + 30]]);
    R.addRoad([[S.x - S.w / 2 - 10, S.z], [S.x - S.w / 2 - 10, S.z - S.d / 2 - 40], [S.x + 30, S.z - S.d / 2 - 40]]);
  }
  road(S.x - S.w / 2 - 10, S.z, S.x - S.w / 2 - 10, S.z + S.d / 2 + 30, 10); road(S.x - S.w / 2 - 10, S.z + S.d / 2 + 30, S.x + 110, S.z + S.d / 2 + 30, 10); road(S.x - S.w / 2 - 10, S.z, S.x - S.w / 2 - 10, S.z - S.d / 2 - 40, 10);
  // routes du stade et de l'aéroport finies comme de vraies rues : marquage, bordures, trottoirs, lampadaires
  { const kerbs = [], slabs = [], lines = [], J = [[S.x - S.w / 2 - 10, S.z]], near = (x, z, m) => J.some(([jx, jz]) => Math.hypot(x - jx, z - jz) < m) || inGround(C, x, z, -2);
    for (const [x0, z0, x1, z1, w] of ACC) { const L = Math.hypot(x1 - x0, z1 - z0); if (L < 4) continue; const ux = (x1 - x0) / L, uz = (z1 - z0) / L, ry = -Math.atan2(uz, ux), h = w / 2;
      for (let t = 4; t < L - 4; t += 9) lines.push([x0 + ux * t, z0 + uz * t, ry, 3, .2]);
      for (let t = .75; t < L; t += 1.5) for (const sd of [1, -1]) { const x = x0 + ux * t - uz * h * sd, z = z0 + uz * t + ux * h * sd; if (near(x, z, h + 4)) continue; kerbs.push([x, z, ry, 1.55, 1]);
        const sx = x - uz * 1.75 * sd, sz = z + ux * 1.75 * sd; if (!near(sx, sz, h + 5) && !inBuilding(R, sx, sz)) slabs.push([sx, sz, ry, 1.55, 1]);
        if (H.place && Math.abs(((t - .75) % 30)) < .01) { const lx = x - uz * 1.3 * sd, lz = z + ux * 1.3 * sd; if (!near(lx, lz, h + 5)) H.place('lampadaire', lx, lz, Math.atan2(uz * sd, -ux * sd) + Math.PI / 2, 1) } } }
    const put = (list, geo, m, y) => { if (!list.length) return; const M4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
      cellInst(T, W, geo, m, list.length, i => { const [x, z, ry, L, Wd] = list[i]; e.set(0, ry, 0); q.setFromEuler(e); v.set(x, y, z); sc.set(L, 1, Wd); return M4.compose(v, q, sc) }, { far: 260 }) };
    const lm = new T.MeshBasicMaterial({ color: 0xe8e8e8 }); lm.polygonOffset = true; lm.polygonOffsetFactor = -2; lm.polygonOffsetUnits = -4;
    put(lines, new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), lm, .03);
    put(kerbs, new T.BoxGeometry(1, .14, .3), mat(0xc9c5bc, .8), .07);
    put(slabs, new T.BoxGeometry(1, .1, 3.2), LK.ground(0), .05) }
  // le quartier (Blender) + les tours + les platanes
  const load = u => new Promise((ok, ko) => new X.GLTFLoader().load(u, ok, undefined, ko));
  // bateaux amarrés le long des quais (Vieux-Port…)
  if (C.boats) load(C.boats).then(gl => {
    gl.scene.updateMatrixWorld(true); const kinds = gl.scene.children.filter(o => /^bateau/.test(o.name)); if (!kinds.length) return;
    const per = kinds.map(() => []), m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1); let n = 0;
    for (const Q of R.polys) if (Q.water) { const P = Q.pts;
      for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 6) continue;
        const ux = (bx - ax) / L, uz = (bz - az) / L; let nx = -uz, nz = ux;
        if (!inside(P, (ax + bx) / 2 + nx * 3, (az + bz) / 2 + nz * 3)) { nx = -nx; nz = -nz }   // normale vers l'eau
        for (let t = 3; t < L - 2; t += 4.2) { if (Math.random() < .18) continue; const k = (Math.random() * kinds.length) | 0;
          const x = ax + ux * t + nx * 5.5, z = az + uz * t + nz * 5.5, yaw = Math.atan2(-nz, nx);
          per[k].push(m4.compose(new T.Vector3(x, .05, z), q.setFromAxisAngle(up, yaw), one).clone()); n++ } } }
    kinds.forEach((K, k) => { if (!per[k].length) return; K.traverse(me => { if (!me.isMesh) return; cellInst(T, W, me.geometry, me.material, per[k].length, i => me.matrixWorld.clone().premultiply(per[k][i]), { far: 320, cast: true }) }) });
  }).catch(e => console.warn('bateaux', e));
  const cur = V.world;
  // asphalte des rues : texture projetée à plat dans le monde (plus de bitume étiré en traînées ni de rapiéçage aux jonctions)
  const roadUV = o => { try { const g = o.geometry, P = g.attributes.position, U = g.attributes.uv, I = g.index; if (!P || !U) return; const n = P.count, v = new T.Vector3(), W3 = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); W3[i * 3] = v.x; W3[i * 3 + 1] = v.y; W3[i * 3 + 2] = v.z }
      const nt = I ? I.count / 3 : n / 3, rs = [], step = Math.max(1, Math.floor(nt / 4000));
      for (let t = 0; t < nt; t += step) { const a = I ? I.getX(t * 3) : t * 3, b = I ? I.getX(t * 3 + 1) : t * 3 + 1, c = I ? I.getX(t * 3 + 2) : t * 3 + 2;
        const wa = Math.abs((W3[b * 3] - W3[a * 3]) * (W3[c * 3 + 2] - W3[a * 3 + 2]) - (W3[c * 3] - W3[a * 3]) * (W3[b * 3 + 2] - W3[a * 3 + 2])); if (wa < 1) continue;
        const ua = Math.abs((U.getX(b) - U.getX(a)) * (U.getY(c) - U.getY(a)) - (U.getX(c) - U.getX(a)) * (U.getY(b) - U.getY(a))); if (ua > 0) rs.push(Math.sqrt(ua / wa)) }
      rs.sort((a, b) => a - b); let k = rs.length ? rs[rs.length >> 1] : .25; if (!(k > .02 && k < 2)) k = .25;
      const uv = new Float32Array(n * 2); for (let i = 0; i < n; i++) { uv[i * 2] = W3[i * 3] * k; uv[i * 2 + 1] = -W3[i * 3 + 2] * k }
      g.setAttribute('uv', new T.BufferAttribute(uv, 2)); V.roadK = k } catch (e) { console.warn('uv routes', e) } };
  for (const u of C.glb) load(u).then(gl => { const roofs = []; gl.scene.updateMatrixWorld(true); gl.scene.traverse(o => { if (o.isMesh) { o.receiveShadow = true; if (o.material && /asphalt/i.test(o.material.name) && !o.material.userData.w) { const m = o.material; m.userData.w = 1; m.map = LK.asp; m.normalMap = m.roughnessMap = m.metalnessMap = null; m.metalness = 0; m.roughness = .92; m.color.set(0xffffff); worldMap(m, 1 / 7); m.needsUpdate = true } o.castShadow = !/Routes/i.test(o.name); const m = o.material; if (m && o.geometry.attributes.color && !/Routes|Eau|Gazon|asphalt/i.test(m.name + o.name)) m.vertexColors = true;   // chaque immeuble a sa teinte (pierre, ocre, rose, gris…)
      if (m) { if (m.map) m.map.anisotropy = V.aniso || 4; if (m.metalness > .3 && !/Eau/i.test(m.name)) { m.metalness = .1; m.roughness = .3; m.emissive = new T.Color(0x0b1a26) } if (/Eau|Gazon/i.test(m.name)) { m.side = T.DoubleSide; o.castShadow = false } if (/Eau/i.test(m.name)) { m.color.setRGB(.08, .32, .40); m.metalness = .2; m.roughness = .12 }
        { const rd = /^RDC_(\d)/.exec(m.name); if (rd && !m.userData.w) { m.userData.w = 1; m.map = LK.shop(+rd[1]); m.roughness = .8; BX.readable(m); m.needsUpdate = true } }
        if (/toit/i.test(m.name) && !m.userData.w) { m.userData.w = 1; m.map = LK.roof; m.color.set(0xffffff); m.metalness = 0; worldMap(m, 1 / 4); m.needsUpdate = true }
        if (/toit|mansarde/i.test(m.name) && V.gfx !== 'perf') roofs.push(o) } } }); W.add(gl.scene); gl.scene.updateMatrixWorld(true); for (const o of roofs) if (/toit/i.test(o.material.name)) try { BX.dressRoof(T, W, o, LK.st, cellInst, V.mob) } catch (e) { console.warn('toits', e) } }).catch(e => console.warn('ville réelle', u, e));
  load(C.tree).then(arb => plantTrees(T, W, V, arb, R.trees)).catch(e => console.warn('arbres', e));
  // le stade du club (Blender) + centre d'entraînement + terrains
  load(S.glb).then(gl => { gl.scene.position.set(S.x, 0, S.z); gl.scene.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = true } }); W.add(gl.scene) }).catch(e => console.warn('stade', e));
  V.solids.push({ x0: S.x - S.w / 2, x1: S.x + S.w / 2, z0: S.z - S.d / 2, z1: S.z + S.d / 2 });
  const club = H.cityOf().stade || S.name, sg = H.sign(club.toUpperCase(), '#0b1c4a', '#fff', 40); sg.position.set(S.x - S.w / 2 - .3, 30, S.z); sg.rotation.y = -Math.PI / 2; W.add(sg);
  V.spots.push({ x: S.x - S.w / 2 - 10, z: S.z, r: 10, kind: 'club', name: club });
  // entrée du stade : grand portique, tourniquets, guichets
  V.stGate = { x: S.x - S.w / 2 - 4.5, z: S.z };
  { const gx = S.x - S.w / 2 - 3, st = new T.MeshStandardMaterial({ color: 0x2b2e34, metalness: .6, roughness: .35 }), gw = new T.MeshStandardMaterial({ color: 0xbfe3ee, transparent: true, opacity: .4, roughness: .05 });
    const bx = (w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; W.add(o); return o };
    bx(1.2, 9, 1.2, st, gx, 4.5, S.z - 9); bx(1.2, 9, 1.2, st, gx, 4.5, S.z + 9); bx(1.6, 1.4, 19.2, st, gx, 9.4, S.z);
    const sg = H.sign('ENTRÉE · PORTE A · TRIBUNES & VESTIAIRES', '#0b1c4a', '#fff', 18); sg.position.set(gx - .85, 9.4, S.z); sg.rotation.y = -Math.PI / 2; W.add(sg);
    for (let k = -3; k <= 3; k++) { bx(.5, 1.1, .3, st, gx - 1.5, .55, S.z + k * 2.2); bx(.06, .06, 1.4, gw, gx - 1.5, .95, S.z + k * 2.2 + .9) }
    bx(.3, 3.2, 17, gw, gx + .4, 1.6, S.z) }
  // centre d'entraînement + city + five, au sud du stade
  { const x = S.x - 40, z = S.z + S.d / 2 + 60;
    const grass = new T.Mesh(new T.PlaneGeometry(220, 90).rotateX(-Math.PI / 2), mat(0x3d8a3d, 1)); grass.position.set(S.x, .03, z); W.add(grass);
    const b = new T.Mesh(new T.BoxGeometry(30, 7, 12), mat(0xe9edf2, .6)); b.position.set(x, 3.5, z - 30); b.castShadow = true; W.add(b); V.solids.push({ x0: x - 15, x1: x + 15, z0: z - 36, z1: z - 24 });
    const s = H.sign('CENTRE D\'ENTRAÎNEMENT', '#24314f', '#7dffb1', 16); s.position.set(x, 6.4, z - 23.9); W.add(s);
    V.spots.push({ x, z: z - 18, r: 7, kind: 'train', name: 'Centre d\'entraînement' });
    const court = new T.Mesh(new T.PlaneGeometry(30, 18).rotateX(-Math.PI / 2), mat(0x1f4fae, .8)); court.position.set(S.x + 50, .06, z); W.add(court);
    const cs = H.sign('CITY STADE', '#ff6a1a', '#fff', 8); cs.position.set(S.x + 50, 3.4, z - 9.2); W.add(cs);
    V.spots.push({ x: S.x + 50, z: z - 13, r: 5, kind: 'match', fmt: 'city', name: 'City stade' });
    const five = new T.Mesh(new T.PlaneGeometry(40, 25).rotateX(-Math.PI / 2), mat(0x2f9a3f, 1)); five.position.set(S.x + 100, .06, z); W.add(five);
    const fs = H.sign('FIVE ALONEK27', '#0b1c4a', '#ffd34d', 10); fs.position.set(S.x + 100, 3.4, z - 12.7); W.add(fs);
    V.spots.push({ x: S.x + 100, z: z - 16, r: 5, kind: 'match', fmt: '5', name: 'Five Alonek27' });
    // concession au nord du stade
    // concession : vrai showroom vitré, voitures exposées sur podiums, parvis avec voitures et drapeaux
    const cz = S.z - S.d / 2 - 50, stl = new T.MeshStandardMaterial({ color: 0x2b2e34, metalness: .7, roughness: .3 }), whi = new T.MeshStandardMaterial({ color: 0xf2f2f0, roughness: .25, metalness: .05 }), glz = new T.MeshStandardMaterial({ color: 0xbfe3ee, transparent: true, opacity: .32, roughness: .02, metalness: .3 });
    const bx = (w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; W.add(o); return o };
    bx(36, .2, 18, whi, S.x, .1, cz - 9); bx(36, .5, 18, stl, S.x, 7.25, cz - 9); bx(36, 7, .3, whi, S.x, 3.5, cz - 18);
    for (const sx of [-1, 1]) bx(.3, 7, 18, whi, S.x + sx * 18, 3.5, cz - 9);
    const fr = new T.Mesh(new T.PlaneGeometry(35.4, 6.8), glz); fr.position.set(S.x, 3.5, cz + .02); W.add(fr); for (let k = -18; k <= 18; k += 4) bx(.14, 7, .14, stl, S.x + k, 3.5, cz + .05);
    const ks = H.sign('CONCESSION PRESTIGE AUTO', '#111', '#ffffff', 22); ks.position.set(S.x, 8.4, cz + .1); W.add(ks);
    const ks2 = H.sign('MERCEDES · BMW · PORSCHE · FERRARI · LAMBORGHINI', '#1b1d22', '#ffc83d', 22); ks2.position.set(S.x, 6.2, cz + .12); ks2.scale.set(1, .6, 1); W.add(ks2);
    if (H.model) [['voiture_sport', -12], ['voiture_lambo', -4], ['voiture_gclass', 4], ['voiture_911', 12]].forEach(([m, dx], i) => { const pod = new T.Mesh(new T.CylinderGeometry(3, 3, .25, 32), stl); pod.position.set(S.x + dx, .32, cz - 8); W.add(pod); try { H.model(m, S.x + dx, cz - 8, i * .8 + .4, 1, W) } catch (e) {} });
    if (H.model) [['voiture_suv', -14], ['voiture_berline', -7], ['voiture_break', 7], ['voiture_citadine', 14]].forEach(([m, dx]) => { try { H.model(m, S.x + dx, cz + 6, Math.PI / 2, 1, W) } catch (e) {} });
    for (const dx of [-17, -11, 11, 17]) { bx(.1, 7, .1, stl, S.x + dx, 3.5, cz + 12); const fl = new T.Mesh(new T.PlaneGeometry(1.2, 2.4), new T.MeshStandardMaterial({ color: dx < 0 ? 0xd7263d : 0x1f4f9c, side: T.DoubleSide })); fl.position.set(S.x + dx + .62, 5.6, cz + 12); W.add(fl) }
    V.solids.push({ x0: S.x - 18.2, x1: S.x + 18.2, z0: cz - 18.2, z1: cz + .2 });
    V.spots.push({ x: S.x, z: cz + 6, r: 6, kind: 'cars', name: 'Concession auto' });
    road(S.x - S.w / 2 - 10, cz + 10, S.x + 30, cz + 10, 10);
  }
  // monuments posés à leur vraie place (Notre-Dame de la Garde sur sa colline…)
  for (const E of C.extras || []) { const [ex, ez] = R.P(E.at[0], E.at[1]);
    load(E.glb).then(gl => { gl.scene.userData.monument = E.name; gl.scene.position.set(ex, 0, ez); if (E.rot) gl.scene.rotation.y = E.rot; gl.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const m = o.material; if (m && E.double) m.side = T.DoubleSide; if (m && m.map && m.transparent) { m.alphaTest = .3; m.transparent = false; m.side = T.DoubleSide; m.depthWrite = true; m.map.generateMipmaps = false; m.map.minFilter = T.LinearFilter; m.map.needsUpdate = true } } }); W.add(gl.scene) }).catch(e => console.warn(E.name, e));
    if (E.solidR) V.solids.push({ x0: ex - E.solidR * .8, x1: ex + E.solidR * .8, z0: ez - E.solidR * .8, z1: ez + E.solidR * .8 });
    for (const [dx, dz, w] of E.solids || []) V.solids.push({ x0: ex + dx - w / 2, x1: ex + dx + w / 2, z0: ez + dz - w / 2, z1: ez + dz + w / 2 }) }
  // aéroport
  H.model('aeroport', A.x, A.z, Math.PI / 2, 1, W); H.model('piste', A.x - 120, A.z, Math.PI / 2, 1, W);
  V.solids.push({ x0: A.x - 15, x1: A.x + 15, z0: A.z - 46, z1: A.z + 46 });
  H.model('avion_ligne', A.x - 45, A.z - 30, Math.PI, 1, W); H.model('avion_ligne', A.x - 45, A.z + 25, Math.PI, 1, W);
  V.jet = { x: A.x - 70, z: A.z + 60 }; V.jetObj = H.model('jet_prive', V.jet.x, V.jet.z, Math.PI / 2, 1, W);
  const as = H.sign('✈ AÉROPORT ' + H.cityOf().n.toUpperCase(), '#0b4a7a', '#fff', 22); as.position.set(A.x + 24.5, 17, A.z); as.rotation.y = Math.PI / 2; W.add(as);
  V.spots.push({ x: A.x + 30, z: A.z, r: 8, kind: 'travel', mode: 'avion', name: 'Aéroport' });
  V.spots.push({ x: V.jet.x + 8, z: V.jet.z, r: 7, kind: 'pilot', name: 'Ton jet privé' });
  // les lieux du jeu posés sur les vraies rues
  const NAMES = { boulangerie: ['PAUL', '#1c1a17', '#f3e3c3'], fastfood: ['McDONALD\'S', '#c4161c', '#ffd21f'], pizzeria: ['DOMINO\'S PIZZA', '#0a5aa6', '#fff'], supermarche: ['CARREFOUR CITY', '#0f4c9c', '#fff'],
    apple: ['APPLE STORE', '#f5f5f7', '#111'], maillots: ['INTERSPORT', '#0b2a6e', '#ffffff'], chaussures: ['FOOT LOCKER', '#111', '#ffffff'], immo: ['AGENCE IMMO', '#1d8a52', '#fff'], luxe: ['LOUIS VUITTON', '#3b2a1a', '#e9dccb'], armurerie: ['ARMURERIE · STAND DE TIR', '#2b2f24', '#e8d9a8'] };
  // le mur de l'immeuble le plus proche, exactement (point sur la façade + vers la rue + le long du mur)
  const snapWall = (x, z, max = 16) => { let best = null, bd = max * max; for (let cx = Math.floor((x - max) / CELL); cx <= Math.floor((x + max) / CELL); cx++) for (let cz = Math.floor((z - max) / CELL); cz <= Math.floor((z + max) / CELL); cz++) for (const Q of R.grid.get(cx + ',' + cz) || []) { if (Q.water || Q.fill) continue; const n = Q.pts.length;
      for (let i = 0; i < n - 1; i++) { const [ax, az] = Q.pts[i], [bx, bz] = Q.pts[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz; if (L2 < 4) continue; const t = Math.max(.15, Math.min(.85, ((x - ax) * dx + (z - az) * dz) / L2)), qx = ax + dx * t, qz = az + dz * t, d = (qx - x) ** 2 + (qz - z) ** 2; if (d < bd) { const L = Math.sqrt(L2); let nx = dz / L, nz = -dx / L; if (inside(Q.pts, qx + nx * .5, qz + nz * .5)) { nx = -nx; nz = -nz } if (inBuilding(R, qx + nx * 1.5, qz + nz * 1.5)) continue; bd = d; best = { x: qx, z: qz, nx, nz, ux: dx / L, uz: dz / L, len: L } } } } return best };
  const doorMat = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#4a2f1d'; q.fillRect(0, 0, 128, 256); for (let i = 0; i < 40; i++) { q.strokeStyle = `rgba(0,0,0,${Math.random() * .15})`; q.beginPath(); const x = Math.random() * 128; q.moveTo(x, 0); q.lineTo(x, 256); q.stroke() } q.strokeStyle = 'rgba(0,0,0,.45)'; q.lineWidth = 4; q.strokeRect(14, 16, 100, 100); q.strokeRect(14, 134, 100, 106); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.MeshStandardMaterial({ map: t, roughness: .55 }) })();
  const stoneM = new T.MeshStandardMaterial({ color: 0xd8ccb6, roughness: .85 }), brassM = new T.MeshStandardMaterial({ color: 0xc9a54a, metalness: .9, roughness: .25 });
  const realDoor = (wq, glass) => { const g = new T.Group(); g.position.set(wq.x + wq.nx * .04, 0, wq.z + wq.nz * .04); g.rotation.y = Math.atan2(wq.nx, wq.nz); W.add(g);   // encadrement + battants + poignées + marche, collés au mur
    const bx = (w2, h2, d2, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w2, h2, d2), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o };
    bx(.28, 3.1, .22, stoneM, -1.06, 1.55, .08); bx(.28, 3.1, .22, stoneM, 1.06, 1.55, .08); bx(2.4, .32, .26, stoneM, 0, 3.0, .09); bx(2.6, .14, .7, stoneM, 0, .07, .35);
    if (glass) { bx(1.84, 2.7, .04, new T.MeshStandardMaterial({ color: 0xbfe3ee, transparent: true, opacity: .45, roughness: .03, metalness: .3, emissive: 0x3a3426 }), 0, 1.4, .06); bx(.06, 2.7, .08, brassM, 0, 1.4, .08) }
    else { bx(.9, 2.7, .07, doorMat, -.46, 1.4, .06); bx(.9, 2.7, .07, doorMat, .46, 1.4, .06) } bx(.05, .32, .06, brassM, -.1, 1.15, .13); bx(.05, .32, .06, brassM, .1, 1.15, .13); return g };
  const front = (p, txt, bg, fg, w = 9, glass) => { // enseigne + vraie porte collée sur la façade réelle
    const wq = snapWall(p.x, p.z) || { x: p.x + Math.sin(p.face) * 2, z: p.z + Math.cos(p.face) * 2, nx: -Math.sin(p.face), nz: -Math.cos(p.face), ux: Math.cos(p.face), uz: -Math.sin(p.face) };
    if (txt) { const s = H.sign(txt, bg, fg, w); s.position.set(wq.x + wq.nx * .08, 4.6, wq.z + wq.nz * .08); s.rotation.y = Math.atan2(wq.nx, wq.nz) + Math.PI; W.add(s) }
    realDoor(wq, glass); p.door = { x: wq.x, z: wq.z, nx: wq.nx, nz: wq.nz }; p.x = wq.x + wq.nx * 2.2; p.z = wq.z + wq.nz * 2.2; p.face = Math.atan2(-wq.nx, -wq.nz); p.wq = wq;
  };
  const pol = C.spots.find(q => q[0] === 'police'), SPL = pol && pol[1][0] !== '@' ? C.spots.concat([['armurerie', pol[1], pol[2] > .5 ? pol[2] - .3 : pol[2] + .3, -(pol[3] || 1)]]) : C.spots;
  for (const [kind, where, f, side] of SPL) {
    let p = null;
    if (where[0] === '@') { const L = C.landmarks[where.slice(1)]; if (L) p = landmarkPoint(R, L[0], L[1], f || 0) }
    else p = streetPoint(R, where, f, side);
    if (!p) { console.warn('lieu introuvable', kind, where); continue }
    const fx = Math.sin(p.face), fz = Math.cos(p.face);
    if (kind === 'police') { front(p, '🚓 POLICE NATIONALE · COMMISSARIAT', '#1a3ca8', '#fff', 14); V.spots.push({ door: p.door, x: p.x, z: p.z, r: 6, kind: 'police', name: 'Commissariat de police' }); continue }
    if (kind === 'gare') { front(p, C.gareName || '🚆 GARE', '#7a1b1b', '#fff', 14); V.spots.push({ door: p.door, x: p.x, z: p.z, r: 7, kind: 'travel', mode: 'train', name: 'Gare' }); continue }
    if (kind.startsWith('h_')) {
      const Hs = H.HOUSES.find(h => 'h_' + h.id === kind); if (!Hs) continue;
      front(p, '', '#00000000', '#000', .01);
      { const wq = p.wq, shut = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const q = c.getContext('2d'); q.fillStyle = '#7d8086'; q.fillRect(0, 0, 64, 128); for (let y = 0; y < 128; y += 6) { q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, y, 64, 2) } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t })();
        const off = Math.min(3.4, (wq.len || 8) * .3), gx = wq.x + wq.ux * off, gz = wq.z + wq.uz * off, gd = new T.Mesh(new T.PlaneGeometry(2.8, 2.5), new T.MeshStandardMaterial({ map: shut, roughness: .6, metalness: .4 })); gd.position.set(gx + wq.nx * .03, 1.25, gz + wq.nz * .03); gd.rotation.y = Math.atan2(wq.nx, wq.nz); W.add(gd);
        const lin = new T.Mesh(new T.BoxGeometry(3.1, .22, .2), stoneM); lin.position.set(gx + wq.nx * .08, 2.6, gz + wq.nz * .08); lin.rotation.y = gd.rotation.y; W.add(lin);
        V.garageAt = V.garageAt || {}; V.garageAt[kind.slice(2)] = { x: gx + wq.nx * 2, z: gz + wq.nz * 2 } }
      const tag = H.label(Hs.n, '#ffd34d'); tag.position.set(p.x + fx * 2, 6, p.z + fz * 2); tag.scale.set(6, 1.5, 1); tag.visible = false; W.add(tag); Hs.tag = tag;
      V.spots.push({ door: p.door, x: p.x, z: p.z, r: 4, kind: 'house', house: Hs.id, name: Hs.n, door: p.door });
      V.homes[Hs.id] = [p.x + p.door.nx * 1.5, p.z + p.door.nz * 1.5];   // on apparaît sur le trottoir devant chez soi
      continue;
    }
    const L = NAMES[kind]; if (!L) continue;
    front(p, L[0], L[1], L[2]);
    if (['boulangerie', 'fastfood', 'pizzeria', 'supermarche'].includes(kind)) V.spots.push({ door: p.door, x: p.x, z: p.z, r: 5, kind: 'food', food: kind, name: L[0] });
    else V.spots.push({ door: p.door, x: p.x, z: p.z, r: 4.5, kind: 'shop', shop: kind, name: L[0] });
  }
  // quartier pavillonnaire à la sortie de la ville (route de l'aéroport) : ta MAISON et ta VILLA sont de vraies maisons avec jardin
  { const A = C.airport, x0 = C.ground[0] - 40, z0 = A.z, roofC = { marseille: 0xb5553a, madrid: 0xb5553a, lyon: 0xa4553c, londres: 0x4a4f57, paris: 0x4c5560 }[R.id] || 0x9a4d38;
    const mat = (c, r = .85) => new T.MeshStandardMaterial({ color: c, roughness: r }), wallM = mat(0xf1ece2), roofM = mat(roofC, .7), winM = new T.MeshStandardMaterial({ color: 0x9fc4d8, roughness: .1, metalness: .3, emissive: 0x1a2a38 }), lawn = mat(0x5f9a45, 1), hedge = mat(0x3f7a33), wood = mat(0x6b4a30, .6), drive = mat(0x9a958d), dark = mat(0x2b2d31, .6);
    const add = (geo, m, x, y, z, ry) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); if (ry) o.rotation.y = ry; o.castShadow = o.receiveShadow = true; W.add(o); return o };
    const box = (w, h, d, m, x, y, z) => add(new T.BoxGeometry(w, h, d), m, x, y, z);
    const lots = []; for (let k = 0; k < 6; k++) for (const sd of [-1, 1]) lots.push({ x: x0 - 20 - k * 38, z: z0 + sd * 30, sd });
    // textures dessinées (crépi, tuiles, volets à lames, porte de garage sectionnelle, bardage bois)
    const ctex = (w, h, f, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t };
    const noise = (q, w, h, n, a) => { for (let i = 0; i < n; i++) { q.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; q.fillRect(Math.random() * w, Math.random() * h, 2, 2) } };
    const crepi = c => ctex(256, 256, (q, w, h) => { q.fillStyle = c; q.fillRect(0, 0, w, h); noise(q, w, h, 5000, .07) }, 3, 2);
    const tuiles = c => ctex(256, 256, (q, w, h) => { q.fillStyle = c; q.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) { for (let k = 0; k < 9; k++) { const x = k * 32 - (r % 2) * 16, y = r * 32; const g = q.createLinearGradient(x, 0, x + 32, 0); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); q.fillStyle = g; q.fillRect(x, y, 32, 32) } q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(0, r * 32 + 28, w, 4) } noise(q, w, h, 1500, .1) }, 4, 3);
    const lames = c => ctex(64, 128, (q, w, h) => { q.fillStyle = c; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 6; y < h; y += 10) q.fillRect(4, y, w - 8, 3); q.strokeStyle = 'rgba(0,0,0,.4)'; q.lineWidth = 4; q.strokeRect(2, 2, w - 4, h - 4) });
    const sectional = ctex(256, 192, (q, w, h) => { q.fillStyle = '#e9e7e2'; q.fillRect(0, 0, w, h); for (let k = 1; k < 5; k++) { q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, k * h / 5 - 2, w, 3); q.fillStyle = 'rgba(255,255,255,.6)'; q.fillRect(0, k * h / 5 + 1, w, 2) } for (let k = 0; k < 4; k++) for (let r = 0; r < 5; r++) { q.strokeStyle = 'rgba(0,0,0,.1)'; q.strokeRect(10 + k * 61, 6 + r * h / 5, 54, h / 5 - 12) } });
    const portebois = ctex(128, 256, (q, w, h) => { q.fillStyle = '#5a3a24'; q.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { q.strokeStyle = `rgba(0,0,0,${Math.random() * .15})`; q.beginPath(); q.moveTo(Math.random() * w, 0); q.lineTo(Math.random() * w, h); q.stroke() } q.strokeStyle = 'rgba(0,0,0,.45)'; q.lineWidth = 5; q.strokeRect(16, 20, 96, 90); q.strokeRect(16, 130, 96, 100); q.fillStyle = '#c9a54a'; q.beginPath(); q.arc(104, 128, 6, 0, 7); q.fill() });
    const bardage = ctex(256, 256, (q, w, h) => { for (let k = 0; k < 16; k++) { q.fillStyle = ['#8a5d3b', '#946645', '#7d5536', '#9b6c48'][k % 4]; q.fillRect(k * 16, 0, 16, h); q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(k * 16, 0, 2, h) } noise(q, w, h, 2000, .08) }, 2, 1);
    const PAL = [[0xf3e9d6, 0x2f5d3a, 0xa4553c], [0xe7d6b8, 0x3a5f8a, 0x9a4d38], [0xf1f0ec, 0x7b8590, 0x4c5560], [0xead2b4, 0x6b4a30, 0xb5553a], [0xdfe3e0, 0x1f3f5f, 0x5a5f66], [0xf0dcc4, 0x8f2f2f, 0xa4553c]];
    // fusion des pièces par matière : une maison = une dizaine d'appels de dessin au lieu de 150
    const bins = new Map(), M4 = new T.Matrix4(), Q4 = new T.Quaternion(), E4 = new T.Euler(), S4 = new T.Vector3(1, 1, 1), P4 = new T.Vector3();
    const put = (geo, m, x, y, z, ry = 0) => { E4.set(0, ry, 0); Q4.setFromEuler(E4); P4.set(x, y, z); M4.compose(P4, Q4, S4); const g = (geo.index ? geo.toNonIndexed() : geo).applyMatrix4(M4); (bins.get(m) || bins.set(m, []).get(m)).push(g) };
    const flush = () => { for (const [m, L] of bins) { let n = 0; for (const g of L) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0; for (const g of L) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count }
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('uv', new T.BufferAttribute(uv, 2)); G.computeBoundingSphere(); const me = new T.Mesh(G, m); me.castShadow = me.receiveShadow = true; W.add(me) } bins.clear() };
    // boîte dont les UV sont en mètres (la texture garde la même taille partout)
    const mbox = (w, h, d, m, x, y, z, ry = 0, sc = 3) => { const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, nm = g.attributes.normal; for (let i = 0; i < uv.count; i++) { const ax = Math.abs(nm.getX(i)), ay = Math.abs(nm.getY(i)); const U = ax > .5 ? d : w, Vv = ay > .5 ? d : h; uv.setXY(i, uv.getX(i) * U / sc, uv.getY(i) * Vv / sc) } put(g, m, x, y, z, ry) };
    const pbox = (w, h, d, m, x, y, z, ry = 0) => put(new T.BoxGeometry(w, h, d), m, x, y, z, ry);
    // toit à deux pans avec débord (faîtage le long de x) + pignons maçonnés
    const gable = (w, d, h, ov, roofM, wallM, x, y, z, ry = 0) => { const hw = w / 2 + ov, hd = d / 2 + ov, hh = h * (hd / (d / 2));
      const mk = (pts, uvs) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals(); return g };
      const L = Math.hypot(hd, hh) / 3, U = hw * 2 / 3;
      for (const sd of [-1, 1]) { const p = [-hw, h - hh, sd * hd, hw, h - hh, sd * hd, hw, h, 0, -hw, h - hh, sd * hd, hw, h, 0, -hw, h, 0]; if (sd < 0) { for (let i = 0; i < p.length; i += 9) { for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t } } }
        const u = sd > 0 ? [0, 0, U, 0, U, L, 0, 0, U, L, 0, L] : [0, 0, U, L, U, 0, 0, 0, 0, L, U, L]; const g = mk(p, u); put(g, roofM, x, y, z, ry); put(mk(p.map((v, i) => i % 3 === 1 ? v - .16 : v), u), roofM, x, y, z, ry) }
      for (const ex of [-1, 1]) { const X = ex * w / 2, p = ex > 0 ? [X, 0, -d / 2, X, 0, d / 2, X, h, 0] : [X, 0, d / 2, X, 0, -d / 2, X, h, 0]; put(mk(p, [0, 0, d / 3, 0, d / 6, h / 3]), wallM, x, y, z, ry) } };
    const mats = {}; const MT = (k, o) => mats[k] || (mats[k] = new T.MeshStandardMaterial(o));
    const glass = MT('gl', { color: 0x7fa6bd, roughness: .06, metalness: .5, emissive: 0x0d1822, envMapIntensity: 1.2 }), white = MT('wh', { color: 0xf7f7f4, roughness: .5 }), stone = MT('st', { map: ctex(256, 128, (q, w, h) => { q.fillStyle = '#b9ad9a'; q.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { q.fillStyle = `hsl(35,${12 + Math.random() * 10}%,${55 + Math.random() * 14}%)`; q.fillRect(k * 44 - (r % 2) * 22 + 2, r * 32 + 2, 40, 28) } noise(q, w, h, 1500, .1) }, 2, 1), roughness: .9 });
    const alu = MT('alu', { color: 0x3a3d42, roughness: .4, metalness: .6 }), steelR = MT('gt', { color: 0x6d7177, roughness: .5, metalness: .7 }), slab = MT('sl', { color: 0xcfc8bc, roughness: .9 }), gravel = MT('gv', { color: 0xa9a396, roughness: 1 }), leaf = MT('lf', { color: 0x3f7a33, roughness: .9 }), bark = MT('bk', { color: 0x5b4330, roughness: .9 }), lampM = MT('lp', { color: 0xfff1c8, emissive: 0xffd98a, emissiveIntensity: .8 });
    const fen = (cx, y, cz, ry, w, h, shut) => { const ox = Math.cos(ry), oz = -Math.sin(ry), nx = Math.sin(ry), nz = Math.cos(ry), at = (a, n) => [cx + ox * a + nx * n, cz + oz * a + nz * n];
      let q = at(0, .02); pbox(w - .1, h - .1, .04, glass, q[0], y, q[1], ry); q = at(0, .06);
      pbox(w, .09, .1, white, q[0], y + h / 2, q[1], ry); pbox(w, .09, .1, white, q[0], y - h / 2, q[1], ry); pbox(.09, h, .1, white, ...[at(-w / 2, .06)[0], y, at(-w / 2, .06)[1]], ry); pbox(.09, h, .1, white, at(w / 2, .06)[0], y, at(w / 2, .06)[1], ry); pbox(.06, h, .08, white, q[0], y, q[1], ry);
      q = at(0, .14); pbox(w + .3, .07, .26, stone, q[0], y - h / 2 - .06, q[1], ry);
      if (shut) for (const sx of [-1, 1]) { q = at(sx * (w / 2 + w / 4 + .06), .08); pbox(w / 2, h + .05, .05, shut, q[0], y, q[1], ry) } };
    const tree = (x, z, s = 1) => { pbox(.35 * s, 3.2 * s, .35 * s, bark, x, 1.6 * s, z); for (const [a, b, c, r] of [[0, 4.2, 0, 1.9], [.9, 3.7, .4, 1.3], [-.8, 3.8, -.5, 1.4], [.2, 5.1, -.2, 1.3]]) put(new T.IcosahedronGeometry(r * s, 1), leaf, x + a * s, b * s, z + c * s) };
    const bush = (x, z, r = .7) => { const g = new T.IcosahedronGeometry(r, 1); g.scale(1, .75, 1); put(g, leaf, x, r * .6, z) };
    const house = (L, kind) => { const { x, z, sd } = L, fz = -sd, ry = sd > 0 ? Math.PI : 0, i = L.i || 0, pal = PAL[i % PAL.length];   // la façade regarde la route
      const wallM = MT('w' + i % 6, { map: crepi('#' + pal[0].toString(16).padStart(6, '0')), roughness: .95, side: T.DoubleSide }), shutM = MT('s' + i % 6, { map: lames('#' + pal[1].toString(16).padStart(6, '0')), roughness: .7 }), roofM = MT('r' + (i % 6), { map: tuiles('#' + pal[2].toString(16).padStart(6, '0')), roughness: .8, side: T.DoubleSide });
      const lawn = MT('lawn', { color: 0x5f9a45, roughness: 1 }), hedge = MT('hd', { color: 0x3a6f2f, roughness: 1 }), drive = MT('dr', { color: 0x9a958d, roughness: .95 });
      const fr = (a, n) => [x + a, z + fz * n]; // a : le long de la façade, n : vers la route
      pbox(34, .04, 40, lawn, x, .02, z + sd * 4); { const q = fr(8, 10); pbox(4.6, .05, 12, drive, q[0], .035, q[1]) }
      for (const dx of [-17, 17]) pbox(.6, 1.4, 40, hedge, x + dx, .7, z + sd * 4); pbox(34, 1.4, .6, hedge, x, .7, z + sd * 24);
      // muret + portillon côté rue, boîte aux lettres
      for (const [a0, a1] of [[-17, 1], [3, 5.5], [10.5, 17]]) { const q = fr((a0 + a1) / 2, 15.8); mbox(a1 - a0, .8, .3, wallM, q[0], .4, q[1]); pbox(a1 - a0 + .1, .08, .4, stone, q[0], .84, q[1]) }
      for (const a of [1, 3]) { const q = fr(a, 15.8); pbox(.4, 1.3, .4, stone, q[0], .65, q[1]) } { const q = fr(2, 15.8); pbox(1.6, .9, .05, steelR, q[0], .6, q[1]) }
      { const q = fr(-.2, 16.1); pbox(.4, .35, .3, MT('bal', { color: 0x2b4a7a, roughness: .5 }), q[0], 1.05, q[1]) }
      for (let k = 0; k < 6; k++) { const q = fr(2 + (k % 2) * .25 - .1, 15 - k * 1.8); pbox(.8, .05, .7, slab, q[0], .04, q[1]) }
      if (kind === 'villa') { // villa contemporaine : volumes blancs, bardage bois, baies alu, terrasse vitrée, piscine, pergola
        const blanc = MT('vb', { map: crepi('#f4f3ef'), roughness: .8 }), bois = MT('vw', { map: bardage, roughness: .7 });
        mbox(16, 3.6, 10, blanc, x - 2, 1.8, z); mbox(9, 3.4, 8, bois, x + .5, 5.3, z + sd * 1); mbox(4, 3.4, 8, blanc, x - 5.5, 5.3, z + sd * 1);
        pbox(16.6, .3, 10.6, alu, x - 2, 3.75, z); pbox(13.6, .25, 8.6, alu, x - 1.5, 7.1, z + sd * 1);
        for (const k of [-5, 0, 5]) { const q = fr(-2 + k, 5.03); pbox(4.6, 2.8, .06, glass, q[0], 1.6, q[1], ry); pbox(.12, 3, .14, alu, q[0] - 2.35, 1.6, q[1]) } { const q = fr(1, 3.03 + 1 * sd * fz); pbox(8, 2.4, .06, glass, x + .5, 5.2, z + sd * 1 + fz * 4.03, ry) }
        { const q = fr(-2, 5.4); pbox(15.8, 1, .04, MT('gr', { color: 0xbfe3ee, transparent: true, opacity: .35, roughness: .05 }), q[0], 4.4, q[1], ry) }
        const pool = new T.Mesh(new T.PlaneGeometry(9, 4.5).rotateX(-Math.PI / 2), MT('pool', { color: 0x29a7dc, roughness: .05, metalness: .2, emissive: 0x0a3a55, emissiveIntensity: .4 })); pool.position.set(x - 3, .1, z + sd * 10.5); W.add(pool);
        pbox(10.4, .12, 6, slab, x - 3, .03, z + sd * 10.5); pbox(10.6, .2, .4, stone, x - 3, .14, z + sd * 13.4); for (const k of [-1, 1]) { pbox(1.8, .3, .7, white, x + 4 + k * 1.2, .25, z + sd * 9) }
        for (const k of [-1, 1]) for (const j of [-1, 1]) pbox(.15, 2.8, .15, alu, x - 3 + k * 3, 1.4, z + sd * (16 + j * 1.6)); for (let k = -3; k <= 3; k++) pbox(.12, .12, 3.4, alu, x - 3 + k, 2.85, z + sd * 16);
        tree(x + 10, z + sd * 14, .9); tree(x - 13, z + sd * 18, 1.1); for (let k = 0; k < 5; k++) bush(x - 9 + k * 2.2, z + fz * 6, .55);
        mbox(5, 3, 6, blanc, x + 8.5, 1.5, z); { const q = fr(8.5, 3.03); pbox(4.2, 2.5, .08, MT('gd', { map: sectional, roughness: .6, color: 0x55585d }), q[0], 1.25, q[1], ry) } pbox(5.4, .25, 6.4, alu, x + 8.5, 3.1, z);
        { const q = fr(-2, 5.2); pbox(.2, .2, .2, lampM, q[0] + 2.6, 2.6, q[1]) } }
      else { // maison : 2 niveaux, soubassement pierre, toit tuiles à 2 pans, cheminée, fenêtres à cadres + volets, marquise, garage accolé
        const xc = x - 1; mbox(11, 5.8, 8, wallM, xc, 2.9, z); mbox(11.1, .55, 8.1, stone, xc, .27, z); pbox(11.2, .14, 8.2, white, xc, 5.86, z);
        gable(11, 8, 3, .55, roofM, wallM, xc, 5.8, z); mbox(.9, 2.2, .9, wallM, xc - 3.2, 8.2, z + sd * 1.4); pbox(1.1, .15, 1.1, stone, xc - 3.2, 9.35, z + sd * 1.4);
        for (const n of [-1, 1]) { const q = [xc, z + n * 4.6]; pbox(12.2, .14, .14, MT('gtt', { color: 0x8d8f91, metalness: .6, roughness: .4 }), q[0], 5.72, q[1]) }
        const f = (a, y, w = 1.2, h = 1.4) => { const q = fr(a - 1, 4); fen(q[0], y, q[1], ry, w, h, shutM) }, b = (a, y) => { const q = [xc + a, z - fz * 4]; fen(q[0], y, q[1], ry + Math.PI, 1.2, 1.3, shutM) };
        f(-3.5, 1.65); f(-.5, 1.65); f(-3.5, 4.35); f(-.5, 4.35); f(2.8, 4.35); b(-3, 1.65); b(1, 1.65); b(-3, 4.35); b(1, 4.35);
        { const q = fr(2.8 - 1, 4.03); pbox(1.1, 2.15, .08, MT('pb', { map: portebois, roughness: .6 }), q[0], 1.62, q[1], ry); const q2 = fr(1.8, 4.6); pbox(1.6, .12, 1.2, stone, q2[0], .5, q2[1]); const q3 = fr(1.8, 4.75); pbox(2.2, .1, 1.4, alu, q3[0], 2.95, q3[1]); pbox(1.9, .22, 1.9, stone, x + 1.8, .11, z + fz * 5); pbox(.22, .22, .22, lampM, x + 1.8 + 1, 2.4, z + fz * 4.12) }
        for (let k = 0; k < 4; k++) bush(xc - 4.5 + k * 1.6, z + fz * 5, .6);
        mbox(4.2, 3, 6.4, wallM, x + 8, 1.5, z); mbox(4.3, .5, 6.5, stone, x + 8, .25, z); { const q = fr(8, 3.23); pbox(3.4, 2.4, .08, MT('gd', { map: sectional, roughness: .6, color: 0xf4f4f0 }), q[0], 1.2, q[1], ry) } gable(6.4, 4.2, 1.2, .3, roofM, wallM, x + 8, 3, z, Math.PI / 2);
        tree(x - 11, z + sd * 15, 1); tree(x + 12, z + sd * 18, .85); pbox(.6, .8, .6, MT('pot', { color: 0x9a5a3a }), x + .6, .4, z + fz * 5.1) }
      flush(); L.garage = { x: x + (kind === 'villa' ? 8.5 : 8), z: z + fz * 5 };
      V.solids.push({ x0: x - 9.5, x1: x + 10.5, z0: z - 5.5, z1: z + 5.5 }); return { x: kind === 'villa' ? x - 2 : x + 1.8, z: z + fz * (kind === 'villa' ? 6.2 : 5.6) } };
    lots.forEach((L, i) => L.i = i);
    const mine = { maison: lots[2], villa: lots[5] };
    V.extraDoors = []; lots.forEach((L, i) => { const k = Object.keys(mine).find(q => mine[q] === L), kd = k === 'villa' || (!k && i % 5 === 4) ? 'villa' : 'maison'; const door = house(L, kd);
      if (!k) { if (kd === 'maison') V.extraDoors.push({ x: L.x + 1.8, z: L.z - L.sd * 4.06, nx: 0, nz: -L.sd, id: 7000 + i, sx: .56, sy: .74, reach: 2.2, house: 1 }); else V.extraDoors.push({ x: L.x - 2, z: L.z - L.sd * 5.08, nx: 0, nz: -L.sd, id: 7100 + i, sx: 1, sy: .95, reach: 1.6, house: 1 }); return } const Hs = H.HOUSES.find(h => h.id === k); if (!Hs) return;
      for (let j = V.spots.length - 1; j >= 0; j--) if (V.spots[j].kind === 'house' && V.spots[j].house === k) V.spots.splice(j, 1); if (Hs.tag) Hs.tag.visible = false;
      const tag = H.label(Hs.n, '#ffd34d'); tag.position.set(door.x, 8.5, door.z); tag.scale.set(6, 1.5, 1); tag.visible = false; W.add(tag); Hs.tag = tag;
      V.spots.push({ x: door.x, z: door.z, r: 4, kind: 'house', house: k, name: Hs.n }); V.garageAt = V.garageAt || {}; V.garageAt[k] = L.garage; V.homes[k] = [door.x, door.z + (L.sd < 0 ? 2.5 : -2.5)] });
  }
  // grandes enseignes le long d'une avenue (Champs-Élysées…) : vitrines éclairées, auvent, on entre et on achète
  // 🏨 hôtels de luxe et 🍽️ restaurants, sur les vraies rues de la ville (façade, vraie porte vitrée, enseigne)
  if (H.HOTELS) { const st = [...new Set((C.spots || []).filter(q => q[1] && q[1][0] !== '@').map(q => q[1]).concat((C.boutiques || []).map(q => q[3])))], cid = H.cityOf().id, used = [];
    const place = (i, fn) => { for (let t = 0; t < st.length * 2; t++) { const p = streetPoint(R, st[(i * 3 + 1 + t) % st.length], [.12, .88, .32, .68, .5, .2, .8][(i + t) % 7], (i + t) % 2 ? 1 : -1); if (!p || used.some(u => Math.hypot(u.x - p.x, u.z - p.z) < 16)) continue; used.push({ x: p.x, z: p.z }); fn(p); return } };
    (H.HOTELS[cid] || H.HOTELS.def).forEach((h, i) => place(i, p => { front(p, '★ ' + h[0].toUpperCase() + ' ★', h[2], h[3], 13, true); V.spots.push({ door: p.door, x: p.x, z: p.z, r: 5, kind: 'hotel', hotel: { n: h[0], st: h[1], p: h[4] }, name: h[0] }) }));
    if (H.CLUBS) place(14, p => { const n = H.CLUBS[cid] || H.CLUBS.def; front(p, '🪩 ' + n, '#14081e', '#ff9ef0', 10, true); V.spots.push({ door: p.door, x: p.x, z: p.z, r: 5, kind: 'club_nuit', club: { n }, name: n }) });
    place(15, p => { front(p, '🐶 ANIMALERIE', '#1d6b3a', '#ffffff', 10, true); V.spots.push({ door: p.door, x: p.x, z: p.z, r: 5, kind: 'animalerie', name: 'Animalerie' }) });
    (H.RESTOS[cid] || H.RESTOS.def).forEach((r, i) => place(i + 9, p => { front(p, r[0].toUpperCase(), '#2a1d12', '#e8cf8a', 10, true); V.spots.push({ door: p.door, x: p.x, z: p.z, r: 5, kind: 'resto', resto: { n: r[0] }, name: r[0] }) })) }
  for (const [name, type, bg, where, f, side] of C.boutiques || []) { const p = streetPoint(R, where, f, side); if (!p) continue; front(p, name, bg, '#ffffff', 10);
    const fx = Math.sin(p.face), fz = Math.cos(p.face); let d = 1; while (d < 14 && !inBuilding(R, p.x + fx * d, p.z + fz * d)) d += .5; const ox = Math.cos(p.face), oz = -Math.sin(p.face);
    for (const sd of [-1, 1]) { const vit = new T.Mesh(new T.PlaneGeometry(3.6, 2.6), new T.MeshStandardMaterial({ color: 0xfff3df, emissive: 0xffe6b8, emissiveIntensity: .55, roughness: .2 })); vit.position.set(p.x + fx * (d - .32) + ox * sd * 3, 1.6, p.z + fz * (d - .32) + oz * sd * 3); vit.rotation.y = p.face + Math.PI; W.add(vit) }
    const aw = new T.Mesh(new T.BoxGeometry(10, .12, 1.4), new T.MeshStandardMaterial({ color: new T.Color(bg), roughness: .6 })); aw.position.set(p.x + fx * (d - 1), 3.4, p.z + fz * (d - 1)); aw.rotation.y = p.face + Math.PI; W.add(aw);
    V.spots.push({ door: p.door, x: p.x, z: p.z, r: 4.5, kind: 'boutique', S: [name, type, bg, '#f4f1ec'], name }) }
  // lampadaires le long des vraies rues (allumés la nuit), tous les ~28 m, des deux côtés
  if (H.place) { let n = 0;
    for (const r of R.roads) { if (!r.car || r.half < 4 || n > 900) continue; let acc = 14;
      for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < .5) continue; const ux = (bx - ax) / L, uz = (bz - az) / L;
        for (; acc < L; acc += 28) { for (const sd of [1, -1]) { const off = r.half + 1.3, x = ax + ux * acc - uz * off * sd, z = az + uz * acc + ux * off * sd;
            if (!inGround(C, x, z) || inBuilding(R, x, z) || onCarRoad(R, x, z, .6)) continue; H.place('lampadaire', x, z, Math.atan2(uz * sd, -ux * sd) + Math.PI / 2, 1); n++ } }
        acc -= L } } }
  if (H.finalize) H.finalize(W);
  // vrai centre commercial de la ville (Westfield La Part-Dieu, Centre Bourse…)
  // façade vitrée d'un centre commercial : grand mur de verre éclairé, structure acier, portes coulissantes qu'on ouvre en appuyant
  const glassMall = (p, d, name, bg, H0) => { const fx = Math.sin(p.face), fz = Math.cos(p.face), ox = Math.cos(p.face), oz = -Math.sin(p.face), ry = p.face + Math.PI, cx = p.x + fx * (d - .25), cz = p.z + fz * (d - .25);
    const gl = new T.MeshStandardMaterial({ color: 0xbfe3ee, transparent: true, opacity: .5, roughness: .05, metalness: .3, emissive: 0xfff1d6, emissiveIntensity: .35 }), st = new T.MeshStandardMaterial({ color: 0x2b2e34, metalness: .7, roughness: .35 });
    const wall = new T.Mesh(new T.PlaneGeometry(30, H0), gl); wall.position.set(cx, H0 / 2, cz); wall.rotation.y = ry; W.add(wall);
    // derrière la vitre : le volume du centre, avec l'intérieur éclairé qu'on voit à travers (2 niveaux de boutiques)
    const intr = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 384; const q = c.getContext('2d'); q.fillStyle = '#f3efe6'; q.fillRect(0, 0, 1024, 384); const N = ['ZARA', 'APPLE', 'NIKE', 'SEPHORA', 'H&M', 'FNAC', 'PRIMARK', 'LEGO', 'UNIQLO', 'LACOSTE'];
      for (let l = 0; l < 2; l++) for (let k = 0; k < 5; k++) { const x = 20 + k * 200, y = 20 + l * 182; q.fillStyle = ['#111', '#c8102e', '#1b2a4a', '#0b5a33', '#333'][(k + l) % 5]; q.fillRect(x, y, 180, 34); q.fillStyle = '#fff'; q.font = '800 24px Arial'; q.textAlign = 'center'; q.fillText(N[(k + l * 5) % N.length], x + 90, y + 26); q.fillStyle = '#fff6e2'; q.fillRect(x + 8, y + 42, 164, 110); for (let i = 0; i < 6; i++) { q.fillStyle = ['#222', '#d7263d', '#1f4f9c', '#e9e1d2'][i % 4]; q.fillRect(x + 16 + i * 26, y + 70, 18, 60) } }
      q.fillStyle = 'rgba(255,240,200,.6)'; for (let k = 0; k < 9; k++) q.fillRect(40 + k * 110, 172, 50, 6); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t })();
    const back = new T.Mesh(new T.PlaneGeometry(29.5, H0 - .2), new T.MeshBasicMaterial({ map: intr })); back.position.set(cx + fx * 5, H0 / 2, cz + fz * 5); back.rotation.y = ry; W.add(back);
    const clad = new T.MeshStandardMaterial({ color: 0xeeeeea, roughness: .6 }), vol = new T.Mesh(new T.BoxGeometry(30.4, H0 + .4, 22), clad); vol.position.set(cx + fx * 16.2, (H0 + .4) / 2, cz + fz * 16.2); vol.rotation.y = ry; W.add(vol);
    for (const sd of [-1, 1]) { const side = new T.Mesh(new T.PlaneGeometry(5.2, H0), clad); side.position.set(cx + fx * 2.6 + ox * sd * 15, H0 / 2, cz + fz * 2.6 + oz * sd * 15); side.rotation.y = p.face + Math.PI / 2; side.material.side = T.DoubleSide; W.add(side) }
    const roofM = new T.Mesh(new T.BoxGeometry(30.4, .3, 5.4), clad); roofM.position.set(cx + fx * 2.6, H0 + .05, cz + fz * 2.6); roofM.rotation.y = ry; W.add(roofM);
    for (let k = -15; k <= 15; k += 3) { const m = new T.Mesh(new T.BoxGeometry(.18, H0, .18), st); m.position.set(cx + ox * k, H0 / 2, cz + oz * k); W.add(m) }
    for (const y of [3.6, 7.2, H0 - .1]) { const m = new T.Mesh(new T.BoxGeometry(30, .16, .2), st); m.position.set(cx, y, cz); m.rotation.y = ry; W.add(m) }
    const can = new T.Mesh(new T.BoxGeometry(12, .3, 4), st); can.position.set(cx + fx * -2, 4, cz + fz * -2); can.rotation.y = ry; W.add(can);
    const sg = H.sign(name, bg, '#fff', 18); sg.position.set(cx - fx * .05, H0 + 1.2, cz - fz * .05); sg.rotation.y = ry; W.add(sg);
    const dm = new T.MeshStandardMaterial({ color: 0xd8eef5, transparent: true, opacity: .45, roughness: .02, metalness: .4 }), dL = new T.Mesh(new T.BoxGeometry(1.8, 3, .06), dm), dR = dL.clone(); [dL, dR].forEach(q => { q.rotation.y = ry; W.add(q) });
    V.mallDoor = { cx: cx - fx * .3, cz: cz - fz * .3, ox, oz, fx, fz, L: dL, R: dR, o: 0, open: false };
    const place = () => { const D = V.mallDoor, k = .9 + D.o * 1.7; D.L.position.set(D.cx - D.ox * k, 1.5, D.cz - D.oz * k); D.R.position.set(D.cx + D.ox * k, 1.5, D.cz + D.oz * k) }; V.mallDoor.place = place; place() };
  if (C.mallStreet) { const p = streetPoint(R, ...C.mallStreet); if (p) { const fx = Math.sin(p.face), fz = Math.cos(p.face); let d = 1; while (d < 14 && !inBuilding(R, p.x + fx * d, p.z + fz * d)) d += .5; glassMall(p, d, C.mallName, '#111827', 11); V.mallName = C.mallName; V.spots.push({ x: p.x, z: p.z, r: 6, kind: 'mallEnter', name: C.mallName }) } }
  if (C.mall && !C.partDieu) { const L = C.landmarks[C.mall[0]]; if (L) { const p = landmarkPoint(R, L[0], L[1], -1); const fx = Math.sin(p.face), fz = Math.cos(p.face); let d = 1; while (d < 14 && !inBuilding(R, p.x + fx * d, p.z + fz * d)) d += .5; glassMall(p, d, C.mall[1], '#111111', 13); V.mallName = C.mall[1]; V.spots.push({ x: p.x, z: p.z, r: 6, kind: 'mallEnter', name: C.mall[1] }) } }
  // 🏬 WESTFIELD LA PART-DIEU : on habille le vrai contour OpenStreetMap du centre (54 000 m²) — vitrines en rez-de-chaussée,
  // panneaux béton nervurés des années 70, bandeau sombre, grandes portes vitrées, toit-terrasse avec arbres et cinéma UGC
  if (C.partDieu) { const [cx0, cz0] = R.P(C.partDieu[0], C.partDieu[1]), PQ = R.polys.find(Q => !Q.water && Q.pts.length > 30 && cx0 > Q.x0 && cx0 < Q.x1 && cz0 > Q.z0 && cz0 < Q.z1 && inside(Q.pts, cx0, cz0));
    if (PQ) { const HH = 15, pts = PQ.pts.slice(); let D = null;
      const tx = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t };
      // 4 travées de 6 m : vitrine éclairée (0–4,5 m) avec enseigne, auvent, panneaux béton nervurés, bandeau sombre en haut
      const BR = ['ZARA', 'FNAC', 'SEPHORA', 'H&M', 'NIKE', 'LACOSTE', 'PRIMARK', 'UNIQLO', 'LEGO', 'BERSHKA', 'MANGO', 'JD SPORTS', 'BOULANGER', 'KIABI', 'CELIO', 'DARTY'];
      const fac = tx(1024, 640, (q, w, h) => { const bay = w / 4, gy = h * (1 - 4.5 / HH), by = h * (1.5 / HH);
        q.fillStyle = '#c8b8a0'; q.fillRect(0, 0, w, h);
        for (let k = 0; k < 4; k++) { const x0 = k * bay, rw = (bay - 20) / 26; for (let r = 0; r < 26; r++) { const xx = x0 + 10 + r * rw; const g = q.createLinearGradient(xx, 0, xx + rw, 0); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); q.fillStyle = g; q.fillRect(xx, by, rw, gy - by - 24) }
          q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(x0, by, 6, gy - by); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(x0, by + (gy - by) / 2, bay, 4) }
        for (let i = 0; i < 5000; i++) { q.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * .08})`; q.fillRect(Math.random() * w, by + Math.random() * (gy - by), 2, 2) }
        q.fillStyle = '#2a2c30'; q.fillRect(0, 0, w, by); q.fillStyle = '#3b3e44'; q.fillRect(0, by - 8, w, 8);
        for (let k = 0; k < 4; k++) { const x0 = k * bay + 8, ww = bay - 16; q.fillStyle = '#1c1d20'; q.fillRect(x0 - 8, gy - 24, bay, 24); q.fillStyle = '#f2e7d2'; q.fillRect(x0, gy, ww, h - gy);
          const g = q.createLinearGradient(0, gy, 0, h); g.addColorStop(0, 'rgba(255,236,200,.9)'); g.addColorStop(1, 'rgba(210,190,160,.9)'); q.fillStyle = g; q.fillRect(x0 + 4, gy + 44, ww - 8, h - gy - 48);
          for (let i = 0; i < 7; i++) { q.fillStyle = ['#1b1b1b', '#c8102e', '#1f4f9c', '#e9e1d2', '#6a7a3a', '#b37a4c'][(i + k) % 6]; q.fillRect(x0 + 18 + i * (ww - 36) / 7, gy + 78, (ww - 36) / 7 - 10, 70) }
          q.fillStyle = 'rgba(255,255,255,.25)'; q.fillRect(x0 + 4, gy + 44, ww / 3, h - gy - 48); q.fillStyle = '#0f1012'; q.fillRect(x0, gy, ww, 40); q.fillStyle = '#fff'; q.font = '900 26px Arial'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(BR[(k * 5) % BR.length], x0 + ww / 2, gy + 21);
          q.fillStyle = '#2a2c30'; for (let m = 1; m < 3; m++) q.fillRect(x0 + m * ww / 3 - 3, gy + 40, 6, h - gy - 40) } });
      const facM = new T.MeshStandardMaterial({ map: fac, roughness: .85, emissiveMap: fac, emissive: 0x403020, emissiveIntensity: .35, side: T.DoubleSide });
      // contour poussé de 30 cm vers l'extérieur, découpé en morceaux de 3 m (on laisse la place de l'entrée principale vitrée)
      let sx = 0, sz = 0; for (const [x, z] of pts) { sx += x; sz += z } sx /= pts.length; sz /= pts.length;
      const pos = [], uv = [], pieces = []; let U = 0;
      for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < .3) continue; const ux = (bx - ax) / L, uz = (bz - az) / L; let nx = uz, nz = -ux; const mx = (ax + bx) / 2, mz = (az + bz) / 2; if (inside(pts, mx + nx * .8, mz + nz * .8)) { nx = -nx; nz = -nz } pieces.push({ ax, az, bx, bz, L, ux, uz, nx, nz }) }
      // entrée principale vitrée (portes coulissantes) sur la plus longue façade qui donne sur une rue, au plus près du repère
      { const street = P => { const x = (P.ax + P.bx) / 2 + P.nx * 8, z = (P.az + P.bz) / 2 + P.nz * 8; if (inBuilding(R, x, z)) return false; const q = roadNear(R, x, z, true); return q && Math.hypot(q.x - x, q.z - z) < 14 }; const ok = pieces.filter(P => P.L > 34 && street(P)).sort((a, b) => Math.hypot((a.ax + a.bx) / 2 - cx0, (a.az + a.bz) / 2 - cz0) - Math.hypot((b.ax + b.bx) / 2 - cx0, (b.az + b.bz) / 2 - cz0));
        const P = ok[0]; if (P) { const mx = (P.ax + P.bx) / 2, mz = (P.az + P.bz) / 2, pp = { x: mx + P.nx * 3, z: mz + P.nz * 3, face: Math.atan2(-P.nx, -P.nz) }; glassMall(pp, 3.1, C.mall[1], '#c8102e', 13); D = V.mallDoor; V.mallName = C.mall[1]; V.spots.push({ x: pp.x + P.nx * 1, z: pp.z + P.nz * 1, r: 6, kind: 'mallEnter', name: C.mall[1] }) } }
      for (const Pc of pieces) { const { ax, az, bx, bz, L, ux, uz, nx, nz } = Pc; const n = Math.max(1, Math.round(L / 3));
        for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, x0 = ax + (bx - ax) * t0 + nx * .3, z0 = az + (bz - az) * t0 + nz * .3, x1 = ax + (bx - ax) * t1 + nx * .3, z1 = az + (bz - az) * t1 + nz * .3, flip = (ux * nz - uz * nx) < 0, u0 = flip ? L * (1 - t0) : L * t0, u1 = flip ? L * (1 - t1) : L * t1;
          if (D && Math.hypot((x0 + x1) / 2 - D.cx, (z0 + z1) / 2 - D.cz) < 15.5) continue;
          pos.push(x0, 0, z0, x1, 0, z1, x1, HH, z1, x0, 0, z0, x1, HH, z1, x0, HH, z0); uv.push(u0 / 24, 0, u1 / 24, 0, u1 / 24, 1, u0 / 24, 0, u1 / 24, 1, u0 / 24, 1) }
        U += L }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
      const wall = new T.Mesh(g, facM); wall.receiveShadow = true; W.add(wall);
      // auvent continu au-dessus des vitrines + acrotère
      const can = new T.MeshStandardMaterial({ color: 0x24262a, roughness: .4, metalness: .5 }), par = new T.MeshStandardMaterial({ color: 0xb3a48d, roughness: .9 });
      for (const P of pieces) { if (P.L < 2) continue; const mx = (P.ax + P.bx) / 2, mz = (P.az + P.bz) / 2, ry = Math.atan2(P.ux, P.uz) + Math.PI / 2;
        const b = new T.Mesh(new T.BoxGeometry(P.L + .4, .9, .5), par); b.position.set(mx + P.nx * .3, HH + .45, mz + P.nz * .3); b.rotation.y = ry; W.add(b);
        if (D && Math.hypot(mx - D.cx, mz - D.cz) < 15.5 + P.L / 2) continue;
        const a = new T.Mesh(new T.BoxGeometry(P.L, .18, 1.6), can); a.position.set(mx + P.nx * 1.1, 4.6, mz + P.nz * 1.1); a.rotation.y = ry; W.add(a) }
      // toit
      const roofG = new T.ShapeGeometry(new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(-Math.PI / 2), roof = new T.Mesh(roofG, new T.MeshStandardMaterial({ color: 0x8f8a80, roughness: 1, side: T.DoubleSide })); roof.position.y = HH; roof.receiveShadow = true; W.add(roof);
      // grandes portes vitrées sur les plus longues façades : on entre par chacune
      const NAMES = ['PORTE BOUCHUT', 'PORTE GARIBALDI', 'PORTE VIVIER-MERLE', 'PORTE SERVIENT'], gl = new T.MeshStandardMaterial({ color: 0xbfe3ee, transparent: true, opacity: .55, roughness: .04, metalness: .3, emissive: 0xfff1d6, emissiveIntensity: .45 }), st = new T.MeshStandardMaterial({ color: 0xe9e9e6, roughness: .4, metalness: .3 });
      const cands = pieces.filter(P => P.L > 16).sort((a, b) => b.L - a.L); let np = 0; const used = [];
      for (const P of cands) { if (np >= 4) break; const mx = (P.ax + P.bx) / 2, mz = (P.az + P.bz) / 2; if (D && Math.hypot(mx - D.cx, mz - D.cz) < 40) continue; if (used.some(([a, b]) => Math.hypot(a - mx, b - mz) < 60)) continue; const ox = mx + P.nx * 6, oz = mz + P.nz * 6; if (inBuilding(R, ox, oz)) continue; { const q = roadNear(R, ox, oz, true); if (!q || Math.hypot(q.x - ox, q.z - oz) > 16) continue } used.push([mx, mz]);
        const ry = Math.atan2(P.ux, P.uz) + Math.PI / 2, G2 = new T.Group(); G2.position.set(mx + P.nx * .2, 0, mz + P.nz * .2); G2.rotation.y = ry; W.add(G2);
        // le groupe regarde vers +z local = vers la rue
        const fl = new T.Vector3(0, 0, 1).applyAxisAngle(new T.Vector3(0, 1, 0), ry); if (fl.x * P.nx + fl.z * P.nz < 0) G2.rotation.y += Math.PI;
        const bx = (w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); G2.add(o); return o };
        bx(14, 9, .1, gl, 0, 4.5, 1.2); bx(.25, 15.4, 3, st, -7, 7.7, 0); bx(.25, 15.4, 3, st, 7, 7.7, 0); bx(14.5, .4, 3.4, st, 0, 15.2, 0); bx(14.5, .3, 3.2, st, 0, 9.1, 0); for (let k = -5; k <= 5; k += 2.5) bx(.1, 9, .14, st, k, 4.5, 1.25);
        bx(13.6, 5.8, .08, gl, 0, 12.1, 1.2); bx(2.6, 3, .06, gl, -1.4, 1.5, 1.4); bx(2.6, 3, .06, gl, 1.4, 1.5, 1.4); bx(16, .35, 5, can, 0, 3.6, 2.6);
        const sg = H.sign('WESTFIELD LA PART-DIEU', '#c8102e', '#fff', 13); sg.position.set(0, 10.7, 1.4); G2.add(sg); const sg2 = H.sign(NAMES[np], '#111', '#fff', 7); sg2.position.set(0, 4.5, 2.7); G2.add(sg2);
        V.spots.push({ x: mx + P.nx * 2.6, z: mz + P.nz * 2.6, r: 3, kind: 'mallPorte', name: 'Westfield La Part-Dieu · ' + NAMES[np], porte: NAMES[np] }); np++ }
      // toit-terrasse : arbres en bacs, cinéma UGC
      const leaf = new T.MeshStandardMaterial({ color: 0x46803a, roughness: .9 }), trunk = new T.MeshStandardMaterial({ color: 0x5b4330 });
      let nt = 0; for (let k = 0; k < 500 && nt < 40; k++) { const x = PQ.x0 + Math.random() * (PQ.x1 - PQ.x0), z = PQ.z0 + Math.random() * (PQ.z1 - PQ.z0); if (!inside(pts, x, z) || Math.hypot(x - sx, z - sz) < 28) continue; let ok = true; for (const [a, b] of pts) if (Math.hypot(a - x, b - z) < 6) { ok = false; break } if (!ok) continue;
        const tb = new T.Mesh(new T.BoxGeometry(1.6, .8, 1.6), par); tb.position.set(x, HH + .4, z); W.add(tb); const t1 = new T.Mesh(new T.CylinderGeometry(.15, .2, 2.6, 6), trunk); t1.position.set(x, HH + 1.9, z); W.add(t1); const t2 = new T.Mesh(new T.IcosahedronGeometry(1.6, 1), leaf); t2.position.set(x, HH + 3.9, z); t2.scale.y = .8; W.add(t2); nt++ }
      { const ug = new T.Mesh(new T.BoxGeometry(40, 9, 26), new T.MeshStandardMaterial({ color: 0x1d1f24, roughness: .5, metalness: .3 })); ug.position.set(sx, HH + 4.5, sz); W.add(ug);
        for (const sd of [-1, 1]) for (const ax of [0, 1]) { const sgu = H.sign('UGC CINÉ CITÉ', '#e30613', '#fff', 14); if (ax) { sgu.position.set(sx + sd * 20.1, HH + 6.5, sz); sgu.rotation.y = sd * Math.PI / 2 } else { sgu.position.set(sx, HH + 6.5, sz + sd * 13.1); sgu.rotation.y = sd > 0 ? 0 : Math.PI } W.add(sgu) } } } }
  try { if (SK) remplir(R, W, T, V, SK) } catch (e) { console.warn('remplissage', e) }
  // 🌳 mobilier, arbres d'alignement et jardins (jamais sur une rue, un immeuble, l'eau ou l'entrée d'un lieu)
  try { const keep = V.spots.map(s => [s.x, s.z, (s.r || 3) + 2]); if (V.stGate) keep.push([V.stGate.x, V.stGate.z, 20]); if (V.mallDoor) keep.push([V.mallDoor.cx, V.mallDoor.cz, 18]); for (const k in V.homes) keep.push([V.homes[k][0], V.homes[k][1], 5]); for (const k in V.garageAt) { const g = V.garageAt[k]; if (g) keep.push([g.x ?? g[0], g.z ?? g[1], 7]) }
    for (const s of V.solids) if (Math.max(s.x1 - s.x0, s.z1 - s.z0) < 60) keep.push([(s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, Math.hypot(s.x1 - s.x0, s.z1 - s.z0) / 2 + 2]);
    const hh = { style: LK.st === 'paris' && R.id !== 'paris' ? 'lyon' : LK.st, keep, inB: (x, z) => inBuilding(R, x, z), wet: (x, z) => inWater(R, x, z), road: (x, z, m) => onCarRoad(R, x, z, m), ground: (x, z) => inGround(C, x, z) };
    const gd = BX.gardens(T, W, R, GR(C), hh); BX.buildGardens(T, W, gd, cellInst, LK.an); const F = BX.furniture(T, W, R, V, hh, cellInst); R.trees.push(...gd.trees.slice(0, 380), ...F.trees); V.beaute = { jardins: gd.pos.length / 9, arbres: gd.trees.length, rue: F.trees.length, n: F.n } } catch (e) { console.error('beauté', e) }
  return W;
}

// ---------------------------------------------------------------- circulation : des voitures roulent sur les vraies rues
// Elles vont de carrefour en carrefour sur le graphe des rues (voie de droite), ralentissent derrière une autre voiture
// et s'arrêtent si tu es devant elles.
// réseau « voitures » : seulement les vraies rues (pas les passages, cours, parkings privés), jamais à travers un immeuble
function carNet(R) {
  if (R.cnet) return R.cnet; const D = R.nodes.map(() => []);
  R.adj.forEach((L, u) => { for (const [v, d, car, wc, half] of L) { if (!car || (half || 0) < 4.5 || d < .5) continue; const A = R.nodes[u], B = R.nodes[v]; let bad = false; for (const f of [.25, .5, .75]) if (inBuilding(R, A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f)) { bad = true; break } if (!bad) D[u].push([v, d, half]) } });
  const pool = []; D.forEach((L, i) => { if (L.length) pool.push(i) });
  // feux tricolores aux grands carrefours (au moins 3 rues, dont une avenue)
  const lights = new Set(); D.forEach((L, i) => { if (L.length >= 3 && L.some(e => e[2] >= 5.5)) lights.add(i) });
  return R.cnet = { D, pool, lights };
}
// phase des feux (même horloge partout) : groupe A = rues plutôt est-ouest, groupe B = nord-sud
export const lightGroup = (dx, dz) => Math.abs(dx) >= Math.abs(dz) ? 0 : 1;
export function lightState(g, t) { const c = t % 26; if (g === 0) return c < 10 ? 'G' : c < 13 ? 'Y' : 'R'; return c < 13 ? 'R' : c < 23 ? 'G' : c < 26 ? 'Y' : 'R' }
export function makeTraffic(R, T, W, models, n = 22) {
  const N = carNet(R), D = N.D, pool = N.pool; if (!pool.length) return null;
  const COLS = [0xd8d8dc, 0x1c1d22, 0x8b1a1a, 0x1f4f9c, 0x6f747c, 0xeeeeee, 0x2f5d3a, 0xc4a35a];
  const cars = [], edge = (a, b) => D[a].find(e => e[0] === b);
  const pick = (a, prev) => { const L = D[a].filter(e => e[0] !== prev); const C = L.length ? L : D[a]; if (!C.length) return null;
    if (prev == null) return C[(Math.random() * C.length) | 0][0]; const P = R.nodes[prev], A = R.nodes[a], ux = A[0] - P[0], uz = A[1] - P[1], ul = Math.hypot(ux, uz) || 1;
    // on préfère continuer tout droit, parfois tourner
    const w = C.map(e => { const B = R.nodes[e[0]], vx = B[0] - A[0], vz = B[1] - A[1], vl = Math.hypot(vx, vz) || 1, cos = (ux * vx + uz * vz) / ul / vl; return Math.max(.08, cos > .7 ? 3 : cos > -.3 ? 1 : .15) }), tot = w.reduce((x, y) => x + y, 0); let r = Math.random() * tot; for (let i = 0; i < C.length; i++) { r -= w[i]; if (r <= 0) return C[i][0] } return C[0][0] };
  const place = (c, a) => { const b = pick(a, null); if (b == null) return false; c.a = a; c.b = b; c.t = Math.random() * .6; return true };
  for (let k = 0; k < n; k++) {
    const src = models[k % models.length]; if (!src) continue;
    const g = src.clone(true); g.traverse(o => { if (o.isMesh && o.material && o.material.name === 'carrosserie') { o.material = o.material.clone(); o.material.color.set(COLS[k % COLS.length]) } if (o.isMesh) o.castShadow = true });
    const c = { g, v: 8, vmax: 10 + Math.random() * 4 }; if (!place(c, pool[(Math.random() * pool.length) | 0])) continue; W.add(g); cars.push(c);
  }
  // voie de droite (on roule à droite en France) : décalée selon la largeur de la rue
  const pos = c => { const A = R.nodes[c.a], B = R.nodes[c.b], dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz) || 1, e = edge(c.a, c.b), off = Math.max(1.9, Math.min(3.4, (e ? e[2] : 4.5) * .45));
    return { x: A[0] + dx * c.t + (-dz / L) * off, z: A[1] + dz * c.t + (dx / L) * off, L, dx: dx / L, dz: dz / L } };
  return {
    cars,
    tick(dt, me, ctr) {
      const cc = ctr || me, now = performance.now() / 1000;
      // les voitures restent autour de toi : celles qui sont trop loin réapparaissent sur une rue proche
      if (cc && (this.rt = (this.rt || 0) + dt) > .7) { this.rt = 0;
        for (const c of cars) { if (Math.hypot(c.g.position.x - cc.x, c.g.position.z - cc.z) < 240) continue;
          for (let tr = 0; tr < 25; tr++) { const a = pool[(Math.random() * pool.length) | 0], q = R.nodes[a], d = Math.hypot(q[0] - cc.x, q[1] - cc.z); if (d < 55 || d > 200) continue; if (!place(c, a)) continue; c.v = c.vmax * .6; const P0 = pos(c); c.g.position.set(P0.x, 0, P0.z); c.g.rotation.y = Math.atan2(-P0.dz, P0.dx); break } } }
      for (const c of cars) {
        let p = pos(c);
        // freine derrière une autre voiture, devant toi, et au feu rouge
        let block = false; const fx = p.x + p.dx * 7, fz = p.z + p.dz * 7;
        if (me && Math.hypot(me.x - fx, me.z - fz) < 4.5) block = true;
        else for (const o of cars) if (o !== c && Math.hypot(o.g.position.x - fx, o.g.position.z - fz) < 4) { block = true; break }
        // sécurité : jamais dans un mur ni un bâtiment du décor (concession, centre commercial…) — demi-tour
        { const fx2 = p.x + p.dx * 2.6, fz2 = p.z + p.dz * 2.6; let hit = inBuilding(R, fx2, fz2); if (!hit && this.solids) for (const b of this.solids) if (fx2 > b.x0 && fx2 < b.x1 && fz2 > b.z0 && fz2 < b.z1) { hit = true; break } if (hit) { const a0 = c.a; c.a = c.b; c.b = a0; c.t = 1 - c.t; c.v = 0; p = pos(c) } }
        const toEnd = (1 - c.t) * p.L;
        if (!block && N.lights.has(c.b) && toEnd < 16 && toEnd > 5) { const st = lightState(lightGroup(p.dx, p.dz), now); if (st === 'R' || (st === 'Y' && toEnd > 9)) block = true }
        c.v += ((block ? 0 : c.vmax) - c.v) * Math.min(1, dt * (block ? 4 : 1.2));
        c.t += c.v * dt / p.L;
        while (c.t >= 1) { c.t -= 1; const nx = pick(c.b, c.a); if (nx == null) { c.t = 0; break } c.a = c.b; c.b = nx; p = pos(c) }
        p = pos(c); c.g.position.set(p.x, 0, p.z);
        const yaw = Math.atan2(-p.dz, p.dx); let d = yaw - c.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); c.g.rotation.y += d * Math.min(1, dt * 6);
      }
    },
    // le joueur à pied se fait repousser par les voitures (pas de passage à travers)
    push(p) { for (const c of cars) { const dx = p.x - c.g.position.x, dz = p.z - c.g.position.z, d = Math.hypot(dx, dz); if (d < 2.3 && d > .01) { p.x = c.g.position.x + dx / d * 2.3; p.z = c.g.position.z + dz / d * 2.3 } } },
    clear() { for (const c of cars) W.remove(c.g) }
  };
}
// mobilier des carrefours : feux tricolores (qui changent vraiment), passages piétons ; voitures garées le long des avenues
export function makeStreetLife(R, T, W, models, C) {
  const N = carNet(R), D = N.D, out = { parked: [], lamps: [] };
  const poles = [], heads = [], lamp = [[], [], [], [], [], []], zebra = [], ZC = [];
  const Mi = (geo, mat, L) => { if (!L.length) return null; const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(); return cellInst(T, W, geo, mat, L.length, i => { const [x, y, z, ry, sx, sz] = L[i]; e.set(0, ry || 0, 0); q.setFromEuler(e); v.set(x, y, z); s.set(sx || 1, 1, sz || 1); return m4.compose(v, q, s) }, { far: 240, recv: false }) };
  D.forEach((L, j) => { if (L.length < 3) return; const J = R.nodes[j]; if (!inGround(C, J[0], J[1])) return; const hasL = N.lights.has(j);
    for (const [v, d, half] of L) { const B = R.nodes[v], ux = B[0] - J[0], uz = B[1] - J[1], ul = Math.hypot(ux, uz) || 1, dx = ux / ul, dz = uz / ul; if (ul < 14) continue;
      const others = Math.max(...L.filter(e => e[0] !== v).map(e => e[2])), st = others + 2.2, cx = J[0] + dx * st, cz = J[1] + dz * st, ry = -Math.atan2(dz, dx);
      // passage piéton : bandes blanches parallèles à la rue, sur toute la largeur
      if (!ZC.some(([zx, zz, zh]) => Math.hypot(zx - cx, zz - cz) < Math.max(6, zh + half))) { ZC.push([cx, cz, half]); for (let w = -half + .4; w <= half - .4; w += 1.1) zebra.push([cx - dz * w, .05, cz + dx * w, ry, 2.6, .55]) }   // jamais deux passages piétons l'un sur l'autre
      if (hasL) { let sx = 0, sz = 0, ok = false;   // poteau du feu sur le trottoir, jamais sur la chaussée d'une autre rue
          for (const [lo, al] of [[-1, 1.4], [-1, 4], [1, 1.4], [-1, 7], [1, 4], [1, 7]]) { sx = cx + dz * (half + .6) * -lo + dx * al; sz = cz - dx * (half + .6) * -lo + dz * al; if (!onCarRoad(R, sx, sz, .25)) { ok = true; break } }
          if (ok) { const g = lightGroup(-dx, -dz), fr = Math.atan2(dx, dz);   // feu face aux voitures qui arrivent
            poles.push([sx, 1.6, sz, 0]); heads.push([sx, 3.3, sz, fr]); for (let k = 0; k < 3; k++) lamp[g * 3 + k].push([sx + dx * .13, 3.62 - k * .3, sz + dz * .13, fr]) } } } });
  const mk = c => new T.MeshStandardMaterial({ color: 0x222222, emissive: c, emissiveIntensity: 0 });
  out.mats = [mk(0xff2a2a), mk(0xffb020), mk(0x22ff66), mk(0xff2a2a), mk(0xffb020), mk(0x22ff66)];
  Mi(new T.CylinderGeometry(.07, .08, 3.2, 8), new T.MeshStandardMaterial({ color: 0x2a2c30, metalness: .5, roughness: .5 }), poles);
  Mi(new T.BoxGeometry(.32, 1, .26), new T.MeshStandardMaterial({ color: 0x15171a, roughness: .6 }), heads);
  lamp.forEach((L, i) => Mi(new T.SphereGeometry(.1, 10, 8), out.mats[i], L));
  const zm = new T.MeshStandardMaterial({ color: 0xf0f0f0, roughness: .7 }); zm.polygonOffset = true; zm.polygonOffsetFactor = -3; zm.polygonOffsetUnits = -6; Mi(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), zm, zebra);
  // voitures garées : le long des avenues, côté trottoir, jamais devant un carrefour
  const spots = [];
  D.forEach((L, u) => { for (const [v, d, half] of L) { if (v < u || half < 5.5 || d < 24) continue; const A = R.nodes[u], B = R.nodes[v], dx = (B[0] - A[0]) / d, dz = (B[1] - A[1]) / d;
    for (const sd of [1, -1]) for (let t = 11; t < d - 11; t += 5.6) { if (Math.random() < .45) continue; const off = half - 1.15, x = A[0] + dx * t + (-dz) * off * sd, z = A[1] + dz * t + dx * off * sd; if (!inGround(C, x, z) || inBuilding(R, x, z)) continue; spots.push([x, z, Math.atan2(-dz, dx) + (sd < 0 ? Math.PI : 0)]) } } });
  spots.splice(V_MAXPARK);
  const COLS = [0xd8d8dc, 0x1c1d22, 0x8b1a1a, 0x1f4f9c, 0x6f747c, 0xeeeeee, 0x2f5d3a, 0x9a8c74], col = new T.Color();
  models.forEach((src, mi) => { const mine = spots.filter((_, i) => i % models.length === mi); if (!mine.length || !src) return; src.updateMatrixWorld(true);
    src.traverse(o => { if (!o.isMesh) return; const body = o.material && o.material.name === 'carrosserie', mat = body ? o.material.clone() : o.material; if (body) mat.color.set(0xffffff);
      const m4 = new T.Matrix4(), base = o.matrixWorld.clone(), P = new T.Matrix4();
      cellInst(T, W, o.geometry, mat, mine.length, i => { const [x, z, ry] = mine[i]; P.makeRotationY(ry).setPosition(x, 0, z); return m4.multiplyMatrices(P, base) }, { far: 200, cast: true, color: body ? i => col.setHex(COLS[(i * 7 + mi) % COLS.length]) : null }) }) });
  out.parked = spots;
  // grille pour les collisions (joueur, voiture du joueur)
  const PG = new Map(); spots.forEach(s => { const k = Math.floor(s[0] / 20) + ',' + Math.floor(s[1] / 20); (PG.get(k) || PG.set(k, []).get(k)).push(s) });
  out.hit = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const s of PG.get((Math.floor(x / 20) + i) + ',' + (Math.floor(z / 20) + j)) || []) { const dx = x - s[0], dz = z - s[1], c = Math.cos(s[2]), sn = Math.sin(s[2]), lx = dx * c - dz * sn, lz = dx * sn + dz * c; if (Math.abs(lx) < 2.3 + r && Math.abs(lz) < .95 + r) return s } return null };
  out.tick = t => { for (let g = 0; g < 2; g++) { const st = lightState(g, t); out.mats[g * 3].emissiveIntensity = st === 'R' ? 2.2 : 0; out.mats[g * 3 + 1].emissiveIntensity = st === 'Y' ? 2.2 : 0; out.mats[g * 3 + 2].emissiveIntensity = st === 'G' ? 2.2 : 0 } };
  return out;
}
const V_MAXPARK = 420;

