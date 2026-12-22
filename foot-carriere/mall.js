// Alonek27 Football — CENTRE COMMERCIAL (module séparé, chargé par ville.js)
// Un vrai centre commercial où l'on marche : 3 niveaux autour d'un atrium, escalators, vitrines avec de vraies
// portes vitrées qui s'ouvrent quand tu approches, et chaque magasin a un intérieur où l'on entre (rayons, vendeur,
// caisse). Les marques sont des NOMS seulement (aucun logo). Ce qu'on achète va dans l'inventaire (V.save.items)
// et les vêtements / chaussures / montres apparaissent dans le dressing.

const eur = n => Math.round(n).toLocaleString('fr-FR') + ' €';
export const MO = { x: 9000, z: 0 };                 // origine de l'intérieur (loin de la ville)
const FLOOR_Y = [0, 6.5, 13];
const SW = 11, SD = 8, CZ = 11;                      // largeur / profondeur d'un magasin, demi-largeur du couloir
const XS = [-30, -18, -6, 6, 18, 30];               // centres des magasins le long du couloir

// catalogue par type de magasin (prix réalistes)
// comment un article se porte sur le joueur : partie du corps + couleur
const WEAR = { 'Survêtement': ['haut', '#1c1f27'], 'Hoodie': ['haut', '#2a2d33'], 'Veste': ['haut', '#1a1a1c'], 'Veste en jean': ['haut', '#3b5b8a'], 'T-shirt': ['haut', '#f2f2f2'], 'Chemise': ['haut', '#dfe7f2'], 'Pull': ['haut', '#6f4e37'], 'Doudoune': ['haut', '#111111'],
  'Jean': ['bas', '#2a3550'], 'Short de foot': ['bas', '#111111'], 'Short de basket': ['bas', '#b0001e'],
  'Sneakers running': ['pieds', '#f2f2f2'], 'Sneakers lifestyle': ['pieds', '#e9e2d6'], 'Air Jordan 1 High': ['pieds', '#b0001e'], 'Air Jordan 4': ['pieds', '#f5f5f5'], 'Sneakers de luxe': ['pieds', '#111111'] };
