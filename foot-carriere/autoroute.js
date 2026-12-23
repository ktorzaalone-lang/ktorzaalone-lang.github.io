// Alonek27 Football — L'AUTOROUTE (module séparé, chargé par ville.js)
// On part d'une vraie ville en voiture, on passe le péage, on roule sur l'autoroute (3 voies, terre-plein central,
// glissières, camions et voitures, portiques « PARIS 312 km »), et on arrive dans l'autre ville avec sa voiture.
// L'échelle est accélérée (1 m roulé ≈ 20 m réels) pour que Lyon → Paris prenne une dizaine de minutes ; on peut aussi avancer plus vite.

export const HW = { x: -30000, z: 0 };
const KM = { 'lyon-paris': 465, 'lyon-marseille': 315, 'marseille-paris': 775, 'lyon-monaco': 470, 'monaco-paris': 950, 'marseille-monaco': 210 };
const ROUTE = { 'lyon-paris': 'A6', 'lyon-marseille': 'A7', 'marseille-paris': 'A7 · A6', 'lyon-monaco': 'A7 · A8', 'monaco-paris': 'A8 · A7 · A6', 'marseille-monaco': 'A8' };
const SCALE = 20, CH = 100, NCH = 26;                     // 1 m de jeu = 20 m réels ; tronçons de 100 m
const LANES = [3.6, 7.2, 10.8];                           // nos 3 voies (x), le sens opposé est en x < 0

