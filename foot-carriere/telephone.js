// Alonek27 Football — TÉLÉPHONE (module séparé, chargé par ville.js)
// Messagerie persistante, contacts (vrais coéquipiers du club, coach, agent, potes, famille), appels,
// invitations (lieu / heure / participants) avec réponses selon l'emploi du temps et la personnalité, groupes, mémoire.
// Logique uniquement : aucune 3D. Sauvegarde dans fc_vie : V.save.tel = { conv, groups, inv, pend, ami, unread, mem }.

const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const BUSY = { train: 'à l\'entraînement', recup: 'en récupération au centre', presse: 'en conférence de presse', reunion: 'en réunion d\'avant-match', bus: 'dans le bus du club', match: 'en match' };

export function makePhone(X) {
  // X : { V, panel, closePanel, toastV, hm, DOW, save, hud, dayEvents, gpsStart, leave, coachName, phone }
  const V = X.V;
  const career = () => (V.api.career && V.api.career()) || null;
  function st() {
    const s = V.save.tel = V.save.tel || {};
    s.conv = s.conv || {}; s.groups = s.groups || []; s.inv = s.inv || []; s.pend = s.pend || []; s.ami = s.ami || {}; s.unread = s.unread || {}; s.mem = s.mem || {};
    return s;
  }
  const now = () => ({ d: V.save.cal.d, t: Math.floor(V.save.cal.t) });
  const abs = (d, t) => d * 1440 + t;

  // ---------------------------------------------------------------- contacts
  function contacts() {
    const c = career(), L = [];
    if (c) {
      if (c.mode === 'J') L.push({ id: 'coach', n: 'Coach ' + X.coachName(), k: 'coach', ic: '🧢', sub: c.club });
      L.push({ id: 'agent', n: 'Ton agent', k: 'agent', ic: '💼', sub: 'transferts, contrats' });
      for (const m of c.mates || []) L.push({ id: 'm:' + m.n, n: m.n, k: 'mate', ic: '⚽', sub: `${{ G: 'Gardien', D: 'Défenseur', M: 'Milieu', A: 'Attaquant' }[m.p] || ''}${m.num ? ' · n°' + m.num : ''} · ${c.short || c.club}` });
    }
    for (const f of V.save.friends || []) L.push({ id: 'f:' + f.n, n: f.n, k: 'pote', ic: '🤝', sub: 'pote' });
    const R = V.save.rel; if (R && R.lvl >= 1) L.push({ id: 'r:' + R.n, n: R.n, k: 'love', ic: '💗', sub: R.lvl >= 4 ? 'ta femme' : R.lvl >= 3 ? 'ta compagne' : 'rencontre' });
    return L;
  }
  const byId = id => contacts().find(x => x.id === id) || (id.startsWith('g:') ? null : { id, n: id.replace(/^[a-z]+:/, ''), k: 'pote', ic: '👤', sub: '' });
  const group = id => st().groups.find(g => 'g:' + g.id === id);
  // personnalité stable par contact (déterministe)
  function perso(id) {
    const h = hash(id), f = s => ((h >>> s) % 100) / 100;
    const P = { soc: f(0), fete: f(7), serieux: f(14), humour: f(21) };
    if (id === 'coach') { P.soc = .1; P.fete = 0; P.serieux = 1 } if (id === 'agent') { P.soc = .5; P.serieux = .8 }
    return P;
  }
  const ami = id => st().ami[id] != null ? st().ami[id] : (id.startsWith('r:') ? 70 : id.startsWith('f:') ? 55 : id.startsWith('m:') ? 40 : 30);
  function amiAdd(id, d) { st().ami[id] = Math.max(0, Math.min(100, ami(id) + d)) }
  const first = n => String(n || '').replace(/^Coach /, '').split(' ')[0];

  // ---------------------------------------------------------------- messages
  function push(cid, m) { const s = st(); const a = s.conv[cid] = s.conv[cid] || []; a.push(Object.assign(now(), m)); if (a.length > 80) a.splice(0, a.length - 80); X.save() }
  function receive(cid, from, txt, notify) {
    push(cid, { from, txt });
    if (V.tel && V.tel.open === cid) return;
    const s = st(); s.unread[cid] = (s.unread[cid] || 0) + 1; X.save(); badge();
    if (notify !== false) X.toastV(`💬 ${esc(first(byId(from) ? byId(from).n : from))} : ${esc(String(txt).slice(0, 60))}`);
  }
  function badge() { if (!V.root) return; const n = Object.values(st().unread).reduce((a, b) => a + b, 0), b = V.root.querySelector('.vphone'); if (b) b.textContent = n ? '📱' + n : '📱' }
  const later = (cid, from, txt, min) => { const T = abs(V.save.cal.d, V.save.cal.t) + min; st().pend.push({ cid, from, txt, at: T }); X.save() };

  // ---------------------------------------------------------------- emploi du temps : est-il libre à (d, t) ?
  function busy(id, d, t) {
    const c = career(), dt = abs(d, t);
    if (id.startsWith('m:') || id === 'coach') {
      for (const e of X.dayEvents(d)) {
        if (!BUSY[e.k]) continue; const a = abs(d, e.t) - 30, b = abs(d, e.t) + (e.dur || (e.k === 'match' ? 150 : 60));
        if (dt >= a && dt < b) return BUSY[e.k];
      }
      // veille de match / jour de match avant le coup d'envoi : les joueurs sérieux ne sortent pas tard
      const nx = X.dayEvents(d + (t >= 1080 ? 1 : 0)).find(e => e.k === 'match'), late = t >= 1290 || t < 300;
      if (nx && late && perso(id).serieux > .35) return 'concentré pour le match de demain';
      const today = X.dayEvents(d).find(e => e.k === 'match'); if (today && t < today.t && t > today.t - 600) return 'concentré, c\'est jour de match';
      if (id === 'coach') return null;
    }
    if (id === 'agent') return t < 540 || t > 1260 ? 'injoignable à cette heure' : null;
    const h = hash(id + ':' + d + ':' + Math.floor(t / 120));
    if (t < 420 && h % 3) return 'en train de dormir';
    if (!id.startsWith('m:') && h % 100 < 18) return ['au travail', 'chez sa famille', 'en voyage', 'déjà pris ce soir-là'][h % 4];
    return null;
  }

  // ---------------------------------------------------------------- réponses aux messages (mémoire + contexte + personnalité)
  function reply(cid, who, txt) {
    const c = career(), P = perso(who), C = byId(who) || { k: 'pote' }, t = (txt || '').toLowerCase(), mem = st().mem[who] || [];
    const yo = P.humour > .6 ? '😂 ' : '', me = first(V.save.name || (c && c.me));
    if (who === 'coach') {
      if (/titul|banc|jouer|compo/.test(t)) return c && c.bench ? 'Pour l\'instant tu es sur le banc. Montre-moi à l\'entraînement que tu mérites ta place.' : 'Tu es dans mes plans. Continue comme ça.';
      if (/retard|absent|malade/.test(t)) return 'Préviens le staff médical. Les règles sont les mêmes pour tout le monde.';
      if (/merci|désolé|pardon/.test(t)) return 'C\'est noté. Les actes comptent plus que les mots.';
      return 'Concentre-toi sur le terrain. On se voit à l\'entraînement.';
    }
    if (who === 'agent') {
      if (/offre|transf|club|contrat|salaire/.test(t)) return 'Plusieurs clubs se renseignent. Ouvre le mercato (📋 Carrière) et je négocie pour toi.';
      return 'Je m\'occupe de tout, toi tu marques des buts 💼';
    }
    if (/salut|ça va|ca va|yo|wesh|bonjour|cc|coucou/.test(t)) {
      const lp = mem.filter(x => x.inv && x.yes).pop(); if (lp && lp.lapin) return `Salut… Tu m'as posé un lapin pour ${lp.what} 😒 La prochaine fois préviens !`;
      const m = mem.filter(x => x.ok).pop();
      return (m ? `${yo}Ça va et toi ? Encore merci pour ${m.what} ` : `${yo}Ça va bien ${me} ! Et toi ? `) + (C.k === 'mate' && c && c.next ? `Prêt pour ${c.next} ?` : '');
    }
    if (/match|but|gagn|perdu|victoire|défaite/.test(t)) return C.k === 'mate' ? (c && c.next ? `On doit tout donner contre ${c.next.split(' - ').filter(x => x !== c.short).join('') || 'eux'} 💪` : 'Belle saison, on lâche rien 💪') : 'Je regarderai ton match, marque-nous un but ⚽';
    if (/entra|séance|seance/.test(t)) { const b = busy(who, V.save.cal.d, V.save.cal.t + 60); return b ? `Là je suis ${b}, on se capte après.` : 'Grave, on se fait une séance en plus quand tu veux 💪' }
    if (/soir|sort|resto|dîner|diner|manger|bouffe|fête|fete|boîte|verre/.test(t)) return P.fete > .5 ? 'Toujours chaud 🔥 Envoie une invitation (📅) avec le lieu et l\'heure !' : 'Pourquoi pas, envoie-moi une invitation avec l\'heure 📅';
    if (/merci/.test(t)) return 'Avec plaisir frérot 🤝';
    return [`${yo}Grave 😄`, 'Ah ouais ? Raconte !', 'Haha t\'es fou 😂', 'Ok ça marche 👍', 'Je te dis ça plus tard, là je suis occupé.'][hash(t + who) % 5];
  }

  // ---------------------------------------------------------------- invitations
  function places() {
    const L = [{ id: 'home', n: 'Chez toi', ic: '🏠' }];
    for (const s of V.spots || []) {
      if (s.kind === 'food') L.push({ id: 'food:' + s.food, n: s.name, ic: '🍽️' });
      if (s.kind === 'match') L.push({ id: 'match:' + s.fmt, n: s.name, ic: '⚽' });
      if (s.kind === 'shop') L.push({ id: 'shop:' + s.shop, n: s.name, ic: '🛍️' });
      if (s.kind === 'train') L.push({ id: 'train', n: 'Centre d\'entraînement (séance en plus)', ic: '🏃' });
    }
    const c = career(), cs = (V.spots || []).find(s => s.kind === 'club');
    if (c && c.mode === 'J' && cs && (!c.city || c.city === V.save.city)) { L.splice(1, 0, { id: 'stade:loge', n: 'Loge VIP du stade', ic: '🥂' }, { id: 'stade:pelouse', n: 'Pelouse du stade', ic: '🏟️' }) }
    return L.filter((p, i) => L.findIndex(q => q.id === p.id) === i && !/IMMO|SUPERMARCH|PHONE STORE|PHARMA/i.test(p.n));
  }
  const placeSpot = id => id === 'home' ? null : (V.spots || []).find(s => (id.startsWith('stade:') && s.kind === 'club') || (id === 'train' && s.kind === 'train') || ('food:' + s.food === id) || ('match:' + s.fmt === id && s.kind === 'match') || ('shop:' + s.shop === id && s.kind === 'shop'));
  function slots() {
    const k = V.save.cal, d = k.d, t = k.t, L = [];
    const add = (dd, tt, n) => { if (abs(dd, tt) > abs(d, t) + 20) L.push({ d: dd, t: tt, n }) };
    add(d, Math.ceil((t + 60) / 15) * 15, 'Dans 1 h (' + X.hm(Math.ceil((t + 60) / 15) * 15) + ')');
    add(d, 1230, 'Ce soir 20h30'); add(d, 1320, 'Ce soir 22h00');
    add(d + 1, 780, 'Demain 13h00'); add(d + 1, 1230, 'Demain 20h30'); add(d + 2, 780, X.DOW[(d + 2) % 7] + ' 13h00');
    return L.filter(x => x.t < 1440);
  }
  function invite(pre, placeId) {
    const D = V.tel.draft = { who: pre ? pre.slice() : [], place: placeId ? places().find(p => p.id === placeId) || null : null, slot: null }; invStep(D);
  }
  function invStep(D) {
    if (!D.place) {
      return X.panel(`<h2>📅 Nouvelle invitation · 1/3</h2><p>Où ?</p><div class="grid">${places().map(p => `<button class="it" data-v="p:${esc(p.id)}">${p.ic} ${esc(p.n)}</button>`).join('')}</div><button class="big sec" data-v="x">Annuler</button>`,
        v => { if (v === 'x') return back(); if (v.startsWith('p:')) { D.place = places().find(p => p.id === v.slice(2)); invStep(D) } });
    }
    if (!D.slot) {
      const S = slots();
      return X.panel(`<h2>📅 Nouvelle invitation · 2/3</h2><p>${D.place.ic} ${esc(D.place.n)} · Quand ?</p><div class="grid">${S.map((s, i) => `<button class="it" data-v="s:${i}">🕒 ${s.n}</button>`).join('')}</div><button class="big sec" data-v="x">Annuler</button>`,
        v => { if (v === 'x') return back(); if (v.startsWith('s:')) { D.slot = S[+v.slice(2)]; invStep(D) } });
    }
    const L = contacts().filter(c => c.id !== 'agent'), G = st().groups;
    X.panel(`<h2>📅 Nouvelle invitation · 3/3</h2><p>${D.place.ic} <b>${esc(D.place.n)}</b> · ${X.DOW[D.slot.d % 7]} ${X.hm(D.slot.t)}<br>Qui invites-tu ? <b>${D.who.length}</b> sélectionné${D.who.length > 1 ? 's' : ''}</p>
      ${G.length ? `<p>${G.map(g => `<button class="it" style="display:inline-block;margin:2px" data-v="g:${g.id}">👥 ${esc(g.n)}</button>`).join('')}</p>` : ''}
      <div style="max-height:300px;overflow:auto">${L.map(c => `<button class="it ${D.who.includes(c.id) ? 'on' : ''}" style="display:block;width:100%;text-align:left;margin:3px 0" data-v="c:${esc(c.id)}">${D.who.includes(c.id) ? '☑️' : '⬜'} ${c.ic} ${esc(c.n)} <small style="opacity:.7">${esc(c.sub)}</small></button>`).join('')}</div>
      <button class="big" data-v="send" ${D.who.length ? '' : 'disabled'}>📨 Envoyer l'invitation</button><button class="big sec" data-v="x">Annuler</button>`,
      v => {
        if (v === 'x') return back();
        if (v.startsWith('c:')) { const id = v.slice(2), i = D.who.indexOf(id); if (i >= 0) D.who.splice(i, 1); else D.who.push(id); return invStep(D) }
        if (v.startsWith('g:')) { const g = G.find(x => String(x.id) === v.slice(2)); if (g) for (const id of g.m) if (!D.who.includes(id)) D.who.push(id); return invStep(D) }
        if (v === 'send' && D.who.length) sendInvite(D);
      });
  }
  function sendInvite(D) {
    const s = st(), id = Date.now().toString(36) + (hash(Math.random()) % 999), inv = { id, place: D.place.id, pn: D.place.n, d: D.slot.d, t: D.slot.t, who: D.who.slice(), rep: {}, st: 'att', so: 'wait', city: V.save.city };
    s.inv.unshift(inv); if (s.inv.length > 30) s.inv.length = 30;
    const when = `${D.slot.d === V.save.cal.d ? 'aujourd\'hui' : X.DOW[D.slot.d % 7]} à ${X.hm(D.slot.t)}`, txt = `📅 Invitation : ${D.place.ic} ${D.place.n}, ${when}. Tu viens ?`;
    for (const w of inv.who) {
      push(w, { from: 'me', txt, inv: id });
      const b = busy(w, inv.d, inv.t), P = perso(w), late = inv.t >= 1290;
      let p = .3 + .45 * P.soc + .25 * ami(w) / 100 - (late ? .35 * P.serieux : 0) + (/^food|home/.test(inv.place) ? .1 * P.fete : 0) + (inv.place === 'train' ? .3 * P.serieux - .1 : 0);
      if (w === 'coach') p = ami(w) > 80 ? .3 : .05;
      const yes = !b && (hash(id + w) % 1000) / 1000 < p;
      const r = b ? `Désolé, ${b} à ce moment-là 😕` : yes ? ['Grave, j\'arrive ! 🔥', 'Avec plaisir, à tout à l\'heure 👍', 'Ok je serai là 😎', 'Carrément, réserve pour moi aussi !'][hash(w + id) % 4] : w === 'coach' ? 'Merci, mais je garde mes distances avec les joueurs en dehors du club.' : ['Pas cette fois, je suis crevé 😴', 'Je peux pas, désolé. Une prochaine !', 'Bof, pas trop chaud là…'][hash(id + w) % 3];
      inv.rep[w] = { r: yes ? 'oui' : 'non', at: abs(V.save.cal.d, V.save.cal.t) + 4 + hash(w + id + 'd') % 35, txt: r };
      later(w, w, r, inv.rep[w].at - abs(V.save.cal.d, V.save.cal.t)); s.pend[s.pend.length - 1].inv = id;
      (s.mem[w] = s.mem[w] || []).push({ d: inv.d, what: `la sortie (${D.place.n})`, ok: false, inv: id, yes }); if (s.mem[w].length > 10) s.mem[w].shift();
    }
    X.save(); X.toastV('📨 Invitation envoyée · les réponses arrivent dans les minutes qui viennent'); V.tab = 'messages'; back();
  }

  // ---------------------------------------------------------------- tick (temps de jeu) : réponses différées + rappels de rendez-vous
  function tick(auto) {
    const s = st(), T = abs(V.save.cal.d, V.save.cal.t);
    if (s.pend.length) {
      const due = s.pend.filter(p => p.at <= T); s.pend = s.pend.filter(p => p.at > T);
      for (const p of due) {
        receive(p.cid, p.from, p.txt, !auto);
        if (p.inv) { const inv = s.inv.find(x => x.id === p.inv); if (inv && inv.rep[p.from]) { inv.rep[p.from].ok = 1; if (inv.rep[p.from].r === 'oui') amiAdd(p.from, 2) } }
      }
      if (due.length) X.save();
    }
    for (const inv of s.inv) {
      if (inv.st === 'att' && T >= abs(inv.d, inv.t) - 30) {
        inv.st = 'rappel'; X.save(); const yes = inv.who.filter(w => inv.rep[w] && inv.rep[w].r === 'oui');
        if (!auto && yes.length && !V.panelEl) {
          const sp = placeSpot(inv.place);
          X.panel(`<h2>⏰ Rendez-vous dans 30 min</h2><p>${esc(inv.pn)} à <b>${X.hm(inv.t)}</b> avec ${yes.map(w => '<b>' + esc(byId(w) ? byId(w).n : w) + '</b>').join(', ')}.</p>${sp || inv.place === 'home' ? '<button class="big" data-v="gps">🧭 Y aller</button>' : ''}<button class="big sec" data-v="x">OK</button>`,
            v => { X.closePanel(); if (v === 'gps') { if (sp) X.gpsStart(sp, sp.name); else X.toastV('🏠 Bouton maison en haut pour rentrer') } });
        }
      }
      if (inv.st !== 'fini' && T >= abs(inv.d, inv.t) + 180) { inv.st = 'fini'; for (const w of inv.who) for (const m of s.mem[w] || []) if (m.inv === inv.id && m.yes && !inv.so) m.ok = true; X.save() }
    }
  }

  // ---------------------------------------------------------------- écrans
  function back() { V.tel.open = null; X.phone() }
  function lastOf(cid) { const a = st().conv[cid]; return a && a.length ? a[a.length - 1] : null }
  function messagesTab() {
    const s = st(), ids = Object.keys(s.conv).filter(id => s.conv[id].length).sort((a, b) => { const x = lastOf(a), y = lastOf(b); return abs(y.d, y.t) - abs(x.d, x.t) });
    const name = id => id.startsWith('g:') ? (group(id) ? '👥 ' + group(id).n : 'Groupe') : ((byId(id) || {}).ic || '👤') + ' ' + (byId(id) || { n: id }).n;
    const invs = s.inv.filter(i => i.st !== 'fini' && i.so !== 'fin').slice(0, 4);
    return `<div class="grid"><button class="it" data-v="tel:new">✏️ Nouveau message</button><button class="it" data-v="tel:inv">📅 Inviter (lieu, heure)</button><button class="it" data-v="tel:grp">👥 Créer un groupe</button></div>
      ${invs.length ? `<h3 style="margin:10px 0 4px">📅 Invitations en cours</h3><p>${invs.map(i => `${esc(i.pn)} · ${X.DOW[i.d % 7].slice(0, 3)} ${X.hm(i.t)} · ${i.who.map(w => { const r = i.rep[w]; return `${esc(first((byId(w) || { n: w }).n))} ${!r || !r.ok ? '⏳' : r.r === 'oui' ? '✅' : '❌'}` }).join(', ')}${i.so === 'live' ? ' · 🟢 <b>ils t\'attendent !</b>' : i.so === 'met' ? ' · 🎉 en cours' : ''}`).join('<br>')}</p>` : ''}
      <h3 style="margin:10px 0 4px">💬 Conversations</h3>${ids.length ? ids.map(id => { const l = lastOf(id), u = s.unread[id]; return `<button class="it" style="display:block;width:100%;text-align:left;margin:3px 0" data-v="tel:c:${esc(id)}">${esc(name(id))}${u ? ` <b style="background:#ff3b30;border-radius:9px;padding:0 6px">${u}</b>` : ''}<br><small style="opacity:.7">${l.from === 'me' ? 'Toi : ' : ''}${esc(String(l.txt).slice(0, 48))}</small></button>` }).join('') : '<p>Aucune conversation. Écris à un coéquipier ou à un pote !</p>'}`;
  }
  function contactsTab() {
    const L = contacts(), G = st().groups;
    return `${G.length ? `<h3 style="margin:6px 0 4px">👥 Groupes</h3>${G.map(g => `<button class="it" style="display:block;width:100%;text-align:left;margin:3px 0" data-v="tel:c:g:${g.id}">👥 ${esc(g.n)} <small style="opacity:.7">${g.m.length} membres</small></button>`).join('')}` : ''}
      <h3 style="margin:10px 0 4px">📇 Contacts (${L.length})</h3>${L.length ? L.map(c => `<button class="it" style="display:block;width:100%;text-align:left;margin:3px 0" data-v="tel:c:${esc(c.id)}">${c.ic} ${esc(c.n)} <small style="opacity:.7">${esc(c.sub)} · amitié ${ami(c.id)}</small></button>`).join('') : '<p>Pas encore de contacts : lance ta carrière, et parle aux gens dans la rue pour te faire des potes.</p>'}`;
  }
  function convo(cid) {
    V.tel.open = cid; const s = st(); s.unread[cid] = 0; X.save(); badge();
    const g = cid.startsWith('g:') ? group(cid) : null, C = g ? null : byId(cid), a = s.conv[cid] || [];
    const title = g ? '👥 ' + g.n : C.ic + ' ' + C.n;
    const bub = m => { if (m.from === 'sys') return `<div style="text-align:center;opacity:.65;font-size:13px;margin:4px 0">${esc(m.txt)} · ${X.hm(m.t)}</div>`; const mine = m.from === 'me', who = !mine && g ? `<small style="opacity:.7">${esc(first((byId(m.from) || { n: m.from }).n))}</small><br>` : ''; return `<div style="display:flex;justify-content:${mine ? 'flex-end' : 'flex-start'};margin:4px 0"><div style="max-width:80%;padding:7px 11px;border-radius:14px;background:${mine ? '#2f7cf6' : '#ffffff1f'}">${who}${esc(m.txt)}<br><small style="opacity:.6">${m.d === V.save.cal.d ? '' : X.DOW[m.d % 7].slice(0, 3) + ' '}${X.hm(m.t)}</small></div></div>` };
    const quick = C && C.k === 'coach' ? ['Je suis titulaire ce week-end ?', 'Désolé pour mon retard, coach.'] : C && C.k === 'agent' ? ['Des offres pour moi ?', 'Merci pour ton travail'] : ['Salut, ça va ?', 'On sort ce soir ?', 'Bien joué pour le match !', 'Séance en plus demain ?'];
    X.panel(`<h2>${esc(title)}</h2>${C ? `<p style="margin-top:-6px"><small style="opacity:.75">${esc(C.sub)}${C.k !== 'coach' && C.k !== 'agent' ? ' · amitié ' + ami(cid) : ''}</small></p>` : `<p style="margin-top:-6px"><small style="opacity:.75">${g.m.map(id => esc(first((byId(id) || { n: id }).n))).join(', ')}</small></p>`}
      <div class="tconv" style="max-height:330px;overflow:auto;padding:4px 0">${a.map(bub).join('') || '<p style="opacity:.6">Aucun message.</p>'}<div class="ttype" style="opacity:.7;display:none">écrit…</div></div>
      <div class="row">${quick.map(q => `<button class="it" style="padding:6px 9px" data-v="q:${esc(q)}">${esc(q)}</button>`).join('')}</div>
      <div class="row"><input class="tin" maxlength="160" placeholder="Message…" style="flex:1;padding:10px;border-radius:12px;border:1px solid #ffffff33;background:#0b1220;color:#fff;font-size:16px"><button class="it" data-v="send" style="padding:8px 14px">➤</button></div>
      <div class="grid">${C && C.k !== 'coach' ? `<button class="it" data-v="inv">📅 Inviter</button>` : ''}${g ? `<button class="it" data-v="inv">📅 Inviter le groupe</button>` : ''}${C ? `<button class="it" data-v="call">📞 Appeler</button>` : ''}${C && C.k === 'agent' ? '<button class="it" data-v="merc">📋 Mercato</button>' : ''}</div>
      <button class="big sec" data-v="back">← Retour</button>`,
      (v, b) => {
        if (v === 'back') return back();
        if (v === 'inv') { V.tel.open = null; return invite(g ? g.m : [cid]) }
        if (v === 'call') return call(C);
        if (v === 'merc') { X.leave(); V.api.goCareer('mercato'); return }
        let txt = null; if (v.startsWith('q:')) txt = v.slice(2); if (v === 'send') { const i = V.panelEl.querySelector('.tin'); txt = i.value.trim(); i.value = '' }
        if (!txt) return; send(cid, txt);
      });
    const box = V.panelEl.querySelector('.tconv'); box.scrollTop = box.scrollHeight;
    const inp = V.panelEl.querySelector('.tin'); inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { const t = inp.value.trim(); inp.value = ''; if (t) send(cid, t) } }); inp.addEventListener('keyup', e => e.stopPropagation());
  }
  function send(cid, txt) {
    push(cid, { from: 'me', txt }); convo(cid);
    const g = cid.startsWith('g:') ? group(cid) : null, who = g ? g.m.filter(id => hash(id + txt) % 3 !== 0).slice(0, 3) : [cid];
    if (g && !who.length && g.m.length) who.push(g.m[0]);
    const ty = V.panelEl && V.panelEl.querySelector('.ttype'); if (ty) ty.style.display = 'block';
    who.forEach((w, i) => setTimeout(() => {
      const b = busy(w, V.save.cal.d, V.save.cal.t), r = b && !g && w !== 'coach' && w !== 'agent' ? null : reply(cid, w, txt);
      if (!r) { let dl = 15; while (dl < 360 && busy(w, V.save.cal.d + Math.floor((V.save.cal.t + dl) / 1440), (V.save.cal.t + dl) % 1440)) dl += 15; later(cid, w, `Désolé, j'étais ${b}. ${reply(cid, w, txt)}`, dl + 5); if (V.tel.open === cid) { const t = V.panelEl && V.panelEl.querySelector('.ttype'); if (t) { t.textContent = `${first((byId(w) || { n: w }).n)} est ${b} : il répondra plus tard`; } } return }
      amiAdd(w, 1); receive(cid, w, r, false); if (V.tel.open === cid && V.panelEl) convo(cid);
    }, 900 + i * 900));
  }
  function call(C) {
    const c = career();
    if (!C) return;
    const b = busy(C.id, V.save.cal.d, V.save.cal.t);
    if (b && C.k !== 'coach') { push(C.id, { from: 'sys', txt: '📞 Appel manqué' }); return X.panel(`<h2>📞 ${esc(C.n)}</h2><p>Ça sonne… pas de réponse (${esc(b)}).</p><button class="big" data-v="msg">💬 Laisser un message</button><button class="big sec" data-v="x">Raccrocher</button>`, v => v === 'msg' ? convo(C.id) : back()) }
    const opts = C.k === 'coach' ? [['tit', 'Est-ce que je suis titulaire ?'], ['x', 'Raccrocher']] : C.k === 'agent' ? [['merc', 'Des offres ? (ouvrir le mercato)'], ['x', 'Raccrocher']] : [['news', 'Prendre des nouvelles'], ['inv', '📅 L\'inviter quelque part'], ['x', 'Raccrocher']];
    const hello = C.k === 'coach' ? `« Oui ${first(V.save.name || (c && c.me))}, je t'écoute. »` : C.k === 'agent' ? '« Mon joueur préféré ! Qu\'est-ce que je peux faire pour toi ? »' : `« Allô ? Ah ${first(V.save.name || (c && c.me))} ! Ça va ? »`;
    X.panel(`<h2>📞 En appel · ${esc(C.n)}</h2><p>${hello}</p>${opts.map(([k, l], i) => `<button class="big ${i ? 'sec' : ''}" data-v="${k}">${l}</button>`).join('')}`, v => {
      if (v === 'x') { push(C.id, { from: 'sys', txt: '📞 Appel terminé' }); return back() }
      if (v === 'merc') { X.leave(); V.api.goCareer('mercato'); return }
      if (v === 'inv') return invite([C.id]);
      const r = v === 'tit' ? reply(C.id, 'coach', 'titulaire') : reply(C.id, C.id, 'salut ça va');
      if (v === 'news') amiAdd(C.id, 3); push(C.id, { from: 'sys', txt: '📞 Appel : ' + r });
      X.panel(`<h2>📞 ${esc(C.n)}</h2><p>« ${esc(r)} »</p><button class="big" data-v="x">Raccrocher</button>`, () => back());
    });
  }
  function newMsg() {
    const L = contacts();
    X.panel(`<h2>✏️ Nouveau message</h2><div style="max-height:420px;overflow:auto">${L.map(c => `<button class="it" style="display:block;width:100%;text-align:left;margin:3px 0" data-v="${esc(c.id)}">${c.ic} ${esc(c.n)} <small style="opacity:.7">${esc(c.sub)}</small></button>`).join('') || '<p>Aucun contact.</p>'}</div><button class="big sec" data-v="x">Retour</button>`, v => v === 'x' ? back() : convo(v));
  }
  function newGroup() {
    const D = V.tel.gdraft = V.tel.gdraft || { m: [] }, L = contacts().filter(c => c.k !== 'coach' && c.k !== 'agent');
    X.panel(`<h2>👥 Nouveau groupe</h2><div class="row"><input class="tgn" maxlength="30" placeholder="Nom du groupe" value="${esc(D.n || '')}" style="flex:1;padding:10px;border-radius:12px;border:1px solid #ffffff33;background:#0b1220;color:#fff;font-size:16px"></div><p>${D.m.length} membre${D.m.length > 1 ? 's' : ''}</p>
      <div style="max-height:320px;overflow:auto">${L.map(c => `<button class="it" style="display:block;width:100%;text-align:left;margin:3px 0" data-v="c:${esc(c.id)}">${D.m.includes(c.id) ? '☑️' : '⬜'} ${c.ic} ${esc(c.n)}</button>`).join('')}</div>
      <button class="big" data-v="ok" ${D.m.length >= 2 ? '' : 'disabled'}>Créer le groupe (2 membres minimum)</button><button class="big sec" data-v="x">Annuler</button>`,
      v => {
        const nm = V.panelEl.querySelector('.tgn'); D.n = nm ? nm.value.trim() : D.n;
        if (v === 'x') { V.tel.gdraft = null; return back() }
        if (v.startsWith('c:')) { const id = v.slice(2), i = D.m.indexOf(id); if (i >= 0) D.m.splice(i, 1); else D.m.push(id); return newGroup() }
        if (v === 'ok' && D.m.length >= 2) { const s = st(), id = (s.groups.reduce((a, g) => Math.max(a, g.id), 0) || 0) + 1; s.groups.push({ id, n: D.n || 'Groupe ' + id, m: D.m.slice() }); V.tel.gdraft = null; push('g:' + id, { from: 'sys', txt: '👥 Groupe créé' }); convo('g:' + id) }
      });
    const nm = V.panelEl.querySelector('.tgn'); nm.addEventListener('keydown', e => e.stopPropagation()); nm.addEventListener('keyup', e => e.stopPropagation());
  }
  // actions venant des boutons « tel:… » de l'écran du téléphone
  function act(a) {
    if (a === 'new') return newMsg(); if (a === 'inv') return invite([]); if (a === 'grp') { V.tel.gdraft = null; return newGroup() }
    if (a.startsWith('c:')) return convo(a.slice(2));
  }
  V.tel = V.tel || {};
  return { amiAdd, ami, receive, later, byId, placeSpot, contacts, messagesTab, contactsTab, act, tick, badge, convo, busy, perso, invite, _st: st, _send: send, _sendInvite: sendInvite, places, slots };
}
