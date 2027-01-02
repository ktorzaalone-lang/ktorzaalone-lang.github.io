// Alonek27 Football — VRAIES VOITURES (carrosserie arrondie, peinture vernie, vitres teintées, jantes à branches,
// étriers, phares LED, feux arrière en bandeau, rétros, poignées, échappements). Remplace les anciens modèles en blocs.
// Repère : avant vers +x, largeur sur z, roues au sol (y = 0). Les matériaux gardent les noms attendus par le jeu
// (carrosserie, vitre, phare, feu_arriere, pneu, jante) pour que la couleur choisie s'applique.
import { mergeGeometries } from '../foot-carriere/3d/lib/utils/BufferGeometryUtils.js';

// L longueur, W largeur, H hauteur, wb empattement, r rayon de roue, gc garde au sol, hh hauteur du capot à l'avant,
// bl ligne de caisse, ws/rf distance avant → pied de pare-brise / début du toit, rr/rb distance arrière → fin du toit / bas de lunette, tt haut du coffre
const STY = {
  citadine: { L: 4.05, W: 1.78, H: 1.45, wb: 2.58, r: .32, gc: .14, hh: .78, bl: .92, ws: 1.18, rf: 1.85, rr: .55, rb: .2, tt: .98, sp: 6 },
  berline: { L: 4.9, W: 1.86, H: 1.46, wb: 2.94, r: .34, gc: .14, hh: .76, bl: .9, ws: 1.5, rf: 2.25, rr: 1.15, rb: .62, tt: .98, sp: 5 },
  break: { L: 4.95, W: 1.92, H: 1.48, wb: 2.93, r: .35, gc: .13, hh: .76, bl: .92, ws: 1.5, rf: 2.2, rr: .3, rb: .12, tt: 1.0, sp: 10, wing: 0 },
  suv: { L: 4.95, W: 2.0, H: 1.8, wb: 2.99, r: .41, gc: .22, hh: 1.05, bl: 1.15, ws: 1.35, rf: 2.0, rr: .32, rb: .14, tt: 1.2, sp: 6 },
  gclass: { L: 4.85, W: 1.98, H: 1.98, wb: 2.89, r: .42, gc: .24, hh: 1.12, bl: 1.2, ws: 1.25, rf: 1.5, rr: .12, rb: .06, tt: 1.22, sp: 5, box: 1 },
  911: { L: 4.52, W: 1.85, H: 1.3, wb: 2.45, r: .35, gc: .11, hh: .66, bl: .82, ws: 1.62, rf: 2.45, rr: 1.25, rb: .3, tt: .86, sp: 10, wing: 1 },
  sport: { L: 4.8, W: 1.92, H: 1.38, wb: 2.86, r: .36, gc: .11, hh: .7, bl: .86, ws: 1.75, rf: 2.6, rr: 1.35, rb: .5, tt: .95, sp: 10, wing: 1 },
  lambo: { L: 4.75, W: 2.04, H: 1.12, wb: 2.7, r: .37, gc: .1, hh: .52, bl: .74, ws: 1.35, rf: 2.45, rr: 1.65, rb: .5, tt: .84, sp: 7, wing: 2 },
  chiron: { L: 4.55, W: 2.04, H: 1.2, wb: 2.71, r: .37, gc: .1, hh: .6, bl: .78, ws: 1.55, rf: 2.5, rr: 1.5, rb: .45, tt: .9, sp: 10, wing: 1 }
};

