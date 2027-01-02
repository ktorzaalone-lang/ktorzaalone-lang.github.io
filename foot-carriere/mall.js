// Alonek27 Football — CENTRE COMMERCIAL (module séparé, chargé par ville.js)
// Un vrai centre commercial où l'on marche : 3 niveaux autour d'un atrium, escalators, vitrines avec de vraies
// portes vitrées qui s'ouvrent quand tu approches, et chaque magasin a un intérieur où l'on entre (rayons, vendeur,
// caisse). Les marques sont des NOMS seulement (aucun logo). Ce qu'on achète va dans l'inventaire (V.save.items)
// et les vêtements / chaussures / montres apparaissent dans le dressing.

import { makeFit } from './amenagement.js';
import { mergeGeometries } from './3d/lib/utils/BufferGeometryUtils.js';
import { worldUV } from './beaute.js';
const eur = n => Math.round(n).toLocaleString('fr-FR') + ' €';
export const MO = { x: 9000, z: 0 };                 // origine de l'intérieur (loin de la ville)
const FLOOR_Y = [0, 6.5, 13];
let SW = 11, SD = 8; const CZ = 11;                      // largeur / profondeur d'un magasin, demi-largeur du couloir
const XS = [-30, -18, -6, 6, 18, 30];               // centres des magasins le long du couloir

// catalogue par type de magasin (prix réalistes)
// comment un article se porte sur le joueur : partie du corps + couleur
// article : [nom, prix, partie du corps, couleur, forme 3D]  — la forme est un vrai vêtement modélisé (sweat, doudoune, veste, jean, jogging, baskets…)
const CAT = {
  sport: [['Survêtement (veste)', 70, 'haut', '#1c1f27', 'veste'], ['Bas de survêtement', 50, 'bas', '#1c1f27', 'jogging'], ['Sweat à capuche', 65, 'haut', '#2a2d33', 'hoodie'], ['T-shirt technique', 30, 'haut', '#f2f2f2', 'tee'], ['Short de foot', 35, 'bas', '#111111', 'short'], ['Chaussettes x3', 18], ['Sac de sport', 45]],
  jordan: [['Air Jordan 1 High Chicago', 190, 'pieds', '#b0001e', 'high'], ['Air Jordan 1 High Noir', 190, 'pieds', '#141416', 'high'], ['Air Jordan 4 Blanche', 225, 'pieds', '#f5f5f5', 'af1'], ['Hoodie Jordan rouge', 95, 'haut', '#b0001e', 'hoodie'], ['Hoodie Jordan noir', 95, 'haut', '#141416', 'hoodie'], ['Short de basket', 60, 'bas', '#b0001e', 'short'], ['Casquette', 35]],
  baskets: [['Nike Air Force 1 Blanche', 120, 'pieds', '#f4f4f2', 'af1'], ['Nike Dunk Low Panda', 119, 'pieds', '#1a1a1c', 'af1'], ['Air Jordan 1 High Chicago', 190, 'pieds', '#b0001e', 'high'], ['Adidas Samba', 110, 'pieds', '#f2f2f2', 'af1'], ['New Balance 550', 130, 'pieds', '#e9e2d6', 'af1'], ['Nike Air Max 90', 150, 'pieds', '#d7263d', 'run'], ['Asics Gel-Kayano', 170, 'pieds', '#cfc6b6', 'run'], ['Chaussettes x3', 18]],
  luxe: [['Doudoune de luxe', 2900, 'haut', '#0d0d0f', 'doudoune'], ['Veste en cuir', 3400, 'haut', '#1a1a1a', 'veste'], ['Sneakers de luxe', 950, 'pieds', '#111111', 'af1'], ['Sneakers de luxe blanches', 950, 'pieds', '#f1efe9', 'af1'], ['Sac en cuir', 2900], ['Ceinture', 590], ['Lunettes de soleil', 480]],
  montre: [['Montre acier', 8900], ['Montre or', 32000], ['Chronographe', 14500], ['Montre sport', 6200]],
  bijou: [['Chaîne en or', 2400], ['Bracelet', 1800], ['Bague', 1300], ['Boucles d\'oreilles diamant', 4200]],
  parfum: [['Eau de parfum 100 ml', 145], ['Eau de toilette 50 ml', 85], ['Coffret parfum', 190], ['Déodorant', 35]],
  tech: [['Casque audio', 380], ['Écouteurs sans fil', 249], ['Console de jeu', 549], ['Ordinateur portable', 1899], ['Montre connectée', 449], ['Enceinte', 199]],
  jouet: [['Boîte LEGO', 60], ['Jeu de société', 35], ['Voiture télécommandée', 80], ['Ballon de foot', 25], ['Puzzle 1000 pièces', 22]],
  optique: [['Lunettes de soleil', 150], ['Lunettes de vue', 220], ['Lentilles (1 mois)', 40]],
  livre: [['Roman', 20], ['BD', 15], ['Manga', 8], ['Livre sur le foot', 25], ['Magazine', 6]],
  mode: [['T-shirt blanc', 29, 'haut', '#f2f2f2', 'tee'], ['T-shirt noir', 29, 'haut', '#151518', 'tee'], ['Sweat à capuche gris', 59, 'haut', '#7d8088', 'hoodie'], ['Sweat à capuche noir', 59, 'haut', '#1c1d22', 'hoodie'], ['Veste en jean', 99, 'haut', '#3b5b8a', 'veste'], ['Blouson noir', 149, 'haut', '#141416', 'veste'],
    ['Doudoune noire', 179, 'haut', '#101012', 'doudoune'], ['Doudoune beige', 179, 'haut', '#c8b394', 'doudoune'], ['Doudoune bleu nuit', 179, 'haut', '#1b2a4a', 'doudoune'], ['Jean brut', 79, 'bas', '#22304d', 'jean'], ['Jean clair', 79, 'bas', '#6f86a8', 'jean'], ['Jean noir', 79, 'bas', '#1a1a1d', 'jean'], ['Jogging gris', 49, 'bas', '#7d8088', 'jogging'], ['Jogging noir', 49, 'bas', '#1a1b1f', 'jogging']]
};
// les baskets de chaque marque (noms seulement)
const BRAND_SHOES = { NIKE: [['Air Force 1 Blanche', 120, 'af1', '#f4f4f2'], ['Air Force 1 Noire', 120, 'af1', '#141416'], ['Dunk Low Panda', 119, 'af1', '#1a1a1c'], ['Air Max 90', 150, 'run', '#f2f2f2'], ['Air Max Plus', 190, 'run', '#1a1a1c']],
  ADIDAS: [['Samba', 110, 'af1', '#f2f2f2'], ['Gazelle', 110, 'af1', '#2e5e3a'], ['Superstar', 100, 'af1', '#f4f4f2'], ['Ultraboost', 180, 'run', '#1a1a1c']],
  PUMA: [['Suede', 85, 'af1', '#1f4f9c'], ['Speedcat', 100, 'af1', '#c8102e'], ['Palermo', 95, 'af1', '#2f7d32']],
  'NEW BALANCE': [['550', 130, 'af1', '#e9e2d6'], ['9060', 160, 'run', '#8a8f96'], ['990v6', 200, 'run', '#9a9ea5']],
  DECATHLON: [['Baskets de running', 40, 'run', '#1f4f9c'], ['Crampons Kipsta', 35, 'run', '#111111']] };

// [nom affiché, type, couleur enseigne, couleur intérieure] — trois niveaux
const SHOPS = [
  [['NIKE', 'sport', '#111111', '#f2f2f2'], ['ADIDAS', 'sport', '#0d0d0d', '#e9eef2'], ['JORDAN', 'jordan', '#b0001e', '#f3f3f3'], ['NEW BALANCE', 'sport', '#c8102e', '#eeeeee'], ['PUMA', 'sport', '#1a1a1a', '#efefef'], ['INTERSPORT', '@maillots', '#0b2a6e', '#e8eef8'],
   ['ZARA', 'mode', '#000000', '#f4f1ec'], ['H&M', 'mode', '#e50010', '#f6f6f6'], ['FOOT LOCKER', '@chaussures', '#111111', '#202224'], ['APPLE STORE', '@apple', '#f5f5f7', '#ffffff'], ['TECH ZONE', 'tech', '#1b2a4a', '#eef2f8'], ['SEPHORA', 'parfum', '#000000', '#faf6f6']],
  [['DIOR', 'luxe', '#111111', '#f7f2ea'], ['LOUIS VUITTON', 'luxe', '#3b2a1a', '#efe6d6'], ['GUCCI', 'luxe', '#0b3b24', '#f2efe6'], ['PRADA', 'luxe', '#111111', '#f1f1ef'], ['BALENCIAGA', 'luxe', '#000000', '#eaeaea'], ['MONCLER', 'luxe', '#111111', '#f1f1f1'],
   ['ROLEX', 'montre', '#0b4a2c', '#f2efe4'], ['CARTIER', 'bijou', '#8a0c16', '#f6efe9'], ['OMEGA', 'montre', '#1a1a1a', '#f1f1f1'], ['TIFFANY & CO.', 'bijou', '#7ecfc3', '#f4fbfa'], ['HUGO BOSS', 'mode', '#111111', '#f0f0f0'], ['LACOSTE', 'mode', '#0b5a33', '#f3f6f3']],
  [['McDONALD\'S', '#fastfood', '#c4161c', '#fff4e0'], ['PIZZERIA NAPOLI', '#pizzeria', '#0d5c2e', '#fff6ea'], ['BOULANGERIE', '#boulangerie', '#12264a', '#fbf3e3'], ['SUSHI BAR', '#pizzeria', '#1a1a1a', '#f6f1ea'], ['CAFÉ', '#boulangerie', '#3b2416', '#f4ebe0'], ['GLACIER', '#boulangerie', '#e07aa0', '#fff4f8'],
   ['PATHÉ CINÉMA', 'cine', '#111111', '#1a1020'], ['ARCADE', 'tech', '#3a0f6b', '#1b1030'], ['BASIC-FIT', 'gym', '#111111', '#2a2d33'], ['COIFFEUR', 'coiffeur', '#222222', '#f4f4f4'], ['OPTICIEN', 'bijou', '#0b2a5b', '#f2f5fa'], ['LIBRAIRIE', 'mode', '#5a3a1a', '#f6efe4']]
];

