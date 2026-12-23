// =====================================================================
//  VILLE RÉELLE — plus de ville inventée : on joue DANS la vraie ville.
//  Lyon : quartier Récamier → Part-Dieu (bâtiments, rues, arbres OpenStreetMap,
//  tours de la Part-Dieu faites dans Blender). Le Groupama Stadium et le
//  centre d'entraînement sont à l'est, l'aéroport à l'ouest.
//  Rues et bâtiments © contributeurs OpenStreetMap (ODbL).
//  Règle : aucun numéro de rue ni nom du joueur affiché sur un bâtiment.
// =====================================================================
const CELL = 24;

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
    mall: ['westfield', 'WESTFIELD LA PART-DIEU'],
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

const cache = {};
export async function loadReal(id) {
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
    const r = { pts, name: t.name || '', hw, half: WIDE[hw], car, len: 0 }; R.roads.push(r);
    let prev = node(...pts[0]);
    for (let i = 1; i < pts.length; i++) { const cur = node(...pts[i]), d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); r.len += d; if (cur !== prev) { const wc = car ? d * (r.half >= 5.5 ? 1 : r.half >= 4.5 ? 1.3 : 1.8) : d; R.adj[prev].push([cur, d, car, wc, r.half]); R.adj[cur].push([prev, d, car, wc, r.half]) } prev = cur }
  }
  R.addRoad = (pts, half = 7) => { const r = { pts, name: '', hw: 'primary', half, car: true, len: 0 }; R.roads.push(r); let prev = node(...pts[0]); for (let i = 1; i < pts.length; i++) { const cur = node(...pts[i]), d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); r.len += d; if (cur !== prev) { R.adj[prev].push([cur, d, true, d * .9, half]); R.adj[cur].push([prev, d, true, d * .9, half]) } prev = cur } R.path2d = null; return r };
  for (const t of osm.t || []) {
    if (t.lon != null) R.trees.push(P(t.lat, t.lon));
    else if (t.geometry) for (let i = 0; i < t.geometry.length; i += 3) R.trees.push(P(t.geometry[i].lat, t.geometry[i].lon));
  }
  return cache[id] = R;
}

function inside(pts, x, z) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c } return c }
export function inBuilding(R, x, z) { const L = R.grid.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)); if (L) for (const P of L) if (x >= P.x0 && x <= P.x1 && z >= P.z0 && z <= P.z1 && inside(P.pts, x, z)) return P; return null }

