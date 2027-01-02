// Alonek27 Football — HÔTELS DE LUXE & RESTAURANTS (module séparé, chargé par ville.js)
// Hôtels : hall en marbre, réception avec réceptionniste, lustre, bar, salon, ascenseurs dorés → ta suite (lit king size,
// baie vitrée sur la ville, salle de bain ouverte avec baignoire, minibar, room service). Tu y dors la nuit.
// Restaurants : le maître d'hôtel t'installe, le serveur t'apporte la carte, tu choisis entrée / plat / dessert / boisson,
// il revient avec les assiettes sur ta table, tu manges, puis l'addition.
import { mergeGeometries } from '../foot-carriere/3d/lib/utils/BufferGeometryUtils.js';

export const HO = { x: -12000, z: 4000 }, SU = { x: -12000, z: 4070 }, RO = { x: -12000, z: -4000 };
const fmt = n => n.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' €';

export function makeHotels(X) {
  const { V, T } = X, MAT = {};
  const mat = (k, o) => MAT[k] || (MAT[k] = new T.MeshStandardMaterial(Object.assign(o.map ? { side: T.DoubleSide } : {}, o)));
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = V.aniso || 4; return t };
  const rbox = (w, h, d, r = .04) => { r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001); const s = new T.Shape(), x = -w / 2 + r, y = -d / 2 + r; s.moveTo(x, y); s.lineTo(x + w - 2 * r, y); s.lineTo(x + w - 2 * r, y + d - 2 * r); s.lineTo(x, y + d - 2 * r); s.lineTo(x, y);
    const g = new T.ExtrudeGeometry(s, { depth: h - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 2, curveSegments: 3 }); g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + r, 0); return g };
  function builder(G) {
    const parts = new Map(), Q = new T.Quaternion(), E = new T.Euler(), P3 = new T.Vector3(), S3 = new T.Vector3(1, 1, 1), M4 = new T.Matrix4();
    const put = (geo, m, x, y, z, ry = 0, rx = 0, rz = 0) => { let g = geo.index ? geo.toNonIndexed() : geo; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); if (!g.attributes.normal) g.computeVertexNormals();
      E.set(rx, ry, rz); Q.setFromEuler(E); P3.set(x, y, z); M4.compose(P3, Q, S3); g.applyMatrix4(M4); if (!parts.has(m)) parts.set(m, []); parts.get(m).push(g) };
    const one = (geo, m, x, y, z, ry = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; G.add(o); return o };
    return { put, one, B: (w, h, d, m, x, y, z, ry, rx) => put(new T.BoxGeometry(w, h, d), m, x, y, z, ry, rx), R: (w, h, d, r, m, x, y, z, ry) => put(rbox(w, h, d, r), m, x, y, z, ry),
      C: (rt, rb, h, m, x, y, z, seg = 18, rx = 0, rz = 0) => put(new T.CylinderGeometry(rt, rb, h, seg), m, x, y, z, 0, rx, rz), S: (r, m, x, y, z, sy = 1) => { const g = new T.SphereGeometry(r, 16, 12); g.scale(1, sy, 1); put(g, m, x, y, z) },
      done: () => { for (const [m, L] of parts) { const g = mergeGeometries(L, false); if (g) { const o = new T.Mesh(g, m); o.receiveShadow = true; G.add(o) } } } };
  }
  const K = {
    marbleF: () => mat('marbleF', { map: (() => { const t = cv(512, 512, (q, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { q.fillStyle = (i + j) % 2 ? '#efebe4' : '#e4ded4'; q.fillRect(i * 128, j * 128, 128, 128) } q.strokeStyle = 'rgba(120,110,100,.18)'; q.lineWidth = 2; for (let k = 0; k < 40; k++) { q.beginPath(); let x = Math.random() * w, y = Math.random() * h; q.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (Math.random() - .5) * 90; y += Math.random() * 60; q.lineTo(x, y) } q.stroke() } q.strokeStyle = '#c9a54a'; q.lineWidth = 3; for (let i = 0; i <= 4; i++) { q.beginPath(); q.moveTo(i * 128, 0); q.lineTo(i * 128, h); q.moveTo(0, i * 128); q.lineTo(w, i * 128); q.stroke() } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6, 4); return t })(), roughness: .12, metalness: .05 }),
    wall: () => mat('hwall', { color: 0xeee4d3, roughness: .85 }), gold: () => mat('gold', { color: 0xc9a54a, metalness: .95, roughness: .22 }), woodD: () => mat('woodD', { color: 0x4a2c1a, roughness: .45 }), wood: () => mat('wood', { color: 0x9a6b42, roughness: .5 }),
    marble: () => mat('marble', { color: 0xf2efe9, roughness: .15 }), velvet: () => mat('velvet', { color: 0x1c2a4a, roughness: .95 }), velvetR: () => mat('velvetR', { color: 0x6b1a24, roughness: .95 }), cream: () => mat('cream', { color: 0xe9dfcc, roughness: .9 }),
    glow: () => mat('glowH', { color: 0xfff4dc, emissive: 0xffe9c0, emissiveIntensity: 1.6 }), crystal: () => mat('crystal', { color: 0xffffff, emissive: 0xfff2d0, emissiveIntensity: .8, metalness: .3, roughness: .05, transparent: true, opacity: .9 }),
    plant: () => mat('plantH', { color: 0x2f6b2c, roughness: .8 }), white: () => mat('whiteH', { color: 0xfbfbf8, roughness: .3 }), linen: () => mat('linen', { color: 0xfaf8f2, roughness: .95 }), black: () => mat('blackH', { color: 0x15161a, roughness: .3, metalness: .3 }),
    glass: () => mat('glassH', { color: 0xd8eef4, transparent: true, opacity: .25, roughness: .02, metalness: .2 }), chrome: () => mat('chromeH', { color: 0xe3e6ea, metalness: 1, roughness: .1 }), screen: () => mat('screenH', { color: 0x0c1424, emissive: 0x2a5bb0, emissiveIntensity: .6 }),
    candle: () => mat('candle', { color: 0xffd27a, emissive: 0xffb84a, emissiveIntensity: 2 }), wine: () => mat('wine', { color: 0x5a0d1a, roughness: .1, transparent: true, opacity: .85 })
  };
  const plant = (b, x, z, h = 1.6) => { b.C(.3, .24, .6, K.white(), x, .3, z); for (let k = 0; k < 9; k++) b.put(new T.ConeGeometry(.14, h * .75, 4), K.plant(), x + Math.cos(k * .7) * .08, .6 + h * .38, z + Math.sin(k * .7) * .08, k, .38, 0) };
  const sofa = (b, x, z, ry, m, w = 2.4) => { const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c]; let [a, d] = at(0, 0); b.R(w, .42, .9, .1, m, a, .25, d, ry); [a, d] = at(0, -.38); b.R(w, .6, .22, .1, m, a, .68, d, ry); for (const e of [-1, 1]) { [a, d] = at(e * (w / 2 - .1), 0); b.R(.22, .62, .9, .08, m, a, .4, d, ry) } };
  const person = (look, x, y, z, ry) => { const P = X.makePerson(Object.assign(X.randLook(), look)); P.g.position.set(x, y, z); P.g.rotation.y = ry; V.S.add(P.g); return P };

  // ===================================================================== HÔTEL
  let HG = null, HK = '', SG = null, staff = [];
  function buildLobby(H) {
    if (HG && HK === H.n) return; if (HG) { V.S.remove(HG); for (const p of staff) V.S.remove(p.g) } staff = [];
    const G = new T.Group(); G.position.set(HO.x, 0, HO.z); V.S.add(G); HG = G; HK = H.n; const b = builder(G);
    b.B(26, .1, 18, K.marbleF(), 0, -.05, 0); b.B(26, .2, 18, K.cream(), 0, 6.1, 0);
    for (const [w, d, x, z] of [[26, .3, 0, -9], [26, .3, 0, 9], [.3, 18, -13, 0], [.3, 18, 13, 0]]) b.B(w, 6.2, d, K.wall(), x, 3.1, z);
    for (const [w, d, x, z] of [[26, .1, 0, -8.84], [26, .1, 0, 8.84]]) { b.B(w, .12, d, K.gold(), x, .12, z); b.B(w, .08, d, K.gold(), x, 5.9, z) }
    for (const [x, z] of [[-6, -3], [6, -3], [-6, 4], [6, 4]]) { b.C(.42, .42, 6, K.marble(), x, 3, z, 24); b.C(.55, .55, .3, K.gold(), x, .15, z, 24); b.C(.55, .55, .3, K.gold(), x, 5.85, z, 24) }
    // réception
    b.R(7, 1.15, 1, .08, K.woodD(), 0, .58, -6); b.R(7.3, .08, 1.2, .03, K.marble(), 0, 1.2, -6); b.B(7.1, .06, .06, K.gold(), 0, 1.0, -5.48);
    for (let k = 0; k < 3; k++) { b.B(.36, .26, .02, K.screen(), -2 + k * 2, 1.4, -6.2, 0, -.25); b.B(.05, .2, .05, K.black(), -2 + k * 2, 1.25, -6.25) } b.C(.06, .06, .02, K.gold(), 2.8, 1.25, -5.7); b.C(.04, .02, .05, K.gold(), 2.8, 1.29, -5.7);
    const sign = cv(1024, 256, (q, w, h) => { q.fillStyle = '#2a1d12'; q.fillRect(0, 0, w, h); q.strokeStyle = '#c9a54a'; q.lineWidth = 8; q.strokeRect(14, 14, w - 28, h - 28); q.fillStyle = '#e8cf8a'; let s = 70; q.font = `700 ${s}px Georgia, serif`; while (q.measureText(H.n).width > w - 80 && s > 28) { s -= 4; q.font = `700 ${s}px Georgia, serif` } q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(H.n, w / 2, h / 2 - 18); q.font = '40px Georgia, serif'; q.fillText('★'.repeat(H.st || 5), w / 2, h / 2 + 52) });
    b.one(new T.PlaneGeometry(9, 2.25), mat('hsign' + H.n, { map: sign, emissive: 0xffffff, emissiveMap: sign, emissiveIntensity: .25 }), 0, 3.2, -8.82);
    // lustre en cristal
    b.C(.02, .02, 1.2, K.gold(), 0, 5.4, 0, 8); b.S(.35, K.crystal(), 0, 4.6, 0); for (let r = 0; r < 3; r++) for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, rr = 1.4 - r * .4; b.S(.07, K.crystal(), Math.cos(a) * rr, 4.4 + r * .3, Math.sin(a) * rr) } for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; b.C(.03, .03, .2, K.glow(), Math.cos(a) * 1.1, 4.7, Math.sin(a) * 1.1, 8) }
    // grand tapis, salon, bar
    b.B(9, .02, 6, mat('rugH', { color: 0x6b1a24, roughness: 1 }), 0, .01, 1.5); b.B(8.6, .021, 5.6, mat('rugH2', { color: 0x8a2a34, roughness: 1 }), 0, .012, 1.5);
    sofa(b, -9, 2, Math.PI / 2, K.velvet()); sofa(b, -9, 5.4, Math.PI / 2, K.velvet()); b.R(1.2, .42, 2.2, .05, K.marble(), -7.6, .21, 3.7); for (let k = 0; k < 3; k++) b.B(.25, .02, .32, mat('mag' + k, { color: [0xd7263d, 0x111111, 0xc9a54a][k] }), -7.7, .43, 3 + k * .5, k * .4);
    b.R(1, .5, 1, .2, K.velvetR(), -6.3, .35, 2); b.R(1, .5, 1, .2, K.velvetR(), -6.3, .35, 5.4);
    b.R(5.5, 1.1, .9, .06, K.woodD(), 9, .55, 2, Math.PI / 2); b.R(5.7, .08, 1.1, .03, K.marble(), 9, 1.12, 2, Math.PI / 2); for (let k = 0; k < 4; k++) { b.C(.2, .2, .06, K.velvetR(), 8, .8, -.2 + k * 1.4); b.C(.04, .04, .75, K.gold(), 8, .38, -.2 + k * 1.4, 8) }
    for (let r = 0; r < 3; r++) { b.B(.4, .04, 5, K.glass(), 12.6, 1.5 + r * .6, 2); for (let k = 0; k < 14; k++) b.C(.04, .05, .28, mat('btl' + (k % 4), { color: [0x2a5a2a, 0x7a3b1a, 0xd9c27a, 0x1a1a3a][k % 4], roughness: .1, transparent: true, opacity: .85 }), 12.55, 1.67 + r * .6, -.2 + k * .32, 10) }
    b.B(.1, 2.4, 5.2, K.chrome(), 12.8, 2.2, 2);
    // ascenseurs dorés (mur de gauche)
    for (const z of [-4.5, -1.5]) { b.B(.15, 3.2, 2, K.gold(), -12.9, 1.6, z); b.B(.12, 2.8, .82, K.chrome(), -12.82, 1.4, z - .42); b.B(.12, 2.8, .82, K.chrome(), -12.82, 1.4, z + .42); b.B(.1, .3, .6, K.glow(), -12.85, 3.4, z) }
    for (const [x, z] of [[-12, 8], [12, 8], [-12, -8], [12, -8], [-3.6, -7.6], [3.6, -7.6]]) plant(b, x, z, 1.8);
    // portes d'entrée vitrées
    for (const x of [-1, 1]) { b.B(1.9, 3, .05, K.glass(), x * 1, 1.5, 8.84); b.B(.08, 3, .1, K.gold(), x * 2, 1.5, 8.84) } b.B(4.2, .1, .1, K.gold(), 0, 3.05, 8.84); b.B(5, .02, 2.2, mat('mat', { color: 0x2a1d12, roughness: 1 }), 0, .015, 7.6);
    b.done();
    for (const [x, z, n] of [[-6.6, 2.2, 1], [-6.6, 5, 1]]) { const L = new T.PointLight(0xffe2b0, 6, 8, 1.6); L.position.set(x, 2.5, z); G.add(L) } const L0 = new T.PointLight(0xfff0d8, 40, 26, 1.4); L0.position.set(0, 4.3, 0); G.add(L0); const L1 = new T.PointLight(0xfff0d8, 22, 18, 1.5); L1.position.set(0, 4, -5); G.add(L1);
    staff.push(person({ col: '#1b2233', shorts: '#1b2233' }, HO.x - 1.4, 0, HO.z - 7, 0), person({ col: '#1b2233', shorts: '#1b2233' }, HO.x + 1.4, 0, HO.z - 7, 0), person({ col: '#f2f2f2', shorts: '#111' }, HO.x + 10.6, 0, HO.z + 2, -Math.PI / 2), person({ col: '#6b1a24', shorts: '#111' }, HO.x + 4, 0, HO.z + 7.6, Math.PI));
    for (let k = 0; k < 4; k++) staff.push(person({}, HO.x - 9 + (k % 2) * 3, 0, HO.z + 6 - k * 1.3, Math.random() * 6));
  }
  function buildSuite(H) {
    if (SG) return; const G = new T.Group(); G.position.set(SU.x, 0, SU.z); V.S.add(G); SG = G; const b = builder(G);
    b.B(18, .1, 13, mat('parquet', { map: (() => { const t = cv(256, 256, (q, w, h) => { for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 32; x < w; x += 64) { q.fillStyle = `hsl(28,${35 + Math.random() * 10 | 0}%,${34 + Math.random() * 8 | 0}%)`; q.fillRect(x, y, 63, 15) } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(5, 4); return t })(), roughness: .4 }), 0, -.05, 0);
    b.B(18, .15, 13, K.cream(), 0, 3.6, 0); b.B(.3, 3.6, 13, K.wall(), -9, 1.8, 0); b.B(.3, 3.6, 13, K.wall(), 9, 1.8, 0); b.B(18, 3.6, .3, K.wall(), 0, 1.8, 6.5);
    // baie vitrée plein mur avec la ville
    const night = V.save.cal.t < 420 || V.save.cal.t > 1230, view = cv(1024, 384, (q, w, h) => { const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, night ? '#0a1230' : '#7fb6e8'); g.addColorStop(.75, night ? '#2b2348' : '#d6e8f6'); q.fillStyle = g; q.fillRect(0, 0, w, h);
      for (let k = 0; k < 70; k++) { const bw = 18 + Math.random() * 46, bh = 60 + Math.random() * 190, x = Math.random() * w; q.fillStyle = night ? '#141830' : '#8a96a8'; q.fillRect(x, h - bh, bw, bh); if (night) for (let y = h - bh + 6; y < h - 4; y += 10) for (let xx = x + 3; xx < x + bw - 3; xx += 8) if (Math.random() < .4) { q.fillStyle = '#ffd98a'; q.fillRect(xx, y, 4, 5) } } });
    b.one(new T.PlaneGeometry(26, 10), new T.MeshBasicMaterial({ map: view, fog: false }), 0, 3, -12);
    for (let x = -9; x <= 9; x += 3) b.B(.08, 3.6, .1, K.black(), x, 1.8, -6.45); b.B(18, .1, .12, K.black(), 0, 3.55, -6.45); b.B(18, 3.6, .04, K.glass(), 0, 1.8, -6.45);
    // lit king size + tête de lit capitonnée + chevets + lampes
    b.R(2.4, .45, 2.3, .05, K.woodD(), 2, .25, -3.4); b.R(2.3, .3, 2.2, .1, K.linen(), 2, .6, -3.35); b.R(2.34, .1, 1.3, .05, mat('plaid', { color: 0x1c2a4a, roughness: 1 }), 2, .78, -2.75); for (const dx of [-.55, .55]) b.R(.9, .2, .45, .1, K.linen(), 2 + dx, .85, -4.2);
    b.R(3, 1.6, .2, .08, K.velvet(), 2, 1.3, -4.6); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) b.S(.03, K.gold(), .9 + i * .75, 1.0 + j * .6, -4.48);
    for (const dx of [-1.9, 1.9]) { b.R(.6, .55, .5, .04, K.woodD(), 2 + dx, .28, -4.2); b.C(.05, .08, .4, K.gold(), 2 + dx, .75, -4.2, 10); b.C(.2, .16, .26, K.glow(), 2 + dx, 1.05, -4.2, 18) }
    // salon : canapé, table basse, TV, minibar, bureau
    sofa(b, -5, -1.5, 0, K.cream(), 2.6); b.R(1.4, .38, .8, .05, K.marble(), -5, .2, -.2); b.R(2.6, .6, .5, .04, K.woodD(), -5, .3, 2.6); b.B(2.4, 1.35, .05, K.black(), -5, 1.5, 2.85); b.B(2.3, 1.25, .02, K.screen(), -5, 1.5, 2.82, Math.PI);
    b.R(1, .9, .6, .04, K.woodD(), -8.2, .45, 4.8); b.B(.8, .02, .5, K.marble(), -8.2, .92, 4.8); for (let k = 0; k < 6; k++) b.C(.03, .035, .2, mat('mb' + (k % 3), { color: [0x2a5a2a, 0xd9c27a, 0x7a3b1a][k % 3], transparent: true, opacity: .9, roughness: .1 }), -8.5 + (k % 3) * .3, 1.03, 4.65 + Math.floor(k / 3) * .25, 10);
    // salle de bain ouverte : baignoire îlot, double vasque, miroir
    b.R(1.8, .6, .85, .25, K.white(), 6.6, .3, 2.4); b.R(1.6, .02, .65, .2, mat('eau', { color: 0x9fd6ee, transparent: true, opacity: .7, roughness: .02 }), 6.6, .55, 2.4); b.C(.02, .02, .9, K.chrome(), 7.55, .7, 2.4, 8);
    b.R(2.4, .85, .55, .04, K.woodD(), 6.6, .43, 6); b.R(2.5, .06, .6, .02, K.marble(), 6.6, .88, 6); for (const dx of [-.6, .6]) { b.C(.2, .15, .1, K.white(), 6.6 + dx, .96, 6); b.C(.015, .015, .25, K.chrome(), 6.6 + dx, 1.05, 6.18, 8) } b.B(2.2, 1.1, .03, mat('mirH', { color: 0xdfe9ef, metalness: 1, roughness: .03 }), 6.6, 1.75, 6.32);
    plant(b, -8.3, -5.6, 1.6); plant(b, 8.3, -5.6, 1.6); b.B(6, .02, 4, mat('rugS', { color: 0xd9cdb6, roughness: 1 }), 2, .01, -2.6);
    b.done(); const L = new T.PointLight(0xffe9cc, 22, 16, 1.5); L.position.set(0, 3, 0); G.add(L); const L2 = new T.PointLight(0xffe2b0, 8, 7, 1.6); L2.position.set(2, 1.4, -4); G.add(L2);
  }
  function lobbyRoom(H) { return { id: 'hotel', o: HO, b: [-12.6, 12.6, -8.6, 8.5], cam: [-12.8, 12.8, -8.8, 8.8], cy: 5.6, name: '🏨 ' + H.n, solids: [{ x0: -3.6, x1: 3.6, z0: -6.6, z1: -5.4 }, { x0: 8.4, x1: 9.6, z0: -.8, z1: 4.8 }, { x0: -10, x1: -8.5, z0: .6, z1: 6.8 }],
    spots: [{ x: 0, z: -4.6, r: 1.8, kind: 'hotel', a: 'rec', ic: '🛎️ Réception' }, { x: 7.6, z: 2, r: 1.7, kind: 'hotel', a: 'bar', ic: '🍸 Bar de l\'hôtel' }, { x: -11.6, z: -3, r: 2.2, kind: 'hotel', a: 'lift', ic: '🛗 Ascenseur' }, { x: -7.2, z: 3.7, r: 1.6, kind: 'hotel', a: 'sit', ic: '🛋️ S\'installer au salon' }, { x: 0, z: 8, r: 1.6, kind: 'hotel', a: 'out', ic: '🚪 Sortir' }] } }
  function suiteRoom(H) { return { id: 'suite', o: SU, b: [-8.6, 8.6, -6.1, 6.1], cam: [-8.8, 8.8, -6.3, 6.3], cy: 3.2, name: '🛏️ Ta suite · ' + H.n, solids: [{ x0: .8, x1: 3.2, z0: -4.7, z1: -2.2 }, { x0: 5.7, x1: 7.5, z0: 1.9, z1: 2.9 }],
    spots: [{ x: 2, z: -1.6, r: 1.6, kind: 'hotel', a: 'sleep', ic: '😴 Dormir' }, { x: -0.3, z: -4.2, r: 1.2, kind: 'hotel', a: 'rs', ic: '☎️ Room service' }, { x: -8.2, z: 4.1, r: 1.3, kind: 'hotel', a: 'mini', ic: '🧊 Minibar' }, { x: 6.6, z: 1.3, r: 1.4, kind: 'hotel', a: 'bath', ic: '🛁 Bain' }, { x: -5, z: .6, r: 1.6, kind: 'hotel', a: 'tv', ic: '📺 Télé' }, { x: 0, z: 5.6, r: 1.6, kind: 'hotel', a: 'down', ic: '🛗 Redescendre au hall' }] } }
  let cur = null;
  function enter(s) {
    const H = s.hotel; cur = H; buildLobby(H); X.closePanel(); if (V.driving) X.exitCar(); V.outPos = { x: s.x, z: s.z }; V.inside = true; V.room = lobbyRoom(H); X.roomVis();
    V.me.g.position.set(HO.x, 0, HO.z + 7); V.yaw = Math.PI; V.me.g.rotation.y = Math.PI; V.cam.position.set(HO.x, 2.4, HO.z + 9.5);
    const b = booked(); X.toastV(`🏨 ${H.n} ${'★'.repeat(H.st || 5)}${b ? ' · ta chambre est réservée, prends l\'ascenseur' : ' · la réception est au fond'}`);
  }
  const booked = () => { const B = V.save.hotel; return B && cur && B.n === cur.n && B.d >= V.save.cal.d ? B : null };
  function toSuite() { buildSuite(cur); X.fadeV(() => { V.room = suiteRoom(cur); X.roomVis(); V.me.g.position.set(SU.x, 0, SU.z + 4.5); V.yaw = Math.PI; V.me.g.rotation.y = Math.PI; V.cam.position.set(SU.x, 2.2, SU.z + 6.2); X.toastV(`🛏️ ${booked() ? booked().t : 'Ta suite'} · lit king size, vue sur la ville`) }) }
  function toLobby() { X.fadeV(() => { V.room = lobbyRoom(cur); X.roomVis(); V.me.g.position.set(HO.x - 10.8, 0, HO.z - 3); V.yaw = -Math.PI / 2; V.me.g.rotation.y = Math.PI / 2 }) }
  function exit() { V.inside = false; V.room = null; V.seated = null; X.roomVis(); const o = V.outPos || { x: 0, z: 0 }; V.me.g.position.set(o.x, 0, o.z); V.yaw = Math.PI; V.cam.position.set(o.x, 4, o.z + 8) }
  function act(s) {
    const H = cur, P = H.p || 450, a = s.a;
    if (a === 'out') return X.fadeV(() => exit());
    if (a === 'down') return toLobby();
    if (a === 'rec') { const B = booked(); if (B) return X.panel(`<h2>🛎️ Réception</h2><p>« Bonsoir ${V.save.name || ''} ! Votre <b>${B.t}</b> vous attend, chambre ${B.no}. »</p><button class="big" data-v="go">🛗 Monter dans ma chambre</button><button class="big sec" data-v="out">🧾 Faire mon check-out</button><button class="big sec" data-v="x">Merci</button>`, v => { X.closePanel(); if (v === 'go') toSuite(); if (v === 'out') { V.save.hotel = null; X.save(); X.toastV('🧾 Check-out fait · merci de votre visite') } });
      const R = [['Chambre Deluxe', P], ['Suite Junior', Math.round(P * 2.2)], ['Suite Prestige vue panoramique', Math.round(P * 4)], ['Suite Présidentielle', Math.round(P * 9)]];
      return X.panel(`<h2>🛎️ ${H.n}</h2><p>« Bonsoir et bienvenue ! Vous désirez une chambre ? »</p><div class="grid">${R.map(([n, p], i) => `<button class="it" data-v="${i}">${['🛏️', '🛋️', '🌃', '👑'][i]} ${n}<br><small>${fmt(p)} / nuit</small></button>`).join('')}</div><p style="opacity:.8">Petit-déjeuner, spa et room service inclus.</p><button class="big sec" data-v="x">Non merci</button>`,
        v => { if (v === 'x') return X.closePanel(); const [n, p] = R[+v]; X.closePanel(); X.panel(`<h2>${n}</h2><p>${fmt(p)} la nuit. Combien de nuits ?</p><div class="grid">${[1, 2, 3, 7].map(k => `<button class="it" data-v="${k}">${k} nuit${k > 1 ? 's' : ''}<br><small>${fmt(p * k)}</small></button>`).join('')}</div>`, k => { if (!X.pay(p * +k, 'hôtel')) return; X.closePanel(); V.save.hotel = { n: H.n, t: n, d: V.save.cal.d + +k - 1, no: (+v + 3) * 100 + ((Math.random() * 40) | 0) + 1, city: X.cityId() }; X.save(); X.toastV(`🔑 Voici votre carte, chambre ${V.save.hotel.no} · ascenseur à gauche`); toSuite() }) });
    }
    if (a === 'lift') { if (booked()) return toSuite(); return X.toastV('🛎️ Passe d\'abord à la réception pour prendre une chambre') }
    if (a === 'bar') return X.panel(`<h2>🍸 Bar de l'hôtel</h2><div class="grid">${[['🍹 Mocktail maison', 14, 1], ['🧃 Jus de fruits pressés', 9, 2], ['☕ Café et mignardises', 8, 1], ['🥤 Soda', 7, 0]].map(([n, p, f], i) => `<button class="it" data-v="${i}">${n}<br><small>${fmt(p)}</small></button>`).join('')}</div><button class="big sec" data-v="x">Plus tard</button>`,
      v => { if (v === 'x') return X.closePanel(); const L = [['🍹 Mocktail maison', 14, 1], ['🧃 Jus de fruits pressés', 9, 2], ['☕ Café et mignardises', 8, 1], ['🥤 Soda', 7, 0]][+v]; if (!X.pay(L[1], 'bar')) return; X.closePanel(); X.advance(20, true); X.toastV(L[0] + ' · au calme au bar 🎹') });
    if (a === 'sit') { V.me.g.position.set(HO.x - 9.05, -.05, HO.z + 2); V.me.g.rotation.y = Math.PI / 2; V.yaw = Math.PI / 2; V.seated = { y: -.05, t: 0 }; return X.toastV('🛋️ Installé au salon · bouge pour te lever') }
    if (a === 'sleep') return X.panel(`<h2>😴 Ton lit king size</h2><p>Il est ${X.hm(V.save.cal.t)}.</p><button class="big" data-v="n">🌙 Dormir jusqu'à demain</button><button class="big sec" data-v="s">💤 Sieste (1 h)</button><button class="big sec" data-v="x">Pas maintenant</button>`, v => { X.closePanel(); if (v === 'x') return;
      V.me.g.position.set(SU.x + 2, .62, SU.z - 3.4); V.me.g.rotation.y = 0; V.seated = { y: .62, t: 0, lie: 1 }; X.blackout(v === 'n' ? '🌙 Bonne nuit dans ta suite…' : '💤 …', 2200, () => { if (v === 'n') { X.sleep(); V.save.forme = Math.min(100, (V.save.forme || 0) + 10); X.toastV('☀️ Réveil dans ta suite · petit-déj servi en chambre 🥐') } else { X.advance(60, true); V.save.forme = Math.min(100, (V.save.forme || 0) + 8) } X.save(); X.hud() }) });
    if (a === 'rs') return X.panel(`<h2>☎️ Room service</h2><div class="grid">${RS.map(([n, p, f], i) => `<button class="it" data-v="${i}">${n}<br><small>${fmt(p)} · forme +${f}</small></button>`).join('')}</div><button class="big sec" data-v="x">Raccrocher</button>`, v => { if (v === 'x') return X.closePanel(); const [n, p, f] = RS[+v]; if (!X.pay(p, 'room service')) return; X.closePanel(); X.toastV('🛎️ « On vous monte ça tout de suite »'); X.blackout('🔔 Toc toc… room service !', 1800, () => { X.advance(30, true); V.save.forme = Math.min(100, (V.save.forme || 0) + f); X.save(); X.hud(); X.toastV(n + ' 😋 forme +' + f + ' %') }) });
    if (a === 'mini') { X.advance(5, true); return X.toastV('🧊 Une bouteille d\'eau fraîche du minibar 💧') }
    if (a === 'bath') return X.blackout('🛁 Un bon bain chaud…', 2000, () => { X.advance(30, true); V.save.forme = Math.min(100, (V.save.forme || 0) + 6); X.save(); X.hud(); X.toastV('🛁 Détendu · forme +6 %') });
    if (a === 'tv') { X.advance(30, true); return X.toastV('📺 Les résumés de la journée de championnat') }
  }
  const RS = [['🥐 Petit-déjeuner continental', 38, 7], ['🍝 Pâtes à la truffe', 45, 8], ['🥩 Filet de bœuf, légumes', 62, 10], ['🥗 Salade César au poulet', 32, 8], ['🍓 Fruits frais et yaourt', 22, 5], ['🍫 Fondant au chocolat', 18, 2]];

  // ===================================================================== RESTAURANT
  let RG = null, RK = '', waiter = null, chef = null, plates = [], tables = [], guests = [];
  const MENU = {
    'Entrées': [['Salade César', 13, 3], ['Burrata, tomates anciennes', 15, 3], ['Soupe à l\'oignon gratinée', 10, 3], ['Tartare de saumon', 16, 4], ['Œufs mimosa', 9, 2]],
    'Plats': [['Entrecôte, frites maison', 28, 6], ['Pavé de saumon, riz basmati', 24, 9], ['Burger du chef', 19, 4], ['Risotto à la truffe', 26, 6], ['Poulet rôti, purée', 21, 7], ['Pâtes fraîches au pesto', 17, 6]],
    'Desserts': [['Fondant au chocolat', 9, 1], ['Tiramisu', 9, 1], ['Crème brûlée', 8, 1], ['Salade de fruits frais', 7, 3]],
    'Boissons': [['Eau minérale', 4, 1], ['Coca-Cola', 5, 0], ['Jus d\'orange pressé', 6, 2], ['Thé glacé maison', 5, 1], ['Café', 3, 0]]
  };
  function buildResto(Rs) {
    if (RG && RK === Rs.n) return; if (RG) V.S.remove(RG); for (const p of [waiter, chef].concat(guests)) if (p) V.S.remove(p.g); guests = [];
    const G = new T.Group(); G.position.set(RO.x, 0, RO.z); V.S.add(G); RG = G; RK = Rs.n; const b = builder(G); tables = [];
    b.B(18, .1, 14, mat('parqR', { map: (() => { const t = cv(256, 256, (q, w, h) => { for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 32; x < w; x += 64) { q.fillStyle = `hsl(25,${30 + Math.random() * 12 | 0}%,${22 + Math.random() * 8 | 0}%)`; q.fillRect(x, y, 63, 15) } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(5, 4); return t })(), roughness: .45 }), 0, -.05, 0);
    b.B(18, .15, 14, mat('ceilR', { color: 0x2a1d14, roughness: .8 }), 0, 4, 0); const wm = mat('wallR', { color: 0x3a2418, roughness: .8 }); b.B(.3, 4, 14, wm, -9, 2, 0); b.B(.3, 4, 14, wm, 9, 2, 0); b.B(18, 4, .3, wm, 0, 2, -7); b.B(18, 4, .3, wm, 0, 2, 7);
    b.B(18, 1.1, .05, K.woodD(), 0, .55, -6.84); b.B(.05, 1.1, 14, K.woodD(), -8.84, .55, 0); b.B(.05, 1.1, 14, K.woodD(), 8.84, .55, 0);
    for (let k = 0; k < 6; k++) { b.B(1.4, 1, .05, K.gold(), -7.6 + k * 3, 2.4, -6.82); b.B(1.3, .9, .03, mat('art' + (k % 3), { color: [0x6b1a24, 0x1c2a4a, 0x2e5d3b][k % 3], roughness: .9 }), -7.6 + k * 3, 2.4, -6.8) }
    // cuisine ouverte au fond (passe), bar, nom du resto
    b.R(7, 1.1, .8, .05, K.marble(), 4.5, .55, -5.6); b.B(7, .05, .5, K.chrome(), 4.5, 1.75, -5.7); for (let k = 0; k < 5; k++) b.C(.13, .13, .02, K.glow(), 2 + k * 1.2, 1.7, -5.7, 14);
    const sign = cv(1024, 160, (q, w, h) => { q.fillStyle = 'rgba(0,0,0,0)'; q.clearRect(0, 0, w, h); q.fillStyle = '#e8cf8a'; let s = 72; q.font = `italic 700 ${s}px Georgia, serif`; while (q.measureText(Rs.n).width > w - 40 && s > 26) { s -= 4; q.font = `italic 700 ${s}px Georgia, serif` } q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(Rs.n, w / 2, h / 2) });
    b.one(new T.PlaneGeometry(6.4, 1), new T.MeshBasicMaterial({ map: sign, transparent: true }), -3.5, 3.2, -6.8);
    for (let i = 0; i < 6; i++) { const x = -5.6 + (i % 3) * 4.4, z = -1.6 + Math.floor(i / 3) * 4; tables.push({ x, z });
      b.C(.6, .6, .04, K.linen(), x, .78, z, 28); b.C(.62, .66, .3, K.linen(), x, .62, z, 28); b.C(.05, .05, .5, K.black(), x, .3, z, 10); b.C(.3, .3, .03, K.black(), x, .02, z, 18);
      b.C(.03, .03, .12, K.white(), x, .86, z, 10); b.C(.012, .012, .03, K.candle(), x, .94, z, 8);
      for (const s of [-1, 1]) { const cx = x + s * .82; b.R(.46, .07, .46, .03, K.velvetR(), cx, .47, z); b.R(.07, .6, .46, .03, K.woodD(), cx + s * .21, .78, z); for (const o of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) b.B(.035, .45, .035, K.woodD(), cx + o[0], .22, z + o[1]);
        b.C(.11, .11, .01, K.white(), x + s * .34, .805, z, 20); b.C(.03, .02, .1, K.glass(), x + s * .34, .86, z + .22, 10) } }
    for (const [x, z] of [[-8.2, 6.2], [8.2, 6.2], [-8.2, -6.2]]) plant(b, x, z, 1.5);
    for (let k = 0; k < 6; k++) { b.C(.02, .02, .9, K.black(), -5.6 + (k % 3) * 4.4, 3.5, -1.6 + Math.floor(k / 3) * 4, 6); b.C(.16, .26, .22, K.glow(), -5.6 + (k % 3) * 4.4, 2.95, -1.6 + Math.floor(k / 3) * 4, 14) }
    b.done(); for (const t of tables) { const L = new T.PointLight(0xffc98a, 3.5, 5, 1.8); L.position.set(t.x, 1.4, t.z); G.add(L) } const L0 = new T.PointLight(0xffe0b0, 14, 18, 1.5); L0.position.set(0, 3.2, 0); G.add(L0);
    waiter = person({ col: '#111111', shorts: '#111111' }, RO.x + 6, 0, RO.z + 5.6, Math.PI); chef = person({ col: '#f8f8f8', shorts: '#222' }, RO.x + 4.5, 0, RO.z - 6.3, 0);
    for (const t of tables.slice(1, 4)) for (const s of [-1, 1]) if (Math.random() < .8) { const P = person({}, RO.x + t.x + s * .82, -.05, RO.z + t.z, s > 0 ? -Math.PI / 2 : Math.PI / 2); try { X.animate(P, 0, .2); X.seatPose(P) } catch (e) {} guests.push(P) }
  }
  let R = null;   // état du repas
  function restoRoom(Rs) { return { id: 'resto', o: RO, b: [-8.6, 8.6, -6.6, 6.6], cam: [-8.8, 8.8, -6.8, 6.8], cy: 3.7, name: '🍽️ ' + Rs.n, solids: tables.map(t => ({ x0: t.x - .62, x1: t.x + .62, z0: t.z - .62, z1: t.z + .62 })).concat([{ x0: 1, x1: 8, z0: -6.1, z1: -5.2 }]), spots: [{ x: 0, z: 6, r: 1.6, kind: 'resto', a: 'out', ic: '🚪 Sortir' }] } }
  function enterResto(s) {
    const Rs = s.resto; buildResto(Rs); X.closePanel(); if (V.driving) X.exitCar(); V.outPos = { x: s.x, z: s.z }; V.inside = true; V.room = restoRoom(Rs); X.roomVis(); clearPlates();
    V.me.g.position.set(RO.x, 0, RO.z + 5.6); V.yaw = Math.PI; V.me.g.rotation.y = Math.PI; V.cam.position.set(RO.x, 2.3, RO.z + 7.5); R = { Rs, st: 'accueil', t: 0, tab: tables[0] };
    waiter.g.position.set(RO.x + 1.3, 0, RO.z + 4.8); waiter.g.rotation.y = Math.atan2(-1.3, .8);
    setTimeout(() => X.panel(`<h2>🍽️ ${Rs.n}</h2><p>Le maître d'hôtel : « Bonsoir ! Vous avez réservé ? Une table pour combien de personnes ? »</p><button class="big" data-v="1">🙋 Une table pour moi</button>${(V.save.friends || []).length ? '<button class="big sec" data-v="p">👥 Avec mes potes</button>' : ''}<button class="big sec" data-v="x">Je repasserai</button>`,
      v => { X.closePanel(); if (v === 'x') return; R.potes = v === 'p'; seat() }), 600);
  }
  function seat() {
    const t = R.tab; V.me.g.position.set(RO.x + t.x - .82, -.05, RO.z + t.z); V.me.g.rotation.y = Math.PI / 2; V.yaw = Math.PI / 2; V.seated = { y: -.05, t: 0 }; V.pitch = .25;
    if (R.potes) { const f = (V.save.friends || [])[0]; const P = person({}, RO.x + t.x + .82, -.05, RO.z + t.z, -Math.PI / 2); try { X.animate(P, 0, .2); X.seatPose(P) } catch (e) {} guests.push(P); X.toastV('👥 ' + (f ? f.n : 'Ton pote') + ' s\'assoit en face de toi') }
    R.st = 'carte'; walkTo(t.x + .2, t.z + .9, () => menuCard());
  }
  function walkTo(x, z, cb) { R.walk = { x: RO.x + x, z: RO.z + z, cb, t0: performance.now() } }
  function menuCard(sel) {
    sel = sel || R.sel || {}; R.sel = sel; let tot = 0; for (const k in sel) tot += MENU[k][sel[k]][1] * (R.potes ? 2 : 1);
    X.panel(`<h2>📜 La carte · ${R.Rs.n}</h2><p>Le serveur : « Voici la carte. Je vous laisse choisir. »</p>${Object.entries(MENU).map(([k, L]) => `<h3 style="margin:10px 0 4px">${k}</h3><div class="grid">${L.map(([n, p], i) => `<button class="it ${sel[k] === i ? 'on' : ''}" data-v="${k}|${i}">${n}<br><small>${fmt(p)}</small></button>`).join('')}</div>`).join('')}
      <button class="big" data-v="go">✅ Commander${tot ? ' · ' + fmt(tot) : ''}</button><button class="big sec" data-v="x">Finalement je pars</button>`,
      v => { if (v === 'x') { X.closePanel(); return leaveTable() } if (v === 'go') { if (!Object.keys(sel).length) return X.toastV('📜 Choisis au moins un plat'); X.closePanel(); return order() } const [k, i] = v.split('|'); if (sel[k] === +i) delete sel[k]; else sel[k] = +i; menuCard(sel) });
  }
  function order() {
    const L = Object.entries(R.sel).map(([k, i]) => MENU[k][i][0]); X.toastV('🧑‍🍳 « Très bon choix. » · ' + L.join(', ')); R.st = 'cuisine';
    walkTo(4.5, -4.6, () => { setTimeout(() => { if (!R) return; R.st = 'service'; X.toastV('🔔 Le chef envoie vos assiettes'); walkTo(R.tab.x + .2, R.tab.z + .9, () => serve()) }, 5000) });
  }
  function serve() {
    const t = R.tab, cols = { 'Entrées': 0x7fae4f, 'Plats': 0xa0522d, 'Desserts': 0x3b1f12, 'Boissons': 0xff9a1f };
    let k = 0; for (const s of R.potes ? [-1, 1] : [-1]) for (const cat in R.sel) { const isD = cat === 'Boissons', m = new T.Mesh(isD ? new T.CylinderGeometry(.035, .03, .12, 12) : new T.CylinderGeometry(.13, .09, .04, 18), new T.MeshStandardMaterial({ color: isD ? cols[cat] : 0xffffff, roughness: .3, transparent: isD, opacity: isD ? .85 : 1 }));
      m.position.set(RO.x + t.x + s * .32 + (isD ? 0 : (k % 2) * .05), isD ? .87 : .83, RO.z + t.z + (isD ? .25 : -.2 + (k % 3) * .2)); V.S.add(m); plates.push(m);
      if (!isD) { const f = new T.Mesh(new T.SphereGeometry(.07, 12, 8), new T.MeshStandardMaterial({ color: cols[cat], roughness: .7 })); f.scale.y = .5; f.position.set(m.position.x, .86, m.position.z); V.S.add(f); plates.push(f) } k++ }
    walkTo(6, 5.6, null);
    X.panel(`<h2>🍽️ Bon appétit !</h2><p>« Et voilà. Bonne dégustation ! »</p><button class="big" data-v="eat">😋 Manger</button>`, () => { X.closePanel(); X.blackout('🍽️ Tu te régales…', 2200, () => { let f = 0; for (const k2 in R.sel) f += MENU[k2][R.sel[k2]][2]; X.advance(50, true); V.save.forme = Math.min(100, (V.save.forme || 0) + f); X.save(); X.hud(); for (const p of plates) p.scale.multiplyScalar(.6); X.toastV(`😋 Délicieux · forme +${f} %`); setTimeout(() => bill(), 900) }) });
  }
  function bill() {
    let tot = 0; const n = R.potes ? 2 : 1; const L = Object.entries(R.sel).map(([k, i]) => { const [nm, p] = MENU[k][i]; tot += p * n; return `${nm}${n > 1 ? ' ×2' : ''} ……… ${fmt(p * n)}` });
    X.panel(`<h2>🧾 L'addition</h2><p style="font-family:Georgia,serif">${L.join('<br>')}<br><b>Total : ${fmt(tot)}</b></p><button class="big" data-v="pay">💳 Payer (+ pourboire 10 %)</button><button class="big sec" data-v="p2">💳 Payer sans pourboire</button>`,
      v => { const t = v === 'pay' ? Math.round(tot * 1.1) : tot; if (!X.pay(t, 'restaurant')) return; X.closePanel(); X.toastV(v === 'pay' ? '🙏 « Merci beaucoup, à très bientôt ! »' : '« Merci, bonne soirée »'); leaveTable() });
  }
  function clearPlates() { for (const p of plates) V.S.remove(p); plates = [] }
  function leaveTable() { clearPlates(); V.seated = null; V.me.g.position.y = 0; if (R) { V.me.g.position.set(RO.x + R.tab.x - 1.5, 0, RO.z + R.tab.z + 1) } if (R && R.potes) { const P = guests.pop(); if (P) V.S.remove(P.g) } R = null; if (waiter) waiter.g.position.set(RO.x + 6, 0, RO.z + 5.6) }
  function exitResto() { leaveTable(); exit() }
  function actResto(s) { if (s.a === 'out') return X.fadeV(() => exitResto()) }

  // ===================================================================== chaque image
  function tick(dt) {
    const id = V.inside && V.room ? V.room.id : null;
    if (HG) HG.visible = id === 'hotel'; if (SG) SG.visible = id === 'suite'; if (RG) RG.visible = id === 'resto';
    for (const p of staff) { p.g.visible = id === 'hotel'; if (id === 'hotel') try { X.animate(p, 0, dt) } catch (e) {} }
    for (const p of guests) p.g.visible = id === 'resto'; if (waiter) waiter.g.visible = id === 'resto'; if (chef) chef.g.visible = id === 'resto';
    if (id === 'resto') { if (chef) try { X.animate(chef, 0, dt); chef.g.rotation.y = Math.sin(performance.now() / 900) * .6 } catch (e) {}
      if (R && R.walk && waiter) { const W = R.walk, g = waiter.g.position, dx = W.x - g.x, dz = W.z - g.z, d = Math.hypot(dx, dz); if (performance.now() - W.t0 > 7000) { g.x = W.x; g.z = W.z } if (d > .08 && performance.now() - W.t0 <= 7000) { const s = Math.min(d, 2.2 * dt); g.x += dx / d * s; g.z += dz / d * s; waiter.g.rotation.y = Math.atan2(dx, dz); X.animate(waiter, 1.6, dt) } else { X.animate(waiter, 0, dt); const cb = W.cb; R.walk = null; if (R.tab) waiter.g.rotation.y = Math.atan2(RO.x + R.tab.x - g.x, RO.z + R.tab.z - g.z); cb && cb() } }
      else if (waiter) try { X.animate(waiter, 0, dt) } catch (e) {} }
  }
  function act2(s) { return s.kind === 'resto' ? actResto(s) : act(s) }
  function forceExit() { const id = V.room && V.room.id; if (id === 'resto') return exitResto(); exit() }
  return { enter, enterResto, act: act2, tick, forceExit };
}

