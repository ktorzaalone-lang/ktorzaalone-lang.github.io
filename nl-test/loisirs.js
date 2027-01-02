// Alonek27 Football — LOISIRS (module séparé, chargé par ville.js)
// 🎬 Vraie salle de cinéma (fauteuils rouges en gradins, grand écran animé, pop-corn) · 🪩 Boîte de nuit (piste lumineuse,
// DJ, lasers, gens qui dansent, carré VIP) · 🐶 Ton chien qui te suit partout · 📺 Vraies chaînes de télé.
import { mergeGeometries } from '../foot-carriere/3d/lib/utils/BufferGeometryUtils.js';
export const CI = { x: -16000, z: 0 }, CL = { x: -16000, z: 6000 };

export function makeLoisirs(X) {
  const { V, T } = X, MAT = {}, mat = (k, o) => MAT[k] || (MAT[k] = new T.MeshStandardMaterial(o));
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return { t, c } };
  function builder(G) { const parts = new Map(), add = (g, m, x, y, z, ry = 0, rx = 0) => { const gg = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(gg.attributes)) if (!['position', 'normal', 'uv'].includes(k)) gg.deleteAttribute(k); if (!gg.attributes.uv) gg.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(gg.attributes.position.count * 2), 2)); gg.rotateX(rx); gg.rotateY(ry); gg.translate(x, y, z); if (!parts.has(m)) parts.set(m, []); parts.get(m).push(gg) };
    return { B: (w, h, d, m, x, y, z, ry, rx) => add(new T.BoxGeometry(w, h, d), m, x, y, z, ry, rx), C: (rt, rb, h, m, x, y, z, seg = 16) => add(new T.CylinderGeometry(rt, rb, h, seg), m, x, y, z), S: (r, m, x, y, z) => add(new T.SphereGeometry(r, 14, 10), m, x, y, z),
      done: () => { for (const [m, L] of parts) { const g = mergeGeometries(L, false); if (g) G.add(new T.Mesh(g, m)) } } } }
  const person = (x, y, z, ry) => { const P = X.makePerson(X.randLook()); P.g.position.set(x, y, z); P.g.rotation.y = ry; V.S.add(P.g); return P };
  const fade = (txt, ms, cb) => X.blackout ? X.blackout(txt, ms, cb) : cb && cb();

  // ===================================================================== 🎬 CINÉMA
  let CG = null, screen = null, cineP = [];
  const FILMS = [['Dernière Passe', 'Action · 2 h 05', '#7a1b1b'], ['Nuit à Lyon', 'Thriller · 1 h 52', '#1b2a6b'], ['Le Grand Match', 'Comédie · 1 h 40', '#2e5d3b'], ['Étoile filante', 'Science-fiction · 2 h 20', '#3b1b6b']];
  function buildCine() {
    if (CG) return; const G = new T.Group(); G.position.set(CI.x, 0, CI.z); V.S.add(G); CG = G; const b = builder(G);
    const red = mat('seatR', { color: 0x8a1420, roughness: .9 }), dark = mat('cineD', { color: 0x14101a, roughness: .9 }), carpet = mat('carpetC', { color: 0x2a0f18, roughness: 1 }), step = mat('stepL', { color: 0xffc860, emissive: 0xffb040, emissiveIntensity: 1 });
    b.B(22, .1, 26, carpet, 0, -.05, 0); b.B(22, 8, .3, dark, 0, 4, -13); b.B(22, 8, .3, dark, 0, 4, 13); b.B(.3, 8, 26, dark, -11, 4, 0); b.B(.3, 8, 26, dark, 11, 4, 0); b.B(22, .2, 26, dark, 0, 8, 0);
    for (let r = 0; r < 9; r++) { const y = r * .38, z = -3 + r * 1.15; b.B(20, y + .1, 1.15, carpet, 0, (y + .1) / 2, z + .58); b.B(.9, .04, .06, step, -9.2, y + .13, z + .05); b.B(.9, .04, .06, step, 9.2, y + .13, z + .05);
      for (let s = 0; s < 14; s++) { const x = -8.1 + s * 1.25; if (Math.abs(x) < .5) continue; b.B(.62, .14, .6, red, x, y + .48, z + .62); b.B(.62, .7, .14, red, x, y + .82, z + .95); b.B(.08, .32, .58, dark, x - .35, y + .58, z + .62) } }
    const scr = cv(1024, 440, (q, w, h) => { q.fillStyle = '#000'; q.fillRect(0, 0, w, h) }); screen = scr; const sm = new T.MeshBasicMaterial({ map: scr.t }); const sp = new T.Mesh(new T.PlaneGeometry(19, 8.2), sm); sp.position.set(0, 4.3, -12.8); G.add(sp);
    b.B(19.6, 8.8, .1, mat('frameC', { color: 0x050505 }), 0, 4.3, -12.86); b.done();
    const L = new T.PointLight(0xffd8a0, 4, 30, 1.5); L.position.set(0, 6, 6); G.add(L);
    for (let k = 0; k < 26; k++) { const r = (Math.random() * 8) | 0, s = (Math.random() * 13) | 0, x = -8.1 + s * 1.25; if (Math.abs(x) < .5) continue; const P = person(CI.x + x, r * .38 + .03, CI.z - 3 + r * 1.15 + .55, Math.PI); try { X.animate(P, 0, .2); X.seatPose(P) } catch (e) {} cineP.push(P) }
  }
  let film = null;
  function drawScreen(t) { if (!screen || !film) return; const { c } = screen, q = c.getContext('2d'), w = c.width, h = c.height, F = film;
    const g = q.createLinearGradient(0, 0, w, h); g.addColorStop(0, F[2]); g.addColorStop(1, '#050608'); q.fillStyle = g; q.fillRect(0, 0, w, h);
    for (let k = 0; k < 7; k++) { q.fillStyle = `rgba(255,255,255,${.06 + .05 * Math.sin(t * .7 + k)})`; q.beginPath(); q.arc((k * 173 + t * 60 * (k % 2 ? 1 : -1)) % (w + 200) - 100, h * (.3 + .1 * Math.sin(t + k)), 50 + k * 12, 0, 7); q.fill() }
    q.fillStyle = 'rgba(0,0,0,.55)'; q.fillRect(0, h - 70, w, 70); q.fillStyle = '#fff'; q.font = '700 34px Georgia, serif'; q.textAlign = 'center'; q.fillText(F[0].toUpperCase(), w / 2, h - 26); screen.t.needsUpdate = true }
  function cinema(name) {
    X.panel(`<h2>🎬 ${name}</h2><p>À l'affiche aujourd'hui · place 13 €</p><div class="grid">${FILMS.map((f, i) => `<button class="it" data-v="${i}">🎞️ ${f[0]}<br><small>${f[1]}</small></button>`).join('')}</div><button class="big sec" data-v="x">Plus tard</button>`,
      v => { if (v === 'x') return X.closePanel(); if (!X.pay(13, 'cinéma')) return; X.closePanel(); film = FILMS[+v]; buildCine();
        X.fadeV(() => { V.cineBack = { room: V.inside ? V.room : null, pos: V.me.g.position.clone() }; V.inside = true; V.room = { id: 'cine', o: CI, b: [-10, 10, -12, 12], cam: [-10.5, 10.5, -12.5, 12.5], cy: 7.5, name: '🎬 ' + film[0], solids: [], spots: [{ x: 0, z: 11, r: 1.8, kind: 'lo', a: 'cineOut', ic: '🚪 Quitter la salle' }] }; X.roomVis();
          V.me.g.position.set(CI.x + .62, .38 * 4 + .03, CI.z - 3 + 4 * 1.15 + .55); V.me.g.rotation.y = Math.PI; V.yaw = Math.PI; V.seated = { y: V.me.g.position.y, t: 0 }; V.pitch = .05;
          X.toastV('🍿 Installé · le film commence…'); setTimeout(() => { if (V.room && V.room.id === 'cine') X.panel(`<h2>🎬 ${film[0]}</h2><p>${film[1]}</p><button class="big" data-v="all">🍿 Regarder tout le film</button><button class="big sec" data-v="x">Rester encore un peu</button>`, w => { X.closePanel(); if (w === 'all') fade('🎬 ' + film[0] + '…', 2600, () => { X.advance(120, true); V.save.pop = Math.min(100, (V.save.pop || 0) + 1); X.save(); X.toastV('🎬 Super film ! Le générique défile…') }) }) }, 6000) }) });
  }
  function cineOut() { X.fadeV(() => { const B = V.cineBack; V.seated = null; V.room = B && B.room; V.inside = !!V.room; X.roomVis(); if (B) V.me.g.position.copy(B.pos); V.me.g.position.y = 0 }) }

  // ===================================================================== 🪩 BOÎTE DE NUIT
  let NG = null, dancers = [], lasers = [], floorT = null;
  function buildClub(name) {
    if (NG) return; const G = new T.Group(); G.position.set(CL.x, 0, CL.z); V.S.add(G); NG = G; const b = builder(G);
    const dark = mat('clubD', { color: 0x0b0a12, roughness: .6 }), vel = mat('clubV', { color: 0x3a0f4a, roughness: .9 }), gold = mat('clubG', { color: 0xc9a54a, metalness: .9, roughness: .25 }), bar = mat('clubB', { color: 0x15151c, roughness: .2, metalness: .5 });
    b.B(26, .1, 22, dark, 0, -.05, 0); b.B(26, 6, .3, dark, 0, 3, -11); b.B(26, 6, .3, dark, 0, 3, 11); b.B(.3, 6, 22, dark, -13, 3, 0); b.B(.3, 6, 22, dark, 13, 3, 0); b.B(26, .2, 22, dark, 0, 6, 0);
    b.B(5, 1.2, 1.6, bar, 0, .9, -8.6); b.B(5.2, .1, 1.8, gold, 0, 1.52, -8.6); for (let k = 0; k < 4; k++) b.C(.25, .25, .14, mat('led' + k, { color: [0xff2bd6, 0x2bd9ff, 0xffd32b, 0x7cff2b][k], emissive: [0xff2bd6, 0x2bd9ff, 0xffd32b, 0x7cff2b][k], emissiveIntensity: 1.5 }), -1.5 + k, 1.62, -8.6);
    b.B(9, .4, 1, bar, -7, .2, 8.5); b.B(9, .06, 1.1, gold, -7, 1.12, 8.5); b.B(9, .9, .5, bar, -7, .65, 8.8); for (let k = 0; k < 6; k++) b.C(.22, .22, .7, vel, -10.5 + k * 1.4, .35, 7.5);
    for (const x of [-10, 10]) { b.B(3.4, .45, 1.1, vel, x, .25, -3.2); b.B(3.4, .7, .3, vel, x, .7, -3.8); b.C(.5, .5, .55, gold, x, .28, -1.9, 20); b.B(.2, .32, .2, mat('ice', { color: 0xdff3ff, transparent: true, opacity: .7 }), x, .7, -1.9) }
    b.done();
    const ft = cv(256, 256, (q, w, h) => { }); floorT = ft; const fl = new T.Mesh(new T.PlaneGeometry(12, 10), new T.MeshBasicMaterial({ map: ft.t })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .02, 1); G.add(fl);
    const sg = cv(1024, 160, (q, w, h) => { q.clearRect(0, 0, w, h); q.shadowColor = '#ff2bd6'; q.shadowBlur = 30; q.fillStyle = '#ffd6f6'; q.font = 'italic 800 90px Arial'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(name, w / 2, h / 2) }); const sgm = new T.Mesh(new T.PlaneGeometry(10, 1.6), new T.MeshBasicMaterial({ map: sg.t, transparent: true })); sgm.position.set(0, 4.3, -10.8); G.add(sgm);
    for (let k = 0; k < 6; k++) { const l = new T.Mesh(new T.CylinderGeometry(.02, .02, 24, 6), new T.MeshBasicMaterial({ color: [0x2bff6a, 0xff2bd6, 0x2bd9ff][k % 3], transparent: true, opacity: .5 })); l.position.set(-6 + k * 2.4, 5.5, -9); G.add(l); lasers.push(l) }
    const ball = new T.Mesh(new T.SphereGeometry(.5, 20, 14), new T.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: .05 })); ball.position.set(0, 5, 1); G.add(ball); NG.ball = ball;
    NG.L = [0xff2bd6, 0x2bd9ff, 0xffd32b, 0x7cff2b].map((c, i) => { const L = new T.PointLight(c, 30, 16, 1.4); L.position.set(-6 + i * 4, 4.5, 1); G.add(L); return L });
    const dj = person(CL.x, 0, CL.z - 9.6, 0); dancers.push({ P: dj, dj: 1 });
    for (let k = 0; k < 22; k++) { const P = person(CL.x + (Math.random() - .5) * 11, 0, CL.z + 1 + (Math.random() - .5) * 9, Math.random() * 6.28); dancers.push({ P, ph: Math.random() * 6, sp: .8 + Math.random() * .6 }) }
    for (let k = 0; k < 5; k++) { const P = person(CL.x - 10.5 + k * 1.4, 0, CL.z + 7.5, Math.PI); dancers.push({ P, bar: 1 }) }
  }
  function club(s) {
    const name = s.club.n, w = V.save.cal.t, open = w >= 1380 || w < 300;
    if (!open) return X.toastV(`🪩 ${name} ouvre à 23 h · avance l'heure en touchant l'horloge`);
    X.panel(`<h2>🪩 ${name}</h2><p>Le videur te reconnaît : « Entre, c'est pour toi ce soir. »</p><button class="big" data-v="in">🎶 Entrer</button><button class="big sec" data-v="vip">🍾 Carré VIP (500 €)</button><button class="big sec" data-v="x">Pas ce soir</button>`,
      v => { if (v === 'x') return X.closePanel(); if (v === 'vip' && !X.pay(500, 'carré VIP')) return; X.closePanel(); buildClub(name); X.fadeV(() => { V.outPos = { x: s.x, z: s.z }; V.inside = true;
        V.room = { id: 'club', o: CL, b: [-12.6, 12.6, -10.6, 10.6], cam: [-12.8, 12.8, -10.8, 10.8], cy: 5.6, name: '🪩 ' + name, solids: [{ x0: -2.6, x1: 2.6, z0: -9.5, z1: -7.7 }, { x0: -11.6, x1: -2.4, z0: 7.9, z1: 9.1 }], spots: [{ x: -7, z: 7.4, r: 1.8, kind: 'lo', a: 'clubBar', ic: '🥤 Bar' }, { x: 0, z: 1, r: 4.5, kind: 'lo', a: 'clubDance', ic: '💃 Danser' }, { x: 10, z: -2.6, r: 1.8, kind: 'lo', a: 'clubVip', ic: '🍾 Carré VIP' }, { x: 0, z: 10.2, r: 1.6, kind: 'lo', a: 'clubOut', ic: '🚪 Sortir' }] };
        X.roomVis(); V.me.g.position.set(CL.x, 0, CL.z + 9.5); V.yaw = Math.PI; V.me.g.rotation.y = Math.PI; X.toastV('🪩 Musique à fond · va sur la piste !') }) });
  }

  // ===================================================================== 🐶 TON CHIEN
  const BREEDS = [['Golden Retriever', 0xd9a35a, 1, 900], ['Berger allemand', 0x6b4a2a, 1.05, 1100], ['Bouledogue français', 0x9a8a7a, .7, 1800], ['Husky', 0xd8dde3, 1, 1300], ['Doberman', 0x1a1412, 1.1, 1200], ['Pomeranian', 0xf0b060, .5, 1500]];
  function dogMesh(col, k) {
    const g = new T.Group(), m = new T.MeshStandardMaterial({ color: col, roughness: .9 }), dk = new T.MeshStandardMaterial({ color: 0x1a1412, roughness: .6 });
    const add = (geo, mm, x, y, z, rx = 0, rz = 0) => { const o = new T.Mesh(geo, mm); o.position.set(x, y, z); o.rotation.x = rx; o.rotation.z = rz; o.castShadow = true; g.add(o); return o };
    add(new T.CapsuleGeometry(.16, .42, 6, 12), m, 0, .45, 0, Math.PI / 2); const head = add(new T.SphereGeometry(.15, 14, 10), m, 0, .62, .33); add(new T.CapsuleGeometry(.07, .1, 4, 8), m, 0, .58, .47, Math.PI / 2); add(new T.SphereGeometry(.035, 8, 6), dk, 0, .6, .55);
    for (const s of [-1, 1]) { add(new T.ConeGeometry(.05, .12, 6), m, s * .08, .76, .3); add(new T.SphereGeometry(.02, 6, 4), dk, s * .06, .66, .45) }
    const legs = []; for (const [x, z] of [[-.09, .2], [.09, .2], [-.09, -.2], [.09, -.2]]) { const L = new T.Group(); L.position.set(x, .4, z); const leg = new T.Mesh(new T.CapsuleGeometry(.04, .28, 4, 8), m); leg.position.y = -.2; leg.castShadow = true; L.add(leg); g.add(L); legs.push(L) }
    const tail = new T.Group(); tail.position.set(0, .52, -.3); const tm = new T.Mesh(new T.CapsuleGeometry(.03, .22, 4, 8), m); tm.position.y = .12; tail.add(tm); tail.rotation.x = -.7; g.add(tail);
    const col2 = new T.Mesh(new T.TorusGeometry(.1, .018, 6, 16), new T.MeshStandardMaterial({ color: 0xd7263d })); col2.position.set(0, .55, .26); col2.rotation.x = 1.1; g.add(col2);
    g.scale.setScalar(k); return { g, legs, tail, head };
  }
  let dog = null;
  function spawnDog() { if (dog) V.S.remove(dog.g); const D = V.save.dog; if (!D) return; const B = BREEDS.find(b => b[0] === D.b) || BREEDS[0]; dog = dogMesh(B[1], B[2]); dog.ph = 0; const p = V.me.g.position; dog.g.position.set(p.x + 1, 0, p.z - 1); V.S.add(dog.g) }
  function petShop() {
    X.panel(`<h2>🐶 Animalerie</h2><p>${V.save.dog ? `Tu as déjà <b>${V.save.dog.n}</b> (${V.save.dog.b}).` : 'Un compagnon qui te suit partout.'}</p><div class="grid">${BREEDS.map(([n, c, k, p], i) => `<button class="it" data-v="${i}">🐕 ${n}<br><small>${p.toLocaleString('fr-FR')} €</small></button>`).join('')}</div><button class="big sec" data-v="x">Fermer</button>`,
      v => { if (v === 'x') return X.closePanel(); const B = BREEDS[+v]; if (!X.pay(B[3], 'chien')) return; const nm = ['Rocky', 'Max', 'Simba', 'Oslo', 'Milo', 'Tyson', 'Nala', 'Zeus'][(Math.random() * 8) | 0]; V.save.dog = { b: B[0], n: nm }; X.save(); X.closePanel(); spawnDog(); X.toastV(`🐶 Voici ${nm}, ton ${B[0]} · il te suit partout`) });
  }
  function dogTick(dt) {
    if (V.save.dog && !dog) spawnDog(); if (!dog) return; const vis = !V.inside && !V.driving && !V.taxi && !V.fly; dog.g.visible = vis; const p = V.me.g.position, g = dog.g.position;
    if (!vis) { g.set(p.x + 1.2, 0, p.z - .8); return } const dx = p.x - .9 * Math.sin(V.me.g.rotation.y + .8) - g.x, dz = p.z - .9 * Math.cos(V.me.g.rotation.y + .8) - g.z, d = Math.hypot(dx, dz);
    if (d > 25) { g.set(p.x + 1, 0, p.z); return } const sp = d > 1.2 ? Math.min(9, d * 2.2) : 0; if (sp) { g.x += dx / d * sp * dt; g.z += dz / d * sp * dt; dog.g.rotation.y = Math.atan2(dx, dz) }
    dog.ph += dt * (sp ? 4 + sp : 2); dog.legs.forEach((L, i) => L.rotation.x = sp ? Math.sin(dog.ph * 2 + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * .7 : 0); dog.tail.rotation.z = Math.sin(dog.ph * 3) * .6; dog.g.position.y = sp ? Math.abs(Math.sin(dog.ph * 2)) * .04 : 0;
  }

  // ===================================================================== 📺 CHAÎNES DE TÉLÉ
  function tv() {
    const c = V.api.career && V.api.career(), L = [['⚽ Téléfoot', `${c ? c.club + ' prépare le prochain match (' + (c.next || 'fin de saison') + ')' : 'Les plus beaux buts de la semaine'}`], ['📰 Le journal de 20 h', 'Météo, infos, et un reportage sur ta saison'], ['🎬 Film du soir', 'Un thriller haletant'], ['🎮 Chaîne gaming', 'Tournoi de foot sur console en direct'], ['🎵 Clips', 'Les sons du moment'], ['🏀 NBA', 'Le match de la nuit en replay']];
    X.panel(`<h2>📺 La télé</h2><div class="grid">${L.map(([n, d], i) => `<button class="it" data-v="${i}">${n}<br><small>${d}</small></button>`).join('')}</div><button class="big sec" data-v="x">Éteindre</button>`,
      v => { if (v === 'x') return X.closePanel(); const C = L[+v]; X.closePanel(); fade('📺 ' + C[0] + '…', 1600, () => { X.advance(+v === 2 ? 110 : 30, true); X.toastV(`📺 ${C[0]} · ${C[1]}`) }) });
  }

  // ===================================================================== actions + image par image
  function act(s) {
    const a = s.a;
    if (a === 'cineOut') return cineOut();
    if (a === 'clubOut') return X.fadeV(() => { V.inside = false; V.room = null; X.roomVis(); const o = V.outPos || { x: 0, z: 0 }; V.me.g.position.set(o.x, 0, o.z) });
    if (a === 'clubDance') { X.advance(30, true); V.save.pop = Math.min(100, (V.save.pop || 0) + 1); X.save(); V.danceT = performance.now() + 6000; return X.toastV('💃 Tu mets le feu sur la piste · tout le monde te filme') }
    if (a === 'clubBar') return X.panel(`<h2>🥤 Bar</h2><div class="grid">${[['🥤 Soft', 8], ['🧃 Jus pressé', 10], ['💧 Eau', 5], ['🍹 Mocktail', 15]].map(([n, p], i) => `<button class="it" data-v="${n}|${p}">${n}<br><small>${p} €</small></button>`).join('')}</div><button class="big sec" data-v="x">Retour</button>`, v => { if (v === 'x') return X.closePanel(); const [n, p] = v.split('|'); if (!X.pay(+p, 'bar')) return; X.closePanel(); X.toastV(n + ' · bien frais') });
    if (a === 'clubVip') { V.me.g.position.set(CL.x + 10, -.05, CL.z - 3.2); V.me.g.rotation.y = 0; V.yaw = 0; V.seated = { y: -.05, t: 0 }; return X.toastV('🍾 Carré VIP · des gens viennent te demander des photos') }
  }
  function tick(dt) {
    const id = V.inside && V.room ? V.room.id : null, t = performance.now() / 1000;
    if (CG) { CG.visible = id === 'cine'; for (const P of cineP) P.g.visible = id === 'cine'; if (id === 'cine') { V.cineT = (V.cineT || 0) + dt; if (V.cineT > .08) { V.cineT = 0; drawScreen(t) } } }
    if (NG) { const on = id === 'club'; NG.visible = on; for (const d of dancers) d.P.g.visible = on;
      if (on) { NG.ball.rotation.y += dt; NG.L.forEach((L, i) => L.intensity = 12 + 22 * (Math.sin(t * 3 + i * 1.7) * .5 + .5)); lasers.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.3 + i) * .9; l.rotation.x = Math.cos(t * .9 + i) * .5 });
        if (floorT && (V.flT = (V.flT || 0) + dt) > .12) { V.flT = 0; const q = floorT.c.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { q.fillStyle = `hsl(${(i * 40 + j * 30 + t * 120) % 360},90%,${Math.random() < .3 ? 55 : 18}%)`; q.fillRect(i * 32, j * 32, 31, 31) } floorT.t.needsUpdate = true }
        for (const d of dancers) { try { X.animate(d.P, 0, dt) } catch (e) {} if (d.dj) { d.P.g.position.y = Math.abs(Math.sin(t * 4)) * .05; continue } if (d.bar) continue; d.P.g.position.y = Math.abs(Math.sin(t * 4.2 * d.sp + d.ph)) * .16; d.P.g.rotation.y += Math.sin(t * 1.5 + d.ph) * dt * 1.2 }
        if ((V.danceT || 0) > performance.now()) V.me.g.position.y = Math.abs(Math.sin(t * 4.2)) * .16 } }
    dogTick(dt);
  }
  return { cinema, club, petShop, tv, act, tick, forceExit: () => { const id = V.room && V.room.id; if (id === 'cine') return cineOut(); return act({ a: 'clubOut' }) } };
}
export const CLUBS = { lyon: 'LE SUCRE', marseille: 'LE BABY CLUB', paris: 'LE NOTO', madrid: 'TEATRO KAPITAL', barcelone: 'OPIUM', londres: 'FABRIC', def: 'LE CLUB' };
