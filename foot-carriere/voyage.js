// ============================================================================
// 🚄✈️ VOYAGES EN VRAI — plus d'émoji qui glisse : un vrai TGV qui entre en gare,
// tu montes, il démarre, tu es assis dans la voiture avec le paysage qui défile,
// puis il arrive à quai dans l'autre ville. En avion : l'avion roule sur la piste,
// décolle, cabine avec les nuages par le hublot, atterrissage.
// ============================================================================
let T, X;
export function initVoyage(t) { T = t }
const O = { x: -20000, z: 0 };
const TX = {};
function ctex(k, w, h, f, rx = 1, ry = 1) { if (TX[k]) return TX[k]; const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return TX[k] = t }
const grain = (q, w, h, n, a) => { for (let i = 0; i < n; i++) { q.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; q.fillRect(Math.random() * w, Math.random() * h, 2, 2) } };
const M = o => new T.MeshStandardMaterial(o);

// ---------------------------------------------------------------- 🚄 le TGV (motrice profilée + voitures, livrée blanche/grise, bandes, fenêtres, portes, bogies, pantographe)
function tgvSide(motrice) { return ctex('tgv' + motrice, 1024, 256, (q, w, h) => {
  q.fillStyle = '#f2f3f5'; q.fillRect(0, 0, w, h); q.fillStyle = '#6b7078'; q.fillRect(0, h * .72, w, h * .28); q.fillStyle = '#1f4fa0'; q.fillRect(0, h * .66, w, h * .05); q.fillStyle = '#c8102e'; q.fillRect(0, h * .71, w, h * .02);
  if (motrice) { q.fillStyle = '#1b1d22'; q.font = '900 46px Arial'; q.fillText('TGV INOUI', w * .38, h * .55); q.fillStyle = '#2a2d33'; q.fillRect(w * .06, h * .25, w * .1, h * .25) }
  else { for (let x = 40; x < w - 60; x += 74) { q.fillStyle = '#20242b'; q.fillRect(x, h * .26, 58, h * .3); q.fillStyle = 'rgba(160,200,230,.35)'; q.fillRect(x + 4, h * .28, 22, h * .26) } q.fillStyle = '#8a9099'; q.fillRect(8, h * .2, 36, h * .52); q.fillRect(w - 44, h * .2, 36, h * .52) }
  grain(q, w, h, 2000, .03) }) }