export function makeCar(T, style) {
  const S = STY[style] || STY.berline, { L, W, H, wb, r, gc, hh, bl, ws, rf, rr, rb, tt } = S, hl = L / 2;
  const paint = new T.MeshPhysicalMaterial({ color: 0xd7263d, metalness: .55, roughness: .28, clearcoat: 1, clearcoatRoughness: .07 }); paint.name = 'carrosserie';
  const glass = new T.MeshPhysicalMaterial({ color: 0x0d1014, metalness: .9, roughness: .06, clearcoat: 1 }); glass.name = 'vitre';
  const head = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeaf4ff, emissiveIntensity: 1.4, roughness: .1 }); head.name = 'phare';
  const tail = new T.MeshStandardMaterial({ color: 0xff2030, emissive: 0xff1020, emissiveIntensity: 1.2, roughness: .2 }); tail.name = 'feu_arriere';
  const tire = new T.MeshStandardMaterial({ color: 0x141416, roughness: .88 }); tire.name = 'pneu';
  const rim = new T.MeshStandardMaterial({ color: 0xc9ccd1, metalness: 1, roughness: .2 }); rim.name = 'jante';
  const trim = new T.MeshStandardMaterial({ color: 0x0b0c0e, roughness: .45, metalness: .3 }); trim.name = 'plastique';
  const chrome = new T.MeshStandardMaterial({ color: 0xe6e9ed, metalness: 1, roughness: .12 }); chrome.name = 'jante';
  const brake = new T.MeshStandardMaterial({ color: 0xd7263d, roughness: .4 }); brake.name = 'plastique';
  const parts = new Map(), add = (g, m) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); const gg = g.index ? g.toNonIndexed() : g; if (!parts.has(m)) parts.set(m, []); parts.get(m).push(gg) };
  const ext = (shape, depth, bev, pinch) => { const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 14, steps: 1 }); g.translate(0, 0, -depth / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * pinch(p.getX(i), p.getY(i))); g.computeVertexNormals(); return g };
  const box = (w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const g = new T.BoxGeometry(w, h, d); g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); add(g, m) };
  const cyl = (rt, rb2, h, m, x, y, z, seg = 18, rx = 0, rz = 0) => { const g = new T.CylinderGeometry(rt, rb2, h, seg); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); add(g, m) };

  // ---- caisse : profil latéral avec passages de roues, extrudé en largeur puis « pincé » (galbe, flancs rentrés vers le haut, nez et poupe arrondis)
  const ar = r + .07, fx = wb / 2, sh = new T.Shape();
  sh.moveTo(-hl + .06, gc + .2); sh.lineTo(-hl + .1, gc + .04); sh.lineTo(-fx - ar, gc + .04); sh.absarc(-fx, r, ar, Math.PI, 0, true); sh.lineTo(fx - ar, gc + .04); sh.absarc(fx, r, ar, Math.PI, 0, true);
  sh.lineTo(hl - .12, gc + .04); sh.quadraticCurveTo(hl + .02, gc + .1, hl, hh * .55); sh.quadraticCurveTo(hl - .02, hh * .96, hl - .3, hh);
  if (S.box) { sh.lineTo(hl - ws + .05, bl - .02) } else sh.quadraticCurveTo(hl - ws * .55, hh + (bl - hh) * .75, hl - ws, bl);
  sh.lineTo(-hl + rb, bl); if (S.box) { sh.lineTo(-hl + .04, tt) } else sh.quadraticCurveTo(-hl + rb * .3, tt + .02, -hl + .04, tt - .04); sh.quadraticCurveTo(-hl - .02, tt * .6, -hl + .06, gc + .2);
  const body = ext(sh, W - .22, .11, (x, y) => { const n = Math.abs(x) / hl; return 1 - (S.box ? .02 : .09) * Math.max(0, (y - bl * .55) / (H - bl * .55)) - (S.box ? .03 : .16) * Math.pow(n, S.box ? 10 : 5) });
  add(body, paint);
  // ---- habitacle vitré + toit couleur carrosserie + montants
  const cab = new T.Shape(), x0 = hl - ws, x1 = hl - rf, x2 = -hl + rr, x3 = -hl + rb;
  cab.moveTo(x0, bl - .02); if (S.box) cab.lineTo(x1, H - .04); else cab.quadraticCurveTo(x1 + (x0 - x1) * .25, H - .04, x1, H - .03); cab.lineTo(x2, H - .03);
  if (S.box) cab.lineTo(x3, bl - .02); else cab.quadraticCurveTo(x3 + (x2 - x3) * .15, H - .06, x3, bl - .02); cab.lineTo(x0, bl - .02);
  const tumble = S.box ? .05 : S.wing ? .28 : .2, cw = W - .34;
  add(ext(cab, cw, .05, (x, y) => 1 - tumble * Math.max(0, (y - bl) / (H - bl))), glass);
  const roof = new T.Shape(); roof.moveTo(x1 + .05, H - .1); roof.lineTo(x2 - .03, H - .1); roof.lineTo(x2 - .03, H - .005); roof.lineTo(x1 + .05, H - .005); roof.lineTo(x1 + .05, H - .1);
  add(ext(roof, cw * (1 - tumble) - .08, .035, () => 1), paint);
  for (const z of [-1, 1]) { const bz = z * (cw * (1 - tumble * .55) / 2 + .045); box(.11, H - bl - .04, .04, paint, (x1 + x2) / 2 + .05, (bl + H) / 2 - .02, bz, 0, 0, 0);
    box(.06, .1, .2, paint, x0 - .08, bl + .1, z * (W / 2 - .02)); box(.02, .08, .16, glass, x0 - .11, bl + .1, z * (W / 2 - .01));                                  // rétroviseurs
    for (const dx of [.25, -.55]) box(.16, .03, .02, chrome, (x0 + x3) / 2 + dx, bl - .07, z * (W / 2 - .085));                                                     // poignées
    box(L - wb * .72, .05, .02, trim, 0, gc + .08, z * (W / 2 - .1)) }                                                                                              // bas de caisse
  // ---- face avant : calandre, phares LED effilés, entrées d'air ; arrière : bandeau de feux, diffuseur, échappements
  box(.06, hh * .32, W * .46, trim, hl - .03, hh * .42, 0); for (const z of [-1, 1]) { box(.08, .05, W * .2, head, hl - .14, hh * .86, z * W * .3, 0, z * .25, 0); box(.04, .1, .18, trim, hl - .02, gc + .18, z * W * .33) }
  box(.05, .06, W * .82, tail, -hl + .05, tt - .1, 0); box(.12, .14, W * .55, trim, -hl + .08, gc + .16, 0);
  for (const z of S.sp >= 10 ? [-.32, -.22, .22, .32] : [-.3, .3]) cyl(.045, .045, .14, chrome, -hl + .04, gc + .14, z * W * .8, 14, 0, Math.PI / 2);
  if (S.wing === 1) { box(.3, .03, W * .72, paint, -hl + .28, tt + .02, 0); }
  if (S.wing === 2) { box(.38, .04, W * .9, trim, -hl + .22, tt + .26, 0); for (const z of [-1, 1]) box(.08, .26, .04, trim, -hl + .22, tt + .13, z * W * .3) }
  if (S.box) { box(.05, .5, .5, trim, -hl - .04, (bl + gc) / 2 + .1, 0); cyl(.32, .32, .2, trim, -hl - .1, .9, 0, 24, 0, Math.PI / 2) }                                // roue de secours du Classe G
  // ---- roues : pneu, jante à branches, disque et étrier
  const tw = .26, zt = W / 2 - .2;
  for (const x of [-fx, fx]) for (const z of [-1, 1]) { const zz = z * zt;
    cyl(r, r, tw, tire, x, r, zz, 30, Math.PI / 2); cyl(r * .72, r * .72, tw + .015, rim, x, r, zz, 28, Math.PI / 2); cyl(r * .55, r * .55, tw + .02, trim, x, r, zz, 24, Math.PI / 2);
    for (let k = 0; k < S.sp; k++) { const a = k / S.sp * Math.PI * 2, g = new T.BoxGeometry(.045, r * .62, .03); g.translate(0, r * .36, 0); g.rotateZ(a); g.translate(x, r, zz + z * (tw / 2 + .01)); add(g, rim) }
    cyl(r * .14, r * .14, tw + .04, chrome, x, r, zz, 12, Math.PI / 2); box(.12, .2, .06, brake, x + .02, r + r * .42, zz + z * (tw / 2 - .06)) }
  const G = new T.Group(); for (const [m, list] of parts) { const g = mergeGeometries(list, false); if (!g) continue; const o = new T.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; G.add(o) }
  return G;
}

export const CAR_STYLE = { voiture_citadine: 'citadine', voiture_berline: 'berline', voiture_break: 'break', voiture_suv: 'suv', voiture_gclass: 'gclass', voiture_911: '911', voiture_sport: 'sport', voiture_lambo: 'lambo', voiture_chiron: 'chiron' };
