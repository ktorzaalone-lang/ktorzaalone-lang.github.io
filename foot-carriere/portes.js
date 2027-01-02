// ============================================================================
// 🚪 PORTES & APPARTEMENTS — chaque immeuble de la vraie ville a sa vraie porte
// (encadrement en pierre, deux battants en bois, imposte vitrée, marche, poignées),
// elle s'ouvre toute seule quand tu t'approches et tu entres en marchant dedans :
// hall de l'immeuble (boîtes aux lettres, escalier) → palier → appartement meublé
// (salon, cuisine ouverte, chambre, salle de bain, vraies baies vitrées).
// Aucun bouton « Entrer » : on passe la porte, c'est tout.
// ============================================================================
import { cellInst } from './ville_reelle.js';
let T, X;   // THREE et le contexte du jeu (V, toastV, fadeV, makePerson, randLook, roomVis, inBuilding, inside)

// ---------------------------------------------------------------- textures dessinées (une fois)
const TX = {};
function ctex(key, w, h, f, rx = 1, ry = 1) {
  if (TX[key]) return TX[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return TX[key] = t;
}
const grain = (q, w, h, n, a) => { for (let i = 0; i < n; i++) { q.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; q.fillRect(Math.random() * w, Math.random() * h, 2, 2) } };
const hex = c => '#' + c.toString(16).padStart(6, '0');
function woodTex(key, base) { return ctex(key, 256, 512, (q, w, h) => { q.fillStyle = base; q.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { q.strokeStyle = `rgba(0,0,0,${Math.random() * .12})`; q.lineWidth = 1 + Math.random() * 2; q.beginPath(); const x = Math.random() * w; q.moveTo(x, 0); q.bezierCurveTo(x + 8, h / 3, x - 8, h * 2 / 3, x + 3, h); q.stroke() } grain(q, w, h, 2000, .05) }) }
function doorTex() { return ctex('door', 256, 512, (q, w, h) => { q.fillStyle = '#4a2f1d'; q.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { q.strokeStyle = `rgba(0,0,0,${Math.random() * .16})`; q.beginPath(); const x = Math.random() * w; q.moveTo(x, 0); q.lineTo(x + Math.random() * 6 - 3, h); q.stroke() }
  const pan = (x, y, ww, hh) => { q.fillStyle = 'rgba(0,0,0,.28)'; q.fillRect(x, y, ww, hh); q.fillStyle = 'rgba(255,255,255,.07)'; q.fillRect(x + 6, y + 6, ww - 12, hh - 12); q.strokeStyle = 'rgba(0,0,0,.45)'; q.lineWidth = 3; q.strokeRect(x + 10, y + 10, ww - 20, hh - 20) };
  pan(26, 30, w - 52, 200); pan(26, 260, w - 52, 220); q.fillStyle = 'rgba(0,0,0,.5)'; q.fillRect(0, 0, 6, h); q.fillRect(w - 6, 0, 6, h) }) }
function stoneTex() { return ctex('stone', 256, 256, (q, w, h) => { q.fillStyle = '#d8ccb6'; q.fillRect(0, 0, w, h); grain(q, w, h, 6000, .08); q.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < h; y += 64) q.fillRect(0, y, w, 2) }) }
function fabricTex(key, col) { return ctex('fab' + key, 128, 128, (q, w, h) => { q.fillStyle = col; q.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { q.fillStyle = `rgba(0,0,0,${.04 + (y % 4 ? .03 : 0)})`; q.fillRect(0, y, w, 1) } for (let x = 0; x < w; x += 2) { q.fillStyle = 'rgba(255,255,255,.035)'; q.fillRect(x, 0, 1, h) } grain(q, w, h, 1500, .05) }, 3, 3) }
function parquetTex(key, base) { return ctex('pq' + key, 512, 512, (q, w, h) => { q.fillStyle = base; q.fillRect(0, 0, w, h); const L = 128, H = 32;   // chevrons (point de Hongrie simplifié)
  for (let r = -2; r < 20; r++) for (let k = 0; k < 6; k++) { q.save(); q.translate(k * 90, r * 32); q.rotate((k % 2 ? 1 : -1) * Math.PI / 4); const g = 18 + Math.random() * 20; q.fillStyle = `hsl(28,${35 + Math.random() * 15}%,${g + 22}%)`; q.fillRect(0, 0, L, H - 2); q.strokeStyle = 'rgba(0,0,0,.3)'; q.strokeRect(0, 0, L, H - 2); q.restore() } grain(q, w, h, 4000, .05) }, 2, 2) }
function tileTex(key, a, b, n = 8) { return ctex('tl' + key, 256, 256, (q, w, h) => { const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { q.fillStyle = (i + j) % 2 ? a : b; q.fillRect(i * s, j * s, s, s) } q.strokeStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i <= n; i++) { q.beginPath(); q.moveTo(i * s, 0); q.lineTo(i * s, h); q.moveTo(0, i * s); q.lineTo(w, i * s); q.stroke() } grain(q, w, h, 1500, .04) }, 3, 3) }
function viewTex(seed) { return ctex('view' + seed, 1024, 512, (q, w, h) => {   // ce qu'on voit par la fenêtre : ciel + immeubles d'en face
  const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6fa8dc'); g.addColorStop(.6, '#cfe2f3'); g.addColorStop(1, '#e8eef2'); q.fillStyle = g; q.fillRect(0, 0, w, h);
  let x = 0, r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  while (x < w) { const bw = 120 + rnd() * 160, bh = h * (.45 + rnd() * .35), y = h - bh; q.fillStyle = ['#e9dfcf', '#efe6d6', '#ddd2c0', '#f3ebde'][(rnd() * 4) | 0]; q.fillRect(x, y, bw, bh); q.fillStyle = '#5a6670'; q.fillRect(x, y - 16, bw, 18);
    for (let fy = y + 26; fy < h - 30; fy += 54) for (let fx = x + 14; fx < x + bw - 26; fx += 38) { q.fillStyle = '#3c4a55'; q.fillRect(fx, fy, 20, 34); q.fillStyle = 'rgba(255,255,255,.25)'; q.fillRect(fx + 2, fy + 2, 6, 30); q.fillStyle = '#2b2b2b'; q.fillRect(fx - 3, fy + 34, 26, 3) } x += bw + 4 } }) }