export function makeTGV(n = 5) {
  const g = new T.Group(), L = 18.7, W = 2.9, H = 3.7, white = M({ color: 0xf2f3f5, roughness: .35, metalness: .3 }), dark = M({ color: 0x15171b, roughness: .3, metalness: .5 }), steel = M({ color: 0x55585e, roughness: .5, metalness: .7 });
  const sideM = m => M({ map: tgvSide(m), roughness: .35, metalness: .25 });
  for (let i = 0; i < n; i++) { const x = -i * (L + .9), mot = i === 0 || i === n - 1, body = new T.Mesh(new T.BoxGeometry(L, H, W), [sideM(mot), sideM(mot), white, steel, sideM(mot), sideM(mot)]); body.position.set(x, H / 2 + 1.05, 0); body.castShadow = true; g.add(body);
    const roof = new T.Mesh(new T.CylinderGeometry(W / 2, W / 2, L, 20, 1, false, 0, Math.PI), white); roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.scale.set(1, 1, .32); roof.position.set(x, H + 1.05, 0); g.add(roof);
    if (i < n - 1) { const b = new T.Mesh(new T.BoxGeometry(1, H - .4, W - .3), dark); b.position.set(x - L / 2 - .45, H / 2 + 1.1, 0); g.add(b) }
    for (const bx of [L / 2 - 3, -L / 2 + 3]) for (const s of [-1, 1]) for (const k of [-1, 1]) { const w = new T.Mesh(new T.CylinderGeometry(.46, .46, .14, 18), steel); w.rotation.x = Math.PI / 2; w.position.set(x + bx + k * 1.3, .5, s * .72); g.add(w) }
    for (const bx of [L / 2 - 3, -L / 2 + 3]) { const b = new T.Mesh(new T.BoxGeometry(3.6, .5, 2.2), dark); b.position.set(x + bx, .75, 0); g.add(b) }
    if (mot) { const dir = i === 0 ? 1 : -1, nose = new T.Mesh(new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), white); nose.rotation.z = -dir * Math.PI / 2; nose.scale.set(H / 2 + .1, 6.5, W / 2); nose.position.set(x + dir * L / 2, H / 2 + 1.05, 0); g.add(nose);
      const wind = new T.Mesh(new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M({ color: 0x0d1117, roughness: .05, metalness: .8 })); wind.rotation.z = -dir * Math.PI / 2; wind.scale.set(H / 2 - .45, 3.6, W / 2 - .25); wind.position.set(x + dir * (L / 2 + .8), H / 2 + 1.75, 0); g.add(wind);
      const pan = new T.Mesh(new T.BoxGeometry(3, .08, .08), steel); pan.position.set(x - dir * 3, H + 2.1, 0); pan.rotation.z = .5; g.add(pan) } }
  g.userData.len = n * (L + .9); return g;
}
// ---------------------------------------------------------------- ✈️ un avion de ligne (fuselage, nez, cône de queue, ailes en flèche, réacteurs, dérive peinte, hublots, train)
export function makePlane(liv = { name: 'AIR FRANCE', tail: '#0b2a6f', band: '#c8102e' }, scale = 1) {
  const g = new T.Group(), body = ctex('fus' + liv.name, 1024, 256, (q, w, h) => { q.fillStyle = '#f5f6f8'; q.fillRect(0, 0, w, h); q.fillStyle = liv.band; q.fillRect(0, h * .62, w, h * .05); q.fillStyle = '#c9ccd2'; q.fillRect(0, h * .8, w, h * .2);
    for (let x = 60; x < w - 60; x += 18) { q.fillStyle = '#1b2430'; q.beginPath(); q.ellipse(x, h * .42, 4, 7, 0, 0, 7); q.fill() } q.fillStyle = liv.tail; q.font = '900 44px Arial'; q.fillText(liv.name, w * .3, h * .3) });
  const white = M({ color: 0xf2f3f5, roughness: .35, metalness: .35 }), grey = M({ color: 0xb9bdc4, roughness: .4, metalness: .6 }), tailM = M({ color: liv.tail, roughness: .4 });
  const fus = new T.Mesh(new T.CylinderGeometry(2, 2, 34, 28, 1, true), M({ map: body, roughness: .35, metalness: .3, side: T.DoubleSide })); fus.rotation.z = Math.PI / 2; fus.rotation.x = -Math.PI / 2; g.add(fus); fus.position.y = 4;
  const nose = new T.Mesh(new T.SphereGeometry(2, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), white); nose.rotation.z = -Math.PI / 2; nose.scale.set(1, 2.1, 1); nose.position.set(17, 4, 0); g.add(nose);
  const ck = new T.Mesh(new T.BoxGeometry(1.6, .5, 2.2), M({ color: 0x0d1117, roughness: .05, metalness: .8 })); ck.position.set(18.6, 4.9, 0); ck.rotation.z = -.5; g.add(ck);
  const tail = new T.Mesh(new T.ConeGeometry(2, 9, 28, 1, true), white); tail.rotation.z = Math.PI / 2; tail.position.set(-21.5, 4.6, 0); tail.scale.set(1, 1, .9); g.add(tail);
  const wing = (s) => { const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(-7, 16); sh.lineTo(-10, 16.5); sh.lineTo(-7.5, 0); sh.lineTo(0, 0); const w = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .45, bevelEnabled: false }), grey); w.rotation.x = s * Math.PI / 2; w.position.set(3, 3.2 + (s > 0 ? .45 : 0), 0); if (s < 0) { w.scale.y = -1 } g.add(w);
    const eng = new T.Mesh(new T.CylinderGeometry(1.05, .9, 4.2, 22), white); eng.rotation.z = Math.PI / 2; eng.position.set(2.2, 2.1, s * 5.6); g.add(eng); const intake = new T.Mesh(new T.CircleGeometry(.95, 22), M({ color: 0x22252b, metalness: .8, roughness: .3 })); intake.rotation.y = Math.PI / 2; intake.position.set(4.32, 2.1, s * 5.6); g.add(intake) };
  wing(1); wing(-1);
  const fin = new T.Shape(); fin.moveTo(0, 0); fin.lineTo(-6, 8.5); fin.lineTo(-9, 8.5); fin.lineTo(-7.5, 0); fin.lineTo(0, 0); const fm = new T.Mesh(new T.ExtrudeGeometry(fin, { depth: .35, bevelEnabled: false }), tailM); fm.position.set(-16, 5.6, -.17); g.add(fm);
  for (const s of [-1, 1]) { const st = new T.Shape(); st.moveTo(0, 0); st.lineTo(-3, 6); st.lineTo(-5, 6); st.lineTo(-4.5, 0); const sm = new T.Mesh(new T.ExtrudeGeometry(st, { depth: .25, bevelEnabled: false }), grey); sm.rotation.x = s * Math.PI / 2; sm.position.set(-19, 5.2 + (s > 0 ? .25 : 0), 0); if (s < 0) sm.scale.y = -1; g.add(sm) }
  const gear = M({ color: 0x1b1b1b, roughness: .6 }); for (const [x, z] of [[14, 0], [1, 2.6], [1, -2.6]]) { const l = new T.Mesh(new T.CylinderGeometry(.12, .12, 2, 8), grey); l.position.set(x, 1, z); g.add(l); const w = new T.Mesh(new T.CylinderGeometry(.55, .55, .45, 16), gear); w.rotation.x = Math.PI / 2; w.position.set(x, .55, z); g.add(w) }
  g.traverse(o => { if (o.isMesh) o.castShadow = true }); g.scale.setScalar(scale); return g;
}
export const LIV = [{ name: 'AIR FRANCE', tail: '#0b2a6f', band: '#c8102e' }, { name: 'IBERIA', tail: '#c8102e', band: '#f6b500' }, { name: 'BRITISH AIRWAYS', tail: '#1b2a5a', band: '#c8102e' }, { name: 'LUFTHANSA', tail: '#0a1f44', band: '#f2b705' }, { name: 'EMIRATES', tail: '#c8102e', band: '#c8a24a' }];