// Lyon : le vrai Westfield La Part-Dieu (enseignes réelles, niveaux de couleur comme dans le vrai centre)
const SHOPS_LYON = [
  [['GALERIES LAFAYETTE', 'mode', '#111111', '#f4f1ec'], ['ZARA', 'mode', '#000000', '#f4f1ec'], ['PRIMARK', 'mode', '#0aa2d8', '#f3f6f8'], ['UNIQLO', 'mode', '#e60012', '#f6f6f6'], ["LEVI'S", 'mode', '#c41230', '#efe9e2'], ['LACOSTE', 'mode', '#0b5a33', '#f3f6f3'],
   ['APPLE STORE', '@apple', '#f5f5f7', '#ffffff'], ['ADIDAS', 'sport', '#0d0d0d', '#e9eef2'], ['COURIR', 'baskets', '#111111', '#efefef'], ['VANS', 'baskets', '#c8102e', '#f1f1f1'], ['DIOR', 'parfum', '#111111', '#f7f2ea'], ["L'OCCITANE", 'parfum', '#9a7b3c', '#faf4e8']],
  [['DECATHLON', 'sport', '#0082c3', '#eef5fa'], ['ABERCROMBIE & FITCH', 'mode', '#1a1a1a', '#e9e4da'], ['CELIO', 'mode', '#1a1a1a', '#f0f0f0'], ['DEVRED', 'mode', '#0b2a5b', '#f1f3f7'], ['DESIGUAL', 'mode', '#c8102e', '#f6f0ea'], ['JD SPORTS', 'baskets', '#111111', '#efefef'],
   ['DARTY', 'tech', '#e3001b', '#f4f4f4'], ['DYSON', 'tech', '#4a4a4a', '#efefef'], ['LEGO', 'jouet', '#e3000b', '#fff7d6'], ['LA GRANDE RÉCRÉ', 'jouet', '#e2007a', '#fff3f9'], ['ALAIN AFFLELOU', 'optique', '#0b2a5b', '#f2f5fa'], ['CLEOR', 'bijou', '#111111', '#f6efe9']],
  [['CARREFOUR', '#supermarche', '#004e9f', '#f3f6fb'], ["McDONALD'S", '#fastfood', '#c4161c', '#fff4e0'], ['IT VILLAGGIO', '#pizzeria', '#0d5c2e', '#fff6ea'], ['KUSMI TEA', '#boulangerie', '#2b2b2b', '#f4ebe0'], ['LA CURE GOURMANDE', '#boulangerie', '#6b1f2a', '#fbf1e6'], ['CAFÉ', '#boulangerie', '#3b2416', '#f4ebe0'],
   ['CINÉMA 18 SALLES', 'cine', '#111111', '#1a1020'], ['ARCADE', 'tech', '#3a0f6b', '#1b1030'], ['SALLE DE SPORT', 'gym', '#111111', '#2a2d33'], ['LA BOUTIQUE DU COIFFEUR', 'coiffeur', '#222222', '#f4f4f4'], ['KRYS', 'optique', '#d6001c', '#f7f7f7'], ['DECITRE', 'livre', '#5a3a1a', '#f6efe4']]
];
// niveaux : une couleur par étage pour se repérer (sol, panneaux, plan)
const LEVELS = [['NIVEAU 0', 'VERT', '#22b36b'], ['NIVEAU 1', 'BLEU', '#2f7fe0'], ['NIVEAU 2', 'ORANGE', '#ff8a2a']];
const LEVEL_TXT = { def: ['Sport, mode & tech', 'Luxe, montres & bijoux', 'Restos, cinéma & sport'], lyon: ['Mode, Apple & baskets', 'Sport, maison & jouets', 'Carrefour, restos & cinéma'] };