function artTex(seed) { return ctex('art' + seed, 256, 192, (q, w, h) => { const P = [['#e76f51', '#2a9d8f', '#e9c46a', '#264653'], ['#1d3557', '#a8dadc', '#e63946', '#f1faee'], ['#606c38', '#dda15e', '#fefae0', '#283618']][seed % 3]; q.fillStyle = P[3]; q.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { q.fillStyle = P[i % 3]; q.globalAlpha = .85; q.beginPath(); q.arc(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 0, 7); q.fill() } q.globalAlpha = 1 }) }
function tvTex() { return ctex('tv', 512, 288, (q, w, h) => { q.fillStyle = '#2f8a3c'; q.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#2a7d36' : '#33933f'; q.fillRect(i * w / 8, 0, w / 8, h) } q.strokeStyle = '#fff'; q.lineWidth = 3; q.strokeRect(20, 20, w - 40, h - 40); q.beginPath(); q.moveTo(w / 2, 20); q.lineTo(w / 2, h - 20); q.stroke(); q.beginPath(); q.arc(w / 2, h / 2, 40, 0, 7); q.stroke(); q.fillStyle = 'rgba(0,0,0,.6)'; q.fillRect(14, 14, 150, 30); q.fillStyle = '#fff'; q.font = '800 18px Arial'; q.fillText('OL 2 - 1 PSG  67\'', 22, 36) }) }

// ---------------------------------------------------------------- géométries arrondies (rien de carré ni de « pixel » sur les meubles)
function rbox(w, h, d, r = .05, seg = 3) {
  r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001); const s = new T.Shape(), x = -w / 2 + r, y = -d / 2 + r, W = w - 2 * r, D = d - 2 * r;
  s.moveTo(x, y); s.lineTo(x + W, y); s.lineTo(x + W, y + D); s.lineTo(x, y + D); s.lineTo(x, y);
  const g = new T.ExtrudeGeometry(s, { depth: h - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: seg, curveSegments: 4 }); g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + r, 0); g.computeVertexNormals();
  // UV planes en mètres pour que les tissus ne s'étirent pas
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); uv.setXY(i, ay > .6 ? p.getX(i) : ax > .6 ? p.getZ(i) : p.getX(i), ay > .6 ? p.getZ(i) : p.getY(i)) }
  return g;
}

// ---------------------------------------------------------------- 1) les portes des immeubles
const DW = 2.0, DH = 2.95;
export function makeDoors(t, ctx) {
  T = t; X = ctx; const V = X.V, R = X.R || V.real; if (!R) return null;
  const spots = V.spots || [], list = [];
  for (const P of R.polys) {
    if (P.water || P.fill) continue; const A = (P.x1 - P.x0) * (P.z1 - P.z0); if (A < 45 || A > 9000) continue;
    let best = null, bs = 0;
    for (let i = 0; i < P.pts.length - 1; i++) {
      const [ax, az] = P.pts[i], [bx, bz] = P.pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 3.4) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L; let nx = uz, nz = -ux; const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      if (X.inside(P.pts, mx + nx * .6, mz + nz * .6)) { nx = -nx; nz = -nz }
      // la porte donne sur la rue : devant, il faut au moins 14 m de vide (pas une cour intérieure)
      let ok = true; for (const dd of [1.5, 4, 8, 14]) if (X.inBuilding(R, mx + nx * dd, mz + nz * dd)) { ok = false; break } if (!ok) continue;
      if (L > bs) { bs = L; best = { x: mx, z: mz, nx, nz, ux, uz, P } }
    }
    if (!best) continue;
    if (spots.some(s => Math.hypot(s.x - best.x, s.z - best.z) < 9)) continue;   // déjà une vraie entrée (magasin, maison, coéquipier…)
    if (list.some(d => Math.hypot(d.x - best.x, d.z - best.z) < 6)) continue;
    best.id = P.id || (Math.round(best.x * 7 + best.z * 13) >>> 0); list.push(best);
  }
  for (const d of V.extraDoors || []) list.push(d);   // maisons du quartier pavillonnaire
  if (!list.length) return null;
  // instances : encadrement pierre, battants bois, imposte vitrée, marche, poignées laiton, numéro
  const stone = new T.MeshStandardMaterial({ map: stoneTex(), roughness: .85 }), wood = new T.MeshStandardMaterial({ map: doorTex(), roughness: .55 }), brass = new T.MeshStandardMaterial({ color: 0xc9a54a, metalness: .9, roughness: .25 }), glass = new T.MeshStandardMaterial({ color: 0x9fc3d2, roughness: .05, metalness: .6, emissive: 0x2a2416, emissiveIntensity: .6 }), step = new T.MeshStandardMaterial({ color: 0xbfb6a6, roughness: .9 });
  const merge = parts => { const out = []; for (const [g, x, y, z] of parts) { g.translate(x, y, z); out.push(g.index ? g.toNonIndexed() : g) } let n = 0; for (const g of out) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0; for (const g of out) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count } const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('uv', new T.BufferAttribute(uv, 2)); return G };
  const B = (w, h, d) => new T.BoxGeometry(w, h, d);
  const gFrame = merge([[B(.32, DH + .35, .3), -DW / 2 - .16, (DH + .35) / 2, .1], [B(.32, DH + .35, .3), DW / 2 + .16, (DH + .35) / 2, .1], [B(DW + .9, .42, .34), 0, DH + .5, .12], [B(DW + 1.1, .1, .4), 0, DH + .75, .14]]);
  const gLeaves = merge([[B(DW / 2 - .02, DH - .75, .07), -DW / 4, (DH - .75) / 2, .06], [B(DW / 2 - .02, DH - .75, .07), DW / 4, (DH - .75) / 2, .06]]);
  const gGlass = merge([[B(DW - .04, .66, .04), 0, DH - .38, .06], [B(.05, .66, .06), -.35, DH - .38, .08], [B(.05, .66, .06), .35, DH - .38, .08]]);
  const gStep = merge([[B(DW + 1.1, .16, .7), 0, .08, .4]]), gBrass = merge([[B(.05, .34, .06), -.12, 1.15, .14], [B(.05, .34, .06), .12, 1.15, .14], [B(.24, .16, .02), 0, DH - .05, .12]]);
  const M = new T.Matrix4(), Q = new T.Quaternion(), S1 = new T.Vector3(1, 1, 1), Z = new T.Vector3(1e-4, 1e-4, 1e-4), Y = new T.Vector3(0, 1, 0);
  list.forEach(d => { d.ry = Math.atan2(d.nx, d.nz); Q.setFromAxisAngle(Y, d.ry); M.compose(new T.Vector3(d.x, 0, d.z), Q, new T.Vector3(d.sx || 1, d.sy || 1, 1)); d.M = M.clone() });
  // 📱 portes découpées en cases : seules celles proches et devant la caméra sont dessinées
  const mk = (g, m) => cellInst(T, X.W, g, m, list.length, i => list[i].M, { cast: true, far: 220 });
  const I = { frame: mk(gFrame, stone), leaves: mk(gLeaves, wood), glass: mk(gGlass, glass), step: mk(gStep, step), brass: mk(gBrass, brass) };
  const setLeaf = (i, m) => { const L = I.leaves, im = L.parts[L.map[i * 2]]; im.setMatrixAt(L.map[i * 2 + 1], m); im.instanceMatrix.needsUpdate = true };
  // la porte qui s'ouvre vraiment (on remplace l'instance de la porte la plus proche par deux battants sur gonds)
  const live = new T.Group(), hL = new T.Group(), hR = new T.Group(), half = DW / 2 - .02;
  const leaf = sx => { const g = new T.Group(), m = new T.Mesh(B(half, DH - .75, .07), wood); m.position.set(sx * half / 2, (DH - .75) / 2, 0); m.castShadow = true; g.add(m); const b = new T.Mesh(B(.05, .34, .06), brass); b.position.set(sx * (half - .12), 1.15, .05); g.add(b); return g };
  const lL = leaf(1), lR = leaf(-1); hL.position.set(-DW / 2, 0, .06); hR.position.set(DW / 2, 0, .06); hL.add(lL); hR.add(lR); live.add(hL, hR); live.visible = false; X.W.add(live);
  const dark = new T.Mesh(new T.PlaneGeometry(DW, DH - .75), new T.MeshBasicMaterial({ color: 0x1a140e })); dark.position.set(0, (DH - .75) / 2, .02); live.add(dark);   // l'intérieur sombre du hall derrière
  let cur = -1, open = 0;
  const D = {
    list, enter: d => enterBuilding(d), tick(dt) {
      const V = X.V; if (V.inside || V.driving) { if (cur >= 0) { setLeaf(cur, list[cur].M); cur = -1; live.visible = false } return }
      const p = V.me.g.position; let bi = -1, bd = 6;
      for (let i = 0; i < list.length; i++) { const d = list[i], dx = p.x - d.x, dz = p.z - d.z; if (Math.abs(dx) > 6 || Math.abs(dz) > 6) continue; const dd = Math.hypot(dx, dz); if (dd < bd) { bd = dd; bi = i } }
      if (bi !== cur) { if (cur >= 0) { setLeaf(cur, list[cur].M) } cur = bi; open = 0; if (cur >= 0) { const d = list[cur]; M.compose(new T.Vector3(d.x, 0, d.z), Q.setFromAxisAngle(Y, d.ry), Z); setLeaf(cur, M); live.position.set(d.x, 0, d.z); live.rotation.y = d.ry; live.scale.set(d.sx || 1, d.sy || 1, 1) } live.visible = cur >= 0 }
      if (cur < 0) return; const d = list[cur], front = (p.x - d.x) * d.nx + (p.z - d.z) * d.nz, side = Math.abs((p.x - d.x) * d.nz - (p.z - d.z) * d.nx);
      const want = bd < 3.2 && front > -.2 && side < 2.2 ? 1 : 0; open += (want - open) * Math.min(1, dt * 4); hL.rotation.y = -open * 1.45; hR.rotation.y = open * 1.45;
      // on entre en passant la porte (face à elle, battants ouverts)
      const f = V.me.g.rotation.y, face = -(Math.sin(f) * d.nx + Math.cos(f) * d.nz);
      if (open > .7 && front < (d.reach || .95) && side < DW * (d.sx || 1) / 2 + .1 && face > .4 && !V.enterBusy && !V.taxi && !V.driving && !V.fly && !V.ride) { V.enterBusy = true; X.fadeV(() => { enterBuilding(d); V.enterBusy = false }) }
    }
  };
  return D;
}

