// Alonek27 Football — immobilier : visite avec l'agent avant d'acheter, prix selon la ville, négociation, revente.
// Module séparé (chargé par ville.js après sorties.js ; s'il rate, l'achat direct d'avant marche toujours).
// AUCUNE nouvelle 3D : la visite se fait dans l'intérieur existant (modèle « interieur »), l'agent est un personnage existant (makePerson).
export function makeImmo(X) {
  const { V, HOUSES, IN } = X;
  // prix selon la ville (base = prix affiché dans HOUSES, Lyon = 1)
  const FACT = { lyon: 1, marseille: .9, paris: 1.8, monaco: 2.4, madrid: 1.3, barcelone: 1.4, londres: 1.9 };
  const INFO = {
    studio: { m2: 32, p: '1 pièce', plus: 'cuisine ouverte, à deux pas du centre', ch: 1 },
    maison: { m2: 140, p: '4 pièces', plus: 'jardin de 300 m², garage', ch: 3 },
    villa: { m2: 380, p: '7 pièces', plus: 'piscine, salle de sport, jardin paysager, portail sécurisé', ch: 5 },
    penthouse: { m2: 260, p: '5 pièces', plus: 'terrasse panoramique de 120 m², conciergerie 24 h/24', ch: 3 } };
  const AGENT = 'Julien';   // un seul modèle de personnage (silhouette masculine) : agent masculin
  const st = () => { const s = V.save; if (!s.immo) s.immo = { paid: {}, nego: {} }; s.immo.paid = s.immo.paid || {}; s.immo.nego = s.immo.nego || {}; return s.immo };
  const base = H => parseInt(String(H.p).replace(/\D/g, ''), 10) || 0;
  const city = () => (X.cityOf() || {}).id || 'lyon';
  const cityN = () => (X.cityOf() || {}).n || '';
  const eur = n => Math.round(n).toLocaleString('fr-FR') + ' €';
  const priceOf = H => { const n = st().nego[city() + ':' + H.id], p = Math.round(base(H) * (FACT[city()] || 1) / 1000) * 1000; return n && n.d === V.save.cal.d ? n.p : p };
  const open = () => { const t = V.save.cal.t; return t >= 540 && t < 1140 };   // agence et visites : 9h–19h
  const H_ = id => HOUSES.find(h => h.id === id);
  const spotOf = id => V.spots.find(s => s.kind === 'house' && s.house === id);
  let vis = null;   // visite en cours { id, seen:Set, agent }

  // ---------------------------------------------------------------- agence
  function agency() {
    const own = V.save.houses;
    X.panel(`<h2>🏡 Agence immobilière · ${cityN()}</h2><p>${open() ? `${AGENT}, ton agent : « Je te fais visiter ce que tu veux, et on discute du prix après. »` : '🔒 L\'agence est fermée (ouverte de 9h à 19h). Tu peux quand même regarder les annonces.'}</p>
      ${HOUSES.map(h => { const i = INFO[h.id] || {}, mine = own.includes(h.id); return `<div class="card" style="margin:8px 0;padding:10px;text-align:left"><b>🏠 ${h.n}</b> — ${mine ? (V.save.home === h.id ? '<b style="color:#7dffb1">ta maison ✓</b>' : '<b style="color:#7dffb1">à toi</b>') : `<b>${eur(priceOf(h))}</b>`}<br><small>${i.m2 || '?'} m² · ${i.p || ''} · ${i.plus || ''}</small><br>
        ${mine ? (V.save.home === h.id ? '' : `<button class="btn" data-v="home:${h.id}">🏠 Y habiter</button> `) : `<button class="btn" data-v="go:${h.id}">🔑 Visiter</button> <button class="btn" data-v="buy:${h.id}">Acheter sans visiter</button>`}</div>` }).join('')}
      <button class="big sec" data-v="x">Sortir</button>`,
      v => {
        if (v === 'x') return X.closePanel();
        const [a, id] = v.split(':'), H = H_(id);
        if (a === 'home') { V.save.home = id; X.save(); X.toastV('🏠 C\'est maintenant ta maison principale'); return agency() }
        if (a === 'buy') return offer(id, true);
        if (a === 'go') { X.closePanel(); const sp = spotOf(id); if (sp) X.gpsStart(sp, H.n); X.toastV(open() ? `🔑 ${AGENT} t'attend devant « ${H.n} » : suis le GPS` : `🔒 Visites de 9h à 19h. Le GPS t'emmène quand même devant « ${H.n} »`) }
      });
  }

  // ---------------------------------------------------------------- devant un bien qui n'est pas à toi
  function offer(id, fromAgency) {
    const H = H_(id), i = INFO[id] || {}, p = priceOf(H);
    X.panel(`<h2>🏠 ${H.n}</h2><p>À vendre à ${cityN()} : <b>${eur(p)}</b><br><small>${i.m2 || '?'} m² · ${i.p || ''} · ${i.plus || ''}</small></p>
      ${open() ? `<button class="big" data-v="visit">🔑 Visiter avec ${AGENT} (agent immobilier)</button>` : '<p><small>🔒 Visites de 9h à 19h.</small></p>'}
      <button class="big ${open() ? 'sec' : ''}" data-v="buy">Acheter ${fromAgency ? 'sans visiter' : 'directement'} et y habiter</button><button class="big sec" data-v="x">Plus tard</button>`,
      v => { if (v === 'x') return X.closePanel(); if (v === 'visit') return enter(id); if (v === 'buy') return buy(id) });
  }
  function buy(id) {
    const H = H_(id), p = priceOf(H);
    if (!X.pay(p, 'maison')) return;
    V.save.houses.push(id); V.save.home = id; st().paid[id] = p; delete st().nego[city() + ':' + id]; X.save(); X.hud();
    if (vis) leaveVisit();
    X.closePanel(); X.toastV(`🔑 ${H.n} est à toi (${eur(p)}) · c'est ta maison principale`);
  }

  // ---------------------------------------------------------------- la visite (intérieur existant)
  const SPOTS = [
    { x: -2, z: 6.1, r: 1.6, kind: 'vis', a: 'fin', name: 'Porte d\'entrée', ic: '🚪 Finir' },
    { x: -5, z: -1.3, r: 1.8, kind: 'vis', a: 'salon', name: 'Salon', ic: '🛋️ Le salon' },
    { x: -6.4, z: -5.1, r: 1.8, kind: 'vis', a: 'cuisine', name: 'Cuisine', ic: '🍳 La cuisine' },
    { x: 6.5, z: -1.4, r: 1.7, kind: 'vis', a: 'chambre', name: 'Chambre', ic: '🛏️ La chambre' },
    { x: 7.7, z: 1.8, r: 1.6, kind: 'vis', a: 'dressing', name: 'Dressing', ic: '🪞 Le dressing' }];
  const TALK = {
    salon: i => `« Le salon : lumineux, ${i.m2 > 200 ? 'double hauteur sous plafond' : 'bien exposé'}. Parfait pour regarder les matchs avec tes coéquipiers. »`,
    cuisine: i => `« Cuisine équipée${i.m2 > 200 ? ', avec un coin pour ton chef privé' : ''}. Pour un sportif, c'est important de bien manger. »`,
    chambre: i => `« ${i.ch} chambre${i.ch > 1 ? 's' : ''} au total. Une literie de qualité, la récupération ça compte. »`,
    dressing: i => `« Le dressing : de la place pour tes sneakers et tes tenues. »${i.plus ? ` Et en plus : ${i.plus}.` : ''}` };
  function enter(id) {
    if (!open()) return X.toastV('🔒 Visites de 9h à 19h');
    const H = H_(id); X.buildInterior(id); X.closePanel(); if (V.driving && X.exitCar) X.exitCar();
    const out = spotOf(id); vis = { id, seen: new Set(), out: out ? { x: out.x, z: out.z + 2 } : null, t0: V.save.cal.t };
    V.inside = true; V.room = { id: 'visit', o: IN, b: [-9.5, 9.5, -6.5, 6.6], cam: [-9.6, 9.6, -6.6, 6.7], cy: 3.1, spots: SPOTS, solids: V.inSolids, name: '🔑 Visite · ' + H.n };
    V.me.g.position.set(IN.x - 2, 0, IN.z + 5); V.yaw = Math.PI; V.cam.position.set(IN.x - 2, 2, IN.z + 6.5);
    const P = X.makePerson({ skin: 1, hair: 0, hairC: 2, col: '#2b2f3a', shoesCol: '#111' }); const tag = X.label('🧑‍💼 ' + AGENT + ' · agent', '#9cc3ff'); tag.scale.set(.95, .24, 1); tag.position.y = 1.7; P.g.add(tag);
    P.g.position.set(IN.x - 3.6, 0, IN.z + 3.6); V.S.add(P.g); vis.agent = P; V.yaw = Math.atan2(-1.6, -1.4) - .25; V.me.g.rotation.y = V.yaw; V.cam.position.set(IN.x - 2 - Math.sin(V.yaw) * 3.4, 2.1, IN.z + 5 - Math.cos(V.yaw) * 3.4);   // la caméra montre d'abord l'agent, un peu à côté de toi
    // pas de toast d'accueil ici : il recouvrirait l'étiquette de l'agent (le toast est en haut de l'écran) ; l'accueil est dit à la 1re pièce
  }
  function act(a) {
    if (!vis) return; const H = H_(vis.id), i = INFO[vis.id] || {};
    if (a === 'fin') return endVisit();
    const first = !vis.seen.size; vis.seen.add(a); X.toastV(`🧑‍💼 ${first ? '« Bienvenue ! Je t\'explique chaque pièce. » ' : ''}${TALK[a] ? TALK[a](i) : ''}`);
    if (vis.seen.size === 4) setTimeout(() => { if (vis) X.toastV(`🧑‍💼 « Tu as tout vu. Quand tu veux, on parle du prix à la porte. »`) }, 3200);
  }
  function endVisit() {
    const H = H_(vis.id), p = priceOf(H), k = city() + ':' + vis.id, n = st().nego[k], tried = n && n.d === V.save.cal.d;
    X.advance(Math.max(0, 30 - (V.save.cal.t - vis.t0)), true);
    X.panel(`<h2>🧑‍💼 ${AGENT} · ${H.n}</h2><p>« Alors, ça te plaît ? Le prix : <b>${eur(p)}</b>${tried ? (n.ok ? ' (prix négocié 👍)' : ' — le vendeur ne bougera pas aujourd\'hui') : ''}. »<br><small>Tu as vu ${vis.seen.size}/4 pièces.</small></p>
      <button class="big" data-v="buy">🔑 Acheter (${eur(p)}) et y habiter</button>${tried ? '' : '<button class="big sec" data-v="nego">🤝 Négocier le prix</button>'}<button class="big sec" data-v="x">Je vais réfléchir</button>`,
      v => {
        if (v === 'buy') return buy(vis.id);
        if (v === 'nego') {
          const ch = .35 + (V.save.pop || 50) / 200, h = (V.save.cal.d * 31 + vis.id.length * 7) % 100 / 100;   // la popularité aide ; un seul essai par jour
          if (h < ch) { const d = .04 + ((V.save.cal.d * 13 + vis.id.length) % 6) / 100, np = Math.round(p * (1 - d) / 1000) * 1000; st().nego[k] = { d: V.save.cal.d, p: np, ok: true }; X.save(); X.toastV(`🤝 Le vendeur accepte ${eur(np)} (−${Math.round(d * 100)} %)`) }
          else { st().nego[k] = { d: V.save.cal.d, p, ok: false }; X.save(); X.toastV('😐 Le vendeur refuse de baisser. Réessaie un autre jour.') }
          return endVisit();
        }
        X.closePanel(); leaveVisit(); X.toastV(`🧑‍💼 « Pas de souci, l'annonce reste à l'agence. »`);
      });
  }
  function leaveVisit() {
    if (vis && vis.agent) V.S.remove(vis.agent.g);
    const h = V.homes && V.homes[V.save.home], o = (vis && vis.out) || (h ? { x: h[0], z: h[1] + 2 } : null); vis = null;
    if (V.room && V.room.id === 'visit') { V.inside = false; V.room = null }
    if (o && V.me) { V.me.g.position.set(o.x, 0, o.z); V.yaw = Math.PI; V.cam.position.set(o.x, 4, o.z + 8) }
  }
  function tick(dt) {
    if (!vis || !vis.agent || !V.me) return; const g = vis.agent.g, p = V.me.g.position;
    g.rotation.y = Math.atan2(p.x - g.position.x, p.z - g.position.z); X.animate(vis.agent, 0, dt);
  }

  // ---------------------------------------------------------------- revente
  function sellPrice(id) { const H = H_(id), paid = st().paid[id]; return Math.round((paid || priceOf(H)) * .9 / 1000) * 1000 }
  function sellBtn(id) { return V.save.houses.includes(id) && V.save.home !== id && V.save.houses.length > 1 && !(V.room && V.room.id === 'home') ? `<button class="big sec" data-v="sell">💰 Revendre (${eur(sellPrice(id))})</button>` : '' }
  function sell(id) {
    const H = H_(id), p = sellPrice(id);
    X.panel(`<h2>💰 Revendre ${H.n} ?</h2><p>${AGENT} a un acheteur à <b>${eur(p)}</b> (90 % du prix d'achat).</p><button class="big" data-v="ok">Vendre</button><button class="big sec" data-v="x">Garder</button>`,
      v => { X.closePanel(); if (v !== 'ok') return; if (V.save.home === id || V.save.houses.length < 2) return X.toastV('Tu ne peux pas vendre ta maison principale'); V.save.houses = V.save.houses.filter(h => h !== id); delete st().paid[id]; if (!V.save.unlimited) V.save.money += p; X.save(); X.hud(); X.toastV(`💰 ${H.n} vendue ${eur(p)}`) });
  }

  return { agency, offer, enter, act, endVisit, leaveVisit, tick, sellBtn, sell, priceOf, visiting: () => !!vis };
}
