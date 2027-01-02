// Alonek27 Football — SORTIES ENTRE AMIS (module séparé, chargé par ville.js après telephone.js)
// Les invitations du téléphone (V.save.tel.inv) deviennent de vrais rendez-vous : à l'heure dite, les invités qui ont dit
// « oui » apparaissent au lieu choisi (personnages existants via makePerson, aucune nouvelle 3D), avec des retards
// selon leur personnalité. Si tu viens : activité selon le lieu + amitié en hausse + souvenir. Si tu ne viens pas dans
// l'heure : ils sont vexés (amitié en baisse, « On t'a attendu… »).
// État d'une sortie : inv.so = 'wait' (à venir) → 'live' (ils arrivent / t'attendent) → 'met' (tu es là) → 'fin'.
// Les invitations créées avant ce module n'ont pas de « so » : elles sont ignorées (pas de reproches rétroactifs).

const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const eur = n => Math.round(n).toLocaleString('fr-FR') + ' €';

export function makeOutings(X) {
  // X : { V, TEL(), makePerson, label, animate, panel, closePanel, toastV, hm, save, advance, pay, food, friendly(fmt, noms), spotAct(spot), IN }
  const V = X.V, T = () => X.TEL();
  const abs = (d, t) => d * 1440 + t;
  V.outG = [];                                   // personnages présents (nouvelle scène à chaque ouverture de « Ma ville »)
  const yesOf = inv => inv.who.filter(w => inv.rep[w] && inv.rep[w].r === 'oui');
  const nameOf = w => { const C = T().byId(w); return C ? C.n : String(w).replace(/^[a-z]+:/, '') };
  const first = w => nameOf(w).replace(/^Coach /, '').split(' ')[0];
  const list = ws => { const n = ws.map(w => '<b>' + esc(nameOf(w)) + '</b>'); return n.length > 1 ? n.slice(0, -1).join(', ') + ' et ' + n[n.length - 1] : n[0] || '' };
  // retard (minutes) : les sérieux sont à l'heure, les autres peuvent traîner jusqu'à ~27 min
  const late = (inv, w) => { const P = T().perso(w), h = hash(inv.id + w + 'late'); return P.serieux > .55 ? h % 6 : 3 + h % 25 };
  const kindOf = inv => inv.place === 'home' ? 'home' : inv.place.split(':')[0];
  const room = () => V.inside && V.room ? V.room.id : null;
  const here_city = inv => !inv.city || inv.city === V.save.city;   // une sortie à Lyon ne se passe pas à Paris
  const where = inv => inv.place === 'home' ? 'chez toi' : inv.place.startsWith('stade:') && room() !== 'stade' ? 'devant l\'entrée du <b>stade</b>' : inv.place === 'stade:loge' ? 'en <b>loge VIP</b> au stade' : inv.place === 'stade:pelouse' ? 'sur la <b>pelouse du stade</b>' : inv.place === 'train' ? 'au centre d\'entraînement' : 'à <b>' + esc(inv.pn) + '</b>';

  // où se tiennent les invités
  function anchor(inv) {
    if (!here_city(inv)) return null;
    if (inv.place.startsWith('stade:') && room() === 'stade' && X.stade) { const L = inv.place === 'stade:loge' ? { x: X.stade.loge.x + 4.2, z: X.stade.loge.z + .4 } : { x: 0, z: 4 }; return { x: X.stade.o.x + L.x, z: X.stade.o.z + L.z, inside: true, tags: true } }
    if (inv.place.startsWith('stade:')) { const sp = T().placeSpot(inv.place); return sp ? { x: sp.x + 4, z: sp.z + 7 } : null }
    if (inv.place === 'home') {
      if (room() === 'home') return { x: X.IN.x - 4.5, z: X.IN.z + 1.6, inside: true };
      const h = V.homes && V.homes[V.save.home]; return h ? { x: h[0] + 2.6, z: h[1] + 3.6 } : null;
    }
    const sp = T().placeSpot(inv.place); return sp ? { x: sp.x, z: sp.z + 2.6, sp } : null;
  }
  // le joueur est-il au rendez-vous ?
  function present(inv) {
    if (V.fly || !V.me || !here_city(inv)) return false; const p = V.me.g.position;
    if (inv.place === 'home') { if (room() === 'home') return true; const h = V.homes && V.homes[V.save.home]; return !V.inside && !!h && Math.hypot(p.x - h[0], p.z - h[1]) < 14 }
    if (inv.place.startsWith('stade:') && room() === 'stade') return true;
    if (inv.place === 'shop:chaussures' && room() === 'shoes') return true;
    if (inv.place === 'shop:luxe' && room() === 'lux') return true;
    if (V.inside) return false;
    const sp = T().placeSpot(inv.place); return !!sp && Math.hypot(p.x - sp.x, p.z - sp.z) < 14;
  }

  // ---------------------------------------------------------------- personnages
  function spawn(inv, w, i, n) {
    if (V.outG.some(g => g.inv === inv.id && g.w === w)) return;
    const C = T().byId(w) || { n: w, ic: '👤' }, h = hash(w);
    const P = X.makePerson({ skin: h % 6, hair: 0, hairC: (h >>> 3) % 5, col: `hsl(${h % 360},55%,42%)`, shoesCol: (h >>> 5) % 2 ? '#eee' : '#222' });
    const tag = X.label((C.ic === '⚽' ? '⚽ ' : C.ic === '💗' ? '💗 ' : C.ic === '🧢' ? '🧢 ' : '🤝 ') + C.n, '#7dffb1'); tag.scale.set(1.75, .44, 1); tag.position.y = 2.25 + (i % 2) * .5; P.g.add(tag);
    P.g.visible = false; V.S.add(P.g); V.outG.push({ inv: inv.id, w, P, i, n, tag, at: abs(V.save.cal.d, V.save.cal.t) });
  }
  function clear(id) { V.outG = V.outG.filter(g => { if (id && g.inv !== id) return true; V.S.remove(g.P.g); return false }) }
  function frame(dt) {
    if (!V.outG.length || !T()) return; const s = T()._st(), me = V.me && V.me.g.position;
    for (const g of V.outG) {
      const inv = s.inv.find(x => x.id === g.inv), a = inv && anchor(inv), vis = !!a && (!V.inside || !!a.inside);
      if (g.P.g.visible !== vis) g.P.g.visible = vis; if (!vis) continue;
      g.tag.visible = !a.inside || !!a.tags; const ox = (g.i - (g.n - 1) / 2) * (a.inside ? (a.tags ? 1.35 : 1.25) : 1.9); g.P.g.position.set(a.x + ox, 0, a.z + (a.inside ? 0 : Math.abs(ox) * .25));
      if (me) g.P.g.rotation.y = Math.atan2(me.x - g.P.g.position.x, me.z - g.P.g.position.z);
      X.animate(g.P, 0, dt);
    }
  }

  // ---------------------------------------------------------------- déroulement
  // invités réellement arrivés (présents en ce moment) ; s'il n'y a plus de personnage (rechargement…), tous les « oui »
  function arrived(inv) { const a = yesOf(inv).filter(w => V.outG.some(g => g.inv === inv.id && g.w === w)); return a.length ? a : yesOf(inv) }
  // le joueur s'approche de ses amis : bouton « 🎉 Mes amis » pour rouvrir le choix d'activité
  function near() {
    if (!V.me || V.panelEl) return null; const p = V.me.g.position;
    for (const g of V.outG) { if (!g.P.g.visible) continue; const inv = T()._st().inv.find(x => x.id === g.inv); if (!inv || inv.so !== 'met') continue; if (Math.hypot(g.P.g.position.x - p.x, g.P.g.position.z - p.z) < 2.8) return { t: 'out', inv, name: nameOf(g.w) } }
    return null;
  }
  function setMem(inv, w, f) { for (const m of (T()._st().mem[w] || [])) if (m.inv === inv.id) f(m) }
  function tick(auto) {
    const tel = T(); if (!tel) return; const s = tel._st(), now = abs(V.save.cal.d, V.save.cal.t);
    for (const inv of s.inv) {
      if (!inv.so || inv.so === 'fin') continue;
      const yes = yesOf(inv), t0 = abs(inv.d, inv.t);
      if (!yes.length) { if (now >= t0) { inv.so = 'fin'; X.save() } continue }
      if (inv.so === 'wait' && now >= t0 - 1) {
        inv.so = 'live'; X.save();
        if (!auto) yes.forEach(w => { const l = late(inv, w); if (l >= 12) tel.receive(w, w, [`J'arrive dans ${l} min, désolé 🙏`, `Je suis en retard, j'arrive vite 🏃`, `Bouchons… ${l} min et je suis là 🚗`][hash(inv.id + w) % 3], true) });
      }
      if (inv.so === 'live' || inv.so === 'met') {
        if (!auto) yes.forEach((w, i) => { if (now >= t0 + late(inv, w)) spawn(inv, w, i, yes.length) });
      }
      if (inv.so === 'live') {
        const here = !auto && present(inv);
        if (here && V.outG.some(g => g.inv === inv.id)) { if (!V.panelEl && !V.driving) meet(inv, now - Math.max(t0, Math.min(...V.outG.filter(g => g.inv === inv.id).map(g => g.at)))) }
        else if (!here && now >= t0 + 60) miss(inv, auto);
        continue;
      }
      if (inv.so === 'met') {
        if (now >= t0 + 180) { finish(inv, 'ok', auto); continue }
        if (!auto && !present(inv)) { inv.away = inv.away == null ? now : inv.away; if (now - inv.away >= 30) finish(inv, 'parti', auto) } else inv.away = null;
      }
    }
    if (!auto && V.outG.length) frame(0);
  }
  // centre du groupe calculé depuis l'ancre (pas depuis les personnages visibles : à leur arrivée ils sont encore masqués)
  function lookAt(inv) {
    if (!V.me) return; frame(0); const p = V.me.g.position;   // frame(0) place et affiche d'abord les amis arrivés
    let G = V.outG.filter(g => g.inv === inv.id && g.P.g.visible).map(g => g.P.g.position), c;
    if (G.length) c = { x: G.reduce((s, q) => s + q.x, 0) / G.length, z: G.reduce((s, q) => s + q.z, 0) / G.length };
    else { const a = anchor(inv); if (!a || (V.inside && !a.inside)) return; c = a }
    if (Math.hypot(c.x - p.x, c.z - p.z) < .3) return; V.yaw = Math.atan2(c.x - p.x, c.z - p.z); return c;
  }
  function meet(inv, lateBy) {
    const tel = T(), yes = yesOf(inv), here = yes.filter(w => V.outG.some(g => g.inv === inv.id && g.w === w)), coming = yes.filter(w => !here.includes(w));
    lookAt(inv);   // la caméra se tourne vers tes amis (même s'ils viennent d'être créés et ne sont pas encore affichés)
    if (inv.so !== 'met') {
      inv.so = 'met'; inv.metAt = abs(V.save.cal.d, V.save.cal.t); inv.lateBy = lateBy; inv.away = null;
      for (const w of yes) { tel.amiAdd(w, lateBy > 25 ? 2 : 5); setMem(inv, w, m => { m.ok = true; m.lapin = false }) }
      X.save();
    } else lateBy = inv.lateBy || 0;
    const late = lateBy > 25, k = kindOf(inv), n = arrived(inv).length;
    const A = [];
    if (k === 'food') A.push(['eat1', `🍽️ Dîner ensemble · je régale (${eur(30 * (n + 1))})`], ['eat2', '🍽️ Dîner · chacun paie sa part (30 €)'], ['menu', '📋 Voir la carte avec eux']);
    if (k === 'match') A.push(['play', '⚽ Jouer un match avec eux']);
    if (k === 'shop') A.push(['shop', '🛍️ Faire les boutiques ensemble']);
    if (k === 'train') A.push(['train', '🏃 Séance en plus ensemble']);
    if (k === 'stade' && room() !== 'stade') A.push(['entrer', '🏟️ Entrer ensemble dans le stade']);
    else if (k === 'stade') { const dr = ['verre', `🥂 Boire un verre en loge · je régale (${eur(15 * (n + 1))})`], tr = ['entr', '⚽ Entraînement libre ensemble sur la pelouse']; A.push(...(inv.place === 'stade:loge' ? [dr, tr] : [tr, dr])) }
    if (k === 'home') A.push(['soiree', `🍕 Soirée pizza-console · je régale (${eur(20 * (n + 1))})`], ['tv', '📺 Regarder le foot ensemble']);
    A.push(['chat', '💬 Juste discuter un moment'], ['bye', '👋 À plus tard']);
    X.panel(`<h2>🎉 ${late ? 'Enfin te voilà !' : 'Tes amis sont là'}</h2><p>${list(here)} ${here.length > 1 ? 't\'attendaient' : 't\'attendait'} ${where(inv)}${late ? ` depuis ${Math.round(lateBy)} min… « T'étais où ? 😅 »` : ' 😄'}${coming.length ? `<br><small>${list(coming)} arrive${coming.length > 1 ? 'nt' : ''} bientôt.</small>` : ''}</p>
      <p><small>Amitié ${late ? '+2' : '+5'} avec ${yes.length > 1 ? 'chacun' : first(yes[0])}.</small></p>${A.map(([v, l], i) => `<button class="big ${i ? 'sec' : ''}" data-v="${v}">${l}</button>`).join('')}`,
      v => act(inv, v));
  }
  function act(inv, v) {
    const tel = T(), yes = arrived(inv), n = yes.length, add = d => yes.forEach(w => tel.amiAdd(w, d)), sp = T().placeSpot(inv.place);
    const names = yes.map(nameOf);
    X.closePanel();
    if (v === 'eat1' || v === 'eat2') {
      if (!X.pay(v === 'eat1' ? 30 * (n + 1) : 30, 'resto')) return meet(inv);
      add(v === 'eat1' ? 4 : 2); V.save.forme = Math.min(100, V.save.forme + 12); finish(inv, 'ok'); X.advance(v === 'eat1' ? 80 : 65, true);
      return X.toastV(`🍽️ Bon repas avec ${names.length > 1 ? 'tes potes' : first(yes[0])} · forme +12 %${v === 'eat1' ? (n > 1 ? ' · ils te remercient 🙏' : ' · ' + first(yes[0]) + ' te remercie 🙏') : ''}`);
    }
    if (v === 'menu') { add(2); finish(inv, 'ok'); return X.food(inv.place.split(':')[1]) }
    if (v === 'play') { add(4); finish(inv, 'ok'); return X.friendly(inv.place.split(':')[1], names) }
    if (v === 'shop') { add(3); finish(inv, 'ok'); if (sp) X.spotAct(sp); return }
    if (v === 'train') {
      yes.forEach(w => tel.amiAdd(w, 2 + Math.round(tel.perso(w).serieux * 3))); V.save.forme = Math.max(20, V.save.forme - 5);
      if (V.api.trainSim) V.api.trainSim(1); finish(inv, 'ok'); X.advance(60, true); return X.toastV('💪 Séance en plus avec tes coéquipiers · bonus match +2 % · forme −5 %');
    }
    if (v === 'entrer') {
      if (X.enterStade) X.enterStade();
      if (room() === 'stade' && V.me) {   // on entre ensemble : le joueur arrive directement là où sont ses amis (loge ou pelouse), pas à la sortie
        const a = anchor(inv); if (a) { frame(0); const G = V.outG.filter(g => g.inv === inv.id && g.P.g.visible).map(g => g.P.g.position), c = G.length ? { x: G.reduce((s, q) => s + q.x, 0) / G.length, z: G.reduce((s, q) => s + q.z, 0) / G.length } : a, spread = G.length ? Math.max(...G.map(q => Math.abs(q.x - c.x))) : 0;
          const d = Math.min(11, 5.5 + spread * 1.6), off = inv.place === 'stade:loge' ? { x: -d * .45, z: d * .89 } : { x: 0, z: d }; V.me.g.position.set(c.x + off.x, 0, c.z + off.z); lookAt(inv); V.me.g.rotation.y = V.yaw; if (V.cam) V.cam.position.set(V.me.g.position.x - Math.sin(V.yaw) * 8, 4, V.me.g.position.z - Math.cos(V.yaw) * 8); frame(0) }
      }
      setTimeout(() => { if (inv.so === 'met' && !V.panelEl && room() === 'stade') meet(inv) }, 400); return }
    if (v === 'verre') { if (!X.pay(15 * (n + 1), 'loge')) return meet(inv); add(4); finish(inv, 'ok'); X.advance(60, true); return X.toastV('🥂 Un verre en loge VIP avec tes coéquipiers · amitié +4') }
    if (v === 'entr') {
      if (V.save.forme < 25) { X.toastV('😮‍💨 Trop fatigué pour s\'entraîner : bois plutôt un verre'); return meet(inv) }
      const bonus = V.save.freeTr !== V.save.cal.d && ((V.api.career && V.api.career() || {}).boost || 0) < 1; V.save.freeTr = V.save.cal.d;
      yes.forEach(w => tel.amiAdd(w, 2 + Math.round(tel.perso(w).serieux * 3))); V.save.forme = Math.max(20, V.save.forme - 4);
      if (bonus && V.api.trainSim) V.api.trainSim(1); finish(inv, 'ok'); X.advance(45, true); return X.toastV(`⚽ Tirs, coups francs et jongles avec tes coéquipiers${bonus ? ' · bonus match +2 %' : ''} · forme −4 %`);
    }
    if (v === 'soiree') { if (!X.pay(20 * (n + 1), 'soirée')) return meet(inv); add(5); finish(inv, 'ok'); X.advance(150, true); return X.toastV('🍕🎮 Grosse soirée à la maison · amitié +5') }
    if (v === 'tv') { add(3); finish(inv, 'ok'); X.advance(110, true); return X.toastV('📺 Match regardé ensemble · amitié +3') }
    if (v === 'chat') { add(2); finish(inv, 'ok'); X.advance(30, true); return X.toastV('💬 Bonne discussion · amitié +2') }
    finish(inv, 'ok'); X.toastV(`👋 ${names.length > 1 ? 'Tes potes repartent' : first(yes[0]) + ' repart'} · à la prochaine !`);
  }
  function finish(inv, how, auto) {
    const tel = T(), yes = arrived(inv); if (inv.so === 'fin') return; inv.so = 'fin'; clear(inv.id);
    yes.forEach((w, i) => {
      if (how === 'parti') { tel.amiAdd(w, -2); tel.later(w, w, ['T\'es parti sans prévenir ? 😅', 'Tu t\'es barré d\'un coup, tout va bien ?'][hash(inv.id + w) % 2], 5 + i * 4) }
      else tel.later(w, w, ['Trop bien aujourd\'hui, à refaire 🔥', 'Merci pour l\'invit, c\'était cool 🙏', 'Grave sympa, on remet ça quand tu veux 😎', 'Top moment frérot 🤝'][hash(inv.id + w + 'm') % 4], 15 + i * 6);
    });
    if (how === 'parti' && !auto) X.toastV('👋 Tu es parti : tes amis rentrent chez eux (amitié −2)');
    X.save();
  }
  function miss(inv, auto) {
    const tel = T(), yes = yesOf(inv); inv.so = 'fin'; inv.rate = 1; clear(inv.id);
    for (const w of yes) {
      tel.amiAdd(w, -8); setMem(inv, w, m => { m.ok = false; m.lapin = true });
      tel.receive(w, w, [`On t'a attendu ${inv.place === 'home' ? 'devant chez toi' : 'à ' + inv.pn}… t'étais où ? 😒`, `Sérieux ? Je suis venu pour rien 😤`, `Tu m'as posé un lapin là… 😒`][hash(inv.id + w + 'r') % 3], false);
    }
    X.save();
    X.toastV(`😒 Tu n'es pas venu : ${yes.map(first).join(', ')} ${yes.length > 1 ? 'sont vexés' : 'est vexé'} (amitié −8)`);
  }
  return { tick, frame, near, reopen: inv => { if (inv && inv.so === 'met') meet(inv) }, clear: () => clear(), present, _late: late };
}