const CAT = {
  sport: [['Sneakers running', 140], ['Sneakers lifestyle', 120], ['Survêtement', 110], ['Short de foot', 35], ['Chaussettes x3', 18], ['Sac de sport', 45]],
  jordan: [['Air Jordan 1 High', 190], ['Air Jordan 4', 225], ['Hoodie', 95], ['Short de basket', 60], ['Casquette', 35]],
  luxe: [['Sac en cuir', 2900], ['Ceinture', 590], ['Sneakers de luxe', 950], ['Veste', 3400], ['Lunettes de soleil', 480], ['Portefeuille', 650]],
  montre: [['Montre acier', 8900], ['Montre or', 32000], ['Chronographe', 14500], ['Montre sport', 6200]],
  bijou: [['Chaîne en or', 2400], ['Bracelet', 1800], ['Bague', 1300], ['Boucles d\'oreilles diamant', 4200]],
  parfum: [['Eau de parfum 100 ml', 145], ['Eau de toilette 50 ml', 85], ['Coffret parfum', 190], ['Déodorant', 35]],
  tech: [['Casque audio', 380], ['Écouteurs sans fil', 249], ['Console de jeu', 549], ['Ordinateur portable', 1899], ['Montre connectée', 449], ['Enceinte', 199]],
  mode: [['Jean', 79], ['T-shirt', 29], ['Chemise', 59], ['Veste en jean', 99], ['Pull', 69], ['Doudoune', 179]]
};
// [nom affiché, type, couleur enseigne, couleur intérieure] — trois niveaux
const SHOPS = [
  [['NIKE', 'sport', '#111111', '#f2f2f2'], ['ADIDAS', 'sport', '#0d0d0d', '#e9eef2'], ['JORDAN', 'jordan', '#b0001e', '#f3f3f3'], ['NEW BALANCE', 'sport', '#c8102e', '#eeeeee'], ['PUMA', 'sport', '#1a1a1a', '#efefef'], ['INTERSPORT', '@maillots', '#0b2a6e', '#e8eef8'],
   ['ZARA', 'mode', '#000000', '#f4f1ec'], ['H&M', 'mode', '#e50010', '#f6f6f6'], ['FOOT LOCKER', '@chaussures', '#111111', '#202224'], ['APPLE STORE', '@apple', '#f5f5f7', '#ffffff'], ['TECH ZONE', 'tech', '#1b2a4a', '#eef2f8'], ['SEPHORA', 'parfum', '#000000', '#faf6f6']],
  [['DIOR', 'luxe', '#111111', '#f7f2ea'], ['LOUIS VUITTON', 'luxe', '#3b2a1a', '#efe6d6'], ['GUCCI', 'luxe', '#0b3b24', '#f2efe6'], ['PRADA', 'luxe', '#111111', '#f1f1ef'], ['BALENCIAGA', 'luxe', '#000000', '#eaeaea'], ['MONCLER', 'luxe', '#111111', '#f1f1f1'],
   ['ROLEX', 'montre', '#0b4a2c', '#f2efe4'], ['CARTIER', 'bijou', '#8a0c16', '#f6efe9'], ['OMEGA', 'montre', '#1a1a1a', '#f1f1f1'], ['TIFFANY & CO.', 'bijou', '#7ecfc3', '#f4fbfa'], ['HUGO BOSS', 'mode', '#111111', '#f0f0f0'], ['LACOSTE', 'mode', '#0b5a33', '#f3f6f3']],
  [['McDONALD\'S', '#fastfood', '#c4161c', '#fff4e0'], ['PIZZERIA NAPOLI', '#pizzeria', '#0d5c2e', '#fff6ea'], ['BOULANGERIE', '#boulangerie', '#12264a', '#fbf3e3'], ['SUSHI BAR', '#pizzeria', '#1a1a1a', '#f6f1ea'], ['CAFÉ', '#boulangerie', '#3b2416', '#f4ebe0'], ['GLACIER', '#boulangerie', '#e07aa0', '#fff4f8'],
   ['PATHÉ CINÉMA', 'cine', '#111111', '#1a1020'], ['ARCADE', 'tech', '#3a0f6b', '#1b1030'], ['BASIC-FIT', 'gym', '#111111', '#2a2d33'], ['COIFFEUR', 'coiffeur', '#222222', '#f4f4f4'], ['OPTICIEN', 'bijou', '#0b2a5b', '#f2f5fa'], ['LIBRAIRIE', 'mode', '#5a3a1a', '#f6efe4']]
];