// ---------------------------------------------------------------- 2) l'intérieur : hall → palier → appartement
const AP = { x: 15000, z: 0 };
const PAL = [   // mur, sol, canapé, accent
  { wall: 0xf3efe7, floor: '#8a5a36', sofa: '#3e4a5c', acc: 0xc9a54a, rug: '#b5523b' }, { wall: 0xe9eef0, floor: '#a87a52', sofa: '#7a7f78', acc: 0x2f6f6a, rug: '#2f4f6f' },
  { wall: 0xf5ebe0, floor: '#6b4428', sofa: '#9c5a3c', acc: 0x1f2a36, rug: '#d9c7a3' }, { wall: 0xeef0ea, floor: '#b08a62', sofa: '#2e5a46', acc: 0xb87333, rug: '#8c2f39' },
  { wall: 0xf0e6ea, floor: '#7d5235', sofa: '#d8d2c6', acc: 0x5a3e85, rug: '#5a6b7d' }, { wall: 0xe7e3dc, floor: '#94643f', sofa: '#1f2328', acc: 0xd04a2a, rug: '#c9b28a' }];
const WALK = [   // zones où l'on marche (repère local de l'appartement)
  [-6.6, .55, -4.55, 4.55], [1.45, 6.6, -4.55, .55], [1.45, 6.6, 1.45, 4.55], [.5, 1.5, -3.05, -1.75], [.5, 1.5, 2.45, 3.55], [-2.5, 2.6, 5.45, 7.6], [-1.55, -.45, 4.4, 5.6],
  [26.4, 33.6, -3.6, 5.6], [29.1, 30.9, 5.4, 6.4]];
const NAMES_AP = ['Appartement 1er droite', 'Appartement 2e gauche', 'Appartement 3e droite', 'Appartement 4e gauche', 'Appartement 5e', 'Appartement 2e droite'];
let G = null, solids = [], seats = [], prev = { x: 0, z: 0 }, resid = [], brk = [], debris = [];
function enterBuilding(d) {
  const V = X.V; buildApart(d); V.inside = true; V.apDoor = d;
  V.room = { id: 'appart', o: AP, b: [-7, 34, -5, 8], cam: [26.3, 33.7, -3.7, 5.7], cy: 3.35, spots: [], solids: [], name: '🏢 Hall de l\'immeuble', custom: walkClamp };
  if (d.house) { V.apName = 'Maison'; V.me.g.position.set(AP.x - 1, 0, AP.z + 4); V.me.g.rotation.y = Math.PI; V.yaw = Math.PI; V.cam.position.set(AP.x - 1, 2, AP.z + 4.4); prev = { x: -1, z: 4 }; X.roomVis(); return X.toastV('🏡 Les propriétaires t\'ouvrent : « Entre, bienvenue chez nous ! »') }
  V.me.g.position.set(AP.x + 30, 0, AP.z + 4.8); V.me.g.rotation.y = Math.PI; V.yaw = Math.PI; V.cam.position.set(AP.x + 30, 2, AP.z + 5.5); prev = { x: 30, z: 4.8 }; X.roomVis();
  X.toastV('🏢 Tu es dans le hall · l\'escalier mène aux appartements');
}
function inRect(x, z, r, m = 0) { return x > r[0] - m && x < r[1] + m && z > r[2] - m && z < r[3] + m }
function walkClamp(p) {
  const lx = p.x - AP.x, lz = p.z - AP.z; let ok = WALK.some(r => inRect(lx, lz, r)); if (ok) for (const b of solids) if (lx > b[0] - .3 && lx < b[1] + .3 && lz > b[2] - .3 && lz < b[3] + .3) { ok = false; break }
  if (ok) { prev = { x: lx, z: lz }; return } p.x = AP.x + prev.x; p.z = AP.z + prev.z;
}