// les hôtels et restos de chaque ville : [nom, étoiles, couleur façade, couleur texte, prix de la nuit]
export const HOTELS = {
  lyon: [['InterContinental Lyon – Hôtel Dieu', 5, '#1a1a1a', '#e8cf8a', 520], ['Villa Florentine', 5, '#3b2a1a', '#e8cf8a', 480], ['Cour des Loges', 5, '#2a1d12', '#e8cf8a', 450], ['Sofitel Lyon Bellecour', 5, '#14213d', '#ffffff', 390], ['Manoir des Brotteaux', 5, '#1f3a2a', '#e8cf8a', 610]],
  marseille: [['InterContinental Marseille – Hôtel Dieu', 5, '#1a1a1a', '#e8cf8a', 540], ['Sofitel Marseille Vieux-Port', 5, '#14213d', '#ffffff', 380], ['Le Petit Nice Passedat', 5, '#f2f2f2', '#1a3a5a', 790], ['Les Bords de Mer', 4, '#1a3a5a', '#ffffff', 320], ['Manoir de la Corniche', 5, '#1f3a2a', '#e8cf8a', 650]],
  paris: [['InterContinental Paris Le Grand', 5, '#1a1a1a', '#e8cf8a', 690], ['Ritz Paris', 5, '#2a1d12', '#e8cf8a', 1450], ['Le Bristol Paris', 5, '#14213d', '#e8cf8a', 1300], ['Four Seasons George V', 5, '#1a1a1a', '#ffffff', 1600], ['Shangri-La Paris', 5, '#3b2a1a', '#e8cf8a', 1250]],
  madrid: [['InterContinental Madrid', 5, '#1a1a1a', '#e8cf8a', 420], ['Four Seasons Madrid', 5, '#1a1a1a', '#ffffff', 890], ['Mandarin Oriental Ritz', 5, '#2a1d12', '#e8cf8a', 980]],
  barcelone: [['InterContinental Barcelona', 5, '#1a1a1a', '#e8cf8a', 430], ['Hotel Arts Barcelona', 5, '#14213d', '#ffffff', 620], ['Mandarin Oriental Barcelona', 5, '#2a1d12', '#e8cf8a', 760]],
  londres: [['InterContinental London Park Lane', 5, '#1a1a1a', '#e8cf8a', 650], ['The Ritz London', 5, '#2a1d12', '#e8cf8a', 1200], ['The Savoy', 5, '#14213d', '#e8cf8a', 980]],
  def: [['InterContinental', 5, '#1a1a1a', '#e8cf8a', 450], ['Grand Hôtel', 5, '#2a1d12', '#e8cf8a', 380], ['Le Manoir', 5, '#1f3a2a', '#e8cf8a', 520]]
};
export const RESTOS = {
  lyon: [['Brasserie Georges'], ['Le Bouchon des Filles'], ['Les Terrasses de Lyon']], marseille: [['Chez Fonfon'], ['Le Miramar'], ['La Mère Buonavia']],
  paris: [['Le Train Bleu'], ['Ladurée Champs-Élysées'], ['Le Fouquet\'s']], madrid: [['Sobrino de Botín'], ['Casa Lucio']], barcelone: [['El Nacional'], ['7 Portes']], londres: [['The Ivy'], ['Dishoom']], def: [['La Brasserie'], ['Le Bistrot du Port']]
};