export function makeMall(X) {
  // X : { V, T, label, makePerson, randLook, animate, panel, closePanel, toastV, save, pay, advance, food, shop, enterShoeShop, enterLux, hud }
  const V = X.V, T = X.T, FIT = makeFit(X.T);
  let G = null, doors = [], escal = [], npcs = [], chairs = [], O0 = MO, SG2 = null, sNpcs = [];
  const CITY = X.cityId ? X.cityId() : '', PD = CITY === 'lyon', SH = PD ? SHOPS_LYON : SHOPS, LT = LEVEL_TXT[PD ? 'lyon' : 'def'];
  const INST = {};   // instances (vêtements, chaussures…) : un seul InstancedMesh par forme
  const inst = (key, geo, x, y, z, ry, col, sc) => { (INST[key] = INST[key] || { geo, list: [] }).list.push([x, y, z, ry || 0, col, sc || 1]) };
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t };
  const M = (o) => new T.MeshStandardMaterial(o);
  const box = (w, h, d, m, x, y, z, parent) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = false; b.receiveShadow = true; (parent || G).add(b); return b };
  const signTex = (txt, bg, fg) => tex(512, 96, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; let s = 58; g.font = `800 ${s}px Barlow, Arial`; while (g.measureText(txt).width > w - 40 && s > 20) { s -= 4; g.font = `800 ${s}px Barlow, Arial` } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 2) });
  const shopSign = (txt, bg, fg) => tex(1024, 112, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,.10)'); q.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = q; g.fillRect(0, 0, w, h); let s = 66; const F = () => { g.font = `700 ${s}px Montserrat, 'Helvetica Neue', Arial, sans-serif` }; F(); try { g.letterSpacing = '6px' } catch (e) {} while (g.measureText(txt).width > w - 80 && s > 24) { s -= 3; F() } g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = fg; g.shadowBlur = fg === '#ffffff' ? 14 : 0; g.fillStyle = fg; g.fillText(txt, w / 2, h / 2 + 3) });
  const dbl = m => { const k = m.clone(); k.material = m.material; m.material.side = T.FrontSide; k.rotation.y += Math.PI; const e = .012; m.position.x += Math.sin(m.rotation.y) * e; m.position.z += Math.cos(m.rotation.y) * e; k.position.x += Math.sin(k.rotation.y) * e; k.position.z += Math.cos(k.rotation.y) * e; G.add(k); return m };   // panneau lisible des deux côtés
  // ⚡ tout ce qui ne bouge pas est fusionné (par matériau, étage et côté) : des milliers de petits objets deviennent quelques dizaines
  function fuse(skip) { G.updateMatrixWorld(true); const inv = G.matrixWorld.clone().invert(), B = new Map(), L = [], M4 = new T.Matrix4(), bx = new T.Box3(), c = new T.Vector3(), walk = o => { if (skip.has(o)) return; if (!o.visible) return; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material) && o.geometry.attributes.normal) L.push(o); for (const k of o.children) walk(k) }; for (const o of G.children) walk(o);
    for (const o of L) { const m = o.material, g0 = o.geometry; M4.multiplyMatrices(inv, o.matrixWorld); const g = g0.index ? g0.toNonIndexed() : g0.clone(); for (const k of Object.keys(g.attributes)) if (!/^(position|normal|uv)$/.test(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); g.morphAttributes = {}; g.applyMatrix4(M4); if (M4.determinant() < 0) { const a = g.attributes.position.array, n = g.attributes.normal.array, u = g.attributes.uv.array; for (let i = 0; i < a.length; i += 9) for (let j = 0; j < 3; j++) { let t = a[i + 3 + j]; a[i + 3 + j] = a[i + 6 + j]; a[i + 6 + j] = t; t = n[i + 3 + j]; n[i + 3 + j] = n[i + 6 + j]; n[i + 6 + j] = t } for (let i = 0; i < u.length; i += 6) for (let j = 0; j < 2; j++) { const t = u[i + 2 + j]; u[i + 2 + j] = u[i + 4 + j]; u[i + 4 + j] = t } }
      g.computeBoundingBox(); g.boundingBox.getCenter(c); const f = c.y > 12.7 ? 2 : c.y > 6.2 ? 1 : 0, zone = Math.abs(c.z) < CZ ? 'c' : (c.z < 0 ? 'g' : 'd') + Math.floor((c.x + 40) / 27), h = x => x && x.getHex ? x.getHex() : 0;
      const key = [m.type, h(m.color), m.map && m.map.uuid, (m.roughness || 0).toFixed(1), (m.metalness || 0).toFixed(1), h(m.emissive), m.emissiveIntensity, m.emissiveMap && m.emissiveMap.uuid, m.transparent, m.opacity, m.side, m.toneMapped, f, zone].join('|'); const b = B.get(key) || B.set(key, { m, l: [] }).get(key); b.l.push(g) }
    for (const o of L) o.parent && o.parent.remove(o); for (const { m, l } of B.values()) { const g = mergeGeometries(l, false); if (!g) continue; const o = new T.Mesh(g, m); o.receiveShadow = true; G.add(o); l.forEach(x => x.dispose()) } }
  const BL = [];   // obstacles du rez-de-chaussée (bacs, arbres) : [x, z, rayon]
  // 🌿 décoration : plafonds blancs, rubans de lumière, arbres, bancs, suspensions, claustras en bois
  function decor() { const ceil = M({ color: 0xfbfaf7, roughness: .9, emissive: 0xfff4e2, emissiveIntensity: .6 }), led = new T.MeshBasicMaterial({ color: 0xfff1d4, toneMapped: false }), band = M({ color: 0xf7f5f1, roughness: .5 }), wood = M({ color: 0xb98a58, roughness: .6 }), brass = M({ color: 0xc9a25c, metalness: .85, roughness: .25 }), stone = M({ color: 0xe9e5dd, roughness: .55 }), earth = M({ color: 0x3b2a1e, roughness: 1 }), trunk = M({ color: 0x6d5238, roughness: .9 }), leaves = [0x6fa84e, 0x86bd5c, 0x558f42].map(c => M({ color: c, roughness: .95, emissive: c, emissiveIntensity: .12 })), ico = new T.IcosahedronGeometry(1, 1), ico0 = new T.IcosahedronGeometry(1, 0);
    for (let f = 0; f < 3; f++) { const y = f < 2 ? FLOOR_Y[f + 1] - .44 : 19.42; for (const s of [-1, 1]) { box(80, .06, CZ - 5.5 + .4, ceil, 0, y, s * (CZ + 5.5) / 2); if (f === 2) box(80, .06, SD + 1, ceil, 0, y, s * (CZ + SD / 2 + .5)); { const y0 = FLOOR_Y[f] + 5.15; box(80, y - y0, .12, band, 0, (y + y0) / 2, s * (CZ + .12)); box(80, .05, .08, led, 0, y0 + .05, s * (CZ + .02)) } for (const z of [6.6, 9.9]) box(76, .03, .16, led, 0, y - .04, s * z); for (let x = -36; x <= 36; x += 4) box(.5, .03, .5, led, x, y - .04, s * 8.25) } if (f < 2) for (const s of [-1, 1]) box(16, .06, 11, ceil, s * 32, y, 0);
      if (f) for (const s of [-1, 1]) { const e = FLOOR_Y[f] - .2; box(48.2, .62, .1, band, 0, e, s * 5.44); box(48.2, .05, .13, led, 0, e - .3, s * 5.43); box(.1, .62, 11, band, s * 23.94, e, 0); box(.13, .05, 11, led, s * 23.93, e - .3, 0) } }
    // claustras en bois + grand mur végétal aux deux bouts
    for (const s of [-1, 1]) for (let z = -18; z <= 18; z += .62) { if (Math.abs(z) < 7.4 && s < 0) continue; box(.14, 19, .2, wood, s * 39.66, 9.6, z) }
    const plant = (x, z, f, h, r) => { const y = FLOOR_Y[f]; const pt = new T.Mesh(new T.CylinderGeometry(r, r * .86, .8, 24), stone); pt.position.set(x, y + .4, z); G.add(pt); const er = new T.Mesh(new T.CylinderGeometry(r * .9, r * .9, .04, 24), earth); er.position.set(x, y + .79, z); G.add(er); const tr = new T.Mesh(new T.CylinderGeometry(.07, .13, h, 8), trunk); tr.position.set(x, y + .8 + h / 2, z); G.add(tr);
      for (let k = 0; k < 34; k++) { const a = k * 2.4, u = k / 33, yy = (u - .5) * 1.5 * r, rr = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) * r * (.55 + (k * 7 % 5) * .12), l = new T.Mesh(ico0, leaves[k % 3]), s = r * (.24 + (k * 13 % 7) * .025); l.position.set(x + Math.cos(a) * rr, y + .8 + h + yy + r * .35, z + Math.sin(a) * rr); l.scale.set(s, s * .8, s); l.rotation.set(k, a, k * 2); G.add(l) } };
    for (const x of [-20, 20]) { plant(x, 0, 0, 3.4, 1.5); BL.push([x, 0, 2.6]); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, b = box(.92, .09, .62, wood, x + Math.cos(a) * 2.1, .46, Math.sin(a) * 2.1); b.rotation.y = -a + Math.PI / 2 } const ft = new T.Mesh(new T.CylinderGeometry(1.75, 1.75, .42, 24), stone); ft.position.set(x, .21, 0); G.add(ft) }
    for (const x of [-29, 29]) for (const z of [-4.2, 4.2]) { if (x * z > 0) continue; plant(x, z, 0, 1.3, .7); BL.push([x, z, 1]) }
    for (const f of [1, 2]) for (let x = -20; x <= 20; x += 8) for (const s of [-1, 1]) { box(1.7, .55, .45, stone, x, FLOOR_Y[f] + .28, s * 5.95); for (let k = 0; k < 5; k++) { const l = new T.Mesh(ico, leaves[(k + f) % 3]); l.position.set(x - .66 + k * .33, FLOOR_Y[f] + .66 + (k % 2) * .08, s * 5.95); l.scale.setScalar(.27); G.add(l) } }
    // suspensions lumineuses dans l'atrium, à des hauteurs différentes
    for (let k = 0; k < 15; k++) { const x = -21 + k * 3, z = ((k * 37) % 7 - 3) * 1.05, y = 11 + ((k * 53) % 9) * .62, s = new T.Mesh(new T.SphereGeometry(.34 + (k % 3) * .1, 16, 12), led); s.position.set(x, y, z); G.add(s); box(.02, 19.4 - y, .02, brass, x, (19.4 + y) / 2, z); const rg = new T.Mesh(new T.TorusGeometry(.52 + (k % 3) * .1, .025, 6, 28), brass); rg.position.set(x, y, z); rg.rotation.x = 1.57; G.add(rg) }
    // fontaine à étages
    for (const [r, h, y] of [[1.5, .22, 1.15], [.8, .18, 1.75]]) { const v = new T.Mesh(new T.CylinderGeometry(r, r * .7, h, 28), stone); v.position.set(0, y, 0); G.add(v); const w = new T.Mesh(new T.CircleGeometry(r * .92, 28).rotateX(-Math.PI / 2), M({ color: 0x3aa6c9, roughness: .05, metalness: .3 })); w.position.set(0, y + h / 2 + .01, 0); G.add(w) } const fu = new T.Mesh(new T.CylinderGeometry(.22, .3, 1.9, 14), stone); fu.position.y = 1; G.add(fu);
    const jet = M({ color: 0xdff3fb, transparent: true, opacity: .5, roughness: .1 }); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283, t = new T.Mesh(new T.TorusGeometry(.75, .03, 5, 12, Math.PI), jet); t.position.set(Math.cos(a) * 1.95, .75, Math.sin(a) * 1.95); t.rotation.y = -a; G.add(t) } const j0 = new T.Mesh(new T.CylinderGeometry(.03, .07, 1.1, 8), jet); j0.position.y = 2.4; G.add(j0) }
  const light = c => { const L = new T.Color(c); return L.getHSL({}).l > .55 ? '#111111' : '#ffffff' };


  // ---- formes des articles (faites une fois) ----
  let GEOS = null;
  function geos() {
    if (GEOS) return GEOS;
    const sh = pts => { const S = new T.Shape(); pts.forEach(([x, y], i) => i ? S.lineTo(x, y) : S.moveTo(x, y)); S.closePath(); return S };
    const ex = (pts, d, bev) => { const g = new T.ExtrudeGeometry(sh(pts), { depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -d / 2); g.computeVertexNormals(); return g };
    const neck = [[.09, .34], [.05, .3], [0, .29], [-.05, .3], [-.09, .34]];
    GEOS = {
      tee: ex([[-.09, .34], [-.23, .3], [-.34, .16], [-.26, .08], [-.22, .13], [-.22, -.3], [.22, -.3], [.22, .13], [.26, .08], [.34, .16], [.23, .3]].concat(neck), .035, .014),
      hoodie: ex([[-.09, .36], [-.25, .31], [-.34, .02], [-.37, -.27], [-.28, -.28], [-.25, .0], [-.24, -.33], [.24, -.33], [.25, .0], [.28, -.28], [.37, -.27], [.34, .02], [.25, .31]].concat(neck.map(([x, y]) => [x, y + .02])), .05, .018),
      pants: ex([[-.2, .46], [.2, .46], [.22, -.5], [.06, -.5], [0, .06], [-.06, -.5], [-.22, -.5]], .04, .014),
      shoe: (() => { const g = ex([[-.15, 0], [.15, 0], [.155, .035], [.07, .055], [.01, .1], [-.02, .125], [-.13, .13], [-.155, .08]], .1, .012); return g })(),
      sole: new T.BoxGeometry(.32, .028, .115),
      hanger: new T.BoxGeometry(.4, .014, .014),
      fold: new T.BoxGeometry(.34, .05, .27),
      bag: new T.BoxGeometry(.34, .25, .14),
      handle: new T.TorusGeometry(.1, .012, 6, 16, Math.PI),
      bottle: new T.CylinderGeometry(.045, .055, .16, 10),
      watch: new T.TorusGeometry(.04, .012, 6, 14)
    };
    return GEOS;
  }
  const hx = c => typeof c === 'number' ? c : parseInt(String(c).replace('#', ''), 16);
  // vêtements : portants le long des murs + présentation de face au fond + table de pliés
  function wares(type, f, sx, side, pal) {
    const y = FLOOR_Y[f], zb = side * (CZ + SD), zIn = d => side * (CZ + d), Gm = geos(), pick = k => pal[k % pal.length];
    const bar = (len, x, yy, z, alongZ) => box(alongZ ? .04 : len, .04, alongZ ? len : .04, M({ color: 0xb9bcc2, metalness: .8, roughness: .25 }), x, yy, z);
    const clothes = /mode|sport|jordan|luxe/.test(type), shoes = /baskets|sport|jordan/.test(type);
    // fond : vêtements présentés de face (haut) + pantalons (bas)   — ou mur de chaussures
    if (type === 'baskets') shoeWall(y, sx, zb - side * .3, side, pal, 5);
    else if (clothes) { bar(SW - 1.8, sx, y + 3.05, zb - side * .3); bar(SW - 1.8, sx, y + 1.62, zb - side * .3);
      for (let k = 0, x = sx - 4.3; x <= sx + 4.3; x += .66, k++) { const z = zb - side * .36; inst('hanger', Gm.hanger, x, y + 3.02, z, 0, 0xdedede); inst(k % 3 === 1 ? 'hoodie' : 'tee', k % 3 === 1 ? Gm.hoodie : Gm.tee, x, y + 2.66, z, 0, pick(k));
        inst('hanger', Gm.hanger, x, y + 1.6, z, 0, 0xdedede); inst('pants', Gm.pants, x, y + 1.12, z, 0, pick(k + 2)) } }
    if (shoes && type !== 'baskets') { /* étagère de chaussures sur le mur de droite */ }
    // murs latéraux : portants avec vêtements de côté (ou chaussures)
    for (const dx of [-1, 1]) { const xw = sx + dx * (SW / 2 - .55), z0 = 1.3, z1 = dx > 0 ? 4.4 : SD - 1.1;
      if (type === 'baskets' || (shoes && dx > 0)) { shoeWallSide(y, sx + dx * (SW / 2 - .35), side, z0, z1, dx, pal); continue }
      if (!clothes) continue;
      bar(z1 - z0, xw, y + 2.05, side * (CZ + (z0 + z1) / 2), true); for (const zz of [z0, z1]) box(.05, 2.05, .05, M({ color: 0xb9bcc2, metalness: .8 }), xw, y + 1.02, zIn(zz));
      const step = type === 'luxe' ? .42 : .15;
      for (let k = 0, d = z0 + .15; d < z1 - .1; d += step, k++) { const g = (k >> 2) % 3, key = g === 0 ? 'tee' : g === 1 ? 'hoodie' : 'pants';
        inst(key, Gm[key], xw, y + (key === 'pants' ? 1.48 : 1.7), zIn(d), Math.PI / 2, pick(k >> 1)) } }
    // table centrale : piles de pliés
    if (clothes && type !== 'luxe') { box(2.6, .78, 1.3, M({ color: 0xc9a77c, roughness: .6 }), sx - .6, y + .39, zIn(4.7));
      for (let i = 0; i < 6; i++) { const tx = sx - 1.5 + (i % 3) * .9, tz = zIn(4.7 + (i < 3 ? -.32 : .32)); for (let h = 0; h < 6; h++) inst('fold', Gm.fold, tx, y + .81 + h * .05, tz, (h % 2) * .05, pick(i + (h > 2 ? 1 : 0))) } }
    if (type === 'luxe') { for (let r = 0; r < 2; r++) { box(SW - 2.2, .06, .55, M({ color: 0xf5efe4 }), sx, y + 1.1 + r * 1.15, zb - side * .5);
        for (let k = 0; k < 7; k++) { const x = sx - 3.6 + k * 1.2, z = zb - side * .5, yy = y + 1.27 + r * 1.15; inst('bag', Gm.bag, x, yy, z, 0, pick(k + r)); inst('handle', Gm.handle, x, yy + .12, z, 0, pick(k + r)) } } }
    if (type === 'parfum') for (let r = 0; r < 3; r++) { box(SW - 2, .06, .5, M({ color: 0xffffff }), sx, y + 1 + r * 1.1, zb - side * .5); for (let k = 0; k < 18; k++) inst('bottle', Gm.bottle, sx - 4.2 + k * .5, y + 1.11 + r * 1.1, zb - side * .5, 0, pick(k + r)) }
    if (type === 'montre' || type === 'bijou' || type === 'optique') for (const dx of [-2.6, 0, 2.6]) { box(2, .95, .8, M({ color: 0x1a1a1a, roughness: .4 }), sx + dx, y + .47, zIn(3.6)); box(2, .4, .8, M({ color: 0xcfe8f2, transparent: true, opacity: .3, roughness: .02 }), sx + dx, y + 1.15, zIn(3.6));
      for (let k = 0; k < 6; k++) inst('watch', Gm.watch, sx + dx - .75 + k * .3, y + 1.0, zIn(3.6), 0, pick(k)) }
    if (type === 'apple' || type === '@apple') { // tables en bois clair avec les MacBook ouverts, iPhone, iPad, AirPods, Watch + grand écran au fond
      const wood = M({ color: 0xd9c3a0, roughness: .55 }), alu = M({ color: 0xd6d8dc, metalness: .85, roughness: .25 }), scr = M({ color: 0x0b1220, emissive: 0x3a6fd8, emissiveIntensity: .55, roughness: .2 }), wht = M({ color: 0xfbfbfb, roughness: .2 }), blk = M({ color: 0x111214, roughness: .3, metalness: .4 });
      const wall = box(SW - 2.4, 2.2, .06, M({ color: 0x0b0d12, emissive: 0x9fb8ff, emissiveIntensity: .35 }), sx, y + 2.4, zb - side * .2);
      for (const [dx, dd] of [[-2.7, 2.4], [2.7, 2.4], [0, 4.6]]) { const tz = zIn(dd); box(2.8, .06, 1.1, wood, sx + dx, y + .9, tz); for (const ox of [-1.25, 1.25]) box(.08, .88, 1, wood, sx + dx + ox, y + .45, tz);
        for (let k = 0; k < 3; k++) { const mx = sx + dx - .9 + k * .9; box(.34, .014, .23, alu, mx, y + .94, tz + side * .12); const sc = new T.Mesh(new T.BoxGeometry(.34, .22, .008), alu); sc.position.set(mx, y + 1.05, tz + side * .23); sc.rotation.x = side * -.25; G.add(sc);
          const gl = new T.Mesh(new T.PlaneGeometry(.31, .19), scr); gl.position.set(0, 0, side * -.006); if (side > 0) gl.rotation.y = Math.PI; sc.add(gl) }
        for (let k = 0; k < 5; k++) { const ph = box(.075, .008, .155, k % 2 ? blk : alu, sx + dx - 1.1 + k * .55, y + .937, tz - side * .3); ph.rotation.y = .1 }
        for (let k = 0; k < 3; k++) { box(.05, .022, .045, wht, sx + dx - .8 + k * .8, y + .944, tz - side * .45); box(.042, .044, .012, blk, sx + dx - .55 + k * .8, y + .955, tz - side * .45) } }
      return true }
    return clothes || /baskets|luxe|parfum|montre|bijou|optique/.test(type);
  }
  function shoeWall(y, sx, z, side, pal, rows) { const Gm = geos();
    for (let r = 0; r < rows; r++) { box(SW - 1.6, .04, .42, M({ color: 0xf4f4f4, roughness: .3 }), sx, y + .45 + r * .56, z - side * .12);
      for (let k = 0, x = sx - 4.3; x <= sx + 4.3; x += .4, k++) { const c = pal[(k + r) % pal.length], ry = side < 0 ? 0 : Math.PI; inst('shoe', Gm.shoe, x, y + .49 + r * .56, z - side * .12, ry, c); inst('sole', Gm.sole, x, y + .485 + r * .56, z - side * .12, ry, 0xf2f2f2) } } }
  function shoeWallSide(y, xw, side, z0, z1, dx, pal) { const Gm = geos();
    for (let r = 0; r < 5; r++) { box(.42, .04, z1 - z0, M({ color: 0xf4f4f4, roughness: .3 }), xw - dx * .12, y + .45 + r * .56, side * (CZ + (z0 + z1) / 2));
      for (let k = 0, d = z0 + .2; d < z1 - .1; d += .4, k++) { const z = side * (CZ + d), ry = dx > 0 ? -Math.PI / 2 : Math.PI / 2; inst('shoe', Gm.shoe, xw - dx * .12, y + .49 + r * .56, z, ry, pal[(k + r) % pal.length]); inst('sole', Gm.sole, xw - dx * .12, y + .485 + r * .56, z, ry, 0xf2f2f2) } } }
  function finishInst() {
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3(), col = new T.Color();
    const ZN = []; for (const k in INST) { const { geo, list } = INST[k]; const mat = M({ color: 0xffffff, roughness: /bag|handle|watch/.test(k) ? .35 : .85, metalness: k === 'watch' ? .7 : 0, transparent: k === 'bottle', opacity: k === 'bottle' ? .85 : 1 });
      const Z = new Map(); for (const e1 of list) { const kz = (e1[1] > 12.7 ? 2 : e1[1] > 6.2 ? 1 : 0) + ',' + Math.round(e1[0] / 12) + ',' + Math.sign(e1[2]); (Z.get(kz) || Z.set(kz, []).get(kz)).push(e1) }   // un paquet par boutique : seules les boutiques proches sont dessinées
      for (const [kz, L2] of Z) { const im = new T.InstancedMesh(geo, mat, L2.length); L2.forEach(([x, y, z, ry, c, s], i) => { e.set(0, ry, 0); q.setFromEuler(e); v.set(x, y, z); sc.setScalar(s); m4.compose(v, q, sc); im.setMatrixAt(i, m4); col.setHex(hx(c)); im.setColorAt(i, col) });
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.receiveShadow = true; im.computeBoundingSphere(); const [f, xx] = kz.split(',').map(Number); ZN.push({ im, f, x: xx * 12 }); G.add(im) } }
    G.userData.zones = ZN;
  }
  // ---- repérage : panneaux drapeau, totems « vous êtes ici », bandes de couleur du niveau ----
  function bladeSign(f, sx, side, name, bg) { const L = LEVELS[f];
    const t = tex(512, 160, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = L[2]; g.fillRect(0, 0, 26, h); g.fillStyle = bg === '#f5f5f7' || bg === '#ffffff' ? '#111' : bg; g.fillRect(26, h - 14, w, 14);
      g.fillStyle = '#111'; let s = 64; g.font = `800 ${s}px Barlow, Arial`; while (g.measureText(name).width > w - 70 && s > 22) { s -= 4; g.font = `800 ${s}px Barlow, Arial` } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2 + 13, h / 2 - 4) });
    const m = new T.Mesh(new T.PlaneGeometry(2.1, .66), new T.MeshBasicMaterial({ map: t, side: T.DoubleSide })); m.position.set(sx + SW / 2 - 1.2, FLOOR_Y[f] + 4.15, side * (CZ - .75)); m.rotation.y = Math.PI / 2; G.add(m); dbl(m);
    box(.04, .5, .04, M({ color: 0x222222 }), sx + SW / 2 - 1.2, FLOOR_Y[f] + 4.7, side * (CZ - .75)) }
  function totem(f, x, z, ry) { const L = LEVELS[f], list = SH[f];
    const t = tex(512, 1024, (g, w, h) => { g.fillStyle = '#16181d'; g.fillRect(0, 0, w, h); g.fillStyle = L[2]; g.fillRect(0, 0, w, 150);
      g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = '800 58px Barlow, Arial'; g.fillText(L[0] + ' · ' + L[1], 28, 72); g.font = '600 30px Barlow, Arial'; g.fillText(LT[f], 28, 122);
      g.font = '800 30px Barlow, Arial'; g.fillStyle = '#ffc83d'; g.fillText('📍 VOUS ÊTES ICI', 28, 200);
      list.forEach((S, i) => { const yy = 262 + i * 58; g.fillStyle = i < 6 ? '#2a2e36' : '#22262d'; g.fillRect(20, yy - 38, w - 40, 50); g.fillStyle = '#fff'; g.font = '700 30px Barlow, Arial'; g.fillText((i < 6 ? '◀ ' : '▶ ') + S[0], 36, yy) });
      g.fillStyle = '#9aa3b2'; g.font = '600 24px Barlow, Arial'; g.fillText('◀ à gauche · ▶ à droite (en venant de l’entrée)', 28, h - 40) });
    const gt = new T.Group(); gt.position.set(x, FLOOR_Y[f], z); gt.rotation.y = ry; G.add(gt);
    box(1.5, 3, .3, M({ color: 0x16181d, roughness: .4 }), 0, 1.5, 0, gt); for (const sz of [1, -1]) { const pl = new T.Mesh(new T.PlaneGeometry(1.36, 2.72), new T.MeshBasicMaterial({ map: t })); pl.position.set(0, 1.6, sz * .16); if (sz < 0) pl.rotation.y = Math.PI; gt.add(pl) } }
  function levelDecor(f) { const L = LEVELS[f], y = FLOOR_Y[f], c = M({ color: L[2], emissive: L[2], emissiveIntensity: .35, roughness: .5 });
    for (const sz of [-1, 1]) box(76, .025, .35, c, 0, y + .013, sz * (CZ - .35));
    // grand numéro du niveau au-dessus des escalators
    const t = tex(512, 192, (g, w, h) => { g.fillStyle = L[2]; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 92px Barlow, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L[0], w / 2, 70); g.font = '700 38px Barlow, Arial'; g.fillText(LT[f], w / 2, 150) });
    for (const sx of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(5.4, 2), new T.MeshBasicMaterial({ map: t, side: T.DoubleSide })); m.position.set(sx * 39.3, y + 4.4, 0); m.rotation.y = -sx * Math.PI / 2; G.add(m) }
  }

  function build() {
    if (G) return; G = new T.Group(); G.position.set(MO.x, 0, MO.z); V.S.add(G); G.visible = false;
    // sol en marbre clair, plafonds, verrière
    const marble = tex(1024, 1024, (g, w, h) => { const n = 8, s = w / n; g.fillStyle = '#d9cfc0'; g.fillRect(0, 0, w, h); for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const k = (Math.random() - .5) * 12, dk = a === 0 || b === 0, C = dk ? [150, 133, 112] : [219, 209, 194]; g.fillStyle = `rgb(${C.map(v => v + k | 0)})`; g.fillRect(a * s, b * s, s, s) }
      for (let k = 0; k < 9000; k++) { const v = 90 + Math.random() * 150 | 0; g.fillStyle = `rgba(${v},${v - 12},${v - 28},.20)`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, .8 + Math.random() * 2.2, 0, 7); g.fill() } for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(150,128,100,${.06 + Math.random() * .12})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let q = 0; q < 7; q++) { x += (Math.random() - .5) * 150; y += (Math.random() - .5) * 150; g.lineTo(x, y) } g.stroke() }
      g.strokeStyle = 'rgba(110,94,74,.35)'; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k <= n; k++) { g.moveTo(k * s, 0); g.lineTo(k * s, h); g.moveTo(0, k * s); g.lineTo(w, k * s) } g.stroke(); g.fillStyle = '#b8924f'; for (const k of [s - 2, w - 2]) { g.fillRect(k, 0, 4, h); g.fillRect(0, k, w, 4) } });
    marble.wrapS = marble.wrapT = T.RepeatWrapping;
    const floorM = M({ map: marble, roughness: .17, metalness: .02 }), ceilM = M({ color: 0xf4f4f2, roughness: .9 }), wallM = M({ color: 0xdedbd6, roughness: .8 });
    const railM = M({ color: 0xbfe3ee, transparent: true, opacity: .35, roughness: .05, metalness: .2 }), steel = M({ color: 0xc9ccd0, metalness: .8, roughness: .3 });
    const L = 80, Wd = 2 * (CZ + SD + 1);
    const fbox = (w, h, d, mt, x, y, z) => { const g = new T.BoxGeometry(w, h, d).translate(x, y, z); g.setAttribute('uv', new T.BufferAttribute(worldUV(g, 1 / 8), 2)); const o = new T.Mesh(g, mt); o.receiveShadow = true; G.add(o); return o };
    for (let f = 0; f < 3; f++) {
      const y = FLOOR_Y[f];
      if (f === 0) fbox(L, .2, Wd, floorM, 0, y - .1, 0);
      else { // dalle percée par l'atrium
        fbox(L, .4, Wd / 2 - 5.5, floorM, 0, y - .2, (Wd / 2 + 5.5) / 2); fbox(L, .4, Wd / 2 - 5.5, floorM, 0, y - .2, -(Wd / 2 + 5.5) / 2);
        fbox(L / 2 - 24, .4, 11, floorM, (L / 2 + 24) / 2, y - .2, 0); fbox(L / 2 - 24, .4, 11, floorM, -(L / 2 + 24) / 2, y - .2, 0);
        // garde-corps vitrés autour de l'atrium
        for (const sz of [-1, 1]) { box(48, 1.05, .06, railM, 0, y + .55, sz * 5.5); box(48, .06, .12, steel, 0, y + 1.1, sz * 5.5) }
        for (const sx of [-1, 1]) { box(.06, 1.05, 11, railM, sx * 24, y + .55, 0); box(.12, .06, 11, steel, sx * 24, y + 1.1, 0) }
      }
      if (f < 2) { const c = box(L, .3, Wd, ceilM, 0, FLOOR_Y[f + 1] - .55, 0); c.visible = false }   // plafond caché : on voit les étages au-dessus (atrium)
      // magasins des deux côtés
      SH[f].forEach((S, i) => { const side = i < 6 ? -1 : 1, sx = XS[i % 6]; shopFront(f, sx, side, S) });
      // spots lumineux au plafond du couloir
      for (let x = -36; x <= 36; x += 8) for (const z of [-8.5, 8.5]) box(1.2, .08, 1.2, M({ color: 0xffffff, emissive: 0xfff6e0, emissiveIntensity: 1 }), x, y + (f === 2 ? 6.3 : 5.9), z);
    }
    for (let f = 0; f < 3; f++) { levelDecor(f); totem(f, -32, -7.5, 0); totem(f, 32, 7.5, Math.PI); if (f === 0) totem(0, -35, 6.5, Math.PI / 2) }
    // murs du bout + verrière
    for (const sx of [-1, 1]) box(.4, 20, Wd, wallM, sx * L / 2, 10, 0);
    box(L, .2, 12, M({ color: 0xbfe0ff, transparent: true, opacity: .25, roughness: .05 }), 0, 19.6, 0);
    for (let x = -38; x <= 38; x += 4) box(.15, .3, 12, steel, x, 19.5, 0);
    // entrée principale (côté x = -40) : grandes portes vitrées
    const ent = signTex(V.mallName || 'CENTRE COMMERCIAL', '#111827', '#ffffff'); box(14, 1.6, .2, M({ map: ent }), -39.7, 5.2, 0).rotation.y = Math.PI / 2;
    // escalators aux deux bouts de l'atrium (montée / descente)
    for (let f = 0; f < 2; f++) for (const sx of [-1, 1]) escalator(f, sx);
    // fontaine + palmiers au rez-de-chaussée
    const fon = new T.Mesh(new T.CylinderGeometry(3.2, 3.4, .7, 32), M({ color: 0xdcd6cc, roughness: .6 })); fon.position.set(0, .35, 0); G.add(fon);
    const eau = new T.Mesh(new T.CircleGeometry(2.9, 32).rotateX(-Math.PI / 2), M({ color: 0x3aa6c9, roughness: .05, metalness: .3 })); eau.position.set(0, .66, 0); G.add(eau);
    decor();
    // espace restauration autour de la fontaine : tables, chaises, on s'assoit pour manger
    { const wood = M({ color: 0x8a6440, roughness: .6 }), whiteM = M({ color: 0xf3f1ec, roughness: .4 }), met = M({ color: 0x2b2d31, metalness: .6, roughness: .4 });
      for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const tx = sx * (10 + (k % 2) * 6), tz = k < 2 ? -3.4 : 3.4;
        const t1 = new T.Mesh(new T.CylinderGeometry(.5, .5, .05, 20), whiteM); t1.position.set(tx, .75, tz); G.add(t1); const pd = new T.Mesh(new T.CylinderGeometry(.05, .25, .74, 10), met); pd.position.set(tx, .37, tz); G.add(pd);
        for (const [ox, oz] of [[.85, 0], [-.85, 0], [0, .85], [0, -.85]]) { const ry = Math.atan2(-ox, -oz), cx = tx + ox, cz = tz + oz; box(.44, .05, .44, wood, cx, .46, cz).rotation.y = ry; const bk = box(.44, .45, .05, wood, cx - Math.sin(ry) * .22, .7, cz - Math.cos(ry) * .22); bk.rotation.y = ry; for (const [lx, lz] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) { const c0 = Math.cos(ry), s0 = Math.sin(ry); box(.035, .46, .035, met, cx + lx * c0 + lz * s0, .23, cz - lx * s0 + lz * c0) } chairs.push({ x: cx, z: cz, ry, f: 0 }) } }
      V.mallSpots.push({ x: -13, z: 0, f: 0, r: 5, kind: 'mall', a: 'sit', ic: '🍽️ S\'asseoir et manger' }, { x: 13, z: 0, f: 0, r: 5, kind: 'mall', a: 'sit', ic: '🍽️ S\'asseoir et manger' }) }
    // passants qui font les boutiques
    finishInst();
    if (PD) partDieu(L, Wd, steel);
    fuse(new Set(doors.flatMap(d => [d.L, d.R])));
    for (let k = 0; k < 14; k++) { const P = X.makePerson(X.randLook()); const f = k % 3; P.g.position.set(MO.x - 34 + Math.random() * 68, FLOOR_Y[f], MO.z + (Math.random() < .5 ? -1 : 1) * (6.5 + Math.random() * 3.5)); V.S.add(P.g); npcs.push({ P, f, dir: Math.random() < .5 ? -1 : 1, sp: .8 + Math.random() * .7, pause: 0 }) }
  }
  function shopFront(f, sx, side, S) {
    const [name, type, bg, inside] = S, y = FLOOR_Y[f], zf = side * CZ, zb = side * (CZ + SD);
    const frame = M({ color: bg, roughness: .4, metalness: .3 }), glass = M({ color: 0xcfe8f2, transparent: true, opacity: .28, roughness: .03, metalness: .1 });
    const inM = M({ color: inside, roughness: .7 }), dark = new T.Color(inside).getHSL({}).l < .3;
    // intérieur : sol, murs, plafond lumineux
    box(SW, .05, SD, M({ color: dark ? 0x2a2a2c : 0xd8d2c8, roughness: .5 }), sx, y + .03, side * (CZ + SD / 2));
    box(SW, 5.2, .2, inM, sx, y + 2.6, zb); for (const dx of [-1, 1]) box(.2, 5.2, SD, inM, sx + dx * SW / 2, y + 2.6, side * (CZ + SD / 2));
    box(SW, .1, SD, M({ color: 0xffffff, emissive: 0xfffaf0, emissiveIntensity: .55 }), sx, y + 5.2, side * (CZ + SD / 2));
    // rayons avec produits (couleurs selon le type)
    const palette = { sport: [0xffffff, 0x111111, 0xd7263d, 0x1f4f9c], jordan: [0xb0001e, 0x111111, 0xffffff], luxe: [0x3b2a1a, 0xc9a25c, 0x111111, 0xe9dccb], montre: [0xc9a25c, 0xd9d9d9], bijou: [0xe9c46a, 0xdfe7ef], parfum: [0xf2c6d0, 0xc9a25c, 0xe8e2d6], tech: [0x1c1d22, 0xd0d4da, 0x3a7bd5], mode: [0x2a3550, 0xd9cfc0, 0x8b1a1a, 0x6f747c, 0xf2f2f2, 0x1c1c1c, 0x4d6b3c], chaussures: [0xffffff, 0x111111, 0xb0001e, 0x1f4f9c, 0xe9e2d6], baskets: [0xffffff, 0x111111, 0xb0001e, 0x1f4f9c, 0xe9e2d6, 0x2f7d32], maillots: [0x0b2a6e, 0xffffff, 0xd7263d, 0x111111], jouet: [0xe3000b, 0xffd500, 0x0057a8, 0x00a651], optique: [0x111111, 0xc9a25c, 0x6f747c], livre: [0x8b1a1a, 0x1f4f9c, 0xe9dccb, 0x2f7d32] }[type.replace(/^[@#]/, '')] || [0xdddddd, 0x999999];
    let fitted = false; try { fitted = FIT.fit(G, type, name, y, sx, side, bg, SW, SD) } catch (e) { console.warn('aménagement', e) }
    if (!fitted && !wares(type.replace(/^[@#]/, '') === 'maillots' ? 'sport' : type.replace(/^@chaussures$/, 'baskets'), f, sx, side, palette)) for (let r = 0; r < 3; r++) { box(SW - 2, .08, .5, M({ color: 0xffffff, roughness: .4 }), sx, y + 1 + r * 1.1, zb - side * .5);
      for (let k = 0; k < 7; k++) box(.6, .5, .35, M({ color: palette[(k + r) % palette.length], roughness: .5 }), sx - 4 + k * 1.33, y + 1.3 + r * 1.1, zb - side * .5) }
    bladeSign(f, sx, side, name, bg);
    if (/sport|jordan|luxe|mode/.test(type)) for (const dx of [-3.4, -2.0]) { const mq = X.makePerson({ skin: 0, hair: 1, hairC: 0, col: '#' + palette[(dx < -2 ? 0 : 1) % palette.length].toString(16).padStart(6, '0'), shorts: '#' + palette[(dx < -2 ? 1 : 2) % palette.length].toString(16).padStart(6, '0'), shoesCol: '#eeeeee' });
      mq.root.traverse(o => { if (o.isMesh && /^Body/.test(o.name)) { o.material = o.material.clone(); o.material.color.set(0xd9d9d9); o.material.map = null } }); mq.g.position.set(O0.x + sx + dx, y + .3, O0.z + side * (CZ + 2.2)); mq.g.rotation.y = side < 0 ? 0 : Math.PI;
      const socle = box(.9, .3, .9, M({ color: 0xffffff }), sx + dx, y + .15, side * (CZ + 2.2)); V.S.add(mq.g); npcs.push({ P: mq, f, still: true, frozen: true }) }
    // devanture : 2 vitrines + porte au milieu (2 panneaux coulissants), enseigne lumineuse
    for (const dx of [-1, 1]) box(SW / 2 - 1.6, 3.6, .06, glass, sx + dx * (SW / 4 + .8), y + 1.8, zf);
    box(SW, .35, .3, frame, sx, y + 3.75, zf); for (const dx of [-1, 1]) box(.3, 3.6, .3, frame, sx + dx * SW / 2, y + 1.8, zf);
    const sg = new T.Mesh(new T.PlaneGeometry(SW - 1, 1.1), new T.MeshBasicMaterial({ map: shopSign(name, bg, light(bg)), toneMapped: false }));
    sg.position.set(sx, y + 4.6, zf - side * .02); sg.rotation.y = side < 0 ? 0 : Math.PI; G.add(sg);
    const dglass = M({ color: 0xa9cfdc, transparent: true, opacity: .5, roughness: .03, metalness: .3 }), dL = box(1.55, 3.1, .05, dglass, sx - .78, y + 1.55, zf), dR = box(1.55, 3.1, .05, dglass, sx + .78, y + 1.55, zf);
    { const st = M({ color: 0x2b2e34, metalness: .7, roughness: .3 }), chrome = M({ color: 0xdfe3e8, metalness: .9, roughness: .15 }), stk = M({ map: signTex('POUSSEZ', '#ffffff', '#111111'), transparent: true });
      for (const [D, k] of [[dL, 1], [dR, -1]]) { const add = (w, h, d2, m, x, yy, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d2), m); o.position.set(x, yy, z); D.add(o) };
        add(1.55, .1, .09, st, 0, 1.5, 0); add(1.55, .1, .09, st, 0, -1.5, 0); add(.1, 3.1, .09, st, -.77, 0, 0); add(.1, 3.1, .09, st, .77, 0, 0); add(.05, 1.1, .05, chrome, k * .6, 0, .12); add(.05, 1.1, .05, chrome, k * .6, 0, -.12);
        const sk = new T.Mesh(new T.PlaneGeometry(.5, .14), stk); sk.position.set(k * .25, .35, side < 0 ? .04 : -.04); if (side > 0) sk.rotation.y = Math.PI; D.add(sk) } }
    doors.push({ f, x: sx, z: zf, L: dL, R: dR, o: 0, open: false, away: 0 }); V.mallSpots.push({ x: sx, z: side * (CZ - 1.3), f, r: 2.2, kind: 'mall', a: 'door', door: doors.length - 1, ic: '🚪 Porte · ' + name });
    // vendeur
    const P = X.makePerson(Object.assign(X.randLook(), { col: bg })); P.g.position.set(O0.x + sx + 3, y, O0.z + zb - side * 3.4); P.g.rotation.y = side < 0 ? 0 : Math.PI; V.S.add(P.g); npcs.push({ P, f, still: true });
    if (Math.random() < .6) { const C2 = X.makePerson(X.randLook()); C2.g.position.set(O0.x + sx + (Math.random() - .5) * (SW - 4), y, O0.z + side * (CZ + 2 + Math.random() * (SD - 4.5))); C2.g.rotation.y = Math.random() * 6.28; V.S.add(C2.g); npcs.push({ P: C2, f, still: true }) }
    V.mallSpots.push({ x: sx, z: zb - side * 3.2, f, r: 2.6, kind: 'mall', a: 'shop', S, name, ic: '🛍️ ' + name });
    V.mallSpots.push({ x: sx, z: side * (CZ + 1.4), f, r: 1.6, kind: 'mall', a: 'door', door: doors.length - 1, ic: '🚪 Sortir du magasin' });
    if (/sport|jordan|luxe|mode|maillots|chaussures|baskets/.test(type)) { const cx = sx - SW / 2 + 1.4, cz = zb - side * 1.3, cur = M({ color: bg, roughness: .9 }), wd = M({ color: 0xe8e2d6, roughness: .6 });
      box(2.2, 2.6, .1, wd, cx, y + 1.3, cz + side * 1); box(.1, 2.6, 2.2, wd, cx + 1.1, y + 1.3, cz); box(2.2, .12, 2.2, wd, cx, y + 2.6, cz); box(2, 2.3, .06, cur, cx, y + 1.25, cz - side * 1); box(.04, 1.6, .5, M({ color: 0xdfe8ee, metalness: .9, roughness: .05 }), cx - 1.05, y + 1.4, cz);
      V.mallSpots.push({ x: cx + 1.6, z: cz - side * 1.6, f, r: 1.6, kind: 'mall', a: 'shop', S, name, ic: '👕 Cabine d\'essayage' }) }
  }
  function escalator(f, sx) {
    const y0 = FLOOR_Y[f], y1 = FLOOR_Y[f + 1], x0 = sx * 26, x1 = sx * 36, z = sx * 2.2;
    const L = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
    const g = new T.Group(); g.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); g.rotation.z = ang; G.add(g);
    box(L, .3, 1.4, M({ color: 0x3a3d42, metalness: .6, roughness: .4 }), 0, 0, 0, g);
    for (const dz of [-.75, .75]) box(L, 1, .08, M({ color: 0xcfe8f2, transparent: true, opacity: .35 }), 0, .6, dz, g);
    for (const dz of [-.75, .75]) box(L, .1, .12, M({ color: 0x111111 }), 0, 1.1, dz, g);
    for (let k = 0; k < 24; k++) box(.25, .05, 1.2, M({ color: 0x9a9ea5, metalness: .7, roughness: .3 }), -L / 2 + k * L / 24, .18, 0, g);
    escal.push({ f, x0, x1, z });
    V.mallSpots.push({ x: x0 - sx * 1.5, z, f, r: 2.4, kind: 'mall', a: 'up', to: f + 1, esc: escal.length - 1, ic: '⬆️ Monter' });
    V.mallSpots.push({ x: x1 + sx * 1.5, z, f: f + 1, r: 2.4, kind: 'mall', a: 'down', to: f, esc: escal.length - 1, ic: '⬇️ Descendre' });
  }


  // Westfield La Part-Dieu : plafond à lames de bois clair, grandes verrières, façades blanches, Place Centrale
  function partDieu(L, Wd, steel) {
    const wood = M({ color: 0xd8b98c, roughness: .7 }), white = M({ color: 0xf6f5f2, roughness: .6 });
    for (let x = -38; x <= 38; x += 1.1) { box(.32, .32, Wd - 26, wood, x, 19.2, 0); }
    for (const sz of [-1, 1]) { box(L, 2.2, .3, white, 0, 18.2, sz * 6.4); for (let x = -36; x <= 36; x += 6) box(.32, 18, .32, white, x, 9, sz * 5.9) }
    const t = tex(1024, 160, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 92px Barlow, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Westfield · LA PART-DIEU', w / 2, h / 2 + 4) });
    for (const sz of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(16, 2.5), new T.MeshBasicMaterial({ map: t })); m.position.set(0, 17.2, sz * 6.25); m.rotation.y = sz < 0 ? 0 : Math.PI; G.add(m) }
    const pc = tex(512, 96, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.font = '800 52px Barlow, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PLACE CENTRALE', w / 2, h / 2 + 3) });
    for (const sx of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(5, .95), new T.MeshBasicMaterial({ map: pc, side: T.DoubleSide })); m.position.set(sx * 4, 3.4, 0); m.rotation.y = Math.PI / 2; G.add(m); dbl(m); box(.06, 3.4, .06, steel, sx * 4, 1.7, 0) }
    // piano de la Place Centrale
    const pn = new T.Group(); pn.position.set(-7, 0, 3.2); G.add(pn); box(1.5, .95, .6, M({ color: 0x0c0c0c, roughness: .2, metalness: .3 }), 0, .9, 0, pn); box(1.4, .05, .25, M({ color: 0xffffff }), 0, .98, .38, pn); box(1.5, .9, .1, M({ color: 0x0c0c0c, roughness: .2 }), 0, 1.4, -.25, pn);
  }
  function sitFood(s) { const p = V.me.g.position, lx = p.x - MO.x, lz = p.z - MO.z; let b = null, bd = 1e9; for (const c of chairs) { const d = Math.hypot(c.x - lx, c.z - lz); if (d < bd) { bd = d; b = c } } if (!b) return;
    p.set(MO.x + b.x + Math.sin(b.ry) * .1, FLOOR_Y[0] - .3, MO.z + b.z + Math.cos(b.ry) * .1); V.me.g.rotation.y = b.ry; V.yaw = b.ry; V.seated = { y: -.3 }; X.toastV('🍽️ Installé à table · choisis ton repas'); setTimeout(() => X.food(PD ? 'fastfood' : 'pizzeria'), 350) }
  // le plan du centre : chaque magasin, par niveau, et on y va directement
  function plan() {
    const f0 = V.mallF || 0;
    X.panel(`<h2>🗺️ Plan · ${V.mallName || 'Centre commercial'}</h2><p>Tu es au <b style="color:${LEVELS[f0][2]}">${LEVELS[f0][0]} (${LEVELS[f0][1]})</b>. Touche un magasin pour y aller.</p>
      ${LEVELS.map((L, f) => `<h3 style="margin:12px 0 6px;color:${L[2]}">● ${L[0]} · ${L[1]} — ${LT[f]}</h3><div class="grid">${SH[f].map((S, i) => `<button class="it" data-v="${f}:${i}" style="border-left:4px solid ${L[2]}">${S[0]}</button>`).join('')}</div>`).join('')}
      <button class="big" data-v="exit">🚪 Aller à la sortie</button><button class="big sec" data-v="x">Fermer</button>`,
      v => { X.closePanel(); if (v === 'x') return; if (v === 'exit') return goTo(0, -35.5, 0, Math.PI / 2 * -1, '🚪 Sortie'); const [f, i] = v.split(':').map(Number), side = i < 6 ? -1 : 1, sx = XS[i % 6]; goTo(f, sx, side * (CZ - 2.2), side < 0 ? Math.PI : 0, SH[f][i][0]) });
  }
  function goTo(f, x, z, yaw, name) { if (V.riding) return; V.mallF = f; const p = V.me.g.position; p.set(MO.x + x, FLOOR_Y[f], MO.z + z); V.mallPrev = { x: p.x, z: p.z }; V.yaw = yaw; V.me.g.rotation.y = yaw; V.cam.position.set(p.x - Math.sin(yaw) * 6, p.y + 4, p.z - Math.cos(yaw) * 6); roomSpots(); X.toastV(`📍 ${name} · ${LEVELS[f][0]} (${LEVELS[f][1]})`) }
  function camOk(x, z) { const lx = x - MO.x, lz = z - MO.z; if (Math.abs(lx) > 39.2) return false; if (Math.abs(lz) < CZ - .2) return true; return XS.some(sx => Math.abs(lx - sx) < SW / 2 - .4) && Math.abs(lz) < CZ + SD - .4 }


  // ---- une boutique de rue (Champs-Élysées…) : on entre vraiment dedans, rayons, vêtements, vendeur, caisse
  const SO = { x: 12000, z: 0 };
  function store(S, out) {
    if (SG2) { V.S.remove(SG2); for (const n of sNpcs) V.S.remove(n.P.g) } sNpcs = [];
    const G0 = G, N0 = npcs.length, D0 = doors.length, S0 = V.mallSpots.length, I0 = Object.assign({}, INST); for (const k in INST) delete INST[k];
    const ty = S[1], SZ = { '#supermarche': [24, 18], '@apple': [18, 13], '@maillots': [17, 13], '#fastfood': [15, 11], '#pizzeria': [13, 11], '#boulangerie': [9, 7.5], mode: [14, 11], sport: [15, 12], baskets: [12, 10], parfum: [10, 8], luxe: [13, 10], tech: [16, 12] }[ty] || [12, 9];
    SW = SZ[0]; SD = SZ[1]; const sw = SW, sd = SD;
    G = new T.Group(); G.position.set(SO.x, 0, SO.z); V.S.add(G); O0 = SO;
    shopFront(0, 0, -1, S); box(SW + 2, .1, 6, M({ color: 0x9a958d }), 0, -.05, -CZ + 3); finishInst();
    const sp = V.mallSpots.splice(S0); const d = doors.splice(D0)[0]; if (d) { d.L.position.x = -.78 - 1.5; d.R.position.x = .78 + 1.5 } fuse(new Set());
    sNpcs = npcs.splice(N0);
    // des clients : assis aux tables dans les restos, qui flânent dans les rayons ailleurs
    { const food = ty[0] === '#' && ty !== '#supermarche', kx = sw / 11, kd = sd / 8, n = Math.max(3, Math.min(10, Math.round(sw * sd / 28)));
      if (food) { const T5 = [[-3.6, 2.2], [-.6, 2.2], [2.4, 2.2], [-2.1, 4.2], [1.0, 4.2]]; for (const [tx, td] of T5) for (const s2 of [-1, 1]) { if (Math.random() < .35) continue; const P = X.makePerson(X.randLook()); P.g.position.set(SO.x + (tx + s2 * .72) * kx, -.05, SO.z - (CZ + td * kd)); P.g.rotation.y = s2 < 0 ? Math.PI / 2 : -Math.PI / 2; V.S.add(P.g); try { X.animate(P, 0, .2); X.seatPose && X.seatPose(P) } catch (e) {} sNpcs.push({ P, still: true, frozen: true }) } }
      for (let k = 0; k < (food ? 2 : n); k++) { const P = X.makePerson(X.randLook()), x = (Math.random() - .5) * (sw - 3), z = -(CZ + 1.5 + Math.random() * (sd - 4.5)); P.g.position.set(SO.x + x, 0, SO.z + z); P.g.rotation.y = Math.random() * 6.28; V.S.add(P.g); sNpcs.push({ P, wander: { sw, sd, t: Math.random() * 4 } }) } }
    SW = 11; SD = 8;
    SG2 = G; G = G0; O0 = MO; for (const k in INST) delete INST[k]; Object.assign(INST, I0);
    const vend = sp.find(q => q.a === 'shop');
    V.storeOut = out; V.inside = true; V.room = { id: 'store', o: SO, b: [-sw / 2 + .6, sw / 2 - .6, -CZ - sd + .7, -CZ + 2.5], cam: [-sw / 2 + .3, sw / 2 - .3, -CZ - sd + .4, -CZ + 4], cy: 4.6, spots: sp.filter(q => q.a === 'shop').concat([{ x: 0, z: -CZ + 1.8, r: 1.8, kind: 'mall', a: 'storeOut', ic: '🚪 Sortir' }]), solids: [], name: '🛍️ ' + S[0],
      custom: p => { const lx = p.x - SO.x, lz = p.z - SO.z, inside = Math.abs(lx) < sw / 2 - .6 && lz < -CZ - .2 && lz > -CZ - sd + .7, door = Math.abs(lx) < 1.3 && lz <= -CZ + 2.5 && lz >= -CZ - .5; if (!inside && !door) { p.x = V.storePrev ? V.storePrev.x : SO.x; p.z = V.storePrev ? V.storePrev.z : SO.z - CZ - 2 } V.storePrev = { x: p.x, z: p.z } } };
    const p = V.me.g.position; p.set(SO.x, 0, SO.z - CZ + 1.5); V.storePrev = { x: p.x, z: p.z }; V.yaw = Math.PI; V.me.g.rotation.y = Math.PI; V.cam.position.set(p.x, 2.5, p.z + 4);
    X.toastV('🛍️ Bienvenue chez ' + S[0] + ' · regarde les rayons, le vendeur est au fond');
  }
  function storeTick(dt) { if (!SG2) return; const on = V.inside && V.room && V.room.id === 'store'; SG2.visible = on; for (const n of sNpcs) { n.P.g.visible = on; if (on && n.wander) { const W = n.wander, g = n.P.g.position; W.t -= dt; if (W.t <= 0 && !W.to) { W.to = { x: SO.x + (Math.random() - .5) * (W.sw - 3), z: SO.z - (CZ + 1.5 + Math.random() * (W.sd - 4.5)) } } if (W.to) { const dx = W.to.x - g.x, dz = W.to.z - g.z, d = Math.hypot(dx, dz); if (d < .2) { W.to = null; W.t = 2 + Math.random() * 5 } else { g.x += dx / d * 1.1 * dt; g.z += dz / d * 1.1 * dt; n.P.g.rotation.y = Math.atan2(dx, dz); X.animate(n.P, 1.1, dt); continue } } } if (on && !n.frozen) X.animate(n.P, 0, dt) } }
  function storeExit() { V.inside = false; V.room = null; const o = V.storeOut || { x: 0, z: 0 }; V.me.g.position.set(o.x, 0, o.z); V.yaw = Math.PI }

  // collisions : couloir + intérieurs de magasins, on ne passe que par les portes ; l'atrium est vide aux étages
  function allowed(x, z, f) {
    if (Math.abs(x) < 38.5 && Math.abs(z) < CZ - .3) return !(f > 0 && Math.abs(x) < 24.3 && Math.abs(z) < 5.8) && !(f === 0 && (Math.hypot(x, z) < 3.7 || BL.some(b => Math.hypot(x - b[0], z - b[1]) < b[2])));
    for (const sx of XS) { if (Math.abs(x - sx) < 1.3 && Math.abs(z) < CZ + .5) { const dd = doors.find(q => q.f === f && q.x === sx && Math.sign(q.z) === Math.sign(z)); if (!dd || dd.o > .55 || Math.abs(z) > CZ + .15 && Math.abs(z) < CZ + .5 && false) return true; if (Math.abs(z) < CZ - .25) return true; if (Math.abs(z) > CZ + .25) return true; return false }
      if (Math.abs(x - sx) < SW / 2 - .5 && Math.abs(z) > CZ + .3 && Math.abs(z) < CZ + SD - .6) return true }
    return false;
  }
  function collide(p) {
    const o = V.mallPrev || { x: p.x, z: p.z }, lx = p.x - MO.x, lz = p.z - MO.z, f = V.mallF || 0;
    if (allowed(lx, lz, f)) { V.mallPrev = { x: p.x, z: p.z }; return }
    if (allowed(lx, o.z - MO.z, f)) { p.z = o.z } else if (allowed(o.x - MO.x, lz, f)) { p.x = o.x } else { p.x = o.x; p.z = o.z }
    V.mallPrev = { x: p.x, z: p.z };
  }
  function enter(sp) {
    build(); X.closePanel(); V.mallOut = { x: sp.x, z: sp.z + 3 }; V.mallF = 0;
    V.inside = true; V.room = { id: 'mall', o: MO, b: [-39, 39, -19, 19], cam: [-45, 45, -24, 24], cy: 5.6, far: true, spots: [], solids: [], name: '🛍️ ' + (V.mallName || 'Centre commercial'), custom: collide };
    roomSpots(); const p = V.me.g.position; p.set(MO.x - 36, 0, MO.z); V.mallPrev = { x: p.x, z: p.z }; V.yaw = -Math.PI / 2; V.me.g.rotation.y = Math.PI / 2; V.cam.position.set(p.x - 6, 4, p.z);
    X.toastV(`🛍️ ${V.mallName || 'Bienvenue'} ! ${LEVELS.map((L, f) => L[0] + ' : ' + LT[f]).join(' · ')}. 🗺️ Touche le plan (en haut à gauche) pour aller direct à un magasin`);
  }
  function roomSpots() { V.room.spots = V.mallSpots.filter(s => s.f === (V.mallF || 0)).concat((V.mallF || 0) === 0 ? [{ x: -37, z: 0, r: 2.6, kind: 'mall', a: 'sortir', ic: '🚪 Sortir' }] : []) }
  function exit() { restoreTry(); V.inside = false; V.room = null; V.me.g.position.y = 0; const o = V.mallOut || { x: 0, z: 0 }; V.me.g.position.set(o.x, 0, o.z); V.yaw = Math.PI; V.cam.position.set(o.x, 4, o.z + 8) }
  function ride(s) { // escalator : on monte / descend vraiment le long de la rampe
    const E = escal[s.esc], up = s.a === 'up'; V.riding = { t: 0, E, up, from: FLOOR_Y[up ? E.f : E.f + 1], to: FLOOR_Y[up ? E.f + 1 : E.f], xa: up ? E.x0 : E.x1, xb: up ? E.x1 : E.x0 }; V.mallF = s.to; V.paused = false;
  }
  function act(s) {
    if (s.a === 'sortir') return exit();
    if (s.a === 'storeOut') return storeExit();
    if (s.a === 'up' || s.a === 'down') return ride(s);
    if (s.a === 'shop') return shopMenu(s.S);
    if (s.a === 'door') { const d = doors[s.door]; d.open = true; d.away = 0; const p = V.me.g.position, inShop = Math.abs(p.z - MO.z) > CZ, sd = Math.sign(d.z);
      X.toastV(inShop ? '🚪 Tu ressors' : '🚪 Tu pousses la porte'); setTimeout(() => { if (!V.inside || !V.room || V.room.id !== 'mall') return; const tz = inShop ? sd * (CZ - 2) : sd * (CZ + 2.4); p.x = MO.x + d.x; p.z = MO.z + tz; V.mallPrev = { x: p.x, z: p.z }; V.yaw = (tz * sd > CZ) === (sd > 0) ? 0 : Math.PI; V.me.g.rotation.y = sd * (inShop ? -1 : 1) > 0 ? 0 : Math.PI }, 450); return }
    if (s.a === 'sit') return sitFood(s);
  }
  function shopMenu(S) {
    const [name, type] = S;
    if (type[0] === '@') { const k = type.slice(1); return k === 'chaussures' ? X.toastV('👟 Le grand Foot Locker est dans la rue (🧭 GPS → Foot Locker)') : k === 'luxe' ? X.toastV('💎 La boutique Louis Vuitton est dans la rue (🧭 GPS)') : X.shop(k) }
    if (type[0] === '#') return X.food(type.slice(1));
    if (type === 'cine' && X.cinema) return X.cinema(name);
    if (type === 'cine') return X.panel(`<h2>🎬 ${name}</h2><p>Séance de 2 h, place 13 €.</p><button class="big" data-v="ok">🍿 Voir un film</button><button class="big sec" data-v="x">Plus tard</button>`, v => { X.closePanel(); if (v === 'ok' && X.pay(13, 'cinéma')) { X.advance(120, true); X.toastV('🎬 Super film ! Moral au top') } });
    if (type === 'gym') { const EX = [['🏃 Tapis de course · 30 min', 30, 'endurance', 2], ['🏋️ Développé couché · 4 séries', 25, 'force', 2], ['🦵 Squats et presse', 30, 'jambes', 2], ['🥊 Sac de frappe', 20, 'explosivité', 2], ['🧘 Étirements et gainage', 20, 'souplesse', 1]], P = V.save.physD = V.save.physD || {};
      return X.panel(`<h2>🏋️ ${name}</h2><p>Abonnement inclus. Ton niveau : ${EX.map(e => `${e[2]} <b>${P[e[2]] || 0}</b>`).join(' · ')}</p><div class="grid">${EX.map((e, i) => `<button class="it" data-v="${i}">${e[0]}<br><small>${e[1]} min · ${e[2]} +${e[3]}</small></button>`).join('')}</div><button class="big sec" data-v="x">Sortir</button>`,
        v => { if (v === 'x') return X.closePanel(); const E = EX[+v]; X.closePanel(); const done = () => { X.advance(E[1], true); P[E[2]] = (P[E[2]] || 0) + E[3]; V.save.phys = (V.save.phys || 0) + 1; V.save.forme = Math.max(20, (V.save.forme || 0) - 4); X.save(); X.toastV(`💪 ${E[0].slice(2)} terminé · ${E[2]} ${P[E[2]]}`) }; if (V.VIE && V.VIE.blackout) V.VIE.blackout('💪 ' + E[0].slice(2) + '…', 1800, done); else done() }) }
    if (type === 'coiffeur') return X.panel(`<h2>💈 ${name}</h2><p>Une nouvelle coupe ? (30 min, 25 €)</p><button class="big" data-v="ok">✂️ Changer de coiffure</button><button class="big sec" data-v="x">Plus tard</button>`, v => { X.closePanel(); if (v === 'ok' && X.pay(25, 'coiffeur')) { X.advance(30, true); X.relook && X.relook() } });
    const it = (CAT[type] || CAT.mode).slice(); if (BRAND_SHOES[name]) BRAND_SHOES[name].slice().reverse().forEach(([n, p, sh, c]) => it.unshift([name.charAt(0) + name.slice(1).toLowerCase() + ' ' + n, p, 'pieds', c, sh]));
    const own = V.save.items, key = n => 'mall:' + name + ':' + n, ICO = { haut: '👕', bas: '👖', pieds: '👟' };
    const close = () => { restoreTry(); X.closePanel() };
    X.panel(`<h2>🛍️ ${name}</h2><p>${it.length} articles en rayon. Touche un article pour le voir, l'<b>essayer</b> sur toi, puis l'acheter.</p><div class="grid">${it.map((a, i) => { const has = own.includes(key(a[0])); return `<button class="it ${has ? 'on' : ''}" data-v="${i}">${a[3] ? `<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${a[3]};border:1px solid #fff6;vertical-align:-2px;margin-right:4px"></span>` : ''}${ICO[a[2]] || ''} <b>${a[0]}</b><br><small>${has ? '✓ à toi' : eur(a[1])}</small></button>` }).join('')}</div><button class="big sec" data-v="x">Sortir du magasin</button>`,
      v => { if (v === 'x') return close(); article(S, it[+v], it) });
  }
  function article(S, a, it) {
    const [name] = S, [n, p, part, col, shape] = a, k = 'mall:' + name + ':' + n, has = V.save.items.includes(k), w = part ? [part, col, shape] : null;
    X.panel(`<h2>${w ? { haut: '👕', bas: '👖', pieds: '👟' }[part] : '🛍️'} ${n}</h2><p>${name} · <b>${eur(p)}</b>${w ? ` · ${{ tee: 'T-shirt', hoodie: 'Sweat à capuche', veste: 'Veste', doudoune: 'Doudoune', jean: 'Jean', jogging: 'Jogging', short: 'Short', af1: 'Baskets basses', high: 'Baskets montantes', run: 'Running' }[shape] || ''}` : ''}</p>
      ${w ? '<button class="big" data-v="try">👀 Essayer sur moi</button>' : ''}${has ? (w ? '<button class="big" data-v="wear">✅ Le porter (déjà à toi)</button>' : '<p>✓ Tu l\'as déjà</p>') : `<button class="big" data-v="buy">💳 Acheter ${eur(p)}</button>`}<button class="big sec" data-v="back">← Autres articles</button>`,
      v => { if (v === 'back') return shopMenu(S);
        if (v === 'try') { if (!V.tryBak) { const A = V.save.av; V.tryBak = { col: A.col, kit: A.kit, top: A.top, shorts: A.shorts, bot: A.bot, shoeCol: A.shoeCol, shoeId: A.shoeId, shoe: A.shoe } } wear(w, true); X.toastV(`👀 Tu essaies ${n} · tourne la caméra pour te voir`); return }
        if (v === 'wear') { V.tryBak = null; wear(w); X.toastV(`👕 Tu portes ${n}`); return shopMenu(S) }
        if (v === 'buy') { if (!X.pay(p, name)) return; V.save.items.push(k); if (w && shape) { const wk = 'wear:' + (part === 'haut' ? 'top' : part === 'bas' ? 'bot' : 'shoe') + ':' + shape; if (!V.save.items.includes(wk)) V.save.items.push(wk) } X.save(); X.hud();
          if (w) { V.tryBak = null; wear(w); X.toastV(`✅ ${n} acheté et porté ! Il est dans ton dressing`) } else X.toastV(`🛍️ ${n} acheté !`); article(S, a, it) } });
  }
  function restoreTry() { if (!V.tryBak) return; Object.assign(V.save.av, V.tryBak); for (const k in V.tryBak) if (V.tryBak[k] === undefined) delete V.save.av[k]; V.tryBak = null; X.save(); X.rebuildMe && X.rebuildMe() }
  function wear([part, col, shape], temp) { const a = V.save.av; if (part === 'haut') { a.col = col; a.kit = null; a.top = shape || 'tee' } else if (part === 'bas') { a.shorts = col; a.bot = shape || 'short' } else { a.shoeCol = col; delete a.shoeId; a.shoe = shape || 'run' } if (!temp) X.save(); X.rebuildMe && X.rebuildMe() }
  function tick(dt) {
    storeTick(dt); if (!G) return; const inMall = V.inside && V.room && V.room.id === 'mall'; G.visible = inMall; for (const n of npcs) n.P.g.visible = inMall;
    if (!inMall) return;
    const p = V.me.g.position, lx = p.x - MO.x, lz = p.z - MO.z;
    // rayons : visibles seulement près de toi (même étage) ou juste en face
    { const f = V.mallF || 0, k = V.mob ? 20 : 34; for (const z of G.userData.zones || []) z.im.visible = z.f === f ? Math.abs(z.x - lx) < k : Math.abs(z.f - f) === 1 && Math.abs(z.x - lx) < k * .6 }
    // escalator en cours
    if (V.riding) { const R = V.riding; R.t = Math.min(1, R.t + dt / 2.6); p.x = MO.x + R.xa + (R.xb - R.xa) * R.t; p.z = MO.z + R.E.z; p.y = R.from + (R.to - R.from) * R.t; V.me.g.rotation.y = R.xb > R.xa ? Math.PI / 2 : -Math.PI / 2;
      if (R.t >= 1) { V.riding = null; p.x += Math.sign(R.xb - R.xa) * 2; V.mallPrev = { x: p.x, z: p.z }; roomSpots(); X.toastV(`${LEVELS[V.mallF][0]} · ${LEVELS[V.mallF][1]} — ${LT[V.mallF]}`) } }
    else if (!V.seated) p.y = FLOOR_Y[V.mallF || 0];
    // tu marches sur l'escalator → il t'emmène (plus besoin de chercher le bouton)
    if (!V.riding && !V.seated && !V.paused && (V.escCool || 0) < performance.now()) for (const q of V.mallSpots) { if ((q.a !== 'up' && q.a !== 'down') || q.f !== (V.mallF || 0)) continue; const E = escal[q.esc], dir = q.a === 'up' ? Math.sign(E.x1 - E.x0) : Math.sign(E.x0 - E.x1);
      if (Math.abs(lz - q.z) < 1.3 && Math.abs(lx - q.x) < 1.6 && Math.sin(V.me.g.rotation.y) * dir > .5) { V.escCool = performance.now() + 2500; ride(q); break } }
    // portes vitrées automatiques
    for (const d of doors) { const near = (V.mallF || 0) === d.f && Math.abs(lx - d.x) < 4 && Math.abs(lz - d.z) < 4.5; if (!d.open && (V.mallF || 0) === d.f && Math.abs(lx - d.x) < 1.8 && Math.abs(lz - d.z) < 2.2) { d.open = true; d.away = 0 } if (d.open && !near) { d.away += dt; if (d.away > 2.5) d.open = false } else d.away = 0; d.o += ((d.open ? 1 : 0) - d.o) * Math.min(1, dt * 4); d.L.position.x = d.x - .78 - d.o * 1.5; d.R.position.x = d.x + .78 + d.o * 1.5 }
    // passants
    for (const n of npcs) { const g = n.P.g;
      if (!n.still) { if (n.pause > 0) n.pause -= dt; else { g.position.x += n.dir * n.sp * dt; g.rotation.y = n.dir > 0 ? Math.PI / 2 : -Math.PI / 2; if (Math.abs(g.position.x - MO.x) > 35) n.dir *= -1; if (Math.random() < dt * .05) n.pause = 2 + Math.random() * 3 } }
      if (!n.frozen) X.animate(n.P, n.still || n.pause > 0 ? 0 : n.sp, dt) }
  }
  V.mallSpots = [];
  function minimap(g, sc, W) { // plan de l'étage : couloir, magasins, atrium
    const p = V.me.g.position, f = V.mallF || 0; g.save(); g.translate(W / 2, W / 2); g.rotate(-V.yaw + Math.PI); g.scale(sc, sc); g.translate(-(p.x - MO.x), -(p.z - MO.z));
    g.fillStyle = '#3a3f4b'; g.fillRect(-39, -CZ, 78, 2 * CZ); if (f > 0) { g.fillStyle = '#1d2330'; g.fillRect(-24, -5.5, 48, 11) }
    XS.forEach((sx, i) => { for (const sd of [-1, 1]) { g.fillStyle = '#59606e'; g.fillRect(sx - SW / 2 + .3, sd < 0 ? -CZ - SD : CZ, SW - .6, SD) } }); g.strokeStyle = LEVELS[f][2]; g.lineWidth = .8; g.strokeRect(-39, -CZ, 78, 2 * CZ);
    g.fillStyle = '#ffc83d'; for (const E of escal) if (E.f === f || E.f + 1 === f) g.fillRect(Math.min(E.x0, E.x1), E.z - .8, Math.abs(E.x1 - E.x0), 1.6);
    g.restore(); g.fillStyle = LEVELS[f][2]; g.fillRect(0, 0, W, 26); g.fillStyle = '#fff'; g.font = '800 17px Barlow, Arial'; g.fillText(LEVELS[f][0], 8, 19);
  }
  return { enter, exit, act, tick, collide, minimap, plan, camOk, shopMenu: S => shopMenu(S), store: (S, out) => store(S, out), get G() { return G } };
}