export function makeMall(X) {
  // X : { V, T, label, makePerson, randLook, animate, panel, closePanel, toastV, save, pay, advance, food, shop, enterShoeShop, enterLux, hud }
  const V = X.V, T = X.T;
  let G = null, doors = [], escal = [], npcs = [];
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t };
  const M = (o) => new T.MeshStandardMaterial(o);
  const box = (w, h, d, m, x, y, z, parent) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = false; b.receiveShadow = true; (parent || G).add(b); return b };
  const signTex = (txt, bg, fg) => tex(512, 96, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; let s = 58; g.font = `800 ${s}px Barlow, Arial`; while (g.measureText(txt).width > w - 40 && s > 20) { s -= 4; g.font = `800 ${s}px Barlow, Arial` } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 2) });
  const light = c => { const L = new T.Color(c); return L.getHSL({}).l > .55 ? '#111111' : '#ffffff' };

  function build() {
    if (G) return; G = new T.Group(); G.position.set(MO.x, 0, MO.z); V.S.add(G); G.visible = false;
    // sol en marbre clair, plafonds, verrière
    const marble = tex(512, 512, (g, w, h) => { g.fillStyle = '#e9e6e1'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#e3dfd8' : '#efece7'; g.fillRect(i * 128, j * 128, 128, 128) }
      g.strokeStyle = 'rgba(150,140,130,.25)'; for (let k = 0; k < 40; k++) { g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (Math.random() - .5) * 60; y += (Math.random() - .5) * 60; g.lineTo(x, y) } g.stroke() } });
    marble.wrapS = marble.wrapT = T.RepeatWrapping; marble.repeat.set(10, 5);
    const floorM = M({ map: marble, roughness: .25, metalness: .05 }), ceilM = M({ color: 0xf4f4f2, roughness: .9 }), wallM = M({ color: 0xdedbd6, roughness: .8 });
    const railM = M({ color: 0xbfe3ee, transparent: true, opacity: .35, roughness: .05, metalness: .2 }), steel = M({ color: 0xc9ccd0, metalness: .8, roughness: .3 });
    const L = 80, Wd = 2 * (CZ + SD + 1);
    for (let f = 0; f < 3; f++) {
      const y = FLOOR_Y[f];
      if (f === 0) box(L, .2, Wd, floorM, 0, y - .1, 0);
      else { // dalle percée par l'atrium
        box(L, .4, Wd / 2 - 5.5, floorM, 0, y - .2, (Wd / 2 + 5.5) / 2); box(L, .4, Wd / 2 - 5.5, floorM, 0, y - .2, -(Wd / 2 + 5.5) / 2);
        box(L / 2 - 24, .4, 11, floorM, (L / 2 + 24) / 2, y - .2, 0); box(L / 2 - 24, .4, 11, floorM, -(L / 2 + 24) / 2, y - .2, 0);
        // garde-corps vitrés autour de l'atrium
        for (const sz of [-1, 1]) { box(48, 1.05, .06, railM, 0, y + .55, sz * 5.5); box(48, .06, .12, steel, 0, y + 1.1, sz * 5.5) }
        for (const sx of [-1, 1]) { box(.06, 1.05, 11, railM, sx * 24, y + .55, 0); box(.12, .06, 11, steel, sx * 24, y + 1.1, 0) }
      }
      if (f < 2) { const c = box(L, .3, Wd, ceilM, 0, FLOOR_Y[f + 1] - .55, 0); c.visible = false }   // plafond caché : on voit les étages au-dessus (atrium)
      // magasins des deux côtés
      SHOPS[f].forEach((S, i) => { const side = i < 6 ? -1 : 1, sx = XS[i % 6]; shopFront(f, sx, side, S) });
      // spots lumineux au plafond du couloir
      for (let x = -36; x <= 36; x += 8) for (const z of [-8.5, 8.5]) box(1.2, .08, 1.2, M({ color: 0xffffff, emissive: 0xfff6e0, emissiveIntensity: 1 }), x, y + 6.3, z);
    }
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
    for (const x of [-14, 14]) { const pot = box(1.4, .9, 1.4, M({ color: 0x2b2b2e }), x, .45, 0); const tr = new T.Mesh(new T.CylinderGeometry(.15, .2, 4, 8), M({ color: 0x6b4f33 })); tr.position.set(x, 2.8, 0); G.add(tr);
      for (let k = 0; k < 7; k++) { const lf = new T.Mesh(new T.ConeGeometry(.35, 2.4, 4), M({ color: 0x2f6b2c })); lf.position.set(x, 4.6, 0); lf.rotation.set(1.1, k * .9, 0); lf.translateY(.9); G.add(lf) } }
    // passants qui font les boutiques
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
    const palette = { sport: [0xffffff, 0x111111, 0xd7263d, 0x1f4f9c], jordan: [0xb0001e, 0x111111, 0xffffff], luxe: [0x3b2a1a, 0xc9a25c, 0x111111, 0xe9dccb], montre: [0xc9a25c, 0xd9d9d9], bijou: [0xe9c46a, 0xdfe7ef], parfum: [0xf2c6d0, 0xc9a25c, 0xe8e2d6], tech: [0x1c1d22, 0xd0d4da, 0x3a7bd5], mode: [0x2a3550, 0xd9cfc0, 0x8b1a1a, 0x6f747c] }[type.replace(/^[@#]/, '')] || [0xdddddd, 0x999999];
    for (let r = 0; r < 3; r++) { const shelf = box(SW - 2, .08, .5, M({ color: 0xffffff, roughness: .4 }), sx, y + 1 + r * 1.1, zb - side * .5);
      for (let k = 0; k < 7; k++) box(.6, .5, .35, M({ color: palette[(k + r) % palette.length], roughness: .5 }), sx - 4 + k * 1.33, y + 1.3 + r * 1.1, zb - side * .5) }
    box(3.2, 1, .8, M({ color: bg, roughness: .4 }), sx + 3, y + .5, zb - side * 2.4);   // caisse
    if (/sport|jordan|luxe|mode/.test(type)) for (const dx of [-3.2, -1.2]) { const mq = X.makePerson({ skin: 0, hair: 1, hairC: 0, col: '#' + palette[(dx < -2 ? 0 : 1) % palette.length].toString(16).padStart(6, '0'), shorts: '#' + palette[(dx < -2 ? 1 : 2) % palette.length].toString(16).padStart(6, '0'), shoesCol: '#eeeeee' });
      mq.root.traverse(o => { if (o.isMesh && /^Body/.test(o.name)) { o.material = o.material.clone(); o.material.color.set(0xd9d9d9); o.material.map = null } }); mq.g.position.set(MO.x + sx + dx, y + .3, MO.z + side * (CZ + 2.2)); mq.g.rotation.y = side < 0 ? 0 : Math.PI;
      const socle = box(.9, .3, .9, M({ color: 0xffffff }), sx + dx, y + .15, side * (CZ + 2.2)); V.S.add(mq.g); npcs.push({ P: mq, f, still: true, frozen: true }) }
    // devanture : 2 vitrines + porte au milieu (2 panneaux coulissants), enseigne lumineuse
    for (const dx of [-1, 1]) box(SW / 2 - 1.6, 3.6, .06, glass, sx + dx * (SW / 4 + .8), y + 1.8, zf);
    box(SW, .35, .3, frame, sx, y + 3.75, zf); for (const dx of [-1, 1]) box(.3, 3.6, .3, frame, sx + dx * SW / 2, y + 1.8, zf);
    const sg = new T.Mesh(new T.PlaneGeometry(SW - 1, 1.1), M({ map: signTex(name, bg, light(bg)), emissive: 0xffffff, emissiveIntensity: .25, emissiveMap: null }));
    sg.position.set(sx, y + 4.6, zf - side * .02); sg.rotation.y = side < 0 ? 0 : Math.PI; G.add(sg);
    const dL = box(1.55, 3.1, .05, glass, sx - .78, y + 1.55, zf), dR = box(1.55, 3.1, .05, glass, sx + .78, y + 1.55, zf);
    doors.push({ f, x: sx, z: zf, L: dL, R: dR, o: 0 });
    // vendeur
    const P = X.makePerson(Object.assign(X.randLook(), { col: bg })); P.g.position.set(MO.x + sx + 3, y, MO.z + zb - side * 3.4); P.g.rotation.y = side < 0 ? 0 : Math.PI; V.S.add(P.g); npcs.push({ P, f, still: true });
    V.mallSpots.push({ x: sx, z: zb - side * 3.2, f, r: 2.6, kind: 'mall', a: 'shop', S, name, ic: '🛍️ ' + name });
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

  // collisions : couloir + intérieurs de magasins, on ne passe que par les portes ; l'atrium est vide aux étages
  function allowed(x, z, f) {
    if (Math.abs(x) < 38.5 && Math.abs(z) < CZ - .3) return !(f > 0 && Math.abs(x) < 24.3 && Math.abs(z) < 5.8) && !(f === 0 && Math.hypot(x, z) < 3.7);
    for (const sx of XS) { if (Math.abs(x - sx) < 1.3 && Math.abs(z) < CZ + .5) return true;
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
    V.inside = true; V.room = { id: 'mall', o: MO, b: [-39, 39, -19, 19], cam: [-45, 45, -24, 24], cy: 6, far: true, spots: [], solids: [], name: '🛍️ ' + (V.mallName || 'Centre commercial'), custom: collide };
    roomSpots(); const p = V.me.g.position; p.set(MO.x - 36, 0, MO.z); V.mallPrev = { x: p.x, z: p.z }; V.yaw = -Math.PI / 2; V.me.g.rotation.y = Math.PI / 2; V.cam.position.set(p.x - 6, 4, p.z);
    X.toastV('🛍️ Bienvenue ! 3 niveaux : sport & mode · luxe & montres · restos, cinéma, salle de sport. Escalators au bout de l\'atrium');
  }
  function roomSpots() { V.room.spots = V.mallSpots.filter(s => s.f === (V.mallF || 0)).concat((V.mallF || 0) === 0 ? [{ x: -37, z: 0, r: 2.6, kind: 'mall', a: 'sortir', ic: '🚪 Sortir' }] : []) }
  function exit() { V.inside = false; V.room = null; V.me.g.position.y = 0; const o = V.mallOut || { x: 0, z: 0 }; V.me.g.position.set(o.x, 0, o.z); V.yaw = Math.PI; V.cam.position.set(o.x, 4, o.z + 8) }
  function ride(s) { // escalator : on monte / descend vraiment le long de la rampe
    const E = escal[s.esc], up = s.a === 'up'; V.riding = { t: 0, E, up, from: FLOOR_Y[up ? E.f : E.f + 1], to: FLOOR_Y[up ? E.f + 1 : E.f], xa: up ? E.x0 : E.x1, xb: up ? E.x1 : E.x0 }; V.mallF = s.to; V.paused = false;
  }
  function act(s) {
    if (s.a === 'sortir') return exit();
    if (s.a === 'up' || s.a === 'down') return ride(s);
    if (s.a === 'shop') return shopMenu(s.S);
  }
  function shopMenu(S) {
    const [name, type] = S;
    if (type[0] === '@') { const k = type.slice(1); return k === 'chaussures' ? X.toastV('👟 Le grand Foot Locker est dans la rue (🧭 GPS → Foot Locker)') : k === 'luxe' ? X.toastV('💎 La boutique Louis Vuitton est dans la rue (🧭 GPS)') : X.shop(k) }
    if (type[0] === '#') return X.food(type.slice(1));
    if (type === 'cine') return X.panel(`<h2>🎬 ${name}</h2><p>Séance de 2 h, place 13 €.</p><button class="big" data-v="ok">🍿 Voir un film</button><button class="big sec" data-v="x">Plus tard</button>`, v => { X.closePanel(); if (v === 'ok' && X.pay(13, 'cinéma')) { X.advance(120, true); X.toastV('🎬 Super film ! Moral au top') } });
    if (type === 'gym') return X.panel(`<h2>🏋️ ${name}</h2><p>Une séance de muscu ou de cardio (1 h). Fatigue un peu, mais bon pour le physique.</p><button class="big" data-v="ok">💪 S'entraîner 1 h (15 €)</button><button class="big sec" data-v="x">Plus tard</button>`, v => { X.closePanel(); if (v === 'ok' && X.pay(15, 'salle')) { X.advance(60, true); V.save.forme = Math.max(20, V.save.forme - 5); V.save.phys = (V.save.phys || 0) + 1; X.save(); X.toastV('💪 Séance faite') } });
    if (type === 'coiffeur') return X.panel(`<h2>💈 ${name}</h2><p>Une nouvelle coupe ? (30 min, 25 €)</p><button class="big" data-v="ok">✂️ Changer de coiffure</button><button class="big sec" data-v="x">Plus tard</button>`, v => { X.closePanel(); if (v === 'ok' && X.pay(25, 'coiffeur')) { X.advance(30, true); X.relook && X.relook() } });
    const it = CAT[type] || CAT.mode, own = V.save.items;
    X.panel(`<h2>🛍️ ${name}</h2><p>Choisis un article : il va dans ton inventaire${/sport|jordan|luxe|mode|montre|bijou/.test(type) ? ' et dans ton dressing' : ''}.</p><div class="grid">${it.map(([n, p], i) => { const k = 'mall:' + name + ':' + n, has = own.includes(k); return `<button class="it ${has ? 'on' : ''}" data-v="${i}"><b>${n}</b><br><small>${has ? '✓ à toi' : eur(p)}</small></button>` }).join('')}</div><button class="big sec" data-v="x">Sortir du magasin</button>`,
      v => { if (v === 'x') return X.closePanel(); const [n, p] = it[+v], k = 'mall:' + name + ':' + n, w = WEAR[n];
        if (own.includes(k)) { if (w) { wear(w); X.toastV(`👕 Tu portes ${n} (${name})`) } else X.toastV('Tu l\'as déjà ✓'); return }
        if (!X.pay(p, name)) return; own.push(k); X.save(); X.hud();
        if (w) X.panel(`<h2>✅ ${n}</h2><p>${name} · ${eur(p)}. Tu le mets tout de suite ?</p><button class="big" data-v="w">👕 Le porter maintenant</button><button class="big sec" data-v="k">Garder dans le dressing</button>`, v2 => { if (v2 === 'w') { wear(w); X.toastV(`👕 Tu portes ${n} !`) } shopMenu(S) });
        else { X.toastV(`🛍️ ${n} (${name}) acheté !`); shopMenu(S) } });
  }
  function wear([part, col]) { const a = V.save.av; if (part === 'haut') { a.col = col; a.kit = null } else if (part === 'bas') a.shorts = col; else { a.shoeCol = col; delete a.shoeId } X.save(); X.rebuildMe && X.rebuildMe() }
  function tick(dt) {
    if (!G) return; const inMall = V.inside && V.room && V.room.id === 'mall'; G.visible = inMall; for (const n of npcs) n.P.g.visible = inMall;
    if (!inMall) return;
    const p = V.me.g.position, lx = p.x - MO.x, lz = p.z - MO.z;
    // escalator en cours
    if (V.riding) { const R = V.riding; R.t = Math.min(1, R.t + dt / 2.6); p.x = MO.x + R.xa + (R.xb - R.xa) * R.t; p.z = MO.z + R.E.z; p.y = R.from + (R.to - R.from) * R.t; V.me.g.rotation.y = R.xb > R.xa ? Math.PI / 2 : -Math.PI / 2;
      if (R.t >= 1) { V.riding = null; p.x += Math.sign(R.xb - R.xa) * 2; V.mallPrev = { x: p.x, z: p.z }; roomSpots(); X.toastV(['🛒 Rez-de-chaussée · sport & mode', '💎 1er étage · luxe, montres, bijoux', '🍔 2e étage · restos, cinéma, sport'][V.mallF]) } }
    else p.y = FLOOR_Y[V.mallF || 0];
    // portes vitrées automatiques
    for (const d of doors) { const near = (V.mallF || 0) === d.f && Math.abs(lx - d.x) < 3 && Math.abs(lz - d.z) < 3.2; d.o += ((near ? 1 : 0) - d.o) * Math.min(1, dt * 5); d.L.position.x = d.x - .78 - d.o * 1.5; d.R.position.x = d.x + .78 + d.o * 1.5 }
    // passants
    for (const n of npcs) { const g = n.P.g;
      if (!n.still) { if (n.pause > 0) n.pause -= dt; else { g.position.x += n.dir * n.sp * dt; g.rotation.y = n.dir > 0 ? Math.PI / 2 : -Math.PI / 2; if (Math.abs(g.position.x - MO.x) > 35) n.dir *= -1; if (Math.random() < dt * .05) n.pause = 2 + Math.random() * 3 } }
      if (!n.frozen) X.animate(n.P, n.still || n.pause > 0 ? 0 : n.sp, dt) }
  }
  V.mallSpots = [];
  function minimap(g, sc, W) { // plan de l'étage : couloir, magasins, atrium
    const p = V.me.g.position, f = V.mallF || 0; g.save(); g.translate(W / 2, W / 2); g.rotate(-V.yaw + Math.PI); g.scale(sc, sc); g.translate(-(p.x - MO.x), -(p.z - MO.z));
    g.fillStyle = '#3a3f4b'; g.fillRect(-39, -CZ, 78, 2 * CZ); if (f > 0) { g.fillStyle = '#1d2330'; g.fillRect(-24, -5.5, 48, 11) }
    for (const sx of XS) for (const sd of [-1, 1]) { g.fillStyle = '#59606e'; g.fillRect(sx - SW / 2 + .3, sd < 0 ? -CZ - SD : CZ, SW - .6, SD) }
    g.fillStyle = '#d9ff3f'; for (const E of escal) if (E.f === f || E.f + 1 === f) g.fillRect(Math.min(E.x0, E.x1), E.z - .8, Math.abs(E.x1 - E.x0), 1.6);
    g.restore(); g.fillStyle = '#fff'; g.font = '700 18px Barlow, Arial'; g.fillText(['RDC', '1er', '2e'][f], 8, 22);
  }
  return { enter, exit, act, tick, collide, minimap, get G() { return G } };
}
