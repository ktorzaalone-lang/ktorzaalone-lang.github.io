// Alonek27 Football — chaussures modélisées en code (pas de cubes) : semelle extrudée en 2 couches, tige en surface lissée
// avec ouverture du col, doublure, bout et contrefort rapportés, languette, vrais lacets croisés, logo de marque (fictive),
// coutures (vue rapprochée). Pointe vers +X, longueur ~0,29 m, dessous de semelle à y = 0.
import * as T from 'three';
import { mergeGeometries } from './lib/utils/BufferGeometryUtils.js';

const L = .29;
let LO = false;   // niveau de détail réduit pour les paires exposées en rayon (vue rapprochée = détail complet)
// largeur (demi) de la forme du pied à l'abscisse x, côté latéral (+z) et médial (-z, plus droit)
function halfW(x, s = 1) {
  const u = Math.max(-1, Math.min(1, 2 * x / L)), round = u > 0 ? Math.pow(Math.max(0, 1 - Math.pow(u, 5)), .5) : Math.pow(Math.max(0, 1 - u * u * u * u), .45);
  const W = x < .04 ? .040 + (x + L / 2) / (L / 2 + .04) * .013 : .053 - (x - .04) / (L / 2 - .04) * .009;
  return W * round * s;
}
// ---------------------------------------------------------------- semelle
function soleShape(scale = 1, grow = 0) {
  const sh = new T.Shape(), N = LO ? 22 : 64;
  for (let k = 0; k <= N; k++) {
    const t = k / N * Math.PI * 2, x = Math.cos(t) * (L / 2 + grow), side = Math.sin(t), w = halfW(Math.cos(t) * L / 2, scale) + grow;
    const z = side * w * (side < 0 ? .9 : 1);
    k ? sh.lineTo(x, -z) : sh.moveTo(x, -z);
  }
  return sh;
}
function slab(y0, h, scale, grow, bevel) {
  const g = new T.ExtrudeGeometry(soleShape(scale, grow), { depth: Math.max(.001, h - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: LO ? 1 : 2, curveSegments: LO ? 1 : 4 });
  g.rotateX(-Math.PI / 2); g.translate(0, y0 + bevel, 0); return g;
}
// ---------------------------------------------------------------- tige : surface paramétrée (x le long du pied, a autour de l'arche)
function surface(P, o) {
  const q = LO ? .38 : 1, nx = Math.max(4, Math.round((o.nx || 40) * q)), na = Math.max(4, Math.round((o.na || 30) * q)), pos = [], idx = [], valid = [];
  for (let i = 0; i <= nx; i++) {
    const x = o.x0 + (o.x1 - o.x0) * i / nx;
    for (let j = 0; j <= na; j++) {
      const a = o.a0 + (o.a1 - o.a0) * j / na, w = halfW(x) * (o.sc || 1) * (Math.cos(a) < 0 ? .92 : 1);
      const top = P.H(x) * (o.hs || 1) * tipF(x), y = P.hs + Math.pow(Math.max(0, Math.sin(a)), P.flat || .55) * top + (o.lift || 0);
      const z = Math.cos(a) * (w + .002) + (o.lift || 0) * Math.cos(a);
      pos.push(x, y, z); valid.push(!o.cut || !o.cut(x, y - P.hs, a));
    }
  }
  const W = na + 1;
  for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) {
    const a = i * W + j, b = a + W, c = b + 1, d = a + 1;
    if (valid[a] && valid[b] && valid[c]) idx.push(a, b, c);
    if (valid[a] && valid[c] && valid[d]) idx.push(a, c, d);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const uv = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= na; j++) uv.push(i / nx * 3, j / na * 2); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals(); return g;
}
function tipF(x) { const u = Math.max(0, (x - .09) / (L / 2 - .09)); return Math.pow(Math.max(0, 1 - Math.pow(u, 4)), .5) * .9 + .1 * (1 - u) }
// parois arrière (col ouvert) : on paramètre par la hauteur, bord supérieur net
function walls(P, x0, x1, hTop, o = {}) {
  const nx = Math.max(4, Math.round((o.nx || 22) * (LO ? .4 : 1))), nv = Math.max(2, Math.round((o.nv || 10) * (LO ? .4 : 1))), out = [];
  for (const side of [0, 1]) {
    const pos = [], idx = [], uv = [];
    for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx, H = P.H(x), ht = Math.min(hTop(x), H * .999);
      for (let j = 0; j <= nv; j++) { const y = ht * j / nv, a0 = Math.asin(Math.min(1, Math.pow(Math.max(0, y / H), 1 / (P.flat || .55)))), a = side ? Math.PI - a0 : a0;
        const w = halfW(x) * (o.sc || 1) * (side ? .92 : 1) + .002 + (o.lift || 0); pos.push(x, P.hs + y, Math.cos(a) * w); uv.push(i / nx * 3, j / nv) } }
    const W = nv + 1; for (let i = 0; i < nx; i++) for (let j = 0; j < nv; j++) { const a = i * W + j, b = a + W; side ? idx.push(a, a + 1, b + 1, a, b + 1, b) : idx.push(a, b, b + 1, a, b + 1, a + 1) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); out.push(o.flip ? flipG(g) : g) }
  // fermeture du talon : on relie les deux côtés à l'arrière
  return mergeGeometries(out.map(g => g.toNonIndexed()));
}
function flipG(g) { flip(g); return g }
function archPoint(P, x, a, lift = 0) { const w = halfW(x) * (Math.cos(a) < 0 ? .92 : 1), y = P.hs + Math.pow(Math.max(0, Math.sin(a)), P.flat || .55) * P.H(x) * tipF(x) + lift; return new T.Vector3(x, y, Math.cos(a) * (w + .002 + lift)) }
function tube(pts, r) { return new T.TubeGeometry(new T.CatmullRomCurve3(pts), LO ? 3 : 8, r, LO ? 3 : 5, false) }
// ---------------------------------------------------------------- logos de marques fictives (formes originales)
function logoShape(kind) {
  const s = new T.Shape();
  if (kind === 'onde') { s.moveTo(-.045, -.004); s.bezierCurveTo(-.02, .018, .0, -.02, .045, .012); s.lineTo(.045, .02); s.bezierCurveTo(0, -.008, -.02, .03, -.045, .006); s.closePath() }
  else if (kind === 'eclair') { s.moveTo(-.03, .014); s.lineTo(.006, .014); s.lineTo(-.004, .002); s.lineTo(.032, .002); s.lineTo(-.012, -.02); s.lineTo(-.002, -.006); s.lineTo(-.034, -.006); s.closePath() }
  else if (kind === 'chevron') { s.moveTo(-.03, .016); s.lineTo(-.016, .016); s.lineTo(.002, 0); s.lineTo(-.016, -.016); s.lineTo(-.03, -.016); s.lineTo(-.012, 0); s.closePath(); const s2 = new T.Shape(); s2.moveTo(-.006, .016); s2.lineTo(.008, .016); s2.lineTo(.026, 0); s2.lineTo(.008, -.016); s2.lineTo(-.006, -.016); s2.lineTo(.012, 0); s2.closePath(); return [s, s2] }
  else if (kind === 'anneau') { s.absarc(0, 0, .016, 0, Math.PI * 2, false); const h = new T.Path(); h.absarc(0, 0, .01, 0, Math.PI * 2, true); s.holes.push(h) }
  else { s.moveTo(-.035, -.003); s.lineTo(.035, -.003); s.lineTo(.035, .003); s.lineTo(-.035, .003); s.closePath() }
  return [s];
}
// ---------------------------------------------------------------- silhouettes
const TYPES = {
  court: { hs: .03, out: .007, H: x => .024 + .062 * smooth(.13, -.03, x), collar: x => .062 - .01 * Math.exp(-(((x + .07) / .03) ** 2)), xc: -.035, rows: 6, toe: .085, heel: .045, tongue: 1, flat: .55, mat: 'cuir' },
  high: { hs: .032, out: .007, H: x => .024 + .067 * smooth(.13, -.03, x), collar: x => .15 - .03 * smooth(-.14, -.04, x), xc: -.03, rows: 8, toe: .085, heel: .06, tongue: 1, flat: .55, mat: 'cuir', high: 1 },
  runner: { hs: .036, out: .006, H: x => .022 + .062 * smooth(.13, -.04, x), collar: x => .066 - .012 * Math.exp(-(((x + .07) / .03) ** 2)), xc: -.04, rows: 6, toe: 0, heel: .05, tongue: 1, flat: .6, mat: 'maille', stripe: 1 },
  chunky: { hs: .055, out: .008, H: x => .024 + .06 * smooth(.13, -.03, x), collar: x => .07, xc: -.035, rows: 6, toe: .08, heel: .05, tongue: 1, flat: .5, mat: 'daim', layers: 3 },
  boot: { hs: .012, out: .004, H: x => .03 + .045 * smooth(.14, -.02, x), collar: x => .058, xc: -.045, rows: 7, toe: 0, heel: .04, tongue: 0, flat: .6, mat: 'synth', studs: 1 },
  slip: { hs: .028, out: .006, H: x => .034 + .04 * smooth(.14, -.02, x), collar: x => .05, xc: -.005, rows: 0, toe: 0, heel: .04, tongue: 0, flat: .5, mat: 'cuir', elastic: 1 },
  loafer: { hs: .02, out: .005, H: x => .032 + .036 * smooth(.14, -.02, x), collar: x => .045, xc: .01, rows: 0, toe: 0, heel: .035, tongue: 0, flat: .45, mat: 'vernis', bit: 1 }
};
function smooth(e0, e1, x) { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t) }
// géométries par silhouette et par rôle de couleur (partagées par toutes les paires du même type → instanciation)
const CACHE = {};
export function shoeParts(type, logo = 'onde', lo = false) {
  const key = type + ':' + logo + (lo ? ':lo' : ''); if (CACHE[key]) return CACHE[key]; LO = lo;
  const P = Object.assign({}, TYPES[type]); const parts = {};
  // semelle : couche d'usure + semelle intermédiaire (+ couches empilées pour le modèle chunky)
  parts.out = slab(0, P.out, 1, .002, .0015);
  const mids = [slab(P.out, P.hs - P.out, 1, .0025, .003)];
  if (P.layers) mids.push(slab(P.out + (P.hs - P.out) * .35, .006, 1, .006, .002), slab(P.out + (P.hs - P.out) * .7, .005, 1, .0045, .002));
  parts.sole = mergeGeometries(mids.map(g => g.toNonIndexed ? g.toNonIndexed() : g));
  if (P.stripe) parts.acc2 = slab(P.hs * .55, .004, 1, .0035, .001);
  // tige avec col ouvert (on coupe ce qui dépasse la hauteur du col derrière la gorge, et la gorge pour les lacets)
  const H0 = P.H; P.H = x => x < P.xc ? Math.max(H0(x), P.collar(x) + .006) : H0(x);
  // avant fermé (sous les lacets il y a la languette), arrière = deux parois au bord net qui forment le col
  parts.up = mergeGeometries([surface(P, { x0: P.xc, x1: L / 2 - .001, a0: 0, a1: Math.PI, nx: 40, na: 32 }).toNonIndexed(), walls(P, -L / 2 + .0015, P.xc, P.collar, { nx: 26, nv: 12 })]);
  parts.lin = walls(P, -L / 2 + .006, P.xc + .002, x => P.collar(x) - .001, { sc: .9, flip: 1, nx: 16, nv: 6 });
  // pièces rapportées : bout (toe cap) et contrefort de talon
  if (P.toe) parts.ov = surface(P, { x0: P.toe, x1: L / 2 - .001, a0: 0, a1: Math.PI, lift: .0016, nx: 14, na: 32 });
  parts.heel = walls(P, -L / 2 + .0012, -L / 2 + .075, x => Math.min(P.collar(x) - .004, P.heel * (1 - .55 * ((x + L / 2) / .075) ** 2)), { lift: .0018, nx: 14, nv: 6 });
  // languette
  if (P.tongue) { const Pt = Object.assign({}, P, { H: x => x >= P.xc ? H0(x) + .004 : H0(P.xc) + .004 + (P.xc - x) * (P.high ? .5 : .75), flat: .4 });
    parts.ton = surface(Pt, { x0: P.xc - (P.high ? .05 : .028), x1: P.xc + .075, a0: .55, a1: Math.PI - .55, sc: .62, nx: 16, na: 10 }) }
  // lacets croisés passant dans les œillets
  if (P.rows) {
    const segs = [], ey = [], aL = Math.PI / 2 - .36, aR = Math.PI / 2 + .36;
    for (let r = 0; r < P.rows; r++) { const x = P.xc + .065 - r * (P.high ? .022 : .014); ey.push([archPoint(P, x, aL, .002), archPoint(P, x, aR, .002)]) }
    for (let r = 0; r < ey.length - 1; r++) for (const [i, j] of [[0, 1], [1, 0]]) { const p = ey[r][i], q = ey[r + 1][j], m = p.clone().add(q).multiplyScalar(.5); m.y += .004; segs.push(tube([p, m, q], .0021)) }
    const f = ey[0]; const m0 = f[0].clone().add(f[1]).multiplyScalar(.5); m0.y += .004; segs.push(tube([f[0], m0, f[1]], .0021));
    const top = ey[ey.length - 1], kn = top[0].clone().add(top[1]).multiplyScalar(.5); kn.y += .006;
    segs.push(tube([kn, kn.clone().add(new T.Vector3(-.012, .002, .016)), kn.clone().add(new T.Vector3(-.006, -.012, .03))], .002), tube([kn, kn.clone().add(new T.Vector3(-.014, .002, -.014)), kn.clone().add(new T.Vector3(-.01, -.014, -.028))], .002));
    parts.lace = mergeGeometries(segs);
    // œillets métal
    if (!LO) { const eg = []; for (const pr of ey) for (const p of pr) { const t = new T.TorusGeometry(.003, .0009, 5, 10); t.rotateX(Math.PI / 2); t.translate(p.x, p.y + .0005, p.z); eg.push(t) } parts.metal = mergeGeometries(eg) }
  }
  // logo sur les deux flancs
  const lg = [];
  for (const sgn of [1, -1]) { const g = new T.ExtrudeGeometry(logoShape(logo), { depth: .0012, bevelEnabled: false }); if (sgn < 0) g.rotateY(Math.PI);
    const x = -.005, hmid = P.hs + H0(x) * .42; g.translate(x, hmid, sgn * (halfW(x) * (sgn < 0 ? .92 : 1) + .0035)); lg.push(g) }
  parts.logo = mergeGeometries(lg);
  // crampons, élastiques, mors doré
  if (P.studs) { const st = []; for (const [x, z] of [[.11, .022], [.11, -.022], [.07, .03], [.07, -.028], [.03, .028], [.03, -.026], [-.08, .022], [-.08, -.02], [-.115, .0]]) { const c = new T.CylinderGeometry(.0045, .006, .013, 10); c.translate(x, -.0055, z); st.push(c) } parts.studs = mergeGeometries(st) }
  if (P.elastic) { const e = []; for (const s of [1, -1]) { const g = new T.BoxGeometry(.03, .028, .002); g.translate(P.xc + .012, P.hs + H0(P.xc) * .72, s * (halfW(P.xc) + .002)); g.rotateY(0); e.push(g) } parts.acc2 = mergeGeometries(e) }
  if (P.bit) { const t = new T.TorusGeometry(.018, .0022, 8, 24, Math.PI); t.rotateX(-Math.PI / 2 + .35); t.translate(.03, P.hs + H0(.03) + .003, 0); const b = new T.CylinderGeometry(.0028, .0028, .04, 8); b.rotateX(Math.PI / 2); b.translate(.03, P.hs + H0(.03) + .004, 0); parts.metal = mergeGeometries([t, b]) }
  for (const k in parts) { if (parts[k].index) parts[k] = parts[k].toNonIndexed(); for (const n of Object.keys(parts[k].attributes)) if (!['position', 'normal', 'uv'].includes(n)) parts[k].deleteAttribute(n); if (!parts[k].attributes.uv) parts[k].setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(parts[k].attributes.position.count * 2), 2)); parts[k].computeVertexNormals() }
  LO = false; return (CACHE[key] = { parts, P });
}
function flip(g) { const i = g.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t } }
// ---------------------------------------------------------------- matières (textures générées une fois)
let TEX = null;
function texs() {
  if (TEX) return TEX; const mk = (draw, rep) => { const c = document.createElement('canvas'); c.width = c.height = 256; draw(c.getContext('2d'), 256); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = T.SRGBColorSpace; return t };
  TEX = {
    maille: mk((g, n) => { g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); for (let y = 0; y < n; y += 6) for (let x = 0; x < n; x += 8) { g.fillStyle = `rgba(0,0,0,${.1 + Math.random() * .08})`; g.beginPath(); g.ellipse(x + 4, y + 3, 3.3, 2.2, 0, 0, 7); g.fill() } }, 4),
    daim: mk((g, n) => { g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); for (let i = 0; i < 9000; i++) { const v = 200 + Math.random() * 55 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(Math.random() * n, Math.random() * n, 1.4, 1.4) } }, 3),
    cuir: mk((g, n) => { g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); for (let i = 0; i < 2600; i++) { g.strokeStyle = `rgba(0,0,0,${Math.random() * .07})`; g.beginPath(); const x = Math.random() * n, y = Math.random() * n; g.arc(x, y, 1 + Math.random() * 2.5, 0, 7); g.stroke() } }, 3)
  };
  return TEX;
}
export function shoeMaterial(role, mat, opt = {}) {
  const t = texs(), m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .6, metalness: 0 });
  if (role === 'up' || role === 'ov' || role === 'heel' || role === 'ton') {
    if (mat === 'maille') { m.map = t.maille; m.roughness = .9 } else if (mat === 'daim') { m.map = t.daim; m.roughness = .97 } else if (mat === 'vernis') { m.roughness = .18; m.metalness = .05 } else if (mat === 'synth') { m.roughness = .3 } else { m.map = t.cuir; m.roughness = .5 }
  }
  if (role === 'sole') m.roughness = .7; if (role === 'out') m.roughness = .95; if (role === 'lace') m.roughness = .85;
  if (role === 'metal') { m.metalness = .9; m.roughness = .25 } if (role === 'logo') m.roughness = .4; if (role === 'lin') { m.roughness = .9 }
  if (role === 'studs') m.roughness = .4;
  return m;
}
// couleur de chaque rôle pour un produit
export function roleColor(p, role) {
  return { up: p.c, ov: p.o || p.c, heel: p.h || p.c, ton: p.t || p.c, sole: p.sole || '#f2f1ec', out: p.out || p.sole || '#d8d4c8', lace: p.l || '#f4f4f4', logo: p.a || '#111', lin: p.li || '#26262a', metal: p.m || '#b9b9bd', studs: p.st || p.a || '#222', acc2: p.a2 || p.a || '#111' }[role];
}
// une chaussure complète (vue rapprochée, vitrines) — avec coutures
export function shoeMesh(p) {
  const { parts, P } = shoeParts(p.type, p.logo), g = new T.Group();
  for (const r in parts) { const m = new T.Mesh(parts[r], shoeMaterial(r, p.mat || P.mat)); m.material.color.set(roleColor(p, r)); m.castShadow = true; g.add(m) }
  // coutures : pointillés le long du bout et du contrefort
  const st = new T.LineDashedMaterial({ color: p.sw || '#d8d3c4', dashSize: .003, gapSize: .002 }), pts = [];
  for (const [x, lift] of [[P.toe || .09, .0035], [-L / 2 + .065, .0035]]) { const arr = []; for (let a = .05; a <= Math.PI - .05; a += .08) arr.push(archPoint(P, x, a, lift)); const ln = new T.Line(new T.BufferGeometry().setFromPoints(arr), st); ln.computeLineDistances(); g.add(ln) }
  const along = []; for (let x = -L / 2 + .02; x < L / 2 - .03; x += .01) along.push(new T.Vector3(x, P.hs + .006, halfW(x) + .0035)); const ln2 = new T.Line(new T.BufferGeometry().setFromPoints(along), st); ln2.computeLineDistances(); g.add(ln2);
  return g;
}
// beaucoup de paires d'un coup : une InstancedMesh par (silhouette, logo, rôle)
export function shoeInstances(list, W) {
  const groups = {}; for (const it of list) { const k = it.p.type + ':' + (it.p.logo || 'onde') + ':' + (it.p.mat || TYPES[it.p.type].mat); (groups[k] = groups[k] || []).push(it) }
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3(), pos = new T.Vector3(), c = new T.Color();
  for (const k in groups) {
    const L2 = groups[k], [type, logo, mat] = k.split(':'), { parts } = shoeParts(type, logo, true);
    for (const r in parts) {
      const mt = shoeMaterial(r, mat); const im = new T.InstancedMesh(parts[r], mt, L2.length); im.castShadow = false; im.receiveShadow = true;
      L2.forEach((it, i) => { m.compose(pos.set(it.x, it.y, it.z), q.setFromEuler(e.set(it.rx || 0, it.ry || 0, it.rz || 0)), sc.setScalar(it.s || 1)); im.setMatrixAt(i, m); im.setColorAt(i, c.set(roleColor(it.p, r))) });
      im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); W.add(im);
    }
  }
}
export const SHOE_TYPES = Object.keys(TYPES);