export function makeHighway(X) {
  // X : { V, T, panel, closePanel, toastV, pay, save, hud, advance, eur, carMesh, sign, canvasTex, arrive, CITIES, cityOf }
  const V = X.V, T = X.T; let G = null, chunks = [], cars = [], trip = null;
  const M = o => new T.MeshStandardMaterial(o);
  const key = (a, b) => [a, b].sort().join('-');
  function km(a, b) { return KM[key(a, b)] || 400 }
  function build() {
    if (G) return; G = new T.Group(); G.position.set(HW.x, 0, HW.z); V.S.add(G); G.visible = false;
    const road = X.canvasTex(512, 1024, (q, w, h) => { q.fillStyle = '#3a3c40'; q.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 40 + Math.random() * 40 | 0; q.fillStyle = `rgba(${v},${v},${v + 3},.35)`; q.fillRect(Math.random() * w, Math.random() * h, 2, 2) }
      const X0 = x => (x + 15.5) / 31 * w; q.fillStyle = '#eeeeee';
      for (const x of [1.9, 12.6, -1.9, -12.6]) q.fillRect(X0(x) - 3, 0, 6, h);                                   // lignes continues
      for (const x of [5.4, 9, -5.4, -9]) for (let y = 0; y < h; y += 128) q.fillRect(X0(x) - 2.5, y, 5, 50) });   // pointillés
    const grass = X.canvasTex(512, 512, (q, w, h) => { q.fillStyle = '#5f8a46'; q.fillRect(0, 0, w, h); for (let k = 0; k < 18; k++) { q.fillStyle = ['#6e9a4f', '#8aa65a', '#b9a65c', '#577f3f', '#9cb062'][k % 5]; q.fillRect(Math.random() * w, Math.random() * h, 80 + Math.random() * 180, 60 + Math.random() * 160) } });
    grass.wrapS = grass.wrapT = T.RepeatWrapping; grass.repeat.set(3, 1);
    const mRoad = M({ map: road, roughness: .92 }), mGrass = M({ map: grass, roughness: 1 }), mConc = M({ color: 0xb9b6ae, roughness: .8 }), mRail = M({ color: 0xc9ccd0, metalness: .7, roughness: .35 }), mTrunk = M({ color: 0x5a4330 }), mLeaf = M({ color: 0x3f6b30, roughness: .9 });
    const tg = new T.ConeGeometry(2.2, 6, 7), trg = new T.CylinderGeometry(.25, .3, 2.2, 6);
    for (let k = 0; k < NCH; k++) { const c = new T.Group(); c.position.z = -k * CH; G.add(c);
      const r = new T.Mesh(new T.PlaneGeometry(31, CH).rotateX(-Math.PI / 2), mRoad); r.position.set(0, .02, -CH / 2); r.receiveShadow = true; c.add(r);
      for (const sx of [-1, 1]) { const gr = new T.Mesh(new T.PlaneGeometry(420, CH).rotateX(-Math.PI / 2), mGrass); gr.position.set(sx * 225.5, 0, -CH / 2); c.add(gr);
        const rail = new T.Mesh(new T.BoxGeometry(.12, .35, CH), mRail); rail.position.set(sx * 15.6, .65, -CH / 2); c.add(rail) }
      const bar = new T.Mesh(new T.BoxGeometry(.7, .85, CH), mConc); bar.position.set(0, .42, -CH / 2); c.add(bar);
      const trees = new T.InstancedMesh(tg, mLeaf, 26), trunks = new T.InstancedMesh(trg, mTrunk, 26), m4 = new T.Matrix4();
      for (let i = 0; i < 26; i++) { const sx = i % 2 ? 1 : -1, x = sx * (24 + Math.random() * 160), z = -Math.random() * CH, s = .7 + Math.random() * .8; m4.makeScale(s, s, s).setPosition(x, 3 * s + 1.8 * s, z); trees.setMatrixAt(i, m4); m4.makeScale(s, s, s).setPosition(x, 1.1 * s, z); trunks.setMatrixAt(i, m4) }
      c.add(trees, trunks); c.userData.k = k; chunks.push(c) }
    // collines au loin
    const hills = X.canvasTex(1024, 256, (q, w, h) => { const g2 = q.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, 'rgba(0,0,0,0)'); q.fillStyle = g2; q.fillRect(0, 0, w, h); for (const [col, amp, base] of [['#8fa6a0', 60, 150], ['#6f8c6a', 45, 190]]) { q.fillStyle = col; q.beginPath(); q.moveTo(0, h); for (let x = 0; x <= w; x += 8) q.lineTo(x, base - Math.sin(x * .012) * amp * .5 - Math.sin(x * .031 + 1) * amp * .3); q.lineTo(w, h); q.fill() } });
    for (const sx of [-1, 1]) { const hp = new T.Mesh(new T.PlaneGeometry(3000, 180), new T.MeshBasicMaterial({ map: hills, transparent: true, fog: false })); hp.position.set(sx * 700, 60, -1200); hp.rotation.y = -sx * Math.PI / 2; G.add(hp); hp.userData.follow = true }
    // péage à 250 m du départ
    const toll = new T.Group(); toll.position.z = -250; G.add(toll); const roof = new T.Mesh(new T.BoxGeometry(32, .6, 10), M({ color: 0xeeeeee })); roof.position.set(0, 6.2, 0); toll.add(roof);
    const tsg = X.sign('PÉAGE · PAIEMENT CB', '#1f4f9c', '#fff', 14); tsg.position.set(0, 5.4, 5.01); toll.add(tsg);
    for (const x of [1.8, 5.4, 9, 12.6]) { const b = new T.Mesh(new T.BoxGeometry(1, 2.2, 4), M({ color: 0xd8d4cc })); b.position.set(x, 1.1, 0); toll.add(b) }
    V.hwBarriers = LANES.map(x => { const b = new T.Mesh(new T.BoxGeometry(3, .12, .12), M({ color: 0xff3b3b, emissive: 0x551010 })); b.position.set(x, 1.1, -2.2); toll.add(b); return b }); V.hwToll = toll;
    // portiques d'affichage
    V.hwGantries = [];
    for (let k = 0; k < 3; k++) { const g2 = new T.Group(); G.add(g2); const beam = new T.Mesh(new T.BoxGeometry(16, .5, .5), mRail); beam.position.set(7.6, 7, 0); g2.add(beam); for (const x of [.9, 14.4]) { const pl = new T.Mesh(new T.CylinderGeometry(.18, .18, 7, 8), mRail); pl.position.set(x, 3.5, 0); g2.add(pl) }
      const pan = new T.Mesh(new T.PlaneGeometry(9, 2.6), new T.MeshBasicMaterial({ color: 0xffffff })); pan.position.set(7.2, 7.9, .3); g2.add(pan); V.hwGantries.push({ g: g2, pan, at: 0 }) }
    // circulation : voitures et camions dans les 2 sens
    const models = ['voiture_citadine', 'voiture_berline', 'voiture_suv', 'voiture_break'], COLS = [0xd8d8dc, 0x1c1d22, 0x8b1a1a, 0x1f4f9c, 0x6f747c, 0xeeeeee, 0x2f5d3a];
    for (let i = 0; i < 22; i++) { const truck = i % 4 === 0, opp = i >= 14; let g2;
      if (truck) { g2 = new T.Group(); const cab = new T.Mesh(new T.BoxGeometry(2.5, 3, 2.4), M({ color: COLS[i % COLS.length], roughness: .5 })); cab.position.set(0, 1.9, -6); const box = new T.Mesh(new T.BoxGeometry(2.5, 3.6, 11), M({ color: 0xf0f0f0, roughness: .7 })); box.position.set(0, 2.3, 1.2); g2.add(cab, box); for (const z of [-6, -1, 4, 6]) for (const sx of [-1.1, 1.1]) { const wh = new T.Mesh(new T.CylinderGeometry(.5, .5, .4, 12).rotateZ(Math.PI / 2), M({ color: 0x111111 })); wh.position.set(sx, .5, z); g2.add(wh) } }
      else { g2 = X.carMesh(['citadine', 'berline', 'suv', 'rs6'][i % 4], COLS[i % COLS.length]); g2.rotation.y = Math.PI / 2 }
      const holder = new T.Group(); holder.add(g2); G.add(holder);
      cars.push({ g: holder, opp, truck, lane: truck ? 2 : (i % 3), z: -100 - Math.random() * 1200, v: truck ? 24 : 28 + Math.random() * 9 }) }
  }
  function signTex(txt, sub) { return X.canvasTex(512, 148, (q, w, h) => { q.fillStyle = '#1f4f9c'; q.fillRect(0, 0, w, h); q.strokeStyle = '#fff'; q.lineWidth = 6; q.strokeRect(8, 8, w - 16, h - 16); q.fillStyle = '#fff'; q.font = '900 58px Arial'; q.textAlign = 'center'; q.fillText(txt, w / 2, 72); q.font = '700 32px Arial'; q.fillText(sub, w / 2, 122) }) }
  function menu(sp) {
    const cur = X.cityOf(), list = X.CITIES.filter(c => c.tr === 'train' && c.id !== cur.id);
    const car = V.save.cars && V.save.cars.find(x => x.id === V.save.car);
    X.panel(`<h2>🛣️ Autoroute · entrée</h2><p>${car ? 'Prends la route avec ta voiture : péage, autoroute, et tu arrives dans l\'autre ville.' : 'Il te faut une voiture : passe à la 🚗 concession.'}</p>
      ${car ? `<div class="grid">${list.map(c => `<button class="it" data-v="${c.id}">🛣️ <b>${c.n}</b><br><small>${ROUTE[key(cur.id, c.id)] || 'Autoroute'} · ${km(cur.id, c.id)} km · péage ${Math.round(km(cur.id, c.id) * .075)} €</small></button>`).join('')}</div>` : ''}<button class="big sec" data-v="x">Pas maintenant</button>`,
      v => { X.closePanel(); if (v === 'x') return; start(X.CITIES.find(c => c.id === v)) });
  }
  function start(C) {
    build(); const cur = X.cityOf(), K = km(cur.id, C.id);
    if (!V.driving) { X.callCar(true) } const c = V.car; if (!c) return;
    trip = { C, from: cur, km: K, left: K, paid: false, route: ROUTE[key(cur.id, C.id)] || 'A6' }; V.hwTrip = trip;
    V.inside = true; V.room = { id: 'autoroute', o: HW, b: [-15, 15, -1e7, 10], cam: [-60, 60, -1e7, 40], cy: 60, far: true, spots: [], solids: [], name: '🛣️ ' + trip.route + ' → ' + C.n, custom: collide };
    c.x = HW.x + LANES[1]; c.z = HW.z + 20; c.yaw = Math.PI / 2; c.v = 12; V.car.g.visible = true; X.syncCar && X.syncCar(); V.me.g.position.set(c.x, 0, c.z); V.yaw = Math.PI;
    for (const k of chunks) k.position.z = -k.userData.k * CH + 40; for (const q of cars) { q.z = (q.opp ? -200 : -150) - Math.random() * 1400 }
    V.hwBarriers.forEach(b => { b.rotation.z = 0 });
    V.hwGantries.forEach((q, i) => { q.at = -900 - i * 900; q.g.position.z = q.at });
    const bar = V.root.querySelector('.vhw'); bar.style.display = 'flex'; X.toastV(`🛣️ ${trip.route} direction ${C.n} · ${K} km · passe au péage puis roule à droite (max 130 km/h)`);
  }
  function collide(p) { const lx = p.x - HW.x; p.x = HW.x + Math.max(2.2, Math.min(14.2, lx)); p.z = Math.min(HW.z + 30, p.z); const lz = p.z - HW.z;
    if (trip && !trip.paid && lz < -247 && lz > -253 + 0) { p.z = HW.z - 247 }   // la barrière du péage est fermée tant que tu n'as pas payé
  }
  function tick(dt) {
    if (!G) return; const on = V.inside && V.room && V.room.id === 'autoroute'; G.visible = on; if (!on || !trip) return;
    const c = V.car; if (!c) return; const lz = c.z - HW.z;
    // tapis roulant : les tronçons dépassés repartent devant
    for (const k of chunks) if (k.position.z > lz + 160) k.position.z -= NCH * CH;
    for (const o of G.children) if (o.userData.follow) o.position.z = lz - 1200;
    // péage
    if (!trip.paid && lz < -240 && Math.abs(c.v) < 9) { const fee = Math.round(trip.km * .075); if (X.pay(fee, 'péage')) { trip.paid = true; X.toastV(`🎫 Péage payé (${X.eur(fee)}) · bonne route !`) } else { trip.paid = true; X.toastV('🎫 Péage : pas assez d\'argent, on te laisse passer cette fois') } }
    if (!trip.paid && lz < -238 && lz > -246) X.toastV && (V.hwTollMsg = (V.hwTollMsg || 0) + dt) > 3 && (V.hwTollMsg = 0, X.toastV('🎫 Ralentis au péage pour payer'));
    V.hwBarriers.forEach(b => { b.rotation.z += ((trip.paid ? -1.4 : 0) - b.rotation.z) * Math.min(1, dt * 3) });
    // distance restante (échelle accélérée) et heure de jeu
    if (lz < -260) { const dz = Math.max(0, (trip.lastZ ?? lz) - lz); trip.left = Math.max(0, trip.left - dz * SCALE / 1000); trip.mins = (trip.mins || 0) + dz * SCALE / (110 / 3.6) / 60; if (trip.mins > 5) { X.advance(Math.floor(trip.mins), true); trip.mins -= Math.floor(trip.mins) } } trip.lastZ = lz;
    // portiques « VILLE xx km »
    for (const q of V.hwGantries) { if (q.at > lz + 60) { q.at -= 2700; q.g.position.z = q.at } const kmAt = Math.max(0, Math.round(trip.left - (lz - q.at) * SCALE / 1000)); if (q.km !== kmAt) { q.km = kmAt; if (q.pan.material.map) q.pan.material.map.dispose(); q.pan.material.map = signTex(trip.C.n.toUpperCase() + '  ' + kmAt + ' km', trip.route + (kmAt > 60 ? ' · Aire de repos 2 km' : ' · Sortie ' + trip.C.n)); q.pan.material.needsUpdate = true } }
    // circulation
    for (const q of cars) { q.z += (q.opp ? 1 : -1) * q.v * dt; const rel = q.z - lz; if (!q.opp && (rel > 160 || rel < -1500)) q.z = lz - 500 - Math.random() * 900; if (q.opp && (rel > 300 || rel < -1600)) q.z = lz - 1400 - Math.random() * 200;
      const x = q.opp ? -LANES[q.lane] : LANES[q.lane]; q.g.position.set(x, 0, q.z); q.g.rotation.y = q.opp ? Math.PI : 0;
      if (!q.opp) { const dx = (c.x - HW.x) - x, dzz = lz - q.z; if (Math.abs(dx) < 2.1 && Math.abs(dzz) < (q.truck ? 7.5 : 3.2)) { c.v = Math.min(c.v, q.v * .6); c.z = HW.z + q.z + (dzz > 0 ? 1 : -1) * (q.truck ? 7.6 : 3.3); X.buzz && X.buzz(50) }
        if (Math.abs(dx) < 2.1 && dzz > 0 && dzz < 14) q.v = Math.max(q.v - dt * 4, 10); else q.v += ((q.truck ? 24 : 31) - q.v) * dt * .2 } }
    const bar = V.root.querySelector('.vhw .t'); if (bar) bar.textContent = `🛣️ ${trip.route} · ${trip.C.n} ${Math.ceil(trip.left)} km · ${Math.round(Math.abs(c.v) * 3.6)} km/h`;
    if (trip.left <= 0) arrive();
  }
  function skip(k) { if (!trip) return; const d = Math.min(trip.left, k); trip.left -= d; X.advance(Math.round(d / 110 * 60), true); X.toastV(`⏩ +${Math.round(d)} km`) }
  function arrive() { if (!trip) return; const C = trip.C; trip = null; V.hwTrip = null; V.root.querySelector('.vhw').style.display = 'none'; X.toastV(`🏁 Sortie ${C.n} · bienvenue !`); X.arrive(C, 'route') }
  function quit() { if (!trip) return; trip = null; V.hwTrip = null; V.root.querySelector('.vhw').style.display = 'none'; V.inside = false; V.room = null; X.arrive(X.cityOf(), 'route') }
  return { menu, tick, skip, quit, get on() { return !!trip } };
}
