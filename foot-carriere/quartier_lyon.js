// =====================================================================
//  Lyon réel : quartier rue Juliette Récamier → Part-Dieu (Lyon 6e/3e)
//  Rues et bâtiments © contributeurs OpenStreetMap (ODbL), modélisés dans Blender.
//  Ajouté à « Ma ville » quand la ville = Lyon, à l'est du centre-ville du jeu.
//  Collisions : emprises réelles des bâtiments (polygones OSM).
// =====================================================================
const LAT0 = 45.7645, LON0 = 4.8555, KX = 111320 * Math.cos(LAT0 * Math.PI / 180), KY = 110540;
const CELL = 24;

export async function addLyon({ W, T, X, V, HALF, ROAD, BLOCK }) {
  // le quartier commence juste à l'est de la ville du jeu
  const OX = HALF + 30 + 410, OZ = 0;
  const Q = { ox: OX, oz: OZ, x0: HALF + 20, x1: OX + 400, z0: -500, z1: 500, polys: [], grid: new Map(), ready: false };
  V.lyon = Q;
  // sol du quartier (trottoirs) + liaison goudronnée depuis la ville
  const pave = new T.Mesh(new T.PlaneGeometry(820, 1010).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x8e8a83, roughness: .95 }));
  pave.position.set(OX, .01, OZ); pave.receiveShadow = true; W.add(pave);
  const zr = -HALF + ROAD / 2 + 2 * (BLOCK + ROAD);
  const link = new T.Mesh(new T.PlaneGeometry(OX - 400 - HALF + 10, ROAD).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x2f3134, roughness: .92 }));
  link.position.set((HALF + OX - 400) / 2, .02, zr); W.add(link);
  const [osm, gl] = await Promise.all([
    fetch('3d/lyon/lyon_recamier_osm.json').then(r => r.json()),
    new Promise((ok, ko) => new X.GLTFLoader().load('3d/lyon/lyon_recamier.glb', ok, undefined, ko))
  ]);
  if (V.lyon !== Q) return;   // la ville a changé pendant le chargement
  const g = gl.scene; g.position.set(OX, 0, OZ);
  g.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = !/Routes/i.test(o.name); if (o.material && o.material.map) o.material.map.anisotropy = 4 } });
  W.add(g);
  // tours de la Part-Dieu (Crayon, Incity, Oxygène, Swiss Life) + platanes réels (arbres OSM)
  const load = u => new Promise((ok, ko) => new X.GLTFLoader().load(u, ok, undefined, ko));
  Promise.all([load('3d/lyon/lyon_reperes.glb'), load('3d/lyon/arbre_platane.glb')]).then(([rep, arb]) => {
    if (V.lyon !== Q) return;
    rep.scene.position.set(OX, 0, OZ);
    rep.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.metalness > .3) { o.material.metalness = .1; o.material.roughness = .3; o.material.emissive = new T.Color(0x0b1a26) } } });
    W.add(rep.scene);
    // brouillard plus loin à Lyon : on voit les tours de la Part-Dieu de loin, comme en vrai
    if (V.S && V.S.fog) { V.S.fog.near = 140; V.S.fog.far = 650 }
    const pts = [];
    for (const t of osm.t || []) {
      if (t.lon != null) pts.push([t.lon, t.lat]);
      else if (t.geometry) for (let i = 0; i < t.geometry.length; i += 3) pts.push([t.geometry[i].lon, t.geometry[i].lat]);
    }
    arb.scene.updateMatrixWorld(true);
    const meshes = []; arb.scene.traverse(o => { if (o.isMesh) meshes.push(o) });
    const m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p3 = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const mats = pts.map(([lon, lat]) => {
      const k = .85 + rnd() * .4; q.setFromAxisAngle(up, rnd() * 6.28); s.set(k, k, k);
      p3.set(OX + (lon - LON0) * KX, 0, OZ - (lat - LAT0) * KY); return m4.compose(p3, q, s).clone();
    });
    for (const me of meshes) {
      const im = new T.InstancedMesh(me.geometry, me.material, mats.length);
      mats.forEach((m, i) => im.setMatrixAt(i, me.matrixWorld.clone().premultiply(m)));
      im.castShadow = true; im.receiveShadow = true; W.add(im);
    }
  }).catch(e => console.warn('Lyon repères', e));
  // emprises des bâtiments → polygones de collision (repère du jeu : x = est, z = -nord)
  for (const e of osm.b) {
    const geo = e.geometry; if (!geo || geo.length < 4) continue;
    const t = e.tags || {}; if (t.building === 'roof' || t.building === 'construction') continue;
    const pts = geo.map(q => [OX + (q.lon - LON0) * KX, OZ - (q.lat - LAT0) * KY]);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) }
    if ((x1 - x0) * (z1 - z0) < 15) continue;
    const P = { pts, x0, x1, z0, z1 }; Q.polys.push(P);
    for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) for (let cz = Math.floor(z0 / CELL); cz <= Math.floor(z1 / CELL); cz++) {
      const k = cx + ',' + cz; (Q.grid.get(k) || Q.grid.set(k, []).get(k)).push(P);
    }
  }
  Q.ready = true;
  return Q;
}

function inside(pts, x, z) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c } return c }

// pousse p hors des bâtiments réels ; renvoie true si p est dans la zone du quartier
export function collideLyon(Q, p) {
  if (!Q || !Q.ready || p.x < Q.x0 - 5) return false;
  const L = Q.grid.get(Math.floor(p.x / CELL) + ',' + Math.floor(p.z / CELL));
  if (L) for (const P of L) {
    if (p.x < P.x0 || p.x > P.x1 || p.z < P.z0 || p.z > P.z1 || !inside(P.pts, p.x, p.z)) continue;
    // sortie par le bord le plus proche
    let best = 1e9, bx = p.x, bz = p.z; const n = P.pts.length;
    for (let i = 0; i < n; i++) { const [ax, az] = P.pts[i], [cx, cz] = P.pts[(i + 1) % n], dx = cx - ax, dz = cz - az, L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / L2)), qx = ax + dx * t, qz = az + dz * t, d = (qx - p.x) ** 2 + (qz - p.z) ** 2;
      if (d < best) { best = d; const l = Math.sqrt(d) || 1; bx = qx + (qx - p.x) / l * .45; bz = qz + (qz - p.z) / l * .45 } }
    p.x = bx; p.z = bz;
  }
  return true;
}
