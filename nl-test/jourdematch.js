// Alonek27 Football — JOUR DE MATCH (module séparé, chargé par ville.js)
// Appel du coach, réunion d'avant-match obligatoire, bus du club, vestiaire, discours, tunnel, match
// (titulaire ou remplaçant depuis le banc) + conséquences si un entraînement, la réunion, le bus ou le match est raté.
// Logique uniquement : aucune nouvelle 3D. Sauvegarde dans fc_vie (V.save.clubRel, V.save.msgs, V.save.presse, V.save.jd).
// Seules obligations du jeu : matchs + entraînements (+ réunion d'avant-match). La vie reste libre.

const COACHS = ['Laurent Merlin', 'Didier Valette', 'Marco Benedetti', 'Thomas Keller', 'Javier Ortega', 'Paul Garnier', 'Luis Romero', 'Erik Lund', 'Henri Castel', 'Bruno Ferrand'];
const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 };
const pick = (a, seed) => a[seed % a.length];

export function makeMatchDay(X) {
  // X : { V, panel, closePanel, toastV, hm, DOW, evKey, save, hud, salaryDay, eur, gpsStart, leave, cityOf, simNow }
  const V = X.V;
  const career = () => (V.api.career && V.api.career()) || null;
  const isJ = c => !!(c && c.mode === 'J');
  const coachName = c => pick(COACHS, hash(c ? c.club : 'club'));
  const myName = c => (c && c.me) || V.save.name || 'toi';
  const first = c => String(myName(c)).split(' ')[0];

  // ---------------------------------------------------------------- relation avec le club (humeur du coach, amendes)
  function rel() {
    const c = career(); let R = V.save.clubRel;
    if (!R || (c && R.club !== c.club)) R = V.save.clubRel = { club: c ? c.club : '', mood: 70, fines: 0, miss: { train: 0, reunion: 0, bus: 0, match: 0 }, ok: 0 };
    return R;
  }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function mood(d) { const R = rel(); R.mood = clamp(R.mood + d, 0, 100); X.save() }
  function fine(n, why) {
    const R = rel(); n = Math.round(n); R.fines += n; V.save.spent = (V.save.spent || 0) + n;
    if (!V.save.unlimited) V.save.money -= n; X.save(); X.hud();
    return `💸 Amende : <b>${X.eur(n)}</b> (${why})`;
  }
  function msg(txt, from) { const c = career(), k = V.save.cal; (V.save.msgs = V.save.msgs || []).unshift({ from: from || 'coach', n: from ? from : 'Coach ' + coachName(c), d: k.d, t: Math.floor(k.t), txt }); V.save.msgs.length = Math.min(V.save.msgs.length, 60); X.save() }
  function presse(txt) { const k = V.save.cal; (V.save.presse = V.save.presse || []).unshift({ d: k.d, t: Math.floor(k.t), txt }); V.save.presse.length = Math.min(V.save.presse.length, 40); X.save() }
  function benchOn(why) { const jd = V.save.jdBench; if (!jd) { const prev = V.api.setBench ? V.api.setBench(true) : null; V.save.jdBench = { prev: !!prev, why } } else jd.why = why; X.save() }
  function benchRestore() { const jd = V.save.jdBench; if (jd && V.api.setBench) V.api.setBench(jd.prev); V.save.jdBench = null; X.save() }
  const benched = c => !!(V.save.jdBench || (c && c.bench));

  // ---------------------------------------------------------------- où est le joueur ?
  function pos() { return V.driving && V.car ? { x: V.car.x, z: V.car.z } : V.me ? V.me.g.position : { x: 1e9, z: 1e9 } }
  function sameCity(c) { return !c || !c.city || c.city === V.save.city }
  function near(kind) { if (V.inside) return false; const c = career(); if (!sameCity(c)) return false; const sp = V.spots.find(s => s.kind === kind); if (!sp) return false; const p = pos(); return Math.hypot(p.x - sp.x, p.z - sp.z) < sp.r + 10 }
  const spot = kind => V.spots.find(s => s.kind === kind);

  // ---------------------------------------------------------------- les rendez-vous du jour de match (ajoutés à l'agenda)
  function addDay(ev, c) {
    if (!isJ(c)) return;
    const m = ev.find(e => e.k === 'match'); if (!m) return;
    const away = m.m && !m.m.home, cl = !!m.cl;
    ev.push({ k: 'appel', t: m.t - 600, ic: '📞', n: 'Appel du coach' },
      { k: 'reunion', t: m.t - 240, dur: 45, g: 20, ic: '📋', n: 'Réunion d\'avant-match (obligatoire)' },
      { k: 'bus', t: m.t - 150, g: 10, ic: cl && away ? '✈️' : '🚌', n: (cl && away ? 'Départ du club vers l\'aéroport' : 'Départ du bus du club') + ' (obligatoire)' });
  }
  const matchOf = d => { const evs = X.dayEvents(d); return evs.find(e => e.k === 'match') };

  // ---------------------------------------------------------------- appels / panneaux
  function coachCall(m) {
    const c = career(), R = rel(), cn = coachName(c), away = m.m && !m.m.home;
    const txt = `${R.mood < 40 ? 'J\'espère que tu as compris le message cette semaine. ' : 'Salut ' + first(c) + '. '}Ce soir on joue ${m.m && m.m.home ? 'à la maison contre' : 'chez'} <b>${m.m ? m.m.opp : 'l\'adversaire'}</b> (${X.hm(m.t)}). Réunion d'avant-match à <b>${X.hm(m.t - 240)}</b> au centre d'entraînement, ${away && m.cl ? 'départ pour l\'aéroport' : 'le bus part'} à <b>${X.hm(m.t - 150)}</b>. ${R.mood < 40 ? 'Pas une minute de retard.' : 'Sois à l\'heure.'}`;
    msg(txt.replace(/<\/?b>/g, ''));
    X.panel(`<h2>📞 Appel entrant · Coach ${cn}</h2><p>« ${txt} »</p><button class="big" data-v="ok">👍 Bien reçu, coach</button><button class="big sec" data-v="gps">🧭 GPS vers le centre d'entraînement</button>`,
      v => { X.closePanel(); if (v === 'gps') { const sp = spot('train'); if (sp) X.gpsStart(sp, sp.name) } });
  }
  function reminder(e, what) {
    const c = career(), sp = spot('train');
    X.panel(`<h2>📱 Message du coach ${coachName(c)}</h2><p>« ${what} »</p>${sameCity(c) ? '' : `<p>⚠️ Tu n'es pas dans la ville de ton club : prends le train ou l'avion (🧭 GPS → Gare / Aéroport).</p>`}<button class="big" data-v="gps">🧭 Y aller (GPS)</button><button class="big sec" data-v="x">OK</button>`,
      v => { X.closePanel(); if (v === 'gps' && sp) X.gpsStart(sp, sp.name) });
  }
  function reunionPanel(e, key, D) {
    const c = career(), m = matchOf(V.save.cal.d), R = rel(), cn = coachName(c), mates = (c && c.mates) || [];
    let benchWhy = null;
    if (R.mood < 35) { benchWhy = 'le coach n\'a plus confiance (humeur ' + R.mood + '/100)'; benchOn(benchWhy) }
    const bench = benched(c), why = benchWhy || (V.save.jdBench && V.save.jdBench.why) || (c && c.bench ? 'tes dernières notes sont trop basses' : '');
    const g = mates.filter(p => p.p === 'G')[0], att = mates.filter(p => p.p === 'A').slice(0, 2), mil = mates.filter(p => p.p === 'M').slice(0, 2);
    const plan = [g && `${g.n} dans les buts`, mil.length && `${mil.map(p => p.n).join(' et ')} au milieu`, att.length && `${att.map(p => p.n).join(' et ')} devant`].filter(Boolean).join(', ');
    const doneR = () => { X.closePanel(); D[key] = 'ok'; mood(+2); const k = V.save.cal; if (k.t < e.t + e.dur) k.t = e.t + e.dur; X.save(); X.hud(); X.toastV(`📋 Réunion terminée · 🚌 bus à ${X.hm(m ? m.t - 150 : 0)}`) };
    if (X.coachTalk) return X.coachTalk({ title: '📋 Réunion d\'avant-match', coach: cn, back: true, lines: [`Bon. Demain on joue ${m && m.m ? m.m.opp : 'un gros match'}${m && m.m && m.m.home ? ', à la maison' : ', chez eux'}.`, 'On a regardé leurs 3 derniers matchs : ils laissent beaucoup d\'espace dans le dos de leurs latéraux.', plan ? 'La compo : ' + plan + '.' : 'La compo sera affichée au vestiaire.', bench ? `${first(c)}, tu commences sur le banc${why ? ' : ' + why : ''}. Sois prêt à entrer.` : `${first(c)}, tu es titulaire. J'attends beaucoup de toi.`, `${m && m.cl && m.m && !m.m.home ? 'Départ pour l\'aéroport' : 'Départ du bus'} à ${X.hm(m ? m.t - 150 : 0)} devant le centre. Personne en retard.`] }, doneR);
    X.panel(`<h2>📋 Réunion d'avant-match</h2><p>Salle vidéo du centre · Coach <b>${cn}</b><br>Adversaire : <b>${m && m.m ? m.m.opp : '—'}</b> ${m && m.m && m.m.home ? '(à domicile)' : '(à l\'extérieur)'}</p>
      <p>« On a regardé leurs 3 derniers matchs : ils laissent beaucoup d'espace dans le dos de leurs latéraux. ${plan ? 'Composition : ' + plan + '. ' : ''}${bench ? `${first(c)}, tu commences sur le <b>banc</b>${why ? ' — ' + why : ''}. Sois prêt à entrer.` : `${first(c)}, tu es <b>titulaire</b>. J'attends beaucoup de toi.`} »</p>
      <p>${m && m.cl && m.m && !m.m.home ? '✈️ Départ pour l\'aéroport' : '🚌 Départ du bus'} à <b>${X.hm(m ? m.t - 150 : 0)}</b> devant le centre.</p><button class="big" data-v="ok">✅ Compris, coach</button>`,
      () => { X.closePanel(); D[key] = 'ok'; mood(+2); const k = V.save.cal; if (k.t < e.t + e.dur) k.t = e.t + e.dur; X.save(); X.hud(); X.toastV(`📋 Réunion terminée · 🚌 bus à ${X.hm(m ? m.t - 150 : 0)}`) });
  }
  function busPanel(e, key, D) {
    const m = matchOf(V.save.cal.d), away = m && m.m && !m.m.home, plane = !!(m && m.cl && away);
    X.panel(`<h2>${plane ? '✈️' : '🚌'} Le ${plane ? 'car vers l\'aéroport' : 'bus du club'} part à ${X.hm(e.t)}</h2><p>Tes coéquipiers montent, casques sur les oreilles. ${away ? `Direction le stade de <b>${m.m.opp}</b>.` : 'Direction le stade.'}</p>
      <button class="big" data-v="go">${plane ? '✈️ Monter dans le car du club (aéroport)' : '🚌 Monter dans le bus'}</button><button class="big sec" data-v="wait">Attendre encore un peu</button>`,
      v => { X.closePanel(); if (v === 'wait') { D[key + 'w'] = V.save.cal.t + 8; return } D[key] = 'ok'; mood(+1); V.save.jd = { mkey: X.evKey(V.save.cal.d, m), stage: 'route' }; X.save(); seq() });
  }

  // ---------------------------------------------------------------- la séquence : bus → arrivée → vestiaire → discours → tunnel → match
  function seq() {
    const jd = V.save.jd; if (!jd) return; const k = V.save.cal, m = matchOf(k.d);
    if (!m || X.evKey(k.d, m) !== jd.mkey) { V.save.jd = null; X.save(); return }
    const c = career(), away = m.m && !m.m.home, plane = !!(m.cl && away), C = X.cityOf(), pop = V.save.pop, all = (c && c.mates) || [], o = hash(jd.mkey) % 5, mates = all.filter(p => p.p !== 'G').slice(o).concat(all.filter(p => p.p !== 'G').slice(0, o));
    const stadeA = away ? `au stade de ${m.m.opp}` : `à ${(C && C.stade) || 'ton stade'}`;
    const step = (s, t) => { jd.stage = s; if (t != null && k.t < t) k.t = t; X.save(); X.hud(); seq() };
    if (jd.stage === 'route') {
      const fans = plane ? (pop >= 60 ? 'À l\'aéroport, des supporters sont venus vous encourager avant l\'embarquement 📣' : 'Embarquement au calme, entre coéquipiers.') : pop >= 70 ? 'Des centaines de supporters bordent la route, fumigènes et écharpes : ils scandent ton nom 🔥' : pop >= 45 ? 'Des supporters attendent le bus au bord de la route et tapent sur les vitres 📣' : 'Quelques supporters saluent le bus au passage.';
      X.panel(`<h2>${plane ? '✈️ Vol du club' : '🚌 Dans le bus du club'}</h2>
        <div style="position:relative;height:90px;overflow:hidden;margin:6px 0"><div class="jdveh" style="position:absolute;left:-25%;top:18px;font-size:58px;transition:left 2.6s ease-in-out">${plane ? '✈️' : '🚌'}</div><div style="position:absolute;bottom:10px;left:0;right:0;height:4px;background:repeating-linear-gradient(90deg,#999 0 18px,transparent 18px 30px)"></div></div>
        <p>${plane ? `L'avion du club décolle vers le stade de ${m.m.opp}. ` : ''}Survêtement du club, casque audio sur les oreilles. ${mates[0] ? `<b>${mates[0].n}</b> est assis à côté de toi. ` : ''}${fans}</p><button class="big" data-v="ok">Continuer</button>`,
        () => step('arrivee', m.t - 90));
      requestAnimationFrame(() => { const v = V.panelEl && V.panelEl.querySelector('.jdveh'); if (v) v.style.left = '100%' });
      return;
    }
    if (jd.stage === 'arrivee') {
      X.panel(`<h2>🏟️ Arrivée ${stadeA}</h2><p>${plane ? 'Atterrissage, puis le car du club vous dépose' : 'Le bus se gare'} devant l'entrée des joueurs. Flashs des photographes, caméras de la télé, ${away ? 'sifflets des supporters adverses' : 'les supporters chantent déjà'}. Tu descends en survêtement, casque sur la tête.</p><button class="big" data-v="ok">👕 Aller au vestiaire</button>`, () => step('vestiaire', m.t - 75));
      return;
    }
    if (jd.stage === 'vestiaire') {
      const bench = benched(c), num = (c && c.meNum) || 10, cn = coachName(c), R = rel();
      const ctx = m.cl ? 'C\'est la Ligue des champions. Ce genre de soirée, on s\'en souvient toute une vie.' : c && c.pos <= 3 ? 'On est en haut du classement : tout le monde veut nous battre.' : c && c.pos >= 15 ? 'On est dans le dur. Ce soir, il faut des guerriers.' : 'Chaque point compte.';
      const tone = R.mood < 40 ? 'Certains doivent encore me prouver qu\'ils méritent ce maillot.' : 'Je crois en ce groupe.';
      const sp = `${ctx} ${tone}`, plan2 = away ? 'Ici, ils vont pousser : on reste calmes, compacts, et on les punit en contre.' : 'Devant notre public, on impose notre jeu dès la première minute. Pressing haut, on ne les laisse pas respirer.';
      const meL = bench ? `${first(c)}, tu commences sur le banc. Reste chaud, je vais avoir besoin de toi en deuxième période.` : `${first(c)}, n°${num}, tu es titulaire. Je veux te voir prendre tes responsabilités.`;
      const after = v => { if (v === 'cri') { V.save.pop = Math.min(100, V.save.pop + 1); mood(+1); X.toastV('🔥 Le vestiaire s\'enflamme !') } step('tunnel', m.t - 5) };
      if (X.coachTalk) { X.coachTalk({ title: '👕 Vestiaire · discours d\'avant-match', coach: cn, lines: ['Asseyez-vous. Écoutez-moi bien.', sp, plan2, meL, 'Les coups de pied arrêtés : chacun prend son joueur, personne ne lâche.', 'On sort ensemble, on rentre ensemble. Allez !'], ask: 'Le coach te regarde. Tu fais quoi ?', choices: [['cri', '🔥 Prendre la parole'], ['calme', '🎧 Rester concentré']] }, after); return }
      X.panel(`<h2>👕 Vestiaire</h2><p>Ton maillot <b>n°${num}</b> floqué <b>${String(myName(c)).toUpperCase()}</b> est accroché à ta place. ${mates[1] ? `${mates[1].n} met ses protège-tibias à côté de toi. ` : ''}${bench ? '🪑 Tu commences sur le <b>banc</b>.' : '✅ Tu es <b>titulaire</b>.'}</p>
        <p><b>Discours du coach ${cn} :</b> « ${ctx} ${tone} ${away ? 'Ici, ils vont pousser : on reste calmes, compacts, et on les punit.' : 'Devant notre public, on impose notre jeu dès la première minute.'} Allez ! »</p>
        <button class="big" data-v="cri">🔥 Prendre la parole pour motiver l'équipe</button><button class="big sec" data-v="calme">🎧 Rester concentré</button>`,
        v => { if (v === 'cri') { V.save.pop = Math.min(100, V.save.pop + 1); mood(+1); X.toastV('🔥 Le vestiaire s\'enflamme !') } step('tunnel', m.t - 5) });
      return;
    }
    if (jd.stage === 'tunnel') {
      if (X.walkout && !jd.walked) { jd.walked = 1; X.save(); X.walkout(() => step('match', m.t)); return }
      X.panel(`<h2>🚇 Le tunnel</h2><p>Les deux équipes sont alignées, ${m.m && m.m.opp ? 'les joueurs de <b>' + m.m.opp + '</b> à côté de vous' : ''}. Les enfants d'escorte vous prennent la main. ${m.cl ? 'L\'hymne de la Ligue des champions résonne dans le stade 🎶' : 'Le bruit du stade résonne dans le couloir.'}</p><button class="big" data-v="ok">⚽ Entrer sur la pelouse</button>`, () => step('match', m.t));
      return;
    }
    if (jd.stage === 'match') {
      const bench = benched(c);
      X.panel(`<h2>⚽ Coup d'envoi · ${m.n}</h2><p>${bench ? '🪑 Tu es sur le <b>banc</b> : tu regardes le match depuis le banc de touche et tu entres à la 60e.' : '✅ Tu es titulaire.'}</p>
        ${bench ? `<button class="big" data-v="play">🪑 Regarder depuis le banc puis entrer (vrai match)</button><button class="big sec" data-v="sim">📋 Suivre le match depuis le banc (résumé)</button>` : `<button class="big" data-v="play">🎮 Jouer le match (vrai gameplay)</button><button class="big sec" data-v="sim">⏩ Simuler le match</button>`}`,
        v => {
          if (v !== 'play' && v !== 'sim') return; X.closePanel(); V.save.cal.done[jd.mkey] = 'ok'; V.save.jd = null; X.save();
          V.save.jdBench = null; X.save(); // le banc est déjà inscrit dans la carrière ; recalculé après le match
          if (v === 'play') { X.leave(); V.api.playCareer(); return }
          X.simNow(false, null, { onResult: r => benchTicker(r, m, bench, away) });
        });
      return;
    }
  }
  // match suivi depuis le banc / simulé : minutes qui défilent, buts, entrée en jeu à la 60e
  function benchTicker(r, m, bench, away) {
    const c = career(), ev = (r.ev || []).slice(), meN = myName(c);
    for (let i = 0; i < r.goals; i++) ev.push({ m: bench ? 61 + ((Math.random() * 28) | 0) : 5 + ((Math.random() * 84) | 0), mine: true, who: meN, me: true });
    // la liste des buts du club inclut déjà les miens dans r.mg : on retire des buts « génériques » du club pour ne pas compter double
    let extra = ev.filter(e => e.mine).length - r.mg; for (let i = ev.length - 1; i >= 0 && extra > 0; i--) if (ev[i].mine && !ev[i].me) { ev.splice(i, 1); extra-- }
    ev.sort((a, b) => a.m - b.m);
    const L = [], H = r.home ? (c ? c.short || c.club : 'Nous') : r.opp, A = r.home ? r.opp : (c ? c.short || c.club : 'Nous');
    let mg = 0, og = 0, min = 0, done = false;
    X.panel(`<h2>${bench ? '🪑 Sur le banc' : '📋 Le match'}</h2><div style="text-align:center;font:900 28px Barlow,Arial" class="jdsc"></div><div class="jdmin" style="text-align:center;opacity:.8"></div><p class="jdlog" style="max-height:220px;overflow:auto"></p><button class="big" data-v="skip">⏩ Passer à la fin</button>`,
      v => { if (v === 'skip') { min = 90; tick() } if (v === 'fin') { X.closePanel(); after() } });
    const P = V.panelEl, sc = () => r.home ? `${mg} – ${og}` : `${og} – ${mg}`;
    function tick() {
      if (done) return; if (!V.panelEl || V.panelEl !== P) { done = true; after(); return }
      while (ev.length && ev[0].m <= min) { const e = ev.shift(); if (e.mine) mg++; else og++; L.push(`${e.m}' ⚽ ${e.mine ? '<b>' + (e.who || (c && c.club)) + '</b>' : (e.who || r.opp)}${e.me ? ' (toi !)' : ''}`) }
      if (bench && min >= 60 && !L.some(x => /entres/.test(x))) L.push(r.played ? '60\' 🔁 Le coach te fait signe : <b>tu entres en jeu !</b>' : '60\' 🪑 Tu restes sur le banc.');
      P.querySelector('.jdsc').textContent = `${H} ${sc()} ${A}`; P.querySelector('.jdmin').textContent = min >= 90 ? 'Fin du match' : min + "'"; P.querySelector('.jdlog').innerHTML = L.join('<br>') || (bench ? 'Tu observes depuis le banc de touche…' : '');
      if (min >= 90) { done = true; mg = r.mg; og = r.og; P.querySelector('.jdsc').textContent = `${H} ${sc()} ${A}`; const b = P.querySelector('[data-v="skip"]'); b.dataset.v = 'fin'; b.textContent = 'Voir le résultat'; return }
      min = Math.min(90, min + 3); setTimeout(tick, 260);
    }
    tick();
    function after() {
      // retour en bus au centre (ou au stade si à domicile)
      const k = V.save.cal; if (k.t < m.t + 130) k.t = m.t + 130; const sp = !away && spot('club') || spot('train');
      if (sp && sameCity(c) && V.me && !V.driving && !V.inside) { V.me.g.position.set(sp.x, 0, sp.z + 3) }
      mood(r.played ? (r.mg > r.og ? 3 : 1) : 0); X.save(); X.hud();
      X.showSim([r], `${away ? (m.cl ? '✈️ Retour en avion puis en car au centre' : '🚌 Retour en bus au centre') : '🏟️ Fin du match'}${r.mg > r.og ? ' · le vestiaire chante 🎶' : ''}`);
      if (r.over || r.fired) setTimeout(() => X.endSeasonPrompt(r), 60);
    }
  }

  // arrivé au stade pendant le match : tu files te changer et tu entres en cours de match
  function lateMatch(m, key, D, min) {
    const c = career(), mi = Math.min(85, Math.max(11, min + 4));
    X.panel(`<h2>😬 Le match a déjà commencé</h2><p>${m.ic} <b>${m.n}</b> · on joue la <b>${Math.min(90, min)}e minute</b>.<br>Tu files au vestiaire te changer. Le coach ${coachName(c)} : « Tu entres à la ${mi}e. On en reparlera après. »</p><button class="big" data-v="play">⚽ Entrer en jeu à la ${mi}e (vrai match)</button><button class="big sec" data-v="x">Rester en tribune</button>`,
      v => { X.closePanel(); if (v !== 'play') { V.save.lateNo = key; X.save(); return } D[key] = 'ok'; V.save.jd = null; mood(-6); X.save(); X.leave(); V.api.playCareer({ late: mi }) });
  }
  // arrivée en retard au stade (bus raté, match à domicile)
  function latePanel(m) {
    const c = career();
    benchOn('arrivé en retard, bus raté');
    V.save.jd = { mkey: X.evKey(V.save.cal.d, m), stage: 'vestiaire' }; X.save();
    X.panel(`<h2>😬 Tu arrives en retard au stade</h2><p>Le bus est arrivé sans toi. Le coach ${coachName(c)} te regarde à peine : « Tu seras sur le banc. On en reparlera. »</p><button class="big" data-v="ok">👕 Filer au vestiaire</button>`, () => { X.closePanel(); seq() });
  }

  // ---------------------------------------------------------------- conséquences
  function missed(kind, m) {
    const c = career(), R = rel(), sal = X.salaryDay(), nm = myName(c), club = c ? c.club : 'son club';
    R.miss[kind] = (R.miss[kind] || 0) + 1;
    const T = {
      train: { f: sal, mo: -8, pr: `${nm} absent à l'entraînement : le staff ${/^[AEIOUYÉH]/i.test(club) ? 'de l\'' : 'de '}${club} agacé`, co: 'Tu n\'étais pas à l\'entraînement. C\'est inacceptable.' },
      reunion: { f: sal * 2, mo: -15, pr: `Absent à la causerie d'avant-match : ${nm} sanctionné par son coach`, co: 'Tu as raté la réunion. Tu commences sur le banc ce soir.' },
      bus: { f: sal, mo: -10, pr: `${nm} rate le bus du club (${club}) !`, co: m && m.m && m.m.home ? 'Le bus est parti sans toi. Rejoins le stade avant le coup d\'envoi, tu seras remplaçant.' : 'Le bus est parti sans toi. Tu ne joueras pas ce soir.' },
      match: { f: sal * 7, mo: -25, pr: `Scandale : ${nm} absent pour le match contre ${m && m.m ? m.m.opp : 'l\'adversaire'} — lourde amende`, co: 'Tu n\'es pas venu au match. Une semaine de salaire d\'amende, et tu vas devoir regagner ta place.' }
    }[kind];
    mood(T.mo); const fl = fine(T.f, { train: 'entraînement manqué', reunion: 'réunion manquée', bus: 'bus manqué', match: 'match manqué' }[kind]); msg(T.co); presse(T.pr);
    if (kind === 'reunion') benchOn('réunion d\'avant-match manquée');
    if (kind === 'match') V.save.pop = Math.max(0, V.save.pop - 5);
    X.save();
    return `<p>📞 <b>Coach ${coachName(c)}</b> : « ${T.co} »</p><p>${fl}<br>😠 Humeur du coach : <b>${R.mood}/100</b> (${T.mo})<br>📰 La presse : « ${T.pr} »</p>`;
  }
  function missedMatch(m, extraWhy) {
    const html = missed('match', m);
    X.simNow(false, null, { absent: true, onResult: r => { benchRestore(); X.panel(`<h2>❌ Match manqué</h2>${extraWhy ? `<p>${extraWhy}</p>` : ''}${html}<p>Résultat sans toi : ${X.simLine(r)}</p><button class="big" data-v="x">OK</button>`, () => { X.closePanel(); if (r.over || r.fired) X.endSeasonPrompt(r) }) } });
  }

  // ---------------------------------------------------------------- appelé par checkEvents (chaque image) ; renvoie true si l'événement est géré ici
  function check(e, key, auto, D) {
    const c = career(), k = V.save.cal;
    if (!isJ(c)) return false;
    if (e.k === 'appel') { if (k.t >= e.t && !D[key]) { D[key] = 'ok'; if (auto) msg(`Ce soir match. Réunion à ${X.hm(e.t + 360)}, bus à ${X.hm(e.t + 450)}.`); else if (!V.panelEl) coachCall(matchOf(k.d)); else D[key] = null } return true }
    if (e.k === 'reunion') {
      if (D[key]) return true;
      if (auto) { if (k.t >= e.t) { D[key] = 'ok'; mood(+1) } return true }
      if (V.panelEl) return true;
      if (k.t >= e.t - 60 && k.t < e.t - 30 && !D[key + 'r'] && !near('train')) { D[key + 'r'] = 1; reminder(e, `Réunion d'avant-match à ${X.hm(e.t)} au centre d'entraînement. Je compte sur toi.`); return true }
      if (k.t >= e.t - 30 && k.t < e.t + e.g && near('train')) { reunionPanel(e, key, D); return true }
      if (k.t >= e.t + e.g) { D[key] = 'miss'; X.panel(`<h2>📋 Réunion d'avant-match manquée</h2>${missed('reunion', matchOf(k.d))}<button class="big" data-v="gps">🧭 Aller au centre pour le bus (${X.hm(e.t + 90)})</button><button class="big sec" data-v="x">OK</button>`, v => { X.closePanel(); const sp = spot('train'); if (v === 'gps' && sp) X.gpsStart(sp, sp.name) }) }
      return true;
    }
    if (e.k === 'bus') {
      if (D[key]) return true;
      if (auto) { if (k.t >= e.t) D[key] = 'ok'; return true }
      if (V.panelEl) return true;
      if (k.t >= e.t - 30 && k.t < e.t - 20 && !D[key + 'r'] && !near('train')) { D[key + 'r'] = 1; reminder(e, `Le bus part à ${X.hm(e.t)} devant le centre d'entraînement. Ne le rate pas.`); return true }
      if (k.t >= e.t - 30 && k.t < e.t + e.g && near('train') && !(D[key + 'w'] > k.t)) { busPanel(e, key, D); return true }
      if (k.t >= e.t + e.g) {
        D[key] = 'miss'; const m = matchOf(k.d), mk = m && X.evKey(k.d, m);
        if (m && m.m && m.m.home) { V.save.jdLate = mk; X.save(); const sp = spot('club'); X.panel(`<h2>🚌 Le bus est parti sans toi !</h2>${missed('bus', m)}<p>Rejoins <b>${sp ? sp.name : 'le stade'}</b> avant ${X.hm(m.t + 10)} : tu seras remplaçant.</p><button class="big" data-v="gps">🧭 Foncer au stade</button><button class="big sec" data-v="x">OK</button>`, v => { X.closePanel(); if (v === 'gps' && sp) X.gpsStart(sp, sp.name) }) }
        else if (m) { D[mk] = 'ok'; const R = rel(); R.miss.bus = (R.miss.bus || 0) + 1; missedMatch(m, '🚌 Le bus est parti sans toi pour le match à l\'extérieur : tu ne joues pas ce soir.') }
      }
      return true;
    }
    if (e.k === 'match') {
      if (D[key] === 'ok') return true;
      if (auto) return false; // simulation automatique : comportement normal
      const jd = V.save.jd;
      if (jd && jd.mkey === key) { if (!V.panelEl) seq(); return true }
      if (V.panelEl) return true;
      if (V.save.jdLate === key && k.t < e.t + 10 && near('club')) { V.save.jdLate = null; latePanel(e); return true }
      if (k.t >= e.t + 95) { D[key] = 'ok'; V.save.jdLate = null; X.save(); missedMatch(e, null) }
      else if (k.t >= e.t + 10 && V.save.lateNo !== key && (near('club') || (V.inside && V.room && V.room.id === 'stade'))) { lateMatch(e, key, D, Math.round(k.t - e.t)) }
      return true;
    }
    return false;
  }
  // entraînement manqué / fait (appelé par ville.js)
  function trainMissed() { const c = career(); if (!isJ(c)) return ''; return missed('train') }
  function trainDone() { if (isJ(career())) mood(+3) }

  // le joueur parle au stade / au centre pendant un jour de match
  function clubSpot() {
    const c = career(), k = V.save.cal, D = k.done || {}; if (!isJ(c)) return false;
    const m = matchOf(k.d); if (!m || D[X.evKey(k.d, m)] === 'ok' || k.t >= m.t + 10) return false;
    if (V.save.jdLate === X.evKey(k.d, m)) { V.save.jdLate = null; latePanel(m); return true }
    X.panel(`<h2>🏟️ Jour de match</h2><p>${m.ic} <b>${m.n}</b> à ${X.hm(m.t)}.<br>Le jour de match, tout part du centre d'entraînement : réunion à <b>${X.hm(m.t - 240)}</b>, bus à <b>${X.hm(m.t - 150)}</b>.</p><button class="big" data-v="gps">🧭 GPS vers le centre d'entraînement</button><button class="big sec" data-v="x">OK</button>`,
      v => { X.closePanel(); const sp = spot('train'); if (v === 'gps' && sp) X.gpsStart(sp, sp.name) });
    return true;
  }
  function trainSpot() {
    const c = career(), k = V.save.cal, D = k.done || {}; if (!isJ(c)) return false;
    for (const e of X.dayEvents(k.d)) {
      const key = X.evKey(k.d, e); if (D[key]) continue;
      if (e.k === 'reunion' && k.t >= e.t - 30 && k.t < e.t + e.g) { reunionPanel(e, key, D); return true }
      if (e.k === 'bus' && k.t >= e.t - 30 && k.t < e.t + e.g) { busPanel(e, key, D); return true }
    }
    return false;
  }

  // ---------------------------------------------------------------- onglet « Club » du téléphone
  function tab() {
    const c = career(); if (!c) return '<p>Pas de carrière en cours.</p>';
    if (!isJ(c)) return `<p>⚽ <b>${c.club}</b> · tu es l'entraîneur : pas de réunion ni de bus à respecter (ces obligations concernent la carrière joueur).</p>`;
    const R = rel(), msgs = (V.save.msgs || []).slice(0, 8), pr = (V.save.presse || []).slice(0, 6), col = R.mood >= 60 ? '#5be37d' : R.mood >= 35 ? '#ffd34d' : '#ff5b5b';
    const when = x => `${x.d === V.save.cal.d ? 'auj.' : X.DOW[x.d % 7].slice(0, 3)} ${X.hm(x.t)}`;
    return `<p>⚽ <b>${c.club}</b> · Coach <b>${coachName(c)}</b>${isJ(c) ? '' : ' (mode entraîneur : pas de réunion ni de bus)'}</p>
      <p>Humeur du coach : <b>${R.mood}/100</b><span style="display:block;height:8px;border-radius:6px;background:#ffffff22;margin-top:4px"><i style="display:block;height:100%;width:${R.mood}%;background:${col};border-radius:6px"></i></span>
      ${benched(c) ? '🪑 Tu es actuellement <b>remplaçant</b>' + (V.save.jdBench ? ' (' + V.save.jdBench.why + ')' : '') : '✅ Tu es titulaire'}<br>💸 Amendes payées : <b>${X.eur(R.fines)}</b><br>Absences : entraînement ${R.miss.train || 0} · réunion ${R.miss.reunion || 0} · bus ${R.miss.bus || 0} · match ${R.miss.match || 0}</p>
      <p><small>Obligations : les entraînements, et le jour de match la réunion d'avant-match + le bus du club. Le reste de ta vie est libre.</small></p>
      <h3 style="margin:10px 0 4px">💬 Messages du coach</h3><p>${msgs.map(x => `<small>${when(x)}</small> · ${x.txt}`).join('<br>') || 'Aucun message.'}</p>
      <h3 style="margin:10px 0 4px">📰 Presse</h3><p>${pr.map(x => `<small>${when(x)}</small> · « ${x.txt} »`).join('<br>') || 'Rien dans la presse pour l\'instant.'}</p>`;
  }

  function newDay() { V.save.jd = null; V.save.jdLate = null; V.save.jdBench = null }
  return { coachName: () => coachName(career()), newDay, addDay, check, trainMissed, trainDone, clubSpot, trainSpot, tab, seq, rel, _missed: missed };
}