// 👊 tout casser dans l'appartement : la télé se fissure, les meubles tombent, ça vole en morceaux
export function apSmash(V2) {
  const V = X.V, p = V.me.g.position, lx = p.x - AP.x, lz = p.z - AP.z, f = V.me.g.rotation.y, fx = lx + Math.sin(f) * .9, fz = lz + Math.cos(f) * .9;
  let best = null, bd = 1.5; for (const b of brk) { if (b.dead) continue; const d = Math.hypot(b.x - fx, b.z - fz); if (d < bd) { bd = d; best = b } } if (!best) return false;
  best.hp--; const mat = new T.MeshStandardMaterial({ color: best.kind === 'plante' ? 0x3f7a33 : best.kind === 'tv' ? 0x111111 : 0x8a6a4a, roughness: .7 });
  for (let i = 0; i < (best.hp > 0 ? 6 : 16); i++) { const m = new T.Mesh(new T.BoxGeometry(.05 + Math.random() * .08, .05 + Math.random() * .08, .05 + Math.random() * .08), i % 3 ? mat : new T.MeshStandardMaterial({ color: 0xdfe8ee, transparent: true, opacity: .7 })); m.position.set(best.x, .6 + Math.random() * .7, best.z); G.add(m); debris.push({ m, v: new T.Vector3((Math.random() - .5) * 4 + Math.sin(f) * 2, 2 + Math.random() * 3, (Math.random() - .5) * 4 + Math.cos(f) * 2), t: 0 }) }
  if (best.kind === 'tv') { best.g.traverse(o => { if (o.name === 'screen') o.material = new T.MeshBasicMaterial({ map: crackTex() }) }) }
  if (best.hp <= 0) { best.dead = true; best.fall = { t: 0, ax: Math.random() < .5 ? 'x' : 'z', s: Math.random() < .5 ? -1 : 1, dx: Math.sin(f) * .6, dz: Math.cos(f) * .6 } }
  return { kind: best.kind, broke: best.hp <= 0 };
}
function crackTex() { return ctex('crack', 256, 144, (q, w, h) => { q.fillStyle = '#05070a'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(220,230,240,.85)'; q.lineWidth = 1.5; for (let k = 0; k < 14; k++) { q.beginPath(); let x = w * .45, y = h * .5; q.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (Math.random() - .5) * 60; y += (Math.random() - .5) * 40; q.lineTo(x, y) } q.stroke() } }) }
function physTick(dt) {
  for (const d of debris) { if (d.t > 4) continue; d.t += dt; d.v.y -= 9.8 * dt; d.m.position.addScaledVector(d.v, dt); if (d.m.position.y < .03) { d.m.position.y = .03; d.v.y *= -.3; d.v.x *= .6; d.v.z *= .6 } d.m.rotation.x += d.v.z * dt * 3; d.m.rotation.z -= d.v.x * dt * 3 }
  for (const b of brk) if (b.fall && b.fall.t < 1) { const F = b.fall; F.t = Math.min(1, F.t + dt * 2.2); const e = F.t * F.t; b.g.rotation[F.ax] = F.s * e * 1.5; b.g.position.x = AP.x * 0 + b.x + F.dx * e; b.g.position.z = b.z + F.dz * e; b.g.position.y = -e * .1 }
}
export function apTick(dt) {
  const V = X && X.V; if (!V || !V.inside || !V.room || V.room.id !== 'appart') return; try { physTick(dt) } catch (e) {} const p = V.me.g.position, lx = p.x - AP.x, lz = p.z - AP.z;
  // caméra : elle reste dans la pièce où tu es (jamais derrière un mur)
  const zone = lx > 20 ? [26.3, 33.7, -3.7, 6.3] : lz > 5 ? [-2.7, 2.7, 4.2, 7.8] : lx < 1 ? [-6.8, .8, -4.8, 4.8] : lz < 1 ? [1.2, 6.8, -4.8, .8] : [1.2, 6.8, 1.2, 4.8]; V.room.cam = zone;
  V.room.name = lx > 20 ? '🏢 Hall de l\'immeuble' : lz > 5 ? '🚪 Palier' : '🏠 ' + (V.apName || 'Appartement');
  if (V.apBusy) return;
  if (V.apDoor && V.apDoor.house && lz > 5.2) return go(() => exitBuilding());
  if (lx > 20 && lz > 6.1 && Math.abs(lx - 30) < 1) return go(() => exitBuilding());
  if (lx > 31.3 && lz < .3) return go(() => { p.set(AP.x + 0, 0, AP.z + 7.1); prev = { x: 0, z: 7.1 }; V.yaw = Math.PI; V.me.g.rotation.y = Math.PI; X.toastV('🚶 Tu montes au palier · la porte de l\'appartement est ouverte') });
  if (lx > 2.1 && lz > 5.4 && lx < 2.7) return go(() => { p.set(AP.x + 28.5, 0, AP.z + 1); prev = { x: 28.5, z: 1 }; X.toastV('🚶 Tu redescends dans le hall') });
  // les habitants viennent te voir
  for (const r of resid) { const g = r.P.g, d = Math.hypot(g.position.x - p.x, g.position.z - p.z); if (!r.hi && d < 3) { r.hi = 1; X.toastV(r.say) } g.rotation.y += (Math.atan2(p.x - g.position.x, p.z - g.position.z) - g.rotation.y) * Math.min(1, dt * 2); if (X.animate) X.animate(r.P, 0, dt) }
  // s'asseoir : tu t'approches du canapé et tu restes immobile
  const mv = Math.hypot(V.joy.x, V.joy.z) > .1; for (const s of seats) { const d = Math.hypot(lx - s.x, lz - s.z); if (d < 1.05 && !V.seated && !mv) { s.t = (s.t || 0) + dt; if (s.t > .8) { s.t = 0; p.set(AP.x + s.x, -.04, AP.z + s.z); V.me.g.rotation.y = s.ry; V.yaw = s.ry; V.seated = { y: -.04, t: 0 }; X.toastV('🛋️ Assis · bouge le joystick pour te lever') } } else s.t = 0 }
}
function go(fn) { const V = X.V; V.apBusy = true; X.fadeV(() => { fn(); V.apBusy = false }) }
export function exitBuilding() { const V = X.V, d = V.apDoor; V.inside = false; V.room = null; V.me.g.position.set(d.x + d.nx * 2.2, 0, d.z + d.nz * 2.2); const a = Math.atan2(d.nx, d.nz); V.me.g.rotation.y = a; V.yaw = a; X.roomVis() }

function buildApart(d) {
  const V = X.V; if (G) { V.S.remove(G); G.traverse(o => { if (o.geometry) o.geometry.dispose() }) } for (const r of resid) V.S.remove(r.P.g); resid = []; solids = []; seats = []; brk = []; debris = [];
  G = new T.Group(); G.position.set(AP.x, 0, AP.z); V.S.add(G); V.apG = G; const h = (d.id >>> 0) || 1, pal = PAL[h % PAL.length]; V.apName = NAMES_AP[h % NAMES_AP.length];
  const M = o => new T.MeshStandardMaterial(o), add = (g, m, x, y, z, ry = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; G.add(o); return o };
  const cap = (x, z, kind, fn, hp = 1) => { const n0 = G.children.length; fn(); const g = new T.Group(); g.position.set(x, 0, z); for (const k of G.children.slice(n0)) { G.remove(k); k.position.x -= x; k.position.z -= z; g.add(k) } G.add(g); brk.push({ g, x, z, kind, hp }) };
  const box = (w, h2, dd, m, x, y, z, ry) => add(new T.BoxGeometry(w, h2, dd), m, x, y, z, ry), rb = (w, h2, dd, r, m, x, y, z, ry) => add(rbox(w, h2, dd, r), m, x, y, z, ry), sol = (x0, x1, z0, z1) => solids.push([x0, x1, z0, z1]);
  const wallM = M({ color: pal.wall, roughness: .92, side: T.DoubleSide }), base = M({ color: 0xffffff, roughness: .5 }), ceil = M({ color: 0xfbfaf7, roughness: 1, side: T.DoubleSide });
  const floorM = M({ map: parquetTex(h % 3, pal.floor), roughness: .55 }), H = 3.2;
  // --- murs avec ouvertures (segments) : f(x0,z0,x1,z1, trous [[a,b,haut]])
  const wall = (x0, z0, x1, z1, holes = [], m = wallM) => { const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, ry = Math.atan2(-uz, ux); let a = 0; const hs = holes.slice().sort((p, q) => p[0] - q[0]).concat([[L, L, 0]]);
    for (const [s, e, top, bot = 0] of hs) { if (s > a + .01) { const w = s - a, cx = x0 + ux * (a + w / 2), cz = z0 + uz * (a + w / 2); box(w, H, .14, m, cx, H / 2, cz, ry); box(w, .12, .03, base, cx - uz * .085, .06, cz + ux * .085, ry); box(w, .12, .03, base, cx + uz * .085, .06, cz - ux * .085, ry) }
      if (e > s) { const w = e - s, cx = x0 + ux * (s + w / 2), cz = z0 + uz * (s + w / 2); if (top < H) box(w, H - top, .14, m, cx, (H + top) / 2, cz, ry); if (bot > 0) box(w, bot, .14, m, cx, bot / 2, cz, ry) } a = Math.max(a, e) } };
  // --- appartement : sol, plafond, murs
  const fl = new T.Mesh(new T.PlaneGeometry(14, 10).rotateX(-Math.PI / 2), floorM); fl.receiveShadow = true; G.add(fl); const cl = new T.Mesh(new T.PlaneGeometry(14.2, 10.2).rotateX(Math.PI / 2), ceil); cl.position.y = H; G.add(cl);
  const sdbFloor = new T.Mesh(new T.PlaneGeometry(5.6, 3.6).rotateX(-Math.PI / 2), M({ map: tileTex('sdb', '#e9eef0', '#d5dde2', 10), roughness: .3 })); sdbFloor.position.set(4, .005, 3); G.add(sdbFloor);
  // façade : grandes baies vitrées (vraies vitres, menuiseries noires, vue sur la rue d'en face)
  const view = new T.MeshBasicMaterial({ map: viewTex(h % 7 + 1) }), vw = new T.Mesh(new T.PlaneGeometry(30, 12), view); vw.position.set(0, 2.5, -11); G.add(vw); const vw2 = new T.Mesh(new T.PlaneGeometry(22, 12), view); vw2.position.set(-13, 2.5, 0); vw2.rotation.y = Math.PI / 2; G.add(vw2);
  wall(-7, -5, 7, -5, [[1.5, 5.5, 2.7, .4], [9, 12.6, 2.7, .4]]); wall(-7, 5, -7, -5, [[5.4, 8.6, 2.7, .4]]); wall(7, -5, 7, 5); wall(-7, 5, 7, 5, [[5.45, 6.55, 2.3]]);
  const alu = M({ color: 0x1d1f22, metalness: .6, roughness: .35 }), gl = M({ color: 0xcfe6f0, transparent: true, opacity: .16, roughness: .02, metalness: .2 });
  const bay = (cx, cz, w, ry) => { const g = new T.Group(); g.position.set(cx, 0, cz); g.rotation.y = ry; G.add(g); const b = (ww, hh, dd, m, x, y) => { const o = new T.Mesh(new T.BoxGeometry(ww, hh, dd), m); o.position.set(x, y, 0); g.add(o) };
    b(w, 2.3, .02, gl, 0, 1.55); b(w + .08, .07, .1, alu, 0, .4); b(w + .08, .07, .1, alu, 0, 2.7); b(.07, 2.3, .1, alu, -w / 2, 1.55); b(.07, 2.3, .1, alu, w / 2, 1.55); b(.05, 2.3, .09, alu, 0, 1.55); b(w + .3, .05, .32, M({ color: 0xe8e4dc }), 0, .38);
    for (const s of [-1, 1]) { const c = new T.Mesh(new T.CylinderGeometry(.09, .09, 2.7, 10, 1, true), M({ color: 0xf1ece2, roughness: 1, side: T.DoubleSide })); c.scale.set(1.6, 1, .5); c.position.set(s * (w / 2 + .3), 1.5, .25); g.add(c) } };
  bay(-3.5, -5, 4, 0); bay(3.8, -5, 3.6, 0); bay(-7, -2, 3.2, Math.PI / 2);
  // cloisons : salon | chambre (porte), salon | salle de bain (porte), chambre | salle de bain
  wall(1, -5, 1, 5, [[1.95, 3.25, 2.2], [7.45, 8.55, 2.2]]); wall(1, 1, 7, 1);
  const dFrame = M({ color: 0xffffff, roughness: .4 }), dLeaf = M({ map: woodTex('int', '#e9e4da'), roughness: .5 });
  const inDoor = (x, z, ry, ang) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g); const l = new T.Mesh(new T.BoxGeometry(1, 2.15, .04), dLeaf); l.position.set(.5, 1.08, 0); const hg = new T.Group(); hg.position.x = -.55; hg.rotation.y = ang; hg.add(l); g.add(hg); const k = new T.Mesh(new T.SphereGeometry(.035), M({ color: 0xb0b4b8, metalness: .9, roughness: .2 })); k.position.set(.9, 1.02, .05); l.add(k) };
  inDoor(1, -2.4, Math.PI / 2, -1.3); inDoor(1, 3, Math.PI / 2, 1.3);
  // --- SALON : canapé moelleux, table basse, tapis, meuble télé, bibliothèque, plantes, tableau, suspension
  const fab = M({ map: fabricTex(h % 6, pal.sofa), roughness: .95 }), fab2 = M({ map: fabricTex('c' + h % 6, pal.sofa), roughness: .95, color: 0xe8e8e8 }), leg = M({ color: 0x2a221c, roughness: .5 });
  const sofa = (cx, cz, ry) => { const g = new T.Group(); g.position.set(cx, 0, cz); g.rotation.y = ry; G.add(g); const a = (geo, m, x, y, z, rx = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; g.add(o) };
    a(rbox(2.5, .3, .95, .06), fab, 0, .27, 0); for (const k of [-1, 0, 1]) { a(rbox(.76, .17, .78, .07), fab2, k * .78, .5, .06); a(rbox(.76, .52, .22, .09), fab2, k * .78, .78, -.33, -.18) } a(rbox(2.5, .5, .2, .06), fab, 0, .6, -.42);
    for (const s of [-1, 1]) a(rbox(.22, .58, .95, .08), fab, s * 1.36, .43, 0); for (const [x, z] of [[-1.3, -.38], [1.3, -.38], [-1.3, .38], [1.3, .38]]) { const l = new T.Mesh(new T.CylinderGeometry(.025, .02, .12, 10), leg); l.position.set(x, .06, z); g.add(l) }
    for (const s of [-1, 1]) a(rbox(.42, .38, .14, .06), M({ map: fabricTex('k' + (h + s), hex(pal.acc)), roughness: .9 }), s * .95, .72, -.18, -.3);
    for (const k of [-1, 0, 1]) seats.push({ x: cx + Math.cos(ry) * k * .78 + Math.sin(ry) * .1, z: cz - Math.sin(ry) * k * .78 + Math.cos(ry) * .1, ry }) };
  sofa(-3.7, .35, Math.PI / 2); sol(-4.2, -3.55, -.95, 1.65);
  const rug = new T.Mesh(new T.PlaneGeometry(3.2, 2.2).rotateX(-Math.PI / 2), M({ map: ctex('rug' + h % 6, 256, 192, (q, w, hh) => { q.fillStyle = pal.rug; q.fillRect(0, 0, w, hh); q.strokeStyle = 'rgba(255,255,255,.55)'; q.lineWidth = 6; q.strokeRect(14, 14, w - 28, hh - 28); q.lineWidth = 2; q.strokeRect(26, 26, w - 52, hh - 52); grain(q, w, hh, 3000, .12) }), roughness: 1 })); rug.position.set(-2.1, .01, .35); rug.rotation.y = Math.PI / 2; G.add(rug);
  const oak = M({ map: woodTex('oak', '#a8784e'), roughness: .45 }); cap(-2.1, .35, 'table', () => { rb(.7, .06, 1.3, .03, oak, -2.1, .42, .35); for (const [x, z] of [[-.27, -.55], [.27, -.55], [-.27, .55], [.27, .55]]) add(new T.CylinderGeometry(.025, .025, .4, 10), leg, -2.1 + x, .2, .35 + z); add(new T.CylinderGeometry(.09, .07, .14, 16), M({ color: 0xe8e2d8, roughness: .3 }), -2.1, .52, .05); add(new T.BoxGeometry(.22, .03, .3), M({ color: 0x1b2a4a }), -2.05, .465, .65) }); sol(-2.5, -1.7, -.35, 1.05);
  rb(2.4, .5, .45, .03, oak, .7, .25, .35, Math.PI / 2); sol(.45, 1, -.9, 1.6); cap(.85, .35, 'tv', () => { box(1.9, 1.1, .05, M({ color: 0x0b0b0c, roughness: .2, metalness: .5 }), .86, 1.3, .35, Math.PI / 2); const sc = new T.Mesh(new T.PlaneGeometry(1.84, 1.04), new T.MeshBasicMaterial({ map: tvTex() })); sc.position.set(.83, 1.3, .35); sc.rotation.y = -Math.PI / 2; sc.name = 'screen'; G.add(sc) }, 2);
  // bibliothèque + livres
  rb(.4, 2.2, 1.8, .02, oak, -6.75, 1.1, 3.3, 0); sol(-7, -6.4, 2.3, 4.3); for (let r = 0; r < 5; r++) { box(.36, .03, 1.76, oak, -6.68, .25 + r * .45, 3.3); for (let k = 0; k < 11; k++) { const bh = .26 + ((h + r * 7 + k * 3) % 5) * .025; box(.24, bh, .1 + ((k + r) % 3) * .02, M({ color: [0x8c2f39, 0x2f4f6f, 0xd9c7a3, 0x3a5a40, 0x1f1f1f, 0xb87333][(k + r + h) % 6], roughness: .8 }), -6.66, .28 + r * .45 + bh / 2, 2.55 + k * .14) } }
  const plant = (x, z, s = 1) => cap(x, z, 'plante', () => plant0(x, z, s)), plant0 = (x, z, s = 1) => { add(new T.CylinderGeometry(.22 * s, .16 * s, .45 * s, 18), M({ color: 0xe9e4da, roughness: .6 }), x, .22 * s, z); for (let k = 0; k < 7; k++) { const l = add(new T.SphereGeometry(.22 * s, 12, 8), M({ color: 0x3f7a33, roughness: .8 }), x + Math.cos(k) * .18 * s, (.7 + (k % 3) * .22) * s, z + Math.sin(k) * .18 * s); l.scale.set(.6, 1.3, .35); l.rotation.set(k * .4, k, .3) } sol(x - .3, x + .3, z - .3, z + .3) };
  plant(-6.3, -4.4); plant(.3, -4.4, .8); plant(-1.1, -4.4, .7);
  const art = new T.Mesh(new T.PlaneGeometry(1.4, 1.0), M({ map: artTex(h % 3) })); art.position.set(-6.9, 1.9, 1.2); art.rotation.y = Math.PI / 2; G.add(art); box(1.5, 1.1, .03, M({ color: 0x1b1b1b }), -6.92, 1.9, 1.2, Math.PI / 2);
  const lamp = (x, z, y = H) => { add(new T.CylinderGeometry(.006, .006, .7, 4), M({ color: 0x222222 }), x, y - .35, z); const s = add(new T.SphereGeometry(.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M({ color: pal.acc, metalness: .4, roughness: .35, side: T.DoubleSide }), x, y - .7, z); s.rotation.x = Math.PI; add(new T.SphereGeometry(.06), M({ color: 0xfff3d6, emissive: 0xffe2a8, emissiveIntensity: 2 }), x, y - .74, z); const L = new T.PointLight(0xffe7c2, 14, 9, 1.6); L.position.set(x, y - .9, z); G.add(L) };
  lamp(-2.6, .35); lamp(4, -2); lamp(4, 3, H); lamp(-1.4, 3.1);
  // cuisine ouverte (coin du salon) : plan de travail, éviers, plaques, frigo, meubles hauts, îlot + tabourets
  const white = M({ color: 0xf4f3ef, roughness: .35 }), work = M({ color: 0x2b2d30, roughness: .25, metalness: .2 }), steel = M({ color: 0xc8ccd0, metalness: .9, roughness: .25 });
  for (let k = 0; k < 4; k++) { rb(.6, .86, .6, .015, white, -.1 - k * .62, .43, 4.6) } box(2.6, .04, .66, work, -1.05, .88, 4.6); sol(-2.4, .3, 4.25, 5); add(new T.BoxGeometry(.5, .02, .38), steel, -.4, .905, 4.6); box(.56, .012, .5, M({ color: 0x0a0a0a, roughness: .1 }), -1.8, .905, 4.6);
  for (let k = 0; k < 4; k++) rb(.6, .7, .35, .015, white, -.1 - k * .62, 2.15, 4.78); rb(.7, 2.0, .65, .03, steel, .2, 1, 4.6); sol(-.2, .6, 4.2, 5);
  rb(1.8, .9, .8, .03, oak, -1.4, .45, 3.1); box(1.9, .04, .9, work, -1.4, .92, 3.1); sol(-2.35, -.45, 2.65, 3.55); for (const x of [-2, -1.4, -.8]) cap(x, 2.45, 'tabouret', () => { add(new T.CylinderGeometry(.17, .17, .05, 20), M({ color: 0x1b1b1b, roughness: .5 }), x, .68, 2.45); add(new T.CylinderGeometry(.02, .02, .66, 8), steel, x, .33, 2.45) })
  // --- PIÈCE DU FOND : selon l'appartement, une chambre, un bureau gaming, une salle de sport ou une chambre d'enfant
  const ROOM = d.house ? 0 : (h >>> 3) % 4;
  if (ROOM === 0) {
  const duvet = M({ map: fabricTex('d' + h % 6, '#f4f1ea'), roughness: 1 }), head = M({ map: fabricTex('h' + h % 6, pal.sofa), roughness: .95 });
  rb(1.7, .3, 2.1, .04, oak, 4.2, .2, -3.4); rb(1.6, .22, 2.0, .08, M({ color: 0xffffff, roughness: 1 }), 4.2, .45, -3.4); rb(1.72, .14, 1.45, .07, duvet, 4.2, .6, -3.1); rb(1.8, 1.1, .12, .06, head, 4.2, .85, -4.5);
  for (const s of [-1, 1]) { rb(.62, .16, .38, .08, M({ color: 0xffffff, roughness: 1 }), 4.2 + s * .4, .64, -4.1); rb(.45, .5, .4, .03, oak, 4.2 + s * 1.25, .25, -4.3); add(new T.CylinderGeometry(.13, .17, .22, 20, 1, true), M({ color: 0xf1e8d6, emissive: 0x6b5530, emissiveIntensity: .5, side: T.DoubleSide }), 4.2 + s * 1.25, .72, -4.3) }
  sol(3.15, 5.25, -4.6, -2.3); rb(2.2, 2.3, .6, .02, M({ map: woodTex('arm', '#d9ccb6'), roughness: .5 }), 4.3, 1.15, .45); sol(3.2, 5.4, .1, .8); rb(2, .02, 1.4, .01, M({ color: 0xbfae94, roughness: 1 }), 4.2, .012, -1.7);
  } else if (ROOM === 1) {   // bureau gaming : grand bureau, 3 écrans, PC lumineux, fauteuil gamer, étagère, néons
    const blk = M({ color: 0x15161a, roughness: .4 }), neon = M({ color: 0xff2bd6, emissive: 0xff2bd6, emissiveIntensity: 2 }), neon2 = M({ color: 0x2be0ff, emissive: 0x2be0ff, emissiveIntensity: 2 });
    rb(2.6, .06, .85, .02, blk, 4.2, .78, -4.35); for (const x of [3.05, 5.35]) box(.06, .76, .7, blk, x, .38, -4.35); sol(2.9, 5.5, -4.8, -3.9);
    for (const [x, ry] of [[3.35, .35], [4.2, 0], [5.05, -.35]]) cap(x, -4.55, 'tv', () => { const m = box(.78, .46, .04, blk, x, 1.18, -4.55, ry); const sc = new T.Mesh(new T.PlaneGeometry(.74, .42), new T.MeshBasicMaterial({ map: tvTex() })); sc.position.set(x + Math.sin(ry) * .025, 1.18, -4.52 + Math.cos(ry) * .0); sc.rotation.y = ry; sc.name = 'screen'; G.add(sc); box(.06, .3, .06, blk, x, .93, -4.6) }, 1);
    cap(5.9, -4.3, 'pc', () => { box(.25, .5, .5, blk, 5.9, .25, -4.3); box(.01, .4, .4, M({ color: 0x8833ff, emissive: 0x8833ff, emissiveIntensity: 1.5, transparent: true, opacity: .7 }), 5.77, .27, -4.3) });
    cap(4.2, -3.4, 'chaise', () => { rb(.6, .12, .6, .05, M({ color: 0x1b1b1b, roughness: .6 }), 4.2, .5, -3.4); rb(.6, .8, .12, .06, M({ color: 0xc8102e, roughness: .6 }), 4.2, .95, -3.05); add(new T.CylinderGeometry(.04, .04, .4, 8), steel, 4.2, .25, -3.4) });
    box(2.6, .03, .03, neon, 4.2, 2.6, -4.9); box(.03, .03, 5.6, neon2, 6.85, 2.6, -2.2); for (let k = 0; k < 3; k++) box(1.2, .03, .3, blk, 6.6, 1 + k * .45, -1.6); box(.02, .9, 1.3, M({ map: artTex(h % 3 + 1) }), 6.88, 1.8, -3.3);
  } else if (ROOM === 2) {   // salle de sport : banc, barre + disques, haltères, tapis de course, miroir, tapis de sol
    const blk = M({ color: 0x1b1d22, roughness: .5 }), chrome = M({ color: 0xc9cdd2, metalness: .9, roughness: .2 });
    const mat = new T.Mesh(new T.PlaneGeometry(5.4, 5).rotateX(-Math.PI / 2), M({ color: 0x2a2c30, roughness: 1 })); mat.position.set(4, .012, -2); G.add(mat);
    cap(3.4, -3.6, 'banc', () => { rb(.35, .1, 1.3, .04, blk, 3.4, .45, -3.6); box(.08, .4, .08, chrome, 3.4, .2, -3.1); box(.08, .4, .08, chrome, 3.4, .2, -4.1); box(1.8, .04, .04, chrome, 3.4, 1.05, -4.1); for (const s2 of [-1, 1]) add(new T.CylinderGeometry(.22, .22, .06, 20), blk, 3.4 + s2 * .8, 1.05, -4.1).rotation.z = Math.PI / 2 }); sol(3.1, 3.7, -4.3, -2.9);
    for (let k = 0; k < 5; k++) cap(5.6, -4.5 + k * .35, 'haltere', () => { box(.3, .05, .05, chrome, 5.6, .55, -4.5 + k * .35); for (const s2 of [-1, 1]) add(new T.BoxGeometry(.07, .12 + k * .02, .12 + k * .02), blk, 5.6 + s2 * .14, .55, -4.5 + k * .35) }); box(.5, .5, 1.8, blk, 5.6, .25, -3.8); sol(5.3, 5.9, -4.8, -2.8);
    cap(5.2, -.8, 'tapis', () => { rb(.8, .2, 1.9, .05, blk, 5.2, .1, -.8); box(.06, 1.2, .06, chrome, 4.85, .7, -1.65); box(.06, 1.2, .06, chrome, 5.55, .7, -1.65); box(.8, .35, .1, blk, 5.2, 1.3, -1.65) }); sol(4.75, 5.65, -1.8, .2);
    box(.02, 2, 4, M({ color: 0xc4d2d9, metalness: .25, roughness: .04, emissive: 0x1a2328 }), 6.88, 1.3, -2.4);
  } else {   // chambre d'enfant : lits superposés, coffre à jouets, ballon, posters, tapis rigolo
    const bl = M({ color: 0x3a7bd5, roughness: .6 }), yl = M({ color: 0xf6c90e, roughness: .6 });
    for (const y of [.35, 1.55]) { rb(1, .2, 2, .04, M({ map: woodTex('kid', '#e9d9b8') }), 5.9, y, -3.6); rb(.95, .18, 1.9, .06, M({ map: fabricTex('k2' + y, y < 1 ? '#3a7bd5' : '#e94f37') }), 5.9, y + .17, -3.6) } for (const [x, z] of [[5.4, -4.6], [6.4, -4.6], [5.4, -2.6], [6.4, -2.6]]) box(.07, 2, .07, M({ map: woodTex('kid', '#e9d9b8') }), x, 1, z); sol(5.3, 6.6, -4.7, -2.5);
    cap(3.4, -4.4, 'coffre', () => { rb(1, .5, .5, .05, yl, 3.4, .25, -4.4); for (let k = 0; k < 4; k++) add(new T.IcosahedronGeometry(.08, 0), [bl, yl, M({ color: 0xe94f37 })][k % 3], 3.1 + k * .2, .55, -4.4) }); sol(2.85, 3.95, -4.7, -4.1);
    cap(3.6, -2.2, 'ballon', () => add(new T.SphereGeometry(.11, 20, 14), M({ color: 0xffffff, roughness: .5 }), 3.6, .11, -2.2));
    const rugK = new T.Mesh(new T.CircleGeometry(1.1, 32).rotateX(-Math.PI / 2), M({ map: ctex('rugk', 128, 128, (q, w, hh) => { for (let r = 6; r > 0; r--) { q.fillStyle = ['#f6c90e', '#3a7bd5', '#e94f37', '#5cb85c', '#ffffff', '#8e44ad'][r % 6]; q.beginPath(); q.arc(64, 64, r * 10, 0, 7); q.fill() } }) })); rugK.position.set(3.8, .013, -2.6); G.add(rugK);
    for (const [z, k] of [[-3.8, 0], [-2.2, 1]]) box(.02, .8, .6, M({ map: artTex(k + 2) }), 6.88, 1.7, z);
  }
  // --- SALLE DE BAIN : douche à l'italienne vitrée, vasque sur meuble, miroir, WC, serviettes
  const faience = M({ map: tileTex('f', '#f2f4f5', '#e4e9ec', 12), roughness: .25 });
  box(5.9, 2.2, .02, faience, 4, 1.1, 4.9); box(.02, 2.2, 3.8, faience, 6.9, 1.1, 3); box(.04, 2.0, 1.4, M({ color: 0xd8eef5, transparent: true, opacity: .25, roughness: .02 }), 5.4, 1.0, 4.25); add(new T.CylinderGeometry(.12, .12, .02, 20), steel, 6.3, 2.1, 4.3); sol(5.4, 6.9, 3.5, 5);
  rb(1.0, .5, .5, .03, oak, 2.3, .6, 4.65); rb(.5, .12, .38, .05, white, 2.3, .91, 4.62); box(.9, .8, .02, M({ color: 0xc4d2d9, metalness: .25, roughness: .04, emissive: 0x1a2328 }), 2.3, 1.6, 4.88); sol(1.7, 2.9, 4.3, 5);
  rb(.4, .4, .6, .12, white, 3.6, .2, 4.55); rb(.38, .5, .2, .05, white, 3.6, .55, 4.82); sol(3.3, 3.9, 4.2, 5); rb(.5, .7, .06, .03, M({ map: fabricTex('tw', '#7fa7b5'), roughness: 1 }), 1.6, 1.2, 1.15);
  // --- PALIER : sol pierre, autres portes, escalier qui descend
  const stoneF = M({ map: tileTex('pal', '#d9d2c4', '#c9c1b2', 6), roughness: .7 }), pf = new T.Mesh(new T.PlaneGeometry(6, 3.4).rotateX(-Math.PI / 2), stoneF); pf.position.set(0, .004, 6.5); G.add(pf); const pc = new T.Mesh(new T.PlaneGeometry(6, 3.4).rotateX(Math.PI / 2), ceil); pc.position.set(0, H, 6.5); G.add(pc);
  const palM = M({ color: 0xe4d9c3, roughness: .9, side: T.DoubleSide }); wall(-2.9, 5, -2.9, 8, [], palM); wall(2.9, 5, 2.9, 8, [], palM); wall(-2.9, 8, 2.9, 8, [], palM);
  const pDoor = M({ map: doorTex(), roughness: .5 }); box(1.05, 2.2, .06, pDoor, 1.6, 1.1, 7.95); box(1.05, 2.2, .06, pDoor, -2.85, 1.1, 6.5, Math.PI / 2); box(.04, .04, .04, M({ color: 0xc9a54a, metalness: .9 }), 1.2, 1.05, 7.9);
  for (let k = 0; k < 6; k++) box(.6, .17, .3, stoneF, 2.45, .085 - k * .17 + .0, 5.6 + k * .3); { const ir = M({ color: 0x1d1f22, metalness: .6, roughness: .4 }); box(.06, .05, 1.9, ir, 2.12, .95, 6.5); for (let k = 0; k < 9; k++) box(.025, .95, .025, ir, 2.12, .47, 5.6 + k * .22) }
  // --- HALL : carrelage ancien, boîtes aux lettres, escalier en pierre avec rampe, miroir, plante, lustre
  const hf = new T.Mesh(new T.PlaneGeometry(8, 10).rotateX(-Math.PI / 2), M({ map: tileTex('hall', '#e9e3d7', '#2b2b2b', 8), roughness: .45 })); hf.position.set(30, .004, 1); G.add(hf); const hc = new T.Mesh(new T.PlaneGeometry(8, 10).rotateX(Math.PI / 2), ceil); hc.position.set(30, H, 1); G.add(hc);
  const hallM = M({ color: 0xe9dfcb, roughness: .9, side: T.DoubleSide }); const H0 = H; wall(26, -4, 34, -4, [], hallM); wall(26, 6, 26, -4, [], hallM); wall(34, -4, 34, 6, [], hallM); wall(26, 6, 34, 6, [[3.05, 4.95, 2.95]], hallM);
  box(1.9, 2.2, .06, M({ map: doorTex(), roughness: .5 }), 30, 1.1, 6.2); box(1.9, .6, .04, M({ color: 0xcfe2ea, transparent: true, opacity: .5, emissive: 0x6a6040 }), 30, 2.65, 6.2);
  const mb = M({ color: 0x6b4a30, roughness: .5 }), mbl = M({ color: 0xd9c7a3, roughness: .4 }); for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { rb(.06, .32, .44, .01, mb, 26.1, 1.1 + r * .36, -1.4 + k * .48); box(.01, .05, .18, mbl, 26.14, 1.18 + r * .36, -1.4 + k * .48) } sol(26, 26.4, -1.7, 1.3);
  { const tread = M({ map: stoneTex(), roughness: .7 }), riser = M({ color: 0xcfc4ae, roughness: .9 }), str = M({ color: 0xbfb39b, roughness: .9 }); for (let k = 0; k < 12; k++) { box(2.46, .05, .34, tread, 32.6, .18 * (k + 1) - .025, -.6 - k * .3); box(2.4, .18, .03, riser, 32.6, .18 * (k + 1) - .09, -.45 - k * .3) } const sg = box(.12, .5, 3.9, str, 33.9, 1.1, -2.25); sg.rotation.x = Math.atan2(2.16, 3.6); const sg2 = box(.12, .5, 3.9, str, 31.3, 1.1, -2.25); sg2.rotation.x = Math.atan2(2.16, 3.6); box(2.6, .18, 1.4, tread, 32.6, 2.2, -4.3) } sol(31.3, 34, -4, -.4); { const ir = M({ color: 0x1d1f22, metalness: .6, roughness: .4 }); for (let k = 0; k < 12; k++) box(.025, .95, .025, ir, 31.35, .18 * (k + 1) + .47, -.6 - k * .3); const rl = box(.06, .05, 3.9, ir, 31.35, 2.1, -2.25); rl.rotation.x = Math.atan2(2.16, 3.3) }
  box(.02, 1.6, 1.2, M({ color: 0xc4d2d9, metalness: .25, roughness: .04, emissive: 0x1a2328 }), 33.95, 1.6, 2.5); plant(33.4, 4.9, 1.2);
  { const L = new T.PointLight(0xffe2b0, 18, 12, 1.6); L.position.set(30, 3, 1); G.add(L); add(new T.SphereGeometry(.3, 20, 12), M({ color: 0xfff1d6, emissive: 0xffe2a8, emissiveIntensity: 1.6 }), 30, 2.85, 1) }
  const amb = new T.HemisphereLight(0xfffaf0, 0x8a7a66, .55); G.add(amb);
  // --- habitants (1 ou 2) dans le salon
  const kits = Object.values(V.api.KIT_IMG || {}); const lines = ['« Oh ! Mais c\'est toi ?! Entre, entre, fais comme chez toi ! »', '« Mon fils ne va jamais me croire… tu peux lui signer un autographe ? »', '« Tu veux un café ? On regardait justement le match ! »', '« Bonjour voisin ! Ah non… t\'es le joueur, c\'est ça ? »'];
  for (let k = 0; k < 1 + (h % 2); k++) { const P = X.makePerson(X.randLook(kits)); P.g.position.set(AP.x - 4.6 + k * 1.2, 0, AP.z - 1.8 + k * .4); V.S.add(P.g); resid.push({ P, say: lines[(h + k) % lines.length] }); solids.push([-4.6 + k * 1.2 - .3, -4.6 + k * 1.2 + .3, -1.8 + k * .4 - .3, -1.8 + k * .4 + .3]) }
}
export function apVisible(on) { if (G) G.visible = on; for (const r of resid) r.P.g.visible = on }