// ---------------------------------------------------------------- décors
function sky(G) { const s = new T.Mesh(new T.SphereGeometry(1500, 24, 12), new T.MeshBasicMaterial({ map: ctex('sky', 64, 256, (q, w, h) => { const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3f7fd0'); g.addColorStop(.5, '#a9d0f2'); g.addColorStop(1, '#e8f1f8'); q.fillStyle = g; q.fillRect(0, 0, w, h) }), side: T.BackSide, fog: false })); G.add(s) }
function countryTex() { return ctex('pays', 2048, 256, (q, w, h) => { const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9cc6ec'); g.addColorStop(.45, '#d7e9f6'); g.addColorStop(.46, '#7a9a5a'); g.addColorStop(1, '#5d7d3d'); q.fillStyle = g; q.fillRect(0, 0, w, h);
  for (let i = 0; i < 18; i++) { q.fillStyle = `hsl(${80 + Math.random() * 40},${30 + Math.random() * 20}%,${35 + Math.random() * 20}%)`; q.beginPath(); q.ellipse(Math.random() * w, h * .47, 80 + Math.random() * 160, 18 + Math.random() * 30, 0, Math.PI, 0); q.fill() }
  for (let i = 0; i < 60; i++) { const x = Math.random() * w, y = h * (.5 + Math.random() * .4); q.fillStyle = `hsl(${50 + Math.random() * 60},${40 + Math.random() * 30}%,${40 + Math.random() * 25}%)`; q.fillRect(x, y, 60 + Math.random() * 140, 8 + Math.random() * 30) }
  for (let i = 0; i < 90; i++) { const x = Math.random() * w, y = h * (.46 + Math.random() * .3); q.fillStyle = '#2f5a2a'; q.beginPath(); q.arc(x, y, 6 + Math.random() * 10, 0, 7); q.fill() }
  for (let x = 0; x < w; x += 128) { q.fillStyle = '#5a5f66'; q.fillRect(x, h * .44, 3, h * .1) } }, 1, 1) }
function cloudsTex() { return ctex('nuages', 1024, 1024, (q, w, h) => { q.fillStyle = '#7fb2e5'; q.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * h, r = 30 + Math.random() * 90, g = q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2) } }, 3, 3) }

function station(G, name) {   // quai, voies, marquise, bancs, tableau des départs, hall vitré au fond
  const ballast = new T.Mesh(new T.PlaneGeometry(600, 40).rotateX(-Math.PI / 2), M({ map: ctex('ball', 256, 256, (q, w, h) => { q.fillStyle = '#7d756b'; q.fillRect(0, 0, w, h); grain(q, w, h, 14000, .25) }, 60, 4), roughness: 1 })); G.add(ballast);
  const rail = M({ color: 0x8d9096, metalness: .9, roughness: .3 }), slp = new T.InstancedMesh(new T.BoxGeometry(.25, .16, 2.6), M({ color: 0x9a968e, roughness: .9 }), 2000); let k = 0; const m4 = new T.Matrix4();
  for (const tz of [0, -6]) { for (const s of [-.72, .72]) { const r = new T.Mesh(new T.BoxGeometry(600, .16, .08), rail); r.position.set(0, .2, tz + s); G.add(r) } for (let x = -300; x < 300 && k < 2000; x += .62) { m4.makeTranslation(x, .08, tz); slp.setMatrixAt(k++, m4) } } slp.count = k; G.add(slp);
  const quai = new T.Mesh(new T.BoxGeometry(320, 1.05, 7), M({ map: ctex('quai', 256, 256, (q, w, h) => { q.fillStyle = '#b9b3a8'; q.fillRect(0, 0, w, h); grain(q, w, h, 6000, .1); q.strokeStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < w; i += 64) { q.beginPath(); q.moveTo(i, 0); q.lineTo(i, h); q.stroke() } }, 80, 2), roughness: .9 })); quai.position.set(0, .52, 5.4); G.add(quai);
  const edge = new T.Mesh(new T.BoxGeometry(320, .02, .25), M({ color: 0xf4f4f0 })); edge.position.set(0, 1.06, 2.3); G.add(edge); const yel = new T.Mesh(new T.BoxGeometry(320, .02, .1), M({ color: 0xf2c200 })); yel.position.set(0, 1.06, 2.9); G.add(yel);
  const steel = M({ color: 0x2b2e34, metalness: .6, roughness: .4 }), roofM = M({ color: 0xdde3e8, roughness: .5, metalness: .2, side: T.DoubleSide }); for (let x = -150; x <= 150; x += 15) { const p = new T.Mesh(new T.BoxGeometry(.3, 6, .3), steel); p.position.set(x, 4, 6.6); G.add(p) }
  const roof = new T.Mesh(new T.BoxGeometry(320, .25, 11), roofM); roof.position.set(0, 7, 4.8); roof.rotation.x = .06; G.add(roof);
  for (let x = -60; x <= 60; x += 20) { const b = new T.Mesh(new T.BoxGeometry(2, .45, .5), M({ color: 0x3a6f9a, roughness: .5 })); b.position.set(x, 1.5, 7.6); G.add(b) }
  const hall = new T.Mesh(new T.BoxGeometry(320, 16, 1), M({ color: 0xcfe2ea, transparent: true, opacity: .5, roughness: .05, metalness: .4 })); hall.position.set(0, 8, 9.6); G.add(hall);
  const board = X.sign(`🚄 ${name}`, '#0c1a33', '#ffd34d', 9); board.position.set(0, 5.2, 7.4); board.rotation.y = Math.PI; G.add(board);
  const amb = new T.HemisphereLight(0xffffff, 0x8a7a66, 1.1); G.add(amb); const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(60, 120, 80); G.add(sun); sky(G);
}
function apron(G) {   // piste avec marquage, voies de circulation, herbe, terminal, tour de contrôle, avions garés
  const grass = new T.Mesh(new T.PlaneGeometry(4000, 1200).rotateX(-Math.PI / 2), M({ color: 0x7a9a5a, roughness: 1 })); G.add(grass);
  const rw = new T.Mesh(new T.PlaneGeometry(3000, 45).rotateX(-Math.PI / 2), M({ map: ctex('rw', 1024, 64, (q, w, h) => { q.fillStyle = '#3a3c40'; q.fillRect(0, 0, w, h); grain(q, w, h, 4000, .12); q.fillStyle = '#f4f4f0'; for (let x = 0; x < w; x += 64) q.fillRect(x, h / 2 - 1, 36, 2); q.fillRect(0, 2, w, 2); q.fillRect(0, h - 4, w, 2) }, 12, 1), roughness: .9 })); rw.position.set(0, .03, 0); G.add(rw);
  for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { const st = new T.Mesh(new T.PlaneGeometry(30, 1.8).rotateX(-Math.PI / 2), M({ color: 0xf4f4f0 })); st.position.set(s * 1450, .04, -18 + k * 5.1); G.add(st) }
  const lights = new T.InstancedMesh(new T.SphereGeometry(.25, 8, 6), M({ color: 0xfff3c4, emissive: 0xffe08a, emissiveIntensity: 1.5 }), 300); let k = 0; const m4 = new T.Matrix4(); for (let x = -1500; x <= 1500 && k < 300; x += 20) for (const z of [-23, 23]) { m4.makeTranslation(x, .25, z); lights.setMatrixAt(k++, m4) } lights.count = k; G.add(lights);
  const tw = new T.Mesh(new T.PlaneGeometry(800, 22).rotateX(-Math.PI / 2), M({ color: 0x46484c, roughness: .95 })); tw.position.set(0, .025, 70); G.add(tw);
  const term = new T.Mesh(new T.BoxGeometry(400, 18, 40), M({ color: 0xcfd6dc, roughness: .3, metalness: .4 })); term.position.set(0, 9, 140); G.add(term); const gl = new T.Mesh(new T.PlaneGeometry(400, 12), M({ color: 0x8fb3c9, roughness: .05, metalness: .6 })); gl.position.set(0, 9, 119.9); gl.rotation.y = Math.PI; G.add(gl);
  const tower = new T.Mesh(new T.CylinderGeometry(3, 4, 50, 16), M({ color: 0xe2e4e6 })); tower.position.set(250, 25, 160); G.add(tower); const cab = new T.Mesh(new T.CylinderGeometry(7, 5, 6, 16), M({ color: 0x9fc3d2, metalness: .5, roughness: .1 })); cab.position.set(250, 52, 160); G.add(cab);
  LIV.forEach((l, i) => { const p = makePlane(l); p.position.set(-160 + i * 70, 0, 100); p.rotation.y = -Math.PI / 2; G.add(p) });
  sky(G); const amb = new T.HemisphereLight(0xffffff, 0x7a8a66, 1.1); G.add(amb); const sun = new T.DirectionalLight(0xffffff, 1.8); sun.position.set(200, 300, 150); G.add(sun);
}
function trainCabin(G) {   // intérieur d'une voiture : sièges, porte-bagages, fenêtres avec le paysage qui défile
  const blue = M({ map: ctex('sg', 64, 64, (q, w, h) => { q.fillStyle = '#28406b'; q.fillRect(0, 0, w, h); grain(q, w, h, 800, .1) }, 2, 2), roughness: .9 }), wall = M({ color: 0xe9e6df, roughness: .7, side: T.DoubleSide });
  const fl = new T.Mesh(new T.PlaneGeometry(20, 2.8).rotateX(-Math.PI / 2), M({ color: 0x4a4d55, roughness: .9 })); G.add(fl); const ce = new T.Mesh(new T.PlaneGeometry(20, 2.8).rotateX(Math.PI / 2), wall); ce.position.y = 2.3; G.add(ce);
  for (const s of [-1, 1]) { for (const [y, h] of [[.45, .9], [1.95, .7]]) { const w = new T.Mesh(new T.BoxGeometry(20, h, .08), wall); w.position.set(0, y, s * 1.4); G.add(w) } const glass = new T.Mesh(new T.PlaneGeometry(20, .6), M({ color: 0xcfe6f0, transparent: true, opacity: .12 })); glass.position.set(0, 1.25, s * 1.38); G.add(glass);
    const rack = new T.Mesh(new T.BoxGeometry(20, .05, .45), M({ color: 0x9aa0a8, metalness: .7 })); rack.position.set(0, 2.05, s * 1.15); G.add(rack) }
  for (let x = -9; x <= 9; x += 1.05) for (const z of [-.95, -.45, .45, .95]) { const seat = new T.Mesh(new T.BoxGeometry(.5, .14, .46), blue); seat.position.set(x, .48, z); G.add(seat); const back = new T.Mesh(new T.BoxGeometry(.12, .75, .46), blue); back.position.set(x - .25, .9, z); back.rotation.z = -.12; G.add(back) }
  const land = countryTex(); const out = new T.Mesh(new T.CylinderGeometry(14, 14, 60, 40, 1, true), new T.MeshBasicMaterial({ map: land, side: T.BackSide, fog: false })); out.rotation.z = Math.PI / 2; out.position.y = 1; G.add(out); G.userData.scroll = land;
  const L = new T.HemisphereLight(0xffffff, 0x777777, 1.3); G.add(L);
}
function planeCabin(G) {   // cabine d'avion : sièges 3-3, coffres à bagages, vrais hublots ouverts sur l'aile et les nuages
  const wallM = M({ color: 0xeeeeea, roughness: .8, side: T.DoubleSide }), L0 = 24;
  const fl = new T.Mesh(new T.PlaneGeometry(L0, 3.7).rotateX(-Math.PI / 2), M({ color: 0x3b3f4a, roughness: 1 })); G.add(fl);
  const top = new T.Mesh(new T.CylinderGeometry(1.9, 1.9, L0, 24, 1, true, 0, Math.PI), wallM); top.rotation.z = Math.PI / 2; top.rotation.y = Math.PI / 2; top.position.y = 2.05; top.scale.z = .45; G.add(top);
  const B = (w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); G.add(o); return o };
  for (const s of [-1, 1]) { B(L0, 1.22, .08, wallM, 0, .61, s * 1.85); B(L0, .45, .08, wallM, 0, 1.86, s * 1.85);
    for (let x = -L0 / 2; x < L0 / 2; x += .85) { B(.5, .45, .1, wallM, x + .25, 1.44, s * 1.85); const fr = new T.Mesh(new T.TorusGeometry(.2, .035, 8, 20), M({ color: 0xd9d9d4, roughness: .5 })); fr.scale.y = 1.25; fr.position.set(x + .68, 1.44, s * 1.8); G.add(fr) }
    B(L0, .45, .6, M({ color: 0xf4f4f2, roughness: .6 }), 0, 2.2, s * 1.4) }
  const seatM = M({ color: 0x24324f, roughness: .9 }), headM = M({ color: 0xe9e6df, roughness: .9 }); for (let x = -10; x <= 10; x += .85) for (const z of [-1.4, -.95, -.5, .5, .95, 1.4]) { B(.42, .12, .42, seatM, x, .45, z); const b = B(.1, .7, .42, seatM, x - .22, .85, z); b.rotation.z = -.1; B(.11, .14, .3, headM, x - .25, 1.15, z) }
  const wing = new T.Mesh(new T.BoxGeometry(5, .3, 16), M({ color: 0xb9bdc4, metalness: .6, roughness: .4 })); wing.position.set(-1, .4, 10); wing.rotation.y = -.35; G.add(wing);
  const cl = cloudsTex(), sea = new T.Mesh(new T.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: cl, fog: false })); sea.position.y = -80; G.add(sea); G.userData.scroll2 = cl; sky(G);
  const L = new T.HemisphereLight(0xffffff, 0x777777, 1.25); G.add(L);
}
// ---------------------------------------------------------------- le voyage, plan par plan
export function trip(t, ctx, mode, C, done) {
  T = t; X = ctx; const V = X.V; let G = null, ph = -1, tt = 0, veh = null, scenes;
  const bar = X.el(`<div class="vtrip" style="position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:8px;align-items:center;background:rgba(16,19,27,.88);border-radius:16px;padding:8px 14px;color:#fff;font:700 13px system-ui;z-index:30"><span class="vtt"></span><button style="background:#ffd34d;border:0;border-radius:10px;padding:7px 12px;font-weight:900">⏩ Passer</button></div>`);
  const hid = []; V.root.classList.add('vtripmode'); V.r.domElement.classList.add('vmain3d'); if (!document.getElementById('vtripcss')) { const st = document.createElement('style'); st.id = 'vtripcss'; st.textContent = '.vtripmode > *:not(.vmain3d):not(.vtrip){display:none!important}'; document.head.appendChild(st) } V.root.appendChild(bar); const txt = s => bar.querySelector('.vtt').textContent = s; for (const c of ['.joy', '.run']) { const e = V.root.querySelector(c); if (e) e.style.display = 'none' } if (V.actBtn) V.actBtn.style.display = 'none';
  const from = X.cityName(), plane = mode === 'avion' || mode === 'jet';
  const scene = fn => { if (G) { V.S.remove(G); G.traverse(o => { if (o.geometry) o.geometry.dispose() }) } G = new T.Group(); G.position.set(O.x, 0, O.z); V.S.add(G); fn(G); V.tripG = G; if (V.world) V.world.visible = false; V.me.g.visible = false; if (V.S.fog) { if (V.tripFog == null) V.tripFog = V.S.fog.far; V.S.fog.far = 9000 } V.cam.far = 6000; V.cam.updateProjectionMatrix() };
  const cam = (px, py, pz, lx, ly, lz) => { V.cam.position.set(O.x + px, py, O.z + pz); V.cam.lookAt(O.x + lx, ly, O.z + lz) };
  if (!plane) scenes = [
    { d: 7, txt: `🚄 Gare de ${from} · le TGV pour ${C.n} entre en gare…`, init: () => scene(g => { station(g, `TGV INOUI → ${C.n.toUpperCase()} · VOIE A`); veh = makeTGV(); g.add(veh) }), tick: u => { const e = 1 - Math.pow(1 - u, 3); veh.position.x = -260 + e * 300; cam(52, 2.5, 4.6, veh.position.x, 2.4, 0) } },
    { d: 6, txt: '🚪 Tu montes à bord · le train démarre', init: () => { veh.position.x = 40 }, tick: u => { veh.position.x = 40 + u * u * 220; cam(-37.5, 2.3, 4.8, veh.position.x - 40, 2.4, 0) } },
    { d: 9, txt: `🪑 En route vers ${C.n} · ${C.h}`, init: () => scene(trainCabin), tick: (u, dt) => { G.userData.scroll.offset.x += dt * .35; cam(-6, 1.25, -.45, 3, 1.15, 1.2) } },
    { d: 7, txt: `🚉 Arrivée à ${C.n}`, init: async () => { await X.arrive(); V.tripFog = V.S.fog ? V.S.fog.far : null; scene(g => { station(g, `GARE DE ${C.n.toUpperCase()}`); veh = makeTGV(); g.add(veh) }) }, tick: u => { const e = 1 - Math.pow(1 - u, 3); veh.position.x = -220 + e * 260; cam(-52, 2.4, 4.6, veh.position.x - 30, 2.4, 0) } }];
  else scenes = [
    { d: 8, txt: `✈️ Aéroport de ${from} · décollage pour ${C.n}`, init: () => scene(g => { apron(g); veh = mode === 'jet' ? makePlane({ name: 'ALONEK27', tail: '#111111', band: '#ffd34d' }, .55) : makePlane(LIV[(C.n.length) % LIV.length]); g.add(veh) }), tick: u => { const s = u * u; veh.position.x = -500 + s * 1100; const up = Math.max(0, veh.position.x - 150); veh.position.y = up * up * .0009; veh.rotation.z = Math.min(.18, up * .004); cam(veh.position.x + 55, 5 + veh.position.y * .6, -60, veh.position.x, veh.position.y + 4, 0) } },
    { d: 9, txt: `🛫 En vol vers ${C.n} · ${C.h}`, init: () => scene(planeCabin), tick: (u, dt) => { G.userData.scroll2.offset.x += dt * .02; cam(-3.9, 1.22, .55, -2.6, 1.2, 2.2) } },
    { d: 9, txt: `🛬 Atterrissage à ${C.n}`, init: async () => { await X.arrive(); V.tripFog = V.S.fog ? V.S.fog.far : null; scene(g => { apron(g); veh = mode === 'jet' ? makePlane({ name: 'ALONEK27', tail: '#111111', band: '#ffd34d' }, .55) : makePlane(LIV[(C.n.length) % LIV.length]); g.add(veh) }) }, tick: u => { const x = -1400 + (1 - Math.pow(1 - u, 2)) * 1500; veh.position.x = x; const k = Math.max(0, -200 - x); veh.position.y = k * .06; veh.rotation.z = k > 0 ? .06 : 0; cam(x - 50, 5 + veh.position.y * .6, -60, x, veh.position.y + 4, 0) } }];
  let busy = false;
  const next = async () => { if (busy) return; busy = true; ph++; tt = 0; if (ph >= scenes.length) return end(); const s = scenes[ph]; txt(s.txt); try { await s.init() } catch (e) { console.warn('voyage', e) } busy = false };
  const end = () => { if (G) { V.S.remove(G); G = null } if (V.S.fog && V.tripFog != null) { V.S.fog.far = V.tripFog; V.cam.far = Math.max(900, V.tripFog + 150); V.tripFog = null } V.cam.updateProjectionMatrix(); V.tripG = null; V.trip = null; bar.remove(); V.root.classList.remove('vtripmode'); if (V.world) V.world.visible = true; V.me.g.visible = true; for (const c of ['.joy', '.run']) { const e = V.root.querySelector(c); if (e) e.style.display = '' } if (V.actBtn) V.actBtn.style.display = ''; V.paused = false; done && done() };
  bar.querySelector('button').onclick = () => { if (!busy) next() };
  V.trip = { tick(dt) { if (busy || ph < 0 || ph >= scenes.length) return; const s = scenes[ph]; tt += dt; s.tick(Math.min(1, tt / s.d), dt); if (tt >= s.d) next() } };
  next();
}
