// Alonek27 Football — AMÉNAGEMENT DÉTAILLÉ DES BOUTIQUES du centre commercial (chargé par mall.js)
// Coiffeur, salle de sport, tech / arcade, jouets, cinéma, librairie, restos & cafés, caisse de chaque magasin.
// Tout est fusionné par matériau (quelques maillages par magasin) pour rester fluide sur téléphone.
import { mergeGeometries } from '../foot-carriere/3d/lib/utils/BufferGeometryUtils.js';

export function makeFit(T) {
  const MAT = {}, mat = (k, o) => MAT[k] || (MAT[k] = new T.MeshStandardMaterial(Object.assign(o.map ? { side: T.DoubleSide } : {}, o)));
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t };
  const rbox = (w, h, d, r = .04) => { r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001); const s = new T.Shape(), x = -w / 2 + r, y = -d / 2 + r; s.moveTo(x, y); s.lineTo(x + w - 2 * r, y); s.lineTo(x + w - 2 * r, y + d - 2 * r); s.lineTo(x, y + d - 2 * r); s.lineTo(x, y);
    const g = new T.ExtrudeGeometry(s, { depth: h - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 2, curveSegments: 3 }); g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + r, 0); return g };
  const M = {
    chrome: () => mat('chrome', { color: 0xe3e6ea, metalness: 1, roughness: .12 }), black: () => mat('black', { color: 0x141518, roughness: .35, metalness: .2 }),
    leather: () => mat('leather', { color: 0x1d1a18, roughness: .45 }), leatherR: () => mat('leatherR', { color: 0x7a1e1e, roughness: .45 }),
    wood: () => mat('wood', { color: 0xb88a5a, roughness: .55 }), woodD: () => mat('woodD', { color: 0x5a3b25, roughness: .55 }), white: () => mat('white', { color: 0xf7f7f5, roughness: .3 }),
    mirror: () => mat('mirror', { color: 0xdfe9ef, metalness: 1, roughness: .03 }), glow: () => mat('glow', { color: 0xfff6e0, emissive: 0xfff2d6, emissiveIntensity: 1.2 }),
    rubber: () => mat('rubber', { color: 0x26282c, roughness: .95 }), steel: () => mat('steel', { color: 0x8e9399, metalness: .8, roughness: .3 }), plate: () => mat('plate', { color: 0x1a1b1e, roughness: .6, metalness: .3 }),
    screen: () => mat('screen', { color: 0x0c1424, emissive: 0x3a78d8, emissiveIntensity: .7, roughness: .15 }), screen2: () => mat('screen2', { color: 0x1a0c24, emissive: 0xd83aa8, emissiveIntensity: .7, roughness: .15 }),
    glass: () => mat('glass', { color: 0xd8eef4, transparent: true, opacity: .3, roughness: .03 }), fab: () => mat('fab', { color: 0x4a4f5a, roughness: .95 }), plant: () => mat('plant', { color: 0x2f6b2c, roughness: .8 }),
    marble: () => mat('marble', { color: 0xeeece8, roughness: .2 }), red: () => mat('red', { color: 0xd7263d, roughness: .5 }), gold: () => mat('gold', { color: 0xc9a54a, metalness: .9, roughness: .25 })
  };
  const tint = (hex, rough = .5) => mat('c' + hex + rough, { color: hex, roughness: rough });

  // ---- un « chantier » par magasin : on pose des pièces, puis on fusionne par matériau
  function job(G, y, sx, side, kx = 1, kd = 1) {
    const parts = new Map(), Q = new T.Quaternion(), E = new T.Euler(), V3 = new T.Vector3(), S3 = new T.Vector3(1, 1, 1), M4 = new T.Matrix4();
    const zIn = d => side * (11 + d);   // CZ = 11 : profondeur depuis la vitrine
    // put(geo, mat, x local depuis le centre du magasin, y, d = profondeur depuis la vitrine, ry)  — ry=0 : face au couloir
    const put = (geo, m, x, yy, d, ry = 0, rx = 0, rz = 0) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); if (!g.attributes.normal) g.computeVertexNormals();
      E.set(rx, ry + (side > 0 ? Math.PI : 0), rz); Q.setFromEuler(E); V3.set(sx + (side > 0 ? -x : x) * kx, y + yy, zIn(d * kd)); M4.compose(V3, Q, S3); g.applyMatrix4(M4); if (!parts.has(m)) parts.set(m, []); parts.get(m).push(g) };
    const B = (w, h, d, m, x, yy, dd, ry, rx, rz) => put(new T.BoxGeometry(w >= 8 ? w * kx : w, h, d >= 5 ? d * kd : d), m, x, yy, dd, ry, rx, rz);
    const R = (w, h, d, r, m, x, yy, dd, ry) => put(rbox(w, h, d, r), m, x, yy, dd, ry);
    const C = (rt, rb, h, m, x, yy, dd, seg = 16, rx = 0, rz = 0) => put(new T.CylinderGeometry(rt, rb, h, seg), m, x, yy, dd, 0, rx, rz);
    const S = (r, m, x, yy, dd, sx2 = 1, sy = 1, sz = 1) => { const g = new T.SphereGeometry(r, 14, 10); g.scale(sx2, sy, sz); put(g, m, x, yy, dd) };
    const done = () => { for (const [m, L] of parts) { try { const g = mergeGeometries(L, false); if (!g) continue; const o = new T.Mesh(g, m); o.receiveShadow = true; G.add(o) } catch (e) { console.warn('fit', e) } } };
    const plant = (x, d, h = 1.2) => { C(.22, .17, .45, M.white(), x, .23, d); for (let k = 0; k < 7; k++) put(new T.ConeGeometry(.1, h * .8, 4), M.plant(), x + Math.cos(k) * .06, .45 + h * .4, d + Math.sin(k) * .06, k, .35, 0) };
    // ---- la caisse de chaque magasin : comptoir arrondi, plateau, terminal, écran
    const caisse = (col) => { const k = (side > 0 ? -1 : 1) / kx, cd = (8 * kd - 2.4) / kd; R(3.0, 1.0, .75, .08, tint(col, .4), 3 * k, .5, cd); R(3.15, .06, .85, .02, M.marble(), 3 * k, 1.03, cd); B(.32, .22, .03, M.screen(), 3.6 * k, 1.25, cd - .15, 0, -.3); B(.04, .18, .04, M.black(), 3.6 * k, 1.1, cd - .1); B(.09, .03, .15, M.black(), 2.6 * k, 1.08, cd - .15); B(.36, .05, .26, M.black(), 2.3 * k, 1.08, cd - .05) };
    return { B, R, C, S, put, plant, caisse, done, M };
  }

  // =================================================================== les aménagements
  const pole = cv(64, 256, (q, w, h) => { for (let y = -h; y < h * 2; y += 48) { q.fillStyle = '#d7263d'; q.beginPath(); q.moveTo(0, y); q.lineTo(w, y + 40); q.lineTo(w, y + 56); q.lineTo(0, y + 16); q.fill(); q.fillStyle = '#1f4f9c'; q.beginPath(); q.moveTo(0, y + 24); q.lineTo(w, y + 64); q.lineTo(w, y + 72); q.lineTo(0, y + 32); q.fill() } });
  const checker = cv(256, 256, (q, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { q.fillStyle = (i + j) % 2 ? '#111' : '#f2f2f2'; q.fillRect(i * 32, j * 32, 32, 32) } }); checker.wrapS = checker.wrapT = T.RepeatWrapping; checker.repeat.set(4, 3);
  const books = cv(512, 128, (q, w, h) => { let x = 0; while (x < w) { const bw = 6 + Math.random() * 10; q.fillStyle = `hsl(${Math.random() * 360 | 0},${40 + Math.random() * 30 | 0}%,${25 + Math.random() * 35 | 0}%)`; q.fillRect(x, 8 + Math.random() * 14, bw - 1, h); q.fillStyle = 'rgba(255,255,255,.5)'; q.fillRect(x + 1, 40, bw - 3, 3); x += bw } });
  const toys = cv(512, 128, (q, w, h) => { const C = ['#e3000b', '#ffd500', '#0057b8', '#00a651', '#ff7a00', '#e2007a']; let x = 0; while (x < w) { const bw = 30 + Math.random() * 40, bh = 50 + Math.random() * 70; q.fillStyle = C[Math.random() * C.length | 0]; q.fillRect(x, h - bh, bw - 3, bh); q.fillStyle = 'rgba(255,255,255,.85)'; q.fillRect(x + 5, h - bh + 8, bw - 13, 10); x += bw } });
  const posters = ['ÉTOILE FILANTE', 'LA DERNIÈRE PASSE', 'NUIT À LYON', 'L\'ÉQUIPE'].map((t, i) => cv(128, 192, (q, w, h) => { const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ['#1b2a6b', '#7a1b1b', '#0d3b2e', '#3b1b6b'][i]); g.addColorStop(1, '#050608'); q.fillStyle = g; q.fillRect(0, 0, w, h); q.fillStyle = '#ffd34d'; q.font = '800 15px Arial'; q.textAlign = 'center'; q.fillText(t, w / 2, h - 24); q.fillStyle = 'rgba(255,255,255,.25)'; q.beginPath(); q.arc(w / 2, h * .42, 34, 0, 7); q.fill() }));
  const prods = cv(512, 256, (q, w, h) => { const C = ['#e3001b', '#ffd500', '#0057b8', '#00a651', '#ff7a00', '#ffffff', '#6b3a1a', '#e2007a']; for (let r = 0; r < 4; r++) { q.fillStyle = '#ddd'; q.fillRect(0, r * 64 + 58, w, 6); let x = 0; while (x < w) { const bw = 10 + Math.random() * 18, bh = 24 + Math.random() * 30; q.fillStyle = C[Math.random() * C.length | 0]; q.fillRect(x, r * 64 + 58 - bh, bw - 2, bh); x += bw } } });
  const menu = cv(512, 192, (q, w, h) => { q.fillStyle = '#16181c'; q.fillRect(0, 0, w, h); q.fillStyle = '#ffd34d'; q.font = '800 26px Arial'; q.fillText('MENU', 20, 36); q.fillStyle = '#fff'; q.font = '500 18px Arial'; ['Formule midi ........ 12,90 €', 'Plat du jour ........ 10,50 €', 'Boisson ............. 2,90 €', 'Dessert ............. 4,20 €', 'Café ................ 1,90 €'].forEach((t, i) => q.fillText(t, 20, 70 + i * 24)) });

  function fit(G, type, name, y, sx, side, bg, sw = 11, sd = 8) {
    const J = job(G, y, sx, side, sw / 11, sd / 8), { B, R, C, S, put, plant, caisse, M: K } = J; const t = type.replace(/^[@#]/, ''), food = type[0] === '#';
    let ok = true;
    if (t === 'coiffeur') {
      // sol en damier, 3 postes : miroir éclairé, tablette, fauteuil de barbier
      B(10.6, .012, 7.6, mat('chk', { map: checker, roughness: .35 }), 0, .062, 4);
      for (let k = 0; k < 3; k++) { const x = -4 + k * 2;
        B(1.3, 1.6, .04, K.mirror(), x, 1.85, 7.82); B(1.42, .05, .06, K.glow(), x, 2.68, 7.8); B(.05, 1.6, .06, K.glow(), x - .7, 1.85, 7.8); B(.05, 1.6, .06, K.glow(), x + .7, 1.85, 7.8);
        R(1.4, .06, .4, .02, K.marble(), x, 1.0, 7.65); for (let b = 0; b < 4; b++) C(.03, .035, .16 + b % 2 * .06, tint([0x2b8fd6, 0xffffff, 0x111111, 0xc9a54a][b]), x - .45 + b * .28, 1.1, 7.62, 10);
        C(.28, .34, .06, K.chrome(), x, .03, 6.6, 24); C(.06, .06, .5, K.chrome(), x, .3, 6.6, 12);
        R(.62, .14, .6, .06, K.leather(), x, .62, 6.6); R(.62, .75, .12, .06, K.leather(), x, 1.06, 6.28, 0); R(.36, .2, .1, .05, K.leather(), x, 1.55, 6.26);
        for (const sx2 of [-.33, .33]) { R(.08, .06, .5, .03, K.chrome(), x + sx2, .8, 6.62); B(.03, .16, .03, K.chrome(), x + sx2, .72, 6.4) } B(.44, .03, .22, K.chrome(), x, .26, 7.0, 0, -.5) }
      // bacs à shampoing au fond à droite, canapé d'attente, poteau de barbier, produits
      for (let k = 0; k < 2; k++) { const x = 3.1 + k * 1.3; R(.9, .85, .6, .05, K.black(), x, .43, 7.5); S(.28, K.black(), x, .95, 7.55, 1, .45, 1); R(.6, .14, .55, .05, K.leather(), x, .55, 6.95); R(.6, .5, .12, .05, K.leather(), x, .78, 7.22) }
      R(2.4, .42, .8, .08, K.fab(), -3.4, .3, 1.6); R(2.4, .55, .2, .08, K.fab(), -3.4, .7, 1.95); R(.9, .4, .5, .04, K.woodD(), -3.4, .2, .8); for (let k = 0; k < 3; k++) B(.22, .01, .3, tint([0xd7263d, 0xffffff, 0x2b8fd6][k]), -3.7 + k * .28, .41, .8, k * .3);
      put(new T.CylinderGeometry(.09, .09, 1.1, 16), mat('pole', { map: pole, roughness: .3, emissive: 0x222222 }), -5.1, 1.7, .4); C(.11, .11, .08, K.chrome(), -5.1, 2.28, .4); C(.11, .11, .08, K.chrome(), -5.1, 1.12, .4);
      for (let r = 0; r < 3; r++) { B(1.6, .04, .3, K.wood(), 1.2, .9 + r * .55, 7.75); for (let b = 0; b < 7; b++) C(.04, .045, .18, tint([0x111111, 0xffffff, 0xc9a54a, 0x2b8fd6, 0x7a1e1e][b % 5]), .55 + b * .22, 1.01 + r * .55, 7.72, 10) }
      plant(5, .6);
    } else if (t === 'gym') {
      B(10.6, .012, 7.6, K.rubber(), 0, .062, 4);
      B(10.4, 2.4, .04, K.mirror(), 0, 1.6, 7.84);
      for (let k = 0; k < 3; k++) { const x = -4 + k * 1.3; R(.8, .2, 1.9, .05, K.black(), x, .12, 5.8); B(.62, .02, 1.6, K.rubber(), x, .23, 5.8); for (const s2 of [-.36, .36]) B(.05, 1.1, .06, K.steel(), x + s2, .75, 6.6, 0, .15); R(.75, .3, .12, .04, K.black(), x, 1.35, 6.75); B(.55, .2, .02, K.screen(), x, 1.4, 6.68, 0, -.4) }
      for (let k = 0; k < 2; k++) { const x = 1.5 + k * 2.2, d = 3.8; R(.32, .12, 1.3, .04, K.leatherR(), x, .48, d); B(.08, .42, .08, K.steel(), x, .2, d - .5); B(.08, .42, .08, K.steel(), x, .2, d + .5); for (const s2 of [-.6, .6]) B(.07, 1.25, .07, K.steel(), x + s2, .62, d - .55);
        C(.018, .018, 1.8, K.chrome(), x, 1.12, d - .55, 10, 0, Math.PI / 2); for (const s2 of [-.75, .75]) C(.2, .2, .04, K.plate(), x + s2, 1.12, d - .55, 20, 0, Math.PI / 2) }
      B(2.2, .05, .45, K.steel(), 3.4, .5, 7.5); B(2.2, .05, .45, K.steel(), 3.4, .95, 7.5); for (let k = 0; k < 8; k++) for (const yy of [.6, 1.05]) { const x = 2.5 + k * .26; C(.05, .05, .08, K.plate(), x, yy, 7.42, 12, Math.PI / 2); C(.05, .05, .08, K.plate(), x, yy, 7.6, 12, Math.PI / 2); C(.012, .012, .2, K.chrome(), x, yy, 7.51, 8, Math.PI / 2) }
      for (let k = 0; k < 5; k++) { S(.11 + k * .015, K.plate(), -2 + k * .35, .13, 7.4); B(.04, .1, .12, K.plate(), -2 + k * .35, .28, 7.4) }
      B(.06, 2, 1.2, K.steel(), -5.3, 1, 3); R(.5, .5, .9, .1, K.red(), -4.9, .8, 3);
    } else if (t === 'tech' && /ARCADE/i.test(name)) {
      for (let k = 0; k < 5; k++) { const x = -4.4 + k * 1.6, d = 7.2; R(1, 1.9, .8, .05, tint([0x3a0f6b, 0x0f3a6b, 0x6b0f3a, 0x0f6b3a, 0x6b3a0f][k], .4), x, .95, d); B(.8, .6, .02, k % 2 ? K.screen() : K.screen2(), x, 1.45, d - .41, 0, -.15); R(.9, .1, .35, .03, K.black(), x, 1.02, d - .55);
        for (let b = 0; b < 3; b++) C(.035, .035, .03, tint([0xd7263d, 0xffd500, 0x00a651][b]), x + .05 + b * .12, 1.08, d - .6, 10); C(.012, .012, .1, K.black(), x - .25, 1.12, d - .62, 8); S(.03, K.red(), x - .25, 1.18, d - .62); B(.8, .14, .04, K.glow(), x, 1.92, d - .41) }
      R(2, .9, .9, .05, K.black(), -3, .45, 3.2); B(1.9, .02, .8, K.screen(), -3, .91, 3.2); for (let k = 0; k < 3; k++) R(.5, .45, .5, .2, K.fab(), -3.6 + k * .6, .23, 4.1);
    } else if (t === 'tech') {
      for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { B(2.2, 1.25, .05, K.black(), -3.6 + k * 2.4, 1.4 + r * 1.5, 7.82); B(2.1, 1.15, .02, r ? K.screen2() : K.screen(), -3.6 + k * 2.4, 1.4 + r * 1.5, 7.79) }
      for (const [x, d] of [[-2.6, 3.4], [1.2, 3.4]]) { R(2.6, .9, 1.1, .05, K.white(), x, .45, d); for (let k = 0; k < 3; k++) { const mx = x - .8 + k * .8; B(.34, .014, .23, K.chrome(), mx, .91, d + .12); B(.34, .22, .01, K.chrome(), mx, 1.03, d + .25, 0, .25); B(.31, .19, .005, K.screen(), mx, 1.03, d + .245, 0, .25) } for (let k = 0; k < 4; k++) B(.075, .008, .155, K.black(), x - .9 + k * .6, .905, d - .32, .1) }
      for (let r = 0; r < 3; r++) { B(1.5, .04, .45, K.white(), -5.1 + .75, .5 + r * .6, 1.6 + 1.6); for (let k = 0; k < 4; k++) R(.3, .35, .35, .02, tint([0x1b2a4a, 0xd0d4da, 0x3a7bd5, 0x111111][k]), -5.0 + k * .35, .7 + r * .6, 3.2) }
    } else if (t === 'jouet') {
      for (const x of [-4.4, 4.4]) for (let r = 0; r < 4; r++) B(.5, .04, 5, K.white(), x, .3 + r * .6, 4.2);
      for (const sxs of [-1, 1]) put(new T.PlaneGeometry(5, 2.3), mat('toys', { map: toys, roughness: .6 }), sxs * 4.55, 1.3, 4.2, sxs * -Math.PI / 2);
      put(new T.PlaneGeometry(10, 2.6), mat('toys', { map: toys, roughness: .6 }), 0, 1.5, 7.85, 0);
      S(.5, tint(0x9a6b3a, .95), -1.5, .55, 5.2, 1, 1.05, .9); S(.32, tint(0x9a6b3a, .95), -1.5, 1.35, 5.2); for (const s2 of [-.22, .22]) S(.12, tint(0x9a6b3a, .95), -1.5 + s2, 1.62, 5.2); S(.12, tint(0x111111), -1.5, 1.3, 4.9);
      for (let k = 0; k < 12; k++) { const x = .6 + (k % 4) * .55, yy = .2 + Math.floor(k / 4) * .3; R(.5, .28, .3, .03, tint([0xe3000b, 0xffd500, 0x0057b8, 0x00a651][k % 4], .35), x, yy, 4.6); for (let s2 = 0; s2 < 4; s2++) C(.05, .05, .05, tint([0xe3000b, 0xffd500, 0x0057b8, 0x00a651][k % 4], .35), x - .18 + s2 * .12, yy + .16, 4.6, 10) }
    } else if (t === 'cine') {
      R(4, 1.1, .8, .06, K.black(), -1, .55, 6.4); B(4.1, .05, .9, K.gold(), -1, 1.12, 6.4); for (let k = 0; k < 3; k++) B(.5, .35, .03, K.screen(), -2.3 + k * 1.3, 1.4, 6.6, 0, -.2);
      R(.9, 1.6, .7, .04, K.red(), 2.6, .8, 6.6); B(.8, .7, .6, K.glass(), 2.6, 1.95, 6.6); for (let k = 0; k < 30; k++) S(.05, tint(0xfff2c0, .9), 2.3 + Math.random() * .6, 1.65 + Math.random() * .25, 6.4 + Math.random() * .4);
      posters.forEach((p, i) => { put(new T.PlaneGeometry(1.1, 1.65), mat('post' + i, { map: p, emissive: 0xffffff, emissiveMap: p, emissiveIntensity: .35 }), -5.36, 1.9, 1.6 + i * 1.5, Math.PI / 2); B(1.2, 1.75, .04, K.gold(), -5.43, 1.9, 1.6 + i * 1.5, Math.PI / 2) });
      for (let k = 0; k < 5; k++) { C(.03, .05, .95, K.chrome(), -2.6 + k * 1.2, .48, 3.4, 10); C(.14, .16, .04, K.chrome(), -2.6 + k * 1.2, .02, 3.4, 16); if (k < 4) C(.02, .02, 1.2, K.red(), -2 + k * 1.2, .82, 3.4, 8, 0, Math.PI / 2) }
    } else if (t === 'livre' || /LIBRAIRIE/i.test(name)) {
      const bm = mat('books', { map: books, roughness: .7 });
      for (const [x, ry] of [[-5.25, Math.PI / 2], [5.25, -Math.PI / 2]]) { B(.4, 2.6, 6, K.woodD(), x, 1.3, 4.2); for (let r = 0; r < 5; r++) put(new T.PlaneGeometry(6, .42), bm, x + (x < 0 ? .21 : -.21), .4 + r * .5, 4.2, ry) }
      B(10.4, 2.6, .4, K.woodD(), 0, 1.3, 7.7); for (let r = 0; r < 5; r++) put(new T.PlaneGeometry(10.2, .42), bm, 0, .4 + r * .5, 7.49, 0);
      for (const x of [-1.8, 1.2]) { R(2, .85, 1.1, .04, K.wood(), x, .43, 3.6); for (let k = 0; k < 8; k++) R(.26, .04 + (k % 3) * .02, .36, .01, tint([0xd7263d, 0x1f4f9c, 0xffffff, 0x2e7d5b][k % 4], .6), x - .7 + (k % 4) * .46, .88 + (k % 3) * .02, 3.35 + Math.floor(k / 4) * .5) }
      R(1.6, .45, .7, .1, K.fab(), -3.6, .3, 1.5); plant(3.6, 1.2);
    } else if (t === 'supermarche') {
      // rayons (gondoles) pleins de produits, frigos vitrés au fond, caisses avec tapis
      const pm = mat('prod', { map: prods, roughness: .6 });
      for (let k = 0; k < 4; k++) { const x = -3.9 + k * 2.2; B(.9, 1.7, 4.2, K.white(), x, .85, 3.9); for (const s2 of [-1, 1]) put(new T.PlaneGeometry(4.1, 1.55), pm, x + s2 * .46, .9, 3.9, s2 * Math.PI / 2); B(.95, .06, 4.3, tint(0xe3001b, .5), x, 1.73, 3.9) }
      for (let k = 0; k < 5; k++) { const x = -4.2 + k * 2.1; B(2, 2.2, .7, K.white(), x, 1.1, 7.5); B(1.9, 1.9, .03, mat('frigo', { color: 0xcfe8f2, transparent: true, opacity: .45, emissive: 0x5a7a9a, emissiveIntensity: .35, roughness: .05 }), x, 1.15, 7.13); put(new T.PlaneGeometry(1.8, 1.7), pm, x, 1.15, 7.2, 0) }
      for (let k = 0; k < 2; k++) { const x = -3.5 + k * 2.4; R(1.8, .85, .7, .04, K.white(), x, .43, 1.2); B(1.4, .02, .45, K.black(), x - .1, .87, 1.2); B(.3, .25, .03, K.screen(), x + .7, 1.05, 1.05, 0, -.3) }
      for (let k = 0; k < 4; k++) { B(.55, .02, .8, K.chrome(), 4.4, .55 + k * .02, 1.6 + k * .22) }
    } else if (food) {
      // comptoir vitrine, tableau menu lumineux, tables et chaises, plantes
      R(5.2, 1.05, .8, .06, tint(bg, .4), -1.2, .52, 6.6); B(5.3, .05, .9, K.marble(), -1.2, 1.07, 6.6); B(3.2, .5, .7, K.glass(), -2, 1.35, 6.5); B(3.1, .04, .6, K.glow(), -2, 1.6, 6.5);
      for (let k = 0; k < 8; k++) S(.09, tint([0xc98d47, 0xe9c46a, 0x7a3b1a, 0xd7263d][k % 4], .7), -3.3 + k * .38, 1.2, 6.5, 1.2, .6, 1);
      put(new T.PlaneGeometry(3.2, 1.2), mat('menu', { map: menu, emissive: 0xffffff, emissiveMap: menu, emissiveIntensity: .45 }), -1.2, 3.0, 7.84, 0); C(.12, .14, .4, K.chrome(), 1.0, 1.3, 6.65, 14);
      for (const [x, d] of [[-3.6, 2.2], [-.6, 2.2], [2.4, 2.2], [-2.1, 4.2], [1.0, 4.2]]) { C(.45, .45, .04, K.marble(), x, .76, d, 24); C(.04, .04, .72, K.black(), x, .38, d, 10); C(.25, .25, .02, K.black(), x, .02, d, 16);
        for (const s2 of [-1, 1]) { const cx = x + s2 * .72; R(.42, .06, .42, .03, K.wood(), cx, .46, d); R(.05, .45, .42, .02, K.wood(), cx + s2 * .19, .72, d); for (const o of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) B(.03, .44, .03, K.black(), cx + o[0], .22, d + o[1]) } }
      plant(4.8, .7); plant(-5, .7);
    } else ok = false;
    caisse(new T.Color(bg).getHex());
    J.done(); return ok;
  }
  return { fit };
}
