// Alonek27 Football — VIE QUOTIDIENNE (module séparé, chargé par ville.js)
// Chez toi : vraie porte d'entrée, salle de bain (WC, douche, lavabo), vraie cuisine (frigo, four, plaques, évier, de la bouffe),
// tu te couches dans ton lit pour dormir. Uber Eats sur ton téléphone (un livreur sonne à ta porte).
// Petit-déj à la boulangerie. Les potes t'appellent (match à la télé, stade, resto après le match) et, quand on gagne, il y a une soirée.

export function makeVie(X) {
  const { V, T } = X;
  const M = o => new T.MeshStandardMaterial(o);
  const ring = () => { try { navigator.vibrate && navigator.vibrate([200, 100, 200]) } catch (e) {} };
  const isHome = () => V.inside && V.room && V.room.id === 'home';
  const W = (x, z) => [X.IN.x + x, X.IN.z + z];
  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = V.aniso || 4; return t };

  // ------------------------------------------------------------ l'appart : porte, salle de bain, cuisine équipée
  function homeExtras(g, spots, solids) {
    const B = (w, h, d, m, x, y, z, ry) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); if (ry) b.rotation.y = ry; b.receiveShadow = true; g.add(b); return b };
    const C = (rt, rb, h, m, x, y, z, seg = 24) => { const c = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m); c.position.set(x, y, z); g.add(c); return c };
    const wood = tex(128, 256, (q, w, h) => { q.fillStyle = '#5a3a24'; q.fillRect(0, 0, w, h); for (let i = 0; i < 50; i++) { q.strokeStyle = `rgba(0,0,0,${Math.random() * .18})`; q.beginPath(); const x = Math.random() * w; q.moveTo(x, 0); q.bezierCurveTo(x + 4, h / 3, x - 4, h * .6, x, h); q.stroke() } q.strokeStyle = 'rgba(0,0,0,.4)'; q.lineWidth = 3; q.strokeRect(16, 18, w - 32, h * .38); q.strokeRect(16, h * .5, w - 32, h * .44) });
    const tile = tex(256, 256, (q, w, h) => { q.fillStyle = '#f4f4f2'; q.fillRect(0, 0, w, h); q.strokeStyle = '#cfd3d6'; q.lineWidth = 2; for (let i = 0; i <= w; i += 32) { q.beginPath(); q.moveTo(i, 0); q.lineTo(i, h); q.stroke(); q.beginPath(); q.moveTo(0, i); q.lineTo(w, i); q.stroke() } });
    tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.repeat.set(3, 2);
    const mDoor = M({ map: wood, roughness: .5 }), mFrame = M({ color: 0xf1ede6, roughness: .6 }), mBrass = M({ color: 0xc9a54a, metalness: .9, roughness: .25 });
    const mChrome = M({ color: 0xe6e9ec, metalness: 1, roughness: .12 }), mWhite = M({ color: 0xfbfbfa, roughness: .15 }), mSteel = M({ color: 0xc9ccd0, metalness: .85, roughness: .28 }), mBlackG = M({ color: 0x0b0c0e, roughness: .08, metalness: .3 });
    const mTile = M({ map: tile, roughness: .3 }), mGlass = M({ color: 0xd8eef4, transparent: true, opacity: .28, roughness: .02, metalness: .2 });

    // ---- la PORTE D'ENTRÉE (mur du fond z = 6.7, à x = -2) : encadrement, double battant en bois, poignées, paillasson, judas
    B(.16, 2.75, .16, mFrame, -3.05, 1.375, 6.56); B(.16, 2.75, .16, mFrame, -.95, 1.375, 6.56); B(2.26, .18, .16, mFrame, -2, 2.8, 6.56);
    const dl = B(.98, 2.6, .07, mDoor, -2.5, 1.3, 6.58), dr = B(.98, 2.6, .07, mDoor, -1.5, 1.3, 6.58); dl.userData.door = dr.userData.door = 1;
    for (const x of [-2.1, -1.9]) { B(.04, .34, .05, mBrass, x, 1.1, 6.52); B(.1, .05, .05, mBrass, x, 1.25, 6.52) }
    C(.02, .02, .03, mBrass, -1.5, 1.6, 6.54, 10).rotation.x = Math.PI / 2;
    B(1.5, .02, .8, M({ color: 0x3a2e24, roughness: 1 }), -2, .011, 6.1);
    const sign = tex(256, 64, (q, w, h) => { q.fillStyle = 'rgba(0,0,0,0)'; q.clearRect(0, 0, w, h); q.fillStyle = '#c9a54a'; q.font = '700 30px Arial'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('SORTIE', w / 2, h / 2) });
    const sp = new T.Mesh(new T.PlaneGeometry(.7, .18), new T.MeshBasicMaterial({ map: sign, transparent: true })); sp.position.set(-2, 3.0, 6.47); sp.rotation.y = Math.PI; g.add(sp);
    V.homeDoor = { dl, dr, open: 0 };

    // ---- SALLE DE BAIN fermée (x 3.2 → 8.7, z 3.4 → 6.6) : carrelage, WC, lavabo + miroir, douche à l'italienne
    const mWallB = M({ color: 0xeceae5, roughness: .8 }), HT = 3.4;
    B(4.1, HT, .14, mWallB, 6.65, HT / 2, 3.4); B(.4, HT, .14, mWallB, 3.4, HT / 2, 3.4); B(1.0, .6, .14, mWallB, 4.1, HT - .3, 3.4); B(.14, HT, 3.2, mWallB, 3.2, HT / 2, 5.0); B(.14, HT, 3.2, mWallB, 8.75, HT / 2, 5.0);
    g.traverse(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.position.x > 3 && o.position.x < 8.5 && o.position.z > 5.5) o.visible = false }); // le tableau au-dessus du lavabo
    B(5.4, .02, 3.1, mTile, 5.95, .012, 5.0); // sol carrelé
    const bt = new T.Mesh(new T.PlaneGeometry(5.4, 1.4), mTile); bt.position.set(5.95, .7, 6.58); bt.rotation.y = Math.PI; g.add(bt); // faïence
    // porte de la salle de bain (battant ouvert)
    const bd = B(.92, 2.2, .05, mDoor, 4.1, 1.1, 3.4); bd.position.set(3.68, 1.1, 2.98); bd.rotation.y = Math.PI / 2;
    // WC
    B(.42, .4, .55, mWhite, 4.3, .2, 6.2); const bowl = C(.24, .2, .14, mWhite, 4.3, .45, 6.05); bowl.scale.z = 1.25; C(.25, .25, .03, M({ color: 0xffffff, roughness: .3 }), 4.3, .53, 6.05).scale.z = 1.25;
    B(.5, .6, .18, mWhite, 4.3, .75, 6.45); B(.12, .03, .06, mChrome, 4.3, 1.06, 6.42); C(.06, .06, .12, M({ color: 0xffffff, roughness: .9 }), 3.45, .9, 5.6).rotation.z = Math.PI / 2; // dérouleur
    // lavabo + meuble + miroir éclairé
    B(1.3, .5, .5, mDoor, 5.9, .55, 6.35); B(1.4, .06, .55, M({ color: 0x2b2d31, roughness: .2 }), 5.9, .83, 6.35); const sink = C(.24, .18, .1, mWhite, 5.9, .9, 6.32); sink.scale.z = .8;
    B(.04, .26, .04, mChrome, 5.9, 1.0, 6.52); B(.04, .04, .16, mChrome, 5.9, 1.12, 6.45);
    B(1.1, .85, .03, M({ color: 0xdde8ee, metalness: 1, roughness: .04 }), 5.9, 1.65, 6.6); B(1.16, .04, .05, M({ color: 0xfff4dc, emissive: 0xfff0d0, emissiveIntensity: 1.2 }), 5.9, 2.11, 6.58);
    B(.06, .16, .06, M({ color: 0x2b8fd6 }), 5.4, .93, 6.45); B(.05, .2, .05, mWhite, 5.5, .95, 6.45); // brosse à dents, gel
    // douche à l'italienne : bac, paroi vitrée, pommeau
    B(1.4, .04, 1.5, M({ color: 0xd9dcdf, roughness: .25 }), 7.9, .03, 5.75); B(.03, 2.1, 1.5, mGlass, 7.18, 1.08, 5.75);
    B(.04, 1.9, .04, mChrome, 8.55, 1.2, 6.45); C(.15, .15, .03, mChrome, 8.3, 2.1, 6.3).rotation.x = .3; B(.3, .03, .03, mChrome, 8.42, 2.12, 6.4);
    B(.5, .02, .3, M({ color: 0xffffff, roughness: 1 }), 7.9, 1.2, 4.6); // serviette sur la barre
    B(.6, .03, .03, mChrome, 7.9, 1.32, 4.45);

    // ---- CUISINE équipée : frigo américain inox, four, plaques, évier + robinet, machine à café, micro-ondes, et de la bouffe
    B(1.0, 2.1, .72, mSteel, -3.45, 1.05, -6.25); B(.02, 2.0, .02, M({ color: 0x555a60 }), -3.45, 1.05, -5.88); for (const x of [-3.55, -3.35]) B(.03, .7, .04, mChrome, x, 1.3, -5.86);
    B(.25, .3, .02, M({ color: 0x1a2a3a, emissive: 0x2a6aa0, emissiveIntensity: .6 }), -3.7, 1.4, -5.885); // distributeur d'eau
    B(.7, .55, .02, mBlackG, -7.7, .5, -5.94); B(.5, .03, .03, mChrome, -7.7, .82, -5.92); // four
    for (const [dx, dz] of [[-.18, -.12], [.18, -.12], [-.18, .14], [.18, .14]]) C(.11, .11, .005, M({ color: 0x18191c, roughness: .4 }), -7.7 + dx, .965, -6.3 + dz, 20);
    const sk = B(.6, .02, .42, mSteel, -5.4, .955, -6.3); B(.04, .34, .04, mChrome, -5.4, 1.12, -6.55); B(.04, .04, .22, mChrome, -5.4, 1.29, -6.46);
    B(.32, .38, .34, M({ color: 0x1d1e21, roughness: .4 }), -9.3, 1.15, -6.35); B(.08, .06, .08, mChrome, -9.3, 1.05, -6.18); // machine à café
    B(.55, .32, .38, mSteel, -4.4, 1.12, -6.4); B(.32, .2, .01, mBlackG, -4.48, 1.12, -6.2); // micro-ondes
    // bouffe sur l'îlot : corbeille de fruits, baguette, bouteille d'eau, jus
    C(.22, .14, .08, M({ color: 0x8a6440, roughness: .7 }), -7.4, 1.0, -4.2); for (let i = 0; i < 6; i++) { const f = new T.Mesh(new T.SphereGeometry(.065, 14, 10), M({ color: [0xd7263d, 0xf2b31b, 0x5aa832, 0xff8a1f][i % 4], roughness: .5 })); f.position.set(-7.4 + Math.cos(i) * .1, 1.08, -4.2 + Math.sin(i) * .1); g.add(f) }
    const bag = new T.Mesh(new T.CapsuleGeometry(.04, .55, 4, 10), M({ color: 0xc98d47, roughness: .8 })); bag.rotation.z = Math.PI / 2; bag.position.set(-6.6, 1.0, -4.05); g.add(bag);
    C(.04, .04, .28, M({ color: 0x9fd6f0, transparent: true, opacity: .7 }), -6.3, 1.1, -4.35, 14); C(.045, .045, .22, M({ color: 0xff9a1f }), -6.15, 1.07, -4.35, 14);
    solids.push({ x0: -4, x1: -2.9, z0: -6.7, z1: -5.85 },
      { x0: 3.1, x1: 3.5, z0: 3.3, z1: 6.7 }, { x0: 4.6, x1: 8.75, z0: 3.3, z1: 3.5 }, { x0: 3.1, x1: 3.6, z0: 3.3, z1: 3.5 }, { x0: 7.1, x1: 7.25, z0: 5.0, z1: 6.6 }, { x0: 8.65, x1: 8.85, z0: 3.3, z1: 6.7 },
      { x0: 4.0, x1: 4.6, z0: 5.9, z1: 6.7 }, { x0: 5.2, x1: 6.6, z0: 6.05, z1: 6.7 });
    spots.push(
      { x: -3.45, z: -5.2, r: 1.2, kind: 'in', a: 'frigo', name: 'Frigo', ic: '🧊 Frigo' },
      { x: 4.3, z: 5.4, r: 1.0, kind: 'in', a: 'wc', name: 'Toilettes', ic: '🚽 Toilettes' },
      { x: 5.9, z: 5.6, r: .9, kind: 'in', a: 'lavabo', name: 'Lavabo', ic: '🪥 Se laver les dents' },
      { x: 7.9, z: 5.6, r: 1.0, kind: 'in', a: 'douche', name: 'Douche', ic: '🚿 Douche' });
    const sw = spots.find(s => s.a === 'sortir'); if (sw) { sw.z = 5.6; sw.r = 1.1 }
    const mi = spots.find(s => s.a === 'miroir'); if (mi) { mi.x = 8.4; mi.z = 1.6 }
    const ki = spots.find(s => s.a === 'cuisine'); if (ki) ki.ic = '🍳 Cuisiner';
    const li = spots.find(s => s.a === 'lit'); if (li) li.ic = '🛏️ Se coucher';
  }

  // ------------------------------------------------------------ actions dans l'appart
  function blackout(txt, ms, cb) {
    const o = document.createElement('div'); o.style.cssText = 'position:absolute;inset:0;z-index:60;background:#000;opacity:0;transition:opacity .5s;display:flex;align-items:center;justify-content:center;color:#fff;font:800 20px system-ui;text-align:center;padding:20px';
    o.textContent = txt; V.root.appendChild(o); requestAnimationFrame(() => o.style.opacity = '1'); V.paused = true;
    setTimeout(() => { try { cb && cb() } catch (e) { console.error(e) } o.style.opacity = '0'; setTimeout(() => { o.remove(); if (!V.panelEl) V.paused = false }, 500) }, ms);
  }
  const fm = n => { V.save.forme = Math.max(0, Math.min(100, (V.save.forme || 0) + n)); X.save(); X.hud() };
  const FRIGO = [['🥛 Un verre de lait', 1, 1], ['🧃 Jus d\'orange', 1, 2], ['🥗 Salade de pâtes (reste d\'hier)', 10, 5], ['🍗 Poulet + riz (préparé)', 15, 8], ['🍫 Un carré de chocolat', 1, 0], ['🧀 Yaourt + fruits', 5, 4], ['💧 Grande bouteille d\'eau', 1, 2]];
  const RECETTES = [['🍳 Omelette + pain complet', 15, 7], ['🍝 Pâtes bolo', 25, 8], ['🐟 Saumon, riz, brocolis (menu sportif)', 30, 12], ['🥩 Steak frites maison', 30, 7], ['🥞 Pancakes', 20, 4], ['🍲 Couscous de maman', 45, 10]];
  function sitHome(x, z, ry, lie) { const p = V.me.g.position, [wx, wz] = W(x, z); p.set(wx, lie ? .62 : -.05, wz); V.me.g.rotation.y = ry; V.yaw = ry; V.seated = { y: p.y, t: 0, lie } }
  function eat(name, min, f, where) {
    X.closePanel(); if (where === 'table') sitHome(-.5, -1.6, Math.PI, 0);
    X.advance(min, true); fm(f); X.toastV(`${name} 😋 · forme +${f} %`);
  }
  function act(a) {
    if (a === 'frigo') return X.panel(`<h2>🧊 Le frigo</h2><p>Qu'est-ce que tu prends ?</p><div class="grid">${FRIGO.map(([n, m, f], i) => `<button class="it" data-v="${i}">${n}<br><small>${f ? 'forme +' + f : 'plaisir'}</small></button>`).join('')}</div><button class="big sec" data-v="x">Fermer le frigo</button>`,
      v => { if (v === 'x') return X.closePanel(); const [n, m, f] = FRIGO[+v]; eat(n, m, f, m >= 10 ? 'table' : '') });
    if (a === 'cuisine') return X.panel(`<h2>🍳 Cuisiner</h2><p>Tu te fais quoi ? (ça prend du temps, mais c'est meilleur pour la forme)</p><div class="grid">${RECETTES.map(([n, m, f], i) => `<button class="it" data-v="${i}">${n}<br><small>${m} min · forme +${f}</small></button>`).join('')}</div><button class="big sec" data-v="uber">🛵 Flemme : commander sur Uber Eats</button><button class="big sec" data-v="x">Plus tard</button>`,
      v => { if (v === 'x') return X.closePanel(); if (v === 'uber') return uber(); const [n, m, f] = RECETTES[+v]; X.closePanel(); blackout('🍳 Tu cuisines… ' + n, 1800, () => eat(n, m, f, 'table')) });
    if (a === 'wc') { X.closePanel(); return blackout('🚽 …', 1200, () => { X.advance(5, true); X.toastV('🚽 Ça va mieux · pense à te laver les mains 🧼') }) }
    if (a === 'lavabo') { X.advance(3, true); return X.toastV('🪥 Dents brossées, mains lavées ✨') }
    if (a === 'douche') { X.closePanel(); return blackout('🚿 Douche chaude…', 1800, () => { X.advance(15, true); fm(4); V.save.clean = V.save.cal.d; X.toastV('🚿 Tout propre · forme +4 %') }) }
    if (a === 'lit') return X.panel(`<h2>🛏️ Ton lit</h2><p>Il est <b>${X.hm(V.save.cal.t)}</b>.</p><button class="big" data-v="nuit">😴 Dormir jusqu'à demain matin</button><button class="big sec" data-v="sieste">💤 Petite sieste (1 h)</button><button class="big sec" data-v="lie">🛌 Juste m'allonger (téléphone)</button><button class="big sec" data-v="x">Retour</button>`,
      v => { X.closePanel(); if (v === 'x') return; sitHome(6.5, -3.7, 0, 1); if (v === 'lie') return X.toastV('🛌 Allongé · bouge le joystick pour te lever');
        blackout(v === 'nuit' ? '😴 Bonne nuit…' : '💤 Sieste…', 2200, () => { if (v === 'nuit') X.sleep(); else { X.advance(60, true); fm(8); X.toastV('💤 Sieste · forme +8 %') } sitHome(6.5, -3.7, 0, 1) }) });
    return false;
  }

  // ------------------------------------------------------------ Uber Eats (appli du téléphone) → un livreur à scooter sonne à ta porte
  const UBER = [['McDonald\'s', [['Big Mac + frites + boisson', 13.9, 4], ['McFirst', 8.5, 3], ['20 Chicken McNuggets', 14.2, 4]]], ['Sushi Shop', [['Plateau 18 pièces', 24.9, 9], ['Poké saumon', 15.5, 10]]], ['Pizza Hut', [['Pizza Pepperoni XL', 17.9, 4], ['Margherita + tiramisu', 16.4, 5]]], ['O\'Tacos', [['Tacos XL poulet', 12.5, 3]]], ['Big Fernand', [['Burger + frites maison', 16.9, 5]]], ['Healthy Bowl', [['Bowl poulet, quinoa, avocat', 14.9, 12], ['Smoothie protéiné', 6.5, 6]]]];
  function uber(ri) {
    if (V.uber) return X.toastV(`🛵 Ta commande ${V.uber.n} arrive, sois patient`);
    if (ri == null) return X.panel(`<h2>🛵 Uber Eats</h2><p>Livraison ${isHome() ? 'chez toi' : 'là où tu es'} · environ 20 min</p><div class="grid">${UBER.map(([r], i) => `<button class="it" data-v="${i}">${r}</button>`).join('')}</div><button class="big sec" data-v="x">Fermer</button>`,
      v => v === 'x' ? X.closePanel() : uber(+v));
    const [r, L] = UBER[ri];
    X.panel(`<h2>🛵 ${r}</h2><div class="grid">${L.map(([n, p, f], i) => `<button class="it" data-v="${i}">${n}<br><small>${p.toFixed(2).replace('.', ',')} € · forme +${f}</small></button>`).join('')}</div><button class="big sec" data-v="b">← Restos</button>`,
      v => { if (v === 'b') return uber(); const [n, p, f] = L[+v]; if (!X.pay(Math.round(p + 2.99), 'uber eats')) return; X.closePanel(); V.uber = { n, r, f, t: performance.now() + 14000 }; X.toastV(`✅ Commande passée chez ${r} · le livreur arrive dans ~20 min 🛵`) });
  }
  function uberTick() {
    const U = V.uber; if (!U) return; const now = performance.now();
    if (!U.P && now > U.t && !V.paused) {
      const P = X.makePerson(Object.assign(X.randLook(), { col: '#06c167', shorts: '#1a1a1a' })); U.P = P; X.V.S.add(P.g);
      const p = V.me.g.position; if (isHome()) { const [x, z] = W(-2, 5.9); P.g.position.set(x, 0, z); P.g.rotation.y = Math.PI } else { P.g.position.set(p.x + 2.5, 0, p.z + 1.5); P.g.rotation.y = Math.atan2(p.x - P.g.position.x, p.z - P.g.position.z) }
      const bag = new T.Mesh(new T.BoxGeometry(.42, .42, .3), M({ color: 0x06c167, roughness: .6 })); bag.position.set(0, 1.25, -.22); P.g.add(bag); U.bag = bag;
      ring(); X.toastV(isHome() ? '🔔 Ding-dong ! Ton livreur Uber Eats est à la porte' : '🛵 Ton livreur Uber Eats est là, à côté de toi'); U.since = now;
    }
    if (U.P) { try { X.animate(U.P, 0, .016) } catch (e) {} const d = U.P.g.position.distanceTo(V.me.g.position);
      if (d < 1.8 && !V.panelEl) { X.V.S.remove(U.P.g); V.uber = null; X.panel(`<h2>🛍️ ${U.r}</h2><p>« Bon appétit ! » · ${U.n}</p><button class="big" data-v="eat">🍽️ Manger maintenant</button>`, () => eat(U.n, 20, U.f, isHome() ? 'table' : '')) }
      else if (now - U.since > 90000) { X.V.S.remove(U.P.g); V.uber = null; X.toastV('🛵 Le livreur a laissé le sac devant la porte… froid 😕'); fm(1) } }
  }

  // ------------------------------------------------------------ petit-déj à la boulangerie
  const PDJ = [['☕ Café + croissant', 3.6, 4], ['🥐 Formule petit-déj (café, jus, pain au chocolat)', 6.9, 6], ['🍞 Tartine beurre-confiture + chocolat chaud', 5.2, 5], ['🥖 Baguette tradition (à emporter)', 1.3, 0], ['🥪 Sandwich jambon-beurre', 4.9, 8], ['🍰 Éclair au chocolat', 3.2, 3], ['🧃 Jus d\'orange pressé', 3.5, 3]];
  function boulangerie() {
    const t = V.save.cal.t, morning = t >= 360 && t < 660;
    X.panel(`<h2>🥐 Boulangerie PAUL</h2><p>« Bonjour ! Qu'est-ce qui vous ferait plaisir ? »${morning ? '<br><b>☀️ C\'est l\'heure du petit-déj</b>' : ''}</p><div class="grid">${PDJ.map(([n, p, f], i) => `<button class="it ${morning && i < 3 ? 'on' : ''}" data-v="${i}">${n}<br><small>${p.toFixed(2).replace('.', ',')} €${f ? ' · forme +' + f : ''}</small></button>`).join('')}</div><button class="big sec" data-v="x">Au revoir</button>`,
      v => { if (v === 'x') return X.closePanel(); const [n, p, f] = PDJ[+v]; if (!X.pay(p, 'boulangerie')) return; X.closePanel();
        if (+v === 3) return X.toastV('🥖 Baguette sous le bras · « Bonne journée ! »');
        blackout(`☕ Tu t'installes en terrasse… ${n}`, 1600, () => { X.advance(+v < 3 ? 20 : 10, true); fm(f); X.toastV(`${n} 😋 forme +${f} %${morning && +v < 3 ? ' · bien commencé la journée ☀️' : ''}`) }) });
  }

  // ------------------------------------------------------------ les potes t'appellent
  function friendsList() { const L = (V.save.friends || []).map(f => f.n); const c = V.api.career && V.api.career(); for (const m of (c && c.mates || []).slice(0, 8)) L.push(m.n); return L.length ? L : ['Mendel', 'Levy', 'Elie'] }
  function call(who, txt, opts) {
    if (V.callEl) return; ring(); const o = document.createElement('div'); V.callEl = o;
    o.style.cssText = 'position:absolute;left:50%;top:12px;transform:translateX(-50%);z-index:55;width:min(92vw,380px);background:rgba(18,20,26,.96);color:#fff;border-radius:22px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.4);font:500 14px system-ui';
    o.innerHTML = `<div style="display:flex;align-items:center;gap:10px"><div style="width:44px;height:44px;border-radius:50%;background:#2c7be5;display:flex;align-items:center;justify-content:center;font:800 18px system-ui">${who[0]}</div><div style="flex:1"><b>📞 ${who}</b><br><small style="opacity:.8">appel entrant…</small></div></div><div class="msg" style="margin:10px 0 12px;display:none"></div><div class="bt" style="display:flex;gap:8px"><button data-v="ok" style="flex:1;background:#1fb954;color:#fff;border:0;border-radius:14px;padding:10px;font-weight:800">Décrocher</button><button data-v="no" style="flex:1;background:#e5484d;color:#fff;border:0;border-radius:14px;padding:10px;font-weight:800">Refuser</button></div>`;
    V.root.appendChild(o); X.phonePose && X.phonePose(V.me, true);
    const end = () => { o.remove(); V.callEl = null; X.phonePose && X.phonePose(V.me, false) }, to = setTimeout(end, 15000);
    o.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; clearTimeout(to); const v = b.dataset.v;
      if (v === 'no' || v === 'non') { end(); if (v === 'no') X.toastV(`📵 Tu as refusé l'appel de ${who}`); return }
      if (v === 'ok') { o.querySelector('.msg').style.display = 'block'; o.querySelector('.msg').innerHTML = `« ${txt} »`; o.querySelector('.bt').innerHTML = `<button data-v="oui" style="flex:1;background:#1fb954;color:#fff;border:0;border-radius:14px;padding:10px;font-weight:800">${opts.yes || 'Grave, j\'arrive'}</button><button data-v="non" style="flex:1;background:#3a3d46;color:#fff;border:0;border-radius:14px;padding:10px;font-weight:800">Pas ce soir</button>`; return }
      if (v === 'oui') { end(); opts.go && opts.go() } });
  }
  function goTo(kind, filt) { const s = (kind === 'food' && (V.spots || []).find(q => q.kind === 'resto')) || (V.spots || []).find(q => q.kind === kind && (!filt || filt(q))); if (s && X.gpsStart) X.gpsStart(s, s.name) }
  const INV = [
    (w) => call(w, 'Wesh, y a le gros match ce soir à la télé, viens chez moi on le regarde ensemble ! Ramène les chips 😂', { go: () => { const f = (V.save.friends || []).find(f => f.n === w); if (f) { f.inv = true; X.save() } X.toastV(`🍿 ${w} débarque chez toi pour le match · allume la télé 📺`); goTo('house', s => s.house === V.save.home); try { X.spawnGuests() } catch (e) {} } }),
    (w) => call(w, 'On va au stade voir un match ce soir, y a des places, tu viens ?', { go: () => { X.toastV('🏟️ Rendez-vous au stade · suis le GPS'); goTo('club') } }),
    (w) => call(w, 'On se fait un resto ce soir ? Je connais un endroit trop bon', { yes: 'Vas-y, on mange !', go: () => { X.toastV('🍽️ Resto avec ' + w + ' · suis le GPS'); goTo('food', s => s.food !== 'supermarche') } }),
    (w) => call(w, 'Viens on se fait un five, on est 9 il manque toi !', { go: () => { try { X.friendly && X.friendly('5') } catch (e) { X.toastV('⚽ Rendez-vous au city') } } }),
  ];
  function callsTick() {
    const k = V.save.cal; if (V.paused || V.panelEl || V.callEl || V.creating || V.driving && V.taxi) return;
    const key = k.d + ':' + Math.floor(k.t / 240); if (V.save.lastCall === key) return; V.save.lastCall = key;
    if (k.t < 600 || k.t > 1320) return; const ev = X.dayEvents ? X.dayEvents(k.d) : []; if (ev.some(e => (e.k === 'match' || e.k === 'train') && Math.abs(e.t - k.t) < 180)) return;
    if (Math.random() < .55) { const L = friendsList(), w = L[(Math.random() * L.length) | 0]; INV[(Math.random() * INV.length) | 0](w) }
  }

  // ------------------------------------------------------------ après le match : resto avec les potes, et soirée si on gagne
  function afterMatch(res) {
    if (!res) return; const [mg, og] = res, L = friendsList(), w = L[(Math.random() * L.length) | 0];
    setTimeout(() => {
      if (mg > og) call(w, `Bien joué frérot ! ${mg}-${og} 🔥 Ce soir c'est SOIRÉE, tout le monde vient fêter la victoire !`, { yes: '🎉 J\'arrive !', go: () => party(w) });
      else call(w, mg === og ? 'Match nul, ça va… on se fait un resto pour décompresser ?' : 'Dur ce soir… viens on mange un bout ensemble, ça va te changer les idées', { yes: 'Ok, on mange', go: () => { X.toastV('🍽️ Resto d\'après-match · suis le GPS'); goTo('food', s => s.food !== 'supermarche') } });
    }, 4500);
  }
  function party(host) {
    X.closePanel(); if (!isHome() && X.enterHome) X.enterHome();
    const g = new T.Group(); g.position.set(X.IN.x, 0, X.IN.z); X.V.S.add(g); V.feteG = g; V.fetePpl = [];
    const cols = [0xff2bd6, 0x2bd9ff, 0xffd32b, 0x7cff2b], Ls = cols.map((c, i) => { const l = new T.PointLight(c, 18, 12, 1.4); l.position.set(-6 + i * 4, 2.8, 0); g.add(l); return l });
    const ball = new T.Mesh(new T.SphereGeometry(.3, 20, 14), M({ color: 0xffffff, metalness: 1, roughness: .1 })); ball.position.set(-3, 3.0, 0); g.add(ball);
    B2(g, 2.2, .9, .8, M({ color: 0x15161a, roughness: .3 }), 0, .45, -1); B2(g, 1.8, .06, .6, M({ color: 0x2a2d33, emissive: 0x2244ff, emissiveIntensity: .4 }), 0, .93, -1); // DJ
    const kits = Object.values(V.api.KIT_IMG || {}), names = friendsList().slice(0, 9);
    names.forEach((n, i) => { const P = X.makePerson(X.randLook(kits)); const a = i / names.length * Math.PI * 2; P.g.position.set(X.IN.x - 3.5 + Math.cos(a) * 2.6, 0, X.IN.z + .8 + Math.sin(a) * 2.2); P.g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); X.V.S.add(P.g); P.ph = Math.random() * 6; V.fetePpl.push(P) });
    V.fete = { t: performance.now(), Ls, ball, host };
    X.toastV(`🎉 SOIRÉE de la victoire chez toi · ${names.length} potes · musique à fond`);
    setTimeout(() => X.panel(`<h2>🎉 La soirée</h2><p>Musique, lumières, tout le monde chante ton nom 🔥</p><button class="big" data-v="dance">💃 Danser</button><button class="big sec" data-v="drink">🥤 Prendre un soft</button><button class="big sec" data-v="photo">📸 Photo de groupe pour Instapic</button><button class="big sec" data-v="end">😴 Finir la soirée</button>`, onParty), 2500);
  }
  function B2(g, w, h, d, m, x, y, z) { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b }
  function onParty(v) {
    if (v === 'dance') { X.closePanel(); X.advance(30, true); V.save.pop = Math.min(100, (V.save.pop || 0) + 1); X.save(); return X.toastV('💃 Tu mets le feu sur la piste') }
    if (v === 'drink') { X.closePanel(); X.advance(10, true); return X.toastV('🥤 Un soft bien frais') }
    if (v === 'photo') { X.closePanel(); V.save.pop = Math.min(100, (V.save.pop || 0) + 2); X.save(); return X.toastV('📸 Photo postée · +2 popularité') }
    if (v === 'end') { X.closePanel(); endParty(); X.advance(120, true); X.toastV('🌙 Fin de soirée · tout le monde rentre') }
  }
  function endParty() { if (V.feteG) X.V.S.remove(V.feteG); for (const P of V.fetePpl || []) X.V.S.remove(P.g); V.feteG = null; V.fetePpl = []; V.fete = null }
  function partyTick(dt, now) {
    const Pa = V.fete; if (!Pa) return; if (!isHome()) return endParty();
    Pa.ball.rotation.y += dt * 1.5; Pa.Ls.forEach((l, i) => { l.intensity = 10 + 12 * (Math.sin(now / 180 + i * 1.7) * .5 + .5) });
    for (const P of V.fetePpl) { try { X.animate(P, 0, dt) } catch (e) {} P.g.position.y = Math.abs(Math.sin(now / 230 + P.ph)) * .18; P.g.rotation.y += Math.sin(now / 400 + P.ph) * dt * .8 }
    if (!V.panelEl && Math.random() < dt * .05) X.panel(`<h2>🎉 La soirée continue</h2><button class="big" data-v="dance">💃 Danser</button><button class="big sec" data-v="photo">📸 Photo</button><button class="big sec" data-v="end">😴 Finir la soirée</button>`, onParty);
  }

  // ------------------------------------------------------------ chaque image
  function tick(dt, now) {
    uberTick(); partyTick(dt, now);
    if (isHome() && V.homeDoor) { const p = V.me.g.position, lx = p.x - X.IN.x, lz = p.z - X.IN.z, near = Math.abs(lx + 2) < 1.4 && lz > 4.6, D = V.homeDoor;
      D.open += ((near ? 1 : 0) - D.open) * Math.min(1, dt * 5); D.dl.position.x = -2.5 - D.open * .9; D.dr.position.x = -1.5 + D.open * .9;
      // marcher dans la porte = sortir (pas de bouton)
      if (!V.paused && !V.panelEl && lz > 6.05 && Math.abs(lx + 2) < 1 && (V.homeEnterT || 0) + 1800 < now) { V.homeEnterT = now; X.exitHome() } }
    if ((V.callT || 0) < now) { V.callT = now + 20000; try { callsTick() } catch (e) { console.error(e) } }
    // l'horloge ne doit jamais rester bloquée : si plus rien n'est affiché, on relance le temps
    if (V.paused && !V.panelEl && !V.fly && !V.root.querySelector('.panel') && !V.root.classList.contains('vtripmode') && !V.ht) { V.stuckT = V.stuckT || now; if (now - V.stuckT > 1500) { V.paused = false; V.stuckT = 0 } } else V.stuckT = 0;
  }

  // ------------------------------------------------------------ avancer l'heure à volonté
  function timeMenu() {
    const k = V.save.cal;
    X.panel(`<h2>⏰ ${X.DOW ? X.DOW[k.d % 7] : ''} ${X.hm(k.t)}</h2><p>Avance le temps comme tu veux :</p><div class="grid">${[[10, '+10 min'], [30, '+30 min'], [60, '+1 h'], [180, '+3 h'], [360, '+6 h']].map(([m, n]) => `<button class="it" data-v="${m}">⏩ ${n}</button>`).join('')}<button class="it" data-v="soir">🌆 Jusqu'au soir (19 h)</button><button class="it" data-v="matin">☀️ Jusqu'à demain 8 h</button></div>
      <button class="big sec" data-v="spd">⚡ Vitesse du temps : ×${k.speed || 1}</button><button class="big sec" data-v="x">Fermer</button>`,
      v => { if (v === 'x') return X.closePanel(); if (v === 'spd') { X.speedBtn(); return timeMenu() }
        let m = +v; if (v === 'soir') m = ((1140 - k.t) + 1440) % 1440 || 1440; if (v === 'matin') m = (1440 - k.t) + 480;
        X.closePanel(); V.simLog = []; X.advance(m, true); V.paused = false; X.toastV(`⏩ ${X.DOW ? X.DOW[k.d % 7] : ''} ${X.hm(k.t)}`); if (V.simLog.length && X.showSim) X.showSim(V.simLog, 'Pendant ce temps :') });
  }

  return { blackout, homeExtras, act, uber, boulangerie, afterMatch, party, tick, timeMenu, call };
}