// pousse p hors des vrais bâtiments + garde dans la carte
// murs pleins : on teste le corps (centre + 8 points autour, rayon r) ; si le pas entre dans un mur, on glisse le long du mur ou on reste où on était
const blockedAt = (R, x, z, r) => { if (inBuilding(R, x, z)) return true; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; if (inBuilding(R, x + Math.cos(a) * r, z + Math.sin(a) * r)) return true } return false };
export function collideReal(R, p, o, r = .5) {
  if (o && !blockedAt(R, o.x, o.z, r * .6)) {
    if (blockedAt(R, p.x, p.z, r)) { if (!blockedAt(R, p.x, o.z, r)) p.z = o.z; else if (!blockedAt(R, o.x, p.z, r)) p.x = o.x; else { p.x = o.x; p.z = o.z } }
    o = null;
  }
  const P = !o && inBuilding(R, p.x, p.z);
  if (P) {
    let best = 1e9, bx = p.x, bz = p.z; const n = P.pts.length;
    for (let i = 0; i < n; i++) { const [ax, az] = P.pts[i], [cx, cz] = P.pts[(i + 1) % n], dx = cx - ax, dz = cz - az, L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / L2)), qx = ax + dx * t, qz = az + dz * t, d = (qx - p.x) ** 2 + (qz - p.z) ** 2;
      if (d < best) { best = d; const l = Math.sqrt(d) || 1; bx = qx + (qx - p.x) / l * .45; bz = qz + (qz - p.z) / l * .45 } }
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
export function route(R, x0, z0, x1, z1, carOnly) {
  const near = (x, z) => { let b = 0, bd = 1e18; R.nodes.forEach(([nx, nz], i) => { const d = (nx - x) ** 2 + (nz - z) ** 2; if (d < bd && R.adj[i].length && (!carOnly || R.adj[i].some(e => e[2]))) { bd = d; b = i } }); return b };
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

// construit la ville réelle dans W (appelé par buildCity). H = fonctions du jeu (sign, label, model, place, …)
export function buildReal(R, W, T, X, V, H) {
  const C = R.C; V.real = R; V.solids = []; V.spots = []; V.homes = {}; V.garageAt = {};
  const mat = (c, r = .95) => new T.MeshStandardMaterial({ color: c, roughness: r });
  // sol : campagne, quartier, voie vers le stade et l'aéroport
  const terre = new T.Mesh(new T.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), mat(0x6f8f55, 1)); terre.position.y = -.06; W.add(terre);
  const paveM = mat(0x9a958d); paveM.polygonOffset = true; paveM.polygonOffsetFactor = 2; paveM.polygonOffsetUnits = 4;   // le trottoir passe toujours sous la route (plus de sol qui scintille)
  for (const [gx0, gx1, gz0, gz1] of GR(C)) { const pave = new T.Mesh(new T.PlaneGeometry(gx1 - gx0, gz1 - gz0).rotateX(-Math.PI / 2), paveM); pave.position.set((gx0 + gx1) / 2, .01, (gz0 + gz1) / 2); pave.receiveShadow = true; W.add(pave) }
  // vraies bordures de trottoir le long des rues + lignes blanches au milieu des grandes avenues
  { const kerb = [], dash = [], walk = [], SGd = new Map(), GC = 20, key = (x, z) => Math.floor(x / GC) + ',' + Math.floor(z / GC);
    for (const r of R.roads) { if (!r.car) continue; for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1]; for (let cx = Math.floor(Math.min(ax, bx) / GC) - 1; cx <= Math.floor(Math.max(ax, bx) / GC) + 1; cx++) for (let cz = Math.floor(Math.min(az, bz) / GC) - 1; cz <= Math.floor(Math.max(az, bz) / GC) + 1; cz++) { const k = cx + ',' + cz; (SGd.get(k) || SGd.set(k, []).get(k)).push([r, ax, az, bx, bz]) } } }
    const onOther = (x, z, r0) => { for (const [r, ax, az, bx, bz] of SGd.get(key(x, z)) || []) { if (r === r0) continue; const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)); if (Math.hypot(ax + dx * t - x, az + dz * t - z) < r.half + .4) return true } return false };
    for (const r of R.roads) { if (!r.car || r.half < 3) continue;
      for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < .8) continue; const ux = (bx - ax) / L, uz = (bz - az) / L, mx = (ax + bx) / 2, mz = (az + bz) / 2, ry = -Math.atan2(uz, ux);
        if (!inGround(C, mx, mz)) continue;
        // bordure coupée en morceaux de ~3 m : on n'en pose pas là où une autre rue croise (carrefours ouverts)
        const n = Math.max(1, Math.round(L / 3)), cl = L / n;
        for (const sd of [1, -1]) for (let k = 0; k < n; k++) { const t = (k + .5) * cl, x = ax + ux * t - uz * r.half * sd, z = az + uz * t + ux * r.half * sd; if (onOther(x, z, r)) continue; kerb.push([x, z, ry, cl + .05]);
          const wx = x - uz * 1.75 * sd, wz = z + ux * 1.75 * sd; if (!onOther(wx, wz, r) && !inBuilding(R, wx, wz)) walk.push([wx, wz, ry, cl + .05]) }
        if (r.half >= 5.5) for (let t = 2; t < L - 1; t += 9) dash.push([ax + ux * t + ux * 1.5, az + uz * t + uz * 1.5, ry, 3]) } }
    const put = (list, geo, m, y) => { if (!list.length) return; const im = new T.InstancedMesh(geo, m, list.length), M4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
      list.forEach(([x, z, ry, L], i) => { e.set(0, ry, 0); q.setFromEuler(e); v.set(x, y, z); sc.set(L, 1, 1); M4.compose(v, q, sc); im.setMatrixAt(i, M4) }); im.receiveShadow = true; W.add(im) };
    put(kerb, new T.BoxGeometry(1, .14, .3), mat(0xc9c5bc, .8), .07);
    // trottoir surélevé (dalles) le long des rues
    const dal = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); q.fillStyle = '#a8a49c'; q.fillRect(0, 0, 128, 128); for (let i = 0; i < 600; i++) { const v = 140 + Math.random() * 40 | 0; q.fillStyle = `rgba(${v},${v - 4},${v - 10},.4)`; q.fillRect(Math.random() * 128, Math.random() * 128, 2, 2) } q.strokeStyle = 'rgba(70,66,60,.45)'; q.lineWidth = 2; q.strokeRect(1, 1, 126, 62); q.strokeRect(1, 65, 126, 62); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t })();
    put(walk, new T.BoxGeometry(1, .1, 3.2), new T.MeshStandardMaterial({ map: dal, roughness: .9 }), .05);
    const dm = new T.MeshBasicMaterial({ color: 0xe8e8e8 }); dm.polygonOffset = true; dm.polygonOffsetFactor = -2; dm.polygonOffsetUnits = -4; put(dash, new T.PlaneGeometry(1, .18).rotateX(-Math.PI / 2), dm, .045) }
  // plans d'eau (Vieux-Port…) : surface d'eau + quai
  const eauM = new T.MeshStandardMaterial({ color: 0x14506a, roughness: .08, metalness: .25, transparent: true, opacity: .93 });
  for (const Q of R.polys) if (Q.water) { const sh = new T.Shape(Q.pts.map(([x, z]) => new T.Vector2(x, -z))); const g = new T.ShapeGeometry(sh).rotateX(-Math.PI / 2); const m = new T.Mesh(g, eauM); m.position.y = .06; m.receiveShadow = true; W.add(m);
    const ql = new T.Line(new T.BufferGeometry().setFromPoints(Q.pts.map(([x, z]) => new T.Vector3(x, .1, z))), new T.LineBasicMaterial({ color: 0xd8d2c2 })); W.add(ql) }
  const asph = mat(0x34363a, .9), road = (x0, z0, x1, z1, w) => { const L = Math.hypot(x1 - x0, z1 - z0), m = new T.Mesh(new T.PlaneGeometry(L, w).rotateX(-Math.PI / 2), asph); m.position.set((x0 + x1) / 2, .02, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); m.receiveShadow = true; W.add(m) };
  const S = C.stadium, A = C.airport, [gx0, gx1] = C.ground;
  road(gx1 - 30, S.z, S.x - S.w / 2, S.z, 14); road(A.x + 30, A.z, gx0 + 30, A.z, 14);
  // ces 2 routes deviennent de vraies rues pour le GPS, les passants et les voitures (une seule fois)
  if (!R.linked) { R.linked = true;
    const nn = (x, z) => { let b = null, bd = 1e18; R.nodes.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < bd && R.adj[i].length && R.roads.length) { bd = d; b = p } }); return { x: b[0], z: b[1] } };
    const qe = nn(gx1 - 40, S.z), qw = nn(gx0 + 40, A.z);
    R.addRoad([[qe.x, qe.z], [gx1 - 30, S.z], [S.x - S.w / 2 - 10, S.z]]);
    R.addRoad([[qw.x, qw.z], [gx0 + 30, A.z], [A.x + 30, A.z]]);
    R.addRoad([[S.x - S.w / 2 - 10, S.z], [S.x - S.w / 2 - 10, S.z + S.d / 2 + 30], [S.x + 110, S.z + S.d / 2 + 30]]);
    R.addRoad([[S.x - S.w / 2 - 10, S.z], [S.x - S.w / 2 - 10, S.z - S.d / 2 - 40], [S.x + 30, S.z - S.d / 2 - 40]]);
  }
  road(S.x - S.w / 2 - 10, S.z, S.x - S.w / 2 - 10, S.z + S.d / 2 + 30, 10); road(S.x - S.w / 2 - 10, S.z + S.d / 2 + 30, S.x + 110, S.z + S.d / 2 + 30, 10); road(S.x - S.w / 2 - 10, S.z, S.x - S.w / 2 - 10, S.z - S.d / 2 - 40, 10);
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
    kinds.forEach((K, k) => { if (!per[k].length) return; K.traverse(me => { if (!me.isMesh) return; const im = new T.InstancedMesh(me.geometry, me.material, per[k].length); per[k].forEach((m, i) => im.setMatrixAt(i, me.matrixWorld.clone().premultiply(m))); im.castShadow = true; W.add(im) }) });
  }).catch(e => console.warn('bateaux', e));
  const cur = V.world;
  for (const u of C.glb) load(u).then(gl => { gl.scene.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = !/Routes/i.test(o.name); const m = o.material; if (m && o.geometry.attributes.color && !/Routes|Eau|Gazon|asphalt/i.test(m.name + o.name)) m.vertexColors = true;   // chaque immeuble a sa teinte (pierre, ocre, rose, gris…)
      if (m) { if (m.map) m.map.anisotropy = V.aniso || 4; if (m.metalness > .3 && !/Eau/i.test(m.name)) { m.metalness = .1; m.roughness = .3; m.emissive = new T.Color(0x0b1a26) } if (/Eau|Gazon/i.test(m.name)) { m.side = T.DoubleSide; o.castShadow = false } if (/Eau/i.test(m.name)) { m.color.setRGB(.08, .32, .40); m.metalness = .2; m.roughness = .12 } } } }); W.add(gl.scene) }).catch(e => console.warn('ville réelle', u, e));
  load(C.tree).then(arb => {
    arb.scene.updateMatrixWorld(true); const meshes = []; arb.scene.traverse(o => { if (o.isMesh) { meshes.push(o); const m = o.material; if (m && m.map && /feuille/i.test(m.name)) { m.alphaTest = .5; m.transparent = false; m.side = T.DoubleSide; m.depthWrite = true } } });
    const m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p3 = new T.Vector3(), up = new T.Vector3(0, 1, 0); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const ms = R.trees.map(([x, z]) => { const k = .85 + rnd() * .4; q.setFromAxisAngle(up, rnd() * 6.28); s.set(k, k, k); p3.set(x, 0, z); return m4.compose(p3, q, s).clone() });
    for (const me of meshes) { const im = new T.InstancedMesh(me.geometry, me.material, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, me.matrixWorld.clone().premultiply(m))); im.castShadow = im.receiveShadow = true; W.add(im) }
  }).catch(e => console.warn('arbres', e));
  // le stade du club (Blender) + centre d'entraînement + terrains
  load(S.glb).then(gl => { gl.scene.position.set(S.x, 0, S.z); gl.scene.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = true } }); W.add(gl.scene) }).catch(e => console.warn('stade', e));
  V.solids.push({ x0: S.x - S.w / 2, x1: S.x + S.w / 2, z0: S.z - S.d / 2, z1: S.z + S.d / 2 });
  const club = H.cityOf().stade || S.name, sg = H.sign(club.toUpperCase(), '#0b1c4a', '#fff', 40); sg.position.set(S.x - S.w / 2 - .3, 30, S.z); sg.rotation.y = -Math.PI / 2; W.add(sg);
  V.spots.push({ x: S.x - S.w / 2 - 10, z: S.z, r: 10, kind: 'club', name: club });
  // entrée du stade : grand portique, tourniquets, guichets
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
    const ks2 = H.sign('MERCEDES · BMW · PORSCHE · FERRARI · LAMBORGHINI', '#1b1d22', '#d9ff3f', 22); ks2.position.set(S.x, 6.2, cz + .12); ks2.scale.set(1, .6, 1); W.add(ks2);
    if (H.model) [['voiture_sport', -12], ['voiture_lambo', -4], ['voiture_gclass', 4], ['voiture_911', 12]].forEach(([m, dx], i) => { const pod = new T.Mesh(new T.CylinderGeometry(3, 3, .25, 32), stl); pod.position.set(S.x + dx, .32, cz - 8); W.add(pod); try { H.model(m, S.x + dx, cz - 8, i * .8 + .4, 1, W) } catch (e) {} });
    if (H.model) [['voiture_suv', -14], ['voiture_berline', -7], ['voiture_break', 7], ['voiture_citadine', 14]].forEach(([m, dx]) => { try { H.model(m, S.x + dx, cz + 6, Math.PI / 2, 1, W) } catch (e) {} });
    for (const dx of [-17, -11, 11, 17]) { bx(.1, 7, .1, stl, S.x + dx, 3.5, cz + 12); const fl = new T.Mesh(new T.PlaneGeometry(1.2, 2.4), new T.MeshStandardMaterial({ color: dx < 0 ? 0xd7263d : 0x1f4f9c, side: T.DoubleSide })); fl.position.set(S.x + dx + .62, 5.6, cz + 12); W.add(fl) }
    V.solids.push({ x0: S.x - 18.2, x1: S.x + 18.2, z0: cz - 18.2, z1: cz + .2 });
    V.spots.push({ x: S.x, z: cz + 6, r: 6, kind: 'cars', name: 'Concession auto' });
    road(S.x - S.w / 2 - 10, cz + 10, S.x + 30, cz + 10, 10);
  }
  // monuments posés à leur vraie place (Notre-Dame de la Garde sur sa colline…)
  for (const E of C.extras || []) { const [ex, ez] = R.P(E.at[0], E.at[1]);
    load(E.glb).then(gl => { gl.scene.position.set(ex, 0, ez); if (E.rot) gl.scene.rotation.y = E.rot; gl.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const m = o.material; if (m && E.double) m.side = T.DoubleSide; if (m && m.map && m.transparent) { m.alphaTest = .3; m.transparent = false; m.side = T.DoubleSide; m.depthWrite = true; m.map.generateMipmaps = false; m.map.minFilter = T.LinearFilter; m.map.needsUpdate = true } } }); W.add(gl.scene) }).catch(e => console.warn(E.name, e));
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
    apple: ['APPLE STORE', '#f5f5f7', '#111'], maillots: ['INTERSPORT', '#0b2a6e', '#ffffff'], chaussures: ['FOOT LOCKER', '#111', '#ffffff'], immo: ['AGENCE IMMO', '#1d8a52', '#fff'], luxe: ['LOUIS VUITTON', '#3b2a1a', '#e9dccb'] };
  const front = (p, txt, bg, fg, w = 9) => { // enseigne + porte sur la façade réelle
    const fx = Math.sin(p.face), fz = Math.cos(p.face); let d = 1; while (d < 14 && !inBuilding(R, p.x + fx * d, p.z + fz * d)) d += .5;
    if (txt) { const s = H.sign(txt, bg, fg, w); s.position.set(p.x + fx * (d - .35), 4.6, p.z + fz * (d - .35)); s.rotation.y = p.face + Math.PI; W.add(s) }
    const door = new T.Mesh(new T.PlaneGeometry(1.8, 2.8), new T.MeshStandardMaterial({ color: 0x2b1d14, roughness: .6 })); door.position.set(p.x + fx * (d - .3), 1.4, p.z + fz * (d - .3)); door.rotation.y = p.face + Math.PI; W.add(door);
  };
  for (const [kind, where, f, side] of C.spots) {
    let p = null;
    if (where[0] === '@') { const L = C.landmarks[where.slice(1)]; if (L) p = landmarkPoint(R, L[0], L[1], f || 0) }
    else p = streetPoint(R, where, f, side);
    if (!p) { console.warn('lieu introuvable', kind, where); continue }
    const fx = Math.sin(p.face), fz = Math.cos(p.face);
    if (kind === 'police') { front(p, '🚓 POLICE NATIONALE · COMMISSARIAT', '#1a3ca8', '#fff', 14); V.spots.push({ x: p.x, z: p.z, r: 6, kind: 'police', name: 'Commissariat de police' }); continue }
    if (kind === 'gare') { front(p, C.gareName || '🚆 GARE', '#7a1b1b', '#fff', 14); V.spots.push({ x: p.x, z: p.z, r: 7, kind: 'travel', mode: 'train', name: 'Gare' }); continue }
    if (kind.startsWith('h_')) {
      const Hs = H.HOUSES.find(h => 'h_' + h.id === kind); if (!Hs) continue;
      front(p, '', '#00000000', '#000', .01);
      { const fx2 = Math.sin(p.face), fz2 = Math.cos(p.face), ox = Math.cos(p.face), oz = -Math.sin(p.face); let d = 1; while (d < 14 && !inBuilding(R, p.x + fx2 * d, p.z + fz2 * d)) d += .5;
        const shut = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const q = c.getContext('2d'); q.fillStyle = '#7d8086'; q.fillRect(0, 0, 64, 128); for (let y = 0; y < 128; y += 6) { q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, y, 64, 2) } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t })();
        const gd = new T.Mesh(new T.PlaneGeometry(2.8, 2.5), new T.MeshStandardMaterial({ map: shut, roughness: .6, metalness: .4 })); const gx = p.x + fx2 * (d - .31) + ox * 3.2, gz = p.z + fz2 * (d - .31) + oz * 3.2; gd.position.set(gx, 1.25, gz); gd.rotation.y = p.face + Math.PI; W.add(gd);
        V.garageAt = V.garageAt || {}; V.garageAt[kind.slice(2)] = { x: gx - fx2 * 1.6, z: gz - fz2 * 1.6 } }
      const tag = H.label(Hs.n, '#ffd34d'); tag.position.set(p.x + fx * 2, 6, p.z + fz * 2); tag.scale.set(6, 1.5, 1); tag.visible = false; W.add(tag); Hs.tag = tag;
      V.spots.push({ x: p.x, z: p.z, r: 4, kind: 'house', house: Hs.id, name: Hs.n });
      V.homes[Hs.id] = [p.x - fx * 2, p.z - fz * 2 - 2];   // on apparaît sur le trottoir devant chez soi
      continue;
    }
    const L = NAMES[kind]; if (!L) continue;
    front(p, L[0], L[1], L[2]);
    if (['boulangerie', 'fastfood', 'pizzeria', 'supermarche'].includes(kind)) V.spots.push({ x: p.x, z: p.z, r: 5, kind: 'food', food: kind, name: L[0] });
    else V.spots.push({ x: p.x, z: p.z, r: 4.5, kind: 'shop', shop: kind, name: L[0] });
  }
  // quartier pavillonnaire à la sortie de la ville (route de l'aéroport) : ta MAISON et ta VILLA sont de vraies maisons avec jardin
  { const A = C.airport, x0 = C.ground[0] - 40, z0 = A.z, roofC = { marseille: 0xb5553a, madrid: 0xb5553a, lyon: 0xa4553c, londres: 0x4a4f57, paris: 0x4c5560 }[R.id] || 0x9a4d38;
    const mat = (c, r = .85) => new T.MeshStandardMaterial({ color: c, roughness: r }), wallM = mat(0xf1ece2), roofM = mat(roofC, .7), winM = new T.MeshStandardMaterial({ color: 0x9fc4d8, roughness: .1, metalness: .3, emissive: 0x1a2a38 }), lawn = mat(0x5f9a45, 1), hedge = mat(0x3f7a33), wood = mat(0x6b4a30, .6), drive = mat(0x9a958d), dark = mat(0x2b2d31, .6);
    const add = (geo, m, x, y, z, ry) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); if (ry) o.rotation.y = ry; o.castShadow = o.receiveShadow = true; W.add(o); return o };
    const box = (w, h, d, m, x, y, z) => add(new T.BoxGeometry(w, h, d), m, x, y, z);
    const lots = []; for (let k = 0; k < 6; k++) for (const sd of [-1, 1]) lots.push({ x: x0 - 20 - k * 38, z: z0 + sd * 30, sd });
    const house = (L, kind) => { const { x, z, sd } = L, fz = -sd;   // la façade regarde la route
      box(34, .04, 40, lawn, x, .02, z + sd * 4); box(5, .05, 14, drive, x + 8, .03, z - fz * -2 + fz * 6);
      for (const dx of [-17, 17]) box(.5, 1.3, 40, hedge, x + dx, .65, z + sd * 4); box(34, 1.3, .5, hedge, x, .65, z + sd * 24);
      if (kind === 'villa') { // villa moderne : cubes blancs, grandes baies, toit-terrasse, piscine
        box(16, 3.6, 10, wallM, x - 2, 1.8, z); box(10, 3.4, 8, wallM, x + 1, 5.3, z + sd * 1); box(15.6, 2.6, .1, winM, x - 2, 1.6, z + fz * 5.02); box(9.6, 2.4, .1, winM, x + 1, 5.2, z + sd * 1 + fz * 4.02);
        box(17, .25, 11, dark, x - 2, 3.72, z); const pool = add(new T.PlaneGeometry(9, 4.5).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x29a7dc, roughness: .05, metalness: .2, emissive: 0x0a3a55, emissiveIntensity: .4 }), x - 3, .1, z + sd * 10);
        box(10, .1, 5.5, mat(0xe9e1d2), x - 3, .02, z + sd * 10); for (const k of [0, 1]) { const tr = add(new T.CylinderGeometry(.22, .3, 6, 8), wood, x + 8 + k * 3, 3, z + sd * 13); const lf = add(new T.SphereGeometry(1.8, 10, 8), hedge, x + 8 + k * 3, 6.5, z + sd * 13); lf.scale.y = .5 } }
      else { // maison : 2 étages, toit à deux pans, volets, garage
        box(11, 6, 8, wallM, x - 1, 3, z); const roof = add(new T.CylinderGeometry(1, 1, 11.6, 3, 1).rotateZ(Math.PI / 2), roofM, x - 1, 6 + 1.6, z); roof.scale.set(1, 3.2, 5.2); roof.rotation.y = 0;
        for (const wx of [-4, -1, 2]) for (const wy of [1.6, 4.4]) { box(1.3, 1.4, .1, winM, x - 1 + wx, wy, z + fz * 4.02); for (const sx of [-.85, .85]) box(.35, 1.4, .08, mat(0x2f5d3a), x - 1 + wx + sx, wy, z + fz * 4.05) }
        box(1.2, 2.2, .1, wood, x + 1, 1.1, z + fz * 4.03); box(4, 3, 6, wallM, x + 8, 1.5, z); box(3.4, 2.4, .1, mat(0xd8d4cc), x + 8, 1.2, z + fz * 3.03); box(4.4, .3, 6.4, roofM, x + 8, 3.1, z) }
      if (kind === 'villa') { box(5, 3, 6, wallM, x + 8.5, 1.5, z); box(4.2, 2.4, .1, mat(0x3a3d42, .5), x + 8.5, 1.2, z + fz * 3.03) } L.garage = { x: x + (kind === 'villa' ? 8.5 : 8), z: z + fz * 5 };
      V.solids.push({ x0: x - 9.5, x1: x + 10.5, z0: z - 5.5, z1: z + 5.5 }); return { x: x - (kind === 'villa' ? 2 : 0) + (kind === 'villa' ? 0 : 1), z: z + fz * (kind === 'villa' ? 6.2 : 5.2) } };
    const mine = { maison: lots[2], villa: lots[5] };
    lots.forEach((L, i) => { const k = Object.keys(mine).find(q => mine[q] === L); const door = house(L, k === 'villa' || (!k && i % 5 === 4) ? 'villa' : 'maison');
      if (!k) return; const Hs = H.HOUSES.find(h => h.id === k); if (!Hs) return;
      for (let j = V.spots.length - 1; j >= 0; j--) if (V.spots[j].kind === 'house' && V.spots[j].house === k) V.spots.splice(j, 1); if (Hs.tag) Hs.tag.visible = false;
      const tag = H.label(Hs.n, '#ffd34d'); tag.position.set(door.x, 8.5, door.z); tag.scale.set(6, 1.5, 1); tag.visible = false; W.add(tag); Hs.tag = tag;
      V.spots.push({ x: door.x, z: door.z, r: 4, kind: 'house', house: k, name: Hs.n }); V.garageAt = V.garageAt || {}; V.garageAt[k] = L.garage; V.homes[k] = [door.x, door.z + (L.sd < 0 ? 2.5 : -2.5)] });
  }
  // grandes enseignes le long d'une avenue (Champs-Élysées…) : vitrines éclairées, auvent, on entre et on achète
  for (const [name, type, bg, where, f, side] of C.boutiques || []) { const p = streetPoint(R, where, f, side); if (!p) continue; front(p, name, bg, '#ffffff', 10);
    const fx = Math.sin(p.face), fz = Math.cos(p.face); let d = 1; while (d < 14 && !inBuilding(R, p.x + fx * d, p.z + fz * d)) d += .5; const ox = Math.cos(p.face), oz = -Math.sin(p.face);
    for (const sd of [-1, 1]) { const vit = new T.Mesh(new T.PlaneGeometry(3.6, 2.6), new T.MeshStandardMaterial({ color: 0xfff3df, emissive: 0xffe6b8, emissiveIntensity: .55, roughness: .2 })); vit.position.set(p.x + fx * (d - .32) + ox * sd * 3, 1.6, p.z + fz * (d - .32) + oz * sd * 3); vit.rotation.y = p.face + Math.PI; W.add(vit) }
    const aw = new T.Mesh(new T.BoxGeometry(10, .12, 1.4), new T.MeshStandardMaterial({ color: new T.Color(bg), roughness: .6 })); aw.position.set(p.x + fx * (d - 1), 3.4, p.z + fz * (d - 1)); aw.rotation.y = p.face + Math.PI; W.add(aw);
    V.spots.push({ x: p.x, z: p.z, r: 4.5, kind: 'boutique', S: [name, type, bg, '#f4f1ec'], name }) }
  // lampadaires le long des vraies rues (allumés la nuit), tous les ~28 m, des deux côtés
  if (H.place) { let n = 0;
    for (const r of R.roads) { if (!r.car || r.half < 4 || n > 900) continue; let acc = 14;
      for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < .5) continue; const ux = (bx - ax) / L, uz = (bz - az) / L;
        for (; acc < L; acc += 28) { for (const sd of [1, -1]) { const off = r.half + 1.3, x = ax + ux * acc - uz * off * sd, z = az + uz * acc + ux * off * sd;
            if (!inGround(C, x, z) || inBuilding(R, x, z)) continue; H.place('lampadaire', x, z, Math.atan2(uz * sd, -ux * sd) + Math.PI / 2, 1); n++ } }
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
  if (C.mall) { const L = C.landmarks[C.mall[0]]; if (L) { const p = landmarkPoint(R, L[0], L[1], -1); const fx = Math.sin(p.face), fz = Math.cos(p.face); let d = 1; while (d < 14 && !inBuilding(R, p.x + fx * d, p.z + fz * d)) d += .5; glassMall(p, d, C.mall[1], '#111111', 13); V.mallName = C.mall[1]; V.spots.push({ x: p.x, z: p.z, r: 6, kind: 'mallEnter', name: C.mall[1] }) } }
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
  const poles = [], heads = [], lamp = [[], [], [], [], [], []], zebra = [];
  const Mi = (geo, mat, L) => { if (!L.length) return null; const im = new T.InstancedMesh(geo, mat, L.length), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(); L.forEach(([x, y, z, ry, sx, sz], i) => { e.set(0, ry || 0, 0); q.setFromEuler(e); v.set(x, y, z); s.set(sx || 1, 1, sz || 1); m4.compose(v, q, s); im.setMatrixAt(i, m4) }); W.add(im); return im };
  D.forEach((L, j) => { if (L.length < 3) return; const J = R.nodes[j]; if (!inGround(C, J[0], J[1])) return; const hasL = N.lights.has(j);
    for (const [v, d, half] of L) { const B = R.nodes[v], ux = B[0] - J[0], uz = B[1] - J[1], ul = Math.hypot(ux, uz) || 1, dx = ux / ul, dz = uz / ul; if (ul < 14) continue;
      const others = Math.max(...L.filter(e => e[0] !== v).map(e => e[2])), st = others + 2.2, cx = J[0] + dx * st, cz = J[1] + dz * st, ry = -Math.atan2(dz, dx);
      // passage piéton : bandes blanches parallèles à la rue, sur toute la largeur
      for (let w = -half + .4; w <= half - .4; w += 1.1) zebra.push([cx - dz * w, .05, cz + dx * w, ry, 2.6, .55]);
      if (hasL) { const sx = cx - dz * (-(half + .6)) + dx * 1.4, sz = cz + dx * (-(half + .6)) + dz * 1.4, g = lightGroup(-dx, -dz), fr = Math.atan2(dx, dz);   // feu face aux voitures qui arrivent
        poles.push([sx, 1.6, sz, 0]); heads.push([sx, 3.3, sz, fr]); for (let k = 0; k < 3; k++) lamp[g * 3 + k].push([sx + dx * .13, 3.62 - k * .3, sz + dz * .13, fr]) } } });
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
      const im = new T.InstancedMesh(o.geometry, mat, mine.length), m4 = new T.Matrix4(), base = o.matrixWorld.clone(), P = new T.Matrix4();
      mine.forEach(([x, z, ry], i) => { P.makeRotationY(ry).setPosition(x, 0, z); m4.multiplyMatrices(P, base); im.setMatrixAt(i, m4); if (body) im.setColorAt(i, col.setHex(COLS[(i * 7 + mi) % COLS.length])) });
      im.castShadow = true; im.receiveShadow = true; W.add(im) }) });
  out.parked = spots;
  // grille pour les collisions (joueur, voiture du joueur)
  const PG = new Map(); spots.forEach(s => { const k = Math.floor(s[0] / 20) + ',' + Math.floor(s[1] / 20); (PG.get(k) || PG.set(k, []).get(k)).push(s) });
  out.hit = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const s of PG.get((Math.floor(x / 20) + i) + ',' + (Math.floor(z / 20) + j)) || []) { const dx = x - s[0], dz = z - s[1], c = Math.cos(s[2]), sn = Math.sin(s[2]), lx = dx * c - dz * sn, lz = dx * sn + dz * c; if (Math.abs(lx) < 2.3 + r && Math.abs(lz) < .95 + r) return s } return null };
  out.tick = t => { for (let g = 0; g < 2; g++) { const st = lightState(g, t); out.mats[g * 3].emissiveIntensity = st === 'R' ? 2.2 : 0; out.mats[g * 3 + 1].emissiveIntensity = st === 'Y' ? 2.2 : 0; out.mats[g * 3 + 2].emissiveIntensity = st === 'G' ? 2.2 : 0 } };
  return out;
}
const V_MAXPARK = 420;

