// =====================================================================
//  Alonek27 Football — « Ma Vie » : monde ouvert (ville, PNJ, maison,
//  boutiques, potes, petits matchs) + ville en ligne (Supabase Realtime)
// =====================================================================
import { makeRetargeter } from './3d/retarget.js';
import { shoeMesh, shoeInstances } from './3d/sneakers.js';
import { addCities, CLUB_CITY, CLUB_STADE } from './villes_clubs.js';
import { makeCar, CAR_STYLE } from './voitures3d.js';
import { makeLoisirs, CLUBS } from './loisirs.js';
import { makeNuit } from './nuit.js';
import { cloudTex, asphalt, paving, rdc, floorTex, roofTex, blockGeo, grassTex } from './beaute.js';
import { makeHotels, HOTELS, RESTOS } from './hotels.js';
import { makeDoors, apTick, apVisible, apSmash, exitBuilding } from './portes.js';
import { trip, initVoyage, makePlane, LIV } from './voyage.js';
import { plantTrees, cellInst, cullCells, escapeOut, inside as realInside, makeStreetLife, inBuilding, makeTraffic, isReal, REAL, loadReal, buildReal, collideReal, roadNear as realRoadNear, sidewalk as realSidewalk, walkStep, route as realRoute, drawRoads } from './ville_reelle.js';
const T = window.__HD3.THREE;
// ⏳ tous les modèles 3D demandés par la ville sont comptés : l'écran de chargement attend qu'ils soient vraiment là
const PEND = { n: 0, tot: 0 };
const X = { ...window.__HD3, GLTFLoader: class extends window.__HD3.GLTFLoader { load(u, ok, pr, ko) { const c = /persos\//.test(u) ? 0 : 1; PEND.n += c; PEND.tot += c; const fin = () => { PEND.n -= c }; return super.load(u, g => { try { ok && ok(g) } finally { fin() } }, pr, e => { fin(); ko && ko(e) }) } } };
const BASE3D = ['3d/joueur_reel.glb', '3d/vetements.glb', '3d/coiffures.glb', '3d/ville_assets.glb', '3d/lieux.glb', '3d/voitures.glb', '3d/voitures2.glb', '3d/persos/client_mei.glb', '3d/persos/lina.glb'];
const cityFiles = id => { const C = REAL[id]; return C ? [].concat(C.glb || [], C.tree || [], C.boats || [], C.stadium && C.stadium.glb || [], (C.extras || []).map(e => e.glb)) : [] };
// préparation depuis l'accueil : les fichiers de TA ville arrivent pendant que tu regardes le menu
export async function prepare(short) { let id = null; try { id = (JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') || {}).city } catch (e) {} id = id || CLUB_CITY[short]; const L = BASE3D.concat(cityFiles(id), id && REAL[id] ? REAL[id].osm : []); for (let i = 0; i < L.length; i += 3) await Promise.all(L.slice(i, i + 3).map(u => fetch(u).then(r => r.arrayBuffer()).catch(() => 0))) }
function preload(id) { // tout en même temps (avant : l'un après l'autre)
  T.Cache.enabled = true; for (const u of [...new Set(BASE3D.concat(cityFiles(id)))]) new T.FileLoader().setResponseType('arraybuffer').load(u, () => {}, undefined, () => {});
  loadReal(id).catch(() => {}); const q = new URL(import.meta.url).search; for (const f of ['jourdematch', 'telephone', 'sorties', 'vie', 'immo', 'autoroute', 'mall']) import('./' + f + '.js' + q).catch(() => {});
}
// 🏙️ la ville n'est montrée que quand elle est complète : modèles arrivés, matériaux préparés, 4 directions déjà dessinées
const wait = ms => new Promise(r => setTimeout(r, ms));
function progress(p, t) { const b = V.root && V.root.querySelector('.vload .bar i'); if (b) b.style.width = Math.round(Math.max(V.prog || 0, V.prog = Math.max(V.prog || 0, p)) * 100) + '%'; const s = V.root && V.root.querySelector('.vload .st'); if (s && t) s.textContent = t }
async function cityReady() {
  const root = V.root, t0 = performance.now(), cal = V.save.cal.t, yaw = V.yaw, left = () => 15000 - (performance.now() - t0), same = () => V.on && V.root === root;
  V.gate = true; let t1 = 0; while (same() && left() > 0 && (PEND.n > 0 || (V.womenBusy && performance.now() - (t1 = t1 || performance.now()) < 2000))) { if (PEND.n > 0) t1 = 0; progress(.55 + .3 * (1 - PEND.n / Math.max(1, PEND.tot)), 'Les immeubles et les habitants arrivent…'); await wait(60) }
  if (!same()) { V.gate = false; return } progress(.88, 'Derniers réglages…');
  try { await Promise.race([V.r.compileAsync(V.S, V.cam), wait(Math.max(1500, Math.min(6000, left())))]) } catch (e) { console.warn('préparation', e) }
  V.gate = false; for (let k = 0; k < 4 && same(); k++) { V.yaw = yaw + k * Math.PI / 2; progress(.9 + k * .025); await Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))), wait(500)]) }
  if (!same()) return; V.yaw = yaw; V.save.cal.t = cal; V.last = 0; V.gov = null; progress(1); T.Cache.enabled = false; T.Cache.clear();
}
const SAVE_KEY = 'fc_vie';
const NAMES = ['Yanis','Inès','Karim','Léa','Moussa','Sarah','Nathan','Lina','Bilal','Chloé','Rayan','Maya','Enzo','Jade','Samy','Nour','Hugo','Aya','Ilyes','Manon','Adam','Emma','Sofiane','Camille'];
const SKINS = [[.96,.80,.69],[.90,.70,.56],[.80,.60,.45],[.66,.47,.33],[.50,.34,.23],[.36,.24,.16]];
const HAIRC = [[.04,.03,.03],[.18,.11,.06],[.36,.22,.12],[.72,.55,.3],[.55,.2,.08],[.6,.6,.6]];
const SHOES = [['Crampons blancs','#f2f2f2'],['Crampons noirs','#141416'],['Crampons orange','#ff6a1a'],['Crampons fluo','#b8ff2e'],['Crampons bleu ciel','#38b6ff'],['Crampons roses','#ff4fa3'],['Baskets rouges','#e02b2b'],['Baskets dorées','#e8b923']];
const PHONES = [['iPhone 17','1 029 €'],['iPhone 17 Pro','1 329 €'],['iPhone 17 Pro Max','1 479 €'],['iPhone Air','1 229 €'],['iPhone 16e','719 €']];
const HOUSES = [
  {id:'studio', n:'Studio en ville', p:'180 000 €', kind:'appart'},
  {id:'maison', n:'Maison avec jardin', p:'450 000 €', kind:'maison'},
  {id:'villa', n:'Villa avec piscine', p:'2 400 000 €', kind:'villa'},
  {id:'penthouse', n:'Penthouse vue mer', p:'5 800 000 €', kind:'tour'}];
const LINES = {
  fan: [['Frère c\'est toi ?! Tu peux me signer mon maillot ?', ['Bien sûr, avec plaisir ✍️', 'Vite fait, je suis pressé']],
        ['T\'as mis un but de fou au dernier match 🔥', ['Merci, c\'était pour vous !', 'J\'aurais pu en mettre deux']],
        ['Une photo avec moi stp, mon petit frère va pas me croire !', ['Allez viens, selfie 📸', 'Une seule alors']]],
  pote: [['Wesh ! On se fait un petit five ce soir ?', ['Grave, ajoute-moi en pote 🤝', 'Pas ce soir']],
         ['Je cherche des gars pour un match au city, t\'es chaud ?', ['Chaud, mets-moi dans tes potes 🤝', 'Une autre fois']]],
  coach: [['Je suis éducateur au club du quartier. Tu viendrais parler aux jeunes ?', ['Avec plaisir, je passe samedi', 'Désolé, pas le temps']]],
  journaliste: [['Une petite question pour le journal local : ton objectif cette saison ?', ['Gagner des titres avec mon club 🏆', 'Je me concentre match après match']]],
  vendeur: [['Les nouveaux crampons sont arrivés à la boutique, passe voir !', ['J\'y vais', 'Merci du tuyau']]]};

const CITIES = [
  { id: 'lyon', n: 'Lyon', tr: 'train', h: '2 h', cost: 90, stade: 'Groupama Stadium', style: 'moderne', wall: ['#e7d5bd', '#d9c2a5', '#efe4d3', '#cdb49a', '#e9dcc8'], club: 'OL' },
  { id: 'marseille', n: 'Marseille', tr: 'train', h: '3 h 20', cost: 110, stade: 'Orange Vélodrome', style: 'velodrome', wall: ['#f1e6cf', '#e8d3ad', '#f6efe1', '#dcc7a0', '#efe0c4'], club: 'OM' },
  { id: 'paris', n: 'Paris', tr: 'train', h: '2 h', cost: 95, stade: 'Parc des Princes', style: 'parc', wall: ['#e9e2d0', '#ddd3bd', '#f2ecdf', '#cfc4ab', '#e4dccb'], club: 'PSG' },
  { id: 'monaco', n: 'Monaco', tr: 'train', h: '4 h', cost: 130, stade: 'Stade Louis-II', style: 'moderne', wall: ['#f3d9c2', '#f0c9a8', '#f7e6d6', '#e8bd98', '#f1dcc9'], club: 'ASM' },
  { id: 'madrid', n: 'Madrid', tr: 'avion', h: '1 h 55', cost: 240, stade: 'Santiago Bernabéu', style: 'geant', wall: ['#e4d2b6', '#d8c19c', '#efe3cf', '#c9ae86', '#e6d6bd'], club: 'RMA' },
  { id: 'barcelone', n: 'Barcelone', tr: 'avion', h: '1 h 35', cost: 220, stade: 'Spotify Camp Nou', style: 'geant', wall: ['#ead8c0', '#e0c6a3', '#f3e7d6', '#d4b791', '#ecdcc7'], club: 'BAR' },
  { id: 'londres', n: 'Londres', tr: 'avion', h: '1 h 20', cost: 260, stade: 'Emirates Stadium', style: 'moderne', wall: ['#b56b4f', '#a65d43', '#c27a5c', '#9a5440', '#b8735a'], club: 'ARS' }];
const CARS_SHOP = [   // vraies marques (noms seulement, aucun logo)
  { id: 'citadine', n: 'Renault Clio', m: 'voiture_citadine', p: 21900, vmax: 40, acc: 6, col: 0xd7263d },
  { id: 'p208', n: 'Peugeot 208', m: 'voiture_citadine', p: 23500, vmax: 41, acc: 6.2, col: 0xeeeeee },
  { id: 'golf', n: 'Volkswagen Golf GTI', m: 'voiture_citadine', p: 45900, vmax: 48, acc: 8, col: 0x1c1d22 },
  { id: 'berline', n: 'Mercedes Classe E', m: 'voiture_berline', p: 64000, vmax: 52, acc: 8, col: 0x1c1d22 },
  { id: 'bmw5', n: 'BMW Série 5', m: 'voiture_berline', p: 66000, vmax: 53, acc: 8.2, col: 0x1f4f9c },
  { id: 'rs6', n: 'Audi RS6 Avant', m: 'voiture_break', p: 135000, vmax: 62, acc: 11, col: 0x6f747c },
  { id: 'suv', n: 'Range Rover', m: 'voiture_suv', p: 128000, vmax: 50, acc: 7.5, col: 0xeeeeee },
  { id: 'gclass', n: 'Mercedes-AMG Classe G', m: 'voiture_gclass', p: 195000, vmax: 55, acc: 8.5, col: 0x1c1d22 },
  { id: 'urus', n: 'Lamborghini Urus', m: 'voiture_suv', p: 255000, vmax: 66, acc: 12, col: 0xffb000 },
  { id: 'sport', n: 'Porsche 911 Carrera', m: 'voiture_911', p: 135000, vmax: 68, acc: 11, col: 0x1f4f9c },
  { id: 'm4', n: 'BMW M4 Competition', m: 'voiture_sport', p: 105000, vmax: 66, acc: 10.5, col: 0x2f7a4a },
  { id: 'amggt', n: 'Mercedes-AMG GT', m: 'voiture_sport', p: 170000, vmax: 70, acc: 11.5, col: 0x6f747c },
  { id: 'supercar', n: 'Ferrari SF90', m: 'voiture_lambo', p: 450000, vmax: 82, acc: 14, col: 0xd7263d },
  { id: 'revuelto', n: 'Lamborghini Revuelto', m: 'voiture_lambo', p: 520000, vmax: 84, acc: 14.5, col: 0x2f7a4a },
  { id: 'chiron', n: 'Bugatti Chiron', m: 'voiture_chiron', p: 3000000, vmax: 92, acc: 16, col: 0x1f4f9c }];
const CAR_COLS = [['Rouge', 0xd7263d], ['Noir', 0x1c1d22], ['Blanc', 0xeeeeee], ['Bleu', 0x1f4f9c], ['Jaune', 0xffb000], ['Gris', 0x6f747c], ['Vert', 0x2f7a4a], ['Rose', 0xff4fa3]];
addCities(CITIES);   // une ville pour chaque club (villes_clubs.js)
const BIG = new Set(['lyon', 'marseille', 'paris', 'monaco', 'madrid', 'barcelone', 'londres', 'manchester', 'liverpool', 'milan', 'turin', 'rome', 'naples', 'munich', 'dortmund', 'lisbonne', 'porto', 'amsterdam', 'istanbul', 'riyad', 'miami', 'newyork', 'losangeles']);
function cityOf() {
  const C = CITIES.find(c => c.id === V.save.city) || CITIES[0], cs = V.clubStade;
  return cs && V.save.homeCity === C.id ? Object.assign({}, C, { stade: cs }) : C;   // le stade de TON club dans ta ville (ex. Etihad pour City, Old Trafford pour United)
}
const eur = n => V.save.unlimited ? '∞' : n >= 1e9 ? (n / 1e9).toFixed(n >= 1e10 ? 1 : 3).replace('.', ',') + ' Md €' : n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' M €' : Math.round(n).toLocaleString('fr-FR') + ' €';
function pay(n, what) { if (!V.save.unlimited) { if (V.save.money < n) { toastV('Pas assez d\'argent 💸'); return false } V.save.money -= n } V.save.spent = (V.save.spent || 0) + n; save(); hud(); return true }
function salaryDay() { const c = V.api.career && V.api.career(); return c ? Math.round(c.str * c.str * 9) : 4200 }
function patrimoine() { const hv = { studio: 180000, maison: 450000, villa: 2400000, penthouse: 5800000 }; return V.save.houses.reduce((a, h) => a + (hv[h] || 0), 0) + V.save.items.length * 400 }
// ---------------------------------------------------------------- LE TEMPS : horloge, calendrier commun vie + carrière
// 1 seconde réelle = 2 minutes de jeu (une journée ≈ 12 min). Vitesses ×1, ×10, ×60. Le temps s'arrête quand un menu est ouvert.
const DOW = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const hm = t => String(Math.floor(t / 60) % 24).padStart(2, '0') + 'h' + String(Math.floor(t % 60)).padStart(2, '0');
function CN(fresh) { const now = performance.now(); if (!fresh && V.cn && now - V.cn.t < 3000) return V.cn.v; let v = null; try { v = V.api.careerNow ? V.api.careerNow() : null } catch (e) {} V.cn = { t: now, v }; return v }
function CC() { const now = performance.now(); if (V.cc && now - V.cc.t < 3000) return V.cc.v; let v = null; try { v = V.api.career ? V.api.career() : null } catch (e) {} V.cc = { t: now, v }; return v }
function syncWeek() { const c = CN(true), k = V.save.cal; if (!c) return; if (k.week == null || c.day < k.week || c.day > k.week + 1) k.week = c.day }
// les rendez-vous d'un jour (absolu) : entraînements, matchs (dates réelles de la carrière), presse, perso
function dayEvents(d) {
  const k = V.save.cal, c = CN(), dow = d % 7, off = Math.floor(d / 7) - Math.floor(k.d / 7), ev = [], R = V.save.rel;
  const played = c ? c.day - k.week : 0, fi = off - played, fx = c && fi >= 0 ? c.up[fi] : null;
  if (c) {
    if (dow === 0) ev.push({ k: 'recup', t: 600, dur: 90, ic: '🧊', n: 'Récupération au centre (facultatif)' });
    if (dow === 1 || dow === 3) ev.push({ k: 'train', t: 600, dur: 120, ic: '🏃', n: 'Entraînement collectif' });
    if (dow === 4 && fx) ev.push({ k: 'train', t: 600, dur: 90, ic: '📋', n: 'Mise en place tactique' }, { k: 'presse', t: 900, dur: 45, ic: '🎤', n: 'Conférence d\'avant-match (facultatif)' });
    if (dow === 2 && off === 0 && c.cl && played === 0) ev.push({ k: 'match', cl: 1, t: 1260, ic: '⭐', n: `${c.cl.comp} : ${c.cl.home ? 'vs' : 'à'} ${c.cl.opp}`, m: c.cl });
    if (dow === 5 && fx) ev.push({ k: 'match', t: 1200, ic: '⚽', n: `J${fx.round} : ${fx.home ? 'vs' : 'à'} ${fx.opp}`, m: fx });
    if (dow === 6) ev.push({ k: 'repos', t: 0, ic: '😴', n: 'Repos' });
  } else ev.push({ k: 'libre', t: 0, ic: '🌤️', n: 'Journée libre (pas de carrière en cours)' });
  if (R && R.lvl >= 1 && dow === 2 && !(off === 0 && c && c.cl)) ev.push({ k: 'perso', t: 1230, ic: '🍽️', n: 'Dîner avec ' + R.n });
  if (dow === 0 && Math.floor(d / 7) % 2 === 1) ev.push({ k: 'perso', t: 900, ic: '💼', n: 'Appel de ton agent' });
  if (natWindow(d) && (V.save.pop || 0) >= 35 && !(V.save.nat && V.save.nat.last === d) && !ev.some(e => e.k === 'match')) ev.push({ k: 'perso', t: 1245, ic: '🇫🇷', n: 'Équipe de France (📱 → Sélection)' });
  if (V.JD && c) try { V.JD.addDay(ev, CC()) } catch (e) { console.error(e) }
  return ev.sort((a, b) => a.t - b.t);
}
function agenda(d) { return dayEvents(d).map(e => [e.ic, (e.t ? hm(e.t) + ' ' : '') + e.n]) }
const evKey = (d, e) => d + ':' + e.k + ':' + e.t;

// ciel en dégradé (horizon clair, zénith bleu, soleil) + reflets doux sur les vitres et les voitures
function makeSky() {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new T.Color(0x2f74d0) }, hor: { value: new T.Color(0xcfe6f7) }, bot: { value: new T.Color(0x8a9584) }, sun: { value: new T.Vector3(.4, .6, .3) }, sunC: { value: new T.Color(0xfff0d0) }, nz: { value: V.cloudT || (V.cloudT = cloudTex(T)) }, tm: { value: 0 }, day: { value: 1 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 q = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = q.xyww; }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 bot; uniform vec3 sun; uniform vec3 sunC; uniform sampler2D nz; uniform float tm; uniform float day; varying vec3 vD; void main(){ vec3 d = normalize(vD); float h = d.y; vec3 c = h > 0.0 ? mix(hor, top, pow(min(1.0, h * 1.25), 0.6)) : mix(hor, bot, min(1.0, -h * 5.0)); float s = max(0.0, dot(d, normalize(sun))); c += sunC * (pow(s, 900.0) * 3.0 + pow(s, 12.0) * 0.22); if (h > 0.01) { vec2 p = d.xz / (h + 0.22) * 0.16; float n = texture2D(nz, p + vec2(tm, tm * .3)).r * 0.62 + texture2D(nz, p * 3.1 - vec2(tm * 1.7, 0.)).r * 0.38; float cl = smoothstep(0.50, 0.70, n) * smoothstep(0.01, 0.16, h); float sh = smoothstep(0.55, 0.85, n); vec3 cc = mix(vec3(1.0), vec3(0.72, 0.77, 0.84), sh) * (0.10 + 0.95 * day) + sunC * pow(s, 8.0) * 0.25; c = mix(c, cc, cl * (0.25 + 0.6 * day)); } gl_FragColor = vec4(c, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const k = new T.Mesh(new T.SphereGeometry(1, 32, 16), m); k.scale.setScalar(800); k.frustumCulled = false; k.renderOrder = -10; return k;
}
function skyUpdate(f) {
  if (!V.sky) return; const U = V.sky.material.uniforms, warm = f > .15 && f < .85 && Math.abs(f - .5) > .3;
  U.day.value = f; U.top.value.set(0x050916).lerp(new T.Color(0x2f74d0), f); U.hor.value.copy(V.S.fog.color); U.bot.value.set(0x0b0e14).lerp(new T.Color(0x8a9584), f);
  U.sun.value.copy(V.sun.position).sub(V.sun.target.position).normalize(); U.sunC.value.set(warm ? 0xffb36b : 0xfff0d0).multiplyScalar(f);
}
function makeEnv() {
  try { const pm = new T.PMREMGenerator(V.r), es = new T.Scene(), k = makeSky(); k.scale.setScalar(10); k.material.uniforms.hor.value.set(0xdfeaf2); es.add(k);
    const g = new T.Mesh(new T.CircleGeometry(9, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x6b6a66 })); g.position.y = -1.2; es.add(g);
    V.S.environment = pm.fromScene(es, .03).texture; V.S.environmentIntensity = .3; pm.dispose() } catch (e) { console.warn('env', e) }
}
function lightAt(t) { const h = t / 60, s = x => Math.max(0, Math.min(1, x)); return s((h - 6) / 2) * (1 - s((h - 19.5) / 2)) }
function setDay() {
  const f = lightAt(V.save.cal.t || 720); V.save.day = f > .5;
  const c = new T.Color(0x070b18).lerp(new T.Color(f > .2 && f < .8 ? 0xf2b27a : 0x9fd0f2), f); V.S.background.copy(c); V.S.fog.color.copy(c);
  V.sun.intensity = .3 + 2.3 * f; V.sunDay = V.sun.intensity; V.hemi.intensity = .46 + .39 * f; if (V.S.environment) V.S.environmentIntensity = .08 + .27 * f; skyUpdate(f); if (V.bulbs) V.bulbs.color.set(f > .5 ? 0xd8d8d8 : 0xffe39a); for (const m of V.vitrines || []) m.emissiveIntensity = .75 * (1 - f);
}
function newDay(auto) {
  const k = V.save.cal; k.d++; k.done = {}; if (V.JD) V.JD.newDay(); V.save.money += salaryDay(); const dow = k.d % 7; if (V.save.ep > 0) { const it = Math.round(V.save.ep * .03 / 365); V.save.ep += it; V.save.epG = (V.save.epG || 0) + it }
  if (dow === 0) { const c = CN(); if (c && c.day === k.week && c.lg) simNow(auto, 'Match non joué : simulé automatiquement'); syncWeek(); const c2 = CN(); if (c2) k.week = c2.day }
  if (!auto) toastV(`☀️ ${DOW[dow]} · salaire +${salaryDay().toLocaleString('fr-FR')} €`);
}
// avance le temps ; auto = sommeil / simulation (les rendez-vous sont traités sans toi)
function advance(min, auto) {
  const k = V.save.cal; let left = min, guard = 0;
  while (left > 1e-6 && guard++ < 400) {
    const evs = dayEvents(k.d); let nb = 1440;
    for (const e of evs) for (const tt of [e.t - 60, e.t - 30, e.t - 20, e.t, e.t + (e.dur || 0), e.t + (e.g || 0), e.t + 180]) if (tt > k.t + 1e-6 && tt < nb) nb = tt;
    const step = Math.min(left, nb - k.t); k.t += step; left -= step;
    checkEvents(auto); if (k.t >= 1440 - 1e-6) { k.t = 0; newDay(auto) }
    if (V.paused && !auto) break;
  }
  if (V.TEL) try { V.TEL.tick(auto) } catch (e) { console.error(e) }
  if (V.SO) try { V.SO.tick(auto) } catch (e) { console.error(e) }
  const now = performance.now(); if (auto || now - (V.lightT || 0) > 1000) { V.lightT = now; setDay() }
  if (auto || now - (V.svT || 0) > 5000) { V.svT = now; save() } hud();
}
function checkEvents(auto) {
  const k = V.save.cal, D = k.done = k.done || {};
  for (const e of dayEvents(k.d)) {
    const key = evKey(k.d, e); if (D[key] === 'ok' || D[key] === 'miss') continue;
    if (V.JD) { let h = false; try { h = V.JD.check(e, key, auto, D) } catch (er) { console.error(er) } if (h) { if (V.paused && !auto) return; continue } }
    if (e.k === 'train') {
      if (!auto && k.t >= e.t - 30 && k.t < e.t && !D[key + 'r']) { D[key + 'r'] = 1; toastV(`🏃 ${e.n} à ${hm(e.t)} au centre d'entraînement (🧭 GPS)`) }
      if (k.t >= e.t + e.dur) { D[key] = 'ok'; if (auto) { V.api.trainSim && V.api.trainSim(2); V.save.forme = Math.min(100, V.save.forme + 4) } else { V.save.pop = Math.max(0, V.save.pop - 2); V.save.forme = Math.max(20, V.save.forme - 3); const jh = V.JD ? V.JD.trainMissed() : ''; if (jh && !V.panelEl) panel(`<h2>😬 Entraînement manqué</h2>${jh}<p>Popularité −2 · forme −3 %</p><button class="big" data-v="x">OK</button>`, () => closePanel()); else toastV('😬 Entraînement manqué : le coach n\'a pas apprécié (popularité −2)') } }
    }
    if (e.k === 'match') {
      if (auto && k.t >= e.t) { D[key] = 'ok'; simNow(true) }
      else if (!auto && k.t >= e.t - 120 && k.t < e.t && !D[key + 'r']) { D[key + 'r'] = 1; toastV(`${e.ic} ${e.n} à ${hm(e.t)} · rends-toi au stade (🧭 GPS)`) }
      else if (!auto && k.t >= e.t && k.t < e.t + 180 && !D[key + 'p']) { D[key + 'p'] = 1; matchPrompt(e) }
      else if (k.t >= e.t + 180) { D[key] = 'ok'; simNow(false, 'Tu n\'es pas venu : le match s\'est joué sans toi') }
    }
    if (e.k === 'perso' && !auto && k.t >= e.t && !D[key]) { D[key] = 'ok'; toastV(`${e.ic} ${e.n} (${hm(e.t)})`) }
  }
}
function tickClock(dt) { if (V.paused || V.creating || !V.save) return; const k = V.save.cal; advance(dt * 2 * (k.speed || 1), false) }
function matchPrompt(e) {
  const c = CN(); if (!c) return; const sp = V.spots.find(s => s.kind === 'club');
  panel(`<h2>${e.ic} C'est l'heure du match !</h2><p><b>${e.n}</b>${e.m && e.m.comp ? ' · ' + e.m.comp : ''}<br>${e.m && e.m.home ? '🏟️ À domicile' : '✈️ À l\'extérieur'} · ${hm(e.t)}<br>Classement : <b>${c.pos}<sup>e</sup></b> · ${c.pts} pts</p>
    <button class="big" data-v="play">🎮 Jouer le match (vrai gameplay)</button><button class="big sec" data-v="sim">⏩ Simuler le match</button><button class="big sec" data-v="x">Plus tard (j'y vais à pied / en voiture)</button>`,
    v => { closePanel(); if (v === 'play') { V.save.cal.done[evKey(V.save.cal.d, e)] = 'ok'; save(); leave(); V.api.playCareer() } else if (v === 'sim') { V.save.cal.done[evKey(V.save.cal.d, e)] = 'ok'; simNow(false) } else if (sp) gpsStart(sp, sp.name) });
}
// simulation instantanée du match du jour : vraies conséquences (classement, stats, saison)
function simNow(auto, why, opts) {
  const r = V.api.simCareer && V.api.simCareer(opts); V.cn = null; V.cc = null; if (!r) return; const k = V.save.cal;
  V.save.forme = Math.max(20, V.save.forme - (r.played ? 12 : 0)); if (r.played) V.save.pop = Math.max(0, Math.min(100, V.save.pop + (r.mg > r.og ? 2 : r.mg < r.og ? -1 : 0) + r.goals));
  (V.simLog = V.simLog || []).push(r); save();
  if (opts && opts.onResult) return opts.onResult(r);
  if (!auto) showSim([r], why); if (!auto && V.VIE && r.played) V.VIE.afterMatch([r.mg, r.og]);
  if (r.over || r.fired) setTimeout(() => endSeasonPrompt(r), auto ? 0 : 50);
}
function simLine(r) { const s = r.home ? `${r.club} ${r.mg} – ${r.og} ${r.opp}` : `${r.opp} ${r.og} – ${r.mg} ${r.club}`; return `${r.mg > r.og ? '✅' : r.mg < r.og ? '❌' : '➖'} ${r.cl ? '⭐ ' : ''}${s}${r.pen ? ` (t.a.b. ${r.pen[0]}-${r.pen[1]})` : ''}${r.played ? ` · toi : ${r.goals} but${r.goals > 1 ? 's' : ''}, ${r.assists} passe${r.assists > 1 ? 's' : ''}, note ${r.note}` : r.mode === 'J' ? ' · tu n\'as pas joué' : ''}` }
function showSim(list, why) {
  const c = CN(); panel(`<h2>📋 Résultat${list.length > 1 ? 's' : ''}</h2>${why ? `<p>${why}</p>` : ''}<p>${list.map(simLine).join('<br>')}</p>${list.some(r => r.news && r.news.length) ? `<p>${list.flatMap(r => r.news || []).join('<br>')}</p>` : ''}
    ${c ? `<p>Classement : <b>${c.pos}<sup>e</sup></b> · ${c.pts} pts · journée ${c.day}/${c.n}</p>` : ''}<button class="big" data-v="x">OK</button><button class="big sec" data-v="hub">📊 Classement & stats complètes</button>`,
    v => { closePanel(); if (v === 'hub') { leave(); V.api.goCareer('hub') } });
}
function endSeasonPrompt(r) { panel(`<h2>${r.fired ? '😞 Tu es licencié' : '🏆 Fin de saison !'}</h2><p>Classement final : <b>${r.pos}<sup>e</sup></b>. Place au bilan, aux trophées et aux offres des clubs.</p><button class="big" data-v="go">Voir le bilan de la saison</button>`, () => { closePanel(); leave(); V.api.goEnd() }) }
function skipDays(n) {
  closePanel(); const k = V.save.cal, start = (V.simLog = []).length; advance(n * 1440, true);
  const res = V.simLog.slice(start); if (V.inside && V.room && V.room.id === 'shoes') exitShoeShop();
  showSim(res.length ? res : [], `⏭️ ${n} jour${n > 1 ? 's' : ''} simulé${n > 1 ? 's' : ''} · nous sommes ${DOW[k.d % 7]} ${hm(k.t)}${res.length ? '' : ' · aucun match pendant cette période'}`);
}
function sleep() { const k = V.save.cal, to = (1440 - k.t) + 450; V.simLog = []; advance(to, true); V.save.forme = Math.min(100, V.save.forme + 30); save(); toastV(`😴 Bonne nuit… ${DOW[k.d % 7]} ${hm(k.t)} ☀️ Forme ${V.save.forme}%`); if (V.simLog.length) showSim(V.simLog, 'Pendant ta nuit :') }
function nextEvent() { const k = V.save.cal; for (let d = k.d; d < k.d + 8; d++) for (const e of dayEvents(d)) if ((e.k === 'train' || e.k === 'match' || e.k === 'reunion' || e.k === 'bus') && (d > k.d || e.t > k.t)) return { d, e }; return null }
function goNextEvent() {
  const n = nextEvent(); if (!n) return toastV('Rien de prévu cette semaine'); closePanel(); const k = V.save.cal, mins = (n.d - k.d) * 1440 + n.e.t - 15 - k.t;
  if (mins > 0) { V.simLog = []; advance(mins, true) }
  const sp = V.spots.find(s => s.kind === (n.e.k === 'match' ? 'club' : 'train'));
  if (n.e.k === 'reunion' || n.e.k === 'bus') { if (V.inside) forceOut(); if (V.driving) exitCar(); if (sp) { V.me.g.position.set(sp.x, 0, sp.z + 2); V.yaw = Math.PI } toastV(`⏩ ${DOW[k.d % 7]} ${hm(k.t)} · ${n.e.n}`); return } if (V.inside) forceOut(); if (V.driving) exitCar();
  if (sp) { V.me.g.position.set(sp.x, 0, sp.z + 2); V.yaw = Math.PI } toastV(`⏩ ${DOW[k.d % 7]} ${hm(k.t)} · ${n.e.n}`);
  if (n.e.k === 'match') { advance(15, false) } else trainSpot();
}
function speedBtn() { const k = V.save.cal; k.speed = { 1: 3, 3: 10, 10: 30 }[k.speed || 1] || 1; save(); hud(); toastV(k.speed === 1 ? '⏱️ Temps normal' : `⏩ Temps accéléré ×${k.speed}`) }
function nextSlot(n) { advance((n || 1) * 120, true) }
function nextMatch() { const k = V.save.cal; for (let d = k.d; d < k.d + 10; d++) for (const e of dayEvents(d)) if (e.k === 'match' && (d > k.d || (V.save.cal.done || {})[evKey(d, e)] !== 'ok')) return { d, e }; return null }
function hud() {
  if (!V.root) return; const k = V.save.cal; if (V.hudK === Math.floor(k.t) + k.d * 1440 && V.hudMo === V.save.money) return; V.hudK = Math.floor(k.t) + k.d * 1440; V.hudMo = V.save.money; const ev = dayEvents(k.d).filter(e => e.t + (e.dur || 0) >= k.t && e.k !== 'repos')[0] || dayEvents(k.d)[0];
  const tm = eur(V.save.money), tc = `${DOW[k.d % 7].slice(0, 3)} ${hm(k.t)}${ev ? ' · ' + ev.ic + (ev.t ? ' ' + hm(ev.t) : '') : ''}`;
  if (V.hudM !== tm) { V.hudM = tm; V.root.querySelector('.vmoney').textContent = tm } if (V.hudC !== tc) { V.hudC = tc; V.root.querySelector('.vcal').textContent = tc }
  const sb = V.root.querySelector('.vspd'); if (sb) sb.textContent = (k.speed || 1) === 1 ? '×1' : '⏩ ×' + k.speed;
}
function agendaTab() {
  const k = V.save.cal, c = CN(), nm = nextMatch();
  const days = Array.from({ length: 8 }, (_, i) => k.d + i).map(d => `<div style="padding:6px 0;border-bottom:1px solid #ffffff12"><b>${d === k.d ? '👉 Aujourd\'hui' : DOW[d % 7]}</b><br>${dayEvents(d).map(e => `${e.ic} ${e.t ? hm(e.t) + ' · ' : ''}${e.n}${(k.done || {})[evKey(d, e)] === 'ok' && d === k.d ? ' ✓' : ''}`).join('<br>')}</div>`).join('');
  return `<p>Nous sommes <b>${DOW[k.d % 7]} ${hm(k.t)}</b> · semaine ${Math.floor(k.d / 7) + 1}${c ? ` · ${c.pos}<sup>e</sup> · ${c.pts} pts` : ''}</p>
    ${nm ? `<p>⚽ Prochain match : <b>${DOW[nm.d % 7]} ${hm(nm.e.t)}</b> · ${nm.e.n}</p>` : ''}
    <div class="grid"><button class="it" data-v="go:next">⏩ Aller au prochain rendez-vous</button><button class="it" data-v="sk:1">⏭️ Simuler 1 jour</button><button class="it" data-v="sk:3">⏭️ Simuler 3 jours</button><button class="it" data-v="sk:7">⏭️ Simuler 1 semaine</button><button class="it" data-v="spd">${(k.speed || 1) === 1 ? '⏩ Accélérer le temps' : '⏱️ Vitesse : ×' + k.speed}</button></div>
    ${c && c.up.length ? `<h3 style="margin:12px 0 4px">📆 Prochains matchs de championnat</h3><p>${c.up.map(u => `J${u.round} · ${u.home ? '🏟️ vs' : '✈️ à'} ${u.opp}`).join('<br>')}</p>` : ''}
    <h3 style="margin:12px 0 4px">🗓️ Les 8 prochains jours</h3>${days}`;
}
// ---------------------------------------------------------------- sauvegarde
function load() {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null') } catch (e) {}
  s = Object.assign({ av: { skin: 2, hair: 0, hairC: 0, shoes: 0, kit: null, col: '#1d4ed8' }, houses: ['studio'], home: 'studio', items: [], friends: [], day: true, city: 'lyon', cal: { d: 0, t: 480, speed: 1, week: null, done: {} }, money: 1e9, unlimited: false, pop: 50, rel: null, forme: 80, cars: [], car: null, created: false, name: '' }, s || {});
  if (!s.mig1) { s.mig1 = 1; s.unlimited = false; s.money = Math.max(s.money || 0, 1e9) }
  if (s.cal.t == null) s.cal = { d: 0, t: 480, speed: 1, week: null, done: {} };
  return s;
}
addEventListener('pagehide', () => { if (V.on) try { save() } catch (e) {} }); document.addEventListener('visibilitychange', () => { if (document.hidden && V.on) try { save() } catch (e) {} });
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(V.save)) } catch (e) {} }

// ---------------------------------------------------------------- état
const V = { save: load(), on: false }; window.__V = V;

// ---------------------------------------------------------------- outils 3D
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]) } t.anisotropy = 4; return t }
function facadeTex(wall, seed, night) {
  return canvasTex(256, 512, (g, w, h) => {
    let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    g.fillStyle = wall; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 12; y++) for (let x = 0; x < 5; x++) {
      const lit = night && rnd() < .5; g.fillStyle = lit ? `hsl(40,90%,${60 + rnd() * 20}%)` : night ? '#0b0f18' : `hsl(205,35%,${30 + rnd() * 25}%)`;
      g.fillRect(x * 51 + 10, y * 42 + 10, 31, 26);
      if (!night && rnd() < .25) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x * 51 + 6, y * 42 + 36, 39, 4) }
    }
  });
}
function label(text, col) {
  const t = canvasTex(256, 64, (g, w, h) => { g.fillStyle = 'rgba(8,12,24,.75)'; g.beginPath(); g.roundRect(4, 8, w - 8, h - 16, 18); g.fill(); g.fillStyle = col || '#fff'; let fs = 30; g.font = '700 30px Arial'; const tw = g.measureText(text).width; if (tw > w - 28) { fs = Math.max(16, Math.floor(30 * (w - 28) / tw)); g.font = `700 ${fs}px Arial` } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 1, w - 20) });   // noms longs : police réduite (et largeur max) au lieu d'être coupés
  const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(2.4, .6, 1); s.renderOrder = 10; return s;
}
function sign(text, bg, fg, w = 8) {
  const t = canvasTex(512, 128, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; let fs = 62; g.font = `900 ${fs}px Arial`; while (g.measureText(text).width > W - 36 && fs > 18) { fs -= 3; g.font = `900 ${fs}px Arial` } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 3) });
  const m = new T.Mesh(new T.PlaneGeometry(w, w / 4), new T.MeshBasicMaterial({ map: t })); return m;
}

// ---------------------------------------------------------------- personnages (modèle Mixamo du jeu)
let SRC = null, CLIPS = null, SCALE = 1;
async function loadModel() {
  if (SRC) return;
  const g = await new Promise((ok, ko) => new X.GLTFLoader().load('3d/joueur_reel.glb', ok, undefined, ko));
  SRC = g.scene; CLIPS = {};
  let hb = null; SRC.traverse(o => { if (o.isBone && /Hips$/.test(o.name) && !hb) hb = o });
  const hx = hb ? hb.position.x : 0, hy = hb ? hb.position.y : 0;
  g.animations.forEach(c => { c.tracks.forEach(t => { if (/Hips\.position$/.test(t.name)) { const v = t.values; for (let i = 0; i < v.length; i += 3) { v[i] = hx; v[i + 1] = hy } } }); CLIPS[c.name] = c });
  try { if (CLIPS.course && !CLIPS.marche) CLIPS.marche = makeWalk(CLIPS.course, CLIPS.idle) } catch (e) { console.warn('marche', e) }
  const bb = new T.Box3().setFromObject(SRC, true); SCALE = 1.8 / Math.max(.1, bb.max.y - bb.min.y);
  // coiffures et barbes faites dans Blender (même squelette que le joueur)
  VET = {}; try { const v = await new Promise((ok, ko) => new X.GLTFLoader().load('3d/vetements.glb', ok, undefined, ko)); v.scene.updateMatrixWorld(true); v.scene.traverse(o => { const k = o.isSkinnedMesh && (o.name.match(/^(Top|Bot|Shoe)_[A-Za-z0-9]+/) || [])[0]; if (k) VET[k] = o }) } catch (e) { console.warn('vêtements', e) }
  HAIRS = {}; try { const h = await new Promise((ok, ko) => new X.GLTFLoader().load('3d/coiffures.glb', ok, undefined, ko)); h.scene.updateMatrixWorld(true); h.scene.traverse(o => { const k = o.isSkinnedMesh && (o.name.match(/^(Hair|Beard)_\d/) || [])[0]; if (k) HAIRS[k] = o }) } catch (e) { console.warn('coiffures', e) }
}
let HAIRS = {}, VET = {};
const HAIR_STYLES = ['Hair_0', null, 'Hair_2', 'Hair_3', 'Hair_4'], BEARDS = [null, 'Beard_1', 'Beard_2'];
function addHair(root, look, hc) {
  let body = null; root.traverse(o => { if (o.isSkinnedMesh && /^Body/.test(o.name) && !body) body = o }); if (!body) return;
  const bones = {}; body.skeleton.bones.forEach(b => bones[b.name] = b);
  for (const key of [HAIR_STYLES[(look.hair || 0) % HAIR_STYLES.length], BEARDS[look.beard || 0]]) {
    const src = key && HAIRS[key]; if (!src) continue;
    const mat = src.material.clone(); mat.color = hc.clone().multiplyScalar(2.2); mat.roughness = .85; mat.metalness = 0;
    const m = new T.SkinnedMesh(src.geometry, mat); m.name = key; m.castShadow = true; m.frustumCulled = false;
    body.parent.add(m); m.position.copy(body.position); m.quaternion.copy(body.quaternion); m.scale.copy(body.scale);
    m.bind(new T.Skeleton(src.skeleton.bones.map(b => bones[b.name] || body.skeleton.bones[0]), src.skeleton.boneInverses), body.bindMatrix);
  }
}

// vrais vêtements 3D par-dessus le corps (sweat, doudoune, veste, jean, jogging, baskets montantes / basses)
const TOP_K = { hoodie: 'Top_Hoodie', doudoune: 'Top_Doudoune', veste: 'Top_Veste' }, BOT_K = { jean: 'Bot_Jean', jogging: 'Bot_Jogging' }, SHOE_K = { high: 'Shoe_High', af1: 'Shoe_AF1' };
const SHAPE_OF_TYPE = { court: 'af1', chunky: 'af1', loafer: 'af1', high: 'high', runner: 'run', slip: 'run', boot: 'run' };
function addWear(root, look) {
  let body = null; root.traverse(o => { if (o.isSkinnedMesh && /^Body/.test(o.name) && !body) body = o }); if (!body) return;
  const bones = {}; body.skeleton.bones.forEach(b => bones[b.name] = b); const hide = re => root.traverse(o => { if (o.isMesh && re.test(o.name)) o.visible = false });
  const put = (key, col, rough, sheen) => { const src = VET[key]; if (!src) return false;
    const mat = new T.MeshStandardMaterial({ color: new T.Color(col), roughness: rough, metalness: 0, side: T.DoubleSide }); if (sheen) { mat.envMapIntensity = 1.6 }
    const m = new T.SkinnedMesh(src.geometry, mat); m.name = key; m.castShadow = true; m.frustumCulled = false;
    body.parent.add(m); m.position.copy(body.position); m.quaternion.copy(body.quaternion); m.scale.copy(body.scale);
    m.bind(new T.Skeleton(src.skeleton.bones.map(b => bones[b.name] || body.skeleton.bones[0]), src.skeleton.boneInverses), body.bindMatrix); return true };
  if (!look.kit && TOP_K[look.top] && put(TOP_K[look.top], look.col || '#888', look.top === 'doudoune' ? .32 : look.top === 'veste' ? .55 : .92, look.top === 'doudoune')) hide(/^Tops/);
  if (BOT_K[look.bot] && put(BOT_K[look.bot], look.shorts || '#20232b', look.bot === 'jean' ? .8 : .95)) hide(/^Bottoms/);
  if (SHOE_K[look.shoe] && put(SHOE_K[look.shoe], look.shoesCol || '#eee', .45)) hide(/^Shoes/);
  try { gadgets(root, bones, look) } catch (e) { console.warn('gadgets', e) }
}
// 🎧 AirPods dans les oreilles et ⌚ Apple Watch au poignet : ça se voit sur ton perso
function gadgets(root, bones, look) {
  const find = re => { for (const k in bones) if (re.test(k)) return bones[k]; return null };
  const head = find(/Head$/), hand = find(/LeftHand$/); root.updateWorldMatrix(true, true); const ws = new T.Vector3();
  if (look.pods && head) { head.getWorldScale(ws); const k = 1 / (ws.x || 1), g = new T.Group(); g.scale.setScalar(k); head.add(g); const max = look.pods === 'max';
    const wm = new T.MeshStandardMaterial({ color: max ? 0x2b2d31 : 0xfafafa, roughness: .25, metalness: max ? .6 : .05 });
    if (max) { const band = new T.Mesh(new T.TorusGeometry(.105, .012, 8, 24, Math.PI), wm); band.position.set(0, .1, 0); g.add(band); for (const sx of [-1, 1]) { const c = new T.Mesh(new T.CylinderGeometry(.04, .04, .03, 18), wm); c.rotation.z = Math.PI / 2; c.position.set(sx * .1, .08, 0); g.add(c) } }
    else for (const sx of [-1, 1]) { const bud = new T.Mesh(new T.SphereGeometry(.011, 12, 10), wm); bud.position.set(sx * .077, .085, .005); g.add(bud); const st = new T.Mesh(new T.CylinderGeometry(.004, .004, .028, 8), wm); st.position.set(sx * .079, .066, .012); g.add(st) } }
  if (look.watch && hand) { hand.getWorldScale(ws); const k = 1 / (ws.x || 1), g = new T.Group(); g.scale.setScalar(k); hand.add(g); g.position.y = -.02 * k * (ws.x || 1) / (ws.x || 1);
    const bandC = look.watch === 'ultra' ? 0xff7a1a : 0x1c1d22, band = new T.Mesh(new T.TorusGeometry(.03, .007, 8, 20), new T.MeshStandardMaterial({ color: bandC, roughness: .6 })); band.rotation.x = Math.PI / 2; band.position.y = -.03; g.add(band);
    const face = new T.Mesh(new T.BoxGeometry(.034, .01, .04), new T.MeshStandardMaterial({ color: look.watch === 'ultra' ? 0xd9d2c4 : 0x2a2c30, metalness: .8, roughness: .2 })); face.position.set(0, -.03, -.035); g.add(face);
    const scr = new T.Mesh(new T.PlaneGeometry(.028, .034), new T.MeshBasicMaterial({ color: 0x3aa0ff })); scr.rotation.x = Math.PI / 2; scr.position.set(0, -.03, -.0412); g.add(scr) }
}
function shoeShapeOf(a) { const p = a && a.shoeId && prodOf(a.shoeId); return p ? SHAPE_OF_TYPE[p.type] || 'run' : 'run' }
// ---------------------------------------------------------------- façade de FOOT LOCKER (boutique de sneakers) : vitrines remplies, auvent, enseigne lumineuse, porte vitrée
function storeFront(W, x, z) {
  const G = new T.Group(); G.position.set(x, .2, z - 1); W.add(G); solidRaw(x, z - 1, 26, 12);
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#b9bcc0'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4000; i++) { const v = 160 + Math.random() * 50 | 0; g.fillStyle = `rgba(${v},${v},${v + 3},.5)`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2) } g.strokeStyle = '#8d9095'; g.lineWidth = 2; g.strokeRect(1, 1, 254, 126); g.strokeRect(1, 128, 254, 126);
  const tx = new T.CanvasTexture(c); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(6, 3); tx.colorSpace = T.SRGBColorSpace;
  const beton = new T.MeshStandardMaterial({ map: tx, roughness: .85 }), noir = new T.MeshStandardMaterial({ color: 0x15161a, roughness: .35, metalness: .6 }), verre = new T.MeshPhysicalMaterial({ color: 0xcfe8ff, transparent: true, opacity: .2, roughness: .03, clearcoat: 1 });
  const blanc = new T.MeshStandardMaterial({ color: 0xf6f6f4, roughness: .4 }), glow = new T.MeshBasicMaterial({ color: 0xfff6e4 }), neon = new T.MeshBasicMaterial({ color: 0xb8ff2e });
  const BK = new Map(), bake = (geo, m, px, py, pz) => { geo = geo.index ? geo.toNonIndexed() : geo; geo.translate(px, py, pz); if (!BK.has(m)) BK.set(m, []); BK.get(m).push(geo) };
  const box = (w, h, d, m, px, py, pz) => bake(new T.BoxGeometry(w, h, d), m, px, py, pz);
  // volume béton + étage à ailettes noires
  box(26, 4.8, 9.9, beton, 0, 2.4, -1.05); box(26, 3.4, 12, beton, 0, 6.5, 0); box(26, .12, 2.2, new T.MeshStandardMaterial({ color: 0xe9e7e2, roughness: .5 }), 0, .06, 4.95); box(26, .2, 2.2, beton, 0, 4.7, 4.95); box(.3, 4.8, 2.2, beton, -12.85, 2.4, 4.95); box(.3, 4.8, 2.2, beton, 12.85, 2.4, 4.95); for (let k = -12.5; k <= 12.5; k += 1.25) box(.18, 3.2, .35, noir, k, 6.5, 6.1);
  box(26.4, .3, 12.4, noir, 0, 8.3, 0);
  // rez-de-chaussée : grandes vitrines + porte au centre
  for (const [px, w] of [[-7.6, 9.6], [7.6, 9.6]]) { box(w, 3.9, .05, verre, px, 2.05, 6.02) }
  for (const px of [-12.6, -2.7, 2.7, 12.6]) box(.25, 4.2, .3, noir, px, 2.1, 6); box(26, .3, .35, noir, 0, 4.2, 6); box(26, .15, .35, noir, 0, .08, 6);
  // porte coulissante vitrée + tapis d'entrée
  box(2.5, 3.6, .04, verre, -1.2, 1.9, 6.05); box(2.5, 3.6, .04, verre, 1.2, 1.9, 6.07); box(.06, 1.2, .06, noir, -.1, 1.8, 6.1); box(.06, 1.2, .06, noir, .1, 1.8, 6.12);
  const mat = new T.Mesh(new T.PlaneGeometry(3.6, 1.6).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x222428, roughness: 1 })); mat.position.set(0, .02, 7); G.add(mat);
  // auvent + spots
  box(26.6, .35, 2.4, noir, 0, 4.55, 7.1); for (let k = -11; k <= 11; k += 2.75) { const sp = new T.Mesh(new T.CircleGeometry(.14, 16).rotateX(Math.PI / 2), glow); sp.position.set(k, 4.36, 7.4); G.add(sp) }
  // enseigne lumineuse (lettres néon sur caisson noir) + bandeau
  const sg = sign('FOOT LOCKER', '#0c0d10', '#ffffff', 14); sg.position.set(0, 5.6, 6.2); sg.scale.set(1.15, 1.15, 1); G.add(sg);
  box(14.8, .06, .06, neon, 0, 6.38, 6.32); box(14.8, .06, .06, neon, 0, 4.85, 6.32);
  // vitrines : fond lumineux, 3 étagères éclairées de chaque côté, podium central avec la paire star
  const kOf = p => p.type + ':' + (p.logo || 'onde') + ':' + (p.mat || ''), base = SHOE_CAT.filter(p => p.t !== 'crampon'), freq = {}; base.forEach(p => freq[kOf(p)] = (freq[kOf(p)] || 0) + 1);
  const top = Object.keys(freq).sort((a, b) => freq[b] - freq[a]).slice(0, 3), IT = [], pool = base.filter(p => top.includes(kOf(p)));   // 3 silhouettes seulement en vitrine → peu d'appels de rendu, couleurs variées
  for (const sx of [-1, 1]) { const cx = sx * 7.6; box(9.4, 3.6, .05, glow, cx, 2.1, 4.0);
    for (let r = 0; r < 3; r++) { box(9, .05, .5, blanc, cx, .9 + r * .9, 4.6); for (let k = 0; k < 6; k++) { const P = pool[(k + r * 6 + (sx > 0 ? 9 : 0)) % pool.length], px = cx - 3.6 + k * 1.45; IT.push({ p: P, x: px - .07, y: .93 + r * .9, z: 4.65, ry: .35 }, { p: P, x: px + .1, y: .93 + r * .9, z: 4.75, ry: .27 }) } } }
  pool.slice(0, 2).forEach((P, i) => IT.push({ p: P, x: i ? 7.6 : -7.6, y: .72, z: 5.4, ry: .5, s: 2 }));
  shoeInstances(IT, G);
  for (const px of [-7.6, 7.6]) bake(new T.CylinderGeometry(.6, .6, .7, 32), blanc, px, .35, 5.4);
  // jardinières + banc + range-vélos
  const feuil = new T.MeshStandardMaterial({ color: 0x3f6e34, roughness: .9 });
  for (const px of [-13.6, 13.6]) { box(1.4, .7, 1.4, noir, px, .35, 7.6); for (let k = 0; k < 5; k++) bake(new T.IcosahedronGeometry(.42, 1), feuil, px + Math.cos(k * 1.3) * .3, 1 + (k % 2) * .25, 7.6 + Math.sin(k * 1.3) * .3) }
  box(2.2, .12, .5, new T.MeshStandardMaterial({ color: 0x8a5a36, roughness: .6 }), -10, .5, 8.2); for (const k of [-.9, .9]) box(.08, .5, .45, noir, -10 + k, .25, 8.2);
  // fusion : une seule géométrie par matériau (≈ 10 appels de rendu au lieu de ~230)
  for (const [m, list] of BK) {
    const att = {}; for (const k of ['position', 'normal', 'uv']) { const n = list.reduce((a, g) => a + g.attributes[k].array.length, 0), arr = new Float32Array(n); let o = 0; for (const g of list) { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length } att[k] = new T.BufferAttribute(arr, k === 'uv' ? 2 : 3) }
    const geo = new T.BufferGeometry(); for (const k in att) geo.setAttribute(k, att[k]); geo.computeBoundingSphere();
    const o = new T.Mesh(geo, m); o.castShadow = o.receiveShadow = m !== verre && m !== glow && m !== neon; G.add(o); list.forEach(g => g.dispose());
  }
}
// ---------------------------------------------------------------- vrais personnages (MPFB / MakeHuman : visages, coiffures, vêtements 3D séparés)
// chaque perso a son propre fichier (identité fixe : on le retrouve toujours pareil) ; les animations Mixamo du jeu sont retargetées dessus
const PERSO = {};
const ALPHA_MAT = /eyebrow|eyelash|short0|hair|ponytail|bob0|afro|braid|long0/i;
function persoSrc(id) {
  return PERSO[id] = PERSO[id] || new Promise((ok, ko) => new X.GLTFLoader().load('3d/persos/' + id + '.glb', ok, undefined, ko)).then(g => {
    g.scene.traverse(m => { if (!m.isMesh) return; m.castShadow = true; m.frustumCulled = false; const M = m.material, a = ALPHA_MAT.test(M.name); M.transparent = false; M.depthWrite = true; M.opacity = 1; M.alphaTest = a ? .5 : 0; M.side = a ? T.DoubleSide : T.FrontSide });
    const rt = makeRetargeter(X.SU.clone(SRC), g.scene), clips = {};
    for (const k of ['idle', 'course', 'marche']) if (CLIPS[k]) clips[k] = rt(CLIPS[k]);
    return { scene: g.scene, clips };
  });
}
async function makePerso(id) {
  const s = await persoSrc(id), root = X.SU.clone(s.scene); root.traverse(o => { if (o.isMesh) o.frustumCulled = false });
  const mixer = new T.AnimationMixer(root), A = { idle: mixer.clipAction(s.clips.idle), course: mixer.clipAction(s.clips.course) }; if (s.clips.marche) { A.marche = mixer.clipAction(s.clips.marche); A.marche.play(); A.marche.setEffectiveWeight(0) }
  A.idle.play(); A.course.play(); A.course.setEffectiveWeight(0); A.idle.time = Math.random() * 2;
  const g = new T.Group(); g.add(root);
  const blob = new T.Mesh(new T.CircleGeometry(.4, 16).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28, depthWrite: false })); blob.position.y = .02; g.add(blob);
  return { g, root, mixer, A, v: 0, real: true };
}
const shirtCache = {};
function shirtMat(orig, col, img, bb) {
  const key = (img || col) + ''; const m = new T.MeshStandardMaterial({ map: orig.map || null, color: 0xffffff, roughness: .8 });
  const U = { uCol: { value: new T.Color(col) }, uImg: { value: img ? kitTex(img) : null }, uHas: { value: img ? 1 : 0 }, uW: { value: bb.max.x - bb.min.x }, uY0: { value: bb.min.y }, uH: { value: bb.max.y - bb.min.y } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBP;varying vec3 vBN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBP=position;vBN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBP;varying vec3 vBN;uniform vec3 uCol;uniform sampler2D uImg;uniform float uHas,uW,uY0,uH;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));vec3 c=uCol;
      if(uHas>.5){float qx=clamp(.5+vBP.x/uW,.01,.99),qy=clamp((vBP.y-uY0)/uH*.94+.02,.01,.99);vec2 q=vec2(qx,qy);if(vBN.z<-.15)q=vec2(1.-qx,qy>.8?qy:.16);c=texture2D(uImg,q).rgb;l=mix(l,.2,.6);}
      diffuseColor.rgb=c*clamp(.55+l*2.8,.62,1.22);`);
  };
  m.customProgramCacheKey = () => 'vshirt' + (img ? 1 : 0); return m;
}
const kitT = {};
function kitTex(f) { if (!kitT[f]) { const t = new T.TextureLoader().load('3d/kits/' + f); t.colorSpace = T.SRGBColorSpace; kitT[f] = t } return kitT[f] }
// 📱 foule : sur téléphone, seuls les personnages les plus proches et devant la caméra sont dessinés et animés
const FOLK = new Set();
function folkTick(dt) {
  if (!V.mob || V.gfx === 'qual') return; V.folkT = (V.folkT || 0) - dt; if (V.folkT > 0) return; V.folkT = .2;
  const c = V.cam.position, f = V.cam.getWorldDirection(V.folkF || (V.folkF = new T.Vector3())), me = V.me && V.me.root, L = [], p = V.folkP || (V.folkP = new T.Vector3()), far = V.walk ? 70 : V.inside ? 32 : 48, max = V.walk ? 30 : V.gfx === 'perf' ? 9 : 14;
  for (const o of FOLK) { let q = o, shown = true; while (q.parent) { q = q.parent; if (!q.visible) shown = false } if (q !== V.S) { if (o.userData.seen) FOLK.delete(o); else o.visible = true; continue } o.userData.seen = 1; if (o === me) { o.visible = true; continue } if (!shown) { o.visible = false; continue }
    o.parent.getWorldPosition(p); const dx = p.x - c.x, dy = p.y + 1 - c.y, dz = p.z - c.z, d = Math.hypot(dx, dy, dz), ahead = dx * f.x + dy * f.y + dz * f.z; if (d > far || (ahead < d * .25 && d > 3) || (V.inside && Math.abs(dy) > 5)) { o.visible = false; continue } L.push([d, o]) }
  L.sort((a, b) => a[0] - b[0]); L.forEach(([, o], i) => { o.visible = i < max });
}
function makePerson(look) {
  const root = X.SU.clone(SRC); root.scale.setScalar(SCALE * (look.h || 1)); FOLK.add(root);
  const sk = new T.Color(...SKINS[look.skin % SKINS.length]), hc = new T.Color(...HAIRC[look.hairC % HAIRC.length]);
  root.traverse(o => {
    if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; const n = o.name;
    if (/^Tops/.test(n)) { o.geometry.computeBoundingBox(); o.material = shirtMat(o.material, look.col || '#888', look.kit, o.geometry.boundingBox) }
    else if (/^Bottoms/.test(n)) { o.material = o.material.clone(); o.material.color = new T.Color(look.shorts || '#20232b') }
    else if (/^Body/.test(n)) { o.material = o.material.clone(); o.material.color = sk.clone().multiplyScalar(1.12) }
    else if (/^Shoes/.test(n)) { o.material = o.material.clone(); o.material.color = new T.Color(look.shoesCol || '#eee').multiplyScalar(1.6) }
    else if (/^Hair/.test(n)) { if (look.hair === 1) o.visible = false; else { o.material = new T.MeshStandardMaterial({ color: hc, roughness: .85 }) } }
    else if (/^Eyelash/.test(n)) o.visible = false;
  });
  addHair(root, look, hc); addWear(root, look);
  const mixer = new T.AnimationMixer(root), A = {};
  for (const k of ['idle', 'course', 'tete', 'frappe', 'controle']) if (CLIPS[k]) A[k] = mixer.clipAction(CLIPS[k]);
  A.idle.play(); A.course.play(); A.course.setEffectiveWeight(0);
  const g = new T.Group(); g.add(root);
  const blob = new T.Mesh(new T.CircleGeometry(.45, 16).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .3, depthWrite: false })); blob.position.y = .02; g.add(blob);
  return { g, root, mixer, A, v: 0 };
}
// 🚶 une vraie marche (dérivée de la course : foulée et balancement des bras réduits, tronc plus droit) pour les passants
function makeWalk(run, idle) {
  const tracks = run.tracks.map(t => { const c = t.clone(), v = c.values;
    if (/quaternion$/.test(t.name)) { const ref = idle && idle.tracks.find(q => q.name === t.name), r0 = ref ? ref.values : v, q0 = new T.Quaternion(r0[0], r0[1], r0[2], r0[3]), q = new T.Quaternion(), k = /Spine|Neck|Head/.test(t.name) ? .25 : /Arm|Hand|Shoulder/.test(t.name) ? .4 : .55;
      for (let i = 0; i < v.length; i += 4) { q.set(v[i], v[i + 1], v[i + 2], v[i + 3]); q.copy(q0.clone().slerp(q, k)); v[i] = q.x; v[i + 1] = q.y; v[i + 2] = q.z; v[i + 3] = q.w } }
    else if (/position$/.test(t.name)) { let m = 0; const n = v.length / 3; for (let i = 2; i < v.length; i += 3) m += v[i] / n; for (let i = 2; i < v.length; i += 3) v[i] = m + (v[i] - m) * .35 }
    return c });
  return new T.AnimationClip('marche', run.duration, tracks);
}
function animate(P, speed, dt) {
  const m = Math.min(1, speed / 1.2); P.v += (m - P.v) * Math.min(1, dt * 8);
  const W = P.A.marche;
  if (!W && P.mixer && CLIPS && CLIPS.marche && !P.real) { P.A.marche = P.mixer.clipAction(CLIPS.marche); P.A.marche.play(); P.A.marche.setEffectiveWeight(0) }
  const w = P.A.marche, walk = w && speed < 2.8 ? 1 : 0; P.w = (P.w || 0) + (walk - (P.w || 0)) * Math.min(1, dt * 6);
  if (w) { w.setEffectiveWeight(P.v * P.w); w.timeScale = Math.max(.55, Math.min(1.5, speed / 1.45)) }
  P.A.course.setEffectiveWeight(P.v * (w ? 1 - P.w : 1)); P.A.course.timeScale = Math.max(.6, Math.min(2.2, speed / 3)); P.A.idle.setEffectiveWeight(1 - P.v);
  if (!P.root || P.root.visible || !V.mob) P.mixer.update(dt);
}

// ---------------------------------------------------------------- décor Blender (ville_assets.glb) en instances
let ASSETS = null;
async function loadAssets() {
  if (ASSETS) return; const g = await new Promise((ok, ko) => new X.GLTFLoader().load('3d/ville_assets.glb', ok, undefined, ko)); ASSETS = {};
  const g2 = await new Promise((ok, ko) => new X.GLTFLoader().load('3d/lieux.glb', ok, undefined, ko));
  g2.scene.children.forEach(o => { ASSETS[o.name] = o; o.traverse(m => { if (m.isMesh) { m.castShadow = !/piste|tarmac|parvis|pelouse|sol/.test(m.material.name); m.receiveShadow = true; if (/lampe|lumiere|led|ecran|fenetre_jour/.test(m.material.name)) m.material.toneMapped = false } }) });
  g.scene.children.forEach(o => { ASSETS[o.name] = o; o.updateMatrixWorld(true); o.traverse(m => { if (m.isMesh && /lampe|feu_|phare/.test(m.material.name)) m.material.toneMapped = false }) });
  // voitures refaites dans Blender (vraies proportions, vitres, jantes, phares) : remplacent les anciennes
  for (const f of ['3d/voitures.glb', '3d/voitures2.glb']) try { const g3 = await new Promise((ok, ko) => new X.GLTFLoader().load(f, ok, undefined, ko)); g3.scene.children.forEach(o => { if (/^voiture_/.test(o.name)) { o.position.set(0, 0, 0); o.updateMatrixWorld(true); o.traverse(m => { if (m.isMesh && /phare|feu_/.test(m.material.name)) m.material.toneMapped = false }); ASSETS[o.name] = o } }) } catch (e) { console.warn('voitures', e) }
}
function place(name, x, z, ry, s, col) { (V.inst[name] = V.inst[name] || []).push([x, z, ry || 0, s || 1, col]) }
const SHADOW = { imm_haussmann: 1, imm_moderne: 1, maison: 1, arbre: 1, arbre2: 1 };
function finalize(W) {
  const m = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), sc = new T.Vector3(), up = new T.Vector3(0, 1, 0), c = new T.Color();
  for (const name in V.inst) {
    const tpl = ASSETS && ASSETS[name], L = V.inst[name]; if (!tpl || !L.length) continue;
    tpl.traverse(mesh => {
      if (!mesh.isMesh) return; const local = mesh.matrixWorld.clone();
      const tint = mesh.material.name === 'carrosserie';   // découpé en cases (le téléphone ne dessine que ce qui est proche et devant)
      cellInst(T, W, mesh.geometry, mesh.material, L.length, i => { const [x, z, ry, s] = L[i]; return m.compose(p.set(x, name.startsWith('voiture') ? 0 : .2, z), q.setFromAxisAngle(up, ry), sc.set(s, s, s)).multiply(local) }, { cast: !!SHADOW[name], far: /^imm|maison/.test(name) ? 0 : 300, color: tint ? i => c.set(L[i][4] || 0xdddddd) : null });
    });
  }
}
function model(name, x, z, ry, s, W) { const t = ASSETS[name]; if (!t) return new T.Group(); const o = t.clone(true); o.position.set(x, 0, z); o.rotation.y = ry || 0; o.scale.setScalar(s || 1); W.add(o); return o }
const crowdCache = {};
function crowdTex(C) {
  if (crowdCache[C.id]) return crowdCache[C.id];
  const seat = { marseille: '#2aa7e0', paris: '#1b2f6e', madrid: '#f2f2f2', barcelone: '#9e1b4f', londres: '#d2242a', lyon: '#c8102e', monaco: '#e2001a' }[C.id] || '#888';
  const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#1b1d22'; g.fillRect(0, 0, w, h); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const r = Math.random(); g.fillStyle = r < .55 ? seat : r < .7 ? '#ffffff' : r < .8 ? '#222' : `hsl(${Math.random() * 360},40%,40%)`; g.fillRect(x * 8 + 1, y * 8 + 3, 6, 5); g.fillStyle = ['#f1c7a8', '#c68a62', '#6e452b', '#3f2618'][(Math.random() * 4) | 0]; g.beginPath(); g.arc(x * 8 + 4, y * 8 + 2, 1.8, 0, 7); g.fill() } }, [14, 3]);
  return (crowdCache[C.id] = t);
}
function solidRaw(x, z, w, d) { V.solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }) }
// ---------------------------------------------------------------- la ville
const BLOCK = 44, ROAD = 12, N = 5, SPAN = N * BLOCK + (N + 1) * ROAD, HALF = SPAN / 2;
const lotCenter = (i, j) => [-HALF + ROAD + i * (BLOCK + ROAD) + BLOCK / 2, -HALF + ROAD + j * (BLOCK + ROAD) + BLOCK / 2];
async function loadRealSafe(id) {
  if (!isReal(id)) return null;
  for (let k = 0; k < 3; k++) { try { const R = await loadReal(id); V.realErr = null; return R } catch (e) { V.realErr = (e && e.message) || String(e); console.warn('ville réelle', e); await new Promise(r => setTimeout(r, 800)) } }
  return null;
}
function buildCity(S) {
  const W = new T.Group(); S.add(W); V.solids = []; V.spots = []; V.mateSpots = []; V.DOORS = null; V.stGate = null; V.extraDoors = []; V.inst = {}; V.vitrines = null; V.real = null; V.lyon = null; V.traffic = null;
  if (isReal(cityOf().id) && !(V.realR && V.realR.id === cityOf().id)) setTimeout(() => panel(`<h2>⚠️ ${cityOf().n} n'a pas pu se charger</h2><p>Le vrai quartier n'a pas pu être téléchargé${V.realErr ? ' : <small>' + V.realErr + '</small>' : ''}. Vérifie ta connexion puis réessaie.</p><button class="big" data-v="r">🔄 Réessayer</button>`, () => { closePanel(); leave(); V.api.back && V.api.back(); setTimeout(() => location.reload(), 200) }), 600);
  if (V.realR && V.realR.id === cityOf().id) { // vraie ville : plus de ville inventée
    if (V.S && V.S.fog) { const f = (V.realR.C.fog || [140, 650]).map(x => x * (V.gfx === 'perf' ? .45 : V.gfx === 'mob' ? .8 : 1)); V.S.fog.near = f[0]; V.S.fog.far = f[1]; V.cam.far = Math.max(V.gfx === 'qual' ? 900 : 520, f[1] + 150); V.cam.updateProjectionMatrix() }
    V.bulbs = new T.MeshBasicMaterial({ color: 0xfff1c2 }); buildReal(V.realR, W, T, X, V, { sign, label, model, place, finalize, cityOf, HOUSES, HOTELS, RESTOS, CLUBS }); try { buildTerraces(W) } catch (e) { console.warn('terrasses', e) } V.world = V.world || W; try { V.world = W; autorouteSpot() } catch (e) { console.warn('autoroute', e) } try { mateHomes() } catch (e) { console.warn('coéquipiers', e) } try { airportLife(W) } catch (e) { console.warn('aéroport', e) } try { for (const sp of V.spots) if (inBuilding(V.realR, sp.x, sp.z)) { const q = escapeOut(V.realR, sp.x, sp.z); sp.x = q.x; sp.z = q.z } for (const k in V.homes || {}) { const h = V.homes[k]; if (h && inBuilding(V.realR, h[0], h[1])) { const q = escapeOut(V.realR, h[0], h[1]); h[0] = q.x; h[1] = q.z } } } catch (e) { console.warn('sorties', e) } try { V.DOORS = makeDoors(T, { V, R: V.realR, W, toastV, fadeV, makePerson, randLook, roomVis, inBuilding, inside: realInside, animate }) } catch (e) { console.warn('portes', e); V.DOORS = null } try { const ga = V.garageAt && V.garageAt[V.save.home], h = V.homes && V.homes[V.save.home]; const q = ga || (h && { x: h[0] + 5, z: h[1] }); if (q) { const q2 = inBuilding(V.realR, q.x, q.z) ? escapeOut(V.realR, q.x, q.z) : q; V.spots.push({ x: q2.x, z: q2.z, r: 3, kind: 'garage', name: 'Ton garage' }) } } catch (e) {}
    V.traffic = makeTraffic(V.realR, T, W, ['voiture_citadine', 'voiture_berline', 'voiture_suv', 'voiture_citadine', 'voiture_break', 'voiture_berline', 'voiture_gclass', 'voiture_911'].map(n => ASSETS && ASSETS[n]).filter(Boolean), V.lo ? 18 : 32); if (V.traffic) V.traffic.solids = V.solids; try { V.street = makeStreetLife(V.realR, T, W, ['voiture_citadine', 'voiture_berline', 'voiture_suv', 'voiture_break', 'voiture_gclass'].map(n => ASSETS && ASSETS[n]).filter(Boolean), V.realR.C) } catch (e) { console.warn('rue', e); V.street = null }
    return W;
  }
  const solid = solidRaw;
  // sol : asphalte, marquages, passages piétons, trottoirs avec bordures
  const an = V.aniso || 4, st = /lille|lens|brux|amiens|reims|valenc|rouen|havre|londr|manch|liver|dortm|munich|berlin|amster/i.test(cityOf().n) ? 'paris' : /nice|monaco|montp|toulo|nîmes|ajacc|basti|milan|rome|naples|turin|lisb|porto|sévil|valence|madrid|barcel|istanb/i.test(cityOf().n) ? 'marseille' : 'lyon';
  const asph = asphalt(T, an); asph.repeat.set((SPAN + 400) / 7, (SPAN + 400) / 7); const herbe = grassTex(T, an); herbe.repeat.set(6, 6);
  const terre = new T.Mesh(new T.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x5f8a45, roughness: 1 })); terre.position.y = -.06; W.add(terre);
  const ground = new T.Mesh(new T.PlaneGeometry(SPAN + 400, SPAN + 400).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: asph, roughness: .92 })); ground.receiveShadow = true; W.add(ground);
  const tiles = paving(T, an, st); tiles.repeat.set((BLOCK + 3) / 6.4, (BLOCK + 3) / 6.4);
  const walk = new T.MeshStandardMaterial({ map: tiles, roughness: .9 }), curb = new T.MeshStandardMaterial({ color: 0xc9c6c0, roughness: .8 });
  const white = new T.MeshBasicMaterial({ color: 0xe9e9e4 }), yel = new T.MeshBasicMaterial({ color: 0xe8c547 });
  const dashG = new T.PlaneGeometry(3, .18).rotateX(-Math.PI / 2), nD = Math.ceil(SPAN / 7) * (N + 1) * 2, dashes = new T.InstancedMesh(dashG, white, nD); let di = 0; const mm = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), sc1 = new T.Vector3(1, 1, 1);
  const zebraG = new T.PlaneGeometry(.55, 4.2).rotateX(-Math.PI / 2), zebra = new T.InstancedMesh(zebraG, white, (N + 1) * (N + 1) * 4 * 7); let zi = 0;
  for (let k = 0; k <= N; k++) {
    const c = -HALF + ROAD / 2 + k * (BLOCK + ROAD);
    for (let t = -HALF; t < HALF; t += 7) {
      const inX = ((t + HALF) % (BLOCK + ROAD)) < ROAD + 2; if (inX) continue;   // pas de marquage dans les carrefours
      dashes.setMatrixAt(di++, mm.compose(new T.Vector3(t, .03, c), q.identity(), sc1)); dashes.setMatrixAt(di++, mm.compose(new T.Vector3(c, .03, t), q.setFromAxisAngle(up, Math.PI / 2), sc1));
    }
    for (const sgn of [-1, 1]) { // lignes de rive continues
      const e1 = new T.Mesh(new T.PlaneGeometry(SPAN, .12).rotateX(-Math.PI / 2), white); e1.position.set(0, .025, c + sgn * (ROAD / 2 - .7)); W.add(e1);
      const e2 = e1.clone(); e2.rotation.y = Math.PI / 2; e2.position.set(c + sgn * (ROAD / 2 - .7), .025, 0); W.add(e2);
    }
    for (let l = 0; l <= N; l++) { // passages piétons aux 4 entrées de chaque carrefour
      const cz = -HALF + ROAD / 2 + l * (BLOCK + ROAD);
      for (const [ox, oz, rot] of [[ROAD / 2 + 2.3, 0, 0], [-ROAD / 2 - 2.3, 0, 0], [0, ROAD / 2 + 2.3, 1], [0, -ROAD / 2 - 2.3, 1]])
        for (let st = -3; st <= 3; st++) { const px = c + ox + (rot ? st * 1.2 : 0), pz = cz + oz + (rot ? 0 : st * 1.2); zebra.setMatrixAt(zi++, mm.compose(new T.Vector3(px, .028, pz), q.setFromAxisAngle(up, rot ? Math.PI / 2 : 0), sc1)) }
    }
  }
  dashes.count = di; zebra.count = zi; W.add(dashes); W.add(zebra);
  V.bulbs0 = new T.MeshBasicMaterial({ color: 0xffe7b8 });
  const gazon = new T.MeshStandardMaterial({ map: herbe, roughness: 1 });
  // mêmes immeubles que les vraies villes : boutiques au rez-de-chaussée, étages, vrai toit
  const etage = new T.MeshStandardMaterial({ map: floorTex(T, st, an), roughness: .9 }), toit = new T.MeshStandardMaterial({ map: roofTex(T, st, an), roughness: .85 }), IMM = []; etage.name = 'Facade_f';
  const rez = [0, 1, 2, 3, 4].map(i => { const t = rdc(T, i, st, V.mob, an); t.flipY = false; t.repeat.set(.5, 1); const m = new T.MeshStandardMaterial({ map: t, roughness: .85 }); m.name = 'RDC_f' + i; m.emissiveMap = t; m.emissive = new T.Color(0xffe2b0); m.emissiveIntensity = 0; return m }); V.vitrines = rez;
  const imm = (x, z, w, d, n) => { const h = [14, 17, 20, 23][n % 4], k = [w, d, h, n % 5].join(); let v = IMM.find(a => a.k === k); if (!v) IMM.push(v = { k, g: blockGeo(T, w, h, d, st), m: [rez[n % 5], etage, toit], L: [] }); v.L.push([x, z, n]); solidRaw(x, z, w, d) };
  const roofM = new T.MeshStandardMaterial({ color: 0x3a3b40, roughness: .9 });
  const buissons = [], buisson = (x, z, ry, k = 1) => buissons.push([x, z, ry, k]), arbres = [], tree = (x, z) => arbres.push([x, z]);
  const lot = (i, j) => { const [x, z] = lotCenter(i, j); const cb = new T.Mesh(new T.BoxGeometry(BLOCK + 3.4, .16, BLOCK + 3.4), curb); cb.position.set(x, .08, z); W.add(cb); const sw = new T.Mesh(new T.BoxGeometry(BLOCK + 3, .2, BLOCK + 3), walk); sw.position.set(x, .1, z); sw.receiveShadow = true; W.add(sw); return [x, z] };
  // occupation des îlots
  const plan = {};
  plan['2,2'] = 'parc'; plan['1,2'] = 'concession'; plan['4,0'] = 'gare'; plan['3,1'] = 'boulangerie'; plan['1,1'] = 'fastfood'; plan['3,3'] = 'pizzeria'; plan['1,3'] = 'supermarche'; plan['2,1'] = 'centre'; plan['1,0'] = 'apple'; plan['2,0'] = 'maillots'; plan['3,0'] = 'chaussures'; plan['0,2'] = 'city'; plan['4,2'] = 'immo'; plan['0,3'] = 'luxe';
  plan['0,4'] = 'h_studio'; plan['1,4'] = 'h_maison'; plan['3,4'] = 'h_villa'; plan['4,4'] = 'h_penthouse'; plan['2,4'] = 'parc';
  let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const kind = plan[i + ',' + j], [x, z] = lot(i, j);
    if (!kind) { // vrais immeubles : haussmanniens en front de rue, tours modernes, pavillons
      const type = (i * 7 + j * 3 + cityOf().n.length) % 5;
      if (type < 4) { let n = i * 5 + j * 3; for (const sz of [-1, 1]) for (const sx of [-1, 1]) imm(x + sx * 10.6, z + sz * 14.5, 20.8, 12.4, n++);
        const cour = new T.Mesh(new T.PlaneGeometry(BLOCK - 2, 14).rotateX(-Math.PI / 2), gazon); cour.position.set(x, .21, z); cour.receiveShadow = true; W.add(cour); for (let k = -2; k <= 2; k++) buisson(x + k * 7, z, k, 1); for (const k of [-1, 1]) tree(x + k * 11, z + 2.5) }
      else { for (const sz of [-1, 1]) for (const sx of [-1, 1]) { const hx = x + sx * 11, hz = z + sz * 12; place('maison', hx, hz, sz > 0 ? Math.PI : 0, 1); solid(hx + 1.5, hz, 16, 9); place('haie', hx - 3, hz - sz * 7.5, 0, 1); place('haie', hx + 3.5, hz - sz * 7.5, 0, 1) }
        const g = new T.Mesh(new T.PlaneGeometry(BLOCK - 2, BLOCK - 2).rotateX(-Math.PI / 2), gazon); g.position.set(x, .205, z); W.add(g) }
      continue;
    }
    if (/^(boulangerie|fastfood|pizzeria|apple|maillots|chaussures|immo|luxe|supermarche|centre)$/.test(kind) && kind !== 'centre') for (const sx of [-1, 1]) { const bx = x + sx * 15, bz = z + 15, bd = new T.Mesh(new T.PlaneGeometry(11, 7).rotateX(-Math.PI / 2), gazon); bd.position.set(bx, .215, bz); bd.receiveShadow = true; W.add(bd); for (let k = -2; k <= 2; k++) buisson(bx + k * 2.1, bz + 2.6, k, .7); place('banc', bx, bz - 4.6, Math.PI, 1); place('poubelle', bx + 2.2, bz - 4.5, 0, 1) }
    if (/^(boulangerie|fastfood|pizzeria|apple|maillots|immo|luxe)$/.test(kind)) for (const sx of [-1, 1]) imm(x + sx * 10.6, z - 17, 20.8, 9, i * 3 + j + (sx > 0 ? 1 : 0));
    if (kind === 'supermarche') for (const sx of [-1, 1]) imm(x + sx * 10.6, z - 18.4, 20.8, 6.4, i + j + (sx > 0 ? 1 : 0));
    if (kind === 'concession' || kind === 'centre') { const w = kind === 'centre' ? 20 : 31, b = new T.Mesh(blockGeo(T, w, 9, 2, st), [rez[3], etage, toit]); b.position.set(x, .2, z - 20); b.castShadow = b.receiveShadow = true; W.add(b); solidRaw(x, z - 20, w, 2) }
    if (kind === 'city' || kind === 'parc') {
      const grass = new T.Mesh(new T.PlaneGeometry(BLOCK, BLOCK).rotateX(-Math.PI / 2), gazon); grass.position.set(x, .19, z); grass.receiveShadow = true; W.add(grass);
      for (let k = 0; k < 8; k++) tree(x + (rnd() - .5) * (BLOCK - 6), z + (kind === 'parc' ? (rnd() - .5) * (BLOCK - 6) : (rnd() < .5 ? -1 : 1) * (BLOCK / 2 - 3)));
    }
    if (kind === 'gare') {
      const g = model('gare', x + 6, z - 6, 0, 1, W); solidRaw(x + 6, z - 6 - 4, 64, 20);
      const s = sign('🚆 GARE ' + cityOf().n.toUpperCase(), '#7a1b1b', '#fff', 16); s.position.set(x + 6, 20.5, z + 2.3); W.add(s);
      V.spots.push({ x: x + 6, z: z + 5, r: 6, kind: 'travel', mode: 'train', name: 'Gare' });
      continue;
    }
    if (kind === 'boulangerie' || kind === 'fastfood' || kind === 'pizzeria' || kind === 'supermarche') {
      const L = { boulangerie: ['BOULANGERIE', '#12264a', '#f3e3c3'], fastfood: ['BURGER HOUSE', '#c4161c', '#ffd21f'], pizzeria: ['PIZZERIA NAPOLI', '#0d5c2e', '#fff'], supermarche: ['SUPERMARCHÉ', '#0f6b38', '#fff'] }[kind];
      model(kind, x, z - 4, 0, 1, W); solidRaw(x, z - 3, kind === 'supermarche' ? 36 : 22, kind === 'supermarche' ? 22 : 14);
      const s = sign(L[0], L[1], L[2], 12); s.position.set(x, kind === 'supermarche' ? 9 : kind === 'fastfood' ? 9.8 : 7.6, z - 4 + (kind === 'supermarche' ? 6.4 : kind === 'fastfood' ? 7.3 : kind === 'pizzeria' ? 5.4 : 3.5)); W.add(s);
      for (const t of [-1, 1]) tree(x + t * 18, z + 16);
      V.spots.push({ x, z: z + 9, r: 5.5, kind: 'food', food: kind, name: L[0] });
      continue;
    }
    if (kind === 'concession') {
      const b = new T.Mesh(new T.BoxGeometry(30, 7, 14), new T.MeshStandardMaterial({ color: 0x1a1d24, metalness: .5, roughness: .3 })); b.position.set(x, 3.5, z - 12); b.castShadow = true; W.add(b); solid(x, z - 12, 30, 14);
      const g2 = new T.Mesh(new T.PlaneGeometry(28, 5), new T.MeshStandardMaterial({ color: 0x9fd3ff, roughness: .05, metalness: .6, transparent: true, opacity: .75 })); g2.position.set(x, 2.8, z - 4.98); W.add(g2);
      const s = sign('MERCEDES · BMW · PORSCHE · FERRARI', '#111', '#ffffff', 14); s.position.set(x, 6.2, z - 4.95); W.add(s);
      const floor = new T.Mesh(new T.PlaneGeometry(BLOCK - 4, 18).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x55585e, roughness: .4, metalness: .3 })); floor.position.set(x, .215, z + 8); W.add(floor);
      CARS_SHOP.forEach((c, k) => { place(c.m, x - 16 + k * 8, z + 8, Math.PI / 2, 1, c.col) });
      V.spots.push({ x, z: z + 1, r: 6, kind: 'cars', name: 'Concession auto' });
      continue;
    }
    if (kind === 'centre') {
      const grass = new T.Mesh(new T.PlaneGeometry(BLOCK, BLOCK).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x3a8a3a, roughness: 1 })); grass.position.set(x, .19, z); W.add(grass);
      for (let k = 0; k < 6; k++) { const c = new T.Mesh(new T.ConeGeometry(.25, .5, 8), new T.MeshStandardMaterial({ color: 0xff7a1a })); c.position.set(x - 10 + k * 4, .45, z + 6); W.add(c) }
      const b = new T.Mesh(new T.BoxGeometry(18, 5, 8), new T.MeshStandardMaterial({ color: 0x24314f })); b.position.set(x, 2.5, z - 15); b.castShadow = true; W.add(b); solid(x, z - 15, 18, 8);
      const s = sign('CENTRE D\'ENTRAÎNEMENT', '#24314f', '#7dffb1', 14); s.position.set(x, 6.2, z - 10.9); W.add(s);
      V.spots.push({ x, z: z - 8, r: 6, kind: 'train', name: 'Centre d\'entraînement' });
      continue;
    }
    if (kind === 'stade') { // stade 5v5 (modèle Blender) : on le charge réduit
      new X.GLTFLoader().load('3d/stade5.glb', g => { const r = g.scene; r.scale.setScalar(.62); r.position.set(x, .2, z); r.traverse(o => { if (o.isMesh) { o.receiveShadow = true; if (/panneaux/i.test(o.material.name)) o.material.color.set(0xff8a3d) } }); W.add(r) });
      const s = sign('STADE ALONEK27', '#0b1c4a', '#ffd34d', 10); s.position.set(x, 7, z + BLOCK / 2 + .2); W.add(s);
      V.spots.push({ x, z: z + BLOCK / 2 - 2, r: 5, kind: 'match', fmt: '5', name: 'Stade Alonek27' });
    }
    if (kind === 'city') { // petit city stade de quartier
      const court = new T.Mesh(new T.PlaneGeometry(30, 18).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x1f4fae, roughness: .8 })); court.position.set(x, .21, z); W.add(court);
      const fm = new T.MeshStandardMaterial({ color: 0x2f7a4a, metalness: .5, roughness: .4 });
      for (const [px, pz, w, d] of [[0, -9, 30, .1], [0, 9, 30, .1], [-15, 0, .1, 18], [15, 0, .1, 18]]) { const f = new T.Mesh(new T.BoxGeometry(w, 3, d), new T.MeshStandardMaterial({ color: 0x2f7a4a, transparent: true, opacity: .35 })); f.position.set(x + px, 1.7, z + pz); W.add(f) }
      for (const sx of [-1, 1]) { const goal = new T.Mesh(new T.BoxGeometry(.15, 1.6, 3), fm); goal.position.set(x + sx * 14.6, 1, z); W.add(goal) }
      const s = sign('CITY STADE', '#ff6a1a', '#fff', 8); s.position.set(x, 4.8, z + 9.1); W.add(s);
      V.spots.push({ x, z: z + 11, r: 5, kind: 'match', fmt: 'city', name: 'City stade' });
    }
    if (kind === 'chaussures') { storeFront(W, x, z); for (const t of [-1, 1]) tree(x + t * 17, z + 14); V.spots.push({ x, z: z + 7.5, r: 4.5, kind: 'shop', shop: 'chaussures', name: 'FOOT LOCKER · SNEAKERS & CRAMPONS' }); continue }
    if (kind === 'apple' || kind === 'maillots' || kind === 'chaussures' || kind === 'immo' || kind === 'luxe') {
      const look = { apple: ['PHONE STORE', '#f5f5f7', '#111', 0xeef2f6], maillots: ['FOOT SHOP', '#0b1c4a', '#ffd34d', 0x16336e], chaussures: ['FOOT LOCKER · SNEAKERS & CRAMPONS', '#111', '#b8ff2e', 0x222428], immo: ['AGENCE IMMO', '#1d8a52', '#fff', 0xe8e1d4], luxe: ['LOUIS VUITTON · PARIS', '#0d0d0f', '#d4af37', 0x1a1a1c] }[kind];
      model('boutique_luxe', x, z - 2, 0, 1, W); solid(x, z - 1, 26, 14);
      const s = sign(look[0], look[1], look[2], 14); s.position.set(x, 10, z + .82); W.add(s);
      for (const t of [-1, 1]) tree(x + t * 16, z + 14);
      V.spots.push({ x, z: z + 7.5, r: 4.5, kind: 'shop', shop: kind, name: look[0] });
    }
    if (kind && kind.startsWith('h_')) { // maisons à vendre / à toi
      const H = HOUSES.find(h => 'h_' + h.id === kind), hx = x, hz = z;
      const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .8, ...o }), bx = (w, h, d, x, y, z2, m) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(hx + x, y, hz + z2); b.castShadow = b.receiveShadow = true; W.add(b); return b }, pl = (w, d, x, z2, m) => { const p = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); p.position.set(hx + x, .215, hz + z2); p.receiveShadow = true; W.add(p) };
      const pierre = M(0xe6ddca), bois = M(0x5b3a22, { roughness: .55 }), verre = M(0x2b4354, { roughness: .08, metalness: .35 }), noir = M(0x24262b, { roughness: .5 }), dore = M(0xc9a24a, { metalness: .7, roughness: .3 });
      // vraie entrée : encadrement en pierre, double porte, imposte vitrée, auvent, lanternes, marche, bacs taillés
      const entree = z0 => { bx(3.5, 3.9, .3, 0, 2.05, z0, pierre); bx(2.5, 2.5, .12, 0, 1.45, z0 + .17, bois); bx(2.5, .75, .1, 0, 3.15, z0 + .17, verre); bx(.05, 2.5, .14, 0, 1.45, z0 + .18, noir); for (const s of [-1, 1]) { bx(.85, .95, .06, s * .62, .95, z0 + .24, M(0x6d4729)); bx(.85, 1, .06, s * .62, 2.05, z0 + .24, M(0x6d4729)); bx(.06, .4, .1, s * .14, 1.45, z0 + .3, dore); bx(.22, .45, .22, s * 1.95, 2.7, z0 + .25, V.bulbs0); bx(.9, .7, .9, s * 2.7, .55, z0 + .9, M(0x8a857b)); const t = new T.Mesh(new T.IcosahedronGeometry(.62, 2), M(0x3f7434)); t.position.set(hx + s * 2.7, 1.35, hz + z0 + .9); t.castShadow = true; W.add(t) } bx(4.2, .14, 1.5, 0, 4.05, z0 + .7, noir); bx(3.2, .14, 1.1, 0, .27, z0 + .6, pierre) };
      // jardin de devant : pelouses de chaque côté de l'allée, haies, arbres, bancs
      for (const s of [-1, 1]) { pl(15.5, 15, s * 12.5, 13, gazon); for (let k = -3; k <= 3; k++) buisson(hx + s * 12.5 + k * 2.2, hz + 20, k, .8); for (let k = 0; k < 4; k++) buisson(hx + s * 5.4, hz + 7.5 + k * 3.4, k, .55); tree(hx + s * 15, hz + 11); place('banc', hx + s * 8, hz + 12, s > 0 ? -Math.PI / 2 : Math.PI / 2, 1) }
      if (H.kind === 'appart' || H.kind === 'tour') {
        const hh = H.kind === 'tour' ? 46 : 18, ww = H.kind === 'tour' ? 14 : 16, b = new T.Mesh(blockGeo(T, ww, hh, 14, st), [rez[1], etage, toit]); b.position.set(hx, .2, hz - 4); b.castShadow = b.receiveShadow = true; W.add(b); solid(hx, hz - 4, ww, 14); entree(3.05);
        for (const s of [-1, 1]) imm(hx + s * (ww / 2 + 6.5), hz - 5, 13, 12, i + j + (s > 0 ? 2 : 0));   // immeubles voisins : une vraie rangée, pas une boîte toute seule
      } else {
        const vi = H.kind === 'villa', w = vi ? 20 : 13, mur = M(vi ? 0xf4f1ea : 0xead9bd), cadre = M(0xffffff);
        pl(BLOCK - 3, 16, 0, -13, gazon); bx(w, 6, 11, 0, 3.2, -6, mur); solid(hx, hz - 6, w, 11); bx(w + .3, .5, 11.3, 0, .45, -6, pierre);
        const fen = (x, y, ww, hh) => { bx(ww + .3, hh + .3, .12, x, y, -.47, cadre); bx(ww, hh, .1, x, y, -.41, verre); bx(.07, hh, .12, x, y, -.39, cadre); if (!vi) for (const s of [-1, 1]) bx(.55, hh + .1, .1, x + s * (ww / 2 + .45), y, -.4, M(0x4f7a8c)) };
        if (vi) { bx(w + 1.6, .45, 12.6, 0, 6.4, -6, noir); bx(12, 3.2, 8, -3, 8.1, -7, M(0xe9e4da)); bx(13, .35, 9, -3, 9.85, -7, noir); bx(9, 2.2, .1, -3, 8.1, -2.95, verre); for (const x of [-6.6, 6.6]) fen(x, 2.9, 5, 3.6); bx(.12, 1, 6, 4, 7.1, -4, verre);
          pl(16, 9, -12, 9, pierre); const eau = new T.Mesh(new T.PlaneGeometry(12, 6).rotateX(-Math.PI / 2), M(0x2fb4dc, { roughness: .05, metalness: .2 })); eau.position.set(hx - 12, .3, hz + 9); W.add(eau); for (const [a1, b1, c1, d1] of [[12.6, .3, 0, 3.15], [12.6, .3, 0, -3.15], [.3, 6, 6.15, 0], [.3, 6, -6.15, 0]]) bx(a1, .2, b1, -12 + c1, .32, 9 + d1, cadre); for (const k of [-1, 1]) { bx(.8, .25, 2, -12 + k * 2, .5, 14.6, cadre); bx(.8, .7, .15, -12 + k * 2, .8, 15.5, cadre) } }
        else { const X0 = w / 2 + .6, Z0 = 6.1, Y = 6.2, P = [[-X0, Y, Z0], [X0, Y, Z0], [X0, Y, -Z0], [-X0, Y, -Z0], [-X0, Y + 3.6, 0], [X0, Y + 3.6, 0]], F = [[0, 1, 5], [0, 5, 4], [2, 3, 4], [2, 4, 5]], UVS = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]], pos = [], uv = []; F.forEach((f, q2) => f.forEach((n, r) => { pos.push(...P[n]); const u = UVS[(q2 % 2) * 3 + r]; uv.push(u[0] * 3, u[1] * 1.6) }));
          const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); rg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); rg.computeVertexNormals(); const tm = toit.clone(); tm.side = T.DoubleSide; const rf = new T.Mesh(rg, tm); rf.position.set(hx, 0, hz - 6); rf.castShadow = true; W.add(rf);
          const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute([-w / 2, Y, 5.5, -w / 2, Y, -5.5, -w / 2, Y + 3.25, 0, w / 2, Y, -5.5, w / 2, Y, 5.5, w / 2, Y + 3.25, 0], 3)); pg.computeVertexNormals(); const pm = mur.clone(); pm.side = T.DoubleSide; const pi = new T.Mesh(pg, pm); pi.position.set(hx, 0, hz - 6); W.add(pi);
          bx(1, 2.2, 1, 3.6, 9.4, -7.5, M(0xa4583c)); for (const x of [-4.3, 4.3]) { fen(x, 2, 1.7, 1.7); fen(x, 4.7, 1.5, 1.3) } fen(0, 4.9, 1.3, 1.1) }
        entree(-.42);
      }
      const tag = label(H.n, '#ffd34d'); tag.position.set(hx, H.kind === 'tour' ? 48 : H.kind === 'appart' ? 20 : 11, hz - 4); tag.scale.set(6, 1.5, 1); tag.visible = false; W.add(tag); H.tag = tag;
      V.spots.push({ x: hx, z: hz + (H.kind === 'appart' || H.kind === 'tour' ? 5 : 1.5), r: 4, kind: 'house', house: H.id, name: H.n });
      V.homes = V.homes || {}; V.homes[H.id] = [hx, hz + 6];
    }
  }
  // mobilier urbain : lampadaires, arbres d'alignement, bancs, poubelles, abribus, feux, voitures garées
  V.bulbs = new T.MeshBasicMaterial({ color: 0xfff1c2 });
  const CARS = ['voiture_citadine', 'voiture_berline', 'voiture_suv', 'voiture_sport'], COLS = [0xd8d8dc, 0x1c1d22, 0x8b1a1a, 0x1f4f9c, 0x6f747c, 0xeeeeee, 0x2f5d3a, 0xc4a35a];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const [x, z] = lotCenter(i, j), e = BLOCK / 2 + .9;
    for (let t = -BLOCK / 2 + 4; t <= BLOCK / 2 - 4; t += 10) {
      place('lampadaire', x + t, z - e, -Math.PI / 2, 1); place('lampadaire', x + t + 5, z + e, Math.PI / 2, 1);
      place('lampadaire', x - e, z + t + 5, 0, 1); place('lampadaire', x + e, z + t, Math.PI, 1);
      if (rnd() < .55) tree(x + t + 2.5, z - e + .2); if (rnd() < .55) tree(x - e + .2, z + t + 2.5);
    }
    if (rnd() < .6) { place('banc', x + 6, z - e + .4, 0, 1); place('poubelle', x + 8.2, z - e + .3, 0, 1) }
    if (rnd() < .4) place('abribus', x - 6, z + e - .5, Math.PI, 1);
    // voitures garées le long du trottoir (côté droit de la chaussée)
    for (let t = -BLOCK / 2 + 6; t <= BLOCK / 2 - 6; t += 6.5) if (rnd() < .45) place(CARS[(rnd() * 4) | 0], x + t, z - e - 2.3, 0, 1, COLS[(rnd() * COLS.length) | 0]);
    for (let t = -BLOCK / 2 + 6; t <= BLOCK / 2 - 6; t += 6.5) if (rnd() < .45) place(CARS[(rnd() * 4) | 0], x + e + 2.3, z + t, -Math.PI / 2, 1, COLS[(rnd() * COLS.length) | 0]);
  }
  for (let k = 0; k <= N; k++) for (let l = 0; l <= N; l++) { const cx = -HALF + ROAD / 2 + k * (BLOCK + ROAD), cz = -HALF + ROAD / 2 + l * (BLOCK + ROAD); if ((k + l) % 2) continue; place('feu', cx + ROAD / 2 + .4, cz + ROAD / 2 + .4, -Math.PI / 4, 1); place('feu', cx - ROAD / 2 - .4, cz - ROAD / 2 - .4, Math.PI * .75, 1); place('panneau', cx + ROAD / 2 + .5, cz - ROAD / 2 - .5, 0, 1) }
  for (let k = -6; k <= 6; k++) if (k && Math.abs(k * 24) < HALF - 4) tree(k * 24, HALF + 4);
  // mer au sud
  if (/nice|monaco|marseille|havre|brest|lorient|toulon|montp|ajacc|basti|naples|valence|lisb|porto|gên|genoa|sunder|bright|bournem|liverp|trabz|istanb|barcel/i.test(cityOf().n + ' ' + (cityOf().club || ''))) {
  const sea = new T.Mesh(new T.PlaneGeometry(SPAN + 400, 200).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x1f7fae, roughness: .1, metalness: .2 })); sea.position.set(0, .05, HALF + 140); W.add(sea);
  const beach = new T.Mesh(new T.PlaneGeometry(SPAN + 400, 40).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xdcc08a, roughness: 1 })); beach.position.set(0, .03, HALF + 20); W.add(beach);
  } else { // ville sans mer : un grand parc avec son terrain de sable
    const gp = herbe.clone(); gp.repeat.set(70, 20); const parc = new T.Mesh(new T.PlaneGeometry(SPAN + 400, 120).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: gp, roughness: 1 })); parc.position.set(0, .03, HALF + 60); parc.receiveShadow = true; W.add(parc);
    const sable = new T.Mesh(new T.PlaneGeometry(34, 20).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xdcc08a, roughness: 1 })); sable.position.set(0, .06, HALF + 26); sable.receiveShadow = true; W.add(sable);
    const al = new T.Mesh(new T.PlaneGeometry(SPAN, 4).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xcbbd9f, roughness: 1 })); al.position.set(0, .05, HALF + 46); W.add(al);
    for (let k = -5; k <= 5; k++) { if (k) tree(k * 25 + 6, HALF + 28 + (k * k % 3) * 5); tree(k * 27, HALF + 54); tree(k * 24 + 9, HALF + 74 + (k & 1) * 8); buisson(k * 26 + 12, HALF + 50, k, 1.1); place('banc', k * 26 + 4, HALF + 43.4, 0, 1) }
    for (let k = -6; k <= 6; k++) for (const q2 of [0, 1]) imm(k * 31, HALF + 104 + q2 * 28, 24, 14, ((k + 6) * 2 + q2) % 5) }
  // la ville continue autour : plus de parking gris à l'horizon (on laisse le stade au nord, l'aéroport et sa route à l'ouest, la plage au sud)
  { const ring = (x, z, n) => { if (x < 0 && z > -HALF && Math.abs(z - 4) < 20) return; imm(x, z, 24, 14, n % 5); if (n % 3 === 0) tree(x + 15, z + 6) };
    let n = 0; for (let z = -HALF - 130; z < HALF - 8; z += 30) { for (let x = HALF + 16; x < HALF + 180; x += 32) ring(x, z, n++); for (let x = -HALF - 16; x > -HALF - 112; x -= 32) ring(x, z, n++); n++ }
    for (let z = -HALF - 130; z < -HALF - 12; z += 30) for (let x = 104; x < HALF; x += 32) { ring(x, z, n++); ring(-x, z, n++) } }
  { const m4 = new T.Matrix4(), c = new T.Color(), I = new T.InstancedMesh(new T.IcosahedronGeometry(.95, 2), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), buissons.length), P = I.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + .09 * Math.sin(x * 9 + y * 7) * Math.cos(z * 8 - y * 5); P.setXYZ(i, x * k, y * k, z * k) } I.geometry.computeVertexNormals();
    buissons.forEach(([x, z, ry, k], i) => { I.setMatrixAt(i, m4.compose(new T.Vector3(x, .2 + .5 * k, z), new T.Quaternion().setFromAxisAngle(up, ry), new T.Vector3(k * 1.15, k * .8, k))); I.setColorAt(i, c.setHSL(.28 + (i % 4) * .01, .45, .13 + (i % 3) * .025)) }); I.castShadow = I.receiveShadow = true; I.computeBoundingSphere(); W.add(I) }
  new X.GLTFLoader().load('3d/lyon/arbre_vrai.glb', g => { try { plantTrees(T, W, V, g, arbres) } catch (e) { console.warn('arbres', e) } }, undefined, e => console.warn('arbres', e));
  { const M4 = new T.Matrix4(), c = new T.Color(), pal = st === 'paris' ? [0xffffff, 0xe9d9c2, 0xd9a58c, 0xf2e6d2] : [0xffffff, 0xf3d9b4, 0xeec0a0, 0xf6e7c8];
    for (const v of IMM) { const I = new T.InstancedMesh(v.g, v.m, v.L.length); v.L.forEach(([x, z, n], i) => { I.setMatrixAt(i, M4.makeTranslation(x, .2, z)); I.setColorAt(i, c.setHex(pal[(n * 7 + (x > 0 ? 1 : 0)) % 4])) }); I.castShadow = I.receiveShadow = true; I.computeBoundingSphere(); W.add(I) } }
  finalize(W);
  // grand stade (modèle Blender, style Vélodrome) au nord de la ville
  { const C = cityOf(), sz = -HALF - 78, st = model('stade_grand', 0, sz, 0, .78, W);
    st.traverse(o => { if (o.isMesh && o.material.name === 'foule') { o.material = o.material.clone(); o.material.map = crowdTex(C); o.material.color.set(0xffffff) } });
    const s = sign(C.stade.toUpperCase(), '#0b1c4a', '#fff', 30); s.position.set(0, 31, sz + 58); W.add(s);
    V.solids.push({ x0: -70, x1: 70, z0: sz - 56, z1: sz + 54 });
    V.spots.push({ x: 0, z: sz + 62, r: 9, kind: 'club', name: C.stade });
    const acc = new T.Mesh(new T.PlaneGeometry(ROAD, 20).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: asph, roughness: .9 })); acc.position.set(4, .01, -HALF - 6); W.add(acc) }
  // aéroport + piste à l'ouest (route d'accès)
  { const ax = -HALF - 150, az = 4; model('aeroport', ax, az, Math.PI / 2, 1, W); model('piste', ax - 120, az, Math.PI / 2, 1, W);
    V.solids.push({ x0: ax - 15, x1: ax + 15, z0: az - 46, z1: az + 46 });
    const a1 = model('avion_ligne', ax - 45, az - 30, Math.PI, 1, W), a2 = model('avion_ligne', ax - 45, az + 25, Math.PI, 1, W);
    V.jet = { x: ax - 70, z: az + 60 }; const jp = model('jet_prive', V.jet.x, V.jet.z, Math.PI / 2, 1, W); V.jetObj = jp;
    const s = sign('✈ AÉROPORT ' + cityOf().n.toUpperCase(), '#0b4a7a', '#fff', 22); s.position.set(ax + 24.5, 17, az); s.rotation.y = Math.PI / 2; W.add(s);
    V.spots.push({ x: ax + 30, z: az, r: 8, kind: 'travel', mode: 'avion', name: 'Aéroport' });
    V.spots.push({ x: V.jet.x + 8, z: V.jet.z, r: 7, kind: 'pilot', name: 'Ton jet privé' });
    const road = new T.Mesh(new T.PlaneGeometry(150, ROAD).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: asph, roughness: .9 })); road.position.set(-HALF - 75, .012, az); W.add(road) }
  V.spots.push({ x: 0, z: HALF + 14, r: 7, kind: 'match', fmt: 'plage', name: 'Beach soccer' });
  const bs = sign('BEACH SOCCER', '#ffd23a', '#0b4a7a', 10); bs.position.set(0, 4, HALF + 8); bs.rotation.y = Math.PI; W.add(bs);
  if (V.S && V.S.fog) { V.S.fog.near = 90; V.S.fog.far = 320 }
  return W;
}

function bigStadium(W, x, z, C) {
  const st = C.style, white = new T.MeshStandardMaterial({ color: 0xf6f7f9, roughness: .35, metalness: .2 }), seats = new T.MeshStandardMaterial({ color: C.id === 'marseille' ? 0x2aa7e0 : C.id === 'paris' ? 0x1b2f6e : C.id === 'madrid' ? 0xf2f2f2 : C.id === 'barcelone' ? 0x9e1b4f : C.id === 'londres' ? 0xd2242a : 0xc8102e, roughness: .8 });
  const R = st === 'geant' ? 23 : 20.5, H = st === 'geant' ? 22 : 16, g = new T.Group(); g.position.set(x, 0, z); W.add(g);
  // tribunes en anneau (bol)
  const bowl = new T.Mesh(new T.CylinderGeometry(R, R * .62, H * .75, 40, 1, true), seats); bowl.material.side = T.DoubleSide; bowl.position.y = H * .375; g.add(bowl);
  const outer = new T.Mesh(new T.CylinderGeometry(R + .6, R + 1.2, H * .8, 40, 1, true), new T.MeshStandardMaterial({ color: st === 'parc' ? 0x9a9a9a : 0xdcdfe4, roughness: .7, side: T.DoubleSide })); outer.position.y = H * .4; g.add(outer);
  const pitch = new T.Mesh(new T.CircleGeometry(R * .6, 40).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x2f8a37 })); pitch.position.y = .25; g.add(pitch);
  if (st === 'velodrome') { // toit en vagues blanches du Vélodrome
    for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2; const rib = new T.Mesh(new T.TorusGeometry(R * .32, .35, 6, 16, Math.PI), white); rib.position.set(Math.cos(a) * R * .82, H * .78, Math.sin(a) * R * .82); rib.rotation.y = -a; rib.rotation.z = Math.PI / 2 * 0; rib.scale.set(1, .55 + .25 * Math.sin(a * 2), 1); g.add(rib) }
    const ring = new T.Mesh(new T.TorusGeometry(R * .82, .6, 8, 48), white); ring.rotation.x = Math.PI / 2; ring.position.y = H * .78; g.add(ring);
  } else if (st === 'parc') { // couronne de béton en lames (Parc des Princes)
    for (let k = 0; k < 50; k++) { const a = k / 50 * Math.PI * 2; const b = new T.Mesh(new T.BoxGeometry(.8, H * 1.05, 2.2), new T.MeshStandardMaterial({ color: 0xbdbdbd })); b.position.set(Math.cos(a) * (R + 1.2), H * .52, Math.sin(a) * (R + 1.2)); b.rotation.y = -a; b.rotation.z = .25; g.add(b) }
  } else { // stade moderne / géant : façade lumineuse + toit plat
    const skin = new T.Mesh(new T.CylinderGeometry(R + 1.8, R + 1.8, H * .9, 48, 1, true), new T.MeshStandardMaterial({ color: st === 'geant' ? 0xbfc7d1 : 0x2b2f38, metalness: .6, roughness: .3, emissive: st === 'geant' ? 0x223344 : 0x330000, side: T.DoubleSide })); skin.position.y = H * .45; g.add(skin);
    const roof = new T.Mesh(new T.RingGeometry(R * .62, R + 2, 48).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xe9edf2, side: T.DoubleSide, transparent: true, opacity: .92 })); roof.position.y = H * .92; g.add(roof);
  }
  for (const a of [.7, 2.4, 3.9, 5.5]) { const m = new T.Mesh(new T.CylinderGeometry(.3, .4, H + 10, 8), white); m.position.set(Math.cos(a) * (R + 3), (H + 10) / 2, Math.sin(a) * (R + 3)); g.add(m); const l = new T.Mesh(new T.BoxGeometry(4, 2, .6), new T.MeshBasicMaterial({ color: 0xfff3d0 })); l.position.set(Math.cos(a) * (R + 3), H + 10, Math.sin(a) * (R + 3)); l.lookAt(0, 0, 0); g.add(l) }
  const s = sign(C.stade.toUpperCase(), '#0b1c4a', '#fff', 16); s.position.set(x, H * .9 + 3, z + R + 2.5); W.add(s);
  V.solids.push({ x0: x - R - 2, x1: x + R + 2, z0: z - R - 2, z1: z + R - 1 });
  V.spots.push({ x, z: z + R + 3.5, r: 6, kind: 'club', name: C.stade });
}
// ---------------------------------------------------------------- interface
const css = `#ville{position:fixed;inset:0;z-index:9000;background:#000;font-family:Barlow,system-ui,-apple-system,sans-serif;color:#fff;touch-action:none;user-select:none;--acc:#ffc83d;--glass:rgba(12,14,20,.58);--line:rgba(255,255,255,.14)}
#ville canvas{position:absolute;inset:0;width:100%;height:100%}
#ville button{font:inherit;color:#fff;cursor:pointer;width:auto;flex:none;white-space:nowrap;-webkit-tap-highlight-color:transparent}
#ville .vtop{position:absolute;left:calc(12px + env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));display:flex;flex-direction:column;gap:8px;align-items:flex-start;pointer-events:none}
#ville .vstat{pointer-events:auto;display:flex;align-items:center;gap:10px;background:var(--glass);border:1px solid var(--line);border-radius:18px;padding:8px 8px 8px 14px;backdrop-filter:blur(14px) saturate(1.4);-webkit-backdrop-filter:blur(14px) saturate(1.4);box-shadow:0 8px 30px rgba(0,0,0,.25)}
#ville .vstat .chip{background:none;border:0;padding:0;font-weight:700;font-size:13px;letter-spacing:.2px;white-space:nowrap}
#ville .vstat .vcal{font-size:15px;font-weight:800;cursor:pointer}
#ville .vstat .vmoney{color:var(--acc);font-weight:800}
#ville .vstat .sep{width:1px;height:20px;background:var(--line)}
#ville .vstat .vspd{background:rgba(255,255,255,.1);border:0;border-radius:12px;padding:6px 10px;font-weight:800;font-size:12px}
#ville .vplace{position:fixed;left:calc(12px + env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + 202px);width:112px;text-align:center;pointer-events:none;font-size:10px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;opacity:.9;text-shadow:0 1px 4px #000;overflow:hidden;text-overflow:ellipsis}
#ville .vnet{display:none}
#ville .vdock{position:absolute;right:calc(12px + env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));display:flex;gap:8px;pointer-events:auto}
#ville .vdock .btn{width:44px;height:44px;padding:0;display:grid;place-items:center;background:var(--glass);border:1px solid var(--line);border-radius:14px;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
#ville .vdock .btn svg{width:21px;height:21px;stroke:#fff;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#ville .vdock .vquit{background:rgba(255,255,255,.08)}
#ville .vdock .btn:active,#ville .act:active,#ville .run:active{transform:scale(.94)}
#ville .btn{pointer-events:auto;background:var(--glass);border:1px solid var(--line);border-radius:12px;padding:8px 12px;font-weight:700}
#ville .act{position:absolute;right:calc(22px + env(safe-area-inset-right));bottom:calc(22px + env(safe-area-inset-bottom));width:92px;height:92px;border-radius:50%;border:0;background:#fff;color:#0b0d12;font-weight:900;font-size:14px;line-height:1.1;box-shadow:0 0 0 5px rgba(255,255,255,.18),0 10px 30px rgba(0,0,0,.35);white-space:normal;padding:8px}
#ville .run{position:absolute;right:calc(128px + env(safe-area-inset-right));bottom:calc(30px + env(safe-area-inset-bottom));width:62px;height:62px;border-radius:50%;border:1px solid var(--line);background:var(--glass);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:var(--acc);font-weight:900;font-size:11px;letter-spacing:.2px;padding:0;display:grid;place-items:center}
#ville .vsteer{position:absolute;left:calc(22px + env(safe-area-inset-left));bottom:calc(26px + env(safe-area-inset-bottom));display:flex;gap:12px}#ville .vsteer button{width:84px;height:84px;border-radius:50%;background:var(--glass);border:1px solid var(--line);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font-size:30px;color:#fff}#ville .vsteer button.on{background:rgba(255,255,255,.3)}#ville .vped .park{width:64px;height:64px;background:var(--glass);color:#fff;font-size:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:16px}#ville .vped .park small{font-size:9px;font-weight:800}
#ville .vped{position:absolute;right:calc(128px + env(safe-area-inset-right));bottom:calc(22px + env(safe-area-inset-bottom));display:flex;gap:10px;align-items:flex-end}#ville .vped button{border:1px solid var(--line);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font-weight:900;letter-spacing:.6px;border-radius:18px}#ville .vped .gas{width:78px;height:112px;background:rgba(255,200,61,.9);color:#0b0d12;font-size:15px}#ville .vped .brk{width:74px;height:78px;background:var(--glass);color:#fff;font-size:13px;display:flex;flex-direction:column;align-items:center;justify-content:center}#ville .vped .brk small{font-size:10px;opacity:.7;font-weight:700}#ville .vped button.on{transform:scale(.94);filter:brightness(1.2)}
#ville .joy{position:absolute;left:calc(28px + env(safe-area-inset-left));bottom:calc(24px + env(safe-area-inset-bottom));width:124px;height:124px;border-radius:50%;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.22);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
#ville .joy i{position:absolute;left:39px;top:39px;width:46px;height:46px;border-radius:50%;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.35)}
#ville .panel{position:absolute;inset:0;background:rgba(5,7,12,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;padding:14px}
#ville .card{background:rgba(16,19,27,.94);border:1px solid var(--line);border-radius:24px;max-width:560px;width:100%;max-height:92%;overflow:auto;padding:20px;box-shadow:0 30px 80px rgba(0,0,0,.55)}
#ville .card h2{margin:0 0 6px;font-size:22px;font-weight:800;letter-spacing:-.2px}#ville .card h3{font-weight:800}#ville .card p{margin:6px 0 12px;color:#b7bfcd;font-size:15px;line-height:1.4}
#ville .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px}
#ville .it{background:rgba(255,255,255,.06);border:1px solid var(--line);border-radius:16px;padding:12px 10px;text-align:center;font-weight:700;font-size:13px}
#ville .it.on{outline:2px solid var(--acc)}#ville .it img{width:100%;border-radius:12px;display:block;margin-bottom:6px}
#ville .row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
#ville .card .btn{background:rgba(255,255,255,.06);border-radius:999px;padding:8px 14px}#ville .card .btn.on{background:#fff;color:#0b0d12}
#ville .big{width:100%;padding:14px;border-radius:999px;border:0;background:#fff;color:#0b0d12;font-weight:900;font-size:16px;margin-top:10px}
#ville .sec{background:rgba(255,255,255,.08);color:#fff;border:1px solid var(--line)}#ville .sw{width:34px;height:34px;border-radius:50%;border:2px solid rgba(255,255,255,.2)}
#ville .toastv{position:absolute;left:50%;top:max(66px,calc(env(safe-area-inset-top) + 60px));transform:translateX(-50%);background:rgba(16,19,27,.9);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid var(--line);padding:10px 18px;border-radius:999px;font-weight:700;font-size:14px;z-index:5;max-width:80vw;text-align:center}
#ville .vwanted{position:absolute;left:50%;transform:translateX(-50%);top:calc(max(10px,env(safe-area-inset-top)) + 4px);background:rgba(120,0,10,.7);border:1px solid #ff5a6a;border-radius:14px;padding:6px 14px;font-weight:900;font-size:16px;letter-spacing:2px;color:#ffd34d;pointer-events:none;animation:vw 1s infinite}@keyframes vw{50%{background:rgba(10,30,140,.75)}}#ville .vfight{position:absolute;right:calc(26px + env(safe-area-inset-right));bottom:calc(128px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;pointer-events:auto}#ville .vfight .btn{width:54px;height:54px;border-radius:50%;font-size:24px;padding:0}
#ville .vzoom{position:absolute;left:calc(130px + env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + 84px);display:flex;flex-direction:column;gap:6px;pointer-events:auto}#ville .vzoom .btn{width:40px;height:40px;padding:0;font-size:22px;font-weight:900;border-radius:12px}@media (max-width:600px){#ville .vzoom{left:calc(114px + env(safe-area-inset-left))}}
#ville .mini{position:absolute;left:calc(12px + env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + 84px);width:112px;height:112px;border-radius:22px;background:rgba(12,14,20,.6);border:1px solid var(--line)}
#ville .vgps{background:rgba(16,19,27,.92)!important;border:1px solid var(--line)!important;border-radius:18px!important;top:max(10px,env(safe-area-inset-top))!important;backdrop-filter:blur(12px)}
@media (pointer:coarse){#ville,#ville *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}#ville .panel{background:rgba(5,7,12,.82)}}#ville .vload{z-index:70;background:#0b0d12 center/cover;opacity:1;transition:opacity .35s;align-items:flex-end;padding:0 22px calc(44px + env(safe-area-inset-bottom))}#ville .vload .card{background:none;border:0;box-shadow:none;width:min(520px,100%);padding:0;text-align:left;backdrop-filter:none;-webkit-backdrop-filter:none}#ville .vload h2{font-size:42px;line-height:1;margin:0 0 6px;text-transform:uppercase;font-style:italic}#ville .vload p{margin:0 0 12px;opacity:.85}#ville .vload .bar{height:6px;border-radius:6px;background:#ffffff2e;overflow:hidden}#ville .vload .bar i{display:block;height:100%;width:4%;background:#ffc83d;border-radius:6px;transition:width .3s}@media (max-width:600px){#ville .vsteer{left:calc(14px + env(safe-area-inset-left));gap:10px}#ville .vsteer button{width:72px;height:72px;font-size:26px}#ville .vped{grid-template-columns:auto auto;gap:10px;justify-items:end}#ville .vped .gas{width:72px;height:92px;grid-column:2;grid-row:2}#ville .vped .brk{width:72px;height:64px;grid-column:2;grid-row:1}#ville .vped .park{width:64px;height:64px;grid-column:1;grid-row:1}#ville .vspeed{bottom:calc(206px + env(safe-area-inset-bottom))!important}#ville .vtaxibar{flex-wrap:wrap;justify-content:center;width:calc(100vw - 110px);box-sizing:border-box}#ville .vtaxibar .vtaxit{flex:1 0 100%}}@media (max-width:600px){#ville .vday{max-width:calc(100vw - 180px)!important}#ville .vzoom{left:calc(12px + env(safe-area-inset-left))!important;top:calc(max(10px,env(safe-area-inset-top)) + 226px)!important;flex-direction:row!important}#ville .vdock{flex-direction:column;top:calc(max(10px,env(safe-area-inset-top)) + 56px)}#ville .vdock .vquit{position:absolute;top:-56px;right:0}#ville .mini{width:96px;height:96px}#ville .vplace{top:calc(max(10px,env(safe-area-inset-top)) + 186px);width:96px}#ville .toastv{top:auto;bottom:170px}}`;

function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild }
function toastV(m) { if (!V.root) return; const t = el(`<div class="toastv">${m}</div>`); V.root.appendChild(t); setTimeout(() => t.remove(), 2200) }
function panel(html, onclick) {
  closePanel(); const p = el(`<div class="panel"><div class="card">${html}</div></div>`); V.root.appendChild(p); V.panelEl = p; V.paused = true;
  p.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (e.target === p) { closePanel(); return } if (!b) return; onclick && onclick(b.dataset.v, b) });
}
function closePanel() { if (V.panelEl) { V.panelEl.remove(); V.panelEl = null } V.paused = false; V.phoneOpen = false; if (V.look) endLook() }

// ---------------------------------------------------------------- avatar
function myLook() { const a = V.save.av; return { pods: a.pods || null, watch: a.watch || null, skin: a.skin, hair: a.hair, beard: a.beard || 0, hairC: a.hairC, kit: a.kit, col: a.col, shoesCol: V.trying ? V.trying.c : shoeColOf(a), shorts: a.shorts || '#1c1f27', h: a.h || 1, top: a.top || 'tee', bot: a.bot || 'short', shoe: V.trying ? (SHAPE_OF_TYPE[V.trying.type] || 'run') : (a.shoeCol && !a.shoeId && a.shoe) ? a.shoe : shoeShapeOf(a) } }
function rebuildMe() { const old = V.me; const P = makePerson(myLook()); if (V.save.name) { const t = label('⭐ ' + V.save.name, '#ffd34d'); t.visible = false; t.position.y = 2.35; P.g.add(t); P.tag = t } if (old) { P.g.position.copy(old.g.position); P.g.rotation.y = old.g.rotation.y; V.S.remove(old.g) } V.S.add(P.g); V.me = P }
const TENUES = ['#1d4ed8', '#e11d48', '#111827', '#f5f5f5', '#16a34a', '#f59e0b', '#7c3aed', '#0ea5e9'], SHORTS = ['#1c1f27', '#f5f5f5', '#1e3a8a', '#7f1d1d', '#3f3f46'];
function creator(first) {
  const a = V.save.av, c = V.api.career && V.api.career();
  if (first && c && c.kit && !V.save.items.includes('kit:' + c.kit)) { V.save.items.push('kit:' + c.kit); a.kit = c.kit; save(); rebuildMe() }
  if (!V.save.name) V.save.name = (c && c.me) || V.api.pseudo() || '';
  const sw = (k, list, cur) => list.map((col, i) => `<button class="sw" data-v="${k}:${i}" style="background:${col};${cur === i ? 'outline:3px solid #ffd34d' : ''}"></button>`).join('');
  panel(`<h2>${first ? '⭐ Crée ton joueur' : '🪞 Ton look'}</h2><p>${first ? 'Choisis la tête, le style et les habits de ton bonhomme. Tu pourras tout changer plus tard (bouton 🪞 ou le dressing chez toi).' : 'Change ton style quand tu veux.'}</p>
    <b>Ton nom</b><div class="row"><input class="vname" value="${(V.save.name || '').replace(/"/g, '')}" maxlength="20" placeholder="Ton nom de joueur" style="flex:1;padding:10px;border-radius:12px;border:1px solid #fff3;background:#16213a;color:#fff;font:inherit"></div>
    <b>Visage · couleur de peau</b><div class="row">${sw('skin', SKINS.map(c => `rgb(${c.map(v => v * 255 | 0)})`), a.skin)}</div>
    <b>Coiffure</b><div class="row">${['💇 Dégradé', '🧑‍🦲 Rasé', '🌀 Bouclés', '🔥 Crête', '〰️ Twists'].map((n, i) => `<button class="btn ${a.hair === i ? 'on' : ''}" data-v="hair:${i}">${n}</button>`).join('')}</div>
    <b>Barbe</b><div class="row">${['Sans', '🧔 Bouc', '🧔‍♂️ Barbe'].map((n, i) => `<button class="btn ${(a.beard || 0) === i ? 'on' : ''}" data-v="beard:${i}">${n}</button>`).join('')}</div>
    <b>Couleur des cheveux</b><div class="row">${sw('hairC', HAIRC.map(c => `rgb(${c.map(v => v * 255 | 0)})`), a.hairC)}</div>
    <b>Taille</b><div class="row">${[['Petit', .94], ['Moyen', 1], ['Grand', 1.06]].map(([n, h]) => `<button class="btn ${(a.h || 1) === h ? 'on' : ''}" data-v="h:${h}">${n}</button>`).join('')}</div>
    <b>Haut</b><div class="row">${sw('col', TENUES, TENUES.indexOf(a.col))}${(V.save.items.filter(x => x.startsWith('kit:')).map(x => x.slice(4))).map(f => `<button class="btn ${a.kit === f ? 'on' : ''}" data-v="kit:${f}" style="padding:2px"><img src="3d/kits/${f}" style="width:38px;height:38px;border-radius:8px;display:block"></button>`).join('')}</div>
    <b>Type de haut</b><div class="row">${[['tee', '👕 T-shirt'], ['hoodie', '🧥 Sweat à capuche'], ['veste', '🧥 Veste'], ['doudoune', '🧣 Doudoune']].filter(([k]) => k === 'tee' || k === 'hoodie' || V.save.items.includes('wear:top:' + k)).map(([k, n]) => `<button class="btn ${(a.top || 'tee') === k ? 'on' : ''}" data-v="top:${k}">${n}</button>`).join('')}</div>
    <b>Bas</b><div class="row">${[['short', '🩳 Short'], ['jogging', '👖 Jogging'], ['jean', '👖 Jean']].filter(([k]) => k !== 'jean' || V.save.items.includes('wear:bot:jean')).map(([k, n]) => `<button class="btn ${(a.bot || 'short') === k ? 'on' : ''}" data-v="bot:${k}">${n}</button>`).join('')}</div>
    <b>Couleur du bas</b><div class="row">${sw('shorts', SHORTS, SHORTS.indexOf(a.shorts || '#1c1f27'))}</div>
    <b>Chaussures</b><div class="row">${SHOES.map((s, i) => V.save.items.includes('shoe:' + i) || i < 3 ? `<button class="btn ${!a.shoeId && a.shoes === i ? 'on' : ''}" data-v="shoes:${i}" style="border-color:${s[1]}">${s[0]}</button>` : '').join('')}${V.save.items.filter(x => x.startsWith('sh:')).map(x => prodOf(x.slice(3))).filter(Boolean).map(P => `<button class="btn ${a.shoeId === P.id ? 'on' : ''}" data-v="sh:${P.id}" style="border-color:${P.c}">${P.b} ${P.n}</button>`).join('')}</div>
    <p style="font-size:13px">Plus de maillots et de chaussures dans les boutiques de la ville 🛍️</p>
    <button class="big" data-v="ok">${first ? '🚀 Commencer ma vie' : 'C\'est bon'}</button>`,
    (v, b) => {
      V.creating = !(v === 'ok'); const nm = V.root.querySelector('.vname'); if (nm) V.save.name = nm.value.trim().slice(0, 20);
      if (v === 'ok') { V.save.created = true; save(); rebuildMe(); closePanel(); net.sendLook(); if (first) { hud(); toastV('Bienvenue ' + (V.save.name || '') + ' ! Ta vie commence 🏙️'); setTimeout(() => toastV('📅 Regarde ton agenda dans le 📱 · va au stade avec le 🧭 GPS'), 2600) } return }
      const [k, val] = v.split(':');
      if (k === 'top') { a.top = val; if (val !== 'tee') a.kit = null } else if (k === 'bot') a.bot = val; else if (k === 'col') { a.col = TENUES[+val]; a.kit = null } else if (k === 'shorts') a.shorts = SHORTS[+val]; else if (k === 'kit') a.kit = val; else if (k === 'h') a.h = +val; else if (k === 'sh') a.shoeId = val; else { if (k === 'shoes') { delete a.shoeId; delete a.shoeCol } a[k] = +val }
      save(); rebuildMe(); creator(first);
    });
  creatorLayout();
}
function relooking() { return creator(false) }
function creatorLayout() { if (!V.panelEl) return; V.creating = true; V.panelEl.style.justifyContent = 'flex-start'; V.panelEl.style.background = 'linear-gradient(90deg,rgba(3,6,14,.85) 0,rgba(3,6,14,.5) 48%,transparent 60%)'; const c = V.panelEl.querySelector('.card'); c.style.maxWidth = '440px'; V.yaw = Math.PI; V.me.g.rotation.y = 0 }
function relookingOld() {
  const a = V.save.av, kits = Object.entries(V.api.KIT_IMG);
  const html = `<h2>🪞 Relooking</h2><p>Change ton joueur : peau, cheveux, maillot, crampons. Tout est gratuit (budget illimité).</p>
  <b>Couleur de peau</b><div class="row">${SKINS.map((c, i) => `<button class="sw" data-v="skin:${i}" style="background:rgb(${c.map(v => v * 255 | 0)});${a.skin === i ? 'outline:3px solid #ffd34d' : ''}"></button>`).join('')}</div>
  <b>Coiffure</b><div class="row">${['Dégradé', 'Rasé', 'Bouclés', 'Crête', 'Twists'].map((n, i) => `<button class="btn ${a.hair === i ? 'on' : ''}" data-v="hair:${i}">${n}</button>`).join('')}</div>
  <b>Barbe</b><div class="row">${['Sans', 'Bouc', 'Barbe'].map((n, i) => `<button class="btn ${(a.beard || 0) === i ? 'on' : ''}" data-v="beard:${i}">${n}</button>`).join('')}</div>
  <b>Couleur des cheveux</b><div class="row">${HAIRC.map((c, i) => `<button class="sw" data-v="hairC:${i}" style="background:rgb(${c.map(v => v * 255 | 0)});${a.hairC === i ? 'outline:3px solid #ffd34d' : ''}"></button>`).join('')}</div>
  <b>Maillot</b><div class="grid">${(V.save.items.filter(x => x.startsWith('kit:')).length ? V.save.items.filter(x => x.startsWith('kit:')).map(x => x.slice(4)) : []).map(f => `<button class="it ${a.kit === f ? 'on' : ''}" data-v="kit:${f}"><img src="3d/kits/${f}">${(kits.find(k => k[1] === f) || [f])[0]}</button>`).join('') || '<p>Achète des maillots au <b>Foot Shop</b> pour les porter.</p>'}
  <button class="it" data-v="kit:">Tee-shirt uni</button></div>
  <b>Crampons</b><div class="row">${SHOES.map((s, i) => V.save.items.includes('shoe:' + i) || i === 0 ? `<button class="btn ${a.shoes === i ? 'on' : ''}" data-v="shoes:${i}" style="border-color:${s[1]}">${s[0]}</button>` : '').join('')}</div>
  <button class="big" data-v="ok">C'est bon</button>`;
  panel(html, v => {
    if (v === 'ok') { closePanel(); return }
    const [k, val] = v.split(':'); if (k === 'kit') a.kit = val || null; else a[k] = +val;
    save(); rebuildMe(); relooking(); net.sendLook();
  });
}

// ---------------------------------------------------------------- boutiques, maison, PNJ
const APPLE = { iphone: PHONES.map(([n, p], i) => ['phone:' + i, '📱', n, p]),
  mac: [['ap:mba13', '💻', 'MacBook Air 13" M4', '1 199 €'], ['ap:mba15', '💻', 'MacBook Air 15" M4', '1 499 €'], ['ap:mbp14', '💻', 'MacBook Pro 14" M5', '1 899 €'], ['ap:mbp16', '💻', 'MacBook Pro 16" M4 Max', '3 999 €'], ['ap:imac', '🖥️', 'iMac 24"', '1 549 €']],
  audio: [['ap:pods4', '🎧', 'AirPods 4', '149 €', 'pods', 'p4'], ['ap:podspro', '🎧', 'AirPods Pro 3', '299 €', 'pods', 'pro'], ['ap:podsmax', '🎧', 'AirPods Max', '579 €', 'pods', 'max']],
  watch: [['ap:w11', '⌚', 'Apple Watch Series 11', '449 €', 'watch', 's11'], ['ap:wultra', '⌚', 'Apple Watch Ultra 3', '899 €', 'watch', 'ultra']],
  ipad: [['ap:ipadair', '📲', 'iPad Air 11"', '699 €'], ['ap:ipadpro', '📲', 'iPad Pro 13" M5', '1 499 €'], ['ap:pencil', '✏️', 'Apple Pencil Pro', '149 €']] };
function appleStore(tab) {
  V.appleTab = tab; const it = V.save.items, a = V.save.av, L = APPLE[tab];
  panel(`<h2> Apple Store</h2><div class="grid">${[['iphone', '📱 iPhone'], ['mac', '💻 Mac'], ['audio', '🎧 AirPods'], ['watch', '⌚ Watch'], ['ipad', '📲 iPad']].map(([k, n]) => `<button class="it ${k === tab ? 'on' : ''}" data-v="t:${k}">${n}</button>`).join('')}</div>
    <div class="grid" style="margin-top:10px">${L.map(([id, ic, n, p, slot, w]) => { const own = it.includes(id), worn = slot && a[slot] === w; return `<button class="it ${own ? 'on' : ''}" data-v="b:${id}">${ic}<br>${n}<br><small>${own ? (slot ? (worn ? '✅ Porté · retirer' : 'Acheté · le porter') : 'Acheté ✓') : p}</small></button>` }).join('')}</div>
    ${tab === 'audio' || tab === 'watch' ? '<p style="opacity:.8">🎧⌚ Ça se voit sur ton perso quand tu les portes.</p>' : ''}<button class="big sec" data-v="x">Sortir</button>`,
    v => { if (v === 'x') return closePanel(); if (v.startsWith('t:')) return appleStore(v.slice(2)); const id = v.slice(2), P = L.find(q => q[0] === id); if (!P) return;
      if (!it.includes(id)) { if (!pay(parseInt(P[3].replace(/\D/g, '')), 'apple')) return; it.push(id); toastV(`${P[1]} ${P[2]} · c'est à toi !`); if (P[4]) a[P[4]] = P[5] }
      else if (P[4]) a[P[4]] = a[P[4]] === P[5] ? null : P[5];
      save(); if (P[4]) { rebuildMe(); try { net.sendLook() } catch (e) {} } appleStore(tab) });
}
function shop(kind) {
  const it = V.save.items;
  if (kind === 'armurerie') { const G = [['gun', '🔫', 'Pistolet + permis de port', 2500], ['gilet', '🦺', 'Gilet pare-balles', 900], ['airsoft', '🎯', 'Réplique airsoft (billes)', 180], ['paint', '🟢', 'Lanceur de paintball', 240]];
    return panel(`<h2>🔫 Armurerie · stand de tir</h2><p>« Bonjour. Pièce d'identité et licence, s'il vous plaît… c'est bon, vous êtes en règle. »</p><div class="grid">${G.map(([id, ic, n, p]) => { const own = id === 'gun' ? V.save.gun : it.includes('arm:' + id); return `<button class="it ${own ? 'on' : ''}" data-v="${id}">${ic}<br>${n}<br><small>${own ? 'Acheté ✓' : p.toLocaleString('fr-FR') + ' €'}</small></button>` }).join('')}</div>
      <button class="big sec" data-v="tir">🎯 Séance au stand de tir (40 €, 30 min)</button><p style="opacity:.75">⚠️ Tirer en ville, c'est la police direct.</p><button class="big sec" data-v="x">Sortir</button>`,
      v => { if (v === 'x') return closePanel(); if (v === 'tir') { if (!pay(40, 'stand de tir')) return; closePanel(); advance(30, true); return toastV('🎯 Séance de tir : 18/20 au centre de la cible') }
        const P = G.find(q => q[0] === v); if (!P) return; if (v === 'gun') { if (V.save.gun) return shop(kind); if (!pay(P[3], 'armurerie')) return; V.save.gun = true; save(); combatHud(); toastV('🔫 Pistolet dans ta poche · bouton 🔫 à droite') }
        else { if (it.includes('arm:' + v)) return shop(kind); if (!pay(P[3], 'armurerie')) return; it.push('arm:' + v); save(); toastV(P[1] + ' ' + P[2] + ' acheté') } shop(kind) }) }
  if (kind === 'apple') { return appleStore(V.appleTab || 'iphone');
  } else if (kind === 'maillots') {
    const kits = Object.entries(V.api.KIT_IMG);
    panel(`<h2>👕 Foot Shop</h2><p>Les maillots officiels de la saison. Achète puis porte-le direct.</p><div class="grid">${kits.map(([n, f]) => `<button class="it ${it.includes('kit:' + f) ? 'on' : ''}" data-v="${f}"><img src="3d/kits/${f}">${n}<br><small>${it.includes('kit:' + f) ? 'À toi ✓ — porter' : '90 €'}</small></button>`).join('')}</div><button class="big sec" data-v="x">Sortir</button>`,
      v => { if (v === 'x') return closePanel(); if (!it.includes('kit:' + v)) { if (!pay(90, 'maillot')) return; it.push('kit:' + v) } V.save.av.kit = v; save(); rebuildMe(); net.sendLook(); toastV('Tu portes ce maillot 👕'); shop(kind) });
  } else if (kind === 'chaussures') {
    panel(`<h2>👟 Sneakers & Crampons</h2><p>Change de chaussures quand tu veux.</p><div class="grid">${SHOES.map(([n, c], i) => `<button class="it ${V.save.av.shoes === i ? 'on' : ''}" data-v="${i}"><div style="height:46px;border-radius:10px;background:${c};margin-bottom:6px"></div>${n}<br><small>${it.includes('shoe:' + i) || i === 0 ? 'À toi ✓' : (i > 5 ? '160 €' : '220 €')}</small></button>`).join('')}</div><button class="big sec" data-v="x">Sortir</button>`,
      v => { if (v === 'x') return closePanel(); if (!it.includes('shoe:' + v) && +v) { if (!pay(+v > 5 ? 160 : 220, 'chaussures')) return; it.push('shoe:' + v) } V.save.av.shoes = +v; save(); rebuildMe(); net.sendLook(); toastV('Nouvelles chaussures 👟'); shop(kind) });
  } else if (kind === 'immo' && V.IMMO) { V.IMMO.agency()
  } else if (kind === 'immo') {
    panel(`<h2>🏡 Agence immobilière</h2><p>Achète une maison, choisis où tu habites.</p><div class="grid">${HOUSES.map(h => `<button class="it ${V.save.home === h.id ? 'on' : ''}" data-v="${h.id}">🏠<br>${h.n}<br><small>${V.save.houses.includes(h.id) ? (V.save.home === h.id ? 'Ta maison ✓' : 'À toi — y habiter') : h.p}</small></button>`).join('')}</div><button class="big sec" data-v="x">Sortir</button>`,
      v => { if (v === 'x') return closePanel(); if (!V.save.houses.includes(v)) { if (!pay(parseInt(HOUSES.find(h => h.id === v).p.replace(/\D/g, '')), 'maison')) return; V.save.houses.push(v); toastV('Maison achetée 🔑') } V.save.home = v; save(); updateHouseTags(); shop(kind) });
  }
}
function updateHouseTags() { /* on garde les étiquettes : la carte et le HUD indiquent la maison */ }
function house(id) {
  const H = HOUSES.find(h => h.id === id), mine = V.save.houses.includes(id);
  if (!mine && V.IMMO) return V.IMMO.offer(id);
  if (!mine) {
    panel(`<h2>🏠 ${H.n}</h2><p>À vendre : <b>${H.p}</b>. Avec ton budget illimité, c'est pour toi ?</p><button class="big" data-v="buy">Acheter et y habiter</button><button class="big sec" data-v="x">Plus tard</button>`,
      v => { if (v === 'buy') { if (!pay(parseInt(H.p.replace(/\D/g, '')), 'maison')) return; V.save.houses.push(id); V.save.home = id; save(); toastV('Bienvenue chez toi 🔑'); house(id) } else closePanel() });
    return;
  }
  const fr = V.save.friends, online = net.others();
  panel(`<h2>🏠 ${H.n}${V.save.home === id ? ' · chez toi' : ''}</h2><p>Tu es à l'intérieur. Que veux-tu faire ?</p>
    ${V.inside ? '' : '<button class="big" data-v="enter">🚪 Entrer dans la maison</button>'}
    <button class="big sec" data-v="look">🪞 Relooking / dressing</button>
    <button class="big sec" data-v="home">${V.save.home === id ? '✅ C\'est ta maison principale' : '🏠 En faire ma maison principale'}</button>
    <h3 style="margin:14px 0 6px">👥 Inviter des potes</h3>
    <div class="grid">${fr.length ? fr.map((f, i) => `<button class="it ${f.inv ? 'on' : ''}" data-v="inv:${i}">${f.inv ? '✅' : '➕'} ${f.n}</button>`).join('') : '<p>Pas encore de potes : va parler aux gens dans la rue 🤝</p>'}</div>
    ${online.length ? `<h3 style="margin:14px 0 6px">🌐 Joueurs en ligne dans la ville</h3><div class="grid">${online.map(o => `<button class="it" data-v="oinv:${o.id}">📨 Inviter ${o.name}</button>`).join('')}</div>` : ''}
    <h3 style="margin:14px 0 6px">⚽ Organiser un petit match entre potes</h3>
    <div class="grid">${[['city', '🏀 City stade'], ['plage', '🏖️ Plage'], ['citynuit', '🌃 City de nuit'], ['toit', '🏙️ Sur le toit'], ['5', '🏟️ Stade 5v5']].map(([f, n]) => `<button class="it" data-v="match:${f}">${n}</button>`).join('')}</div>
    ${family()}
    <button class="big" data-v="sleep">😴 Dormir jusqu'à demain matin</button>
    ${V.IMMO ? V.IMMO.sellBtn(id) : ''}<button class="big sec" data-v="x">Sortir</button>`,
    v => {
      if (v === 'x') return closePanel();
      if (v === 'enter') { if (id !== V.save.home) { V.save.home = id; save() } return enterHome() }
      if (v === 'look') return relooking();
      if (v === 'home') { V.save.home = id; save(); return house(id) }
      if (v === 'sleep') { closePanel(); return sleep() }
      if (v === 'sell' && V.IMMO) return V.IMMO.sell(id);
      if (v.startsWith('fam:')) { famAct(v.slice(4)); return house(id) }
      if (v.startsWith('inv:')) { const f = fr[+v.slice(4)]; f.inv = !f.inv; save(); if (f.inv) toastV(f.n + ' arrive chez toi 🚪'); spawnGuests(); return house(id) }
      if (v.startsWith('oinv:')) { net.invite(v.slice(5)); toastV('Invitation envoyée 📨'); return }
      if (v.startsWith('match:')) return startFriendly(v.slice(6));
    });
}
// ⚽ petit match entre potes : tu choisis la durée et qui joue avec toi — que tes potes et coéquipiers, pas des clubs
function startFriendly(fmt, names) {
  const c = V.api.career && V.api.career(), me = V.api.pseudo() || V.save.name || 'Moi';
  const pool = [...new Set([...(names || []), ...V.save.friends.map(f => f.n), ...(V.party || []).map(q => q.n || q), ...((c && c.mates) || []).slice(0, 12).map(m => m.n)])].filter(n => n && n !== me);
  const F = V.fr5 = V.fr5 && V.fr5.fmt === fmt ? V.fr5 : { fmt, dur: V.save.fr5dur || 5, mine: pool.filter(n => (names || []).includes(n) || V.save.friends.some(f => f.inv && f.n === n)).slice(0, 4) };
  const draw = () => panel(`<h2>⚽ Match entre potes</h2><p>⏱️ Durée du match</p><div class="grid">${[3, 5, 8, 10].map(m => `<button class="it ${F.dur === m ? 'on' : ''}" data-v="dur:${m}">${m} min</button>`).join('')}</div>
    <p style="margin-top:10px">👕 Ton équipe (${F.mine.length + 1}/5) · touche un pote pour le prendre avec toi, les autres jouent en face</p><div class="grid"><button class="it on">⭐ ${me}</button>${pool.map(n => `<button class="it ${F.mine.includes(n) ? 'on' : ''}" data-v="p:${n.replace(/"/g, '')}">${F.mine.includes(n) ? '✅' : '➕'} ${n}</button>`).join('') || '<p>Pas encore de potes : parle aux gens dans la rue 🤝</p>'}</div>
    <p class="dim" style="margin-top:8px">En face : ${pool.filter(n => !F.mine.includes(n)).slice(0, 5).join(', ') || 'des gars du quartier'}</p>
    <button class="big" data-v="go">▶️ Lancer le match</button><button class="big sec" data-v="x">Annuler</button>`, v => {
      if (v === 'x') return closePanel(); if (v.startsWith('dur:')) { F.dur = +v.slice(4); V.save.fr5dur = F.dur; save(); return draw() }
      if (v.startsWith('p:')) { const n = v.slice(2); if (F.mine.includes(n)) F.mine = F.mine.filter(q => q !== n); else if (F.mine.length < 4) F.mine.push(n); else toastV('5 joueurs max par équipe'); return draw() }
      if (v === 'go') { const riv = pool.filter(n => !F.mine.includes(n)), fill = NAMES.filter(n => !pool.includes(n)).sort(() => Math.random() - .5); const rivals = riv.concat(fill).slice(0, 5), mates = F.mine.concat(fill.slice(5)).slice(0, 4);
        closePanel(); leave(); V.api.match(fmt, { me, mates, rivals, dur: F.dur * 60, teamA: 'Les potes de ' + me.split(' ')[0], teamB: riv[0] ? 'L\'équipe de ' + riv[0].split(' ')[0] : 'Les gars du quartier' }) } });
  draw();
}
function talk(npc) {
  if (npc.fan) { const A = APPROACH[npc.woman ? 4 : (Math.random() * 4) | 0], q = A[1]; panel(`<h2>${A[0]} ${npc.woman ? npc.name : 'Quelqu\'un vient te voir'}</h2><p>« ${q} »</p><button class="big" data-v="ok">Avec plaisir 😄</button><button class="big sec" data-v="no">Désolé, je suis pressé</button>`, v => { closePanel(); npc.fan = false; fanTag(npc, false); npc.cool = 90; if (v === 'ok') { V.save.pop = Math.min(100, V.save.pop + 1); save(); toastV('📸 Photo souvenir · popularité +1'); V.phoneHold = performance.now() + 2500; misDone('fan') } else { V.save.pop = Math.max(0, V.save.pop - 1); save(); toastV('Le fan est déçu…') } }); return }
  if (npc.role === 'rencontre') return date(npc);
  if (npc.role === 'agent') return agent(npc);
  const pool = LINES[npc.role], [q, ans] = pool[(Math.random() * pool.length) | 0], already = V.save.friends.some(f => f.n === npc.name);
  panel(`<h2>💬 ${npc.name} <small style="color:#9fb0cf;font-size:14px">· ${{ fan: 'supporter', pote: 'joueur du quartier', coach: 'éducateur', journaliste: 'journaliste', vendeur: 'vendeur' }[npc.role]}</small></h2><p>« ${q} »</p>
    ${ans.map((a, i) => `<button class="big ${i ? 'sec' : ''}" data-v="${i}">${a}</button>`).join('')}
    ${!already ? `<button class="big sec" data-v="add">🤝 Ajouter ${npc.name} à mes potes</button>` : `<p>✅ ${npc.name} est déjà dans tes potes.</p>`}`,
    v => {
      if (v === 'add' || (npc.role === 'pote' && v === '0')) { if (!already) { V.save.friends.push({ n: npc.name }); save(); toastV(npc.name + ' est ton pote 🤝 Invite-le chez toi !') } }
      else toastV(npc.name + ' : ' + ['Merci frérot 🙏', 'Trop bien !', 'À plus 👋', 'Force à toi 💪'][(Math.random() * 4) | 0]);
      closePanel(); npc.cool = 6;
    });
}

// ---------------------------------------------------------------- PNJ
function randLook(kits) { return { skin: (Math.random() * 6) | 0, hair: [0, 0, 1, 2, 3, 4][(Math.random() * 6) | 0], beard: Math.random() < .35 ? 1 + (Math.random() * 2 | 0) : 0, hairC: (Math.random() * 6) | 0, col: `hsl(${(Math.random() * 360) | 0},${35 + Math.random() * 35 | 0}%,${28 + Math.random() * 30 | 0}%)`, kit: Math.random() < .18 ? kits[(Math.random() * kits.length) | 0] : null, shoesCol: SHOES[(Math.random() * SHOES.length) | 0][1], shorts: ['#2a3550', '#1c1c1f', '#3b3f46', '#6b5b45', '#1e3a8a'][(Math.random() * 5) | 0], h: .9 + Math.random() * .16, top: ['tee', 'tee', 'hoodie', 'veste', 'doudoune'][(Math.random() * 5) | 0], bot: ['short', 'jean', 'jean', 'jogging'][(Math.random() * 4) | 0], shoe: ['run', 'af1', 'af1', 'high'][(Math.random() * 4) | 0] } }
function sidewalkPoint() { if (V.real) { const r = realSidewalk(V.real); return { horiz: true, x: r.x, z: r.z, path: r.path } } const road = (Math.random() * (N + 1)) | 0, horiz = Math.random() < .5, c = -HALF + ROAD / 2 + road * (BLOCK + ROAD) + (Math.random() < .5 ? -1 : 1) * (ROAD / 2 + 1.1), p = (Math.random() - .5) * SPAN * .9; return { horiz, x: horiz ? p : c, z: horiz ? c : p } }
function sidewalkNear(cx, cz, dmin, dmax) { for (let t = 0; t < 30; t++) { const sp = sidewalkPoint(), d = Math.hypot(sp.x - cx, sp.z - cz); if (d >= dmin && d <= dmax) return sp } return null }
function spawnNPCs() {
  for (const n of V.npcs || []) { V.S.remove(n.P.g); if (n.dog) V.S.remove(n.dog) }
  V.npcs = []; const kits = Object.values(V.api.KIT_IMG);
  // personnages avec qui on peut vraiment parler (étiquette au-dessus de la tête)
  const roles = ['rencontre', 'pote', 'pote', 'agent', 'coach', 'journaliste', 'pote', 'rencontre'];
  roles.forEach((role, k) => {
    const look = randLook(kits), name = role === 'rencontre' ? ['Inès', 'Sarah', 'Lina', 'Maya', 'Jade', 'Nour'][(k + cityOf().n.length) % 6] : NAMES[(k * 2 + cityOf().n.length) % NAMES.length]; if (role === 'rencontre') { look.hair = 0; look.beard = 0; look.h = .93 }
    const P = makePerson(look), tag = label((role === 'rencontre' ? '💗 ' : role === 'agent' ? '💼 ' : role === 'coach' ? '🧢 ' : role === 'journaliste' ? '🎤 ' : '') + name, role === 'pote' ? '#7dffb1' : role === 'rencontre' ? '#ff9ad0' : '#9cc3ff'); tag.position.y = 2.3; tag.visible = false; P.g.add(tag);
    const sp = sidewalkPoint(); P.g.position.set(sp.x, .2, sp.z); V.S.add(P.g);
    V.npcs.push({ P, name, role, mode: 'walk', path: sp.path, horiz: sp.horiz, dir: Math.random() < .5 ? -1 : 1, sp: 1.1 + Math.random() * .6, cool: 0 });
  });
  // passants : ils marchent, discutent entre eux, attendent au téléphone… on ne peut pas tous leur parler
  const NP = V.lo ? 26 : 40, home = V.homes && V.homes[V.save.home] || [0, 0];
  for (let k = 0; k < NP; k++) {
    const P = makePerson(randLook(kits)), sp = (V.real && sidewalkNear(home[0], home[1], 0, 160)) || sidewalkPoint(), mode = k < NP * .62 ? 'walk' : k < NP * .84 ? 'chat' : 'phone';
    P.g.position.set(sp.x, .2, sp.z); V.S.add(P.g);
    const n = { P, name: NAMES[(k * 5 + 3) % NAMES.length], role: 'passant', mode, path: sp.path, horiz: sp.horiz, dir: Math.random() < .5 ? -1 : 1, sp: .9 + Math.random() * .9, cool: 0, pause: 0 };
    V.npcs.push(n); if (mode === 'walk') giveJob(n, k);
    if (mode === 'chat' && k % 2 === 1 && V.npcs[V.npcs.length - 2].mode === 'chat') { const a = V.npcs[V.npcs.length - 2]; P.g.position.set(a.P.g.position.x + (a.horiz ? 1.1 : 0), .2, a.P.g.position.z + (a.horiz ? 0 : 1.1)); a.P.g.lookAt(P.g.position.x, .2, P.g.position.z); P.g.lookAt(a.P.g.position.x, .2, a.P.g.position.z) }
  }
}
// des femmes dans la ville : vrais personnages (visages, cheveux longs) — passantes et rencontres
async function spawnWomen() { const k = V.womenBusy = {}; try { await spawnWomen0() } finally { if (V.womenBusy === k) V.womenBusy = null } }
async function spawnWomen0() {
  const ids = ['client_mei', 'lina'], N = V.lo ? 9 : 18, home = V.homes && V.homes[V.save.home] || [0, 0];
  const TOPS = [0xc8102e, 0x1f3f8f, 0xf2f2f2, 0x111111, 0xe8a0b4, 0x2e7d5b, 0xf6c90e, 0x8e44ad, 0xd96c3c, 0x6fa8dc], HAIR = [0x1b1210, 0x3b2416, 0x6b4a2b, 0xb58a52, 0x0d0d0d, 0x7a2f1e];
  for (let k = 0; k < N; k++) { try { const P = await makePerso(ids[k % ids.length]); if (!V.on) return;
    P.g.traverse(o => { if (!o.isMesh || !o.material) return; const n = (o.material.name || '') + ' ' + o.name; const M2 = o.material.clone(); if (/top|sweater/i.test(n)) M2.color = new T.Color(TOPS[(k * 3 + 1) % TOPS.length]); else if (/jean/i.test(n)) M2.color = new T.Color([0x2b3f66, 0x111111, 0xd9d2c4, 0x5a6b8c][k % 4]); else if (/ponytail|bob/i.test(n)) M2.color = new T.Color(HAIR[k % HAIR.length]); else return; o.material = M2 });
    P.g.scale.multiplyScalar(.94 + (k % 5) * .02); const me0 = V.me ? V.me.g.position : { x: home[0], z: home[1] }, sp = (V.real && sidewalkNear(me0.x, me0.z, 8, 140)) || sidewalkPoint(); P.g.position.set(sp.x, .2, sp.z); V.S.add(P.g);
    V.npcs.push({ P, name: ['Inès', 'Sarah', 'Maya', 'Jade', 'Nour', 'Léa', 'Yasmine', 'Clara', 'Lina', 'Camille', 'Emma', 'Sofia', 'Chloé', 'Rania', 'Zoé', 'Manon', 'Aya', 'Lou'][k % 18], role: k % 6 === 0 ? 'rencontre' : 'passant', woman: true, mode: k % 3 === 2 ? 'phone' : 'walk', path: sp.path, horiz: sp.horiz, dir: 1, sp: .9 + Math.random() * .6, cool: 0, pause: 0 }) } catch (e) { console.warn('passante', e); return } }
}
const APPROACH = [['📸', 'Excuse-moi… t\'es pas le joueur ? Je peux avoir une photo avec toi ?', 'photo'], ['✍️', 'Wesh ! Tu peux me signer un autographe sur mon téléphone ?', 'photo'], ['🔥', 'Frérot, ton dernier match c\'était trop fort, continue comme ça !', 'merci'], ['👋', 'Bonjour ! Vous savez où est la gare ? Ah mais… c\'est vous ?!', 'photo'], ['😍', 'Salut… je t\'ai reconnu de loin. On prend un selfie ?', 'girl']];
function fanTag(n, on) { if (on && !n.tag) { n.tag = label('👋', '#ffffff'); n.tag.visible = false; n.tag.scale.set(.6, .6, 1); n.tag.position.y = 2.2; n.P.g.add(n.tag) } if (!on && n.tag) { n.P.g.remove(n.tag); n.tag = null } }
function fanTagOld(n, on) { if (on && !n.tag) { n.tag = label('📸 Fan', '#ffd34d'); n.tag.position.y = 2.3; n.P.g.add(n.tag) } if (!on && n.tag) { n.P.g.remove(n.tag); n.tag = null } }
function spawnGuests() {
  for (const g of V.guests || []) V.S.remove(g.P.g); V.guests = [];
  const h = V.homes && V.homes[V.save.home]; if (!h) return;
  const R = V.save.rel; if (R && R.lvl >= 3) { const fam = [[R.n, 1, .94]].concat((R.kids || []).map(k => [k, 0, .6])); fam.forEach(([n, adult, sc], i) => { const P = makePerson({ skin: (n.length + 1) % 6, hair: 0, hairC: n.length % 5, col: adult ? '#d14b8f' : '#3fa9f5', shoesCol: '#fff', h: sc }); const tag = label((adult ? '💗 ' : '👶 ') + n, '#ff9ad0'); tag.position.y = adult ? 2.3 : 1.5; tag.visible = false, P.g.add(tag); P.g.position.set(h[0] + 3 + i * 1.4, 0, h[1] - 1); V.S.add(P.g); V.guests.push({ P, name: n }) }) }
  V.save.friends.filter(f => f.inv).forEach((f, i) => { const P = makePerson({ skin: (i * 2 + 1) % 6, hair: 0, hairC: i % 5, col: `hsl(${i * 70},55%,45%)`, shoesCol: '#eee' }); const tag = label(f.n, '#7dffb1'); tag.position.y = 2.3; tag.visible = false, P.g.add(tag); P.g.position.set(h[0] - 3 + i * 1.6, 0, h[1] + 2); V.S.add(P.g); V.guests.push({ P, name: f.n }) });
}

// ---------------------------------------------------------------- en ligne : la ville partagée
const net = {
  ch: null, id: Math.random().toString(36).slice(2, 10), peers: {},
  others() { return Object.entries(this.peers).map(([id, p]) => ({ id, name: p.name })) },
  async start() {
    try {
      const name = V.api.pseudo() || ('Joueur' + ((Math.random() * 900 + 100) | 0)); this.name = name;
      const c = await V.api.sb(); this.room = this.room || V.save.netRoom || null; const ch = c.channel(this.room ? 'fc-salon-' + this.room : 'fc-ville-' + V.save.city, { config: { broadcast: { self: false }, presence: { key: this.id } } }); this.ch = ch;
      ch.on('broadcast', { event: 'p' }, ({ payload: m }) => this.onPos(m));
      ch.on('broadcast', { event: 'look' }, ({ payload: m }) => { const p = this.peers[m.id]; if (p) { p.av = m.av; p.name = m.name; this.rebuild(m.id) } });
      ch.on('broadcast', { event: 'inv' }, ({ payload: m }) => { if (m.to === this.id) this.onInvite(m) });
      ch.on('broadcast', { event: 'duel' }, ({ payload: m }) => { if (m.to === this.id) this.onDuel(m) });
      ch.on('broadcast', { event: 'duelok' }, ({ payload: m }) => { if (m.to === this.id) { leave(); V.api.netRoom(m.code, true) } });
      ch.on('presence', { event: 'leave' }, ({ key }) => this.drop(key));
      ch.on('broadcast', { event: 'msg' }, ({ payload: m }) => { if (!m.to || m.to === this.id) { toastV('💬 ' + m.from + ' : ' + m.txt); buzz(30) } });
      ch.on('broadcast', { event: 'match' }, ({ payload: m }) => { if (m.from !== this.name) this.onMatch(m) });
      ch.on('broadcast', { event: 'come' }, ({ payload: m }) => { if (m.to === this.id) panel(`<h2>📍 ${m.from}</h2><p>${m.from} t'appelle : « viens me rejoindre ! » (${m.cn})</p><button class="big" data-v="go">J'arrive</button><button class="big sec" data-v="x">Plus tard</button>`, v => { closePanel(); if (v === 'go') this.goTo(m.id) }) });
      ch.subscribe(st => { if (st === 'SUBSCRIBED') { ch.track({ name }); this.sendLook(); this.ok = true; V.hudNet && (V.hudNet.textContent = '🌐 En ligne'); netHud() } });
    } catch (e) { V.hudNet && (V.hudNet.textContent = '📴 Hors ligne') }
  },
  send(ev, m) { if (this.ch && this.ok) this.ch.send({ type: 'broadcast', event: ev, payload: m }) },
  sendLook() { this.send('look', { id: this.id, name: this.name, av: V.save.av }) },
  tick(dt) {
    this.t = (this.t || 0) + dt; if (this.t > .16 && V.me) { this.t = 0; const p = V.me.g.position; const dc = V.driving && V.car; this.send('p', { id: this.id, n: this.name, rd: V.ride ? V.ride.id : 0, c: V.save.city, rm: V.inside && V.room ? V.room.id : '', y: +p.y.toFixed(2), dv: dc ? [dc.id, (V.save.cars.find(q => q.id === dc.id) || {}).col || 0xeeeeee, +dc.yaw.toFixed(2)] : 0, x: +p.x.toFixed(2), z: +p.z.toFixed(2), r: +V.me.g.rotation.y.toFixed(2), s: +V.speed.toFixed(1), av: (this.k = (this.k || 0) + 1) % 25 === 0 ? V.save.av : undefined }) }
    const myRm = V.inside && V.room ? V.room.id : '';
    for (const id in this.peers) { const p = this.peers[id]; if (!p.P) continue; const g = p.P.g, here = (!p.c || p.c === V.save.city) && (p.rm || '') === myRm;
      // sa voiture quand il conduit
      if (p.dv && here) { if (!p.car || p.carId !== p.dv[0] + p.dv[1]) { if (p.car) V.S.remove(p.car); try { p.car = carMesh(p.dv[0], p.dv[1]); V.S.add(p.car); p.carId = p.dv[0] + p.dv[1] } catch (e) { p.car = null } } if (p.car) { p.car.visible = true; p.car.position.x += (p.x - p.car.position.x) * Math.min(1, dt * 8); p.car.position.z += (p.z - p.car.position.z) * Math.min(1, dt * 8); p.car.rotation.y = p.dv[2] } }
      else if (p.car) p.car.visible = false;
      g.visible = here && !p.dv && !p.rd; g.position.x += (p.x - g.position.x) * Math.min(1, dt * 8); g.position.z += (p.z - g.position.z) * Math.min(1, dt * 8); g.position.y = p.y || 0; g.rotation.y = p.r; if (g.visible) animate(p.P, p.s || 0, dt); if (performance.now() - p.seen > 15000) this.drop(id) }
  },
  // 🚗 passager : monter dans la voiture d'un pote en ligne (et l'inverse : il monte dans la tienne)
  rideTick(dt) {
    const btn = V.root.querySelector('.vride'); if (!btn) return; const me = V.me.g.position;
    if (V.ride) { const p = this.peers[V.ride.id]; if (!p || !p.dv || !p.car) { return this.getOut(p) } const c = p.car.position, R = V.ride;
      const vx = (c.x - (R.lx ?? c.x)) / Math.max(dt, 1e-3), vz = (c.z - (R.lz ?? c.z)) / Math.max(dt, 1e-3); R.lx = c.x; R.lz = c.z; if (Math.hypot(vx, vz) > 1.5) { let d = Math.atan2(vx, vz) - V.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); V.yaw += d * Math.min(1, dt * 2.5) }
      me.set(c.x, 0, c.z); V.me.g.visible = false; btn.style.display = ''; btn.textContent = '🚪 Descendre'; btn.onclick = () => this.getOut(p); return }
    let best = null, bd = 4.5; if (!V.inside && !V.driving && !V.taxi && !V.paused) for (const id in this.peers) { const p = this.peers[id]; if (!p.dv || !p.car || !p.car.visible) continue; const d = Math.hypot(p.car.position.x - me.x, p.car.position.z - me.z); if (d < bd) { bd = d; best = id } }
    if (!best) { btn.style.display = 'none'; return } const p = this.peers[best]; btn.style.display = ''; btn.textContent = '🚗 Monter avec ' + (p.name || 'ton pote');
    btn.onclick = () => { V.ride = { id: best }; for (const c of ['.joy', '.run']) { const e = V.root.querySelector(c); if (e) e.style.display = 'none' } V.actBtn && (V.actBtn.style.display = 'none'); this.send('msg', { to: best, from: this.name, txt: 'je suis monté dans ta voiture 🚗' }); toastV('🚗 Tu es passager de ' + (p.name || 'ton pote') + ' · « Descendre » pour sortir'); buzz(30) };
  },
  getOut(p) { const c = p && p.car ? p.car.position : V.me.g.position; V.ride = null; const q = { x: c.x + 2.4, z: c.z }; if (V.real) collideReal(V.real, q); V.me.g.position.set(q.x, 0, q.z); V.me.g.visible = true; for (const k of ['.joy', '.run']) { const e = V.root.querySelector(k); if (e) e.style.display = '' } V.actBtn && (V.actBtn.style.display = ''); const b = V.root.querySelector('.vride'); if (b) b.style.display = 'none'; toastV('🚗 Tu descends de la voiture') },
  onPos(m) {
    let p = this.peers[m.id]; if (!p) { setTimeout(netHud, 50); if (net.room) toastV('🌐 ' + (m.n || 'Un pote') + ' a rejoint le salon'); p = this.peers[m.id] = { name: m.n, av: m.av || { skin: 2, hair: 0, hairC: 0, shoes: 0, col: '#888' } }; this.rebuild(m.id) }
    if (m.rd === this.id && !p.rd) { toastV('🚗 ' + (m.n || 'Ton pote') + ' monte dans ta voiture'); buzz(30) } if (!m.rd && p.rd === this.id) toastV('🚗 ' + (m.n || 'Ton pote') + ' est descendu'); Object.assign(p, { rd: m.rd || 0, x: m.x, z: m.z, y: m.y || 0, r: m.r, s: m.s, c: m.c, rm: m.rm || '', dv: m.dv || 0, seen: performance.now(), name: m.n }); if (m.av && JSON.stringify(m.av) !== JSON.stringify(p.av)) { p.av = m.av; this.rebuild(m.id) }
  },
  rebuild(id) {
    const p = this.peers[id]; if (!SRC || !V.S) return; if (p.P) V.S.remove(p.P.g); const a = p.av || {};
    p.P = makePerson({ skin: a.skin || 0, hair: a.hair || 0, beard: a.beard || 0, hairC: a.hairC || 0, kit: a.kit, col: a.col || '#888', shoesCol: shoeColOf(a), shorts: a.shorts, top: a.top, bot: a.bot, shoe: a.shoe || shoeShapeOf(a), h: a.h || 1 });
    const tag = label('🌐 ' + (p.name || 'Joueur'), '#7fd6ff'); tag.position.y = 2.35; p.P.g.add(tag); if (p.x != null) p.P.g.position.set(p.x, 0, p.z); V.S.add(p.P.g);
  },
  drop(id) { const p = this.peers[id]; if (p && p.P && V.S) V.S.remove(p.P.g); if (p && p.car && V.S) V.S.remove(p.car); delete this.peers[id]; netHud() },
  join(code) { this.room = code ? code.toUpperCase() : null; V.save.netRoom = this.room; save(); this.stop(); this.start(); toastV(this.room ? `🌐 Salon ${this.room} · donne ce code à tes potes` : '🌐 Ville publique') ; netHud() },
  goTo(id) { const p = this.peers[id]; if (!p) return toastV('Il n\'est plus en ligne'); if (p.c && p.c !== V.save.city) { const C = CITIES.find(c => c.id === p.c); if (C) return travel(C, C.tr === 'avion' ? 'avion' : 'train', () => this.goTo(id)) } if (V.inside) forceOut(); V.me.g.position.set(p.x + 1.5, 0, p.z + 1.5); toastV('📍 Tu rejoins ' + p.name) },
  onMatch(m) { panel(`<h2>🎟️ ${m.from}</h2><p>${m.from} va voir <b>${m.home} – ${m.away}</b> (${m.comp}). Tu viens ?</p><button class="big" data-v="go">🎟️ J'y vais aussi</button><button class="big sec" data-v="x">Non</button>`, v => { closePanel(); if (v !== 'go') return; const L = upcomingMatches(), mm = L.find(x => x.home.n === m.home && x.away.n === m.away && x.d === m.d); if (mm) goMatch(mm, true); else toastV('Match introuvable') }) },
  invite(to) { const h = V.homes[V.save.home]; this.send('inv', { to, from: this.name, x: h[0], z: h[1], house: (HOUSES.find(x => x.id === V.save.home) || {}).n }) },
  duel(to) { const code = Math.random().toString(36).slice(2, 6).toUpperCase(); this.send('duel', { to, from: this.name, id: this.id, code }); toastV('Défi envoyé ⚔️ En attente…'); this.pending = code },
  onInvite(m) { panel(`<h2>📨 Invitation</h2><p><b>${m.from}</b> t'invite chez lui (${m.house || 'sa maison'}).</p><button class="big" data-v="go">J'y vais 🚶</button><button class="big sec" data-v="x">Non merci</button>`, v => { if (v === 'go') { V.me.g.position.set(m.x + 1.5, 0, m.z + 1.5); toastV('Tu es chez ' + m.from + ' 🏠') } closePanel() }) },
  onDuel(m) { panel(`<h2>⚔️ Défi</h2><p><b>${m.from}</b> te défie en match 1 contre 1 en ligne !</p><button class="big" data-v="ok">Accepter</button><button class="big sec" data-v="x">Refuser</button>`, v => { closePanel(); if (v === 'ok') { this.send('duelok', { to: m.id, code: m.code }); leave(); V.api.netRoom(m.code, false) } }) },
  stop() { try { this.ch && this.ch.unsubscribe() } catch (e) {} this.ch = null; this.ok = false; for (const id in this.peers) this.drop(id) }
};

// ---------------------------------------------------------------- jour / nuit

// ---------------------------------------------------------------- vie perso : rencontre, couple, famille
function date(npc) {
  const R = V.save.rel;
  if (R && R.n !== npc.name) { panel(`<h2>💬 ${npc.name}</h2><p>« Salut ! Tu es pas en couple avec ${R.n} toi ? 😄 »</p><button class="big sec" data-v="x">Si, haha. Bonne journée !</button>`, () => closePanel()); return }
  const lvl = R ? R.lvl : 0, steps = ['Discuter un peu', 'L\'inviter à dîner 🍽️', 'Sortir ensemble au cinéma 🎬', 'Lui proposer d\'être en couple 💗'];
  panel(`<h2>💗 ${npc.name}</h2><p>${lvl ? `Relation : ${['', 'vous vous connaissez', 'vous sortez ensemble', 'en couple'][Math.min(3, lvl)]}` : '« Salut… t\'es footballeur toi, non ? »'}</p>
    ${lvl < 3 ? `<button class="big" data-v="next">${steps[lvl]}</button>` : '<p>Vous êtes en couple 💗 Retrouve-la à la maison.</p>'}<button class="big sec" data-v="x">Au revoir</button>`,
    v => { if (v === 'next') { if (lvl >= 1 && !pay(lvl * 120, 'sortie')) return; V.save.rel = { n: npc.name, lvl: lvl + 1, kids: (R && R.kids) || [] }; save(); nextSlot(); toastV(['', 'Vous avez échangé vos numéros 📱', 'Super soirée 🍽️', 'Vous êtes en couple 💗 Elle emménage chez toi'][lvl + 1] || '💗'); spawnGuests() } closePanel(); npc.cool = 8 });
}
function family() {
  const R = V.save.rel; if (!R || R.lvl < 3) return '<p>Tu es célibataire. Parle aux personnes 💗 dans la rue pour faire des rencontres.</p>';
  return `<h3 style="margin:14px 0 6px">💗 Famille</h3><p>${R.n}${R.lvl >= 4 ? ' · ta femme' : ' · ta compagne'}${R.kids.length ? ' · enfant' + (R.kids.length > 1 ? 's' : '') + ' : ' + R.kids.join(', ') : ''}</p>
    <div class="grid"><button class="it" data-v="fam:diner">🍽️ Dîner en amoureux</button>${R.lvl === 3 ? '<button class="it" data-v="fam:marier">💍 La demander en mariage</button>' : ''}${R.lvl >= 4 ? '<button class="it" data-v="fam:bebe">👶 Agrandir la famille</button>' : ''}${R.kids.length ? '<button class="it" data-v="fam:jouer">⚽ Jouer avec les enfants</button>' : ''}</div>`;
}
function famAct(a) {
  const R = V.save.rel;
  if (a === 'marier') { if (!pay(15000, 'bague')) return; R.lvl = 4; toastV('Elle a dit OUI 💍🎉 Mariage célébré !') }
  if (a === 'bebe') { const n = ['Adam', 'Lina', 'Noah', 'Mila', 'Sami', 'Jana'][R.kids.length % 6]; R.kids.push(n); toastV('Bienvenue au monde, ' + n + ' 👶') }
  if (a === 'diner') { if (!pay(180, 'dîner')) return; toastV('Belle soirée avec ' + R.n + ' 🌙') }
  if (a === 'jouer') toastV('Petit foot dans le jardin avec ' + R.kids.join(' et ') + ' ⚽❤️');
  save(); nextSlot(); spawnGuests();
}
// ---------------------------------------------------------------- agent, club, carrière
function agent(npc) {
  const c = V.api.career && V.api.career();
  panel(`<h2>💼 ${npc.name} · agent</h2><p>${c ? `« Tu gagnes ${salaryDay().toLocaleString('fr-FR')} € par jour à ${c.club}. Des clubs t'observent… Va les voir : prends le train ou l'avion pour négocier sur place. »` : '« Lance ta carrière et je te trouve un club ! En attendant, on peut aller voir des clubs dans d\'autres villes. »'}</p>
    <button class="big" data-v="merc">📝 Ouvrir le mercato (transferts)</button><button class="big sec" data-v="x">Plus tard</button>`, v => { closePanel(); if (v === 'merc') { if (c) { leave(); V.api.goCareer('mercato') } else toastV('Crée d\'abord ta carrière depuis le menu') } });
}
function clubSpot(sp, office) {
  if (V.JD && V.JD.clubSpot(sp)) return;
  const c = V.api.career && V.api.career(), n = CN(), C = cityOf(), k = V.save.cal, home = c && c.city === C.id, D = k.done || {};
  const today = dayEvents(k.d).find(e => e.k === 'match' && D[evKey(k.d, e)] !== 'ok' && k.t >= e.t - 240 && k.t < e.t + 180), nm = nextMatch();
  if (!today && !office && !V.inside) return fadeV(() => enterStade(sp));   // hors jour de match : on entre directement dans le stade
  panel(`<h2>🏟️ ${sp.name}</h2><p>${c ? `Ton club : <b>${c.club}</b>${n ? ` · ${n.pos}<sup>e</sup> · ${n.pts} pts` : ''}` : 'Pas encore de carrière.'}</p>
    ${today ? `<p>📅 <b>Aujourd'hui ${hm(today.t)}</b> · ${today.ic} ${today.n}</p><button class="big" data-v="play">🎮 Jouer le match (vrai gameplay)</button><button class="big sec" data-v="sim">⏩ Simuler le match</button>`
      : nm ? `<p>⚽ Prochain match : <b>${DOW[nm.d % 7]} ${hm(nm.e.t)}</b> · ${nm.e.n}<br><small>Reviens le jour J (ou ⏩ depuis l'agenda 📱)</small></p>` : ''}
    ${c ? `<button class="big sec" data-v="hub">📋 Compo, stats, classement, mercato</button>` : ''}
    ${!today && !V.inside ? '<button class="big" data-v="in">🚪 Entrer dans le stade</button>' : ''}<button class="big sec" data-v="ami">⚽ Match amical ici</button>${!home && c ? `<button class="big sec" data-v="nego">🤝 Rencontrer le coach de ${C.club} (négocier)</button>` : ''}<button class="big sec" data-v="x">Sortir</button>`,
    v => { closePanel(); if (today && (v === 'play' || v === 'sim')) { k.done[evKey(k.d, today)] = 'ok'; save(); if (v === 'play') { leave(); V.api.playCareer() } else simNow(false) } if (v === 'hub') { leave(); V.api.goCareer('hub') } if (v === 'ami') startFriendly('5'); if (v === 'nego') negotiate(C); if (v === 'in') enterStade(sp) });
}
function negotiate(C) {
  const pop = V.save.pop, ok = pop >= 45;
  panel(`<h2>🤝 Rendez-vous avec le coach de ${C.club}</h2><p>« On suit ton travail depuis longtemps. ${ok ? 'On est prêts à faire une offre à ton club. Veux-tu venir chez nous ?' : 'Montre-nous encore un peu plus en match et reviens nous voir.'} »</p>
    ${ok ? '<button class="big" data-v="oui">Oui, lancez les négociations (mercato)</button>' : ''}<button class="big sec" data-v="x">Je réfléchis</button>`,
    v => { closePanel(); nextSlot(); if (v === 'oui') { toastV('Offre transmise à ton agent 📝'); leave(); V.api.goCareer('mercato') } });
}
// ---------------------------------------------------------------- entraînement, repos
function trainSpot() {
  if (V.JD && V.JD.trainSpot()) return;
  const k = V.save.cal, D = k.done = k.done || {}, e = dayEvents(k.d).find(e => (e.k === 'train' || e.k === 'recup') && D[evKey(k.d, e)] !== 'ok' && k.t >= e.t - 45 && k.t < e.t + e.dur);
  if (e) return panel(`<h2>${e.ic} ${e.n}</h2><p>${hm(e.t)} – ${hm(e.t + e.dur)} · tes coéquipiers sont là. Forme : <b>${V.save.forme}%</b></p>
    ${e.k === 'train' ? `<button class="big" data-v="play">🎮 Faire la séance (mini-jeu : bonus pour le prochain match)</button><button class="big sec" data-v="sim">⏩ Simuler la séance</button>` : `<button class="big" data-v="sim">🧊 Faire la récupération</button>`}<button class="big sec" data-v="x">Plus tard</button>`,
    v => { if (v === 'x') return closePanel(); closePanel(); D[evKey(k.d, e)] = 'ok'; k.t = Math.max(k.t, e.t); advance(e.dur, true);
      if (e.k === 'recup') { V.save.forme = Math.min(100, V.save.forme + 15); save(); return toastV('🧊 Récupération faite · forme +15 %') }
      V.save.pop = Math.min(100, V.save.pop + 1); V.save.forme = Math.max(20, V.save.forme - 5); if (V.JD && e.k === 'train') V.JD.trainDone(); save();
      if (v === 'play' && V.api.train) { const p = V.me.g.position; if (!V.inside) V.save.back = { k: 'train', x: p.x, z: p.z, m: 0 }; save(); leave(); V.api.train() } else { const h = 1 + ((Math.random() * 4) | 0); V.api.trainSim && V.api.trainSim(h); toastV(`💪 Séance terminée · bonus match +${h * 2} %`) } });
  const nx = nextEvent();
  panel(`<h2>🏃 Centre d'entraînement</h2><p>Forme : <b>${V.save.forme}%</b> · Popularité : <b>${V.save.pop}</b>${nx ? `<br>📅 Prochaine séance / match : ${DOW[nx.d % 7]} ${hm(nx.e.t)} · ${nx.e.n}` : ''}</p>
    <p>Séance libre en plus :</p><div class="grid"><button class="it" data-v="tech">🎯 Technique</button><button class="it" data-v="phys">💪 Physique</button><button class="it" data-v="tir">⚽ Frappes</button><button class="it" data-v="soin">🧊 Soins</button></div><button class="big sec" data-v="x">Sortir</button>`,
    v => { if (v === 'x') return closePanel(); const s = V.save; if (v === 'soin') s.forme = Math.min(100, s.forme + 15); else { s.forme = Math.max(20, s.forme - 8); s.pop = Math.min(100, s.pop + 1) } save(); closePanel(); advance(90, true); toastV(v === 'soin' ? 'Récupération +15 % 🧊' : 'Bonne séance 💪 (1 h 30)') });
}
// ---------------------------------------------------------------- voyages : train & avion
function travelSpot(sp) {
  const cur = cityOf(), list = CITIES.filter(c => c.id !== cur.id && c.tr === sp.mode && (sp.mode === 'train' || !c.gen || BIG.has(c.id) || c.id === V.save.homeCity)).sort((a, b) => (b.id === V.save.homeCity) - (a.id === V.save.homeCity));
  panel(`<h2>${sp.mode === 'avion' ? '✈️ Aéroport' : '🚆 Gare'} de ${cur.n}</h2><p>Où veux-tu aller ?</p><div class="grid">${list.map(c => `<button class="it" data-v="${c.id}">${c.id === V.save.homeCity ? '🏠' : sp.mode === 'avion' ? '✈️' : '🚆'} ${c.n}${c.id === V.save.homeCity ? ' (chez toi)' : ''}<br><small>${c.h} · ${V.save.unlimited ? 'offert' : c.cost + ' €'}</small><br><small>🏟️ ${c.stade}</small></button>`).join('')}</div>
    ${sp.mode === 'train' ? '<p>Pour l\'étranger, va à l\'aéroport ✈️</p>' : '<p>Pour les villes de France, prends le train 🚆</p>'}<button class="big sec" data-v="x">Rester ici</button>`,
    v => { if (v === 'x') return closePanel(); const C = CITIES.find(c => c.id === v); if (!pay(C.cost, 'voyage')) return; closePanel(); travel(C, sp.mode) });
}
function travel(C, mode, cb) {
  if (mode === 'avion' || mode === 'train' || mode === 'jet') { closePanel(); V.paused = true; if (V.driving) exitCar(true); gpsStop();
    return trip(T, { V, el, sign, cityName: () => cityOf().n, arrive: () => arriveIn(C, mode === 'jet' ? 'avion' : mode) }, mode, C, () => { nextSlot(mode === 'train' ? 1 : 2); placeParty(); V.cam.far = Math.max(V.cam.far, 1500); if (cb) setTimeout(cb, 200) }) }
  V.paused = true; const ov = el(`<div class="panel" style="background:linear-gradient(180deg,${mode === 'avion' ? '#6fb7ea,#cfe9fb' : '#1d2b48,#3a4a6b'})"><div style="text-align:center;width:100%">
    <div style="font-size:15px;opacity:.85">${mode === 'avion' ? 'Vol' : 'TGV'} ${cityOf().n} → ${C.n} · ${C.h}</div>
    <div class="trip" style="position:relative;height:110px;margin:18px 0;overflow:hidden"><div class="veh" style="position:absolute;left:-20%;top:${mode === 'avion' ? 10 : 40}px;font-size:${mode === 'avion' ? 70 : 64}px;transition:left 3.2s ease-in-out${mode === 'avion' ? ',top 3.2s ease-in-out' : ''}">${mode === 'avion' ? '✈️' : '🚄'}</div>
    ${mode === 'avion' ? '<div style="position:absolute;bottom:0;left:0;right:0;font-size:34px;opacity:.7">☁️ &nbsp; ☁️ &nbsp;&nbsp; ☁️ &nbsp; ☁️</div>' : '<div style="position:absolute;bottom:22px;left:0;right:0;height:4px;background:repeating-linear-gradient(90deg,#999 0 18px,transparent 18px 30px)"></div>'}</div>
    <h2 style="margin:0">${mode === 'avion' ? 'Atterrissage' : 'Arrivée'} à ${C.n}…</h2><p style="color:#e8eefb">🏟️ ${C.stade} t'attend</p></div></div>`);
  V.root.appendChild(ov); requestAnimationFrame(() => { const v = ov.querySelector('.veh'); v.style.left = '105%'; if (mode === 'avion') v.style.top = '-10px' });
  setTimeout(async () => {
    await arriveIn(C, mode); nextSlot(mode === 'avion' ? 2 : 1); ov.remove(); V.paused = false; placeParty(); if (cb) setTimeout(cb, 200);
  }, 3400);
}
// ---------------------------------------------------------------- téléphone (iPhone)
function phone() {
  V.phoneOpen = true; const s = V.save, ph = s.items.filter(x => x.startsWith('phone:')).map(x => PHONES[+x.slice(6)][0]).pop() || 'Téléphone', c = V.api.career && V.api.career();
  const days = Array.from({ length: 10 }, (_, k) => s.cal.d + k);
  panel(`<h2>📱 ${ph}</h2>
    <div class="grid"><button class="it" data-v="uber">🛵 Uber Eats</button><button class="it" data-v="tab:banque">🏦 Banque</button><button class="it" data-v="tab:agenda">📅 Agenda</button><button class="it" data-v="tab:messages">💬 Messages</button><button class="it" data-v="tab:contacts">📇 Contacts</button><button class="it" data-v="tab:carriere">⚽ Carrière</button><button class="it" data-v="tab:club">📣 Club</button><button class="it" data-v="tab:famille">💗 Famille</button><button class="it" data-v="tab:insta">📸 Instapic</button><button class="it" data-v="tab:nation">🇫🇷 Sélection</button><button class="it" data-v="tab:reglages">⚙️ Réglages</button></div>
    <div style="margin-top:12px">${{
      insta: instaTab(), nation: nationTab(),
      banque: `<p>💶 Solde : <b>${eur(s.money)}</b><br>💼 Salaire : <b>${salaryDay().toLocaleString('fr-FR')} € / jour</b>${c ? ' (' + c.club + ')' : ''}<br>🏠 Patrimoine : <b>${patrimoine().toLocaleString('fr-FR')} €</b> (${s.houses.length} maison${s.houses.length > 1 ? 's' : ''}, ${s.items.length} objets)<br>🧾 Dépenses : ${(s.spent || 0).toLocaleString('fr-FR')} €</p><h3 style="margin:10px 0 4px">🐷 Livret d'épargne · 3 % par an</h3><p>Sur le livret : <b>${eur(s.ep || 0)}</b> · intérêts gagnés : ${eur(s.epG || 0)}<br><small>Les intérêts tombent chaque jour.</small></p><div class="grid"><button class="it" data-v="ep:1e7">⬆️ Placer 10 M €</button><button class="it" data-v="ep:1e8">⬆️ Placer 100 M €</button><button class="it" data-v="ep:-1">⬇️ Tout retirer</button></div>`,
      agenda: agendaTab(),
      messages: V.TEL ? V.TEL.messagesTab() : '<p>Indisponible.</p>',
      contacts: V.TEL ? V.TEL.contactsTab() : '<p>Indisponible.</p>',
      potes: s.friends.length ? `<p>${s.friends.map(f => '🤝 ' + f.n + (f.inv ? ' (chez toi)' : '')).join('<br>')}</p>` : '<p>Pas encore de potes : va parler aux gens dans la rue.</p>',
      carriere: c ? `<p>⚽ ${c.club} · prochain match : ${c.next || '—'}<br>⭐ Popularité : ${s.pop} · 💪 Forme : ${s.forme}%</p><button class="big" data-v="hub">📋 Ouvrir ma carrière</button>` : '<p>Pas de carrière en cours : crée-la depuis le menu principal.</p>',
      famille: family(),
      club: V.JD ? V.JD.tab() : '<p>Indisponible.</p>',
      reglages: `<p>🔊 Son : <b>${s.mute ? 'coupé' : 'activé'}</b></p><button class="big" data-v="mute">${s.mute ? '🔊 Remettre le son' : '🔇 Couper le son'}</button><p style="margin-top:10px">🌦️ Météo : <b>${s.wxForce || 'automatique'}</b></p><div class="grid">${['auto', 'soleil', 'pluie', 'orage', 'neige'].map(w => `<button class="it" data-v="wx:${w}">${{ auto: '🔁 Auto', soleil: '☀️ Soleil', pluie: '🌧️ Pluie', orage: '⛈️ Orage', neige: '❄️ Neige' }[w]}</button>`).join('')}</div><p style="margin-top:10px">Mode test budget illimité : <b>${s.unlimited ? 'activé' : 'désactivé'}</b> · Ton compte : ${(s.money).toLocaleString('fr-FR')} €</p><button class="big" data-v="unl">${s.unlimited ? 'Revenir à mon vrai compte (milliard + salaire)' : 'Activer le mode test (budget illimité)'}</button>`
    }[V.tab || 'banque']}</div><button class="big sec" data-v="x">Fermer</button>`,
    v => { if (v === 'x') return closePanel(); if (v === 'uber' && V.VIE) return V.VIE.uber(); if (v.startsWith('tab:')) { V.tab = v.slice(4); return phone() } if (v.startsWith('tel:') && V.TEL) return V.TEL.act(v.slice(4)); if (v === 'hub') { leave(); V.api.goCareer('hub') } if (v === 'go:next') return goNextEvent(); if (v.startsWith('sk:')) return skipDays(+v.slice(3)); if (v === 'spd') { speedBtn(); return phone() }
    if (v === 'unl') { s.unlimited = !s.unlimited; save(); hud(); return phone() }
    if (v === 'mute') { s.mute = !s.mute; save(); if (V.au && V.au.A) { s.mute ? V.au.A.suspend() : V.au.A.resume() } else if (!s.mute) audioInit(); return phone() }
    if (v.startsWith('wx:')) { const w = v.slice(3); s.wxForce = w === 'auto' ? null : w; save(); return phone() }
    if (v.startsWith('ep:')) { const n = +v.slice(3); if (n < 0) { s.money += s.ep || 0; toastV('⬇️ ' + eur(s.ep || 0) + ' retirés du livret'); s.ep = 0 } else if (s.money >= n) { s.money -= n; s.ep = (s.ep || 0) + n; toastV('🐷 ' + eur(n) + ' placés sur le livret') } else toastV('Pas assez d\'argent 💸'); save(); hud(); return phone() }
    if (v.startsWith('ig:')) { instaPost(v.slice(3)); return phone() }
    if (v === 'nat:go') { nationMatch(); return } if (v.startsWith('fam:')) { famAct(v.slice(4)); return phone() } });
}
// ---------------------------------------------------------------- conférence de presse après le match
function press(res) {
  const win = /Victoire/.test(res), lose = /Défaite/.test(res);
  const Q = [[win ? 'Belle victoire ! Qu\'est-ce qui a fait la différence ?' : lose ? 'Défaite difficile… que s\'est-il passé ?' : 'Un match nul, satisfait ?', [['Le collectif, on a tout donné 💪', 3], ['C\'est grâce à moi, j\'étais au-dessus 😎', -2], ['On va analyser et progresser', 1]]],
    ['Les supporters chantaient ton nom, un message pour eux ?', [['Merci, vous êtes incroyables ❤️', 4], ['Je joue pour moi avant tout', -3]]],
    ['On parle d\'un transfert cet été, tu confirmes ?', [['Je suis concentré sur mon club', 2], ['Je n\'exclus rien… 👀', 0]]]];
  let i = 0; const ask = () => {
    if (i >= Q.length) { panel(`<h2>🎤 Fin de la conférence</h2><p>Popularité : <b>${V.save.pop}</b>. Direction la maison 🏠</p><button class="big" data-v="home">Rentrer chez moi</button>`, () => { closePanel(); const h = V.homes[V.save.home]; if (h) V.me.g.position.set(h[0], 0, h[1]); V.yaw = Math.PI; save(); hud(); toastV('De retour à la maison 🏠') }); return }
    const [q, A] = Q[i]; panel(`<h2>🎤 Conférence de presse</h2><p>${res}</p><p><b>Journaliste :</b> « ${q} »</p>${A.map((a, k) => `<button class="big ${k ? 'sec' : ''}" data-v="${k}">${a[0]}</button>`).join('')}`, v => { V.save.pop = Math.max(0, Math.min(100, V.save.pop + A[+v][1])); save(); i++; ask() });
  }; ask();
}
// n'affiche que ce qui est utile : la ville OU la pièce où l'on est (chaque lumière d'une pièce coûte sur TOUS les matériaux de la scène)
function roomVis() {
  const id = V.inside && V.room ? V.room.id : null;
  if (V.world) V.world.visible = !id; for (const n of V.npcs || []) n.P.g.visible = !id; if (V.car) V.car.g.visible = !id || id === 'autoroute'; for (const k in net.peers) { const q = net.peers[k]; if (q.P) q.P.g.visible = !id }
  if (V.stadeG) V.stadeG.visible = id === 'stade'; if (V.vestG) V.vestG.visible = id === 'vest'; if (V.shopG) V.shopG.visible = id === 'shoes'; if (V.luxG) V.luxG.visible = id === 'lux'; if (V.inter) V.inter.visible = id === 'home' || id === 'visit'; apVisible(id === 'appart'); for (const l of V.interLights || []) l.visible = id === 'home' || id === 'visit';
}
// ---------------------------------------------------------------- intérieur de la maison (on s'y déplace vraiment)
const IN = { x: 3000, z: 3000 };
// intérieur de luxe fait à la main : marbre, grandes baies vitrées, salon, cuisine îlot, chambre, dressing avec tes affaires, vue selon le logement
function buildInterior(hid, variant = 0, vac) {
  const H = HOUSES.find(h => h.id === (hid || V.save.home)) || HOUSES[0], kind = H.kind, IK = kind + ':' + variant + (vac ? ':v' : '');
  if (V.inter && V.interKind === IK) return; if (V.inter) { V.S.remove(V.inter); for (const l of V.interLights || []) V.S.remove(l) }
  const g = new T.Group(); g.position.set(IN.x, 0, IN.z); V.S.add(g); V.inter = g; V.interKind = IK; const VT = [[0x3a3c42, 0x8a6440, 0xf3f1ed], [0x6b4e37, 0x5a4330, 0xefe6d8], [0x1f3a5a, 0xb8925f, 0xf6f6f2], [0x7a7f87, 0x3b2a1f, 0xe9eef2], [0x8b1a1a, 0x9a7b55, 0xf2ede6]][variant % 5];
  const M = o => new T.MeshStandardMaterial(o), B = (w, h, d, m, x, y, z, ry) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); if (ry) b.rotation.y = ry; b.castShadow = false; b.receiveShadow = true; g.add(b); return b };
  const CY = Math.PI * 2, HT = 3.4;
  const marble = canvasTex(512, 512, (q, w, h) => { q.fillStyle = '#ece9e4'; q.fillRect(0, 0, w, h); for (let k = 0; k < 2; k++) for (let l = 0; l < 2; l++) { q.fillStyle = (k + l) % 2 ? '#e6e2dc' : '#efece8'; q.fillRect(k * 256, l * 256, 256, 256) } q.strokeStyle = 'rgba(140,130,120,.28)'; q.lineWidth = 1.5; for (let n = 0; n < 26; n++) { q.beginPath(); let x = Math.random() * w, y = Math.random() * h; q.moveTo(x, y); for (let t = 0; t < 7; t++) { x += (Math.random() - .5) * 70; y += (Math.random() - .3) * 50; q.lineTo(x, y) } q.stroke() } q.strokeStyle = 'rgba(0,0,0,.08)'; q.strokeRect(0, 0, 256, 256); q.strokeRect(256, 256, 256, 256) });
  marble.wrapS = marble.wrapT = T.RepeatWrapping; marble.repeat.set(5, 3.5);
  const wood = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#8a6440'; q.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { q.fillStyle = `rgba(${60 + Math.random() * 40 | 0},${40 + Math.random() * 25 | 0},20,${.08 + Math.random() * .12})`; q.fillRect(0, y, w, 2) } }); wood.wrapS = wood.wrapT = T.RepeatWrapping;
  const mFloor = M({ map: marble, roughness: .18, metalness: .05 }), mWall = M({ color: VT[2], roughness: .85 }), mWood = M({ map: wood, roughness: .55, color: VT[1] === 0x8a6440 ? 0xffffff : VT[1] }), mDark = M({ color: 0x1b1c20, roughness: .45 }), mFab = M({ color: VT[0], roughness: .95 }), mCream = M({ color: 0xe9e1d2, roughness: .9 }), mGold = M({ color: 0xc9a25c, metalness: .9, roughness: .25 }), mGlass = M({ color: 0xcfe8f2, transparent: true, opacity: .18, roughness: .02, metalness: .2 }), mMarbleB = M({ map: marble, roughness: .12, color: 0xdcd6ce });
  // sol, plafond en bois, murs
  B(19.2, .1, 13.4, mFloor, 0, -.05, 0); const ceil = B(19.2, .12, 13.4, mWood, 0, HT, 0); wood.repeat.set(6, 4);
  B(19.2, HT, .2, mWall, 0, HT / 2, 6.7); B(.2, HT, 13.4, mWall, -9.6, HT / 2, 0); B(.2, HT, 13.4, mWall, 9.6, HT / 2, 0);
  // baie vitrée plein mur au fond + vue
  for (let x = -9.6; x <= 9.6; x += 2.4) B(.08, HT, .12, mDark, x, HT / 2, -6.65); B(19.2, .12, .14, mDark, 0, .06, -6.65); B(19.2, HT, .04, mGlass, 0, HT / 2, -6.65);
  const night = vac ? false : !V.save.day, view = canvasTex(1024, 384, (q, w, h) => {
    const sky = q.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, night ? '#0b1430' : '#7fb6e8'); sky.addColorStop(.7, night ? '#2a2445' : '#cfe4f5'); q.fillStyle = sky; q.fillRect(0, 0, w, h);
    if (vac) { q.fillStyle = '#1e9bd6'; q.fillRect(0, h * .55, w, h); q.fillStyle = '#f2e3b8'; q.fillRect(0, h * .78, w, h); q.fillStyle = '#2f6b2c'; for (let k = 0; k < 9; k++) { const x = k * 120 + 30; q.fillRect(x, h * .4, 6, h * .4); q.beginPath(); q.arc(x + 3, h * .4, 30, 0, CY); q.fill() } }
    else if (kind === 'villa') { q.fillStyle = night ? '#0d2a3a' : '#2b8fc4'; q.fillRect(0, h * .62, w, h); q.fillStyle = night ? '#1d3a2a' : '#4f8a45'; for (let k = 0; k < 14; k++) { const x = k * 80 + 20; q.fillRect(x, h * .35, 6, h * .3); q.beginPath(); q.arc(x + 3, h * .35, 26, 0, CY); q.fill() } }
    else if (kind === 'maison') { q.fillStyle = night ? '#16261a' : '#5e9a4e'; q.fillRect(0, h * .6, w, h); for (let k = 0; k < 10; k++) { q.fillStyle = night ? '#0f1d12' : '#3f7536'; q.beginPath(); q.arc(k * 110 + 40, h * .55, 40 + (k % 3) * 12, 0, CY); q.fill() } }
    else { for (let k = 0; k < 60; k++) { const bw = 20 + Math.random() * 50, bh = (kind === 'tour' ? 60 : 110) + Math.random() * (kind === 'tour' ? 140 : 180), x = Math.random() * w; q.fillStyle = night ? '#14172a' : '#9aa6b5'; q.fillRect(x, h - bh, bw, bh); if (night) for (let y = h - bh + 6; y < h; y += 9) for (let xx = x + 4; xx < x + bw - 3; xx += 7) if (Math.random() < .45) { q.fillStyle = '#ffd98a'; q.fillRect(xx, y, 3, 4) } } }
  });
  const vp = new T.Mesh(new T.PlaneGeometry(46, 17), new T.MeshBasicMaterial({ map: view, fog: false })); vp.position.set(0, kind === 'tour' ? 2 : 5, -16); g.add(vp);
  if (kind === 'villa') { // terrasse + piscine derrière la baie
    B(19.2, .1, 8, M({ map: wood, roughness: .7 }), 0, -.05, -10.7); const pool = new T.Mesh(new T.PlaneGeometry(12, 4.2).rotateX(-Math.PI / 2), M({ color: 0x2aa7d9, roughness: .05, metalness: .2, emissive: 0x0a3a55, emissiveIntensity: .5 })); pool.position.set(-1.5, .02, -11.2); g.add(pool);
    B(12.4, .12, .2, mCream, -1.5, .05, -9), B(12.4, .12, .2, mCream, -1.5, .05, -13.4); for (const x of [6.4, 7.8]) { B(.8, .3, 2, mCream, x, .2, -11.2); B(.8, .5, .3, mCream, x, .45, -12.1) } }
  // ---- salon : grand canapé d'angle, tapis, table basse en marbre, mur TV
  B(5.4, .45, 1.1, mFab, -5, .23, -2.45); B(5.4, .5, .25, mFab, -5, .7, -2.95); B(1.1, .45, 2.6, mFab, -7.15, .23, -.6); B(.25, .5, 2.6, mFab, -7.65, .7, -.6);
  for (let k = 0; k < 4; k++) B(1.1, .14, .9, M({ color: 0x4a4d55, roughness: .95 }), -6.9 + k * 1.3, .52, -2.4);
  B(4.4, .02, 3.2, mCream, -5, .01, -.4); B(1.8, .35, .9, mMarbleB, -5, .2, -.5); B(.4, .4, .4, mGold, -4.6, .55, -.5);
  B(2.6, .8, .5, mDark, -3, .4, 2.85); const tv = B(2.8, 1.6, .06, M({ color: 0x050608, emissive: 0x0b1a33, emissiveIntensity: .6, roughness: .2 }), -3, 1.75, 2.83); tv.rotation.y = 0;
  // ---- cuisine : plan de travail, îlot en marbre, tabourets, suspensions
  B(6, .9, .7, mWood, -7, .45, -6.3); B(6, .06, .72, mMarbleB, -7, .93, -6.3); B(6, .9, .1, mDark, -7, 2.3, -6.55); for (let k = 0; k < 3; k++) B(.6, .02, .5, M({ color: 0x111111, roughness: .2 }), -9 + k * 1.1, .97, -6.3);
  B(3, .9, 1, mDark, -7, .45, -4.2); B(3.2, .06, 1.1, mMarbleB, -7, .93, -4.2);
  for (let k = 0; k < 3; k++) { const x = -8 + k; B(.36, .05, .36, mDark, x, .68, -3.4); B(.05, .66, .05, mGold, x, .33, -3.4); const pl = new T.Mesh(new T.CylinderGeometry(.12, .2, .22, 16), M({ color: 0xfff2d6, emissive: 0xffe0a0, emissiveIntensity: 1.2 })); pl.position.set(x, 2.5, -4.2); g.add(pl); B(.01, .9, .01, mDark, x, 2.95, -4.2) }
  // ---- salle à manger
  B(2.4, .05, 1.1, mWood, -.5, .76, -2.5); B(.12, .74, .9, mDark, -1.4, .37, -2.5); B(.12, .74, .9, mDark, .4, .37, -2.5); for (const dx of [-.9, 0, .9]) for (const sz of [-1, 1]) { B(.45, .06, .45, mCream, -.5 + dx, .48, -2.5 + sz * .8); B(.45, .55, .06, mCream, -.5 + dx, .78, -2.5 + sz * 1.02) }
  // ---- cloison en lames de bois entre salon et chambre
  for (let z = -4; z <= 4; z += .22) B(.06, HT, .1, mWood, 2, HT / 2, z);
  // ---- chambre : grand lit, tête de lit capitonnée, chevets
  B(2.4, .5, 3.4, mWood, 6.5, .25, -3.65); B(2.3, .25, 3.2, M({ color: 0xf6f4ef, roughness: .9 }), 6.5, .62, -3.55); B(2.3, .08, 1.4, mFab, 6.5, .78, -2.4); for (const dx of [-.55, .55]) B(.8, .2, .45, M({ color: 0xffffff, roughness: .9 }), 6.5 + dx, .85, -4.8);
  B(2.9, 1.4, .18, M({ color: 0x2d2f36, roughness: .95 }), 6.5, 1.2, -5.45); for (const dx of [-1.75, 1.75]) { B(.6, .55, .45, mWood, 6.5 + dx, .28, -5.1); const lp = new T.Mesh(new T.CylinderGeometry(.13, .16, .3, 16), M({ color: 0xfff2d6, emissive: 0xffd9a0, emissiveIntensity: .9 })); lp.position.set(6.5 + dx, .75, -5.1); g.add(lp) }
  // ---- dressing : tes tenues et tes baskets exposées
  B(.5, 2.6, 6, mWood, 9.3, 1.3, 2.4); const own = V.save.items || [], shoeCols = [shoeColOf(V.save.av)].concat(own.filter(x => x.startsWith('sh:')).map(x => (prodOf(x.slice(3)) || {}).c).filter(Boolean)), tops = [V.save.av.col || '#888', '#f2f2f2', '#141416', '#7d8088', '#c8b394', '#1b2a4a'];
  for (let k = 0; k < 10; k++) { const c2 = tops[k % tops.length]; B(.06, .7, .5, M({ color: c2, roughness: .9 }), 9.0, 1.8, -.2 + k * .5) } B(.04, .04, 5.2, mGold, 9.0, 2.2, 2.1);
  for (let r = 0; r < 3; r++) { B(.4, .04, 2.6, M({ color: 0xffffff }), 9.05, .3 + r * .45, 4.3); for (let k = 0; k < 6; k++) B(.3, .12, .14, M({ color: shoeCols[(k + r) % shoeCols.length] || '#eee', roughness: .5 }), 9.0, .39 + r * .45, 3.3 + k * .4) }
  const mir = B(.04, 2, 1, M({ color: 0xd9e6ee, metalness: 1, roughness: .05 }), 9.05, 1.2, 6);
  // ---- vitrine de trophées près de l'entrée, plantes, tableaux, éclairage
  B(1.6, 2, .5, mGlass, -8.6, 1, 5.9); B(1.6, .06, .5, mDark, -8.6, .02, 5.9); for (let k = 0; k < 3; k++) { const cup = new T.Mesh(new T.CylinderGeometry(.12, .06, .3, 14), mGold); cup.position.set(-9.1 + k * .5, 1.25, 5.9); g.add(cup); B(.18, .1, .18, mDark, -9.1 + k * .5, 1.05, 5.9) }
  for (const [x, z] of [[-9, -1.2], [1.4, 5.8], [8.6, -6]]) { const pot = new T.Mesh(new T.CylinderGeometry(.3, .24, .6, 16), M({ color: 0xe8e2d6 })); pot.position.set(x, .3, z); g.add(pot); for (let k = 0; k < 6; k++) { const lf = new T.Mesh(new T.ConeGeometry(.16, 1.2, 4), M({ color: 0x2f6b2c, roughness: .8 })); lf.position.set(x, 1.1, z); lf.rotation.set(.5, k, 0); lf.translateY(.3); g.add(lf) } }
  for (const [x, c2] of [[-6.5, '#c9a25c'], [5.5, '#1b2a4a']]) { const art = canvasTex(256, 160, (q, w, h) => { q.fillStyle = '#f4f1ea'; q.fillRect(0, 0, w, h); for (let k = 0; k < 6; k++) { q.fillStyle = [c2, '#111', '#d7263d', '#e9e1d2'][k % 4]; q.beginPath(); q.arc(Math.random() * w, Math.random() * h, 20 + Math.random() * 40, 0, CY); q.fill() } }); const a = new T.Mesh(new T.PlaneGeometry(2.2, 1.4), new T.MeshBasicMaterial({ map: art })); a.position.set(x, 2, 6.58); a.rotation.y = Math.PI; g.add(a) }
  for (let x = -8; x <= 8; x += 2.6) for (const z of [-4, 0, 4]) { const sp = new T.Mesh(new T.CircleGeometry(.14, 16).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0xfff4dc })); sp.position.set(x, HT - .07, z); g.add(sp) }
  const l1 = new T.PointLight(0xfff0d8, 26, 16, 1.6); l1.position.set(IN.x - 5, 3, IN.z); const l2 = new T.PointLight(0xfff0d8, 18, 13, 1.6); l2.position.set(IN.x + 6, 3, IN.z - 2); const l3 = new T.PointLight(0xffe2b0, 10, 8, 1.6); l3.position.set(IN.x - 7, 2.3, IN.z - 4.2); [l1, l2, l3].forEach(l => V.S.add(l)); V.interLights = [l1, l2, l3];
  const cur = V.room && V.room.id; g.visible = cur === 'home' || cur === 'visit'; V.interLights.forEach(l => l.visible = g.visible);
  V.inSpots = [
    { x: -2, z: 6.1, r: 1.6, kind: 'in', a: 'sortir', name: 'Porte d\'entrée', ic: '🚪 Sortir' },
    { x: -5, z: -1.3, r: 1.8, kind: 'in', a: 'canape', name: 'Canapé', ic: '🛋️ Canapé' },
    { x: -3, z: 1.9, r: 1.6, kind: 'in', a: 'tv', name: 'Télé', ic: '📺 Télé' },
    { x: -6.4, z: -5.1, r: 1.5, kind: 'in', a: 'cuisine', name: 'Cuisine', ic: '🍳 Cuisiner' },
    { x: 4.6, z: -2.4, r: 1.7, kind: 'in', a: 'lit', name: 'Chambre', ic: '🛏️ Dormir' },
    { x: 8.2, z: 3.2, r: 1.8, kind: 'in', a: 'miroir', name: 'Dressing', ic: '🪞 Dressing' }];
  V.inSolids = [{ x0: 1.9, x1: 2.1, z0: -4.1, z1: 4.1 }, { x0: -4.3, x1: -1.7, z0: 2.55, z1: 3.15 }, { x0: -7.7, x1: -2.3, z0: -3.1, z1: -1.9 }, { x0: -7.7, x1: -6.6, z0: -1.9, z1: .7 }, { x0: -9.6, x1: -4, z0: -6.7, z1: -5.9 }, { x0: -8.6, x1: -5.4, z0: -4.75, z1: -3.65 }, { x0: -1.8, x1: .8, z0: -3.4, z1: -1.6 }, { x0: 5.2, x1: 7.8, z0: -5.6, z1: -1.9 }, { x0: 9, x1: 9.6, z0: -.6, z1: 5.5 }, { x0: -9.5, x1: -7.8, z0: 5.6, z1: 6.7 }];
  if (V.VIE) try { V.VIE.homeExtras(g, V.inSpots, V.inSolids) } catch (e) { console.error(e) }
}
function enterHome() {
  V.homeEnterT = performance.now(); buildInterior(); closePanel(); V.inside = true; V.room = { id: 'home', o: IN, b: [-9.5, 9.5, -6.5, 6.6], cam: [-9.4, 9.4, -6.5, 6.5], cy: 3.15, spots: V.inSpots, solids: V.inSolids, name: '🏠 Chez toi' }; V.outPos = V.me.g.position.clone(); V.me.g.position.set(IN.x - 2, 0, IN.z + 5); V.yaw = Math.PI; V.cam.position.set(IN.x - 2, 2, IN.z + 6.5);
  const fam = V.guests || []; fam.forEach((g, i) => g.P.g.position.set(IN.x - 6.5 + i * 1.2, 0, IN.z - 1.2));
  toastV('🏠 Tu es chez toi : canapé, télé, cuisine, chambre, dressing');
}
function exitHome() { if (V.room && V.room.id === 'visit' && V.IMMO) return V.IMMO.leaveVisit(); const mt = V.room && V.room.mate; V.inside = false; V.room = null; if (V.mateP) { V.S.remove(V.mateP.g); V.mateP = null } if (mt) { V.me.g.position.set(mt.x, 0, mt.z); V.yaw = Math.PI; roomVis(); placeParty(); return } const h = V.homes[V.save.home]; V.me.g.position.set(h[0], 0, h[1] + 1); V.yaw = Math.PI; spawnGuests(); placeParty() }
// ---------------------------------------------------------------- stade du club ouvert à tout moment (modèle existant « stade_grand », aucune nouvelle 3D)
// le bol de stade_grand (échelle .78) : pied des gradins à ~47 m en x et ~33 m en z du centre → on reste dans une ellipse 40 × 28 m
const ST = { x: 6000, z: 0 }, ST_LOGE = { x: 0, z: 48.6 }, ST_SEAT = { x: 4, z: 36.5 }, ST_EXIT = { x: 0, z: 32 };
// ---- géométrie du stade : pelouse 84 × 54, tribunes de 22 rangées tout autour (on y monte, on s'assoit où on veut)
const SG = { hx: 46, hz: 31, rows: 22, dep: .85, rise: .45, base: .6 };
function standRow(x, z) { const d = Math.max(Math.abs(x) - SG.hx, Math.abs(z) - SG.hz); if (d < 0) return -1; return Math.min(SG.rows - 1, Math.floor(d / SG.dep)) }
function standY(x, z) { const r = standRow(x, z); return r < 0 ? 0 : SG.base + r * SG.rise }
function buildStade() {
  const C = cityOf(), SPK = C.id + (V.spec ? ':' + V.spec.home.n : ''); if (V.stadeG && V.stadeC === SPK) return; if (V.stadeG) { V.S.remove(V.stadeG); V.stadeG = null }
  const g = new T.Group(); g.position.set(ST.x, 0, ST.z); V.S.add(g); V.stadeG = g; V.stadeC = SPK; g.visible = false;
  const c0 = V.api.career && V.api.career(), c = V.spec ? { col: V.spec.home.c1, col2: V.spec.home.c2, club: V.spec.home.n, short: V.spec.home.n } : (c0 && c0.short === C.club) || !C.club || !V.api.clubInfo ? c0 : (V.api.clubInfo(C.club) || c0), col1 = new T.Color(c && c.col || '#1f3f8f'), col2 = new T.Color(c && c.col2 || '#ffffff');
  const M = (o) => new T.MeshStandardMaterial(o), B = (w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; g.add(b); return b };
  // pelouse tondue en bandes + lignes
  const grass = canvasTex(1024, 660, (q, w, h) => { for (let k = 0; k < 18; k++) { q.fillStyle = k % 2 ? '#2f8f3a' : '#37a043'; q.fillRect(k * w / 18, 0, w / 18 + 1, h) } q.strokeStyle = 'rgba(255,255,255,.92)'; q.lineWidth = 5; const m = 12; q.strokeRect(m, m, w - 2 * m, h - 2 * m); q.beginPath(); q.moveTo(w / 2, m); q.lineTo(w / 2, h - m); q.stroke(); q.beginPath(); q.arc(w / 2, h / 2, 92, 0, 7); q.stroke();
    for (const sx of [m, w - m]) { const d = sx === m ? 1 : -1; q.strokeRect(Math.min(sx, sx + d * 165), h / 2 - 200, 165, 400); q.strokeRect(Math.min(sx, sx + d * 55), h / 2 - 90, 55, 180); q.beginPath(); q.arc(sx + d * 110, h / 2, 92, d > 0 ? -.93 : Math.PI - .93, d > 0 ? .93 : Math.PI + .93); q.stroke() } q.fillStyle = '#fff'; q.beginPath(); q.arc(w / 2, h / 2, 6, 0, 7); q.fill() });
  const pit = new T.Mesh(new T.PlaneGeometry(84, 54).rotateX(-Math.PI / 2), M({ map: grass, roughness: .9 })); pit.position.y = .02; pit.receiveShadow = true; g.add(pit);
  B(SG.hx * 2, .02, SG.hz * 2, M({ color: 0x2a7a33, roughness: 1 }), 0, 0, 0);
  for (const sx of [-1, 1]) { const gm = M({ color: 0xffffff, roughness: .4 }); B(.12, 2.44, .12, gm, sx * 42, 1.22, -3.66); B(.12, 2.44, .12, gm, sx * 42, 1.22, 3.66); B(.12, .12, 7.44, gm, sx * 42, 2.44, 0); const net = new T.Mesh(new T.PlaneGeometry(7.32, 2.44), M({ color: 0xffffff, transparent: true, opacity: .28, side: T.DoubleSide })); net.position.set(sx * 43.6, 1.22, 0); net.rotation.y = Math.PI / 2; g.add(net) }
  // panneaux LED autour de la pelouse
  const led = canvasTex(1024, 64, (q, w, h) => { q.fillStyle = '#0a0d14'; q.fillRect(0, 0, w, h); q.fillStyle = '#' + col1.getHexString(); q.fillRect(0, h - 8, w, 8); q.fillStyle = '#fff'; q.font = '900 40px Arial'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText((C.stade || 'STADE').toUpperCase() + '  ·  ' + (c && c.club || C.n).toUpperCase(), w / 2, h / 2 - 2) }); led.wrapS = T.RepeatWrapping;
  const ledM = M({ map: led, emissive: 0xffffff, emissiveMap: led, emissiveIntensity: .7 });
  for (const sz of [-1, 1]) B(88, .9, .15, ledM, 0, .45, sz * 29.6); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const b = B(.15, .9, 22, ledM, sx * 44.6, .45, sz * 15) }
  // gradins : 22 marches tout autour (une seule géométrie instanciée), sièges aux couleurs du club, allées tous les 14 m
  const steps = [], seats = [], backs = []; V.stSeats = [];
  for (let r = 0; r < SG.rows; r++) { const y = SG.base + r * SG.rise, a = SG.hx + r * SG.dep, b2 = SG.hz + r * SG.dep, a1 = a + SG.dep, b1 = b2 + SG.dep;
    for (const sz of [-1, 1]) steps.push([0, sz * (b2 + SG.dep / 2), a1 * 2, SG.dep, y]); for (const sx of [-1, 1]) steps.push([sx * (a + SG.dep / 2), 0, SG.dep, b2 * 2, y]);
    const sa = a + SG.dep * .55, sb = b2 + SG.dep * .55, per = 4 * (sa + sb) * 2 / 2, sp = .6;
    for (let t = 0; t < per; t += sp) { // on parcourt le tour de la rangée
      let x, z, ry, u = t; const L1 = 2 * sa, L2 = 2 * sb;
      if (u < L1) { x = -sa + u; z = sb; ry = Math.PI } else if ((u -= L1) < L2) { x = sa; z = sb - u; ry = -Math.PI / 2 } else if ((u -= L2) < L1) { x = sa - u; z = -sb; ry = 0 } else { u -= L1; x = -sa; z = -sb + u; ry = Math.PI / 2 }
      if (Math.abs(x) % 14 < 1.1 && Math.abs(z) > sb - .1 || Math.abs(z) % 14 < 1.1 && Math.abs(x) > sa - .1) continue;   // allées / escaliers
      if (Math.abs(x) < 3.2 && z > 0 && r < 5) continue;   // tunnel des joueurs
      const cc = (r % 6 === 5) || (Math.abs(x) < 10 && z < 0 && r > 6 && r < 16) ? col2 : col1;
      seats.push([x, z, ry, y + .22, cc]); if (r % 1 === 0) V.stSeats.push([x, z, ry, y, r]); backs.push([x - Math.sin(ry) * .26, z - Math.cos(ry) * .26, ry, y + .5, cc]) } }
  const inst = (list, geo, mat, fn) => { const im = new T.InstancedMesh(geo, mat, list.length), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3(); list.forEach((it, i) => fn(it, m4, q, e, v, sc, im, i)); im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.receiveShadow = true; g.add(im); return im };
  inst(steps, new T.BoxGeometry(1, 1, 1), M({ color: 0x9c9fa5, roughness: .85 }), ([x, z, w, d, y], m4, q, e, v, sc, im, i) => { v.set(x, y / 2, z); sc.set(w, y, d); m4.compose(v, q.identity(), sc); im.setMatrixAt(i, m4) });
  const seatM = M({ color: 0xffffff, roughness: .5 });
  for (const [L, geo] of [[seats, new T.BoxGeometry(.46, .08, .4)], [backs, new T.BoxGeometry(.46, .5, .07)]]) inst(L, geo, seatM, ([x, z, ry, y, cc], m4, q, e, v, sc, im, i) => { e.set(0, ry, 0); q.setFromEuler(e); v.set(x, y, z); sc.set(1, 1, 1); m4.compose(v, q, sc); im.setMatrixAt(i, m4); im.setColorAt(i, cc) });
  // mur du fond, toit, poteaux, projecteurs
  const R1 = SG.hx + SG.rows * SG.dep, R2 = SG.hz + SG.rows * SG.dep, topY = SG.base + SG.rows * SG.rise, wall = M({ color: 0x6f737a, roughness: .8 }), roof = M({ color: 0x2b2e34, roughness: .6, metalness: .4, side: T.DoubleSide });
  for (const sz of [-1, 1]) B(R1 * 2 + 1, topY + 4, .6, wall, 0, (topY + 4) / 2, sz * (R2 + .3)); for (const sx of [-1, 1]) B(.6, topY + 4, R2 * 2 + 1, wall, sx * (R1 + .3), (topY + 4) / 2, 0);
  for (const sz of [-1, 1]) { const rf = B(R1 * 2 + 1, .3, 14, roof, 0, topY + 6.5, sz * (R2 - 6)); rf.rotation.x = sz * .12 } for (const sx of [-1, 1]) { const rf = B(14, .3, R2 * 2 - 26, roof, sx * (R1 - 6), topY + 6.5, 0); rf.rotation.z = -sx * .12 }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const mast = new T.Mesh(new T.CylinderGeometry(.5, .7, topY + 22, 10), M({ color: 0x9aa0a8, metalness: .6, roughness: .4 })); mast.position.set(sx * (R1 + 3), (topY + 22) / 2, sz * (R2 + 3)); g.add(mast);
    const lp = B(7, 3.5, .6, M({ color: 0xffffff, emissive: 0xfff6dd, emissiveIntensity: 1.2 }), sx * (R1 + 2), topY + 22, sz * (R2 + 2)); lp.lookAt(ST.x, 0, ST.z) }
  // écrans géants avec le nom du club
  const drawScr = (q, w, h) => { const S = V.spec; q.fillStyle = '#05070c'; q.fillRect(0, 0, w, h); q.fillStyle = '#' + col1.getHexString(); q.fillRect(0, 0, w, 56); q.fillStyle = '#fff'; q.textAlign = 'center'; q.font = '900 34px Arial'; q.fillText(S ? (S.home.n + ' – ' + S.away.n).toUpperCase().slice(0, 30) : (c && c.short || 'CLUB').toUpperCase(), w / 2, 40); q.font = '900 96px Arial'; q.fillText(S ? S.sc[0] + ' - ' + S.sc[1] : '0 - 0', w / 2, 170); q.font = '700 28px Arial'; q.fillText(S ? (S.min >= 90 ? 'FIN DU MATCH' : Math.floor(S.min) + "'") : (C.stade || '').toUpperCase(), w / 2, 232) };
  const scr = canvasTex(512, 256, drawScr); V.stScr = { tex: scr, draw: drawScr };
  for (const sx of [-1, 1]) { const s2 = new T.Mesh(new T.PlaneGeometry(14, 7), new T.MeshBasicMaterial({ map: scr })); s2.position.set(sx * (R1 - 1), topY + 9, 0); s2.rotation.y = -sx * Math.PI / 2; g.add(s2) }
  // tunnel des joueurs + loge VIP vitrée en haut de la tribune principale
  B(6.4, 3, 4.2, M({ color: 0x15171c, roughness: .6 }), 0, 1.5, SG.hz + 2.1); const tn = sign('VESTIAIRES', '#111', '#fff', 5); tn.position.set(0, 3.4, SG.hz - .02); tn.rotation.y = Math.PI; g.add(tn);
  B(20, 3, .1, M({ color: 0xbfe3ee, transparent: true, opacity: .35, roughness: .05 }), 0, topY + 1.5, R2 - 1.2); B(20, .2, 3, M({ color: 0x222222 }), 0, topY + 3, R2 - .2);
  const nm = V.save.name || (c && c.me) || 'Moi';
  const seat = label('💺 ' + nm, '#ffd34d'); seat.scale.set(1.1, .28, 1); seat.position.set(ST_SEAT.x, standY(ST_SEAT.x, ST_SEAT.z) + 1.6, ST_SEAT.z); g.add(seat);
  const loge = label('🥂 Loge VIP', '#9cc3ff'); loge.visible = false; loge.scale.set(1.1, .28, 1); loge.position.set(ST_LOGE.x, standY(0, ST_LOGE.z) + 2.2, ST_LOGE.z); g.add(loge);
  const out = label('🚪 Sortie · tunnel', '#ffffff'); out.visible = false; out.scale.set(1.2, .3, 1); out.position.set(ST_EXIT.x, 3.9, ST_EXIT.z - .8); g.add(out); V.stLabels = [seat, loge];
  const hl = new T.HemisphereLight(0xffffff, 0x3a5a3a, .4); g.add(hl);
  // escaliers dans les tribunes (marches intermédiaires + rampes), pour monter où tu veux
  { const pos = []; for (const sz of [-1, 1]) for (const x of [-32, -16, 16, 32]) pos.push([x, sz, 'z']); for (const sx of [-1, 1]) for (const z of [-14, 0, 14]) pos.push([z, sx, 'x']);
    const N = pos.length * SG.rows * 2, stepG = new T.BoxGeometry(1.5, SG.rise / 2, SG.dep / 2), I = new T.InstancedMesh(stepG, M({ color: 0xd9d6cf, roughness: .85 }), N), rail = new T.InstancedMesh(new T.BoxGeometry(.06, 1, .06), M({ color: 0xb7bcc2, metalness: .7, roughness: .3 }), pos.length * SG.rows * 2); let i = 0, j = 0; const m4 = new T.Matrix4();
    for (const [a, sg, ax] of pos) for (let r = 0; r < SG.rows; r++) for (let h = 0; h < 2; h++) { const off = (ax === 'z' ? SG.hz : SG.hx) + r * SG.dep + h * SG.dep / 2 + SG.dep / 4, y = SG.base + (r - 1) * SG.rise + (h + 1) * SG.rise / 2 - SG.rise / 4;
      const px = ax === 'z' ? a : sg * off, pz = ax === 'z' ? sg * off : a; m4.makeRotationY(ax === 'z' ? 0 : Math.PI / 2); m4.setPosition(px, Math.max(y, SG.rise / 4), pz); I.setMatrixAt(i++, m4);
      if (h === 0) for (const e of [-.8, .8]) { m4.makeTranslation(ax === 'z' ? a + e : sg * off, SG.base + r * SG.rise + .5, ax === 'z' ? sg * off : a + e); rail.setMatrixAt(j++, m4) } }
    I.count = i; rail.count = j; I.receiveShadow = true; g.add(I, rail) }
  // loge VIP : ton nom sur la vitre, canapés en cuir derrière
  { const nm0 = V.save.name || (c && c.me) || 'Moi', ly = standY(0, ST_LOGE.z), lg = sign('LOGE VIP · ' + nm0.toUpperCase(), '#111111', '#ffd34d', 10); lg.position.set(ST_LOGE.x, ly + 3.4, ST_LOGE.z - 1.1); lg.rotation.y = Math.PI; g.add(lg);
    const cuir = M({ color: 0x2b1d16, roughness: .45 }); for (const k of [-6, 0, 6]) { B(3.6, .45, .9, cuir, k, ly + .23, ST_LOGE.z + .9); B(3.6, .55, .25, cuir, k, ly + .7, ST_LOGE.z + 1.3) } }
  // le ballon au rond central : tu peux jouer tout seul quand tu veux
  { const bt = canvasTex(256, 128, (q, w, h) => { q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); q.fillStyle = '#111'; for (let k = 0; k < 9; k++) { q.beginPath(); const x = (k % 5) * 56 + (k > 4 ? 28 : 0), y = k > 4 ? 90 : 34; for (let a = 0; a < 5; a++) { const t = a / 5 * 7 - 1.57; q.lineTo(x + Math.cos(t) * 16, y + Math.sin(t) * 16) } q.fill() } });
    const ball = new T.Mesh(new T.SphereGeometry(.11, 24, 16), M({ map: bt, roughness: .45 })); ball.castShadow = true; ball.position.set(0, .11, 0); g.add(ball); V.stBall = { m: ball, v: new T.Vector3(), score: [0, 0], cool: 0 } }
  V.stSpots = [
    { x: ST_EXIT.x, z: ST_EXIT.z - 1, r: 2.6, kind: 'st', a: 'sortir', name: 'Sortie du stade', ic: '🚪 Sortir' },
    { x: -5.5, z: ST_EXIT.z - 1, r: 2.2, kind: 'st', a: 'bureau', name: 'Bureau du club', ic: '📋 Club' },
    { x: 5.5, z: ST_EXIT.z - 1, r: 2.2, kind: 'st', a: 'vest', name: 'Vestiaires', ic: '🚿 Vestiaires' },
    { x: ST_SEAT.x, z: ST_SEAT.z, r: 1.3, kind: 'st', a: 'siege', name: 'Ton siège (à ton nom)', ic: '💺 Mon siège' },
    { x: ST_LOGE.x, z: ST_LOGE.z, r: 3, kind: 'st', a: 'loge', name: 'Loge VIP', ic: '🥂 Loge VIP' },
    { x: 0, z: 0, r: 6, kind: 'st', a: 'pelouse', name: 'Pelouse · rond central', ic: '⚽ S\'entraîner' }];
}
// s'asseoir : jambes pliées, sur le siège le plus proche, face à la pelouse
function sitAt(x, z) {
  const r = standRow(x, z); if (r < 0) return; const d = SG.dep, ax = Math.abs(x) - SG.hx, az = Math.abs(z) - SG.hz, onZ = az >= ax;
  const y = SG.base + r * SG.rise, ry = onZ ? (z > 0 ? Math.PI : 0) : (x > 0 ? -Math.PI / 2 : Math.PI / 2), mid = r * d + d * .55;
  let sx = x, sz = z; if (onZ) sz = Math.sign(z) * (SG.hz + mid); else sx = Math.sign(x) * (SG.hx + mid); if (onZ) sx = Math.round(sx / .6) * .6; else sz = Math.round(sz / .6) * .6;
  const p = V.me.g.position; p.set(ST.x + sx + Math.sin(ry) * .12, y - .5, ST.z + sz + Math.cos(ry) * .12); V.me.g.rotation.y = ry; V.yaw = ry; V.pitch = Math.max(V.pitch || 0, .3); V.seated = { y: y - .5, t: 0 };
  toastV('💺 Assis · bouge le joystick pour te lever');
}
function seatPose(P) { // plie les jambes (cuisses à l'horizontale, tibias vers le bas)
  const B = {}; P.root.traverse(o => { if (o.isBone) B[o.name.replace(/^mixamorig:?/, '')] = o });
  const S = V.sitSign || [-1, 1], q = new T.Quaternion(), X = new T.Vector3(1, 0, 0);
  for (const s of ['Left', 'Right']) { const u = B[s + 'UpLeg'], l = B[s + 'Leg']; if (u) u.quaternion.multiply(q.setFromAxisAngle(X, S[0] * Math.PI / 2 * .92)); if (l) l.quaternion.multiply(q.setFromAxisAngle(X, S[1] * Math.PI / 2 * .95)) }
}
function enterStade(sp) {
  const c = V.api.career && V.api.career(), C = cityOf(), k = V.save.cal;
  buildStade(); closePanel(); if (V.driving) exitCar(); V.stadeOut = { x: sp.x, z: sp.z + 5 }; V.seated = null;
  V.inside = true; V.room = { id: 'stade', o: ST, b: [-(SG.hx + SG.rows * SG.dep - .6), SG.hx + SG.rows * SG.dep - .6, -(SG.hz + SG.rows * SG.dep - .6), SG.hz + SG.rows * SG.dep - .6], cam: [-80, 80, -70, 70], cy: 40, far: true, spots: V.stSpots, solids: [{ x0: -3.2, x1: 3.2, z0: SG.hz, z1: SG.hz + 4.2 }], name: '🏟️ ' + C.stade, stand: true };
  V.me.g.position.set(ST.x + ST_EXIT.x, 0, ST.z + ST_EXIT.z - 7); V.me.g.rotation.y = Math.PI; V.yaw = Math.PI; V.cam.position.set(ST.x + ST_EXIT.x, 3.2, ST.z + ST_EXIT.z - 2);
  const night = k.t < 420 || k.t >= 1380, mine = c && c.city === C.id;
  toastV(`${night ? '🌙' : '🏟️'} ${C.stade}${mine ? ' · ton stade' : ''} : monte dans les tribunes et assieds-toi où tu veux, ton siège est marqué 💺, la loge VIP est en haut`);
}
function exitStade() { V.inside = false; V.room = null; V.seated = null; V.me.g.position.y = 0; const o = V.stadeOut || V.spots.find(s => s.kind === 'club') || { x: 0, z: 0 }; V.me.g.position.set(o.x, 0, o.z); V.yaw = Math.PI; V.cam.position.set(o.x, 4, o.z + 8) }
function stAction(a) {
  const k = V.save.cal, c = V.api.career && V.api.career();
  if (a === 'sortir') return V.spec ? endSpectate() : exitStade();
  if (a === 'vest') return fadeV(() => enterVest());
  if (a === 'bureau') { const sp = V.spots.find(q => q.kind === 'club'); if (sp) return clubSpot(sp, true); return }
  if (a === 'sitany') return sitAt(V.me.g.position.x - ST.x, V.me.g.position.z - ST.z);
  if (a === 'siege') return panel(`<h2>💺 Ton siège</h2><p>Une place en tribune avec une plaque à ton nom : <b>${V.save.name || (c && c.me) || 'toi'}</b>. Le stade est vide et silencieux…</p><button class="big" data-v="ok">🪑 M'asseoir 20 min (souvenirs, calme)</button><button class="big sec" data-v="x">Plus tard</button>`,
    v => { closePanel(); if (v !== 'ok') return; sitAt(ST_SEAT.x, ST_SEAT.z); advance(20, true); V.save.forme = Math.min(100, V.save.forme + 3); save(); toastV('💺 Assis à ta place, tu regardes la pelouse · forme +3 %') });
  if (a === 'loge') return panel(`<h2>🥂 Loge VIP</h2><p>Canapés, vue sur la pelouse. Invite des coéquipiers ici depuis le téléphone (📅 lieu « Loge VIP ») : ils viendront vraiment.</p><button class="big" data-v="inv">📅 Inviter des coéquipiers en loge</button><button class="big sec" data-v="drink">🥤 Boire un verre seul (8 €)</button><button class="big sec" data-v="x">Retour</button>`,
    v => { closePanel(); if (v === 'drink') { if (pay(8, 'loge')) { advance(15, true); toastV('🥤 Un verre au calme en loge') } } if (v === 'inv' && V.TEL) { V.tab = 'messages'; phone(); V.TEL.invite([], 'stade:loge') } });
  if (a === 'pelouse') {
    const done = V.save.freeTr === k.d;
    return panel(`<h2>⚽ Entraînement libre</h2><p>La pelouse est à toi, en dehors des entraînements officiels. Forme : <b>${V.save.forme}%</b>${done ? '<br><small>Déjà une séance libre aujourd\'hui : plus de bonus de match.</small>' : ''}</p>
      <button class="big" data-v="tirs">🥅 Tirs au but (mini-jeu)</button><button class="big sec" data-v="cf">🎯 Coups francs (séance simulée, 30 min)</button><button class="big sec" data-v="jong">🤹 Jongles (séance simulée, 20 min)</button><button class="big sec" data-v="inv">📅 Inviter des coéquipiers à s'entraîner ici</button><button class="big sec" data-v="x">Plus tard</button>`,
      v => {
        closePanel(); if (v === 'x') return;
        if (v === 'inv') { if (V.TEL) { V.tab = 'messages'; phone(); V.TEL.invite([], 'stade:pelouse') } return }
        if (V.save.forme < 25) return toastV('😮‍💨 Trop fatigué : repose-toi d\'abord');
        const bonus = !done && ((V.api.career && V.api.career() || {}).boost || 0) < 1;   // pas de « +2 % » si un meilleur bonus est déjà acquis pour ce match V.save.freeTr = k.d;
        if (v === 'tirs') { V.save.forme = Math.max(20, V.save.forme - 4); if (V.api.train) { exitStade(); const p = V.me.g.position; V.save.back = { k: 'train', x: p.x, z: p.z, m: 30 }; save(); leave(); V.api.train({ noBonus: !bonus }) } else save(); return }
        advance(v === 'cf' ? 30 : 20, true); V.save.forme = Math.max(20, V.save.forme - (v === 'cf' ? 4 : 2)); if (bonus && V.api.trainSim) V.api.trainSim(1); save();
        toastV(`${v === 'cf' ? '🎯 Séance de coups francs' : '🤹 Séance de jongles'} terminée${bonus ? ' · bonus match +2 %' : ''}`);
      });
  }
}
function inAction(a) {
  if (a && a[0] === 'v' && ['vout', 'vcasier', 'vtab', 'vdouche', 'veau'].includes(a)) return vestAct(a);
  if (a === 'mate') return mateTalk(); if (a === 'vacday' || a === 'vacend') return vacAct(a);
  if (V.VIE && V.VIE.act(a) !== false) return;
  const id = V.save.home;
  if (a === 'sortir') return exitHome();
  if (a === 'canape') return house(id);
  if (a === 'miroir') return relooking();
  if (a === 'lit') return sleep();
  if (a === 'cuisine') { V.save.forme = Math.min(100, V.save.forme + 8); save(); nextSlot(); toastV('🍳 Bon repas maison · forme +8 %'); return }
  if (a === 'tv' && V.LO) return V.LO.tv();
  if (a === 'tv') { const c = V.api.career && V.api.career(), ev = agenda(V.save.cal.d);
    panel(`<h2>📺 Télé</h2><p><b>Téléfoot</b> : ${c ? `${c.club} prépare son prochain match (${c.next || 'fin de saison'}).` : 'les meilleurs buts de la semaine.'}<br><b>Ton agenda du jour</b> : ${ev.map(e => e.join(' ')).join(' · ')}<br><b>Popularité</b> : ${V.save.pop}/100</p>
      <button class="big" data-v="potes">🍿 Inviter les potes à regarder le match</button><button class="big sec" data-v="x">Éteindre</button>`, v => { closePanel(); if (v === 'potes') { V.save.friends.forEach(f => f.inv = true); save(); spawnGuests(); (V.guests || []).forEach((g, i) => g.P.g.position.set(IN.x - 6.5 + i * 1.1, 0, IN.z - 1.2)); toastV(V.save.friends.length ? '🍿 Tes potes arrivent pour le match' : 'Tu n\'as pas encore de potes : va en ville') } }) }
}
// ---------------------------------------------------------------- FOOT LOCKER : le magasin de chaussures de référence (vrai intérieur, rayons, vendeurs, clients, caisse)
// marques fictives (pas de licence) — c = couleur de la tige, a = couleur de la semelle / accent
const SHOE_CAT = [
  // ---- lifestyle basses
  { id: 'st2', b: 'Adidas', n: 'Stan Smith Blanc', t: 'basket', type: 'court', c: '#f4f3ef', o: '#f4f3ef', h: '#f4f3ef', a: '#1b3a6b', sole: '#f6f4ec', logo: 'onde', p: 129, s: 'Lifestyle · cuir pleine fleur', d: 'La basket blanche qui va avec tout, logo marine brodé.' },
  { id: 'st3', b: 'Adidas', n: 'Superstar Noir', t: 'basket', type: 'court', c: '#1a1a1c', o: '#1a1a1c', h: '#1a1a1c', a: '#f4f4f2', sole: '#f4f2ea', logo: 'onde', p: 129, s: 'Lifestyle · cuir', d: 'Le même classique, version nuit.' },
  { id: 'ae5', b: 'Nike', n: 'Dunk Low Panda', t: 'basket', type: 'court', c: '#f4f4f2', o: '#141416', h: '#141416', a: '#141416', sole: '#f4f4f2', logo: 'eclair', p: 119, s: 'Lifestyle · cuir bicolore', d: 'Le bicolore noir et blanc qui ne se démode pas.' },
  { id: 'ae6', b: 'Nike', n: 'Dunk Low Université', t: 'basket', type: 'court', c: '#f4f4f2', o: '#2a5ca8', h: '#2a5ca8', a: '#2a5ca8', sole: '#f4f4f2', logo: 'eclair', p: 129, s: 'Lifestyle · cuir', d: 'Bleu université, esprit vintage.' },
  { id: 'vx6', b: 'Adidas', n: 'Gazelle Vert', t: 'basket', type: 'court', c: '#2e5e3a', o: '#2e5e3a', h: '#2e5e3a', a: '#f4f2ea', sole: '#b98a52', out: '#a5763f', logo: 'chevron', mat: 'daim', p: 110, s: 'Terrace · daim', d: 'Daim vert bouteille et semelle gomme.' },
  { id: 'vx7', b: 'Adidas', n: 'Samba Bordeaux', t: 'basket', type: 'court', c: '#6b1a2a', o: '#6b1a2a', h: '#6b1a2a', a: '#e8d9b5', sole: '#b98a52', out: '#a5763f', logo: 'chevron', mat: 'daim', p: 110, s: 'Terrace · daim', d: 'Le daim bordeaux des tribunes.' },
  { id: 'kz5', b: 'Asics', n: 'Japan S Craie', t: 'basket', type: 'court', c: '#ece8dd', o: '#ece8dd', h: '#ece8dd', a: '#ece8dd', sole: '#ece8dd', logo: 'barre', p: 179, s: 'Minimaliste · cuir nappa', d: 'Aucun logo visible, ton sur ton. Le luxe discret.' },
  { id: 'nl4', b: 'New Balance', n: '550 Gris Souris', t: 'basket', type: 'court', c: '#a7aab0', o: '#d9d9db', h: '#7c7f85', a: '#f4f4f2', sole: '#f4f2ea', logo: 'anneau', mat: 'daim', p: 139, s: 'Lifestyle · daim et cuir', d: 'Mélange daim gris et cuir.' },
  // ---- montantes
  { id: 'sk1', b: 'Jordan', n: 'Air Jordan 1 High Chicago', t: 'basket', type: 'high', c: '#f4f4f2', o: '#c8102e', h: '#c8102e', a: '#141416', sole: '#f4f2ea', out: '#c8102e', logo: 'eclair', p: 189, s: 'Montante · cuir', d: 'La montante rouge, blanche et noire des parquets.' },
  { id: 'sk2', b: 'Jordan', n: 'Air Jordan 1 High Royal', t: 'basket', type: 'high', c: '#141416', o: '#1e4fb0', h: '#1e4fb0', a: '#1e4fb0', sole: '#f4f2ea', logo: 'eclair', p: 189, s: 'Montante · cuir', d: 'Noir et bleu roi.' },
  { id: 'sk3', b: 'Jordan', n: 'Air Jordan 4 Ciment', t: 'basket', type: 'high', c: '#f4f4f2', o: '#9ea2a8', h: '#141416', a: '#c8102e', sole: '#f4f4f2', out: '#9ea2a8', logo: 'eclair', p: 219, s: 'Montante · cuir et nubuck', d: 'Gris ciment, détails rouges.' },
  { id: 'sk4', b: 'Nike', n: 'Air Force 1 Mid Triple Noir', t: 'basket', type: 'high', c: '#111113', o: '#111113', h: '#111113', a: '#2a2a2e', sole: '#111113', logo: 'eclair', mat: 'daim', p: 199, s: 'Montante · nubuck', d: 'Tout noir, nubuck.' },
  // ---- running / training
  { id: 'nl2', b: 'New Balance', n: '990 Gris', t: 'basket', type: 'runner', c: '#9aa0a6', o: '#9aa0a6', h: '#6f747a', a: '#f4f4f2', sole: '#f4f4f2', a2: '#6f747a', logo: 'chevron', p: 199, s: 'Running rétro · daim et mesh', d: 'La grise des papas devenue culte.' },
  { id: 'kz4', b: 'Asics', n: 'Gel-Nimbus Corail', t: 'basket', type: 'runner', c: '#ff6f61', h: '#2a2a2e', a: '#f4f4f2', sole: '#f4f4f2', a2: '#2a2a2e', logo: 'onde', p: 139, s: 'Running', d: 'Légère et réactive.' },
  { id: 'ae4', b: 'Nike', n: 'Air Max Pulse', t: 'basket', type: 'runner', c: '#1e40af', h: '#f4f4f2', a: '#f4f4f2', sole: '#f4f4f2', a2: '#ff6a1a', logo: 'eclair', p: 179, s: 'Running · plaque carbone', d: 'Pour tes footings de récup.' },
  { id: 'kz6', b: 'Asics', n: 'Gel-Kayano Sable', t: 'basket', type: 'runner', c: '#d8cfc0', h: '#8b8070', a: '#8b8070', sole: '#efe9df', a2: '#4f7a6a', logo: 'onde', p: 169, s: 'Running lifestyle', d: 'Tons sable et sauge, très tendance.' },
  { id: 'vx5', b: 'Adidas', n: 'Ultraboost', t: 'basket', type: 'runner', c: '#222226', h: '#222226', a: '#ff6a1a', sole: '#222226', a2: '#ff6a1a', logo: 'chevron', p: 119, s: 'Salle / training', d: 'Stable pour la muscu et le cardio.' },
  { id: 'ps4', b: 'Puma', n: 'Claquette Leadcat', t: 'basket', type: 'slip', c: '#55585e', a: '#111113', sole: '#2a2a2e', a2: '#111113', logo: 'anneau', mat: 'maille', p: 89, s: 'Récupération', d: 'À enfiler après le match, comme les pros.' },
  // ---- luxe / chunky
  { id: 'lx1', b: 'Louis Vuitton', n: 'LV Trainer Crème', t: 'basket', type: 'chunky', c: '#e8e2d4', o: '#b9b2a3', h: '#7d776b', a: '#7d776b', sole: '#efebe2', logo: 'anneau', p: 890, s: 'Luxe · daim, mesh et cuir', d: 'Semelle triple empilée, fabriquée en Italie.' },
  { id: 'lx2', b: 'Louis Vuitton', n: 'LV Trainer Noir', t: 'basket', type: 'chunky', c: '#1b1b1d', o: '#3a3a3e', h: '#3a3a3e', a: '#c9a227', sole: '#1b1b1d', logo: 'anneau', p: 890, s: 'Luxe', d: 'La version noire, détails dorés.' },
  { id: 'kz3', b: 'Asics', n: 'Gel-Lyte III Or', t: 'basket', type: 'chunky', c: '#e8b923', o: '#141416', h: '#141416', a: '#141416', sole: '#141416', logo: 'onde', p: 349, s: 'Édition limitée', d: 'Série numérotée. Pour les vrais collectionneurs.' },
  { id: 'lx3', b: 'Gucci', n: 'Slip-on Monogramme', t: 'basket', type: 'slip', c: '#3a2a1e', a: '#c9a227', sole: '#f4f2ea', a2: '#1a1410', logo: 'anneau', p: 690, s: 'Luxe · toile enduite', d: 'Toile marron et élastiques, semelle blanche.' },
  { id: 'lx4', b: 'Gucci', n: 'Mocassin Horsebit', t: 'basket', type: 'loafer', c: '#1a1210', a: '#1a1210', sole: '#2a1a10', out: '#140e0a', m: '#d4af37', logo: 'barre', p: 850, s: 'Luxe · cuir verni', d: 'Mocassin noir brillant, mors doré.' },
  { id: 'lx5', b: 'Gucci', n: 'Mocassin Cognac', t: 'basket', type: 'loafer', c: '#7a3e1c', a: '#7a3e1c', sole: '#3a2214', out: '#1e140c', m: '#d4af37', logo: 'barre', mat: 'cuir', p: 790, s: 'Luxe · cuir', d: 'Cuir cognac patiné à la main.' },
  // ---- crampons (catégorie à part)
  { id: 'vx1', b: 'Adidas', n: 'Predator Elite FG', t: 'crampon', type: 'boot', c: '#f2f2f2', a: '#e02b2b', sole: '#e02b2b', st: '#e02b2b', logo: 'chevron', p: 289, s: 'Pelouse naturelle (FG)', d: 'Tige ultra-fine pour sentir le ballon.' },
  { id: 'vx2', b: 'Adidas', n: 'Predator Pro FG', t: 'crampon', type: 'boot', c: '#141416', a: '#e8b923', sole: '#e8b923', st: '#e8b923', logo: 'chevron', p: 219, s: 'Pelouse naturelle (FG)', d: 'Légère, accrocheuse, finitions dorées.' },
  { id: 'ae1', b: 'Nike', n: 'Phantom 6 Elite', t: 'crampon', type: 'boot', c: '#ff6a1a', a: '#141416', sole: '#141416', st: '#141416', logo: 'eclair', p: 259, s: 'Pelouse naturelle (FG)', d: 'Zone de frappe texturée pour enrouler.' },
  { id: 'ae2', b: 'Nike', n: 'Phantom Club', t: 'crampon', type: 'boot', c: '#38b6ff', a: '#f2f2f2', sole: '#f2f2f2', st: '#f2f2f2', logo: 'eclair', p: 119, s: 'Multi-terrains (MG)', d: 'Le bon plan pour jouer partout.' },
  { id: 'kz1', b: 'Mizuno', n: 'Morelia Neo SG', t: 'crampon', type: 'boot', c: '#b8ff2e', a: '#141416', sole: '#141416', st: '#c9c9cc', logo: 'onde', p: 239, s: 'Terrain gras (SG)', d: 'Crampons vissés pour les pelouses détrempées.' },
  { id: 'nl1', b: 'New Balance', n: 'Tekela Cuir', t: 'crampon', type: 'boot', c: '#1b1b1d', a: '#f2f2f2', sole: '#f2f2f2', st: '#f2f2f2', logo: 'anneau', mat: 'cuir', p: 199, s: 'Pelouse naturelle (FG)', d: 'Cuir souple à l\'ancienne.' },
  { id: 'ps1', b: 'Puma', n: 'Future Ultimate AG', t: 'crampon', type: 'boot', c: '#7c3aed', a: '#b8ff2e', sole: '#b8ff2e', st: '#b8ff2e', logo: 'onde', p: 179, s: 'Synthétique (AG)', d: 'Crampons coniques pensés pour le synthétique.' },
  { id: 'vx3', b: 'Adidas', n: 'Predator Junior', t: 'crampon', type: 'boot', c: '#e02b2b', a: '#ffffff', sole: '#ffffff', st: '#ffffff', logo: 'chevron', p: 69, s: 'Multi-terrains (MG)', d: 'Pour les petits frères.' }];
const prodOf = id => SHOE_CAT.find(p => p.id === id);
function shoeColOf(a) { const p = a && a.shoeId && prodOf(a.shoeId); if (!p && a && a.shoeCol) return a.shoeCol; return p ? p.c : SHOES[((a && a.shoes) || 0) % SHOES.length][1] }
const SH = { x: 3000, z: 3100 };
let BOUT = null;
async function loadBoutiques() { if (BOUT) return; const g = await new Promise((ok, ko) => new X.GLTFLoader().load('3d/boutiques.glb', ok, undefined, ko)); BOUT = {}; g.scene.children.forEach(o => { BOUT[o.name] = o; o.updateMatrixWorld(true) }) }
// une paire = 2 chaussures posées côte à côte, la pointe tournée vers le client
function shoeClone(P) { return shoeMesh(P) }
function buildShoeShop() {
  if (V.shopG) return; const W = new T.Group(); W.position.set(SH.x, 0, SH.z); V.S.add(W); V.shopG = W;
  const room = BOUT.magasin_chaussures.clone(true); room.position.set(0, 0, 0); room.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; if (/led|lum|ecran/.test(o.material.name)) o.material.toneMapped = false } }); W.add(room);
  for (const [x, z, i] of [[-4.5, -2.6, 9], [4.5, -2.6, 9], [-4.5, 2.8, 7], [4.5, 2.8, 7], [0, 0, 6]]) { const l = new T.PointLight(0xfff2e0, i, 13, 1.5); l.position.set(x, 3.2, z); W.add(l) }
  const IT = [], bays = []; V.shopBays = bays;
  // une paire : deux chaussures côte à côte, pointes vers le client (vraies silhouettes modélisées dans 3d/sneakers.js)
  const put = (P, x, y, z, ry, s = 1) => { const ax = Math.cos(ry), az = -Math.sin(ry), nx = -az, nz = ax; IT.push({ p: P, x: x - nx * .065 - ax * .015, y, z: z - nz * .065 - az * .015, ry, s }, { p: P, x: x + nx * .065 + ax * .015, y, z: z + nz * .065 + az * .015, ry: ry - .08, s }) };
  const lv = [.575, 1.075, 1.575, 2.075], crampons = SHOE_CAT.filter(p => p.t === 'crampon'), lifestyle = SHOE_CAT.filter(p => p.type === 'court' || p.type === 'high'), running = SHOE_CAT.filter(p => p.type === 'runner' || p.type === 'slip' && !/^lx/.test(p.id));
  // mur gauche : crampons (catégorie à part) · mur droit : running & training · mur du fond : baskets lifestyle et montantes
  const wall = (side, list, nb) => { const x = side * 8.7, ry = side < 0 ? -1.22 : -1.92; for (let b = 0; b < 3; b++) bays.push({ x: side * 7.55, z: -3.75 + b * 2.75, f: [side * 8.7, -3.75 + b * 2.75], r: 1.75, name: side < 0 ? 'Rayon crampons' : 'Rayon running & training', prods: [] });
    for (let k = 0; k < 8; k++) { const z = -4.59 + k * 1.025, bay = bays[bays.length - 3 + Math.min(2, (k * 3 / 8) | 0)]; lv.forEach((y, l) => { const P = list[(k * 4 + l * 3) % list.length]; put(P, x - side * .02, y, z, ry); if (!bay.prods.includes(P.id)) bay.prods.push(P.id) }) } };
  wall(-1, crampons); wall(1, running);
  for (let b = 0; b < 5; b++) bays.push({ x: -5.6 + b * 2.8, z: -4.55, f: [-5.6 + b * 2.8, -5.7], r: 1.6, name: 'Mur lifestyle', prods: [] });
  for (let k = 0; k < 10; k++) { const x = -6.39 + k * 1.42, bay = bays[6 + Math.min(4, (k / 2) | 0)]; lv.forEach((y, l) => { const P = lifestyle[(k + l * 5) % lifestyle.length]; put(P, x, y, -5.62, -.35); if (!bay.prods.includes(P.id)) bay.prods.push(P.id) }) }
  // tables : les modèles phares, les boîtes sont déjà dessous
  [[-3.5, ['sk1', 'nl2', 'ae5', 'vx6'], 'Table best-sellers'], [3.5, ['lx1', 'kz3', 'lx2', 'kz6'], 'Table premium']].forEach(([tx, ids, name]) => {
    ids.forEach((id, i) => put(prodOf(id), tx + (i % 2 ? .62 : -.62), .795, (i < 2 ? -.28 : .3), i < 2 ? -.4 : 2.74)); bays.push({ x: tx, z: 0, f: [tx, 0], r: 2.15, name, prods: ids });
  });
  shoeInstances(IT, W);
  // vitrine : 4 modèles phares qui tournent sur leurs podiums lumineux
  V.shopHeroes = [];[[-6, 'lx1'], [-3.5, 'sk1'], [3.5, 'st2'], [6, 'vx1']].forEach(([x, id]) => { const o = new T.Group(), sh = shoeClone(prodOf(id)); sh.position.set(0, 0, 0); o.add(sh); o.position.set(x, .38, 5.1); o.scale.setScalar(1.6); W.add(o); V.shopHeroes.push(o); bays.push({ x, z: 4.15, f: [x, 5.1], r: 1.05, name: 'Vitrine', prods: [id] }) });
  V.shopSolids = [{ x0: -4.85, x1: -2.15, z0: -.65, z1: .65 }, { x0: 2.15, x1: 4.85, z0: -.65, z1: .65 }, { x0: -4.6, x1: -2.4, z0: 2.3, z1: 2.9 }, { x0: 2.4, x1: 4.6, z0: 2.3, z1: 2.9 }, { x0: 4.8, x1: 7.6, z0: 2.75, z1: 3.65 }, { x0: -7.2, x1: -5.6, z0: 3.5, z1: 3.7 },
    ...[-6, -3.5, 3.5, 6].map(x => ({ x0: x - .45, x1: x + .45, z0: 4.65, z1: 5.55 })), { x0: -8.5, x1: -7.5, z0: 4.7, z1: 5.7 }, { x0: 7.5, x1: 8.5, z0: 4.7, z1: 5.7 }, { x0: -8.8, x1: -7.8, z0: -5.8, z1: -4.8 }];
  V.shopSpots = [{ x: 0, z: 5.35, r: 1.3, kind: 'sh', a: 'sortir', name: 'Sortie', ic: '🚪 Sortir' }, { x: 6.2, z: 4.25, r: 1.35, kind: 'sh', a: 'caisse', name: 'Caisse · Karim', ic: '💳 Caisse' }];
}
const SHOP_WP = [[-7.5, -3.6], [-7.5, -1], [-7.5, 1.6], [7.5, -3.6], [7.5, -1], [7.5, 1.6], [-5.6, -4.5], [-2.8, -4.5], [0, -4.5], [2.8, -4.5], [5.6, -4.5], [-3.5, -1.3], [3.5, -1.3], [-8, 4], [0, 1.6]];
function shopPath(n, to) { const g = n.P.g.position, rz = -3.8 - SH.z * 0; n.path = [[g.x - SH.x, rz], [to[0], rz], to]; n.tgt = to }
function spawnShopPeople() {
  for (const n of V.shopNpcs || []) V.shopG.remove(n.P.g); V.shopNpcs = []; const kits = Object.values(V.api.KIT_IMG);
  const mk = (look, name, role, x, z, ry, tagc) => { const P = look.P || makePerson(look); if (name) { const t = label(name, tagc || '#9cc3ff'); t.visible = false; t.position.y = 2.3; P.g.add(t) } P.g.position.set(x, 0, z); P.g.rotation.y = ry || 0; V.shopG.add(P.g); const n = { P, name, role, wait: 2 + Math.random() * 5, path: null, cool: 0 }; V.shopNpcs.push(n); return n };
  const R = V.shopReal || {}, L = (id, fb) => R[id] ? { P: R[id] } : fb;
  mk(L('karim', { skin: 3, hair: 0, hairC: 0, col: '#111214', shorts: '#111214', shoesCol: '#f2f2f2', h: 1.02 }), '🧑‍💼 Karim · vendeur', 'caissier', 6.2, 2.25, 0);
  mk(L('lina', { skin: 1, hair: 0, hairC: 2, col: '#111214', shorts: '#111214', shoesCol: '#ff6a1a', h: .94 }), '👟 Lina · conseillère', 'conseil', 0, -1.8, 0);
  ['client_moussa', 'client_theo'].forEach((id, k) => { const w = SHOP_WP[(k * 4 + 1) % SHOP_WP.length], n = mk(L(id, randLook(kits)), null, 'client', w[0], w[1], Math.random() * 6); n.wait = 1 + k * 2 });

}
function shopPeopleTick(dt) {
  const me = V.me.g.position, mx = me.x - SH.x, mz = me.z - SH.z;
  for (const n of V.shopNpcs) {
    const g = n.P.g, d = Math.hypot(g.position.x - mx, g.position.z - mz); let sp = 0; if (n.cool > 0) n.cool -= dt;
    if (n.role === 'caissier') { const a = d < 5 ? Math.atan2(mx - g.position.x, mz - g.position.z) : 0; g.rotation.y += (Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y))) * Math.min(1, dt * 4) }
    else if (n.role === 'client_caisse') { if ((n.stay -= dt) < 0) { n.role = 'client'; n.wait = 0 } }
    else if (n.role === 'conseil' && d < 2.4 && !V.trying) { g.rotation.y = Math.atan2(mx - g.position.x, mz - g.position.z); if (!n.hello) { n.hello = true; toastV('Lina : « Besoin d\'un conseil ? Je connais tous les modèles 😉 »') } }
    else if (n.wait > 0) n.wait -= dt;
    else {
      if (!n.path || !n.path.length) { const w = SHOP_WP[(Math.random() * SHOP_WP.length) | 0]; shopPath(n, w) }
      const [tx, tz] = n.path[0], dx = tx - g.position.x, dz = tz - g.position.z, l = Math.hypot(dx, dz);
      if (l < .15) { n.path.shift(); if (!n.path.length) { n.wait = 3 + Math.random() * 7; const t = n.tgt; g.rotation.y = Math.abs(t[0]) > 7 ? (t[0] < 0 ? -Math.PI / 2 : Math.PI / 2) : t[1] < -4 ? Math.PI : t[1] > 3 ? -Math.PI / 2 : (t[1] < 0 ? 0 : Math.PI) } }
      else { sp = n.role === 'conseil' ? 1.1 : .95; g.position.x += dx / l * sp * dt; g.position.z += dz / l * sp * dt; g.rotation.y = Math.atan2(dx, dz) }
    }
    animate(n.P, sp, dt);
  }
  for (const h of V.shopHeroes) h.rotation.y += dt * .6;
}
async function enterShoeShop(s) {
  { const t = V.save.cal.t; if (t < 600 || t >= 1200) return toastV(`🌙 FOOT LOCKER est fermé (ouvert de 10h à 20h, il est ${hm(t)}). ⏭️ Avance le temps depuis l'agenda 📱`) }
  closePanel(); toastV('👟 Ouverture de FOOT LOCKER…');
  try { await loadBoutiques() } catch (e) { return shop('chaussures') }
  buildShoeShop();
  if (!V.shopReal && !V.lo) { V.shopReal = {}; await Promise.all(['karim', 'lina', 'client_moussa', 'client_theo'].map(id => makePerso(id).then(P => V.shopReal[id] = P).catch(e => console.warn('perso', id, e)))) }
  spawnShopPeople(); V.cart = []; V.shopOut = { x: s.x, z: s.z + 1.2 };
  V.room = { id: 'shoes', o: SH, b: [-8.3, 8.3, -5.15, 5.75], cam: [-8.8, 8.8, -5.85, 5.95], cy: 3.3, spots: V.shopSpots, solids: V.shopSolids, name: '👟 FOOT LOCKER' };
  V.inside = true; V.me.g.position.set(SH.x, 0, SH.z + 3.9); V.me.g.rotation.y = Math.PI; V.yaw = Math.PI; V.cam.position.set(SH.x, 2.4, SH.z + 5.9); V.r.toneMappingExposure = .72;
  setTimeout(() => toastV('Karim : « Bienvenue chez FOOT LOCKER ! Fais le tour des rayons, je t\'encaisse à la caisse 👋 »'), 400);
}
function exitShoeShop() {
  if (V.trying) { V.trying = null; rebuildMe(); tryBar(); toastV('Tu as reposé la paire d\'essai au rayon') }
  if (V.cart && V.cart.length) { toastV('🛒 Ton panier non payé est resté à la caisse'); V.cart = [] }
  endLook(); V.inside = false; V.room = null; V.r.toneMappingExposure = 1; V.me.g.position.set(V.shopOut.x, 0, V.shopOut.z); V.yaw = 0;
}
function bayMenu(bay) {
  const me = V.me.g.position; V.me.g.rotation.y = Math.atan2(SH.x + bay.f[0] - me.x, SH.z + bay.f[1] - me.z);
  const it = V.save.items, card = P => `<button class="it" data-v="${P.id}"><div style="height:44px;border-radius:10px;margin-bottom:6px;background:linear-gradient(135deg,${P.c} 0 62%,${P.a} 62%);border:1px solid #ffffff22"></div>${P.b} ${P.n}<br><small>${it.includes('sh:' + P.id) ? 'À toi ✓' : V.cart.some(c => c.id === P.id) ? 'Dans le panier 🛒' : P.p + ' €'}</small></button>`;
  panel(`<h2>👟 ${bay.name}</h2><p>Choisis une paire pour la prendre en main.</p><div class="grid">${bay.prods.map(id => card(prodOf(id))).join('')}</div><button class="big sec" data-v="x">Continuer à regarder</button>`, v => { if (v === 'x') return closePanel(); closeUp(prodOf(v)) });
}
function closeUp(P) {
  closePanel(); const me = V.me.g.position, fx = Math.sin(V.me.g.rotation.y), fz = Math.cos(V.me.g.rotation.y);
  const it = V.save.items, mine = it.includes('sh:' + P.id), inCart = V.cart.some(c => c.id === P.id), pt = V.save.pointure || 42;
  panel(`<h2>${P.b} · ${P.n}</h2><p>${P.t === 'crampon' ? '⚽ Crampons' : '👟 Baskets'} · ${P.s}<br>${P.d}</p><p style="font-size:20px;margin:4px 0"><b>${P.p} €</b></p>
    <div class="row">${[39, 40, 41, 42, 43, 44, 45, 46].map(n => `<button class="btn ${n === pt ? 'on' : ''}" data-v="pt:${n}">${n}</button>`).join('')}</div>
    ${mine ? `<button class="big" data-v="wear">✅ Déjà à toi — les porter</button>` : `<button class="big" data-v="try">👟 Les essayer</button><button class="big sec" data-v="cart">${inCart ? '✓ Dans le panier' : '🛒 Ajouter au panier'}</button>`}
    <button class="big sec" data-v="x">↩️ Reposer</button>`, v => {
    if (v.startsWith('pt:')) { V.save.pointure = +v.slice(3); save(); return closeUp(P) }
    if (v === 'wear') { V.save.av.shoeId = P.id; save(); closePanel(); rebuildMe(); net.sendLook(); return toastV('Tu portes tes ' + P.b + ' ' + P.n + ' 👟') }
    if (v === 'try') { closePanel(); V.trying = P; rebuildMe(); tryBar(); return toastV('Tu les enfiles (pointure ' + (V.save.pointure || 42) + ') · marche un peu, regarde-toi dans le miroir 🪞') }
    if (v === 'cart') { if (!inCart) { V.cart.push({ id: P.id, pt: V.save.pointure || 42 }); toastV('🛒 Ajouté au panier · paie à la caisse auprès de Karim') } return closePanel() }
    closePanel();
  });
  // vue produit : rendue dans sa propre petite scène par-dessus le jeu (jamais cachée par un meuble)
  if (!V.lookS) { const S2 = new T.Scene(); S2.add(new T.HemisphereLight(0xffffff, 0x6d6a64, 1.3)); const d = new T.DirectionalLight(0xffffff, 2.6); d.position.set(.5, 1, .8); S2.add(d); const d2 = new T.DirectionalLight(0xffe6c8, 1.2); d2.position.set(-1, .4, -.6); S2.add(d2);
    V.lookS = S2; V.lookC = new T.PerspectiveCamera(32, innerWidth / innerHeight, .01, 10) }
  V.lookC.aspect = innerWidth / innerHeight; V.lookC.updateProjectionMatrix(); V.lookC.position.set(0, .14, .95); V.lookC.lookAt(0, -.16, 0);
  const o = new T.Group(), sh = shoeClone(P); sh.position.set(0, -.07, 0); o.add(sh); o.rotation.x = .18; V.lookS.add(o);
  V.look = { o }; V.me.g.visible = false;
  const pe = V.panelEl; pe.style.background = 'linear-gradient(0deg,rgba(3,6,14,.9) 0,rgba(3,6,14,.55) 42%,transparent 62%)'; pe.style.alignItems = 'flex-end'; const c = pe.querySelector('.card'); c.style.maxHeight = 'none'; c.style.overflow = 'visible'; c.style.padding = '12px 16px';
}
function endLook() { if (!V.look) return; V.lookS.remove(V.look.o); V.look = null; V.me.g.visible = true }
function tryBar() {
  if (V.tryEl) { V.tryEl.remove(); V.tryEl = null } const P = V.trying; if (!P) return;
  const b = el(`<div style="position:absolute;left:50%;bottom:16px;transform:translateX(-50%);display:flex;gap:8px;align-items:center;background:#0e1628ee;border:1px solid #ffd34d66;border-radius:16px;padding:8px 10px;z-index:4;font-weight:700;font-size:13px">👟 ${P.b} ${P.n}<button class="btn" data-t="cart">🛒 Je les prends</button><button class="btn" data-t="back">↩️ Reposer</button></div>`);
  b.addEventListener('click', e => { const t = e.target.closest('[data-t]'); if (!t) return; if (t.dataset.t === 'cart' && !V.cart.some(c => c.id === P.id)) { V.cart.push({ id: P.id, pt: V.save.pointure || 42 }); toastV('🛒 Dans le panier · direction la caisse') } V.trying = null; rebuildMe(); tryBar() });
  V.root.appendChild(b); V.tryEl = b;
}
function checkout() {
  if (!V.cart.length) return panel(`<h2>💳 Caisse · Karim</h2><p>« Tu as trouvé ton bonheur ? Prends une paire en rayon, essaie-la, et je te l'encaisse ici. »</p><button class="big" data-v="x">OK, je regarde encore</button>`, () => closePanel());
  const items = V.cart.map(c => ({ ...prodOf(c.id), pt: c.pt })), tot = items.reduce((s, p) => s + p.p, 0);
  panel(`<h2>💳 Caisse · Karim</h2><p>« ${items.length > 1 ? 'Belle sélection' : 'Excellent choix'} ! Je te mets ça dans une boîte. »</p>
    ${items.map((p, i) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #ffffff14"><span><span style="display:inline-block;width:14px;height:14px;border-radius:4px;background:${p.c};vertical-align:middle"></span> ${p.b} ${p.n} · P${p.pt}</span><span><b>${p.p} €</b> <button class="btn" data-v="rm:${i}">✕</button></span></div>`).join('')}
    <p style="font-size:18px">Total : <b>${tot} €</b> · Sur ton compte : ${eur(V.save.money)}</p>
    <button class="big" data-v="pay">💳 Payer par carte (sans contact)</button><button class="big sec" data-v="x">Pas maintenant</button>`, v => {
    if (v === 'x') return closePanel();
    if (v.startsWith('rm:')) { V.cart.splice(+v.slice(3), 1); return checkout() }
    if (v === 'pay') {
      if (!pay(tot, 'chaussures')) return; items.forEach(p => { if (!V.save.items.includes('sh:' + p.id)) V.save.items.push('sh:' + p.id) }); V.cart = []; save();
      const n = 'T' + String(Date.now()).slice(-6);
      panel(`<h2>✅ Paiement accepté</h2><p>Ticket ${n} · ${tot} € · solde ${eur(V.save.money)}<br>Karim : « Merci et bon match avec ! Tu veux les porter tout de suite ? »</p>${items.map(p => `<button class="big sec" data-v="w:${p.id}">👟 Porter les ${p.b} ${p.n}</button>`).join('')}<button class="big" data-v="x">Les garder dans la boîte</button>`,
        w => { closePanel(); if (w.startsWith('w:')) { V.save.av.shoeId = w.slice(2); save(); rebuildMe(); net.sendLook(); toastV('Nouvelles chaussures aux pieds 👟🔥') } else toastV('📦 Rangées dans ton dressing (relooking)') });
    }
  });
}
function advisor(n) {
  const recos = { fg: ['vx1', 'ae1', 'nl1'], ag: ['ps1', 'ae2', 'vx3'], ville: ['st2', 'sk1', 'lx1'], sport: ['ae4', 'nl2', 'ps4'] };
  panel(`<h2>👟 Lina · conseillère</h2><p>« Tu joues sur quoi en ce moment ? Je te sors les bonnes paires. »</p>
    <button class="big sec" data-v="fg">🌱 Pelouse naturelle</button><button class="big sec" data-v="ag">🟩 Synthétique / city</button><button class="big sec" data-v="ville">🏙️ Pour la ville</button><button class="big sec" data-v="sport">🏃 Footing et salle</button><button class="big sec" data-v="x">Merci, je regarde</button>`, v => {
    if (v === 'x') { n.cool = 8; return closePanel() }
    panel(`<h2>👟 La sélection de Lina</h2><p>« Avec ça, tu ne peux pas te tromper. »</p><div class="grid">${recos[v].map(id => { const P = prodOf(id); return `<button class="it" data-v="${id}"><div style="height:44px;border-radius:10px;margin-bottom:6px;background:linear-gradient(135deg,${P.c} 0 62%,${P.a} 62%)"></div>${P.b} ${P.n}<br><small>${P.p} €</small></button>` }).join('')}</div><button class="big sec" data-v="x">Retour</button>`, id => { if (id === 'x') return closePanel(); closeUp(prodOf(id)) });
  });
}
// ---------------------------------------------------------------- LOUIS VUITTON : boutique de luxe de référence (marbre, noyer, laiton, mannequins habillés, sacs, montres)
// enseigne fictive inspirée de l'univers des grandes maisons, sans logo ni motif protégé
const LX = { x: 3120, z: 3100 };
const LUX_CAT = [
  { id: 'bag1', k: 'sac', n: 'Sac Cabas Monogramme AV', c: '#4a2f1d', a: '#c9a227', mono: 1, p: 2650, d: 'Toile enduite au monogramme AV, anses en cuir naturel.' },
  { id: 'bag2', k: 'sac', n: 'Sac Trapèze Noir', c: '#121214', a: '#d4af37', p: 4900, d: 'Cuir grainé noir, fermoir en laiton doré.' },
  { id: 'bag3', k: 'sac', n: 'Sac Seau Crème', c: '#ece3d0', a: '#c9a227', p: 3200, d: 'Veau souple crème, cordon coulissant.' },
  { id: 'bag4', k: 'sac', n: 'Pochette Bordeaux', c: '#5e1424', a: '#d4af37', p: 1890, d: 'Cuir vernis bordeaux, chaîne dorée.' },
  { id: 'bag5', k: 'sac', n: 'Sac de voyage Keep 50', c: '#3a2a1e', a: '#b8924a', mono: 1, p: 3450, d: 'Pour les déplacements de l\'équipe, en toile monogramme.' },
  { id: 'bag6', k: 'sac', n: 'Sac à dos Cuir Cognac', c: '#8a4a22', a: '#c9a227', p: 2900, d: 'Cuir cognac pleine fleur.' },
  { id: 'w1', k: 'montre', n: 'Chronographe Royal Or', c: '#d4af37', a: '#0f2340', p: 48500, d: 'Or jaune 18 carats, cadran bleu nuit, bracelet acier doré.' },
  { id: 'w2', k: 'montre', n: 'Plongée Acier Vert', c: '#c8ccd2', a: '#0f5132', p: 14900, d: 'Acier, lunette verte, étanche 300 m.' },
  { id: 'w3', k: 'montre', n: 'Squelette Platine', c: '#e5e4e2', a: '#1a1a1c', p: 185000, d: 'Platine, mouvement visible, série de 50 pièces.' },
  { id: 'w4', k: 'montre', n: 'Classique Or Rose', c: '#d9a184', a: '#f4efe6', p: 22900, d: 'Or rose, cadran crème, bracelet cuir.' },
  { id: 'g1', k: 'vetement', n: 'Doudoune Matelassée Noire', g: 'client_moussa', part: 'hooded', col: '#121214', p: 2450, d: 'Nylon technique matelassé, garnissage duvet.' },
  { id: 'g2', k: 'vetement', n: 'Polo Piqué Marine', g: 'karim', part: 'polo', col: '#16233f', p: 690, d: 'Coton piqué, col côtelé.' },
  { id: 'g3', k: 'vetement', n: 'Pull Cachemire Camel', g: 'client_mei', part: 'sweater', col: '#b88a5a', p: 1250, d: 'Cachemire 100 %, maille côtelée.' },
  { id: 'g4', k: 'vetement', n: 'T-shirt Logo Brodé', g: 'client_theo', part: 'tshirt', col: '#f2efe8', p: 590, d: 'Jersey épais, logo AV brodé.' },
  { id: 'g5', k: 'vetement', n: 'Pull Torsadé Écru', g: 'client_bernard', part: 'knitted', col: '#e8e0cf', p: 1450, d: 'Laine mérinos, torsades.' },
  { id: 'g6', k: 'vetement', n: 'Jean Brut Selvedge', g: 'client_moussa', part: 'jeans', col: '#1f2b45', p: 790, d: 'Denim japonais brut.' }];
const luxOf = id => LUX_CAT.find(p => p.id === id) || prodOf(id);
// ---- textures générées (marbre, noyer, monogramme original « AV »)
function luxTex(kind) {
  V.luxT = V.luxT || {}; if (V.luxT[kind]) return V.luxT[kind];
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), n = 512;
  if (kind === 'marbre') { g.fillStyle = '#f1eee8'; g.fillRect(0, 0, n, n); for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(${120 + Math.random() * 40},${120 + Math.random() * 30},${118 + Math.random() * 30},${.08 + Math.random() * .22})`; g.lineWidth = .6 + Math.random() * 2.2; g.beginPath(); let x = Math.random() * n, y = -10; g.moveTo(x, y); while (y < n + 10) { x += (Math.random() - .5) * 38; y += 14 + Math.random() * 20; g.lineTo(x, y) } g.stroke() } g.strokeStyle = 'rgba(200,196,188,.5)'; g.lineWidth = 2; for (let k = 0; k <= n; k += 256) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, n); g.moveTo(0, k); g.lineTo(n, k); g.stroke() } }
  if (kind === 'noyer') { g.fillStyle = '#5a3a24'; g.fillRect(0, 0, n, n); for (let y = 0; y < n; y += 2) { g.strokeStyle = `rgba(${30 + Math.random() * 40},${18 + Math.random() * 20},${10},${.25 + Math.random() * .25})`; g.lineWidth = 1 + Math.random(); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= n; x += 32) g.lineTo(x, y + Math.sin(x / 40 + y / 17) * 3); g.stroke() } }
  if (kind === 'mono') { g.fillStyle = '#4a2f1d'; g.fillRect(0, 0, n, n); g.fillStyle = '#c8a96a'; g.font = 'bold 34px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const cx = x * 64 + (y % 2 ? 32 : 0), cy = y * 64 + 32; if ((x + y) % 2) g.fillText('AV', cx, cy); else { g.save(); g.translate(cx, cy); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, -9, 4, 9, 0, 0, 7); g.fill() } g.restore() } } }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return (V.luxT[kind] = t);
}
// ---- objets modélisés : sac, montre, cintre
function rbox(w, h, d, r) { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new T.ExtrudeGeometry(s, { depth: d - r, bevelEnabled: true, bevelThickness: r / 2, bevelSize: r / 2, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -(d - r) / 2); return g }
function bagMesh(p) {
  const g = new T.Group(), leather = new T.MeshStandardMaterial({ color: p.mono ? 0xffffff : p.c, map: p.mono ? luxTex('mono') : null, roughness: p.id === 'bag4' ? .18 : .55 }), gold = new T.MeshStandardMaterial({ color: p.a, metalness: .95, roughness: .22 }), trim = new T.MeshStandardMaterial({ color: 0xb07a45, roughness: .5 });
  if (leather.map) { leather.map = leather.map.clone(); leather.map.needsUpdate = true; leather.map.repeat.set(1.2, 1.2) }
  const big = p.id === 'bag5', w = big ? .52 : p.id === 'bag4' ? .26 : .34, h = big ? .26 : p.id === 'bag4' ? .14 : .26, d = big ? .24 : p.id === 'bag4' ? .05 : .14;
  const body = new T.Mesh(rbox(w, h, d, Math.min(.03, d * .4)), leather); body.position.y = h / 2; body.castShadow = true; g.add(body);
  const base = new T.Mesh(rbox(w * 1.01, .02, d * 1.02, .008), trim); base.position.y = .012; g.add(base);
  if (p.id !== 'bag4') for (const s of [-1, 1]) { const hd = new T.Mesh(new T.TorusGeometry(big ? .1 : .075, .007, 8, 24, Math.PI), p.mono ? trim : leather); hd.position.set(s * w * .22, h, 0); hd.rotation.y = Math.PI / 2 * (big ? 1 : 0); g.add(hd); if (!big) { hd.rotation.y = 0; hd.position.set(0, h, s * d * .18) } }
  else { const ch = new T.Mesh(new T.TorusGeometry(.13, .0035, 6, 32, Math.PI), gold); ch.position.y = h; g.add(ch) }
  const flap = new T.Mesh(rbox(w * .96, h * .45, .012, .005), leather); flap.position.set(0, h * .74, d / 2 + .004); if (!p.mono) g.add(flap);
  const clasp = new T.Mesh(new T.BoxGeometry(.04, .025, .01), gold); clasp.position.set(0, h * .55, d / 2 + .012); g.add(clasp);
  const st = new T.LineDashedMaterial({ color: p.mono ? 0xd8b98a : 0x2a2a2a, dashSize: .006, gapSize: .004 }), pts = []; for (let k = 0; k <= 40; k++) { const t = k / 40 * Math.PI * 2; pts.push(new T.Vector3(Math.cos(t) * w * .47, h / 2 + Math.sin(t) * h * .44, d / 2 + .006)) } const ln = new T.Line(new T.BufferGeometry().setFromPoints(pts), st); ln.computeLineDistances(); g.add(ln);
  return g;
}
function watchMesh(p) {
  const g = new T.Group(), metal = new T.MeshStandardMaterial({ color: p.c, metalness: 1, roughness: .18 }), c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = p.a; x.beginPath(); x.arc(128, 128, 128, 0, 7); x.fill(); x.strokeStyle = p.id === 'w4' ? '#3a2a1a' : '#e8e2d0'; x.lineWidth = 6; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; x.beginPath(); x.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); x.lineTo(128 + Math.sin(a) * (k % 3 ? 112 : 86), 128 - Math.cos(a) * (k % 3 ? 112 : 86)); x.stroke() }
  x.fillStyle = p.id === 'w4' ? '#3a2a1a' : '#e8e2d0'; x.font = 'bold 18px Georgia'; x.textAlign = 'center'; x.fillText('VÉRANE', 128, 82); if (p.id === 'w1') for (const [cx, cy] of [[88, 140], [168, 140], [128, 185]]) { x.strokeStyle = '#c9a227'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, 20, 0, 7); x.stroke() }
  if (p.id === 'w3') { x.strokeStyle = '#b8924a'; x.lineWidth = 3; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(128 + Math.cos(k) * 40, 128 + Math.sin(k * 2) * 40, 18 + k * 3, 0, 7); x.stroke() } }
  x.strokeStyle = '#f4f0e6'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 50, 128 - 40); x.moveTo(128, 128); x.lineTo(128 - 20, 128 - 78); x.stroke();
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
  const cs = new T.Mesh(new T.CylinderGeometry(.021, .021, .011, 40), metal); cs.rotation.x = Math.PI / 2; g.add(cs);
  const bz = new T.Mesh(new T.TorusGeometry(.021, .0022, 10, 40), p.id === 'w2' ? new T.MeshStandardMaterial({ color: 0x0f5132, metalness: .6, roughness: .3 }) : metal); bz.position.z = .0058; g.add(bz);
  const dial = new T.Mesh(new T.CircleGeometry(.019, 40), new T.MeshStandardMaterial({ map: tx, roughness: .35 })); dial.position.z = .0057; g.add(dial);
  const glass = new T.Mesh(new T.CircleGeometry(.0195, 40), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .15, roughness: 0, metalness: 0, clearcoat: 1 })); glass.position.z = .0062; g.add(glass);
  const crown = new T.Mesh(new T.CylinderGeometry(.0028, .0028, .005, 12), metal); crown.rotation.z = Math.PI / 2; crown.position.x = .024; g.add(crown);
  const strapM = p.id === 'w4' ? new T.MeshStandardMaterial({ color: 0x3a2214, roughness: .6 }) : metal;
  for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const l = new T.Mesh(new T.BoxGeometry(.017, .0072, .004), strapM); l.position.set(0, s * (.025 + k * .0075), -.002 - k * k * .00035 * 2); l.rotation.x = s * k * .08; g.add(l) }
  return g;
}
// ---- vêtements : on prend la vraie pièce 3D (MakeHuman) d'un perso et on l'expose
const PART_RX = { hooded: /hooded|sweat/i, polo: /polo/i, sweater: /fisherman|sweater/i, tshirt: /tshirt|t-shirt/i, knitted: /knitted/i, jeans: /jeans/i };
async function garmentMesh(p) {
  const s = await persoSrc(p.g); let src = null; s.scene.traverse(o => { if (o.isMesh && PART_RX[p.part].test(o.name + ' ' + o.material.name) && !src) src = o });
  if (!src) return new T.Group(); const geo = src.geometry.clone(); for (const n of ['skinIndex', 'skinWeight']) geo.deleteAttribute(n);
  geo.computeBoundingBox(); const bb = geo.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2; geo.translate(-cx, -bb.max.y, -cz);
  const m = src.material.clone(); m.map = null; m.color.set(p.col); m.transparent = false; m.alphaTest = 0; m.side = T.DoubleSide; m.roughness = /jeans/.test(p.part) ? .85 : .78;
  const g = new T.Group(), mesh = new T.Mesh(geo, m); mesh.castShadow = true; g.add(mesh); g.userData.h = bb.max.y - bb.min.y; return g;
}
function hanger() { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: 0x3b2516, roughness: .5 }), b = new T.MeshStandardMaterial({ color: 0xc9a227, metalness: .9, roughness: .25 });
  const bar = new T.Mesh(new T.CylinderGeometry(.008, .008, .42, 8), m); bar.rotation.z = Math.PI / 2; g.add(bar); const hk = new T.Mesh(new T.TorusGeometry(.025, .003, 6, 16, Math.PI * 1.3), b); hk.position.y = .05; g.add(hk); return g }
// ---- mannequins : vrais corps MakeHuman figés dans une pose, peau remplacée par une résine laquée, tenue recolorée
async function mannequin(id, cols, skin) {
  const P = await makePerso(id); P.mixer.setTime(.4); P.A.course.setEffectiveWeight(0); P.mixer.update(0);
  const resin = new T.MeshPhysicalMaterial({ color: skin || 0xf2efe9, roughness: .25, clearcoat: .8, clearcoatRoughness: .2 });
  P.root.traverse(o => { if (!o.isMesh) return; const n = (o.name + ' ' + o.material.name).toLowerCase();
    if (/eyebrow|eyelash|low-poly|short0|hair|ponytail|bob0|afro|braid/.test(n)) o.visible = false;
    else if (/\.(body|nipple|lips|fingernails|ears)(\.\d+)?$/.test(o.material.name.toLowerCase())) o.material = resin;
    else { for (const [rx, c] of cols) if (rx.test(n)) { o.material = o.material.clone(); o.material.map = null; o.material.color.set(c); o.material.roughness = .8 } } });
  P.g.children[1].visible = false; return P;
}
function luxRoom() {
  if (V.luxG) return; const W = new T.Group(); W.position.set(LX.x, 0, LX.z); V.S.add(W); V.luxG = W;
  const Wd = 20, Dp = 14, Hh = 4.2, marble = luxTex('marbre').clone(); marble.needsUpdate = true; marble.repeat.set(5, 3.5);
  const mFloor = new T.MeshPhysicalMaterial({ map: marble, roughness: .12, clearcoat: 1, clearcoatRoughness: .08 }), plaster = new T.MeshStandardMaterial({ color: 0xe9e2d6, roughness: .9 });
  const walnut = luxTex('noyer').clone(); walnut.needsUpdate = true; walnut.repeat.set(3, 1); const mWood = new T.MeshStandardMaterial({ map: walnut, roughness: .45 }), brass = new T.MeshStandardMaterial({ color: 0xc9a227, metalness: .95, roughness: .22 });
  const mBlack = new T.MeshStandardMaterial({ color: 0x141416, roughness: .35 }), velvet = new T.MeshStandardMaterial({ color: 0x1f3b33, roughness: 1 }), glassM = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .14, roughness: 0, transmission: 0, clearcoat: 1 });
  const box = (w, h, d, m, x, y, z, ry = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; W.add(o); return o };
  box(Wd, .05, Dp, mFloor, 0, -.025, 0); box(Wd, .05, Dp, plaster, 0, Hh, 0);
  box(Wd, Hh, .1, plaster, 0, Hh / 2, -Dp / 2); box(.1, Hh, Dp, plaster, -Wd / 2, Hh / 2, 0); box(.1, Hh, Dp, plaster, Wd / 2, Hh / 2, 0);
  // façade : vitrines en verre, montants laiton, porte au centre
  for (const x of [-6.5, 6.5]) box(7, Hh - .4, .04, glassM, x, Hh / 2 - .2, Dp / 2); box(Wd, .4, .12, mBlack, 0, Hh - .2, Dp / 2); for (const x of [-10, -3, -1.6, 1.6, 3, 10]) box(.08, Hh, .1, brass, x, Hh / 2, Dp / 2);
  // plafond à caissons lumineux + lustre
  const glow = new T.MeshBasicMaterial({ color: 0xfff1d6 }); for (const x of [-6, 0, 6]) for (const z of [-3.5, 1.5]) { box(4.4, .02, 3.2, glow, x, Hh - .03, z); box(4.6, .08, .06, brass, x, Hh - .08, z - 1.6); box(4.6, .08, .06, brass, x, Hh - .08, z + 1.6) }
  const ch = new T.Group(); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, d = new T.Mesh(new T.SphereGeometry(.05, 10, 8), new T.MeshStandardMaterial({ color: 0xfff5e0, emissive: 0xffd9a0, emissiveIntensity: 1.2 })); d.position.set(Math.cos(a) * .6, -(k % 2) * .18, Math.sin(a) * .6); ch.add(d) } const ring = new T.Mesh(new T.TorusGeometry(.6, .015, 8, 48), brass); ring.rotation.x = Math.PI / 2; ch.add(ring); ch.position.set(0, Hh - .7, 0); W.add(ch);
  for (const [x, z, i] of [[-6, -3, 10], [6, -3, 10], [-6, 2.5, 8], [6, 2.5, 8], [0, 0, 9]]) { const l = new T.PointLight(0xffe7c2, i, 14, 1.6); l.position.set(x, Hh - .4, z); W.add(l) }
  // mur du fond : boiserie noyer, niches rétroéclairées pour les sacs
  box(Wd - .4, Hh - .6, .06, mWood, 0, (Hh - .6) / 2 + .3, -Dp / 2 + .08);
  const bays = []; V.luxBays = bays; V.luxProds = [];
  // niche : fond lumineux, cadre en laiton, tablette, et le sac posé devant
  const backM = new T.MeshBasicMaterial({ color: 0xf3dcb4 });
  const niche = (x, y, p) => { box(1.4, .95, .02, backM, x, y, -Dp / 2 + .13); for (const [w, h, dx, dy] of [[1.5, .05, 0, .5], [1.5, .05, 0, -.5], [.05, 1.05, -.73, 0], [.05, 1.05, .73, 0]]) box(w, h, .4, brass, x + dx, y + dy, -Dp / 2 + .32); box(1.42, .03, .38, mBlack, x, y - .46, -Dp / 2 + .32);
    const b = bagMesh(p); b.position.set(x, y - .445, -Dp / 2 + .34); b.rotation.y = .3; W.add(b); const sp = new T.SpotLight(0xffe9c6, 4, 3, .5, .6, 1.5); sp.position.set(x, y + .45, -Dp / 2 + .7); sp.target = b; W.add(sp); V.luxProds.push(b) };
  ['bag1', 'bag2', 'bag3', 'bag4', 'bag5', 'bag6'].forEach((id, i) => niche(-5 + (i % 3) * 5, i < 3 ? 2.6 : 1.3, LUX_CAT.find(p => p.id === id)));
  bays.push({ x: -5, z: -5.2, f: [-5, -7], r: 1.9, name: 'Maroquinerie', prods: ['bag1', 'bag4'] }, { x: 0, z: -5.2, f: [0, -7], r: 1.9, name: 'Maroquinerie', prods: ['bag2', 'bag5'] }, { x: 5, z: -5.2, f: [5, -7], r: 1.9, name: 'Maroquinerie', prods: ['bag3', 'bag6'] });
  // îlot central vitré : montres sur coussins
  box(3.2, .9, 1.3, mWood, 0, .45, -.6); box(3.3, .04, 1.4, brass, 0, .92, -.6); box(3.2, .3, 1.3, glassM, 0, 1.09, -.6);
  ['w1', 'w2', 'w3', 'w4'].forEach((id, i) => { const cu = box(.22, .05, .22, new T.MeshStandardMaterial({ color: 0x1c1c22, roughness: 1 }), -1.15 + i * .77, .97, -.6); const w = watchMesh(LUX_CAT.find(p => p.id === id)); w.position.set(-1.15 + i * .77, 1.03, -.6); w.rotation.x = -1.1; w.scale.setScalar(1.6); W.add(w) });
  bays.push({ x: 0, z: .55, f: [0, -.6], r: 1.6, name: 'Horlogerie', prods: ['w1', 'w2', 'w3', 'w4'] }, { x: 0, z: -1.8, f: [0, -.6], r: 1.2, name: 'Horlogerie', prods: ['w1', 'w2', 'w3', 'w4'] });
  // mur gauche : chaussures de luxe sur étagères laiton flottantes
  for (const y of [.9, 1.5, 2.1]) box(.32, .03, 4.6, brass, -Wd / 2 + .3, y, -1);
  const LS = ['lx1', 'lx2', 'lx3', 'lx4', 'lx5', 'kz3'].map(prodOf), IT = []; [.9, 1.5, 2.1].forEach((y, r) => LS.forEach((p, i) => { if ((i + r) % 2) return; IT.push({ p, x: -Wd / 2 + .3, y: y + .016, z: -3 + i * .8, ry: -1.4, s: 1 }) })); shoeInstances(IT, W);
  bays.push({ x: -8.6, z: -1, f: [-9.7, -1], r: 2.2, name: 'Souliers & sneakers de luxe', prods: ['lx1', 'lx2', 'lx3', 'lx4', 'lx5', 'kz3'] });
  // mur droit : vêtements présentés face (vraies pièces 3D) sur cintres laiton
  box(.06, .06, 6, brass, Wd / 2 - .35, 2.25, -1); V.luxGarments = [];
  LUX_CAT.filter(p => p.k === 'vetement').forEach((p, i) => { const z = -3.6 + i * 1.05, h = hanger(); h.position.set(Wd / 2 - .35, 2.2, z); h.rotation.y = Math.PI / 2; W.add(h); V.luxGarments.push({ p, x: Wd / 2 - .38, y: 2.15, z }) });
  bays.push({ x: 8.6, z: -1, f: [9.7, -1], r: 2.2, name: 'Prêt-à-porter', prods: LUX_CAT.filter(p => p.k === 'vetement').map(p => p.id) });
  // salon d'attente : fauteuils en velours, table basse, tapis, plantes
  const rug = new T.Mesh(new T.PlaneGeometry(5, 3).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x6a5a48, roughness: 1 })); rug.position.set(5.5, .005, 3.4); W.add(rug);
  for (const [x, ry] of [[4.3, .5], [6.7, -.5]]) { const a = new T.Group(); const seat = new T.Mesh(rbox(.8, .22, .8, .08), velvet); seat.position.y = .32; a.add(seat); const back = new T.Mesh(rbox(.8, .6, .16, .07), velvet); back.position.set(0, .66, -.34); a.add(back); for (const s of [-1, 1]) { const arm = new T.Mesh(rbox(.14, .34, .8, .06), velvet); arm.position.set(s * .4, .5, 0); a.add(arm) } for (const s of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const leg = new T.Mesh(new T.CylinderGeometry(.018, .012, .22, 8), brass); leg.position.set(s[0] * .33, .11, s[1] * .33); a.add(leg) } a.position.set(x, 0, 3.2); a.rotation.y = ry; W.add(a) }
  const tb = new T.Mesh(new T.CylinderGeometry(.45, .45, .04, 40), new T.MeshPhysicalMaterial({ map: marble, roughness: .1, clearcoat: 1 })); tb.position.set(5.5, .42, 3.6); W.add(tb); const tf = new T.Mesh(new T.CylinderGeometry(.05, .2, .4, 16), brass); tf.position.set(5.5, .2, 3.6); W.add(tf);
  for (const [x, z] of [[-9.2, 6], [9.2, 6], [9.2, -6.3]]) { const pot = new T.Mesh(new T.CylinderGeometry(.32, .26, .6, 24), mBlack); pot.position.set(x, .3, z); W.add(pot); for (let k = 0; k < 7; k++) { const lf = new T.Mesh(new T.IcosahedronGeometry(.32, 1), new T.MeshStandardMaterial({ color: 0x3f6b3a, roughness: .9 })); lf.position.set(x + Math.cos(k) * .2, 1.1 + (k % 3) * .35, z + Math.sin(k * 2) * .2); lf.scale.set(1, .8, 1); W.add(lf) } const tr = new T.Mesh(new T.CylinderGeometry(.03, .05, 1.1, 8), new T.MeshStandardMaterial({ color: 0x5a3d26 })); tr.position.set(x, .9, z); W.add(tr) }
  // caisse : comptoir marbre et laiton
  box(2.6, 1, .8, new T.MeshPhysicalMaterial({ map: marble, roughness: .15, clearcoat: 1 }), -5.5, .5, 3.6); box(2.7, .04, .9, brass, -5.5, 1.02, 3.6); const tpe = box(.12, .02, .18, mBlack, -5, 1.05, 3.5);
  // podiums des mannequins (vitrine + allée centrale)
  for (const [x, z] of [[-6.5, 5.6], [-4.5, 5.6], [6.5, 5.6], [0, 3]]) { const pd = new T.Mesh(new T.CylinderGeometry(.55, .55, .12, 40), mBlack); pd.position.set(x, .06, z); W.add(pd); const ri = new T.Mesh(new T.TorusGeometry(.55, .012, 6, 48), brass); ri.rotation.x = Math.PI / 2; ri.position.set(x, .12, z); W.add(ri) }
  bays.push({ x: -5.5, z: 4.3, f: [-5.5, 5.6], r: 1.4, name: 'Vitrine — tenues complètes', prods: ['g1', 'g6', 'g2'] }, { x: 0, z: 1.9, f: [0, 3], r: 1.2, name: 'Silhouette du moment', prods: ['g3', 'lx4'] });
  V.luxSolids = [{ x0: -1.6, x1: 1.6, z0: -1.25, z1: .05 }, { x0: -6.8, x1: -4.2, z0: 3.2, z1: 4 }, { x0: -Wd / 2, x1: -Wd / 2 + .45, z0: -3.5, z1: 1.5 }, { x0: Wd / 2 - .55, x1: Wd / 2, z0: -4.2, z1: 2.4 }, { x0: 3.8, x1: 7.2, z0: 2.7, z1: 4.1 },
    ...[[-6.5, 5.6], [-4.5, 5.6], [6.5, 5.6], [0, 3]].map(([x, z]) => ({ x0: x - .6, x1: x + .6, z0: z - .6, z1: z + .6 })), { x0: -Wd / 2, x1: Wd / 2, z0: -Dp / 2, z1: -Dp / 2 + .55 }];
  V.luxSpots = [{ x: 0, z: 6.3, r: 1.2, kind: 'lx', a: 'sortir', name: 'Sortie', ic: '🚪 Sortir' }, { x: -5.5, z: 2.6, r: 1.3, kind: 'lx', a: 'caisse', name: 'Caisse · Bernard', ic: '💳 Caisse' }];
}
async function luxPeople() {
  if (V.luxPeopleDone) return; V.luxPeopleDone = true; const W = V.luxG;
  // mannequins habillés (tenues recolorées dans les tons de la maison)
  const M = [['client_moussa', [[/hooded/, '#121214'], [/jeans/, '#1f2b45'], [/sneaker/, '#f2efe8']], -6.5, 5.6, 0xf2efe9], ['karim', [[/polo/, '#16233f'], [/trousers/, '#c8b48f'], [/tennis/, '#f4f2ea']], -4.5, 5.6, 0x1b1b1d], ['client_mei', [[/fisherman|sweater/, '#b88a5a'], [/jeans/, '#151517'], [/sneaker/, '#151517']], 6.5, 5.6, 0xf2efe9], ['client_theo', [[/tshirt|t-shirt/, '#f2efe8'], [/cargo/, '#3d4a35'], [/running/, '#151517']], 0, 3, 0x1b1b1d]];
  for (const [id, cols, x, z, skin] of M) { try { const P = await mannequin(id, cols, skin); P.g.position.set(x, .12, z); P.g.rotation.y = z > 5 ? Math.PI : 0; W.add(P.g) } catch (e) { console.warn(e) } }
  // vêtements exposés : vraies pièces 3D
  for (const it of V.luxGarments) { try { const g = await garmentMesh(it.p); g.position.set(it.x, it.y, it.z); g.rotation.y = -Math.PI / 2; W.add(g) } catch (e) { console.warn(e) } }
  // personnel : Bernard (directeur) et Mei (conseillère), en tenue noire
  V.luxNpcs = [];
  for (const [id, role, name, x, z, ry] of [['client_bernard', 'caissier', '🎩 Bernard · directeur', -5.5, 2.9 + .3, Math.PI], ['client_mei', 'conseil', '💎 Mei · conseillère', 2.5, -2.6, 0]]) {
    try { const P = await makePerso(id); P.root.traverse(o => { if (o.isMesh && !/body|eye|hair|bob|short|lash|brow|nails|lips|ears|nipple|low-poly/i.test(o.name + o.material.name)) { o.material = o.material.clone(); o.material.map = null; o.material.color.set(0x161618); o.material.roughness = .7 } });
      const t = label(name, '#e8d29a'); t.visible = false; t.position.y = 2.3; P.g.add(t); P.g.position.set(x, 0, z); P.g.rotation.y = ry; W.add(P.g); V.luxNpcs.push({ P, role, name }) } catch (e) { console.warn(e) }
  }
}
async function enterLux(s) {
  { const t = V.save.cal.t; if (t < 600 || t >= 1200) return toastV(`🌙 LOUIS VUITTON est fermée (10h – 20h, il est ${hm(t)})`) }
  closePanel(); toastV('💎 LOUIS VUITTON…'); luxRoom(); V.luxCart = V.luxCart || []; V.luxOut = { x: s.x, z: s.z + 1.2 };
  V.room = { id: 'lux', o: LX, b: [-9.4, 9.4, -6.3, 6.6], cam: [-9.8, 9.8, -6.8, 6.85], cy: 3.9, spots: V.luxSpots, solids: V.luxSolids, name: '💎 LOUIS VUITTON' };
  V.inside = true; V.me.g.position.set(LX.x, 0, LX.z + 5.9); V.me.g.rotation.y = Math.PI; V.yaw = Math.PI; V.cam.position.set(LX.x, 2.4, LX.z + 6.8); V.r.toneMappingExposure = .8;
  if (!V.lo) await luxPeople();
  setTimeout(() => toastV('Bernard : « Bienvenue à la Louis Vuitton, monsieur. Prenez votre temps. »'), 300);
}
function exitLux() { endLook(); V.inside = false; V.room = null; V.r.toneMappingExposure = 1; V.me.g.position.set(V.luxOut.x, 0, V.luxOut.z); V.yaw = 0; if (V.luxCart.length) { toastV('Le panier est resté à la caisse'); V.luxCart = [] } }
function luxMenu(bay) {
  const me = V.me.g.position; V.me.g.rotation.y = Math.atan2(LX.x + bay.f[0] - me.x, LX.z + bay.f[1] - me.z); const it = V.save.items;
  const sw = P => P.k === 'montre' ? `radial-gradient(circle,${P.a} 0 45%,${P.c} 46%)` : P.mono ? 'repeating-linear-gradient(45deg,#4a2f1d 0 8px,#c8a96a 8px 10px)' : `linear-gradient(135deg,${P.col || P.c} 0 70%,${P.a || '#c9a227'} 70%)`;
  panel(`<h2>💎 ${bay.name}</h2><p>Louis Vuitton · pièces examinables, à acheter en caisse.</p><div class="grid">${bay.prods.map(id => { const P = luxOf(id); return `<button class="it" data-v="${id}"><div style="height:44px;border-radius:10px;margin-bottom:6px;background:${sw(P)}"></div>${P.b ? P.b + ' ' : ''}${P.n}<br><small>${it.includes((P.k ? 'lx:' : 'sh:') + P.id) ? 'À toi ✓' : V.luxCart.includes(P.id) ? 'Dans le panier' : eur(P.p)}</small></button>` }).join('')}</div><button class="big sec" data-v="x">Continuer la visite</button>`,
    v => { if (v === 'x') return closePanel(); luxCloseUp(luxOf(v)) });
}
async function luxCloseUp(P) {
  closePanel(); if (!P.k) { V.luxFromShoe = true } const it = V.save.items, key = (P.k ? 'lx:' : 'sh:') + P.id, mine = it.includes(key);
  panel(`<h2>${P.b ? P.b + ' · ' : 'Louis Vuitton · '}${P.n}</h2><p>${{ sac: '👜 Maroquinerie', montre: '⌚ Horlogerie', vetement: '🧥 Prêt-à-porter' }[P.k] || '👞 Souliers'}<br>${P.d}</p><p style="font-size:20px;margin:4px 0"><b>${eur(P.p)}</b></p>
    ${P.k === 'vetement' ? `<div class="row">${['S', 'M', 'L', 'XL'].map(t => `<button class="btn ${(V.save.taille || 'M') === t ? 'on' : ''}" data-v="t:${t}">${t}</button>`).join('')}</div>` : ''}
    ${mine ? '<p>✅ Déjà dans ton dressing.</p>' : `<button class="big" data-v="cart">${V.luxCart.includes(P.id) ? '✓ Dans le panier' : '🛍️ Ajouter au panier'}</button>`}<button class="big sec" data-v="x">↩️ Reposer</button>`,
    v => { if (v.startsWith('t:')) { V.save.taille = v.slice(2); save(); return luxCloseUp(P) } if (v === 'cart' && !V.luxCart.includes(P.id)) { V.luxCart.push(P.id); toastV('🛍️ Ajouté · Bernard vous attend en caisse') } closePanel() });
  const pe = V.panelEl; pe.style.background = 'linear-gradient(0deg,rgba(3,6,14,.92) 0,rgba(3,6,14,.55) 45%,transparent 65%)'; pe.style.alignItems = 'flex-end'; const c = pe.querySelector('.card'); c.style.maxHeight = 'none'; c.style.overflow = 'visible'; c.style.padding = '12px 16px';
  if (!V.lookS) closeUpScene(); V.lookC.aspect = innerWidth / innerHeight; V.lookC.updateProjectionMatrix();
  let o = P.k === 'sac' ? bagMesh(P) : P.k === 'montre' ? watchMesh(P) : P.k === 'vetement' ? await garmentMesh(P) : shoeClone(P), d = .95, y = -.16;
  const G = new T.Group(); G.add(o);
  if (P.k === 'sac') { o.position.y = -.2; d = 1.7 } else if (P.k === 'montre') { o.scale.setScalar(2.3); o.rotation.x = -.35 } else if (P.k === 'vetement') { const h = o.userData.h || .6; o.position.y = h * .5 - .05; d = 3.1; y = -.42 } else o.position.y = -.07;
  V.lookC.position.set(0, .14, d); V.lookC.lookAt(0, y, 0); V.lookS.add(G); V.look = { o: G }; V.me.g.visible = false;
}
function closeUpScene() { const S2 = new T.Scene(); S2.add(new T.HemisphereLight(0xffffff, 0x6d6a64, 1.3)); const d = new T.DirectionalLight(0xffffff, 2.6); d.position.set(.5, 1, .8); S2.add(d); const d2 = new T.DirectionalLight(0xffe6c8, 1.2); d2.position.set(-1, .4, -.6); S2.add(d2); V.lookS = S2; V.lookC = new T.PerspectiveCamera(32, innerWidth / innerHeight, .01, 10) }
function luxCheckout() {
  if (!V.luxCart.length) return panel(`<h2>💳 Caisse · Bernard</h2><p>« Je reste à votre disposition. Choisissez une pièce, je m'occupe du reste. »</p><button class="big" data-v="x">Merci</button>`, () => closePanel());
  const items = V.luxCart.map(luxOf), tot = items.reduce((s, p) => s + p.p, 0);
  panel(`<h2>💳 Caisse · Bernard</h2><p>« Excellent choix. Souhaitez-vous un paquet cadeau ? »</p>${items.map((p, i) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid #ffffff14"><span>${p.b ? p.b + ' ' : ''}${p.n}${p.k === 'vetement' ? ' · T.' + (V.save.taille || 'M') : ''}</span><span><b>${eur(p.p)}</b> <button class="btn" data-v="rm:${i}">✕</button></span></div>`).join('')}
    <p style="font-size:18px">Total : <b>${eur(tot)}</b> · Sur ton compte : ${eur(V.save.money)}</p><button class="big" data-v="pay">💳 Régler</button><button class="big sec" data-v="x">Pas maintenant</button>`, v => {
    if (v === 'x') return closePanel(); if (v.startsWith('rm:')) { V.luxCart.splice(+v.slice(3), 1); return luxCheckout() }
    if (v === 'pay') { if (!pay(tot, 'luxe')) return; items.forEach(p => { const k = (p.k ? 'lx:' : 'sh:') + p.id; if (!V.save.items.includes(k)) V.save.items.push(k) }); V.luxCart = []; save(); closePanel();
      const sh = items.filter(p => !p.k); toastV(`🛍️ ${items.length} pièce${items.length > 1 ? 's' : ''} rangée${items.length > 1 ? 's' : ''} dans ton dressing · ${eur(tot)}`); if (sh.length) { V.save.av.shoeId = sh[0].id; save(); rebuildMe(); net.sendLook() } }
  });
}
function luxAdvisor() {
  panel(`<h2>💎 Mei · conseillère</h2><p>« Pour un footballeur, je conseille une pièce forte et intemporelle. Puis-je vous montrer ? »</p><div class="grid">${['w1', 'bag5', 'g1', 'lx4'].map(id => { const P = luxOf(id); return `<button class="it" data-v="${id}">${P.n}<br><small>${eur(P.p)}</small></button>` }).join('')}</div><button class="big sec" data-v="x">Merci, je regarde</button>`, v => { if (v === 'x') return closePanel(); luxCloseUp(luxOf(v)) });
}
// ---------------------------------------------------------------- restos : manger reprend de la forme
const MENUS = { boulangerie: [['🥐 Croissant', 1.4, 4], ['🥖 Sandwich jambon-beurre', 4.9, 8], ['🍰 Éclair au chocolat', 3.2, 3]], fastfood: [['🍔 Burger + frites', 11.9, 9], ['🥤 Menu XL', 14.5, 10], ['🥗 Salade poulet', 9.5, 12]],
  pizzeria: [['🍕 Margherita', 10, 10], ['🍕 Quatre fromages', 13, 10], ['🍝 Pâtes carbonara', 12, 12]], supermarche: [['🍌 Fruits & légumes', 18, 14], ['🥩 Courses de la semaine', 85, 20], ['🧃 Boissons pour les potes', 25, 6]] };
function food(kind) {
  const M = MENUS[kind];
  panel(`<h2>🍽️ ${{ boulangerie: 'Boulangerie', fastfood: 'Burger House', pizzeria: 'Pizzeria Napoli', supermarche: 'Supermarché' }[kind]}</h2><p>Forme actuelle : <b>${V.save.forme}%</b> · Un footballeur doit bien manger 😉</p>
    <div class="grid">${M.map(([n, p, f], i) => `<button class="it" data-v="${i}">${n}<br><small>${p.toFixed(2).replace('.', ',')} € · forme +${f}</small></button>`).join('')}</div><button class="big sec" data-v="x">Sortir</button>`,
    v => { if (v === 'x') return closePanel(); const [n, p, f] = M[+v]; if (!pay(p, 'resto')) return; V.save.forme = Math.min(100, V.save.forme + f); save(); toastV(n + ' 😋 forme +' + f + ' %'); food(kind) });
}
// ---------------------------------------------------------------- piloter le jet privé
function startFlight() {
  closePanel(); if (V.driving) exitCar(); V.inside = false;
  const o = V.jetObj, A = V.realR && V.realR.C.airport, sx = A ? A.x - 120 : o.position.x, sz = A ? A.z + 245 : o.position.z; V.fly = { o, x: sx, y: 1.2, z: sz, yaw: Math.PI / 2, pitch: 0, roll: 0, v: 0 }; V.yaw = Math.PI;
  V.me.g.visible = false; V.root.querySelector('.run').textContent = 'GAZ';
  toastV('✈️ Tu es en bout de piste · maintiens GAZ pour accélérer et décoller · joystick ↓ pour monter, ↑ pour piquer, ←→ pour virer');
}
function stopFlight(crash) {
  const F = V.fly; V.fly = null; V.me.g.visible = true; V.root.querySelector('.run').textContent = 'SPRINT';
  F.o.position.set(V.jet.x, 0, V.jet.z); F.o.rotation.set(0, Math.PI / 2, 0); V.me.g.position.set(V.jet.x + 8, 0, V.jet.z); V.root.querySelector('.vspeed').textContent = '';
  if (crash) toastV('💥 Crash ! Le jet est réparé et ramené au hangar');
}
function flight(dt) {
  const F = V.fly, J = V.joy, gas = V.running || V.keys.ShiftLeft;
  F.v += ((gas ? 85 : 25) - F.v) * dt * (gas ? .25 : .08); if (F.y < 1.3 && !gas) F.v *= Math.pow(.6, dt);
  const air = F.y > 1.3 || F.v > 42;
  const pitchIn = -(J.z + ((V.keys.ArrowUp || V.keys.KeyW || V.keys.KeyZ ? 1 : 0) - (V.keys.ArrowDown || V.keys.KeyS ? 1 : 0))), rollIn = -J.x + ((V.keys.ArrowRight || V.keys.KeyD ? 1 : 0) - (V.keys.ArrowLeft || V.keys.KeyA || V.keys.KeyQ ? 1 : 0));
  if (air) { F.pitch += (pitchIn * .5 - F.pitch) * dt * 1.6; F.roll += (rollIn * .8 - F.roll) * dt * 2 } else { F.pitch = Math.max(0, F.pitch * .9); F.roll *= .8; F.yaw -= rollIn * dt * .6 }
  F.yaw -= F.roll * dt * .9;
  const lift = F.v > 42 ? 0 : (42 - F.v) * .25;
  const vx = Math.cos(F.yaw) * Math.cos(F.pitch) * F.v, vy = Math.sin(F.pitch) * F.v - lift, vz = -Math.sin(F.yaw) * Math.cos(F.pitch) * F.v;
  F.x += vx * dt; F.z += vz * dt; F.y = Math.max(1.2, F.y + vy * dt);
  if (F.y <= 1.21 && vy < -14) return stopFlight(true);
  if (Math.abs(F.x) > 2500 || Math.abs(F.z) > 2500) { F.yaw += Math.PI; toastV('↩️ Demi-tour : limite de la zone') }
  F.o.position.set(F.x, F.y - 1.2, F.z); F.o.rotation.set(0, 0, 0); F.o.rotation.order = 'YZX'; F.o.rotation.y = F.yaw; F.o.rotation.z = F.pitch; F.o.rotation.x = F.roll;
  V.me.g.position.set(F.x, F.y - 1.2, F.z);
  V.root.querySelector('.vspeed').textContent = Math.round(F.v * 3.6) + ' km/h · ' + Math.round(F.y) + ' m';
}
function flightMenu() {
  const F = V.fly; if (!F) return;
  panel(`<h2>✈️ Jet privé</h2><p>Altitude ${Math.round(F.y)} m · ${Math.round(F.v * 3.6)} km/h</p><div class="grid">${CITIES.filter(c => c.id !== V.save.city).map(c => `<button class="it" data-v="${c.id}">🛬 Voler vers ${c.n}</button>`).join('')}</div>
    <button class="big" data-v="land">🛬 Atterrir ici (retour au hangar)</button><button class="big sec" data-v="x">Continuer à voler</button>`,
    v => { closePanel(); if (v === 'x') return; stopFlight(false); if (v !== 'land') travel(CITIES.find(c => c.id === v), 'avion') });
}
// ---------------------------------------------------------------- voitures
function carShop() {
  const own = V.save.cars;
  panel(`<h2>🚗 Concession · Mercedes, BMW, Porsche, Ferrari, Lamborghini…</h2><p>Choisis ta voiture et sa couleur. ${V.save.unlimited ? 'Budget illimité 😎' : 'Solde : ' + eur(V.save.money)}</p>
    <div class="grid">${CARS_SHOP.map(c => { const o = own.find(x => x.id === c.id); return `<button class="it ${V.save.car === c.id ? 'on' : ''}" data-v="buy:${c.id}">🚗 ${c.n}<br><small>${o ? (V.save.car === c.id ? 'Ta voiture ✓' : 'À toi — la prendre') : c.p.toLocaleString('fr-FR') + ' €'}</small><br><small>${Math.round(c.vmax * 3.6)} km/h max</small></button>` }).join('')}</div>
    ${V.save.car ? `<b>Couleur de ta ${CARS_SHOP.find(c => c.id === V.save.car).n}</b><div class="row">${CAR_COLS.map(([n, c]) => `<button class="sw" data-v="col:${c}" title="${n}" style="background:#${c.toString(16).padStart(6, '0')}"></button>`).join('')}</div>` : ''}
    <button class="big" data-v="drive">🔑 Monter dans ma voiture</button><button class="big sec" data-v="x">Sortir</button>`,
    v => {
      if (v === 'x') return closePanel();
      if (v === 'drive') { closePanel(); if (!V.save.car) return toastV('Achète d\'abord une voiture'); callCar(true); return }
      if (v.startsWith('col:')) { const o = own.find(x => x.id === V.save.car); o.col = +v.slice(4); save(); if (V.car) spawnCar(); return carShop() }
      const id = v.slice(4), c = CARS_SHOP.find(x => x.id === id);
      if (!own.find(x => x.id === id)) { if (!pay(c.p, 'voiture')) return; own.push({ id, col: c.col }); toastV(c.n + ' achetée 🔑') }
      V.save.car = id; save(); carShop();
    });
}
function carMesh(id, col) {
  const c = CARS_SHOP.find(x => x.id === id), tpl = ASSETS[c.m], g = tpl.clone(true);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; if (o.material.name === 'carrosserie') { o.material = o.material.clone(); o.material.color.set(col) } } }); return g;
}
function spawnCar(near) {
  const o = V.save.cars.find(x => x.id === V.save.car); if (!o) return;
  const old = V.car; if (old) V.S.remove(old.g);
  const g = carMesh(o.id, o.col), p = V.me.g.position;
  const st = old && !near ? { x: old.x, z: old.z, yaw: old.yaw } : roadNear(p.x, p.z);
  V.car = { g, id: o.id, spec: CARS_SHOP.find(x => x.id === o.id), x: st.x, z: st.z, yaw: st.yaw, v: 0, steer: 0 }; V.S.add(g); syncCar();
}
function roadNear(x, z) { // point de chaussée le plus proche, voiture dans le sens de la route
  if (V.real) { const q = realRoadNear(V.real, x, z); const s = q.r ? q.r.half * .45 : 2; return { x: q.x + Math.sin(q.yaw) * s, z: q.z + Math.cos(q.yaw) * s, yaw: q.yaw } }
  const k = Math.round((x + HALF - ROAD / 2) / (BLOCK + ROAD)), l = Math.round((z + HALF - ROAD / 2) / (BLOCK + ROAD));
  const cx = -HALF + ROAD / 2 + Math.max(0, Math.min(N, k)) * (BLOCK + ROAD), cz = -HALF + ROAD / 2 + Math.max(0, Math.min(N, l)) * (BLOCK + ROAD);
  return Math.abs(x - cx) < Math.abs(z - cz) ? { x: cx + 2.4, z, yaw: Math.PI / 2 } : { x, z: cz + 2.4, yaw: 0 };
}
function callCar(enter) { spawnCar(true); toastV('🚗 Ta voiture est garée à côté de toi'); if (enter) setTimeout(() => enterCar(), 300) }
function syncCar() { const c = V.car; c.g.position.set(c.x, 0, c.z); c.g.rotation.y = c.yaw }
function enterCar() { if (!V.car) return; V.driving = true; V.me.g.visible = false; V.root.querySelector('.run').style.display = 'none'; V.root.querySelector('.vped').style.display = innerWidth <= 600 ? 'grid' : 'flex'; V.root.querySelector('.vsteer').style.display = 'flex'; V.root.querySelector('.joy').style.display = 'none'; toastV('🚗 ◀ ▶ pour tourner · GAZ pour avancer · FREIN (reste appuyé pour reculer) · 🅿️ pour se garer tout seul') }
function exitCar(force) { if (!force && V.room && V.room.id === 'autoroute') return toastV('🛣️ On ne descend pas sur l\'autoroute !'); const c = V.car; V.driving = false; c.v = 0; V.me.g.visible = true; V.me.g.position.set(c.x + Math.cos(c.yaw) * 0 - Math.sin(c.yaw) * -1.8, 0, c.z + Math.sin(c.yaw) * 1.8); collide(V.me.g.position); V.root.querySelector('.run').style.display = ''; V.root.querySelector('.vped').style.display = 'none'; V.root.querySelector('.vsteer').style.display = 'none'; V.root.querySelector('.joy').style.display = ''; V.gas = V.brk = V.stL = V.stR = false; V.parking = null }
function drive(dt) {
  const c = V.car, sp = c.spec, J = V.joy, ky = (V.keys.ArrowUp || V.keys.KeyW || V.keys.KeyZ ? 1 : 0) - (V.keys.ArrowDown || V.keys.KeyS ? 1 : 0), kx = (V.keys.ArrowRight || V.keys.KeyD ? 1 : 0) - (V.keys.ArrowLeft || V.keys.KeyA || V.keys.KeyQ ? 1 : 0);
  const ped = V.gas || V.brk, thr = ped ? (V.gas ? 1 : (c.v < .6 ? -1 : 0)) : Math.max(-1, Math.min(1, J.z + ky)), st = Math.max(-1, Math.min(1, -J.x + kx + (V.stL ? -1 : 0) + (V.stR ? 1 : 0))), brake = V.running || (V.brk && c.v > .6);
  if (brake) c.v *= Math.pow(.05, dt);
  else if (thr > 0) c.v += thr * sp.acc * dt * (c.v < 0 ? 2.2 : 1);
  else if (thr < 0) c.v += thr * (c.v > 0 ? 14 : 4) * dt;
  c.v -= c.v * (.18 + Math.abs(c.v) * .004) * dt; c.v = Math.max(-8, Math.min(sp.vmax, c.v)); if (Math.abs(c.v) < .05 && !thr) c.v = 0;
  c.steer += (st - c.steer) * Math.min(1, dt * 6);
  const turn = c.steer * Math.min(1, Math.abs(c.v) / 6) * (1.9 - Math.min(1, Math.abs(c.v) / 40) * .9) * Math.sign(c.v || 1);
  c.yaw -= turn * dt;
  const nx = c.x + Math.cos(c.yaw) * c.v * dt, nz = c.z - Math.sin(c.yaw) * c.v * dt;
  const pt = { x: nx, z: nz }; collide(pt, { x: c.x, z: c.z }, 1.1); if (Math.abs(pt.x - nx) > .001 || Math.abs(pt.z - nz) > .001) { c.v *= -.3; buzz(40) } else { c.x = nx; c.z = nz }
  syncCar(); V.me.g.position.set(c.x, 0, c.z); V.speed = 0;
  V.root.querySelector('.vspeed').textContent = Math.round(Math.abs(c.v) * 3.6) + ' km/h';
}
// 🅿️ se garer tout seul : la voiture se range le long du trottoir le plus proche, dans le sens de la rue, puis tu descends
function autoPark() {
  const c = V.car; if (!c || !V.driving) return;
  let tx, tz, ty;
  if (V.real) { const q = realRoadNear(V.real, c.x, c.z); const off = q.r ? q.r.half - 1.1 : 2.5, nx = Math.sin(q.yaw), nz = Math.cos(q.yaw); tx = q.x + nx * off; tz = q.z + nz * off; ty = q.yaw }
  else { const q = roadNear(c.x, c.z); tx = q.x; tz = q.z; ty = q.yaw }
  const fwd = Math.cos(ty - c.yaw) < 0 ? Math.PI : 0; ty += fwd;   // garde le sens où tu roulais
  V.parking = { x0: c.x, z0: c.z, y0: c.yaw, x1: tx, z1: tz, y1: c.yaw + Math.atan2(Math.sin(ty - c.yaw), Math.cos(ty - c.yaw)), t: 0 };
  c.v = 0; toastV('🅿️ Je me gare…');
}
function parkTick(dt) { const P = V.parking, c = V.car; if (!P || !c) return; P.t = Math.min(1, P.t + dt / 1.6); const e = P.t * P.t * (3 - 2 * P.t);
  c.x = P.x0 + (P.x1 - P.x0) * e; c.z = P.z0 + (P.z1 - P.z0) * e; c.yaw = P.y0 + (P.y1 - P.y0) * e; c.v = 0; syncCar(); V.me.g.position.set(c.x, 0, c.z);
  if (P.t >= 1) { V.parking = null; V.save.carPos = { x: c.x, z: c.z, yaw: c.yaw }; save(); exitCar(); toastV('🅿️ Garée ! Elle t\'attend ici') } }
function buzz(ms) { try { navigator.vibrate && navigator.vibrate(ms) } catch (e) {} }
// ---------------------------------------------------------------- GPS
const nodeXY = (k, l) => [-HALF + ROAD / 2 + k * (BLOCK + ROAD), -HALF + ROAD / 2 + l * (BLOCK + ROAD)];
function gpsMenu() {
  if (V.inside && V.room && V.room.id === 'mall' && V.MALL) return V.MALL.plan();
  const D = [['🏟️ Stade', s => s.kind === 'club'], ['🏠 Ma maison', s => s.kind === 'house' && s.house === V.save.home], ['🏃 Entraînement', s => s.kind === 'train'], ['🚆 Gare', s => s.kind === 'travel' && s.mode === 'train'], ['✈️ Aéroport', s => s.kind === 'travel' && s.mode === 'avion'],
    ['🛍️ Centre commercial', s => s.kind === 'mallEnter'], ['🚗 Concession', s => s.kind === 'cars'], ['🍽️ Restos', s => s.kind === 'food'], ['✈️ Jet privé', s => s.kind === 'pilot'], ['📱 Apple Store', s => s.shop === 'apple'], ['👕 Intersport (maillots)', s => s.shop === 'maillots'], ['👟 Foot Locker', s => s.shop === 'chaussures'], ['💎 Louis Vuitton', s => s.shop === 'luxe'], ['🏀 City stade', s => s.fmt === 'city'], ['🏖️ Plage', s => s.fmt === 'plage']];
  const L = D.map((d, i) => [d, i]).filter(([d]) => V.spots.some(d[1]));
  panel(`<h2>🧭 Où veux-tu aller ?</h2><p><b>⚡ Téléportation</b> : tu y es tout de suite. <b>🧭 GPS</b> : le tracé s'affiche sur la route.</p>
    <div class="grid">${L.map(([[n], i]) => `<button class="it" data-v="tp:${i}">⚡ ${n}</button>`).join('')}</div>
    <h3 style="margin:14px 0 6px">🧭 Guidage GPS</h3><div class="grid">${L.map(([[n], i]) => `<button class="it" data-v="${i}">${n}</button>`).join('')}</div>${V.gps ? '<button class="big sec" data-v="stop">Arrêter le guidage</button>' : ''}<button class="big sec" data-v="x">Fermer</button>`,
    v => { closePanel(); if (v === 'x') return; if (v === 'stop') return gpsStop();
      if (v.startsWith('tp:')) { const d = D[+v.slice(3)], sp = V.spots.find(d[1]); if (sp) teleport(sp, d[0]); return }
      const sp = V.spots.find(D[+v][1]); if (sp) gpsStart(sp, D[+v][0]) });
}
// ⚡ téléportation : on apparaît devant le lieu choisi (à pied ; la voiture reste où elle est)
function teleport(sp, name) {
  if (V.inside) { if (V.room && V.room.id === 'autoroute') return toastV('🛣️ Sors d\'abord de l\'autoroute'); forceOut() } if (V.taxi) taxiEnd(false);
  if (V.driving) exitCar(); gpsStop(); V.fly = null;
  const p = V.me.g.position; let x = sp.x, z = sp.z + 3; if (V.real) { const q = { x, z }; collideReal(V.real, q); x = q.x; z = q.z }
  p.set(x, 0, z); V.yaw = Math.PI; V.cam.position.set(x, 5, z + 9); advance(5, true); toastV('⚡ ' + name);
}
function gpsStart(sp, name) { gpsStop(); V.gps = { sp, name, t: 0 }; gpsRoute(); toastV('🧭 Guidage vers ' + name) }
function gpsStop() { if (V.gps && V.gps.line) V.S.remove(V.gps.line); V.gps = null; V.root.querySelector('.vgps').style.display = 'none' }
function nearestNode(x, z) { let best = null, bd = 1e9; for (let k = 0; k <= N; k++) for (let l = 0; l <= N; l++) { const [nx, nz] = nodeXY(k, l), d = Math.hypot(nx - x, nz - z); if (d < bd) { bd = d; best = [k, l] } } return best }
// point de la chaussée le plus proche (axe de la route) + le carrefour le plus proche SUR cette route
function onRoad(x, z) {
  const S = BLOCK + ROAD, fk = (x + HALF - ROAD / 2) / S, fl = (z + HALF - ROAD / 2) / S, cl = v => Math.max(0, Math.min(N, v)), cands = [];
  for (const k of new Set([cl(Math.floor(fk)), cl(Math.ceil(fk))])) { const cx = nodeXY(k, 0)[0], zz = Math.max(nodeXY(0, 0)[1], Math.min(nodeXY(0, N)[1], z)); cands.push({ p: [cx, zz], node: [k, cl(Math.round((zz + HALF - ROAD / 2) / S))] }) }
  for (const l of new Set([cl(Math.floor(fl)), cl(Math.ceil(fl))])) { const cz = nodeXY(0, l)[1], xx = Math.max(nodeXY(0, 0)[0], Math.min(nodeXY(N, 0)[0], x)); cands.push({ p: [xx, cz], node: [cl(Math.round((xx + HALF - ROAD / 2) / S)), l] }) }
  const blocked = c => { const [x1, z1] = c.p, L = Math.hypot(x1 - x, z1 - z); for (let t = 1; t < L; t += .8) { const px = x + (x1 - x) * t / L, pz = z + (z1 - z) * t / L; if (V.solids.some(b => px > b.x0 && px < b.x1 && pz > b.z0 && pz < b.z1)) return true } return false };
  cands.forEach(c => { c.d = Math.hypot(c.p[0] - x, c.p[1] - z) + (blocked(c) ? 1e4 : 0) }); cands.sort((a, b) => a.d - b.d); return cands[0];
}
function gpsRoute() {
  if (V.real) { const G = V.gps, p = V.me.g.position; G.pts = realRoute(V.real, p.x, p.z, G.sp.x, G.sp.z, !!V.driving); return gpsDraw(G) }
  const G = V.gps, p = V.me.g.position, A = onRoad(p.x, p.z), B = onRoad(G.sp.x, G.sp.z), a = A.node, b = B.node;
  const pts = [[p.x, p.z], A.p]; let [k, l] = a; pts.push(nodeXY(k, l));
  const dx = Math.sign(b[0] - k), dz = Math.sign(b[1] - l), xFirst = Math.abs(b[0] - k) >= Math.abs(b[1] - l);
  const stepX = () => { while (k !== b[0]) { k += dx; pts.push(nodeXY(k, l)) } }, stepZ = () => { while (l !== b[1]) { l += dz; pts.push(nodeXY(k, l)) } };
  if (xFirst) { stepX(); stepZ() } else { stepZ(); stepX() }
  pts.push(B.p);
  pts.push([G.sp.x, G.sp.z]); G.pts = pts; gpsDraw(G);
}
function gpsDraw(G) { const pts = G.pts;
  if (G.line) V.S.remove(G.line);
  const grp = new T.Group(), mat = new T.MeshBasicMaterial({ color: 0x22d3ff, transparent: true, opacity: .85, depthWrite: false });
  for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0); if (L < .1) continue; const m = new T.Mesh(new T.PlaneGeometry(L + 1, 1.1).rotateX(-Math.PI / 2), mat); m.position.set((x0 + x1) / 2, .07, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); grp.add(m);
    for (let t = 2; t < L; t += 5) { const ch = new T.Mesh(new T.ConeGeometry(.45, 1.1, 3).rotateZ(-Math.PI / 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff })); ch.position.set(x0 + (x1 - x0) * t / L, .12, z0 + (z1 - z0) * t / L); ch.rotation.y = -Math.atan2(z1 - z0, x1 - x0); grp.add(ch) } }
  V.S.add(grp); G.line = grp; V.root.querySelector('.vgps').style.display = 'block';
}
function gpsTick(dt) {
  const G = V.gps; if (!G) return; const box = V.root.querySelector('.vgps'); if (V.inside) { box.style.display = 'none'; return } box.style.display = 'block'; const p = V.me.g.position, pts = G.pts;
  const dEnd = Math.hypot(G.sp.x - p.x, G.sp.z - p.z); if (dEnd < Math.max(9, (G.sp.r || 0) + 5)) { toastV('🏁 Tu es arrivé : ' + G.name); gpsStop(); return }
  // segment le plus proche : si on s'éloigne trop, on recalcule
  let best = 1e9, bi = 0; for (let i = 0; i < pts.length - 1; i++) { const d = segDist(p.x, p.z, pts[i], pts[i + 1]); if (d < best) { best = d; bi = i } }
  G.t += dt; if (best > 10 && G.t > 1) { G.t = 0; gpsRoute(); return }
  let rest = Math.hypot(pts[bi + 1][0] - p.x, pts[bi + 1][1] - p.z); for (let i = bi + 1; i < pts.length - 1; i++) rest += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  // prochaine instruction : virage au prochain point
  let txt = 'Continue tout droit', dTurn = Math.hypot(pts[bi + 1][0] - p.x, pts[bi + 1][1] - p.z);
  if (bi + 2 < pts.length) { const a1 = Math.atan2(pts[bi + 1][1] - pts[bi][1], pts[bi + 1][0] - pts[bi][0]), a2 = Math.atan2(pts[bi + 2][1] - pts[bi + 1][1], pts[bi + 2][0] - pts[bi + 1][0]); let d = a2 - a1; d = Math.atan2(Math.sin(d), Math.cos(d));
    if (Math.abs(d) > .5) txt = (d > 0 ? '↱ Tourne à droite' : '↰ Tourne à gauche') + ' dans ' + Math.round(dTurn) + ' m'; else txt = '⬆ Tout droit sur ' + Math.round(dTurn) + ' m' }
  V.root.querySelector('.vgps').innerHTML = `<b>🧭 ${G.name}</b> <span style="margin-left:8px;opacity:.8">✕</span><br>${txt}<br><small>Arrivée dans ${Math.round(rest)} m · touche pour arrêter</small>`;
}
function segDist(x, z, a, b) { const vx = b[0] - a[0], vz = b[1] - a[1], l2 = vx * vx + vz * vz || 1; let t = ((x - a[0]) * vx + (z - a[1]) * vz) / l2; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + vx * t - x, a[1] + vz * t - z) }
function minimap() {
  const c = V.mini, g = c.getContext('2d'), W = c.width, p = V.me.g.position, sc = W / 160;
  g.fillStyle = '#1d2330'; g.fillRect(0, 0, W, W); if (V.inside && V.room && V.room.id === 'mall' && V.MALL) { V.MALL.minimap(g, W / 60, W); g.fillStyle = '#ffd34d'; g.beginPath(); g.moveTo(W / 2, W / 2 - 8); g.lineTo(W / 2 - 6, W / 2 + 6); g.lineTo(W / 2 + 6, W / 2 + 6); g.fill(); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, W - 30, W, 30); g.fillStyle = '#fff'; g.font = '800 16px Barlow, Arial'; g.textAlign = 'center'; g.fillText('🗺️ PLAN', W / 2, W - 9); g.textAlign = 'left'; return } g.save(); g.translate(W / 2, W / 2); g.rotate(-V.yaw + Math.PI); g.translate(-p.x * sc, -p.z * sc);
  if (V.real) drawRoads(V.real, g, sc); else { g.strokeStyle = '#59606e'; g.lineWidth = ROAD * sc; for (let k = 0; k <= N; k++) { const c0 = nodeXY(k, 0)[0]; g.beginPath(); g.moveTo(c0 * sc, -HALF * sc); g.lineTo(c0 * sc, HALF * sc); g.moveTo(-HALF * sc, c0 * sc); g.lineTo(HALF * sc, c0 * sc); g.stroke() } }
  if (V.gps && V.gps.pts) { g.strokeStyle = '#22d3ff'; g.lineWidth = 4; g.beginPath(); V.gps.pts.forEach(([x, z], i) => i ? g.lineTo(x * sc, z * sc) : g.moveTo(x * sc, z * sc)); g.stroke(); g.fillStyle = '#ff4d6d'; g.beginPath(); g.arc(V.gps.sp.x * sc, V.gps.sp.z * sc, 6, 0, 7); g.fill() }
  g.restore(); g.fillStyle = '#ffd34d'; g.beginPath(); g.moveTo(W / 2, W / 2 - 8); g.lineTo(W / 2 - 6, W / 2 + 6); g.lineTo(W / 2 + 6, W / 2 + 6); g.fill();
  { const th = -V.yaw + Math.PI, R = W / 2 - 16, nx = W / 2 + R * Math.sin(th), ny = W / 2 - R * Math.cos(th); g.fillStyle = '#ff4d6d'; g.beginPath(); g.arc(nx, ny, 13, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '900 17px Barlow, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', nx, ny + 1); g.textAlign = 'left'; g.textBaseline = 'alphabetic' }
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, W - 30, W, 30); g.fillStyle = '#fff'; g.font = '800 16px Barlow, Arial'; g.textAlign = 'center'; g.fillText('🗺️ PLAN', W / 2, W - 9); g.textAlign = 'left';
}

// terrasses de café / resto sur le trottoir : tables, chaises, parasols — on s'assoit et on mange tranquille
function buildTerraces(W) {
  V.chairs = []; const wood = new T.MeshStandardMaterial({ color: 0x7a5434, roughness: .6 }), met = new T.MeshStandardMaterial({ color: 0x2b2d31, metalness: .6, roughness: .4 }), top = new T.MeshStandardMaterial({ color: 0xf1ede4, roughness: .4 });
  const COLS = { boulangerie: 0x12264a, fastfood: 0xc4161c, pizzeria: 0x0d5c2e, supermarche: 0x004e9f };
  for (const sp of V.spots.filter(q => q.kind === 'food' && q.food !== 'supermarche')) {
    const q = realRoadNear(V.real, sp.x, sp.z); let dx = q.x - sp.x, dz = q.z - sp.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; const ox = -dz, oz = dx;
    const base = Math.min(L * .45, 4.5), g = new T.Group(); W.add(g);
    const par = new T.MeshStandardMaterial({ color: COLS[sp.food] || 0x1b2a4a, roughness: .8, side: T.DoubleSide });
    for (let k = -1; k <= 1; k++) { const cx = sp.x + dx * base + ox * k * 2.6, cz = sp.z + dz * base + oz * k * 2.6; if (inBuilding(V.real, cx, cz)) continue;
      const t1 = new T.Mesh(new T.CylinderGeometry(.42, .42, .04, 20), top); t1.position.set(cx, .74, cz); g.add(t1); const pied = new T.Mesh(new T.CylinderGeometry(.04, .2, .72, 10), met); pied.position.set(cx, .36, cz); g.add(pied);
      const um = new T.Mesh(new T.ConeGeometry(1.5, .55, 8, 1, true), par); um.position.set(cx, 2.45, cz); g.add(um); const mat = new T.Mesh(new T.CylinderGeometry(.03, .03, 2.2, 6), met); mat.position.set(cx, 1.4, cz); g.add(mat);
      for (const sd of [1, -1]) { const chx = cx + ox * sd * .75, chz = cz + oz * sd * .75, ry = Math.atan2(-ox * sd, -oz * sd);
        const seat = new T.Mesh(new T.BoxGeometry(.44, .05, .44), wood); seat.position.set(chx, .46, chz); seat.rotation.y = ry; g.add(seat);
        const back = new T.Mesh(new T.BoxGeometry(.44, .45, .05), wood); back.position.set(chx + Math.sin(ry) * -.22, .7, chz + Math.cos(ry) * -.22); back.rotation.y = ry; g.add(back);
        for (const [a, b] of [[.18, .18], [-.18, .18], [.18, -.18], [-.18, -.18]]) { const lg = new T.Mesh(new T.CylinderGeometry(.015, .015, .46, 5), met); lg.position.set(chx + a * Math.cos(ry) + b * Math.sin(ry), .23, chz - a * Math.sin(ry) + b * Math.cos(ry)); g.add(lg) }
        V.chairs.push({ x: chx, z: chz, ry, food: sp.food, name: sp.name }) } }
    if (V.chairs.some(c => c.name === sp.name)) V.spots.push({ x: sp.x + dx * base, z: sp.z + dz * base, r: 3.2, kind: 'terrasse', food: sp.food, name: 'Terrasse · ' + sp.name });
  }
}
function fadeV(fn) { const f = el('<div style="position:absolute;inset:0;background:#000;opacity:0;transition:opacity .22s;z-index:50;pointer-events:none"></div>'); V.root.appendChild(f); requestAnimationFrame(() => f.style.opacity = 1); setTimeout(() => { fn(); f.style.opacity = 0; setTimeout(() => f.remove(), 260) }, 240) }
function sitTerrace(s) {
  const p = V.me.g.position; let best = null, bd = 1e9; for (const c of V.chairs || []) { if (c.name !== s.name.replace('Terrasse · ', '')) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < bd) { bd = d; best = c } } if (!best) return;
  p.set(best.x + Math.sin(best.ry) * .1, -.3, best.z + Math.cos(best.ry) * .1); V.me.g.rotation.y = best.ry; V.yaw = best.ry; V.seated = { y: -.3, t: 0 };
  toastV('☕ Assis en terrasse · commande ce que tu veux'); setTimeout(() => food(best.food), 350);
}
// ---------------------------------------------------------------- 👊 bagarre · 🔫 pistolet · 🚓 police, avis de recherche et courses-poursuites
function npcFront(maxD, cone) {
  const p = V.me.g.position, f = V.me.g.rotation.y; let best = null, bd = 1e9;
  for (const n of V.npcs || []) { if (n.ko || !n.P.g.visible) continue; const g = n.P.g.position, dx = g.x - p.x, dz = g.z - p.z, d = Math.hypot(dx, dz); if (d > maxD) continue;
    let a = Math.atan2(dx, dz) - f; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (a > cone) continue; const sc = d + a * 8; if (sc < bd) { bd = sc; best = n } } return best;
}
// vrai coup de poing : le bras part vers l'avant (direct, puis crochet de l'autre main), sans animation de foot
function boneOf(P, re) { P.bn = P.bn || {}; if (P.bn[re]) return P.bn[re]; let b = null; P.root.traverse(o => { if (!b && o.isBone && new RegExp(re + '$').test(o.name)) b = o }); return P.bn[re] = b }
const _q1 = new T.Quaternion(), _q2 = new T.Quaternion(), _v1 = new T.Vector3(), _v2 = new T.Vector3(), _v3 = new T.Vector3();
function aimBone(b, c, dir, w) { if (!b || !c) return; b.updateWorldMatrix(true, true); b.getWorldPosition(_v1); c.getWorldPosition(_v2); _v3.subVectors(_v2, _v1).normalize(); _q1.setFromUnitVectors(_v3, dir); b.getWorldQuaternion(_q2); _q1.multiply(_q2); _q2.identity().slerp(_q1, 1); const pq = new T.Quaternion(); b.parent.getWorldQuaternion(pq); const tgt = pq.invert().multiply(_q1); b.quaternion.slerp(tgt, w) }
function punchPose(P, dt, H) {
  H = H || V; const K = H.punchK; if (!K) return; K.t += dt; const T1 = .11, T2 = .3, t = K.t, w = t < T1 ? t / T1 : t < T2 ? 1 - (t - T1) / (T2 - T1) * .9 : 0; if (t > T2) { H.punchK = null; return }
  const side = K.left ? 'Left' : 'Right', f = P.g.rotation.y, fw = new T.Vector3(Math.sin(f), .02, Math.cos(f)), rt = new T.Vector3(Math.cos(f), 0, -Math.sin(f));
  const dir = K.hook ? fw.clone().multiplyScalar(.75).add(rt.clone().multiplyScalar(K.left ? .65 : -.65)).normalize() : fw;
  aimBone(boneOf(P, side + 'Arm'), boneOf(P, side + 'ForeArm'), dir, w); aimBone(boneOf(P, side + 'ForeArm'), boneOf(P, side + 'Hand'), dir, w);
  // l'autre bras en garde
  const o = K.left ? 'Right' : 'Left', gd = fw.clone().multiplyScalar(.5).add(new T.Vector3(0, .55, 0)).normalize(); aimBone(boneOf(P, o + 'ForeArm'), boneOf(P, o + 'Hand'), gd, w * .8);
}
function attackAnim(kind) { if (kind === 'kick') { const A = V.me.A; if (A && A.frappe) { const k = A.frappe; k.reset(); k.setLoop(T.LoopOnce, 1); k.setEffectiveWeight(1); k.timeScale = 1.6; k.play(); setTimeout(() => k.fadeOut(.25), 520) } return }
  V.combo = (V.combo || 0) + 1; V.punchK = { t: 0, left: V.combo % 2 === 0, hook: V.combo % 2 === 0 } }
function attackAnimOld() { const A = V.me.A; if (A && A.frappe) { const k = A.frappe; k.reset(); k.setLoop(T.LoopOnce, 1); k.setEffectiveWeight(1); k.timeScale = 1.6; k.play(); setTimeout(() => k.fadeOut(.25), 520) } }
function knock(n, shot) { n.ko = shot ? 9 : 3.5; n.koShot = !!shot; n.fan = false; fanTag(n, false); n.koT = 0; n.flee = 0;
  for (const o of V.npcs) if (o !== n && !o.ko && o.P.g.position.distanceTo(n.P.g.position) < (shot ? 45 : 14)) { o.flee = 8 + Math.random() * 4; o.fan = false; fanTag(o, false) } }
function punch() {
  if (V.inside && V.room && V.room.id === 'appart' && !V.seated && !V.paused) { attackAnim(); buzz(25); setTimeout(() => smashIn(), 160); return }
  if (V.inside || V.driving || V.taxi || V.seated || V.paused) return; attackAnim(); buzz(25);
  setTimeout(() => { const n = npcFront(1.9, .9); if (!n) { wallPunch(); return } const f = V.me.g.rotation.y; n.P.g.position.x += Math.sin(f) * .6; n.P.g.position.z += Math.cos(f) * .6; n.hits = (n.hits || 0) + 1; if (n.hits < 2 && n.role === 'passant' && Math.random() < .5) { n.flee = 0; n.angry = 6; toastV('👊 Il encaisse… et il est énervé !'); crime(.5, 'bagarre'); return } knock(n, false); toastV(n.role === 'passant' ? '👊 Coup de poing !' : `👊 Tu as frappé ${n.name} !`); crime(1, 'agression') }, 220);
}
function kick() { if (V.inside && V.room && V.room.id === 'appart' && !V.seated && !V.paused) { attackAnim('kick'); buzz(30); setTimeout(() => smashIn(), 220); return } if (V.inside && V.room && V.room.id === 'stade' && V.stBall && !V.seated) { attackAnim('kick'); buzz(30); setTimeout(() => ballShoot(true), 180); return } if (V.inside || V.driving || V.taxi || V.seated || V.paused) return; attackAnim('kick'); buzz(30); setTimeout(() => { const n = npcFront(2.2, .8); if (!n) return; knock(n, false); toastV('🦶 Coup de pied !'); crime(1, 'agression') }, 300) }
function shoot() {
  if (V.inside || V.taxi || V.seated || V.paused) return; if (!V.save.gun) return toastV('🔫 Tu n\'as pas de pistolet');
  V.gunT = performance.now() + 6000; buzz(60); gunSound(); const p = V.me.g.position, f = V.me.g.rotation.y;
  // flash + trace de la balle
  const n = npcFront(32, .18), L = n ? n.P.g.position.distanceTo(p) : 30, geo = new T.BufferGeometry().setFromPoints([new T.Vector3(p.x + Math.sin(f) * .6, 1.3, p.z + Math.cos(f) * .6), new T.Vector3(p.x + Math.sin(f) * L, 1.2, p.z + Math.cos(f) * L)]);
  const tr = new T.Line(geo, new T.LineBasicMaterial({ color: 0xffe08a })); V.S.add(tr); const fl = new T.PointLight(0xffc860, 40, 8); fl.position.set(p.x + Math.sin(f) * .7, 1.4, p.z + Math.cos(f) * .7); V.S.add(fl); setTimeout(() => { V.S.remove(tr); V.S.remove(fl) }, 90);
  for (const o of V.npcs || []) if (!o.ko && o.P.g.position.distanceTo(p) < 50) { o.flee = 10 + Math.random() * 5; o.fan = false; fanTag(o, false) }
  if (n) { knock(n, true); toastV('🔫 Touché !') } crime(n ? 3 : 2, 'coups de feu');
}
function crime(pts, why) { const w0 = V.wanted || 0; V.wanted = Math.min(5, w0 + pts); V.wantT = 0; V.save.pop = Math.max(0, (V.save.pop || 0) - pts); if (Math.floor(V.wanted) > Math.floor(w0)) toastV(`🚨 ${'⭐'.repeat(Math.ceil(V.wanted))} Recherché par la police (${why}) · échappe-toi !`); wantedHud() }
function wantedHud() { const el = V.root.querySelector('.vwanted'); if (!el) return; const w = Math.ceil(V.wanted || 0); el.style.display = w ? 'block' : 'none'; el.textContent = '🚨 ' + '★'.repeat(w) + '☆'.repeat(5 - w) }
function policeCar() {
  const g = carMesh('berline', 0xf4f4f4), bb = new T.Box3().setFromObject(g), top = bb.max.y || 1.5;
  const bar = new T.Group(); bar.position.y = top + .06; g.add(bar); const red = new T.Mesh(new T.BoxGeometry(.25, .14, .5), new T.MeshBasicMaterial({ color: 0xff2030 })), blue = new T.Mesh(new T.BoxGeometry(.25, .14, .5), new T.MeshBasicMaterial({ color: 0x2050ff })); red.position.z = -.3; blue.position.z = .3; bar.add(red, blue);
  const stripe = new T.Mesh(new T.BoxGeometry(4.3, .22, 1.92), new T.MeshStandardMaterial({ color: 0x1a3ca8, roughness: .5 })); stripe.position.y = .72; g.add(stripe);
  for (const sz of [1, -1]) { const s2 = sign('POLICE', '#1a3ca8', '#fff', 1.6); s2.position.set(0, .95, sz * .98); if (sz < 0) s2.rotation.y = Math.PI; g.add(s2) }
  const L = new T.PointLight(0x3050ff, 12, 18); L.position.y = top + .4; g.add(L); return { g, red, blue, L };
}
function policeTick(dt) {
  if (!V.real) return; V.cops = V.cops || []; const p = V.me.g.position, w = Math.ceil(V.wanted || 0), me = V.driving && V.car ? { x: V.car.x, z: V.car.z } : { x: p.x, z: p.z };
  if (V.inside) { if (w) { V.wantT += dt; if (V.wantT > 20) { V.wanted = 0; wantedHud(); toastV('😮‍💨 Tu t\'es caché : la police a perdu ta trace') } } return }
  // renforts : autant de voitures que d'étoiles (max 4)
  const want = Math.min(4, w); while (V.cops.length < want) { const sp = (() => { for (let t = 0; t < 30; t++) { const i = (Math.random() * V.real.nodes.length) | 0, q = V.real.nodes[i]; if (!V.real.adj[i].some(e => e[2])) continue; const d = Math.hypot(q[0] - me.x, q[1] - me.z); if (d > 70 && d < 170) return q } return null })(); if (!sp) break; const c = policeCar(); c.x = sp[0]; c.z = sp[1]; c.yaw = 0; c.v = 0; c.pts = null; c.rt = 0; V.S.add(c.g); V.cops.push(c); toastV('🚓 Une voiture de police arrive !') }
  while (V.cops.length > want) { const c = V.cops.pop(); V.S.remove(c.g) }
  let seen = false;
  for (const c of V.cops) { const d = Math.hypot(me.x - c.x, me.z - c.z); if (d < 70) seen = true;
    const fl = (performance.now() / 160 | 0) % 2; c.red.visible = !!fl; c.blue.visible = !fl; c.L.color.setHex(fl ? 0xff2030 : 0x2050ff);
    let tx = me.x, tz = me.z;
    if (d > 28) { c.rt -= dt; if (!c.pts || c.rt <= 0) { c.pts = realRoute(V.real, c.x, c.z, me.x, me.z, true); c.pi = 1; c.rt = 2 } const q = c.pts && c.pts[Math.min(c.pi, c.pts.length - 1)]; if (q) { tx = q[0]; tz = q[1]; if (Math.hypot(tx - c.x, tz - c.z) < 4 && c.pi < c.pts.length - 1) c.pi++ } }
    const ty = Math.atan2(-(tz - c.z), tx - c.x); let dy = ty - c.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); c.yaw += dy * Math.min(1, dt * 3.2);
    const vt = d < 9 ? 4 : Math.abs(dy) > .9 ? 9 : 21; c.v += (vt - c.v) * Math.min(1, dt * 1.5);
    const nx = c.x + Math.cos(c.yaw) * c.v * dt, nz = c.z - Math.sin(c.yaw) * c.v * dt, q = { x: nx, z: nz }; collideReal(V.real, q, { x: c.x, z: c.z }, 1.1); c.x = q.x; c.z = q.z;
    c.g.position.set(c.x, 0, c.z); c.g.rotation.y = c.yaw;
    // interpellation : la police te rattrape quand tu es arrêté ou lent
    const mySp = V.driving && V.car ? Math.abs(V.car.v) : V.speed || 0; if (d < 4.5 && mySp < 3.5) { c.hold = (c.hold || 0) + dt; if (c.hold > 1.6) return arrest() } else c.hold = 0;
    if (V.driving && V.car && d < 3.2) { V.car.v *= .4; buzz(30) } }
  // pour t'échapper : reste loin des voitures de police
  if (w) { V.wantT = seen ? 0 : V.wantT + dt; if (V.wantT > 14) { V.wanted = Math.max(0, w - 1); V.wantT = 0; wantedHud(); toastV(V.wanted ? `🚔 Ils te cherchent encore : ${'⭐'.repeat(Math.ceil(V.wanted))}` : '😎 Tu as semé la police !') } }
}
function arrest() {
  const w = Math.ceil(V.wanted || 0), fine = 1500 * w * w; for (const c of V.cops || []) V.S.remove(c.g); V.cops = []; V.wanted = 0; wantedHud();
  if (V.driving) exitCar(); V.save.money = Math.max(0, V.save.money - fine); V.save.pop = Math.max(0, (V.save.pop || 0) - 3 * w); save(); hud();
  const st = V.spots.find(s => s.kind === 'police'); if (st) teleport(st, 'Commissariat');
  panel(`<h2>🚓 Interpellé par la police</h2><p>Tu as été emmené au commissariat. Amende : <b>${eur(fine)}</b> · popularité −${3 * w}.</p><p><small>La presse en parle… évite de recommencer avant un match !</small></p><button class="big" data-v="x">Sortir du commissariat</button>`, () => closePanel());
}
function policeStation(sp) {
  const w = Math.ceil(V.wanted || 0);
  panel(`<h2>🚓 Commissariat de police</h2><p>${w ? `Tu es recherché (${'⭐'.repeat(w)}). Te rendre maintenant coûte moins cher qu'une interpellation.` : 'Tout est calme. Ici tu peux porter plainte, payer une amende… ou demander ton permis de port d\'arme de sport (tir).'}</p>
    ${w ? `<button class="big" data-v="rendre">🙌 Me rendre (${eur(800 * w)})</button>` : ''}${!V.save.gun ? '<button class="big sec" data-v="gun">🎯 Licence de tir + pistolet (2 500 €)</button>' : ''}<button class="big sec" data-v="x">Sortir</button>`,
    v => { closePanel(); if (v === 'rendre') { if (!pay(800 * w, 'amende')) return; for (const c of V.cops || []) V.S.remove(c.g); V.cops = []; V.wanted = 0; wantedHud(); toastV('🙌 Amende payée, tu es libre') }
      if (v === 'gun') { if (!pay(2500, 'licence de tir')) return; V.save.gun = true; save(); combatHud(); toastV('🔫 Pistolet dans ta poche · bouton 🔫 à droite (attention : tirer = police)') } });
}
function combatHud() { const g = V.root.querySelector('.vgun'); if (g) g.style.display = V.save.gun ? '' : 'none' }
function npcHurtTick(n, dt) { // un PNJ frappé tombe, se relève et s'enfuit ; touché par balle il reste au sol puis disparaît
  const g = n.P.g; n.koT += dt; const lie = Math.min(1, n.koT / .35); g.rotation.x = -Math.PI / 2 * lie * (n.koShot ? 1 : .92); g.position.y = .2 * (1 - lie) + .15 * lie;
  n.P.mixer.update(0); n.ko -= dt; if (n.ko <= 0) { g.rotation.x = 0; g.position.y = .2; const was = n.koShot; n.ko = 0; n.flee = was ? 0 : 10; if (was) { const sp = sidewalkNear(V.me.g.position.x, V.me.g.position.z, 80, 140); if (sp) { g.position.set(sp.x, .2, sp.z); n.path = sp.path } } }
}

// arrivée dans une ville (train, avion ou autoroute) : on reconstruit la vraie ville
async function arriveIn(C, mode) {
  preload(C.id); V.save.city = C.id; V.realR = await loadRealSafe(C.id); save();
  for (const n of V.npcs || []) { V.S.remove(n.P.g); if (n.dog) V.S.remove(n.dog) } for (const g of V.guests || []) V.S.remove(g.P.g); if (V.SO) V.SO.clear(); for (const c of V.cops || []) V.S.remove(c.g); V.cops = []; V.wanted = 0; wantedHud();
  gpsStop(); if (V.driving) exitCar(true); V.fly = null; V.inside = false; V.room = null; V.seated = null; V.me.g.visible = true; V.me.g.position.y = 0; if (V.car) { V.S.remove(V.car.g); V.car = null }
  if (V.world) V.S.remove(V.world); V.world = buildCity(V.S); setDay(); spawnNPCs(); spawnWomen(); spawnGuests(); try { buildMarks() } catch (e) {}
  const st = mode === 'route' ? V.spots.find(s => s.kind === 'autoroute') : V.spots.find(s => s.kind === 'travel' && s.mode === mode); const s0 = st || V.spots[0]; { let q = { x: s0.x, z: s0.z + 3 }; if (V.realR) { const R = V.realR, wet = (x, z) => R.polys.some(P => P.water && x > P.x0 && x < P.x1 && z > P.z0 && z < P.z1 && realInside(P.pts, x, z)); if (inBuilding(R, q.x, q.z) || wet(q.x, q.z)) { q = { x: s0.x, z: s0.z }; if (inBuilding(R, q.x, q.z) || wet(q.x, q.z)) { const r = realRoadNear(R, s0.x, s0.z); q = { x: r.x, z: r.z } } } } V.me.g.position.set(q.x, 0, q.z) } V.yaw = Math.PI; V.zoom = 1;
  await cityReady(); net.stop(); net.start(); hud(); roomVis(); toastV('Bienvenue à ' + C.n + ' 👋');
  if (mode === 'route') { callCar(true) }
}
function autorouteSpot() { // entrée d'autoroute à la sortie de la ville (France), sur la route de l'aéroport
  const R = V.realR; if (!R || cityOf().tr !== 'train') return; const A = R.C.airport, gx0 = R.C.ground[0], q = realRoadNear(R, gx0 + 70, A.z);
  const s = sign('🛣️ AUTOROUTE · PARIS · MARSEILLE · LYON', '#1f4f9c', '#fff', 12); s.position.set(q.x, 6.5, q.z - 8); V.world.add(s); const s2 = s.clone(); s2.rotation.y = Math.PI; s2.position.z += .05; V.world.add(s2);
  for (const dx of [-5.5, 5.5]) { const pl = new T.Mesh(new T.CylinderGeometry(.15, .15, 6.5, 8), new T.MeshStandardMaterial({ color: 0x9aa0a8, metalness: .6 })); pl.position.set(q.x + dx, 3.25, q.z - 8); V.world.add(pl) }
  V.spots.push({ x: q.x, z: q.z, r: 9, kind: 'autoroute', name: 'Entrée d\'autoroute' });
}





// ---------------------------------------------------------------- ⚽ jouer tout seul sur la pelouse du stade (conduite de balle au contact, 🦶 pour frapper, vrais buts)
function ballShoot(strong) { const B = V.stBall, p = V.me.g.position, b = B.m.position; if (Math.hypot(b.x + ST.x - p.x, b.z + ST.z - p.z) > 1.6) return toastV('⚽ Rapproche-toi du ballon'); const f = V.me.g.rotation.y, pw = strong ? 24 : 9; B.v.set(Math.sin(f) * pw, strong ? 4.2 : 1, Math.cos(f) * pw) }
function stBallTick(dt) {
  const B = V.stBall; if (!B || !V.inside || !V.room || V.room.id !== 'stade') return; const b = B.m.position, p = V.me.g.position, lx = p.x - ST.x, lz = p.z - ST.z;
  // conduite : la balle part devant toi quand tu cours dedans
  const dx = b.x - lx, dz = b.z - lz, d = Math.hypot(dx, dz), sp = Math.hypot(V.joy.x, V.joy.z); if (d < .55 && b.y < .4 && p.y < .3) { const f = V.me.g.rotation.y, k = (V.running ? 11 : 7) * Math.max(.4, sp); B.v.x = Math.sin(f) * k; B.v.z = Math.cos(f) * k }
  B.v.y -= 9.8 * dt; b.addScaledVector(B.v, dt); if (b.y < .11) { b.y = .11; if (B.v.y < -1.5) B.v.y *= -.45; else B.v.y = 0; B.v.x *= Math.pow(.38, dt); B.v.z *= Math.pow(.38, dt) }
  B.m.rotation.x += B.v.z * dt / .11; B.m.rotation.z -= B.v.x * dt / .11;
  if (B.cool > 0) { B.cool -= dt; if (B.cool <= 0) { b.set(0, .11, 0); B.v.set(0, 0, 0) } return }
  if (Math.abs(b.x) > 42 && Math.abs(b.z) < 3.6 && b.y < 2.44) { const side = b.x > 0 ? 0 : 1; B.score[side]++; B.cool = 2.2; B.v.multiplyScalar(.2); toastV(`⚽ BUUUT ! (${B.score[0]} - ${B.score[1]}) · le ballon revient au centre`); buzz(120); if (V.stScr) try { V.stScr.draw(V.stScr.tex.image.getContext('2d'), 512, 256); V.stScr.tex.needsUpdate = true } catch (e) {} return }
  if (Math.abs(b.x) > 44) { b.x = Math.sign(b.x) * 44; B.v.x *= -.4 } if (Math.abs(b.z) > 28) { b.z = Math.sign(b.z) * 28; B.v.z *= -.4 }
}

// ---------------------------------------------------------------- ✈️ l'aéroport vit : avions de ligne garés, un avion qui décolle régulièrement, ton jet sur la piste
function airportLife(W) {
  const R = V.realR, A = R && R.C.airport; if (!A) return; initVoyage(T); V.planes = [];
  if (V.jetObj) { const old = V.jetObj, j = makePlane({ name: 'ALONEK27', tail: '#111111', band: '#ffd34d' }, .42); j.position.copy(old.position); j.rotation.set(0, Math.PI / 2, 0); (old.parent || W).remove(old); W.add(j); V.jetObj = j }
  LIV.slice(0, 3).forEach((l, i) => { const p = makePlane(l, .9); p.position.set(A.x - 55, 0, A.z - 130 - i * 62); p.rotation.y = Math.PI; W.add(p); V.solids.push({ x0: A.x - 76, x1: A.x - 34, z0: A.z - 130 - i * 62 - 17, z1: A.z - 130 - i * 62 + 17 }) });
  const t = makePlane(LIV[3], .9); t.position.set(A.x - 120, -50, A.z); t.rotation.y = Math.PI / 2; W.add(t); V.planes.push({ o: t, t: 20 + Math.random() * 20 });
}
function planesTick(dt) { const A = V.realR && V.realR.C.airport; if (!A || !V.planes) return; for (const P of V.planes) { P.t -= dt; const o = P.o; if (P.t > 0) { o.visible = false; continue } o.visible = true; const u = -P.t / 30; if (u > 1) { P.t = 50 + Math.random() * 40; continue }
  const s = u * u; o.position.z = A.z + 250 - s * 1300; const up = Math.max(0, A.z - 40 - o.position.z); o.position.y = up * up * .0016; o.rotation.set(0, Math.PI / 2, 0); o.rotation.order = 'YZX'; o.rotation.z = Math.min(.2, up * .003) } }

// ---------------------------------------------------------------- 💥 tout casser : à coups de poing tu défonces un mur pour entrer, et dans l'appartement tu casses ce que tu veux
function smashIn() { const r = apSmash(V); if (!r) return toastV('👊 Rien à casser ici'); const N = { tv: 'la télé', table: 'la table basse', plante: 'la plante', tabouret: 'le tabouret', pc: 'le PC', chaise: 'la chaise', banc: 'le banc', haltere: 'les haltères', tapis: 'le tapis de course', coffre: 'le coffre à jouets', ballon: 'le ballon' }[r.kind] || 'ça';
  toastV(r.broke ? `💥 Tu as cassé ${N} ! Les voisins crient…` : `👊 ${N.charAt(0).toUpperCase() + N.slice(1)} se fissure…`); if (r.broke) crime(.6, 'casse chez des gens') }
function wallPunch() {
  const R = V.realR; if (!R || V.driving) return; const p = V.me.g.position, f = V.me.g.rotation.y, fx = p.x + Math.sin(f) * 1.0, fz = p.z + Math.cos(f) * 1.0, P = inBuilding(R, fx, fz); if (!P) return;
  let best = 1e9, qx = fx, qz = fz; const n = P.pts.length; for (let i = 0; i < n; i++) { const [ax, az] = P.pts[i], [cx, cz] = P.pts[(i + 1) % n], dx = cx - ax, dz = cz - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / L2)), x = ax + dx * t, z = az + dz * t, d = (x - p.x) ** 2 + (z - p.z) ** 2; if (d < best) { best = d; qx = x; qz = z } }
  let nx = p.x - qx, nz = p.z - qz; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
  const W0 = V.wallHit && V.wallHit.P === P && Math.hypot(V.wallHit.x - qx, V.wallHit.z - qz) < 3 ? V.wallHit : (V.wallHit = { P, x: qx, z: qz, n: 0, g: new T.Group() }); if (!W0.g.parent) V.world.add(W0.g); W0.n++;
  const ry = Math.atan2(nx, nz), cr = new T.Mesh(new T.CircleGeometry(.25 + W0.n * .35, 9), new T.MeshBasicMaterial({ color: 0x1a140e, transparent: true, opacity: .55 + W0.n * .15 })); cr.position.set(qx + nx * .05, 1.1, qz + nz * .05); cr.rotation.y = ry; W0.g.add(cr);
  for (let k = 0; k < 6 * W0.n; k++) { const m = new T.Mesh(new T.BoxGeometry(.1 + Math.random() * .15, .08 + Math.random() * .12, .1 + Math.random() * .15), new T.MeshStandardMaterial({ color: [0xd8ccb6, 0xbfb39b, 0x9a8f7c][k % 3], roughness: .9 })); m.position.set(qx + nx * (.3 + Math.random() * 1.2) + (Math.random() - .5) * 1.2, .05, qz + nz * (.3 + Math.random() * 1.2) + (Math.random() - .5) * 1.2); m.rotation.set(Math.random() * 3, Math.random() * 3, 0); W0.g.add(m) }
  buzz(60); if (W0.n < 3) return toastV(`💥 Le mur se fissure… (${W0.n}/3)`);
  const hole = new T.Mesh(new T.PlaneGeometry(1.6, 2.3), new T.MeshBasicMaterial({ color: 0x0c0907 })); hole.position.set(qx + nx * .06, 1.15, qz + nz * .06); hole.rotation.y = ry; W0.g.add(hole); V.wallHit = null;
  crime(1.5, 'effraction'); toastV('💥 Tu as défoncé le mur ! Tu entres…'); if (V.DOORS && V.DOORS.enter) fadeV(() => V.DOORS.enter({ x: qx, z: qz, nx, nz, id: (P.id || (qx * 13 + qz * 7)) >>> 0, broken: 1 }));
}
// ---------------------------------------------------------------- 📸 INSTAPIC : ton réseau social (abonnés, publications, commentaires, la presse qui parle de toi)
function followers() { const p = V.save.pop || 0; return Math.round(8000 + p * p * 1400 + (V.save.igBonus || 0)) }
const fmtK = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' M' : n >= 1e3 ? Math.round(n / 1e3) + ' k' : '' + n;
const IG_POSTS = { place: '📍 Petite balade', stade: '🏟️ À la maison', voiture: '🏎️ Nouvelle bête', tenue: '👟 Fit du jour', potes: '🤝 La team' };
const IG_COM = ['🔥🔥🔥', 'Le boss 👑', 'Quelle saison frérot', 'On t\'aime !!', 'Ballon d\'or 2027 🏆', 'Tu viens à quelle heure au stade ?', 'Mon joueur préféré 💙', 'La classe', 'Signe chez nous 😂', 'Respect 🙏'];
function instaPost(kind) { const s = V.save, k = s.cal; s.ig = s.ig || []; if (s.ig[0] && s.ig[0].d === k.d) return toastV('📸 Tu as déjà publié aujourd\'hui · reviens demain'); const where = V.hudPlace ? V.hudPlace.textContent : cityOf().n, likes = Math.round(followers() * (.04 + Math.random() * .05));
  s.ig.unshift({ d: k.d, t: IG_POSTS[kind] + ' · ' + where, likes, com: [IG_COM[(Math.random() * IG_COM.length) | 0], IG_COM[(Math.random() * IG_COM.length) | 0]] }); s.ig.length = Math.min(s.ig.length, 20); s.igBonus = (s.igBonus || 0) + Math.round(likes * .15); s.pop = Math.min(100, (s.pop || 0) + 1); save(); V.phoneHold = performance.now() + 2500; toastV(`📸 Publié · ❤️ ${fmtK(likes)} · popularité +1`) }
function instaTab() { const s = V.save, P = (s.presse || []).slice(0, 4), G = (s.ig || []).slice(0, 6);
  return `<p><b>@${(s.name || 'alonek27').toLowerCase().replace(/[^a-z0-9]/g, '')}</b> ✔️<br>👥 <b>${fmtK(followers())}</b> abonnés · ⭐ popularité ${s.pop || 0}</p><div class="grid">${Object.entries(IG_POSTS).map(([k, t]) => `<button class="it" data-v="ig:${k}">${t}</button>`).join('')}</div>
    ${G.length ? G.map(g => `<div style="padding:6px 0;border-bottom:1px solid #ffffff14">🖼️ ${g.t}<br>❤️ ${fmtK(g.likes)} · 💬 « ${g.com[0]} » · « ${g.com[1]} »</div>`).join('') : '<p class="dim">Aucune publication pour l\'instant.</p>'}
    <h3 style="margin:10px 0 4px">📰 La presse parle de toi</h3>${P.length ? P.map(q => `<div style="padding:4px 0">🗞️ ${q.txt}</div>`).join('') : `<p class="dim">Pas encore d'article. Joue, gagne, réponds aux journalistes…</p>`}` }
// ---------------------------------------------------------------- 🇫🇷 SÉLECTION NATIONALE : convoqué selon ta popularité et ta forme, trêve internationale toutes les 4 semaines
function natWindow(d) { return d % 28 >= 24 }
function nationTab() { const s = V.save, k = s.cal, called = (s.pop || 0) >= 35 && (s.forme == null || s.forme >= 40), next = natWindow(k.d) ? k.d : k.d + (24 - k.d % 28 + 28) % 28, N = s.nat || { caps: 0, goals: 0 };
  return `<p>🇫🇷 <b>Équipe de France</b><br>Sélections : <b>${N.caps}</b> · Buts : <b>${N.goals}</b></p><p>${called ? '✅ Le sélectionneur te suit : tu es dans la liste.' : '⏳ Pas encore appelé : il faut au moins 35 de popularité et une bonne forme.'}<br>📅 Prochaine trêve internationale : <b>${next === k.d ? 'maintenant' : DOW[next % 7] + ' (dans ' + (next - k.d) + ' j)'}</b></p>
    ${called && natWindow(k.d) && N.last !== k.d ? '<button class="big" data-v="nat:go">⚽ Jouer le match de l\'équipe de France</button>' : ''}` }
function nationMatch() { const s = V.save, k = s.cal, N = s.nat = s.nat || { caps: 0, goals: 0 }; const OPP = ['Espagne', 'Allemagne', 'Italie', 'Portugal', 'Pays-Bas', 'Belgique', 'Angleterre', 'Croatie', 'Brésil', 'Argentine'], o = OPP[k.d % OPP.length];
  const lvl = (s.pop || 0) / 100 + (s.forme || 70) / 200, g = Math.random() < lvl * .55 ? (Math.random() < .25 ? 2 : 1) : 0, a = Math.max(0, Math.round(Math.random() * 2.2 - .4)), b = Math.round(Math.random() * 1.8); const us = Math.max(g, a + g), them = b, note = Math.min(10, 5.5 + g * 1.4 + Math.random() * 1.5).toFixed(1);
  N.caps++; N.goals += g; N.last = k.d; s.pop = Math.min(100, (s.pop || 0) + 2 + g * 2); s.money += 250000 + g * 150000; (s.presse = s.presse || []).unshift({ d: k.d, t: 0, txt: `Équipe de France : ${us}-${them} contre ${o}${g ? ', ' + (s.name || 'il') + ' a marqué ' + (g > 1 ? 'un doublé' : '') : ''}. Note ${note}/10.` }); advance(150, true); save();
  closePanel(); panel(`<h2>🇫🇷 France ${us} - ${them} ${o}</h2><p>${us > them ? '🏆 Victoire des Bleus !' : us === them ? '🤝 Match nul' : '😤 Défaite'}<br>${g ? '⚽ Tu as marqué ' + (g > 1 ? 'deux fois' : 'un but') + ' !' : 'Pas de but cette fois.'}<br>⭐ Ta note : <b>${note}</b> · popularité +${2 + g * 2} · prime ${eur(250000 + g * 150000)}</p><button class="big" data-v="x">Retour</button>`, () => closePanel()) }


// ---------------------------------------------------------------- 🧑‍🔧 métiers visibles dans la rue : livreurs, joggeurs, agents de propreté, promeneurs de chien, touristes
const JOBM = {};
const jm = (k, c, o) => JOBM[k] || (JOBM[k] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .7 }, o || {})));
function jbox(g, w, h, d, m, x, y, z) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o }
function giveJob(n, k) {
  const j = ['livreur', 'joggeur', 'proprete', 'chien', 'touriste', null, null][k % 7]; if (!j) return; n.job = j; const g = n.P.g, h = (n.P.h || 1);
  if (j === 'livreur') { jbox(g, .46, .46, .36, jm('lv', 0x2fa84f), 0, 1.28 * h, -.3); jbox(g, .47, .05, .37, jm('lv2', 0x1e7a37), 0, 1.52 * h, -.3); n.sp = 1.9; n.name = 'Livreur' }
  if (j === 'joggeur') { jbox(g, .2, .06, .2, jm('jg', 0xff3d7f), 0, 1.78 * h, .02); n.sp = 3.1; n.name = 'Joggeur' }
  if (j === 'proprete') { jbox(g, .46, .5, .27, jm('pv', 0xff8a00, { emissive: 0x552200 }), 0, 1.2 * h, 0); for (const y of [1.1, 1.3]) jbox(g, .47, .05, .28, jm('pv2', 0xdfe6ea, { emissive: 0x666666 }), 0, y * h, 0);
    const br = jbox(g, .04, 1.4, .04, jm('br', 0x7a5a32), .32, .75, .35); br.rotation.x = -.5; jbox(g, .4, .1, .12, jm('br2', 0x2a2a2a), .32, .12, .68); n.sp = .55; n.name = 'Agent de propreté' }
  if (j === 'touriste') { jbox(g, .36, .46, .2, jm('ts', 0x2f5d8a), 0, 1.25 * h, -.24); jbox(g, .13, .09, .06, jm('ts2', 0x111111), 0, 1.25 * h, .17); n.sp = .7; n.name = 'Touriste' }
  if (j === 'chien') { const d = new T.Group(), c = jm('dg' + (k % 3), [0xb8863b, 0x2b2b2b, 0xe9e1d2][k % 3]); jbox(d, .22, .22, .55, c, 0, .3, 0); jbox(d, .17, .17, .2, c, 0, .45, .34); for (const [x, z] of [[-.07, .2], [.07, .2], [-.07, -.2], [.07, -.2]]) jbox(d, .06, .22, .06, c, x, .1, z); jbox(d, .05, .05, .2, c, 0, .4, -.32);
    V.S.add(d); n.dog = d; n.sp = .8; n.name = 'Promeneur' }
}
function dogTick(n, dt, stop) { const g = n.P.g, f = g.rotation.y, t = performance.now() / 1000; const tx = g.position.x + Math.sin(f) * 1.6 + Math.cos(f) * .7, tz = g.position.z + Math.cos(f) * 1.6 - Math.sin(f) * .7, D = n.dog;
  D.position.x += (tx - D.position.x) * Math.min(1, dt * 3); D.position.z += (tz - D.position.z) * Math.min(1, dt * 3); D.rotation.y = f; D.position.y = stop ? 0 : Math.abs(Math.sin(t * 10)) * .04 }


// ---------------------------------------------------------------- 🚸 l'entrée des joueurs : les deux équipes sortent du tunnel, chaque joueur tient la main d'un enfant d'escorte
function walkout(cb) {
  closePanel(); if (!V.inside || !V.room || V.room.id !== 'stade') { const sp = V.spots.find(q => q.kind === 'club') || { x: 0, z: 0 }; enterStade(sp) }
  const c = V.api.career && V.api.career(), kits = Object.values(V.api.KIT_IMG || {}), col = c && c.col || '#1f3f8f', col2 = c && c.col === '#c8102e' ? '#1b2a4a' : '#c8102e', ppl = [];
  const mk = (look, sc, x, z) => { const P = makePerson(Object.assign(randLook(kits), { h: .94 + Math.random() * .12 }, look)); P.g.scale.setScalar(sc); P.g.position.set(ST.x + x, 0, ST.z + z); P.g.rotation.y = Math.PI; V.S.add(P.g); ppl.push(P); return P };
  const A = [], B = [], KA = [], KB = []; for (let i = 0; i < 11; i++) { A.push(mk({ col, kit: c && c.kit || null, top: 0 }, 1, -1.2, 30 + i * 1.6)); B.push(mk({ col: col2, kit: null, top: 0 }, 1, 1.2, 30 + i * 1.6)); KA.push(mk({ col: '#ffffff', kit: null, top: 0 }, .58, -1.85, 30.2 + i * 1.6)); KB.push(mk({ col: '#ffffff', kit: null, top: 0 }, .58, 1.85, 30.2 + i * 1.6)) }
  // de vrais visages différents : la moitié des joueurs sont de vrais personnages (visages, coupes, corpulences)
  const swap = (L, i, cl) => teamPerso(i, cl).then(Q => { if (!V.walk) return; const o = L[i]; Q.g.position.copy(o.g.position); Q.g.rotation.y = o.g.rotation.y; V.S.add(Q.g); V.S.remove(o.g); L[i] = Q; ppl.push(Q) }).catch(() => {});
  for (let i = 1; i < 11; i += 2) { swap(A, i, col); swap(B, i, col2) }
  const me = A[0]; V.me.g.visible = false; V.paused = true; V.root.classList.add('vtripmode'); V.r.domElement.classList.add('vmain3d'); if (!document.getElementById('vtripcss')) { const st = document.createElement('style'); st.id = 'vtripcss'; st.textContent = '.vtripmode > *:not(.vmain3d):not(.vtrip){display:none!important}'; document.head.appendChild(st) } let t = 0; const bar = el('<div class="vtrip" style="position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(16,19,27,.88);border-radius:16px;padding:8px 14px;color:#fff;font:700 13px system-ui;z-index:30;display:flex;gap:10px;align-items:center"><span>🚸 Entrée des joueurs · les enfants d\'escorte vous tiennent la main</span><button style="background:#ffd34d;border:0;border-radius:10px;padding:7px 12px;font-weight:900">⏩ Passer</button></div>'); V.root.appendChild(bar);
  const end = () => { if (!V.walk) return; V.walk = null; for (const P of ppl) V.S.remove(P.g); bar.remove(); V.root.classList.remove('vtripmode'); V.me.g.visible = true; V.paused = false; cb && cb() };
  bar.querySelector('button').onclick = end; try { V.au && V.au.crowd && V.au.crowd.gain.setTargetAtTime(.4, V.au.A.currentTime, .5) } catch (e) {}
  V.walk = { tick(dt) { t += dt; const lines = [[A, -1.2, 1], [B, 1.2, -1], [KA, -1.85, 1], [KB, 1.85, -1]];
    for (const [L, x0, side] of lines) L.forEach((P, i) => { const g = P.g, kid = L === KA || L === KB, lz = ST.z + Math.max(0, 30 + i * 1.6 - t * 4.4), lineup = lz <= ST.z + 2.01, tx = ST.x + (x0 < 0 ? -1 : 1) * (2 + i * 1.5), tz = ST.z + (kid ? (x0 < 0 ? 2.4 : -2.4) : (x0 < 0 ? 1 : -1)) * 1;
      if (!lineup) { g.position.set(ST.x + x0, 0, lz); g.rotation.y = Math.PI; animate(P, 4.4, dt) } else { const dx = tx - g.position.x, dz = tz - g.position.z, d = Math.hypot(dx, dz); if (d > .1) { g.position.x += dx / d * Math.min(d, 4.4 * dt); g.position.z += dz / d * Math.min(d, 4.4 * dt); g.rotation.y = Math.atan2(dx, dz); animate(P, 4.4, dt) } else { g.rotation.y = 0; animate(P, 0, dt) } } });
    const fz = ST.z + Math.max(2, 30 - t * 4.4); V.cam.position.set(ST.x + 5.5, 1.9, fz - 6); V.cam.lookAt(ST.x, 1.3, fz + 2);
    if (t > 17) end() } };
}
// ---------------------------------------------------------------- vrais joueurs (visages différents) et le COACH qui vous parle dans le vestiaire
const TEAM_PERSOS = ['client_theo', 'karim', 'client_moussa'];
function tintTeam(P, col, shorts, k) { P.g.traverse(o => { if (!o.isMesh || !o.material) return; const n = (o.material.name || '') + ' ' + o.name; let c = null;
  if (/shirt|polo|sweat|hood|sweater|tshirt|teeshirt/i.test(n)) c = col; else if (/trouser|jean|pant/i.test(n)) c = shorts; else if (/shoe|sneaker/i.test(n)) c = ['#f4f4f4', '#111111', '#e6332a'][k % 3]; if (!c) return; const M2 = o.material.clone(); M2.color = new T.Color(c); if (c === col && M2.map) { M2.map = null; M2.roughness = .7 } o.material = M2 }) }
async function teamPerso(i, col, shorts = '#15161a') { const P = await makePerso(TEAM_PERSOS[i % TEAM_PERSOS.length]); tintTeam(P, col, shorts, i); P.g.scale.multiplyScalar(.95 + (i % 4) * .03); return P }
function coachTalk(o, cb) {
  closePanel(); if (V.driving) exitCar(true); const back = o.back ? { x: V.me.g.position.x, z: V.me.g.position.z, yaw: V.yaw } : null; enterVest();
  const c = V.api.career && V.api.career(), kits = Object.values(V.api.KIT_IMG || {}), col = c && c.col || '#1f3f8f', kit = c && c.kit || null, ppl = [], CT = { t: 0, i: -1, ppl, back };
  const place = (P, x, z, ry) => { P.g.position.set(VS.x + x, -.05, VS.z + z); P.g.rotation.y = ry; V.S.add(P.g); try { animate(P, 0, .2); seatPose(P) } catch (e) {} };
  V.me.g.position.set(VS.x - 7.2, -.05, VS.z - 4.3); V.me.g.rotation.y = 0; V.yaw = 0; V.seated = { y: -.05, t: 0 };
  const seats = []; for (let i = 1; i < 8; i++) seats.push([-7.2 + i * 2.05, -4.3, 0]); for (let i = 0; i < 3; i++) { seats.push([-7.55, -2 + i * 2.05, Math.PI / 2]); seats.push([7.55, -2 + i * 2.05, -Math.PI / 2]) }
  seats.forEach(([x, z, ry], i) => { const P = makePerson(Object.assign(randLook(kits), { col, kit, h: .95 + (i % 4) * .03 })); place(P, x, z, ry); ppl.push(P);
    if (i % 2 === 0) teamPerso(i, col).then(Q => { if (V.ct !== CT) return; Q.g.position.set(VS.x + x * .93, 0, VS.z + z + (ry ? 0 : .5)); Q.g.rotation.y = ry; V.S.add(Q.g); try { animate(Q, 0, Math.random()) } catch (e) {} Q.stand = 1; V.S.remove(P.g); ppl[ppl.indexOf(P)] = Q }).catch(() => {}) });
  const putCoach = P => { P.g.position.set(VS.x, 0, VS.z + 4.4); P.g.rotation.y = Math.PI; V.S.add(P.g); CT.coach = P };
  putCoach(makePerson(Object.assign(randLook(kits), { col: '#1b2233', kit: null, h: 1.02 })));
  makePerso('client_bernard').then(Q => { if (V.ct !== CT) return; tintTeam(Q, '#1b2233', '#22252b', 1); V.S.remove(CT.coach.g); putCoach(Q) }).catch(() => {});
  V.paused = true; V.root.classList.add('vtripmode'); V.r.domElement.classList.add('vmain3d'); if (!document.getElementById('vtripcss')) { const st = document.createElement('style'); st.id = 'vtripcss'; st.textContent = '.vtripmode > *:not(.vmain3d):not(.vtrip){display:none!important}'; document.head.appendChild(st) }
  const box = el(`<div class="vtrip" style="position:absolute;left:0;right:0;bottom:0;z-index:40;padding:14px 16px calc(16px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgba(0,0,0,.85) 30%);color:#fff;font:500 16px system-ui"><div style="font:800 13px system-ui;color:#ffd34d;margin-bottom:6px">${o.title || '📋 Le coach'} · Coach ${o.coach || ''}</div><div class="ctl" style="min-height:66px;line-height:1.35"></div><div class="ctb" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"></div></div>`);
  V.root.appendChild(box); const L = o.lines, tl = box.querySelector('.ctl'), bt = box.querySelector('.ctb');
  const fin = v => { V.ct = null; box.remove(); for (const P of ppl) V.S.remove(P.g); if (CT.coach) V.S.remove(CT.coach.g); V.root.classList.remove('vtripmode'); V.seated = null; V.me.g.position.y = 0; V.paused = false;
    if (back) { V.inside = false; V.room = null; roomVis(); V.me.g.position.set(back.x, 0, back.z); V.yaw = back.yaw } cb && cb(v) };
  const next = () => { CT.i++; CT.lt = 0; if (CT.i < L.length) { tl.innerHTML = `« ${L[CT.i]} »`; bt.innerHTML = `<button style="flex:1;background:#2c7be5;color:#fff;border:0;border-radius:14px;padding:12px;font-weight:800">${CT.i < L.length - 1 ? 'Suite ▶' : 'OK coach'}</button><button data-s="1" style="background:rgba(255,255,255,.15);color:#fff;border:0;border-radius:14px;padding:12px 14px;font-weight:700">⏩ Passer</button>`; return }
    const ch = o.choices || [['ok', '✅ Compris, coach']]; tl.innerHTML = o.ask || 'À toi.'; bt.innerHTML = ch.map(([v, n]) => `<button data-v="${v}" style="flex:1;min-width:140px;background:#1fb954;color:#fff;border:0;border-radius:14px;padding:12px;font-weight:800">${n}</button>`).join('') };
  bt.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v) return fin(b.dataset.v); if (b.dataset.s) { CT.i = L.length - 1 } next() });
  CT.tick = dt => { CT.t += dt; CT.lt += dt; const P = CT.coach; if (P) { try { animate(P, 0, dt) } catch (e) {} P.g.rotation.y = Math.PI + Math.sin(CT.t * .9) * .35; const fa = boneOf(P, 'RightForeArm'), ua = boneOf(P, 'RightArm'), la = boneOf(P, 'LeftForeArm'); if (ua) ua.rotation.x += -.5 - Math.max(0, Math.sin(CT.t * 2.2)) * .5; if (fa) fa.rotation.z += Math.sin(CT.t * 3.1) * .35; if (la) la.rotation.z -= Math.max(0, Math.sin(CT.t * 1.7 + 1)) * .45 }
    for (const Q of ppl) if (!Q.stand) Q.g.position.y = -.05; else try { animate(Q, 0, dt) } catch (e) {}
    const sh = Math.max(0, CT.i) % 3, hx = P ? P.g.position.x : VS.x, hz = P ? P.g.position.z : VS.z + 4.4;
    if (sh === 0) { V.cam.position.set(VS.x - 7.9, 1.62, VS.z - 5.1); V.cam.lookAt(hx, 1.45, hz) }
    else if (sh === 1) { V.cam.position.set(VS.x - 1.1 + Math.sin(CT.t * .2) * .2, 1.72, VS.z + 2.4); V.cam.lookAt(hx, 1.62, hz) }
    else { V.cam.position.set(VS.x + .6, 1.9, VS.z + 3.2); V.cam.lookAt(VS.x - 2.5, .9, VS.z - 4.3) } };
  V.ct = CT; next();
}
// ---------------------------------------------------------------- 🔫 le pistolet dans la main, bras tendu quand tu vises / tires
function gunSound() { if (!V.au || !V.au.A || V.save.mute) { try { audioInit() } catch (e) {} } const A = V.au && V.au.A; if (!A || V.save.mute) return; try { const len = A.sampleRate * .35 | 0, b = A.createBuffer(1, len, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / len * 9) * (i < 60 ? 1.6 : 1); const o = A.createBufferSource(); o.buffer = b; const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; const g = A.createGain(); g.gain.value = .9; o.connect(f); f.connect(g); g.connect(A.destination); o.start() } catch (e) {} }
// 🎯 cible visée : cercle rouge sous la personne devant toi quand tu as le pistolet en main
function aimTick(now) { const on = !!V.save.gun && (V.gunT || 0) > now && !V.inside && !V.driving; let n = on ? npcFront(32, .18) : null;
  if (!V.aimRing) { V.aimRing = new T.Mesh(new T.RingGeometry(.45, .6, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xff2030, transparent: true, opacity: .85, depthWrite: false })); V.S.add(V.aimRing) }
  V.aimRing.visible = !!n; if (n) { const g = n.P.g.position; V.aimRing.position.set(g.x, .05, g.z); V.aimRing.rotation.y += .05 } }
function gunPose(P, on) {
  const hand = boneOf(P, 'RightHand'); if (!hand) return;
  if (!P.gunM) { const g = new T.Group(), mb = new T.MeshStandardMaterial({ color: 0x1a1b1e, metalness: .7, roughness: .35 }), mg = new T.MeshStandardMaterial({ color: 0x2a2b2f, roughness: .7 });
    const add = (w, h, d, m, x, y, z, rx = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.x = rx; g.add(o) };
    add(.032, .035, .19, mb, 0, .05, .06); add(.03, .03, .17, mg, 0, .022, .055); add(.03, .11, .045, mg, 0, -.02, -.02, -.25); add(.008, .02, .04, mb, 0, .0, .02); const mz = new T.Mesh(new T.CylinderGeometry(.007, .007, .02, 8), mb); mz.rotation.x = Math.PI / 2; mz.position.set(0, .05, .16); g.add(mz);
    hand.updateWorldMatrix(true, false); const ws = new T.Vector3(); hand.getWorldScale(ws); g.scale.setScalar(1 / (ws.x || 1)); g.position.set(0, .08 / (ws.x || 1), .03 / (ws.x || 1)); g.rotation.set(-Math.PI / 2, 0, 0); hand.add(g); P.gunM = g }
  P.gunM.visible = on; if (!on) return;
  const f = P.g.rotation.y, fw = new T.Vector3(Math.sin(f), 0, Math.cos(f));
  aimBone(boneOf(P, 'RightArm'), boneOf(P, 'RightForeArm'), fw.clone().add(new T.Vector3(0, .05, 0)).normalize(), 1);
  aimBone(boneOf(P, 'RightForeArm'), boneOf(P, 'RightHand'), fw.clone().add(new T.Vector3(0, .02, 0)).normalize(), 1);
}
// ---------------------------------------------------------------- 📱 le perso tient vraiment son téléphone en main quand tu l'utilises
function phonePose(P, on) {
  const hand = boneOf(P, 'RightHand'); if (!hand) return;
  if (!P.phoneM) { const g = new T.Group(), body = new T.Mesh(new T.BoxGeometry(.08, .16, .012), new T.MeshStandardMaterial({ color: 0x15161a, roughness: .25, metalness: .6 })), scr = new T.Mesh(new T.PlaneGeometry(.072, .148), new T.MeshBasicMaterial({ color: 0x5ab0ff, side: T.DoubleSide }));
    scr.position.z = .0052; g.add(body, scr); hand.updateWorldMatrix(true, false); const ws = new T.Vector3(); hand.getWorldScale(ws); g.scale.setScalar(1 / (ws.x || 1)); g.position.set(0, .09 / (ws.x || 1), .03 / (ws.x || 1)); g.rotation.set(-.3, 0, 0); hand.add(g); P.phoneM = g }
  P.phoneM.visible = on; if (!on) return;
  const f = P.g.rotation.y, fw = new T.Vector3(Math.sin(f), 0, Math.cos(f)), rt = new T.Vector3(Math.cos(f), 0, -Math.sin(f)), dn = new T.Vector3(0, -1, 0);
  aimBone(boneOf(P, 'RightArm'), boneOf(P, 'RightForeArm'), dn.clone().multiplyScalar(.9).add(fw.clone().multiplyScalar(.3)).add(rt.clone().multiplyScalar(-.18)).normalize(), 1);
  aimBone(boneOf(P, 'RightForeArm'), boneOf(P, 'RightHand'), fw.clone().multiplyScalar(.9).add(new T.Vector3(0, .38, 0)).add(rt.clone().multiplyScalar(.28)).normalize(), 1);
  const head = boneOf(P, 'Head'); if (head) head.rotation.x += .35;
}

// ---------------------------------------------------------------- 📅 AUJOURD'HUI : ton programme + 3 missions du jour, toujours visibles
const MISSIONS = [
  ['mall', '🛍️ Fais un tour au centre commercial', s => /^mall(Enter|Porte)$/.test(s.kind)],
  ['mate', '🏠 Rends visite à un coéquipier', s => s.kind === 'mate'],
  ['food', '🍽️ Mange au resto ou en terrasse', s => s.kind === 'food' || s.kind === 'terrasse'],
  ['stade', '🏟️ Passe au stade de ton club', s => s.kind === 'club'],
  ['boutique', '👕 Entre dans une boutique', s => s.kind === 'boutique' || s.kind === 'shop'],
  ['garage', '🚗 Sors une voiture de ton garage', s => s.kind === 'garage'],
  ['cars', '🏎️ Va voir la concession', s => s.kind === 'cars'],
  ['gare', '🚆 Passe à la gare', s => s.kind === 'travel' || s.kind === 'gare'],
  ['fan', '📸 Fais une photo avec un fan', null],
  ['taxi', '🚕 Prends un taxi', null],
  ['home', '🛋️ Rentre chez toi', s => s.kind === 'house' || s.kind === 'home'],
];
function missionsToday() { const k = V.save.cal, M = V.save.mis; if (M && M.d === k.d) return M; let h = (k.d * 2654435761 + (V.save.seed || 7)) >>> 0; const pool = MISSIONS.map(m => m[0]), ids = []; while (ids.length < 3) { h = Math.imul(h ^ (h >>> 13), 1103515245) >>> 0; const id = pool[h % pool.length]; if (!ids.includes(id)) ids.push(id) } return V.save.mis = { d: k.d, ids, done: [] } }
function misDone(id) { const M = missionsToday(); if (!M.ids.includes(id) || M.done.includes(id)) return; M.done.push(id); const gain = 25000 + 15000 * M.done.length; V.save.money += gain; V.save.pop = Math.min(100, (V.save.pop || 0) + 1); save(); const m = MISSIONS.find(q => q[0] === id);
  toastV(`✅ Mission réussie : ${m[1].slice(2)} · +${eur(gain)} · ⭐ popularité +1${M.done.length === 3 ? ' · 🏆 toutes les missions du jour !' : ''}`); V.dayK = null; if (M.done.length === 3) { V.save.money += 100000; save() } }
function misSpot(s) { if (!s) return; for (const [id, , t] of MISSIONS) if (t && t(s)) misDone(id) }
function dayCard() {
  const box = V.root && V.root.querySelector('.vday'); if (!box) return; const k = V.save.cal, M = missionsToday(), key = k.d + ':' + Math.floor(k.t / 5) + ':' + M.done.length + ':' + (V.dayOpen ? 1 : 0) + ':' + JSON.stringify(k.done || {}).length;
  if (V.panelEl || V.spec || (V.inside && V.room && /mall|store|vest|garage/.test(V.room.id))) { box.style.display = 'none'; V.dayK = null; return } box.style.display = 'block'; if (V.dayK === key) return; V.dayK = key;
  const ev = dayEvents(k.d).filter(e => e.k !== 'repos'), nm = typeof nextMatch === 'function' ? nextMatch() : null;
  const st = e => { const dn = (k.done || {})[evKey(k.d, e)]; return dn === 'ok' ? '✅' : dn ? '❌' : e.t + (e.dur || 0) < k.t ? '⌛' : e.t <= k.t ? '▶️' : '🕒' };
  const evH = ev.length ? ev.map(e => `<div>${st(e)} ${e.t ? '<b>' + hm(e.t) + '</b> ' : ''}${e.ic} ${e.n}</div>`).join('') : '<div>🌤️ Journée libre</div>';
  const mH = M.ids.map(id => { const m = MISSIONS.find(q => q[0] === id); return `<div style="${M.done.includes(id) ? 'opacity:.55;text-decoration:line-through' : ''}">${M.done.includes(id) ? '✅' : '⬜'} ${m[1]}</div>` }).join('');
  box.innerHTML = V.dayOpen ? `<div style="display:flex;justify-content:space-between;font-weight:900"><span>📅 ${DOW[k.d % 7]}</span><span>▴</span></div>${evH}${nm ? `<div style="margin-top:4px;color:#ffd34d">⚽ Prochain match : ${nm.e.n} · ${nm.d === k.d ? 'aujourd\'hui' : DOW[nm.d % 7]} ${hm(nm.e.t)}</div>` : ''}<div style="margin-top:6px;font-weight:900">🎯 Missions du jour ${M.done.length}/3</div>${mH}<div style="margin-top:4px;opacity:.7;font-size:10px">Touche pour réduire · 📱 Agenda pour la semaine</div>`
    : `<div style="font-weight:900">📅 ${(ev.find(e => e.t + (e.dur || 0) >= k.t) || ev[0] || { n: 'Journée libre', ic: '🌤️' }).ic} ${(() => { const e = ev.find(e => e.t + (e.dur || 0) >= k.t); return e ? (e.t ? hm(e.t) + ' ' : '') + e.n : 'Journée libre' })()} · 🎯 ${M.done.length}/3 ▾</div>`;
}

// ---------------------------------------------------------------- 🚿 VESTIAIRES du stade : casiers aux noms des joueurs, ton casier, bancs, tableau tactique, douches
const VS = { x: 6000, z: 400 };
function enterVest() {
  const c = V.api.career && V.api.career(), mates = (c && c.mates || []).slice(0, 18), me = V.save.name || (c && c.me) || 'Moi', col = c && c.col || '#1f3f8f';
  if (!V.vestG) { const g = new T.Group(); g.position.set(VS.x, 0, VS.z); V.S.add(g); V.vestG = g;
    const M = o => new T.MeshStandardMaterial(o), B = (w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.receiveShadow = true; g.add(o); return o };
    const tile = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#d9dcdf'; q.fillRect(0, 0, w, h); q.strokeStyle = '#b7bbbf'; q.lineWidth = 3; for (let i = 0; i <= 4; i++) { q.beginPath(); q.moveTo(i * 64, 0); q.lineTo(i * 64, h); q.moveTo(0, i * 64); q.lineTo(w, i * 64); q.stroke() } }); tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.repeat.set(5, 3);
    B(18, .1, 12, M({ map: tile, roughness: .4 }), 0, -.05, 0); B(18, .1, 12, M({ color: 0xf4f4f2 }), 0, 3.4, 0);
    const wallM = M({ color: new T.Color(col).lerp(new T.Color(0xffffff), .65), roughness: .8 }); B(18, 3.4, .2, wallM, 0, 1.7, -6); B(.2, 3.4, 12, wallM, -9, 1.7, 0); B(.2, 3.4, 12, wallM, 9, 1.7, 0); B(18, 3.4, .2, wallM, 0, 1.7, 6);
    // casiers en U avec noms et numéros
    const names = [me].concat(mates.map(m => m.n)), nums = [c && c.num || 10].concat(mates.map(m => m.num || 0)), wood = M({ color: 0x6b4a30, roughness: .55 });
    const slots = []; for (let i = 0; i < 8; i++) slots.push([-7.2 + i * 2.05, -5.4, 0]); for (let i = 0; i < 5; i++) slots.push([-8.4, -3.6 + i * 2.05, Math.PI / 2]); for (let i = 0; i < 5; i++) slots.push([8.4, -3.6 + i * 2.05, -Math.PI / 2]);
    slots.forEach(([x, z, ry], i) => { const nm = names[i]; if (!nm) return; const gg = new T.Group(); gg.position.set(x, 0, z); gg.rotation.y = ry; g.add(gg);
      const add = (w, h, d, m, a, b, cc) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(a, b, cc); gg.add(o); return o };
      add(1.9, 2.6, .9, wood, 0, 1.3, 0); add(1.7, 2.3, .05, M({ color: 0x2b1d14 }), 0, 1.35, .46); add(1.9, .45, .5, M({ color: 0xffffff }), 0, .23, .9);
      const shirt = canvasTex(128, 128, (q, w, h) => { q.fillStyle = col; q.beginPath(); q.moveTo(30, 20); q.lineTo(98, 20); q.lineTo(118, 44); q.lineTo(100, 56); q.lineTo(100, 120); q.lineTo(28, 120); q.lineTo(28, 56); q.lineTo(10, 44); q.closePath(); q.fill(); q.fillStyle = '#fff'; q.font = '900 46px Arial'; q.textAlign = 'center'; q.fillText(String(nums[i] || ''), 64, 96) });
      const sh = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: shirt, transparent: true })); sh.position.set(0, 1.55, .5); gg.add(sh);
      const plate = canvasTex(256, 48, (q, w, h) => { q.fillStyle = i === 0 ? '#ffd34d' : '#111'; q.fillRect(0, 0, w, h); q.fillStyle = i === 0 ? '#111' : '#fff'; let f = 30; q.font = `800 ${f}px Arial`; const t = nm.toUpperCase(); while (q.measureText(t).width > w - 16 && f > 12) { f -= 2; q.font = `800 ${f}px Arial` } q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(t, w / 2, h / 2) });
      const pl = new T.Mesh(new T.PlaneGeometry(1.5, .28), new T.MeshBasicMaterial({ map: plate })); pl.position.set(0, 2.45, .47); gg.add(pl) });
    // tableau tactique, douches
    const tac = canvasTex(512, 320, (q, w, h) => { q.fillStyle = '#1f6b34'; q.fillRect(0, 0, w, h); q.strokeStyle = '#fff'; q.lineWidth = 4; q.strokeRect(14, 14, w - 28, h - 28); q.beginPath(); q.moveTo(w / 2, 14); q.lineTo(w / 2, h - 14); q.stroke(); q.beginPath(); q.arc(w / 2, h / 2, 40, 0, 7); q.stroke(); for (const [x, y, c2] of [[80, 160, '#ffd34d'], [150, 80, '#d7263d'], [150, 240, '#d7263d'], [230, 120, '#d7263d'], [230, 200, '#d7263d'], [320, 160, '#d7263d'], [400, 100, '#d7263d'], [400, 220, '#d7263d']]) { q.fillStyle = c2; q.beginPath(); q.arc(x, y, 12, 0, 7); q.fill() } q.strokeStyle = '#ffd34d'; q.setLineDash([10, 8]); q.beginPath(); q.moveTo(230, 120); q.lineTo(400, 100); q.stroke() });
    const tb = new T.Mesh(new T.PlaneGeometry(3.2, 2), new T.MeshBasicMaterial({ map: tac })); tb.position.set(0, 1.9, 5.88); tb.rotation.y = Math.PI; g.add(tb);
    B(5, .45, .5, M({ color: 0xffffff }), 0, .23, 1.6); for (let k = -3; k <= 3; k += 2) { B(.08, 2.8, .08, M({ color: 0xb9bcc2, metalness: .8 }), 6 + k * .3, 1.4, 4.8); B(.4, .08, .4, M({ color: 0xc9ccd0, metalness: .8 }), 6 + k * .3, 2.7, 4.6) } B(.1, 2.6, 2.6, M({ color: 0xcfe8f2, transparent: true, opacity: .35 }), 4.6, 1.3, 4.6);
    const L = new T.PointLight(0xffffff, 30, 22, 1.5); L.position.set(0, 3, 0); g.add(L) }
  closePanel(); V.inside = true; V.room = { id: 'vest', o: VS, b: [-8.2, 8.2, -4.6, 5.4], cam: [-8.6, 8.6, -5.6, 5.6], cy: 3.1, spots: [
    { x: -7.2, z: -4.2, r: 1.6, kind: 'in', a: 'vcasier', ic: '👕 Mon casier' }, { x: 0, z: 4.6, r: 1.8, kind: 'in', a: 'vtab', ic: '📋 Tableau tactique' }, { x: 6, z: 3.4, r: 1.8, kind: 'in', a: 'vdouche', ic: '🚿 Douche' }, { x: 0, z: -2.6, r: 1.6, kind: 'in', a: 'vout', ic: '⚽ Aller sur la pelouse' }],
    solids: [{ x0: -2.6, x1: 2.6, z0: 1.3, z1: 1.9 }], name: '🚿 Vestiaires' };
  V.me.g.position.set(VS.x, 0, VS.z - 2); V.yaw = 0; V.me.g.rotation.y = 0; V.cam.position.set(VS.x, 2.2, VS.z - 5); roomVis(); toastV('🚿 Les vestiaires : ton casier est marqué à ton nom (en jaune)');
}

// ---------------------------------------------------------------- ⏸️ MI-TEMPS au vestiaire : te changer, te doucher, boire, écouter le coach… et revenir à l'heure
function halftimeVest(H) {
  V.ht = { H, t0: performance.now(), lim: 100, done: {} }; enterVest(); const R = V.room; R.name = '⏸️ Mi-temps · vestiaire';
  for (const q of ['.vdock', '.vday', '.mini', '.vfight', '.vzoom', '.vtop .vspd']) { const e = V.root.querySelector(q); if (e) e.style.display = 'none' }
  V.me.g.position.set(VS.x, 0, VS.z + 1.2); V.yaw = Math.PI; V.me.g.rotation.y = Math.PI; V.cam.position.set(VS.x, 2.3, VS.z + 4.6);
  { const c = V.api.career && V.api.career(), kits = Object.values(V.api.KIT_IMG || {}), mates = (c && c.mates || []).slice(0, 6); V.htPpl = [];
    mates.forEach((m0, i) => { const P = makePerson(Object.assign(randLook(kits), { col: c && c.col || '#1f3f8f', kit: c && c.kit || null })); const x = -6.2 + i * 2.05; P.g.position.set(VS.x + x, 0, VS.z - 4.3); P.g.rotation.y = 0; V.S.add(P.g); try { animate(P, 0, .2); seatPose(P) } catch (e) {} P.g.position.y = -.05; V.htPpl.push(P) });
    const coach = makePerson(Object.assign(randLook(kits), { col: '#111111', kit: null })); coach.g.position.set(VS.x + 2.6, 0, VS.z - 1.6); coach.g.rotation.y = Math.atan2(-2.6, 2.8); V.S.add(coach.g); try { animate(coach, 0, .2) } catch (e) {} V.htPpl.push(coach) }
  R.spots = [{ x: -7.2, z: -4.2, r: 1.6, kind: 'in', a: 'vcasier', ic: '👕 Mettre un maillot propre' }, { x: 6, z: 3.4, r: 1.8, kind: 'in', a: 'vdouche', ic: '🚿 Prendre une douche rapide' }, { x: -3.2, z: 4.6, r: 1.6, kind: 'in', a: 'veau', ic: '🥤 Boire de l\'eau / une boisson' }, { x: 0, z: 4.6, r: 1.8, kind: 'in', a: 'vtab', ic: '📋 Écouter le coach' }, { x: 0, z: -2.6, r: 1.6, kind: 'in', a: 'vout', ic: '⚽ Retourner sur la pelouse' }];
  { const g = V.vestG, f = new T.Mesh(new T.BoxGeometry(.9, 1.8, .6), new T.MeshStandardMaterial({ color: 0xdfe3e8, metalness: .6, roughness: .3 })); f.position.set(-3.2, .9, 5.6); g.add(f); const gl = new T.Mesh(new T.PlaneGeometry(.7, 1.3), new T.MeshStandardMaterial({ color: 0x9fd3ff, emissive: 0x335577, transparent: true, opacity: .7 })); gl.position.set(-3.2, 1, 5.29); gl.rotation.y = Math.PI; g.add(gl);
    for (let k = 0; k < 6; k++) { const b = new T.Mesh(new T.CylinderGeometry(.04, .04, .22, 10), new T.MeshStandardMaterial({ color: k % 2 ? 0x2f80ed : 0xffffff, transparent: true, opacity: .85 })); b.position.set(-3.45 + (k % 3) * .25, .75 + (k > 2 ? .45 : 0), 5.45); g.add(b) } }
  const tm = el('<div class="vhtc" style="position:absolute;left:50%;top:calc(max(10px,env(safe-area-inset-top)) + 4px);transform:translateX(-50%);background:rgba(16,19,27,.9);color:#fff;border-radius:14px;padding:6px 14px;font:900 15px system-ui;z-index:20"></div>'); V.root.appendChild(tm);
  V.htTimer = setInterval(() => { if (!V.ht) return; const left = Math.ceil(V.ht.lim - (performance.now() - V.ht.t0) / 1000), d = V.ht.done; tm.textContent = (left > 0 ? `⏱️ Reprise dans ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : `⏰ En retard de ${-left} s !`) + ` · ${['change', 'douche', 'eau', 'coach'].filter(k => d[k]).length}/4`; tm.style.background = left > 15 ? 'rgba(16,19,27,.9)' : left > 0 ? 'rgba(160,110,0,.95)' : 'rgba(170,30,30,.95)' }, 250);
  toastV('⏸️ Mi-temps : change-toi, douche-toi, bois de l\'eau, écoute le coach… et reviens sur la pelouse avant la reprise !');
}
function htAct(a) { const H = V.ht, d = H.done;
  if (a === 'vcasier') { d.change = 1; return toastV('👕 Maillot propre et sec · tu te sens mieux') }
  if (a === 'vdouche') { d.douche = 1; V.save.forme = Math.min(100, (V.save.forme || 0) + 4); save(); return toastV('🚿 Douche rapide · forme +4 %') }
  if (a === 'veau') { d.eau = 1; V.save.forme = Math.min(100, (V.save.forme || 0) + 3); save(); return toastV('🥤 Tu bois de l\'eau et une boisson isotonique · forme +3 %') }
  if (a === 'vtab') { d.coach = 1; const lines = ['« On presse plus haut. Toi, tu restes entre les lignes. »', '« Ils laissent de l\'espace sur les côtés : on attaque par là. »', '« Concentrés ! Le premier quart d\'heure de la 2e mi-temps est décisif. »']; return toastV('📋 Le coach : ' + lines[(Math.random() * lines.length) | 0]) }
  if (a === 'vout') { const over = (performance.now() - H.t0) / 1000 - H.lim, late = over > 0 ? Math.min(20, Math.ceil(over / 6)) : 0; clearInterval(V.htTimer); for (const P of V.htPpl || []) V.S.remove(P.g); V.ht = null; toastV(late ? '😬 Tu reviens en retard…' : '✅ À l\'heure pour la reprise'); setTimeout(() => { leave(); H.H.done(late) }, 500) } }
function vestAct(a) { if (V.ht) return htAct(a); if (a === 'vout') { const st = V.spots.find(q => q.kind === 'club'); return fadeV(() => { enterStade(st || { x: 0, z: 0 }); V.me.g.position.set(ST.x, 0, ST.z + SG.hz - 2) }) }
  if (a === 'vcasier') return relooking(); if (a === 'vtab') { if (V.api.goCareer) { leave(); V.api.goCareer('hub') } return }
  if (a === 'vdouche') { advance(15, true); V.save.forme = Math.min(100, (V.save.forme || 0) + 5); save(); toastV('🚿 Douche chaude · forme +5 %') } }
// ---------------------------------------------------------------- 🌐 MA VIE EN LIGNE : salon privé avec tes potes (code), ou la ville publique
function netHud() { const b = V.root && V.root.querySelector('.vnetb'); if (!b) return; const n = Object.keys(net.peers).length; b.textContent = n ? '🌐' + n : '🌐' }
function netMenu() {
  const P = Object.entries(net.peers), CN2 = c => (CITIES.find(x => x.id === c) || {}).n || c || '?';
  panel(`<h2>🌐 Ma vie en ligne</h2><p>${net.ok ? '🟢 Connecté' : '🔴 Pas connecté'} · ${net.room ? `Salon privé <b style="font-size:20px;letter-spacing:3px">${net.room}</b> — tes potes entrent ce code pour jouer avec toi (même ville, même stade, même bande)` : `Ville publique de ${cityOf().n} : tu croises tous les joueurs en ligne ici`}</p>
    ${net.room ? '<button class="big sec" data-v="pub">🏙️ Revenir à la ville publique</button>' : '<button class="big" data-v="new">➕ Créer un salon privé pour mes potes</button>'}
    <div style="display:flex;gap:8px;margin:8px 0"><input class="vcode" maxlength="6" placeholder="CODE" style="flex:1;padding:12px;border-radius:12px;border:1px solid #fff3;background:#16213a;color:#fff;font:700 18px Barlow,Arial;letter-spacing:3px;text-transform:uppercase"><button class="big" style="margin:0;width:auto;padding:0 18px" data-v="join">Rejoindre</button></div>
    <h3 style="margin:12px 0 6px">👥 Joueurs en ligne (${P.length})</h3>
    ${P.map(([id, p]) => `<div style="display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.06);border-radius:12px;padding:6px 8px;margin-bottom:6px"><span style="flex:1;font-weight:700">${p.name || 'Joueur'} <small style="opacity:.7">· ${CN2(p.c)}${p.rm ? ' · ' + ({ mall: 'centre commercial', stade: 'stade', home: 'maison', autoroute: 'autoroute', garage: 'garage' }[p.rm] || p.rm) : ''}</small></span><button class="it" style="min-width:0;padding:6px 9px" data-v="go:${id}">📍</button><button class="it" style="min-width:0;padding:6px 9px" data-v="call:${id}">📣</button><button class="it" style="min-width:0;padding:6px 9px" data-v="msg:${id}">💬</button><button class="it" style="min-width:0;padding:6px 9px" data-v="duel:${id}">⚔️</button><button class="it" style="min-width:0;padding:6px 9px" data-v="inv:${id}">🏠</button></div>`).join('') || '<p style="opacity:.7">Personne pour l\'instant. Crée un salon et envoie le code à tes potes !</p>'}
    <h3 style="margin:12px 0 6px">💬 Message rapide à tous</h3><div class="grid">${['Wesh 👋', 'On se rejoint ?', 'Go au stade 🏟️', 'Go match 🎟️', 'Je suis chez moi 🏠', 'Course de voitures ? 🏎️'].map(t => `<button class="it" data-v="say:${t}">${t}</button>`).join('')}</div>
    <button class="big sec" data-v="x">Fermer</button>`,
    v => { if (v === 'x') return closePanel();
      if (v === 'new') { closePanel(); return net.join(Math.random().toString(36).slice(2, 6).toUpperCase()) }
      if (v === 'pub') { closePanel(); return net.join(null) }
      if (v === 'join') { const c = (V.panelEl.querySelector('.vcode').value || '').trim(); if (c.length < 3) return toastV('Entre le code du salon'); closePanel(); return net.join(c) }
      const [k, id] = [v.slice(0, v.indexOf(':')), v.slice(v.indexOf(':') + 1)]; closePanel();
      if (k === 'say') { net.send('msg', { from: net.name, txt: id }); return toastV('💬 Envoyé : ' + id) }
      if (k === 'go') return net.goTo(id);
      if (k === 'call') { net.send('come', { to: id, from: net.name, id: net.id, cn: cityOf().n }); return toastV('📣 Tu l\'appelles') }
      if (k === 'msg') { const t = prompt('Message pour ' + ((net.peers[id] || {}).name || 'lui') + ' :'); if (t) { net.send('msg', { to: id, from: net.name, txt: t.slice(0, 120) }); toastV('💬 Envoyé') } return }
      if (k === 'duel') return net.duel(id);
      if (k === 'inv') { net.invite(id); return toastV('🏠 Invitation envoyée') } });
}
// ---------------------------------------------------------------- 👥 COÉQUIPIERS : chacun a sa maison dans la ville, on va chez eux, on sort ensemble
const hashS = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 };
const MATE_KINDS = ['studio', 'maison', 'villa', 'penthouse'];
function mateHomes() {
  V.mateSpots = []; const c = V.api.career && V.api.career(), R = V.real; if (!c || !R || !c.mates || (c.city ? c.city !== cityOf().id : V.save.homeCity !== cityOf().id)) return;
  const C = R.C, cand = R.polys.filter(P => !P.water && (P.x1 - P.x0) * (P.z1 - P.z0) > 140 && (P.x1 - P.x0) * (P.z1 - P.z0) < 2400 && P.x0 > C.ground[0] + 70 && P.x1 < C.ground[1] - 70 && P.z0 > C.ground[2] + 70 && P.z1 < C.ground[3] - 70);
  if (!cand.length) return; const used = new Set();
  c.mates.slice(0, 14).forEach(m => { let h = hashS(m.n), P = null; for (let t = 0; t < 12 && !P; t++) { const q = cand[(h + t * 7919) % cand.length]; if (!used.has(q)) P = q } if (!P) return; used.add(P);
    // porte : milieu du mur le plus proche d'une rue
    let best = null, bd = 1e9; for (let i = 0; i < P.pts.length; i++) { const [ax, az] = P.pts[i], [bx, bz] = P.pts[(i + 1) % P.pts.length], L = Math.hypot(bx - ax, bz - az); if (L < 4) continue; const mx = (ax + bx) / 2, mz = (az + bz) / 2, q = realRoadNear(R, mx, mz), d = Math.hypot(q.x - mx, q.z - mz); if (d < bd) { bd = d; best = { mx, mz, q } } }
    if (!best) return; const dx = best.q.x - best.mx, dz = best.q.z - best.mz, dl = Math.hypot(dx, dz) || 1, x = best.mx + dx / dl * 1.6, z = best.mz + dz / dl * 1.6;
    const kind = MATE_KINDS[h % 4], street = (best.q.r && best.q.r.name) || 'le quartier';
    const tag = label('🏠 Chez ' + m.n.split(' ').slice(-1)[0], '#9cf'); tag.scale.set(4.4, 1.1, 1); tag.position.set(x, 4.4, z); tag.visible = false; V.world.add(tag);
    const sp = { x, z, r: 3.4, kind: 'mate', mate: m, house: kind, variant: h % 5, street, name: 'Chez ' + m.n }; V.spots.push(sp); V.mateSpots.push(sp) });
}
function lookOf(name) { const h = hashS(name), kits = Object.values(V.api.KIT_IMG || {}); return { skin: h % 6, hair: [0, 0, 2, 3, 4, 1][h % 6], beard: h % 3 === 0 ? 1 + (h >>> 3) % 2 : 0, hairC: (h >>> 5) % 6, col: ['#141416', '#f2f2f2', '#1b2a4a', '#7d8088', '#8b1a1a', '#c8b394'][(h >>> 7) % 6], top: ['hoodie', 'veste', 'doudoune', 'tee'][(h >>> 9) % 4], bot: ['jean', 'jogging', 'jean'][(h >>> 11) % 3], shorts: ['#22304d', '#1a1b1f', '#7d8088'][(h >>> 13) % 3], shoe: ['af1', 'high', 'run'][(h >>> 15) % 3], shoesCol: ['#f4f4f2', '#141416', '#b0001e'][(h >>> 17) % 3], h: .95 + (h % 9) / 100 } }
function enterMate(sp) {
  const m = sp.mate; buildInterior(sp.house, sp.variant); closePanel(); if (V.driving) exitCar();
  V.inside = true; V.room = { id: 'home', o: IN, b: [-9.5, 9.5, -6.5, 6.6], cam: [-9.4, 9.4, -6.5, 6.5], cy: 3.15, spots: V.inSpots.filter(q => q.a === 'sortir' || q.a === 'canape' || q.a === 'tv').concat([{ x: -4.2, z: .8, r: 1.8, kind: 'in', a: 'mate', name: m.n, ic: '💬 ' + m.n.split(' ').slice(-1)[0] }]), solids: V.inSolids, name: '🏠 Chez ' + m.n, mate: sp };
  if (V.mateP) V.S.remove(V.mateP.g); V.mateP = makePerson(lookOf(m.n)); const tg = label(m.n + (m.num ? ' · n°' + m.num : ''), '#9cf'); tg.visible = false; tg.position.y = 2.25; V.mateP.g.add(tg); V.mateP.g.position.set(IN.x - 4.2, 0, IN.z + .2); V.mateP.g.rotation.y = 0; V.S.add(V.mateP.g);
  V.outPos = { x: sp.x, z: sp.z }; V.me.g.position.set(IN.x - 2, 0, IN.z + 5); V.yaw = Math.PI; V.cam.position.set(IN.x - 2, 2, IN.z + 6.5); roomVis(); placeParty();
  toastV(`🏠 ${m.n} t'ouvre la porte : « Vas-y entre, fais comme chez toi ! »`);
}
function mateTalk() {
  const m = V.room.mate.mate, inP = (V.party || []).some(q => q.n === m.n);
  panel(`<h2>💬 ${m.n}</h2><p>« Wesh ! Qu'est-ce qu'on fait ? »</p>
    <button class="big" data-v="match">🏟️ On va voir un match ensemble</button><button class="big sec" data-v="vac">✈️ On part en vacances</button><button class="big sec" data-v="stade">⚽ On va s'entraîner au stade</button>
    ${inP ? '<button class="big sec" data-v="bye">👋 Tu peux rester chez toi</button>' : '<button class="big sec" data-v="come">🚶 Viens avec moi en ville</button>'}<button class="big sec" data-v="x">Rien, je passais</button>`,
    v => { closePanel(); if (v === 'x') return; if (v === 'bye') return partyDrop(m.n); joinParty(m.n);
      if (v === 'match') return matchList(); if (v === 'vac') return vacMenu(); if (v === 'stade') { exitHome(); const st = V.spots.find(q => q.kind === 'club'); if (st) enterStade(st) } else toastV(`🚶 ${m.n} vient avec toi`) });
}
// ---- la bande : les potes qui te suivent partout
function joinParty(n) { V.party = V.party || []; if (V.party.some(q => q.n === n)) return; const P = makePerson(lookOf(n)); const tg = label(n.split(' ').slice(-1)[0], '#7dffb1'); tg.visible = false; tg.scale.set(1.4, .35, 1); tg.position.y = 2.2; P.g.add(tg); const p = V.me.g.position; P.g.position.set(p.x + 1.5, p.y, p.z + 1.5); V.S.add(P.g); V.party.push({ n, P }); partyHud() }
function partyDrop(n) { V.party = (V.party || []).filter(q => { if (n && q.n !== n) return true; V.S.remove(q.P.g); return false }); partyHud(); toastV(n ? `👋 ${n} rentre chez lui` : '👋 Tes potes rentrent chez eux') }
function partyHud() { const el = V.root.querySelector('.vparty'); if (!el) return; const L = V.party || []; el.style.display = L.length ? '' : 'none'; el.textContent = '👥 ' + L.length }
function placeParty() { const p = V.me.g.position; (V.party || []).forEach((q, i) => { q.P.g.position.set(p.x + 1.2 + i * .9, p.y, p.z + 1 + (i % 2)) }) }
function partyTick(dt) { const L = V.party; if (!L || !L.length) return; const p = V.me.g.position, f = V.me.g.rotation.y;
  L.forEach((q, i) => { const g = q.P.g; if (q.seat) { g.position.set(q.seat.x, q.seat.y, q.seat.z); g.rotation.y = q.seat.ry; animate(q.P, 0, dt); seatPose(q.P); return }
    if (V.driving || V.taxi) { g.visible = false; return } g.visible = true;
    const tx = p.x - Math.sin(f) * (1.6 + (i >> 1) * 1.2) + Math.cos(f) * (i % 2 ? 1 : -1) * 1.1, tz = p.z - Math.cos(f) * (1.6 + (i >> 1) * 1.2) - Math.sin(f) * (i % 2 ? 1 : -1) * 1.1, dx = tx - g.position.x, dz = tz - g.position.z, d = Math.hypot(dx, dz);
    if (d > 25) { g.position.set(tx, p.y, tz); return } const sp = d > .4 ? Math.min(9, d * 2.2) : 0; if (sp) { g.position.x += dx / d * sp * dt; g.position.z += dz / d * sp * dt; g.rotation.y = Math.atan2(dx, dz) } g.position.y = p.y; animate(q.P, sp, dt) }) }
function partyMenu() { const L = V.party || []; panel(`<h2>👥 Ta bande</h2><p>${L.map(q => q.n).join(', ') || 'Personne'}</p><button class="big" data-v="m">🏟️ Aller voir un match</button><button class="big sec" data-v="v">✈️ Partir en vacances</button><button class="big sec" data-v="d">👋 Tout le monde rentre</button><button class="big sec" data-v="x">Fermer</button>`, v => { closePanel(); if (v === 'm') matchList(); if (v === 'v') vacMenu(); if (v === 'd') partyDrop() }) }
// ---------------------------------------------------------------- 🎟️ LES MATCHS À ALLER VOIR (Ligue des Champions + championnats), en tribune avec les potes
const WCLUBS = [['Real Madrid', 'madrid', 'Santiago Bernabéu', '#ffffff', '#1b2a6b', 92], ['Atlético de Madrid', 'madrid', 'Metropolitano', '#cb3524', '#ffffff', 84], ['FC Barcelone', 'barcelone', 'Spotify Camp Nou', '#a50044', '#004d98', 89], ['Arsenal', 'londres', 'Emirates Stadium', '#ef0107', '#ffffff', 88], ['Chelsea', 'londres', 'Stamford Bridge', '#034694', '#ffffff', 83], ['Tottenham', 'londres', 'Tottenham Hotspur Stadium', '#ffffff', '#132257', 80], ['Paris SG', 'paris', 'Parc des Princes', '#004170', '#da291c', 88], ['Olympique de Marseille', 'marseille', 'Orange Vélodrome', '#2faee0', '#ffffff', 80], ['Olympique Lyonnais', 'lyon', 'Groupama Stadium', '#ffffff', '#1b3f8f', 79], ['AS Monaco', 'monaco', 'Stade Louis-II', '#e51b22', '#ffffff', 78], ['Bayern Munich', 'munich', 'Allianz Arena', '#dc052d', '#ffffff', 90], ['Manchester City', 'manchester', 'Etihad Stadium', '#6cabdd', '#ffffff', 91], ['Liverpool', 'liverpool', 'Anfield', '#c8102e', '#ffffff', 89], ['Inter Milan', 'milan', 'San Siro', '#0068a8', '#111111', 86], ['Juventus', 'turin', 'Allianz Stadium', '#111111', '#ffffff', 83], ['Borussia Dortmund', 'dortmund', 'Signal Iduna Park', '#fde100', '#111111', 82]]
  .map(([n, city, st, c1, c2, f]) => ({ n, city, st, c1, c2, f }));
function upcomingMatches() {
  const k = V.save.cal, out = [], mine = new Set(); for (let d = k.d; d < k.d + 15; d++) if (dayEvents(d).some(e => e.k === 'match')) mine.add(d);
  const ok = c => CITIES.some(x => x.id === c.city);
  for (let d = k.d; d < k.d + 15; d++) { const dow = d % 7; if (mine.has(d)) continue; const comp = dow === 1 || dow === 2 ? 'Ligue des Champions' : dow === 5 || dow === 6 ? 'Championnat' : null; if (!comp) continue;
    const rnd = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(d * 97 + 13), pool = WCLUBS.filter(ok).slice().sort(() => rnd() - .5);
    const same = comp === 'Championnat' ? (a, b) => countryOf(a.city) === countryOf(b.city) : () => true;
    for (let i = 0; i < pool.length - 1 && out.filter(o => o.d === d).length < 3; i++) { const a = pool[i], b = pool.slice(i + 1).find(x => same(a, x) && !out.some(o => o.d === d && (o.home === x || o.away === x))); if (!b || out.some(o => o.d === d && (o.home === a || o.away === a))) continue; out.push({ d, t: comp === 'Ligue des Champions' ? 1260 : 1200 + ((rnd() * 3) | 0) * 60, comp, home: a, away: b, price: comp === 'Ligue des Champions' ? 120 : 55 }) } }
  return out;
}
function countryOf(city) { return { lyon: 'FR', paris: 'FR', marseille: 'FR', monaco: 'FR', madrid: 'ES', barcelone: 'ES', londres: 'EN', manchester: 'EN', liverpool: 'EN', munich: 'DE', dortmund: 'DE', milan: 'IT', turin: 'IT' }[city] || city }
function matchList() {
  const L = upcomingMatches(), k = V.save.cal, n = (V.party || []).length;
  panel(`<h2>🎟️ Matchs à aller voir</h2><p>Les jours où tu ne joues pas. Billets pour toi${n ? ` + ${n} pote${n > 1 ? 's' : ''}` : ''}. ${n ? '' : 'Va chercher des coéquipiers chez eux pour venir avec toi.'}</p>
    ${L.map((m, i) => `<button class="it" style="width:100%;text-align:left;margin-bottom:6px" data-v="${i}"><b>${m.comp === 'Ligue des Champions' ? '⭐ LDC' : '🏆'} ${m.home.n} – ${m.away.n}</b><br><small>${m.d === k.d ? 'Aujourd\'hui' : DOW[m.d % 7]} ${hm(m.t)} · ${m.home.st} (${(CITIES.find(c => c.id === m.home.city) || {}).n || m.home.city}) · ${eur(m.price * (n + 1))}</small></button>`).join('') || '<p>Aucun match dans les 2 semaines.</p>'}
    <button class="big sec" data-v="x">Fermer</button>`,
    v => { closePanel(); if (v === 'x') return; goMatch(L[+v]) });
}
function goMatch(m, invited) {
  if (net.room && net.ok && !invited) net.send('match', { from: net.name, home: m.home.n, away: m.away.n, comp: m.comp, d: m.d });
  const n = (V.party || []).length; if (!pay(m.price * (n + 1), 'billets')) return; const k = V.save.cal;
  const mins = (m.d - k.d) * 1440 + (m.t - 30 - k.t); if (mins > 0) advance(mins, true);
  const C = CITIES.find(c => c.id === m.home.city), go = () => spectate(m);
  if (C && C.id !== cityOf().id) { toastV(`${C.tr === 'avion' ? '✈️' : '🚆'} Direction ${C.n} pour le match !`); travel(C, C.tr || 'train', go) } else go();
}
function spectate(m) {
  V.spec = { home: m.home, away: m.away, comp: m.comp, sc: [0, 0], min: 0, ev: 0 }; if (V.stadeG) { V.S.remove(V.stadeG); V.stadeG = null } buildStade();
  const st = V.spots.find(q => q.kind === 'club') || { x: 0, z: 0 }; enterStade(st);
  const g = V.stadeG, cr = new T.Group(); g.add(cr); V.specG = cr;
  // tribunes pleines : supporters (couleurs des deux clubs)
  const S = V.stSeats.filter(([x, z]) => Math.random() < .8 && !(Math.abs(x - 4) < 4 && z > 33 && z < 42)), body = new T.InstancedMesh(new T.BoxGeometry(.42, .55, .3), new T.MeshStandardMaterial({ roughness: .9 }), S.length), head = new T.InstancedMesh(new T.SphereGeometry(.14, 8, 6), new T.MeshStandardMaterial({ roughness: .8 }), S.length), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1), col = new T.Color();
  const H1 = new T.Color(m.home.c1), H2 = new T.Color(m.home.c2), A1 = new T.Color(m.away.c1), skins = [0xf1c27d, 0xc68642, 0x8d5524, 0xe0ac69, 0x5c3a21];
  S.forEach(([x, z, ry, y], i) => { const away = x > 30 && z < -10; e.set(0, ry, 0); q.setFromEuler(e); v.set(x, y + .78, z); m4.compose(v, q, one); body.setMatrixAt(i, m4); body.setColorAt(i, away ? A1 : Math.random() < .7 ? H1 : Math.random() < .5 ? H2 : col.setHex(0x2a2d33)); v.set(x, y + 1.2, z); m4.compose(v, q, one); head.setMatrixAt(i, m4); head.setColorAt(i, col.setHex(skins[i % 5])) });
  cr.add(body, head); V.specCrowd = cr;
  // les 22 joueurs et le ballon
  V.specP = []; const N = V.lo ? 7 : 11;
  for (let t = 0; t < 2; t++) for (let i = 0; i < N; i++) { const tm = t ? m.away : m.home, P = makePerson({ skin: (i * 3 + t) % 6, hair: i % 5, hairC: i % 6, col: tm.c1, shorts: tm.c2, shoesCol: '#111', kit: null, h: .97 + (i % 5) / 50 }); const home = [(t ? 1 : -1) * (i === 0 ? 40 : 8 + (i % 4) * 9), ((i % 5) - 2) * 10]; P.g.position.set(ST.x + home[0], 0, ST.z + home[1]); g.add(P.g); P.g.position.set(home[0], 0, home[1]); V.specP.push({ P, t, home, i }) }
  const ball = new T.Mesh(new T.SphereGeometry(.22, 14, 10), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .4 })); ball.position.set(0, .22, 0); g.add(ball); V.specBall = { m: ball, tx: 0, tz: 0, t: 0 };
  // toi et ta bande, assis côte à côte dans la tribune principale
  sitAt(4, 36.5); (V.party || []).forEach((q, i) => { const x = 4 + (i + 1) * .6 * (i % 2 ? -1 : 1) * Math.ceil((i + 1) / 2); q.seat = { x: ST.x + x, y: SG.base + 6 * SG.rise - .5, z: ST.z + 31 + 6 * SG.dep + SG.dep * .55, ry: Math.PI } });
  V.room.name = `🏟️ ${m.comp} · ${m.home.n} – ${m.away.n}`; specBar(true);
  toastV(`🏟️ ${m.home.st} plein à craquer ! ${m.home.n} – ${m.away.n}, coup d'envoi…`);
}
function specBar(on) { const el = V.root.querySelector('.vspec'); if (el) el.style.display = on ? 'flex' : 'none' }
function specTick(dt) {
  const S = V.spec; if (!S || !V.specP || !(V.inside && V.room && V.room.id === 'stade')) return;
  const before = Math.floor(S.min); S.min = Math.min(90, S.min + dt * (S.fast ? 6 : .6)); const B = V.specBall;
  // le ballon va de joueur en joueur, avance vers un but ; le plus proche de chaque équipe le suit
  B.t -= dt; if (B.t <= 0) { const att = Math.random() < .5 ? 0 : 1, dir = att ? -1 : 1; B.tx = Math.max(-40, Math.min(40, B.m.position.x + dir * (6 + Math.random() * 16))); B.tz = Math.max(-24, Math.min(24, B.m.position.z + (Math.random() - .5) * 24)); B.t = 1 + Math.random() * 1.4 }
  B.m.position.x += (B.tx - B.m.position.x) * Math.min(1, dt * 1.6); B.m.position.z += (B.tz - B.m.position.z) * Math.min(1, dt * 1.6);
  for (const p of V.specP) { const g = p.P.g, bx = B.m.position.x, bz = B.m.position.z; let tx = p.home[0] + bx * .35, tz = p.home[1] * .8 + bz * .3; if (p.i === 0) { tx = p.home[0]; tz = Math.max(-3, Math.min(3, bz * .1)) }
    const near = V.specP.filter(q => q.t === p.t && q.i).sort((a, b) => a.P.g.position.distanceToSquared(B.m.position) - b.P.g.position.distanceToSquared(B.m.position))[0]; if (near === p) { tx = bx; tz = bz }
    const dx = tx - g.position.x, dz = tz - g.position.z, d = Math.hypot(dx, dz), sp = d > .5 ? Math.min(7, d * 1.5) : 0; if (sp) { g.position.x += dx / d * sp * dt; g.position.z += dz / d * sp * dt; g.rotation.y = Math.atan2(dx, dz) } else g.rotation.y = Math.atan2(bx - g.position.x, bz - g.position.z); animate(p.P, sp, dt) }
  // occasions et buts (selon le niveau des clubs)
  if (Math.floor(S.min) !== before && S.min < 90) { const ph = S.home.f / (S.home.f + S.away.f); if (Math.random() < .03) { const t = Math.random() < ph + .05 ? 0 : 1; S.sc[t]++; S.jump = 2.5; B.tx = t ? -42 : 42; B.tz = 0; buzz(120); toastV(`⚽ BUUUT ! ${t ? S.away.n : S.home.n} (${Math.floor(S.min)}') · ${S.sc[0]} - ${S.sc[1]}`) } }
  if (S.jump > 0) { S.jump -= dt; V.specCrowd.position.y = Math.abs(Math.sin(S.jump * 9)) * .35 } else V.specCrowd.position.y = 0;
  if (Math.floor(S.min) !== before && V.stScr) { const cv = V.stScr.tex.image; V.stScr.draw(cv.getContext('2d'), cv.width, cv.height); V.stScr.tex.needsUpdate = true }
  const bar = V.root.querySelector('.vspec .t'); if (bar) bar.textContent = `${S.home.n} ${S.sc[0]} - ${S.sc[1]} ${S.away.n} · ${Math.floor(S.min)}'`;
  if (S.min >= 90 && !S.done) { S.done = true; panel(`<h2>🏁 Fin du match</h2><p>${S.comp} · <b>${S.home.n} ${S.sc[0]} - ${S.sc[1]} ${S.away.n}</b></p><p>${(V.party || []).length ? 'Une super soirée au stade avec tes potes 🔥' : 'Quelle ambiance !'}</p><button class="big" data-v="x">Sortir du stade</button>`, () => { closePanel(); endSpectate() }) }
}
function endSpectate() { for (const q of V.party || []) q.seat = null; V.spec = null; specBar(false); if (V.stadeG) { V.S.remove(V.stadeG); V.stadeG = null } V.specP = null; exitStade(); placeParty() }
// ---------------------------------------------------------------- ✈️ VACANCES avec les potes : vol + villa de vacances
const VACS = [['Marbella', '🇪🇸', 'villa', 3800], ['Dubaï', '🇦🇪', 'penthouse', 6500], ['Mykonos', '🇬🇷', 'villa', 4200], ['Miami', '🇺🇸', 'penthouse', 7200], ['Marrakech', '🇲🇦', 'villa', 2600]];
function vacMenu() { const n = (V.party || []).length + 1;
  panel(`<h2>✈️ Partir en vacances</h2><p>${n > 1 ? `Toi + ${n - 1} pote${n > 2 ? 's' : ''}.` : 'Seul ? Va chercher des coéquipiers chez eux.'} 3 jours, vol + villa (attention aux entraînements !).</p><div class="grid">${VACS.map(([v, f, k, p], i) => `<button class="it" data-v="${i}">${f} <b>${v}</b><br><small>${eur(p + 650 * n)}</small></button>`).join('')}</div><button class="big sec" data-v="x">Plus tard</button>`,
    v => { closePanel(); if (v === 'x') return; const [nm, f, kind, p] = VACS[+v]; if (!pay(p + 650 * n, 'vacances')) return; vacGo(nm, f, kind) }) }
function vacGo(nm, f, kind) {
  V.paused = true; const ov = el(`<div class="panel" style="background:linear-gradient(180deg,#6fb7ea,#cfe9fb)"><div style="text-align:center;width:100%"><div style="font-size:64px">✈️</div><h2 style="margin:6px 0">Vol pour ${nm} ${f}</h2><p>Villa de vacances avec piscine…</p></div></div>`); V.root.appendChild(ov);
  setTimeout(() => { ov.remove(); V.paused = false; advance(180, true); buildInterior(kind, 2, 'vac'); V.inside = true; V.vac = nm;
    V.room = { id: 'home', o: IN, b: [-9.5, 9.5, kind === 'villa' ? -13 : -6.5, 6.6], cam: [-9.4, 9.4, kind === 'villa' ? -14 : -6.5, 6.5], cy: 3.15, spots: V.inSpots.filter(q => q.a !== 'sortir').concat([{ x: -2, z: 6.1, r: 1.6, kind: 'in', a: 'vacend', name: 'Rentrer', ic: '✈️ Rentrer' }, { x: 0, z: kind === 'villa' ? -8.5 : 4, r: 2.5, kind: 'in', a: 'vacday', name: 'Profiter', ic: '☀️ Profiter' }]), solids: V.inSolids, name: `🏝️ Vacances à ${nm}`, vac: true };
    V.me.g.position.set(IN.x - 2, 0, IN.z + 4); V.yaw = Math.PI; roomVis(); placeParty(); toastV(`🏝️ Bienvenue à ${nm} ! Piscine, soleil… ☀️ Profiter = une journée de vacances`) }, 2600);
}
function vacAct(a) { if (a === 'vacday') { advance(1440, true); V.save.forme = Math.min(100, (V.save.forme || 0) + 25); save(); toastV('☀️ Une journée au soleil avec la bande · forme +25 %') } if (a === 'vacend') { V.vac = null; const home = CITIES.find(c => c.id === (V.save.homeCity || V.save.city)) || cityOf(); toastV('✈️ Retour à la maison'); travel(home, home.tr === 'avion' ? 'avion' : 'avion') } }
// ---------------------------------------------------------------- 🚗 GARAGE : toutes tes voitures garées chez toi, tu choisis celle que tu prends
const GA = { x: 3600, z: 3000 };
function enterGarage() {
  const cars = V.save.cars || []; if (!cars.length) return toastV('🚗 Ton garage est vide : va à la concession');
  if (V.garG) V.S.remove(V.garG); const g = new T.Group(); g.position.set(GA.x, 0, GA.z); V.S.add(g); V.garG = g; const n = cars.length, W2 = Math.max(16, n * 4.6 + 4);
  const conc = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#8f9092'; q.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { const v = 120 + Math.random() * 40 | 0; q.fillStyle = `rgba(${v},${v},${v},.35)`; q.fillRect(Math.random() * w, Math.random() * h, 2, 2) } }); conc.wrapS = conc.wrapT = T.RepeatWrapping; conc.repeat.set(W2 / 4, 3);
  const fl = new T.Mesh(new T.PlaneGeometry(W2, 12).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: conc, roughness: .35, metalness: .1 })); g.add(fl);
  const wm = new T.MeshStandardMaterial({ color: 0x24262b, roughness: .8 }); for (const [w, d, x, z] of [[W2, .3, 0, -6], [.3, 12, -W2 / 2, 0], [.3, 12, W2 / 2, 0]]) { const b = new T.Mesh(new T.BoxGeometry(w, 4, d), wm); b.position.set(x, 2, z); g.add(b) }
  const ce = new T.Mesh(new T.PlaneGeometry(W2, 12).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: 0x1a1b1f })); ce.position.y = 4; g.add(ce);
  const L = new T.PointLight(0xffffff, 40, 30, 1.4); L.position.set(0, 3.6, 0); g.add(L); V.garLight = L;
  V.garSpots = [{ x: 0, z: 5, r: 2, kind: 'gar', a: 'sortir', ic: '🚪 Sortir', name: 'Porte du garage' }];
  cars.forEach((c, i) => { const x = -W2 / 2 + 4 + i * 4.6; const m = carMesh(c.id, c.col); m.position.set(x, 0, -1.5); m.rotation.y = -Math.PI / 2; g.add(m);
    for (const dx of [-1.6, 1.6]) { const ln = new T.Mesh(new T.PlaneGeometry(.12, 6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffd34d })); ln.position.set(x + dx * 1.4, .01, -1.5); g.add(ln) }
    const spec = CARS_SHOP.find(q => q.id === c.id) || {}; const tg = label((V.save.car === c.id ? '⭐ ' : '') + (spec.n || c.id), V.save.car === c.id ? '#ffd34d' : '#fff'); tg.scale.set(2.6, .65, 1); tg.position.set(x, 2.6, -1.5); tg.visible = false; g.add(tg);
    V.garSpots.push({ x, z: 1.8, r: 2, kind: 'gar', a: 'take', car: c.id, ic: '🔑 ' + (spec.n || c.id), name: spec.n }) });
  closePanel(); V.inside = true; V.room = { id: 'garage', o: GA, b: [-W2 / 2 + .5, W2 / 2 - .5, -5.6, 5.6], cam: [-W2 / 2 + .3, W2 / 2 - .3, -5.8, 5.8], cy: 3.6, spots: V.garSpots, solids: cars.map((c, i) => { const x = -W2 / 2 + 4 + i * 4.6; return { x0: x - 1, x1: x + 1, z0: -3.8, z1: .8 } }), name: '🚗 Ton garage' };
  V.garOut = V.me.g.position.clone(); V.me.g.position.set(GA.x, 0, GA.z + 4); V.yaw = Math.PI; roomVis(); toastV(`🚗 Ton garage · ${n} voiture${n > 1 ? 's' : ''} · choisis celle que tu prends`);
}
function garAct(s) { if (s.a === 'sortir') return exitGarage();
  if (s.a === 'take') { V.save.car = s.car; save(); exitGarage(); callCar(true); toastV('🔑 ' + s.name + ' sortie du garage') } }
function exitGarage() { V.inside = false; V.room = null; if (V.garG) { V.S.remove(V.garG); V.garG = null } let o = V.garOut || { x: 0, z: 0 }; if (V.realR && inBuilding(V.realR, o.x, o.z)) o = escapeOut(V.realR, o.x, o.z); V.me.g.position.set(o.x, 0, o.z); roomVis() }
// ---------------------------------------------------------------- 🌧️ MÉTÉO : certains jours il pleut (pluie autour de toi, ciel gris, sol mouillé)
function weatherFor(d) { const r = Math.sin(d * 12.9898 + (V.save.city || '').length * 3.1) * 43758.5453; const x = r - Math.floor(r), mo = new Date().getMonth(), hiver = mo === 11 || mo <= 1, froid = !/marseille|madrid|barcelone|monaco|rome|naples|lisbonne|seville/.test(V.save.city || ''); if (V.save.wxForce) return V.save.wxForce; return x < .07 ? 'orage' : x < .22 ? 'pluie' : hiver && froid && x < .36 ? 'neige' : x < .45 ? 'nuages' : 'soleil' }
function weatherTick(dt) {
  const k = V.save.cal, w0 = V.inside ? 'interieur' : weatherFor(k.d), w = w0 === 'orage' ? 'pluie' : w0; if (V.wx0 !== w0) { V.wx0 = w0; V.wx = w; if (w0 === 'pluie') toastV('🌧️ Il pleut aujourd\'hui'); if (w0 === 'orage') toastV('⛈️ Orage aujourd\'hui : reste à l\'abri !'); if (w0 === 'neige') toastV('❄️ Il neige !') }
  snowTick(dt, w0 === 'neige'); if (w0 === 'orage') stormTick(dt);
  if (!V.rain) { const N = 1600, geo = new T.BufferGeometry(), pos = new Float32Array(N * 6); for (let i = 0; i < N; i++) { const x = (Math.random() - .5) * 60, y = Math.random() * 30, z = (Math.random() - .5) * 60; pos.set([x, y, z, x + .05, y - .7, z], i * 6) } geo.setAttribute('position', new T.BufferAttribute(pos, 3)); V.rain = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0xaab8c8, transparent: true, opacity: .45 })); V.rain.frustumCulled = false; V.S.add(V.rain) }
  const on = w === 'pluie'; V.rain.visible = on; if (on) { const p = V.cam.position; V.rain.position.set(p.x, 0, p.z); const a = V.rain.geometry.attributes.position.array; for (let i = 1; i < a.length; i += 3) { a[i] -= dt * 28; } for (let i = 0; i < a.length; i += 6) if (a[i + 1] < p.y - 12) { a[i + 1] += 30; a[i + 4] += 30 } V.rain.geometry.attributes.position.needsUpdate = true }
  const dim = w0 === 'orage' ? .38 : w === 'pluie' ? .55 : w0 === 'neige' ? .7 : w === 'nuages' ? .8 : 1; if (V.sun) { V.sunBase = V.sunBase || V.sun.intensity; if (!V.sunSet || V.sunSet !== V.save.cal.t) { V.sunSet = V.save.cal.t } V.sun.intensity = (V.sunDay || V.sun.intensity) * dim } if (V.S.fog && !V.inside && w === 'pluie') V.S.fog.far = Math.min(V.S.fog.far, 420);
}

function snowTick(dt, on) {
  if (!V.snow && on) { const N = 2200, geo = new T.BufferGeometry(), pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) pos.set([(Math.random() - .5) * 70, Math.random() * 30, (Math.random() - .5) * 70], i * 3); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    V.snow = new T.Points(geo, new T.PointsMaterial({ size: .34, map: new T.CanvasTexture(c), transparent: true, depthWrite: false, fog: true })); V.snow.frustumCulled = false; V.S.add(V.snow) }
  if (!V.snow) return; V.snow.visible = on; if (!on) return; const p = V.cam.position; V.snow.position.set(p.x, 0, p.z); const a = V.snow.geometry.attributes.position.array, t = performance.now() / 1000;
  for (let i = 0; i < a.length; i += 3) { a[i + 1] -= dt * 1.6; a[i] += Math.sin(t + i) * dt * .3; if (a[i + 1] < p.y - 10) a[i + 1] += 30 } V.snow.geometry.attributes.position.needsUpdate = true;
}
function stormTick(dt) { if (V.inside) return; V.flash = (V.flash || 0) - dt; if (V.flash < -6 - Math.random() * 10) { V.flash = .18; if (V.au && V.au.A && !V.save.mute) try { const A = V.au.A, o = A.createBufferSource(), len = A.sampleRate * 2.5, b = A.createBuffer(1, len, A.sampleRate), d = b.getChannelData(0); let x = 0; for (let i = 0; i < len; i++) { x = .995 * x + .005 * (Math.random() * 2 - 1); d[i] = x * 14 * Math.exp(-i / len * 3) } o.buffer = b; const gn = A.createGain(); gn.gain.value = .7; o.connect(gn); gn.connect(A.destination); setTimeout(() => o.start(), 600 + Math.random() * 1200) } catch (e) {} }
  if (V.sun) { if (V.flash > 0) V.sun.intensity = 6; } if (V.r) V.r.toneMappingExposure = V.flash > 0 ? 2.2 : 1.08 }
// ---------------------------------------------------------------- 🔊 AMBIANCE SONORE (générée, aucun fichier) : rumeur de la ville, voitures, pluie, foule au stade, vent sur l'autoroute
function audioInit() {
  if (V.au || V.save.mute) return; try { const A = new (window.AudioContext || window.webkitAudioContext)(), len = A.sampleRate * 2, buf = A.createBuffer(1, len, A.sampleRate), d = buf.getChannelData(0); let b = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b = .97 * b + .03 * w; d[i] = b * 3 }
    const mk = (f, q, g) => { const s = A.createBufferSource(); s.buffer = buf; s.loop = true; const fl = A.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = q; const gn = A.createGain(); gn.gain.value = 0; s.connect(fl); fl.connect(gn); gn.connect(A.destination); s.start(); return gn };
    V.au = { A, city: mk(220, .6), rain: mk(3200, .4), crowd: mk(700, .9), wind: mk(400, .3) } } catch (e) { V.au = null }
}
function audioTick() { const U = V.au; if (!U) return; const id = V.inside && V.room ? V.room.id : null, near = V.traffic ? V.traffic.cars.reduce((m, c) => Math.min(m, c.g.position.distanceTo(V.me.g.position)), 1e9) : 1e9, S = V.spec;
  const set = (g, v) => g.gain.setTargetAtTime(v, U.A.currentTime, .4);
  set(U.city, 0); set(U.rain, !id && V.wx === 'pluie' ? .12 : 0); set(U.crowd, id === 'stade' && S ? (S.jump > 0 ? .45 : .14) : id === 'stade' ? .015 : 0); set(U.wind, id === 'autoroute' ? .08 + Math.min(.12, Math.abs(V.car ? V.car.v : 0) / 300) : 0) }
// ---------------------------------------------------------------- 🚕 TAXI · 🗺️ GRAND PLAN · repères 3D
const TAXI_COL = { paris: 0x15171b, londres: 0x111111, lyon: 0xf2f2f2, marseille: 0xf2f2f2, madrid: 0xf4f4f4 };
const fmtD = d => d < 1000 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km';
const taxiPrice = d => Math.max(8, Math.round(4.5 + d * 1.3 / 1000 * 1.9));
function allDest() {
  const L = [], seen = new Set(), p = V.me ? V.me.g.position : { x: 0, z: 0 }, add = (ic, name, sp, grp) => { if (!sp || seen.has(name)) return; seen.add(name); L.push({ ic, name, sp, grp }) }, F = f => V.spots.find(f);
  add('🏠', 'Ma maison', F(s => s.kind === 'house' && s.house === V.save.home), 'Essentiel'); add('🚗', 'Mon garage', F(s => s.kind === 'garage'), 'Essentiel');
  add('🏟️', cityOf().stade || 'Stade', F(s => s.kind === 'club'), 'Essentiel');
  add('🏃', 'Centre d\'entraînement', F(s => s.kind === 'train'), 'Essentiel');
  add('🛍️', V.mallName || 'Centre commercial', F(s => s.kind === 'mallEnter'), 'Essentiel');
  add('🚆', 'Gare', F(s => s.kind === 'travel' && s.mode === 'train'), 'Voyager'); add('✈️', 'Aéroport', F(s => s.kind === 'travel' && s.mode === 'avion'), 'Voyager'); add('🛩️', 'Jet privé', F(s => s.kind === 'pilot'), 'Voyager');
  add('🚗', 'Concession auto', F(s => s.kind === 'cars'), 'Voyager'); add('🚓', 'Commissariat', F(s => s.kind === 'police'), 'Essentiel');
  const SI = { apple: '📱', maillots: '👕', chaussures: '👟', luxe: '💎', immo: '🏡' };
  for (const s of V.mateSpots || []) add('🏠', s.name, s, 'Coéquipiers');
  for (const s of V.spots) if (s.kind === 'shop' && s.name) add(SI[s.shop] || '🛒', s.name, s, 'Magasins');
  for (const s of V.spots) if (s.kind === 'boutique') add('🛍️', s.name, s, 'Magasins');
  for (const s of V.spots) if (s.kind === 'food' && s.name) add('🍽️', s.name, s, 'Manger');
  for (const s of V.spots) if (s.kind === 'resto' && s.name) add('🍷', s.name, s, 'Manger');
  for (const s of V.spots) if (s.kind === 'hotel' && s.name) add('🏨', s.name, s, 'Hôtels');
  for (const s of V.spots) if (s.kind === 'club_nuit') add('🪩', s.name, s, 'Sortir'); for (const s of V.spots) if (s.kind === 'animalerie') add('🐶', s.name, s, 'Magasins');
  for (const s of V.spots) if (s.fmt) add('⚽', { city: 'City stade', five: 'Five (foot à 5)', plage: 'Foot sur la plage' }[s.fmt] || 'Terrain', s, 'Sport');
  if (V.real) { const C = V.real.C; for (const E of (C.extras || []).concat(C.sights || [])) { const at = E.at || [E[1], E[2]], [x, z] = V.real.P(at[0], at[1]); add('📸', E.name || E[0], { x: x + (E.dx || 0), z: z + (E.dz || 30) }, 'Monuments') } }
  for (const d of L) d.d = Math.hypot(d.sp.x - p.x, d.sp.z - p.z); return L;
}
function gridRoute(x0, z0, x1, z1) {
  const A = onRoad(x0, z0), B = onRoad(x1, z1), a = A.node, b = B.node, pts = [[x0, z0], A.p]; let [k, l] = a; pts.push(nodeXY(k, l));
  const dx = Math.sign(b[0] - k), dz = Math.sign(b[1] - l); while (k !== b[0]) { k += dx; pts.push(nodeXY(k, l)) } while (l !== b[1]) { l += dz; pts.push(nodeXY(k, l)) } pts.push(B.p, [x1, z1]); return pts;
}
const routePts = (x0, z0, x1, z1, car) => V.real ? realRoute(V.real, x0, z0, x1, z1, car) : gridRoute(x0, z0, x1, z1);
function taxiMenu() {
  if (V.taxi) return toastV('🚕 Tu es déjà dans le taxi');
  if (V.inside && !(V.room && V.room.id === 'mall')) return toastV('🚕 Sors d\'abord pour prendre un taxi');
  const L = allDest().filter(d => d.d > 30).sort((a, b) => a.d - b.d), groups = ['Essentiel', 'Coéquipiers', 'Voyager', 'Monuments', 'Magasins', 'Manger', 'Sport'].filter(g => L.some(d => d.grp === g));
  panel(`<h2>🚕 Commander un taxi</h2><p>Choisis où tu vas : le taxi arrive, tu montes et il t'emmène par les vraies rues. Pendant le trajet tu peux appuyer sur ⏩ pour arriver direct. Solde : <b>${eur(V.save.money)}</b></p>
    ${groups.map(g => `<h3 style="margin:12px 0 6px">${g}</h3><div class="grid">${L.map((d, i) => [d, i]).filter(([d]) => d.grp === g).map(([d, i]) => `<button class="it" data-v="${i}">${d.ic} <b>${d.name}</b><br><small>${fmtD(d.d)} · ${taxiPrice(d.d)} €</small></button>`).join('')}</div>`).join('')}
    <button class="big sec" data-v="x">Annuler</button>`, v => { closePanel(); if (v !== 'x') taxiGo(L[+v]) });
}
function taxiGo(d) {
  const price = taxiPrice(d.d); if (!pay(price, 'taxi')) return; try { misDone('taxi') } catch (e) {}
  if (V.inside) forceOut();
  if (V.driving) exitCar(); gpsStop(); V.fly = null;
  const p = V.me.g.position, a = V.real ? realRoadNear(V.real, p.x, p.z) : roadNear(p.x, p.z);
  let pts = routePts(a.x, a.z, d.sp.x, d.sp.z, true); if (!pts || pts.length < 2) pts = [[a.x, a.z], [d.sp.x, d.sp.z]];
  if (V.real && pts.length > 3) pts.pop();   // le taxi s'arrête au bord de la rue, pas en traversant un immeuble jusqu'à la porte
  pts = pts.filter((q, i) => !i || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > .3);
  const g = carMesh('berline', TAXI_COL[cityOf().id] || 0xf2f2f2), bb = new T.Box3().setFromObject(g), top = bb.max.y || 1.5;
  const lamp = new T.Mesh(new T.BoxGeometry(.32, .2, .8), new T.MeshStandardMaterial({ color: 0xffd21f, emissive: 0xffd21f, emissiveIntensity: .8 })); lamp.position.set(0, top + .1, 0); g.add(lamp);
  for (const sx of [1, -1]) { const s = sign('TAXI', '#ffd21f', '#111', .78); s.position.set(sx * .17, top + .12, 0); s.rotation.y = sx * Math.PI / 2; g.add(s) }
  V.S.add(g); let tot = 0; for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  V.taxi = { g, pts, i: 0, u: 0, x: pts[0][0], z: pts[0][1], yaw: Math.atan2(-(pts[1][1] - pts[0][1]), pts[1][0] - pts[0][0]), v: 0, d, tot, done: 0 };
  V.me.g.visible = false; for (const c of ['.joy', '.run']) V.root.querySelector(c).style.display = 'none'; V.actBtn.style.display = 'none';
  const bar = V.root.querySelector('.vtaxibar'); bar.style.display = 'flex'; bar.onclick = e => { const t = e.target.closest('[data-t]'); if (!t) return; if (t.dataset.t === 'skip') { advance(Math.max(2, Math.round((V.taxi.tot - V.taxi.done) / 9 / 60)), true); taxiEnd(true) } else taxiEnd(false) };
  toastV(`🚕 Taxi pour ${d.ic} ${d.name} · ${price} € · ${fmtD(tot)}`); save(); hud();
}
function taxiTick(dt) {
  const X = V.taxi, P = X.pts; if (X.i >= P.length - 1) return taxiEnd(true);
  const [ax, az] = P[X.i], [bx, bz] = P[X.i + 1], L = Math.hypot(bx - ax, bz - az) || .01, left = L * (1 - X.u);
  let turn = 0; if (X.i + 2 < P.length) { const a1 = Math.atan2(bz - az, bx - ax), a2 = Math.atan2(P[X.i + 2][1] - bz, P[X.i + 2][0] - bx); turn = Math.abs(Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1))) }
  const rest = X.tot - X.done, vt = rest < 25 ? Math.max(3, rest * .4) : left < 18 && turn > .6 ? 6.5 : 14;
  X.v += (vt - X.v) * Math.min(1, dt * 1.6); let s = X.v * dt; X.done += s;
  while (s > 0 && X.i < P.length - 1) { const [cx, cz] = P[X.i], [dx2, dz2] = P[X.i + 1], LL = Math.hypot(dx2 - cx, dz2 - cz) || .01, r = LL * (1 - X.u); if (s < r) { X.u += s / LL; s = 0 } else { s -= r; X.i++; X.u = 0 } }
  if (X.i >= P.length - 1) return taxiEnd(true);
  const [cx, cz] = P[X.i], [ex, ez] = P[X.i + 1]; X.x = cx + (ex - cx) * X.u; X.z = cz + (ez - cz) * X.u;
  const ty = Math.atan2(-(ez - cz), ex - cx); let dy = ty - X.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); X.yaw += dy * Math.min(1, dt * 5);
  const ox = Math.sin(X.yaw) * 1.6, oz = Math.cos(X.yaw) * 1.6;   // on roule à droite de l'axe
  X.g.position.set(X.x + ox, 0, X.z + oz); X.g.rotation.y = X.yaw; V.me.g.position.set(X.x + ox, 0, X.z + oz);
  { let cy = X.yaw + Math.PI / 2 - V.yaw; cy = Math.atan2(Math.sin(cy), Math.cos(cy)); V.yaw += cy * Math.min(1, dt * 2.5) }   // la caméra reste derrière le taxi (avant elle pouvait se retrouver DANS la voiture : image toute blanche)
  V.root.querySelector('.vtaxit').textContent = `🚕 ${X.d.name} · ${fmtD(Math.max(0, rest))} · ${Math.round(X.v * 3.6)} km/h`;
}
function taxiEnd(arrived) {
  const X = V.taxi; if (!X) return; V.S.remove(X.g); V.taxi = null;
  const p = V.me.g.position; let x = arrived ? X.d.sp.x : X.x - Math.sin(X.yaw) * 3, z = arrived ? X.d.sp.z + 3 : X.z - Math.cos(X.yaw) * 3; if (V.real) { const q = { x, z }; collideReal(V.real, q); x = q.x; z = q.z }
  p.set(x, 0, z); V.me.g.visible = true; for (const c of ['.joy', '.run']) V.root.querySelector(c).style.display = ''; V.actBtn.style.display = ''; V.root.querySelector('.vtaxibar').style.display = 'none';
  if (arrived) { V.yaw = Math.PI; toastV(`🚕 Arrivé : ${X.d.ic} ${X.d.name} · merci, bonne journée !`) } else toastV('🚕 Tu es descendu du taxi');
}
// 🗺️ grand plan de la ville : toutes les destinations, et pour chacune GPS / taxi / téléportation
function bigMap() {
  if (V.inside) return; const L = allDest().sort((a, b) => a.d - b.d), p = V.me.g.position;
  panel(`<h2>🗺️ Plan de ${cityOf().n}</h2><canvas class="bmap" width="720" height="720" style="width:100%;max-width:520px;height:auto;border-radius:16px;background:#1d2330;display:block;margin:0 auto 10px"></canvas>
    <p style="margin:4px 0 8px"><b style="color:#ffd34d">▲</b> toi · <b style="color:#ff4d6d">●</b> lieux. Pour chaque lieu : 🧭 GPS · 🚕 taxi · ⚡ téléport.</p>
    <div style="display:flex;flex-direction:column;gap:6px">${L.map((d, i) => `<div style="display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.06);border-radius:12px;padding:6px 8px"><span style="flex:1;font-weight:700">${d.ic} ${d.name} <small style="opacity:.7">· ${fmtD(d.d)}</small></span><button class="it" style="min-width:0;padding:6px 9px" data-v="g:${i}">🧭</button><button class="it" style="min-width:0;padding:6px 9px" data-v="t:${i}">🚕</button><button class="it" style="min-width:0;padding:6px 9px" data-v="p:${i}">⚡</button></div>`).join('')}</div>
    <button class="big sec" data-v="x">Fermer</button>`, v => { closePanel(); if (v === 'x') return; const [k, i] = v.split(':'), d = L[+i]; if (k === 'g') gpsStart(d.sp, d.name); else if (k === 't') taxiGo(Object.assign(d, { d: Math.hypot(d.sp.x - p.x, d.sp.z - p.z) })); else teleport(d.sp, d.name) });
  const c = V.panelEl && V.panelEl.querySelector('.bmap'); if (!c) return; const g = c.getContext('2d'), W = c.width;
  let x0 = p.x, x1 = p.x, z0 = p.z, z1 = p.z; for (const d of L) if (d.d < 2500) { x0 = Math.min(x0, d.sp.x); x1 = Math.max(x1, d.sp.x); z0 = Math.min(z0, d.sp.z); z1 = Math.max(z1, d.sp.z) }
  const span = Math.max(x1 - x0, z1 - z0) + 160, sc = W / span, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  g.save(); g.translate(W / 2, W / 2); g.translate(-cx * sc, -cz * sc);
  if (V.real) drawRoads(V.real, g, sc); else { g.strokeStyle = '#59606e'; g.lineWidth = ROAD * sc; for (let k = 0; k <= N; k++) { const c0 = nodeXY(k, 0)[0]; g.beginPath(); g.moveTo(c0 * sc, -HALF * sc); g.lineTo(c0 * sc, HALF * sc); g.moveTo(-HALF * sc, c0 * sc); g.lineTo(HALF * sc, c0 * sc); g.stroke() } }
  if (V.gps && V.gps.pts) { g.strokeStyle = '#22d3ff'; g.lineWidth = 5; g.beginPath(); V.gps.pts.forEach(([x, z], i) => i ? g.lineTo(x * sc, z * sc) : g.moveTo(x * sc, z * sc)); g.stroke() }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const d of L) { if (d.grp === 'Manger' || d.grp === 'Magasins') { g.fillStyle = 'rgba(255,77,109,.9)'; g.beginPath(); g.arc(d.sp.x * sc, d.sp.z * sc, 5, 0, 7); g.fill(); continue }
    g.font = '26px Arial'; g.fillText(d.ic, d.sp.x * sc, d.sp.z * sc); g.font = '700 15px Barlow, Arial'; g.fillStyle = '#fff'; g.fillText(d.name.length > 22 ? d.name.slice(0, 21) + '…' : d.name, d.sp.x * sc, d.sp.z * sc + 22) }
  g.restore(); const px = W / 2 + (p.x - cx) * sc, pz = W / 2 + (p.z - cz) * sc; g.save(); g.translate(px, pz); g.rotate(-V.yaw + Math.PI); g.fillStyle = '#ffd34d'; g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -14); g.lineTo(-10, 10); g.lineTo(10, 10); g.closePath(); g.fill(); g.stroke(); g.restore();
  g.fillStyle = '#fff'; g.font = '900 26px Barlow, Arial'; g.fillText('N ↑', 36, 34); g.font = '700 18px Arial'; g.fillText('👆 Touche le plan pour aller où tu veux', W / 2, W - 22);
  // 📍 GPS libre : touche n'importe où sur le plan
  c.style.cursor = 'crosshair'; c.onclick = e => { const r = c.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width * W, mz = (e.clientY - r.top) / r.height * W, wx = cx + (mx - W / 2) / sc, wz = cz + (mz - W / 2) / sc;
    let q = { x: wx, z: wz }; try { if (V.real) { const a = realRoadNear(V.real, wx, wz); if (a) q = { x: a.x, z: a.z } } } catch (er) {} const sp = { x: q.x, z: q.z, name: '📍 Point choisi' }, dd = Math.hypot(q.x - p.x, q.z - p.z);
    panel(`<h2>📍 Point choisi</h2><p>À ${fmtD(dd)} de toi.</p><button class="big" data-v="g">🧭 GPS jusque-là</button><button class="big sec" data-v="t">🚕 Taxi jusque-là</button><button class="big sec" data-v="x">Annuler</button>`, v => { closePanel(); if (v === 'g') gpsStart(sp, '📍 Point choisi'); if (v === 't') taxiGo({ ic: '📍', name: 'Point choisi', sp, d: dd }) }) };
}
// repères flottants au-dessus des lieux importants (on les voit de loin, à travers les immeubles)
function buildMarks() {
  for (const m of V.marks || []) V.S.remove(m.s); V.marks = []; return;   // plus de panneaux flottants dans la ville
  for (const m of V.marks || []) V.S.remove(m.s); V.marks = [];
  for (const d of allDest()) { if (!/Essentiel|Voyager|Monuments/.test(d.grp)) continue; const s = label(d.ic + ' ' + d.name, d.grp === 'Monuments' ? '#ffd34d' : '#ffc83d'); s.material.sizeAttenuation = false; s.material.fog = false; s.material.needsUpdate = true; s.scale.set(.3, .075, 1); s.position.set(d.sp.x, 15, d.sp.z); V.S.add(s); V.marks.push({ s, d }) }
}
function marksTick() {
  if (!V.marks) return; const p = V.me.g.position, show = !V.inside && !V.fly;
  for (const m of V.marks) { const d = Math.hypot(m.d.sp.x - p.x, m.d.sp.z - p.z); m.s.visible = show && d > 22 && d < 900; if (m.s.visible) { m.s.material.opacity = Math.min(1, (d - 22) / 30) * (d > 750 ? Math.max(.25, (900 - d) / 150) : 1); m.s.position.y = 12 + Math.min(30, d * .03) } }
}
// ---------------------------------------------------------------- boucle
function nearest() {
  const p = V.me.g.position; let best = null, bd = 1e9;
  if (V.SO && V.SO.near) { const o = V.SO.near(); if (o) return o }
  if (V.inside) { const R = V.room; for (const s of R.spots) { const d = Math.hypot(R.o.x + s.x - p.x, R.o.z + s.z - p.z); if (d < s.r && d < bd) { bd = d; best = { t: 'spot', s } } }
    if (R.stand && !best && !V.seated && standRow(p.x - R.o.x, p.z - R.o.z) >= 0) best = { t: 'spot', s: { kind: 'st', a: 'sitany', ic: '💺 S\'asseoir', name: 'Tribune · rangée ' + (standRow(p.x - R.o.x, p.z - R.o.z) + 1) } };
    if (R.id === 'shoes') { for (const n of V.shopNpcs) { if (n.role !== 'conseil' || n.cool > 0) continue; const d = Math.hypot(SH.x + n.P.g.position.x - p.x, SH.z + n.P.g.position.z - p.z); if (d < 2.2 && d < bd) { bd = d; best = { t: 'snpc', n } } }
      if (!best) { let bb = null, b2 = 1e9; for (const b of V.shopBays) { const d = Math.hypot(SH.x + b.x - p.x, SH.z + b.z - p.z); if (d < b.r && d < b2) { b2 = d; bb = b } } if (bb) best = { t: 'bay', b: bb } } }
    if (R.id === 'lux') { for (const n of V.luxNpcs || []) { const d = Math.hypot(LX.x + n.P.g.position.x - p.x, LX.z + n.P.g.position.z - p.z); if (d < 2.2 && d < bd) { bd = d; best = { t: 'lnpc', n } } }
      if (!best) { let bb = null, b2 = 1e9; for (const b of V.luxBays) { const d = Math.hypot(LX.x + b.x - p.x, LX.z + b.z - p.z); if (d < b.r && d < b2) { b2 = d; bb = b } } if (bb) best = { t: 'lbay', b: bb } } }
    return best }
  for (const s of V.spots) { const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < s.r && d < bd) { bd = d; best = { t: 'spot', s } } }
  for (const n of V.npcs) { if (n.role === 'passant' && !n.fan) continue; const d = n.P.g.position.distanceTo(p); if (d < 2.6 && d < bd && !n.cool) { bd = d; best = { t: 'npc', n } } }
  for (const id in net.peers) { const q = net.peers[id]; if (!q.P) continue; const d = q.P.g.position.distanceTo(p); if (d < 3 && d < bd) { bd = d; best = { t: 'peer', id, name: q.name } } }
  return best;
}
function spotAct(s) { V.near = { t: 'spot', s }; try { misSpot(s) } catch (e) {} onAction() }
function onAction() {
  const n = V.near; if (!n) return;
  if (n.t === 'fly') return flightMenu();
  if (n.t === 'exit') return exitCar();
  if (n.t === 'car') return enterCar();
  if (n.t === 'npc') return talk(n.n);
  if (n.t === 'bay') return bayMenu(n.b);
  if (n.t === 'lbay') return luxMenu(n.b);
  if (n.t === 'lnpc') return n.n.role === 'caissier' ? luxCheckout() : luxAdvisor();
  if (n.t === 'snpc') return advisor(n.n);
  if (n.t === 'out') return V.SO && V.SO.reopen(n.inv);
  if (n.t === 'peer') return panel(`<h2>🌐 ${n.name}</h2><p>Un autre joueur en ligne. Que veux-tu faire ?</p><button class="big" data-v="duel">⚔️ Le défier en match</button><button class="big sec" data-v="inv">🏠 L'inviter chez moi</button><button class="big sec" data-v="x">Rien</button>`,
    v => { closePanel(); if (v === 'duel') net.duel(n.id); if (v === 'inv') { net.invite(n.id); toastV('Invitation envoyée 📨') } });
  const s = n.s;
  if ((s.kind === 'hotel' || s.kind === 'resto') && V.HOT) return s.a ? V.HOT.act(s) : fadeV(() => s.kind === 'hotel' ? V.HOT.enter(s) : V.HOT.enterResto(s));
  if (V.LO && s.kind === 'club_nuit') return V.LO.club(s); if (V.LO && s.kind === 'animalerie') return V.LO.petShop(); if (V.LO && s.kind === 'lo') return V.LO.act(s);
  if (s.kind === 'in') return inAction(s.a);
  if (s.kind === 'st') return stAction(s.a);
  if (s.kind === 'mall' && V.MALL) return V.MALL.act(s);
  if (s.kind === 'mallPorte' && V.MALL) { const me = V.spots.find(q => q.kind === 'mallEnter'); if (V.gps) gpsStop(); return fadeV(() => V.MALL.enter(me || s)) }
  if (s.kind === 'mallEnter' && V.MALL) { const D = V.mallDoor; if (D && !D.open) { D.open = true; toastV('🚪 Les portes s\'ouvrent…'); setTimeout(() => { if (!V.inside && V.MALL) { if (V.gps) gpsStop(); fadeV(() => V.MALL.enter(s)) } }, 900); return } if (V.gps) gpsStop(); return fadeV(() => V.MALL.enter(s)) }
  if (s.kind === 'vis' && V.IMMO) return V.IMMO.act(s.a);
  if (s.kind === 'sh') return s.a === 'sortir' ? exitShoeShop() : checkout();
  if (s.kind === 'food' && V.MALL && !V.inside) { const FC = { boulangerie: ['#f3e3c3', '#1c1a17'], fastfood: ['#c4161c', '#fff4e0'], pizzeria: ['#0a5aa6', '#f4efe6'], supermarche: ['#0f4c9c', '#f2f4f7'] }[s.food] || ['#333', '#eee']; return fadeV(() => V.MALL.store([s.name, '#' + s.food, FC[0], FC[1]], { x: s.x, z: s.z + 2 })) }
  if (s.kind === 'food') return s.food === 'boulangerie' && V.VIE ? V.VIE.boulangerie() : food(s.food);
  if (s.kind === 'pilot') return startFlight();
  if (s.kind === 'shop') return s.shop === 'chaussures' ? enterShoeShop(s) : s.shop === 'luxe' ? enterLux(s) : shop(s.shop);
  if (s.kind === 'lx') return s.a === 'sortir' ? exitLux() : luxCheckout();
  if (s.kind === 'cars') return carShop();
  if (s.kind === 'travel') return travelSpot(s);
  if (s.kind === 'police') return policeStation(s);
  if (s.kind === 'mate') return enterMate(s);
  if (s.kind === 'garage') return enterGarage();
  if (s.kind === 'gar') return garAct(s);
  if (s.kind === 'shop' && (s.shop === 'apple' || s.shop === 'maillots') && V.MALL) return fadeV(() => V.MALL.store(s.shop === 'apple' ? ['APPLE STORE', '@apple', '#f5f5f7', '#ffffff'] : ['INTERSPORT', '@maillots', '#0b2a6e', '#e8eef8'], { x: s.x, z: s.z + 2 }));
  if (s.kind === 'boutique') { if (V.MALL) return fadeV(() => V.MALL.store(s.S, { x: s.x, z: s.z + 2 })); return }
  if (s.kind === 'autoroute') { if (V.HWY) return V.HWY.menu(s); return toastV('🛣️ Autoroute indisponible') }
  if (s.kind === 'terrasse') return sitTerrace(s);
  if (s.kind === 'club') return clubSpot(s);
  if (s.kind === 'train') return trainSpot();
  if (s.kind === 'house') return house(s.house);
  if (s.kind === 'match') return panel(`<h2>⚽ ${s.name}</h2><p>Lancer un match ici${V.save.friends.some(f => f.inv) ? ' avec tes potes invités' : ''} ?</p><button class="big" data-v="go">Jouer</button><button class="big sec" data-v="x">Plus tard</button>`, v => { if (v === 'go') startFriendly(s.fmt); else closePanel() });
}
function collide(p, o, r) {
  if (V.inside && V.room && V.room.custom) return V.room.custom(p);
  if (V.inside && V.room.ell) ellClamp(p, V.room.o, V.room.ell[0], V.room.ell[1]);
  if (V.inside) { const R = V.room, O = R.o; p.x = Math.max(O.x + R.b[0], Math.min(O.x + R.b[1], p.x)); p.z = Math.max(O.z + R.b[2], Math.min(O.z + R.b[3], p.z)); if (R.stand && p.isVector3) p.y = standY(p.x - O.x, p.z - O.z); for (const b of R.solids) { const x0 = O.x + b.x0 - .3, x1 = O.x + b.x1 + .3, z0 = O.z + b.z0 - .3, z1 = O.z + b.z1 + .3; if (p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1) { const dx = Math.min(p.x - x0, x1 - p.x), dz = Math.min(p.z - z0, z1 - p.z); if (dx < dz) p.x = p.x - x0 < x1 - p.x ? x0 : x1; else p.z = p.z - z0 < z1 - p.z ? z0 : z1 } } return }
  for (const b of V.solids) { if (p.x > b.x0 - .4 && p.x < b.x1 + .4 && p.z > b.z0 - .4 && p.z < b.z1 + .4) { const dx = Math.min(p.x - (b.x0 - .4), b.x1 + .4 - p.x), dz = Math.min(p.z - (b.z0 - .4), b.z1 + .4 - p.z); if (dx < dz) p.x = p.x - (b.x0 - .4) < b.x1 + .4 - p.x ? b.x0 - .4 : b.x1 + .4; else p.z = p.z - (b.z0 - .4) < b.z1 + .4 - p.z ? b.z0 - .4 : b.z1 + .4 } }
  if (!V.inside && V.real) { collideReal(V.real, p, o, r); if (V.street && V.street.hit && V.street.hit(p.x, p.z, (r || .45) * .7)) { if (o) { p.x = o.x; p.z = o.z } } return }
  p.x = Math.max(-HALF - 30, Math.min(HALF + 30, p.x)); p.z = Math.max(-HALF - 30, Math.min(HALF + 32, p.z));
}
// ⤴️ sauter (barre espace ou bouton)
function jump() { if (V.jmp || V.driving || V.taxi || V.ride || V.fly || V.seated || V.paused || V.riding) return; V.jmp = { v: 6.2, h: 0 }; buzz(15) }
function jumpTick(dt) { const J = V.jmp; if (!J || !V.me) return; J.v -= 19 * dt; J.h += J.v * dt; if (J.h <= 0) { V.jmp = null; V.me.root.position.y = 0; return } V.me.root.position.y = J.h / (V.me.g.scale.y || 1) }
// 🚪 sortir de n'importe où, même si la porte est bloquée
function forceOut() {
  closePanel(); const id = V.room && V.room.id; if (!V.inside) return;
  try { if (id === 'home' || id === 'visit') return exitHome(); if (id === 'stade') return V.spec ? endSpectate() : exitStade(); if (id === 'shoes') return exitShoeShop(); if (id === 'lux') return exitLux(); if (id === 'garage') return exitGarage();
    if (id === 'mall' && V.MALL) return V.MALL.exit(); if ((id === 'hotel' || id === 'suite' || id === 'resto') && V.HOT) return V.HOT.forceExit(); if ((id === 'cine' || id === 'club') && V.LO) return V.LO.forceExit(); if (id === 'appart' && V.apDoor) return exitBuilding(); if (id === 'vest' && !V.ht) return vestAct('vout') } catch (e) { console.warn('sortie', e) }
  const o = V.outPos || (V.homes && V.homes[V.save.home] && { x: V.homes[V.save.home][0], z: V.homes[V.save.home][1] }) || { x: 0, z: 0 }; V.inside = false; V.room = null; V.seated = null; V.me.g.position.set(o.x, 0, o.z); try { roomVis() } catch (e) {} toastV('🚪 Tu es dehors');
}
// 📱 netteté automatique (voir mkGov dans index.html) : réglée AVANT de dessiner, sinon l'écran clignotait
function adaptRes(dt) {
  if (!V.r || !V.prMax || V.paused || !window.mkGov) return;
  if (!V.gov) V.gov = window.mkGov({ start: V.pr, max: V.prMax, min: Math.min(V.prMax, V.gfx === 'perf' ? .7 : .9), apply: p => { V.pr = p; V.r.setPixelRatio(p); V.r.setSize(innerWidth, innerHeight, false) } });
  V.gov.tick(dt);
}
function frame(now) {
  if (!V.on) return; if (!window.__cap) requestAnimationFrame(frame); if (V.gate) { V.last = now; return }   // chargement : on ne dessine rien derrière l'écran
  const dt = Math.min(.05, (now - (V.last || now)) / 1000); V.last = now; if (V.VIE) try { V.VIE.tick(dt, now) } catch (e) { console.error(e) } if (V.HOT) try { V.HOT.tick(dt) } catch (e) { console.warn('hôtel', e) } if (V.LO) try { V.LO.tick(dt) } catch (e) { console.warn('loisirs', e) } if (V.NUIT) try { V.NUIT.tick(dt) } catch (e) { console.warn('nuit', e); V.NUIT = null }
  if (V.enterBusy) { V.ebT = V.ebT || now; if (now - V.ebT > 3500) { V.enterBusy = false; V.ebT = 0 } } else V.ebT = 0;   // une entrée ratée ne bloque plus les portes
  { const xb = V.root.querySelector('.vexit'); if (xb) xb.style.display = V.inside && !V.ct && !V.walk && !V.ht ? '' : 'none' }
  if (V.paused && V.me) animate(V.me, 0, dt);
  if (!V.paused && V.fly) flight(dt);
  if (!V.paused && V.driving) { if (V.parking) parkTick(dt); else drive(dt); animate(V.me, 0, dt) }
  if (!V.paused && V.taxi) { taxiTick(dt); animate(V.me, 0, dt) }
  if (!V.paused && !V.driving && !V.fly && !V.riding && !V.taxi) {
    const J = V.joy, kx = (V.keys.ArrowLeft || V.keys.KeyA || V.keys.KeyQ ? 1 : 0) - (V.keys.ArrowRight || V.keys.KeyD ? 1 : 0), kz = (V.keys.ArrowUp || V.keys.KeyW || V.keys.KeyZ ? 1 : 0) - (V.keys.ArrowDown || V.keys.KeyS ? 1 : 0);
    let jx = J.x + kx, jz = J.z + kz; const m = Math.min(1, Math.hypot(jx, jz));
    const run = V.running || V.keys.ShiftLeft, sp = m * (run ? 10.5 : 5.6); V.speed = sp;
    if (V.seated) { if (m > .1) { if (V.seated.lie) V.me.root.rotation.x = 0; V.seated = null; V.me.g.position.y = V.room && V.room.stand ? standY(V.me.g.position.x - ST.x, V.me.g.position.z - ST.z) : 0 } else { animate(V.me, 0, dt); if (V.seated.lie) V.me.root.rotation.x = -Math.PI / 2; else seatPose(V.me); V.me.g.position.y = V.seated.y } }
    else if (m > .05 && !V.camDrag && now - (V.camT || 0) > 900 && jz > -.35) { let d = V.me.g.rotation.y - V.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); V.yaw += d * Math.min(1, dt * 1.7 * m) }   // la caméra se replace doucement derrière toi quand tu avances
    if (m > .05) { const a = Math.atan2(jx, jz) + V.yaw; const vx = Math.sin(a) * sp, vz = Math.cos(a) * sp; const p = V.me.g.position, o0 = { x: p.x, z: p.z }; p.x += vx * dt; p.z += vz * dt; collide(p, o0, .45); const tr = Math.atan2(vx, vz); let d = tr - V.me.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); V.me.g.rotation.y += d * Math.min(1, dt * 10) }
    if (!V.seated) animate(V.me, sp, dt); if (V.punchK) punchPose(V.me, dt);
  }
  if (!V.paused) {
    // PNJ : marchent sur les trottoirs (même quand tu conduis), s'arrêtent pour discuter
    const me = V.me.g.position, pop = V.save.pop, camF = V.cam.getWorldDirection(V.camF || (V.camF = new T.Vector3()));
    V.recT = (V.recT || 0) + dt; const rec = V.real && !V.inside && V.recT > .5; if (rec) V.recT = 0;
    for (const n of V.npcs) {
      if (rec && (n.role === 'passant') && !n.fan && Math.random() < .25 && n.P.g.position.distanceTo(me) > 130) { const sp = sidewalkNear(me.x, me.z, 45, 110); if (sp) { n.P.g.position.set(sp.x, .2, sp.z); n.path = sp.path; n.horiz = sp.horiz; n.seen = false; n.asked = false } }
      if (n.ko) { npcHurtTick(n, dt); continue }
      if (n.angry > 0 && !V.inside && !V.driving) { n.angry -= dt; const g0 = n.P.g, dd = g0.position.distanceTo(me), a = Math.atan2(me.x - g0.position.x, me.z - g0.position.z); g0.rotation.y = a;
        if (dd > 1.3) { g0.position.x += Math.sin(a) * 3.6 * dt; g0.position.z += Math.cos(a) * 3.6 * dt; animate(n.P, 3.6, dt) } else { animate(n.P, 0, dt); n.hitT = (n.hitT || 0) - dt; if (n.hitT <= 0) { n.hitT = 1.1; n.punchK = { t: 0, left: Math.random() < .5, hook: Math.random() < .5 }; setTimeout(() => { if (n.P.g.position.distanceTo(V.me.g.position) < 1.8) { buzz(80); V.save.forme = Math.max(0, (V.save.forme || 100) - 2); toastV('🤕 Il te frappe ! (forme −2 %) · défends-toi 👊 ou cours') } }, 120) } }
        if (n.punchK) punchPose(n.P, dt, n); continue }
      if (n.flee > 0) { n.flee -= dt; const g0 = n.P.g, a = Math.atan2(g0.position.x - me.x, g0.position.z - me.z); const q = { x: g0.position.x + Math.sin(a) * 5.5 * dt, z: g0.position.z + Math.cos(a) * 5.5 * dt }; if (V.real) collideReal(V.real, q, { x: g0.position.x, z: g0.position.z }, .4); g0.position.x = q.x; g0.position.z = q.z; g0.rotation.y = a; if (g0.position.distanceTo(me) < 70) animate(n.P, 5.5, dt); continue }
      if (n.cool > 0) n.cool = Math.max(0, n.cool - dt);
      const g = n.P.g, d = g.position.distanceTo(me), talky = n.role !== 'passant' || n.fan;
      const vis = !V.inside && d < (V.mob ? 55 : 70) && (d < 8 || (g.position.x - V.cam.position.x) * camF.x + (g.position.z - V.cam.position.z) * camF.z > -2); if (g.visible !== vis) g.visible = vis;   // derrière la caméra : pas dessiné if (!vis) { if (n.cool > 0) n.cool = Math.max(0, n.cool - dt); }
      // un passant peut te reconnaître (plus tu es populaire, plus ça arrive) : il vient te demander une photo
      if (n.role === 'passant' && !n.fan && !n.seen && d < 8 && !V.driving && !V.fly && !V.inside) { n.seen = true; if (!V.wanted && (V.fanNext || 0) < performance.now() && Math.random() < .05 + pop / 100 * .12) { V.fanNext = performance.now() + (75 + Math.random() * 120) * 1000; n.fan = true; n.asked = false; n.fanT = 14; fanTag(n, true) } }
      if (d > 14) n.seen = false;
      if (n.fan) { n.fanT -= dt; if (n.fanT <= 0 || V.driving) { n.fan = false; fanTag(n, false); n.cool = 60 } }
      const stop = (talky && d < 2.4) || n.mode !== 'walk' || n.pause > 0;
      if (n.pause > 0) n.pause -= dt; else if (n.mode === 'walk' && Math.random() < dt * .02) n.pause = 2 + Math.random() * 4;   // s'arrête regarder une vitrine
      if (n.fan && d <= 1.8 && !V.panelEl && !n.asked && !V.driving) { n.asked = true; talk(n) }
      if (n.fan && d > 1.8) { const a = Math.atan2(me.x - g.position.x, me.z - g.position.z); g.position.x += Math.sin(a) * 2.2 * dt; g.position.z += Math.cos(a) * 2.2 * dt; g.rotation.y = a; if (d < 60) animate(n.P, 2.2, dt); continue }
      if (!stop && n.path && V.real) { const ox = g.position.x, oz = g.position.z; walkStep(n, g, dt); if (inBuilding(V.real, g.position.x, g.position.z) || (V.street && V.street.hit(g.position.x, g.position.z, .2))) { g.position.x = ox; g.position.z = oz; n.path.dir *= -1; n.path.side *= -1 } }
      else if (!stop) { if (n.horiz) g.position.x += n.dir * n.sp * dt; else g.position.z += n.dir * n.sp * dt; const lim = HALF - 4; if ((n.horiz ? g.position.x : g.position.z) * n.dir > lim) n.dir *= -1; g.rotation.y = n.horiz ? (n.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (n.dir > 0 ? 0 : Math.PI) }
      else if (talky && d < 2.4) { const a = Math.atan2(me.x - g.position.x, me.z - g.position.z); g.rotation.y = a }
      if (d < 72 && (g.visible || !V.mob)) { animate(n.P, stop ? 0 : n.sp, dt * (n.mode === 'walk' ? 1 : .7)); if (n.mode === 'phone' && d < 30) phonePose(n.P, true); if (n.dog) dogTick(n, dt, stop) }
    }
    if (V.inside && V.room && V.room.id === 'shoes') shopPeopleTick(dt);
    if (V.IMMO && V.inside && V.room && V.room.id === 'visit') V.IMMO.tick(dt);
    if (V.inside && V.room && V.room.id === 'lux') for (const n of V.luxNpcs || []) { const g = n.P.g, me = V.me.g.position, a = Math.atan2(me.x - LX.x - g.position.x, me.z - LX.z - g.position.z); if (Math.hypot(me.x - LX.x - g.position.x, me.z - LX.z - g.position.z) < 5) g.rotation.y += Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y)) * Math.min(1, dt * 3); animate(n.P, 0, dt) }
    for (const g of V.guests || []) { const a = Math.atan2(V.me.g.position.x - g.P.g.position.x, V.me.g.position.z - g.P.g.position.z); g.P.g.rotation.y = a; animate(g.P, 0, dt) }
    { const D = V.mallDoor; if (D && !V.inside) { D.o += ((D.open ? 1 : 0) - D.o) * Math.min(1, dt * 4); D.place(); const p = V.me.g.position, dd = Math.hypot(p.x - D.cx, p.z - D.cz); if (D.open && dd < 1.4 && V.MALL) { D.open = false; D.o = 0; D.place(); const sp = V.spots.find(q => q.kind === 'mallEnter'); fadeV(() => V.MALL.enter(sp)) } if (!D.open && dd < 5) D.open = true; if (D.open && dd > 12) D.open = false } if (!V.inside && V.MALL && !V.enterBusy && !V.driving) { const p = V.me.g.position; for (const q of V.spots) if (q.kind === 'mallPorte' && Math.hypot(p.x - q.x, p.z - q.z) < 2.2) { V.enterBusy = true; const me = V.spots.find(z => z.kind === 'mallEnter'); fadeV(() => { V.MALL.enter(me || q); V.enterBusy = false }); break } } }
    if (V.MALL) V.MALL.tick(dt); if (V.HWY) V.HWY.tick(dt); try { partyTick(dt); specTick(dt); weatherTick(dt); audioTick() } catch (e) { console.warn('bande', e) }
    try { policeTick(dt) } catch (e) { console.warn('police', e) } if (V.street && V.street.tick && !V.inside) V.street.tick(performance.now() / 1000);
    if (V.traffic && !V.inside) { V.traffic.tick(dt, V.driving ? null : V.me.g.position, V.me.g.position); if (!V.driving && !V.fly) V.traffic.push(V.me.g.position) }
    if (V.SO) try { V.SO.frame(dt) } catch (e) { console.error(e); V.SO = null }
    try { jumpTick(dt) } catch (e) {} net.tick(dt); try { net.rideTick(dt) } catch (e) { console.warn('passager', e) }
  }
  if (!V.driving && !V.fly) { const vs = V.root.querySelector('.vspeed'); if (vs && vs.textContent) vs.textContent = '' }
  // 🛟 le jeu te croit dans une pièce alors que tu es ailleurs (taxi, téléportation, ami rejoint…) : on réaffiche la ville
  if (V.inside && V.room && V.room.o && V.room.id !== 'autoroute' && V.me) { const q = V.me.g.position, far = Math.hypot(q.x - V.room.o.x, q.z - V.room.o.z) > 420; V.lostT = far ? (V.lostT || 0) + dt : 0; if (V.lostT > .5) { V.lostT = 0; V.inside = false; V.room = null; V.seated = null; q.y = 0; V.r.toneMappingExposure = 1; console.warn('ville : pièce fantôme refermée') } }
  { const rid = V.inside && V.room ? V.room.id : null; if (rid !== V.lastRid || V.world !== V.lastWorld) { V.lastRid = rid; V.lastWorld = V.world; roomVis() } }
  if (!V.paused) tickClock(dt); if (V.creating) { const q = V.root.querySelector('.vday'); if (q) q.style.display = 'none' } else if (V.save) { try { dayCard() } catch (e) { if (!V.dayErr) { V.dayErr = 1; console.warn('jour', e) } } }
  if (!V.paused) { gpsTick(dt); V.mmT = (V.mmT || 0) + dt; if (V.mmT > .1) { V.mmT = 0; minimap() }
    V.near = V.fly ? { t: 'fly' } : V.driving ? { t: 'exit' } : nearest(); if (!V.driving && !V.near && V.car && Math.hypot(V.car.x - V.me.g.position.x, V.car.z - V.me.g.position.z) < 3.2) V.near = { t: 'car' }; const b = V.actBtn;
    if (V.near) { b.style.display = 'block'; b.textContent = V.near.t === 'fly' ? '🛬 Destination' : V.near.t === 'exit' ? '🚪 Sortir' : V.near.t === 'car' ? '🚗 Monter' : V.near.t === 'npc' || V.near.t === 'snpc' ? '💬 Parler' : V.near.t === 'lnpc' ? '💬 Parler' : V.near.t === 'bay' || V.near.t === 'lbay' ? '👀 Regarder' : V.near.t === 'peer' ? '🌐 ' + V.near.name : V.near.t === 'out' ? '🎉 Mes amis' : ({ in: V.near.s && V.near.s.ic, vis: V.near.s && V.near.s.ic, st: V.near.s && V.near.s.ic, mall: V.near.s && V.near.s.ic, mallEnter: '🚪 Ouvrir la porte', mallPorte: '🚪 Entrer · ' + (V.near.s && V.near.s.porte || 'Westfield'), terrasse: '☕ S\'asseoir', police: '🚓 Entrer', autoroute: '🛣️ Autoroute', mate: '🏠 Toquer', garage: '🚗 Garage', gar: V.near.s && V.near.s.ic, boutique: '🛍️ Entrer', sh: V.near.s && V.near.s.ic, lx: V.near.s && V.near.s.ic, food: '🍽️ Manger', pilot: '✈️ Piloter', cars: '🚗 Concession', shop: '🛍️ Entrer', house: '🏠 Entrer', travel: V.near.s.mode === 'avion' ? '✈️ Voyager' : '🚆 Voyager', club: '🏟️ Stade', train: '🏃 S\'entraîner' })[V.near.s.kind] || '⚽ Jouer' } else b.style.display = 'none';
    V.hudPlace.textContent = V.near && V.near.s ? V.near.s.name : V.near && V.near.t === 'out' ? '🎉 ' + V.near.name : V.near && (V.near.t === 'bay' || V.near.t === 'lbay') ? (V.near.t === 'lbay' ? '💎 ' : '👟 ') + V.near.b.name : V.inside ? V.room.name : V.fly ? '✈️ En vol' : '📍 ' + cityOf().n;
  }
  // caméra 3e personne
  marksTick(); if (V.sky) { V.sky.position.copy(V.cam.position); const sk = Math.min(800, V.cam.far * .88); if (V.sky.scale.x !== sk) V.sky.scale.setScalar(sk) }
  if (V.driving || V.taxi) { const c = V.taxi || V.car; const ty = c.yaw + Math.PI / 2; let d = ty - V.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); V.yaw += d * Math.min(1, dt * 3) }
  if (V.fly) { const F = V.fly; let d = (F.yaw + Math.PI / 2) - V.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); V.yaw += d * Math.min(1, dt * 2.5) }
  let p = V.me.g.position, dist = V.creating && V.panelEl ? 3.6 : V.fly ? 24 : V.driving || V.taxi || V.ride ? 10 : V.inside && !V.room.far ? 3.4 : 7.5, h = V.creating && V.panelEl ? 1.7 : V.fly ? 7 : V.driving || V.taxi || V.ride ? 4.2 : V.inside && !V.room.far ? 2.1 : 3.6; { const Z = V.inside ? Math.min(V.zoom || 1, 1.6) : (V.zoom || 1); dist *= Z; h += (Z - 1) * dist * .32; let dd = dist; if (V.real && !V.inside && !V.fly) { const nw = Math.ceil(dist / .3); for (let k = 1; k <= nw; k++) { const f = k * .3; if (inBuilding(V.real, p.x - Math.sin(V.yaw) * f, p.z - Math.cos(V.yaw) * f)) { dd = Math.max(.3, f - (f > 2.6 ? 1.2 : .75)); break } } if ((V.taxi || V.driving || V.ride) && dd < 5) { h += (5 - dd) * 1.7; dd = Math.max(2.4, dd) } }   // la caméra ne traverse plus les murs
  if (V.inside && V.room && V.room.id === 'mall' && V.MALL) { for (let k = 1; k <= 10; k++) { const f = dist * k / 10; if (!V.MALL.camOk(p.x - Math.sin(V.yaw) * f, p.z - Math.cos(V.yaw) * f)) { dd = Math.max(1.8, f - .8); break } } }
  if (V.inside && V.room && V.room.stand && !V.seated && standRow(p.x - ST.x, p.z - ST.z) < 0) { for (let k = 1; k <= 12; k++) { const f = dist * k / 12; if (standRow(p.x - Math.sin(V.yaw) * f - ST.x, p.z - Math.cos(V.yaw) * f - ST.z) >= 0) { dd = Math.max(1.8, Math.min(dd, f - .9)); break } } if (dd < 3.2) h += (3.2 - dd) * 3 }   // au bord de la pelouse, la caméra reste sur la pelouse (sinon la tribune cachait tout)
  const pi = V.pitch || 0, hh = h + pi * dd * .9, ddh = dd * (1 - Math.abs(pi) * .25);
  V.cam.position.lerp(new T.Vector3(p.x - Math.sin(V.yaw) * ddh, p.y + hh + (dist - dd) * .25, p.z - Math.cos(V.yaw) * ddh), 1 - Math.exp(-dt * (dd < dist ? 14 : 7)));
  // un immeuble entre la caméra et toi (sortie de porte, coin de rue) : elle se place tout de suite au bon endroit
  if (V.real && !V.inside && !V.fly) { const c = V.cam.position; for (let k = 1; k <= 8; k++) { const u = k / 8; if (inBuilding(V.real, p.x + (c.x - p.x) * u, p.z + (c.z - p.z) * u)) { c.set(p.x - Math.sin(V.yaw) * ddh, p.y + hh + (dist - dd) * .25, p.z - Math.cos(V.yaw) * ddh); break } } } } if (V.creating && V.panelEl) { const rx = Math.cos(V.yaw) * 1.1, rz = -Math.sin(V.yaw) * 1.1; V.cam.lookAt(p.x + rx, p.y + 1.25, p.z + rz) } else V.cam.lookAt(p.x, p.y + 1.4, p.z);
  // 🌳 les arbres entre la caméra et toi deviennent invisibles (plus d'écran tout vert)
  if (V.treesI && !V.inside) { const TI = V.treesI, c = V.cam.position, pp = V.me.g.position, Z = new T.Matrix4().makeScale(0, 0, 0), want = new Set();
    if (c.y < 14) for (let i = 0; i < TI.pos.length; i++) { const [tx, tz] = TI.pos[i]; if (Math.abs(tx - c.x) > 9 && Math.abs(tx - pp.x) > 9) continue; const ax = pp.x, az = pp.z, bx = c.x - ax, bz = c.z - az, L2 = bx * bx + bz * bz || 1, t = Math.max(0, Math.min(1, ((tx - ax) * bx + (tz - az) * bz) / L2)), dx = ax + bx * t - tx, dz = az + bz * t - tz; if (dx * dx + dz * dz < 12 && t > .15) want.add(i) }
    let ch = false; for (const i of TI.hid) if (!want.has(i)) { TI.put(i, false); ch = true } for (const i of want) if (!TI.hid.has(i)) { TI.put(i, true); ch = true }
    if (ch) { TI.flush(); TI.hid = want } }
  // 📱 cases d'objets trop loin de la caméra : pas dessinées (distance de vue plus courte sur téléphone, très longue en avion)
  V.cullT = (V.cullT || 0) - dt; if (V.cullT <= 0) { V.cullT = .25; const c = V.cam.position; cullCells(c.x, c.z, (V.fly ? 4 : c.y > 30 ? 2.5 : V.mob ? .62 : 1) * (V.cellK || 1)) }
  if (V.stLabels && V.inside && V.room && V.room.id === 'stade') { V.cam.updateMatrixWorld(); const q = V.stQ || (V.stQ = new T.Vector3()); for (const l of V.stLabels) { q.copy(l.position).project(V.cam); l.visible = q.z < 1 && q.y < .62 } }   // étiquette du stade projetée tout en haut de l'écran (sur la barre de boutons) → masquée
  if (V.inside && V.room.ell) ellClamp(V.cam.position, V.room.o, V.room.ell[2], V.room.ell[3]);
  if (V.inside) { const R = V.room, O = R.o; V.cam.position.x = Math.max(O.x + R.cam[0], Math.min(O.x + R.cam[1], V.cam.position.x)); V.cam.position.z = Math.max(O.z + R.cam[2], Math.min(O.z + R.cam[3], V.cam.position.z)); V.cam.position.y = Math.min(R.cy + p.y, V.cam.position.y); if (R.stand) V.cam.position.y = Math.max(V.cam.position.y, standY(V.cam.position.x - O.x, V.cam.position.z - O.z) + 1.4); V.cam.lookAt(p.x, p.y + 1.3, p.z) }
  if (V.look) V.look.o.rotation.y += dt * .6;
  if (V.me.tag) V.me.tag.visible = false;   // pas d'étiquette flottante au-dessus de toi
  { // ombres stables : le soleil se déplace pixel d'ombre par pixel d'ombre (sinon les bords tremblent quand on marche)
    const S = V.sunB || (V.sunB = (() => { const d = new T.Vector3(30, 60, 20).normalize(), r = new T.Vector3(0, 1, 0).cross(d).normalize(); return { d, r, u: d.clone().cross(r), o: new T.Vector3() } })()), c = V.sun.shadow.camera, px = (c.right - c.left) / V.sun.shadow.mapSize.x;
    S.o.set(p.x, 0, p.z); const a = S.o.dot(S.r), b = S.o.dot(S.u); S.o.addScaledVector(S.r, Math.round(a / px) * px - a).addScaledVector(S.u, Math.round(b / px) * px - b);
    V.sun.target.position.copy(S.o); V.sun.position.copy(S.o).add(V.sunO || (V.sunO = new T.Vector3(30, 60, 20))) }
  try { stBallTick(dt) } catch (e) {}
  // les vraies portes des lieux (maison, magasins, resto, police, gare…) : tu marches dedans, ça entre — pas de bouton
  if (!V.inside && !V.driving && !V.taxi && !V.fly && !V.ride && !V.paused && !V.panelEl && !V.enterBusy && V.spots && (V.doorCool || 0) < now) { const p = V.me.g.position, f = V.me.g.rotation.y; for (const q of V.spots) { const d = q.door; if (!d) continue; const dx = p.x - d.x, dz = p.z - d.z; if (Math.abs(dx) > 2 || Math.abs(dz) > 2) continue; const fr = dx * d.nx + dz * d.nz, sd = Math.abs(dx * d.nz - dz * d.nx), face = -(Math.sin(f) * d.nx + Math.cos(f) * d.nz); if (fr < 1.1 && sd < 1.1 && face > .5) { V.doorCool = now + 2500; if (q.kind === 'house' && V.save.houses.includes(q.house)) { if (V.save.home !== q.house) { V.save.home = q.house; save() } enterHome() } else spotAct(q); break } } }
  if (!V.stGate && !V.realR && V.spots && !V.inside) { const sp = V.spots.find(q => q.kind === 'club'); if (sp) V.stGate = { x: sp.x, z: sp.z } }
  if (V.stGate && !V.inside && !V.driving && !V.taxi && !V.fly && !V.ride && !V.enterBusy && !V.paused) { const p = V.me.g.position; if (Math.hypot(p.x - V.stGate.x, p.z - V.stGate.z) < 4) { V.enterBusy = true; const sp = V.spots.find(q => q.kind === 'club') || V.stGate; fadeV(() => { V.enterBusy = false; if (!V.taxi && !V.driving && !V.fly) enterStade(sp) }) } }
  if (V.DOORS) try { V.DOORS.tick(dt) } catch (e) { console.warn('portes', e); V.DOORS = null } apTick(dt);
  try { if (!V.inside) planesTick(dt) } catch (e) {}
  if (V.walk) try { V.walk.tick(dt) } catch (e) { console.warn('entrée', e); V.walk = null }
  if (V.ct) try { V.ct.tick(dt) } catch (e) { console.warn('coach', e) }
  if (V.trip) try { V.trip.tick(dt) } catch (e) { console.warn('voyage', e) }
  if (V.me) phonePose(V.me, !!(V.phoneOpen || V.phoneHold > now) && !V.driving && !V.seated);
  try { aimTick(now) } catch (e) {} if (V.me) try { gunPose(V.me, !!V.save.gun && (V.gunT || 0) > now && !V.driving && !V.seated && !V.inside) } catch (e) {}
  folkTick(dt);
  if (V.gfx === 'mob') { V.fr = (V.fr || 0) + 1; if (!(V.fr & 1)) V.r.shadowMap.needsUpdate = true }
  if (V.sky) V.sky.material.uniforms.tm.value = (now / 1e6) % 1; adaptRes(dt); V.r.render(V.S, V.cam);
  if (V.look) { V.r.autoClear = false; V.r.clearDepth(); V.r.render(V.lookS, V.lookC); V.r.autoClear = true }
}

// ---------------------------------------------------------------- commandes tactiles
function bindControls() {
  V.joy = { x: 0, z: 0 }; V.keys = {}; V.yaw = 0;
  const joy = V.root.querySelector('.joy'), knob = joy.querySelector('i');
  let jid = null, cid = null, cx0 = 0, cy0 = 0;
  const jmove = (t) => { const r = joy.getBoundingClientRect(), x = t.clientX - r.left - r.width / 2, y = t.clientY - r.top - r.height / 2, l = Math.min(1, Math.hypot(x, y) / 55), a = Math.atan2(y, x); V.joy.x = -Math.cos(a) * l; V.joy.z = -Math.sin(a) * l; knob.style.transform = `translate(${Math.cos(a) * l * 45}px,${Math.sin(a) * l * 45}px)` };
  V.root.addEventListener('pointerdown', e => {
    audioInit();
    if (V.paused || e.target.closest('button,.panel,.mini,.vtaxibar,.vzoom,.vfight,.vhw,.vspec')) return; const r = joy.getBoundingClientRect();
    if (e.clientX < innerWidth * .45 && e.clientY > innerHeight * .35 || (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom)) { jid = e.pointerId; jmove(e) }
    else { cid = e.pointerId; cx0 = e.clientX; cy0 = e.clientY; V.camDrag = true }
  });
  V.root.addEventListener('pointermove', e => { if (e.pointerId === jid) jmove(e); else if (e.pointerId === cid) { V.yaw -= (e.clientX - cx0) * .0075; V.pitch = Math.max(-.25, Math.min(.6, (V.pitch || 0) + (e.clientY - cy0) * .004)); cx0 = e.clientX; cy0 = e.clientY; V.camT = performance.now() } });
  const up = e => { if (e.pointerId === jid) { jid = null; V.joy.x = V.joy.z = 0; knob.style.transform = '' } if (e.pointerId === cid) { cid = null; V.camDrag = false; V.camT = performance.now() } };
  V.root.addEventListener('pointerup', up); V.root.addEventListener('pointercancel', up);
  V.kd = e => { V.keys[e.code] = true; if (e.code === 'KeyE' || e.code === 'Enter') onAction(); if (e.code === 'Space' && !V.panelEl && !e.target.closest('input,textarea')) { e.preventDefault(); jump() } if (e.code === 'KeyF') punch(); if (e.code === 'KeyG') shoot(); if (e.code === 'Escape') V.panelEl ? closePanel() : 0 }; V.ku = e => { V.keys[e.code] = false };
  addEventListener('keydown', V.kd); addEventListener('keyup', V.ku);
  const run = V.root.querySelector('.run'); run.addEventListener('pointerdown', () => V.running = true); run.addEventListener('pointerup', () => V.running = false); run.addEventListener('pointerleave', () => V.running = false);
  V.actBtn.addEventListener('click', onAction);
  V.resize = () => { V.r.setSize(innerWidth, innerHeight, false); V.cam.aspect = innerWidth / innerHeight; V.cam.updateProjectionMatrix() }; addEventListener('resize', V.resize);
}

// ---------------------------------------------------------------- ouverture / fermeture
function leave() {
  if (V.htTimer) { clearInterval(V.htTimer); V.htTimer = null } V.ht = null; save(); V.on = false; net.stop(); closePanel(); removeEventListener('keydown', V.kd); removeEventListener('keyup', V.ku); removeEventListener('resize', V.resize);
  FOLK.clear();
  try { V.r.dispose(); V.r.forceContextLoss() } catch (e) {} V.root && V.root.remove(); V.root = null;
}
export const _dbg = { step: (n = 1, ms = 40) => { for (let i = 0; i < n; i++) { V.capT = (V.capT || performance.now()) + ms; frame(V.capT) } }, v: () => V, spot: s => spotAct(s), tp: (s, n) => teleport(s, n), callCar: () => callCar(true), net: () => net, carMesh: (a, b) => carMesh(a, b), rebuild: () => rebuildMe(), coach: (o, cb) => coachTalk(o, cb), punch2: () => punch(), smash: () => smashIn(), wall: () => wallPunch(), walkout: cb => walkout(cb), halftime: d => halftimeVest({ done: d }), travel: (id, mode) => travel(CITIES.find(c => c.id === id), mode), route: (ax, az, bx, bz) => { const a = realRoadNear(V.real, ax, az); return routePts(a.x, a.z, bx, bz, true) }, taxiGo: d => taxiGo(d), allDest: () => allDest(), friendly: f => startFriendly(f), enterMate: s => enterMate(s), join: n => joinParty(n), matches: () => upcomingMatches(), spectate: m => spectate(m), punch: () => punch(), shoot: () => shoot(), home: () => enterHome(), stade: sp => enterStade(sp), sit: (x, z) => sitAt(x, z), rebuild: () => rebuildMe(), jd: () => V.JD, tel: () => V.TEL, so: () => V.SO, gpsTo: (sp, n) => gpsStart(sp, n), lux: () => enterLux(V.spots.find(s => s.shop === 'luxe')), lbay: i => luxMenu(V.luxBays[i]), lclose: id => luxCloseUp(luxOf(id)), lcheck: () => luxCheckout(), skip: n => skipDays(n), next: () => goNextEvent(), agenda: () => { V.tab = 'agenda'; phone() }, adv: m => advance(m, false), shoes: () => enterShoeShop(V.spots.find(s => s.shop === 'chaussures')), bay: i => bayMenu(V.shopBays[i]), closeUp: id => closeUp(prodOf(id)), checkout: () => checkout(), V: () => V, travel: (id, m) => travel(CITIES.find(c => c.id === id), m), press: r => press(r), startFriendly: f => startFriendly(f), clubSpot: () => clubSpot(V.spots.find(s => s.kind === 'club')), stade: () => enterStade(V.spots.find(s => s.kind === 'club')), stAct: a => stAction(a), enter: () => enterCar(), home: () => enterHome(), fly: () => startFlight(), food: k => food(k), gps: k => gpsStart(V.spots.find(s => s.kind === k), k), close: () => closePanel(), callCar: () => callCar(false) };
export async function open(api) {
  if (V.on) return; V.api = api; V.save = load(); V.inside = false; V.room = null; V.inter = null; V.interLights = null; V.shopG = null; V.luxG = null; V.stadeG = null; V.stadeC = null;   // nouvelle scène à chaque ouverture : les pièces en cache (intérieur, boutiques, stade) sont reconstruites dedans ; une pièce (stade, maison…) restée active en quittant ne doit pas suivre à la réouverture
  { const raw = api.career; if (raw && !raw.__club) { api.career = function () { const c = raw.apply(this, arguments); if (c && c.short) { const id = CLUB_CITY[c.short]; if (id) c.city = id; if (CLUB_STADE[c.short]) c.stade = CLUB_STADE[c.short] } return c }; api.career.__club = 1 } }
  { // nouvelle carrière = nouvelle vie : on repart de zéro (argent, amis, maisons, téléphone…), pas les infos de l'ancienne partie
    const c0 = api.career && api.career();
    if (c0 && c0.seed != null && V.save.seed !== c0.seed) { try { localStorage.removeItem(SAVE_KEY) } catch (e) {} V.save = load(); V.save.seed = c0.seed }
  }
  if (!localStorage.getItem(SAVE_KEY)) { const c = api.career && api.career(); if (c && c.city) { V.save.city = c.city; V.save.homeCity = c.city } save() }
  { // chaque club a SA ville : si tu as signé ailleurs, tu déménages dans la ville du nouveau club
    V.moved = null; const c = api.career && api.career(); V.clubStade = c && c.stade || null;
    if (c && c.city) {
      if (!V.save.homeCity) V.save.homeCity = V.save.city === c.city ? c.city : V.save.city;   // anciennes sauvegardes
      if (V.save.homeCity !== c.city) { const C = CITIES.find(x => x.id === c.city); V.moved = C ? C.n : null; V.save.city = c.city; V.save.homeCity = c.city; save() }
    }
  }
  if (!document.getElementById('ville-css')) { const s = document.createElement('style'); s.id = 'ville-css'; s.textContent = css; document.head.appendChild(s) }
  V.root = el(`<div id="ville"><canvas></canvas>
    <div class="vtop"><div class="vstat"><span class="chip vcal">--:--</span><span class="sep"></span><span class="chip vmoney">€</span><button class="btn vspd">×1</button></div><span class="chip vplace">Ville</span><button class="btn vride" style="display:none;background:#1fb954;border:0;border-radius:12px;padding:6px 10px;font-weight:800;color:#fff">🚗</button><button class="btn vexit" style="display:none;background:rgba(255,255,255,.14);border:0;border-radius:12px;padding:6px 10px;font-weight:800;color:#fff">🚪 Sortir</button><span class="chip vnet"></span></div>
    <div class="vdock"><button class="btn vgpsb" aria-label="GPS"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg></button><button class="btn vtaxib" aria-label="Taxi" style="font-size:20px">🚕</button><button class="btn vticket" aria-label="Matchs" style="font-size:20px">🎟️</button><button class="btn vnetb" aria-label="En ligne" style="font-size:16px;font-weight:800">🌐</button><button class="btn vcarb" aria-label="Voiture"><svg viewBox="0 0 24 24"><path d="M5 16V12l2-5h10l2 5v4"/><path d="M3 16h18v3H3z"/><circle cx="7.5" cy="16.5" r=".6"/><circle cx="16.5" cy="16.5" r=".6"/></svg></button><button class="btn vphone" aria-label="Téléphone"><svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg></button><button class="btn vlook" aria-label="Style"><svg viewBox="0 0 24 24"><path d="M8 3l-4 3 2 4 2-1v12h8V9l2 1 2-4-4-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3z"/></svg></button><button class="btn vhome" aria-label="Maison"><svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg></button><button class="btn vquit" aria-label="Quitter"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="vday" style="position:absolute;right:max(10px,env(safe-area-inset-right));top:calc(max(10px,env(safe-area-inset-top)) + 64px);max-width:250px;background:rgba(16,19,27,.86);border:1px solid #ffffff22;border-radius:14px;padding:7px 10px;font-size:11.5px;line-height:1.45;color:#fff;z-index:6;backdrop-filter:blur(10px)"></div><div class="vgps" style="display:none;position:absolute;left:50%;transform:translateX(-50%);top:58px;background:#0b2a3acc;border:1px solid #22d3ff88;border-radius:14px;padding:8px 14px;text-align:center;font-weight:700;min-width:220px"></div><canvas class="mini" width="240" height="240"></canvas><div class="vwanted" style="display:none"></div><button class="btn vparty" style="display:none;position:absolute;left:calc(12px + env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + 250px);font-weight:800">👥</button><div class="vspec" style="display:none;position:absolute;left:50%;transform:translateX(-50%);top:calc(max(10px,env(safe-area-inset-top)) + 40px);background:rgba(10,12,20,.82);border:1px solid #ffd34d88;border-radius:16px;padding:8px 10px;gap:8px;align-items:center;font-weight:800;pointer-events:auto"><span class="t">🏟️</span><button class="btn" data-s="fast">⏩ Accélérer</button><button class="btn" data-s="out">🚪 Partir</button></div><div class="vhw" style="display:none;position:absolute;left:50%;transform:translateX(-50%);top:calc(max(10px,env(safe-area-inset-top)) + 40px);background:rgba(20,50,120,.82);border:1px solid #8fb4ff;border-radius:16px;padding:8px 10px;gap:8px;align-items:center;font-weight:800;pointer-events:auto"><span class="t">🛣️</span><button class="btn" data-h="50">⏩ +50 km</button><button class="btn" data-h="all">🏁 Arriver</button><button class="btn" data-h="q">✖</button></div><div class="vfight"><button class="btn vpunch" aria-label="Coup de poing">👊</button><button class="btn vkick" aria-label="Coup de pied">🦶</button><button class="btn vjump" aria-label="Sauter">⤴️</button><button class="btn vgun" aria-label="Tirer" style="display:none">🔫</button></div><div class="vzoom"><button class="btn" data-z="in">＋</button><button class="btn" data-z="out">－</button></div><div class="vtaxibar" style="display:none;position:absolute;left:50%;transform:translateX(-50%);bottom:calc(22px + env(safe-area-inset-bottom));background:rgba(12,14,20,.78);border:1px solid #ffd21f88;border-radius:18px;padding:10px 12px;gap:10px;align-items:center;font-weight:800;pointer-events:auto"><span class="vtaxit">🚕</span><button class="btn" data-t="skip">⏩ Arriver</button><button class="btn" data-t="stop">🛑 Descendre ici</button></div><div class="vspeed" style="position:absolute;right:150px;bottom:150px;font:900 22px Barlow,Arial;text-shadow:0 2px 6px #000"></div><div class="joy"><i></i></div><button class="run">SPRINT</button><div class="vsteer" style="display:none"><button class="stl" aria-label="Gauche">◀</button><button class="str" aria-label="Droite">▶</button></div><div class="vped" style="display:none"><button class="park">🅿️<small>Se garer</small></button><button class="brk">FREIN<small>recul</small></button><button class="gas">GAZ</button></div><button class="act">Parler</button>
    <div class="panel vload"><div class="card"><h2 class="cn"></h2><p class="st">On prépare ta ville…</p><div class="bar"><i></i></div></div></div></div>`);
  document.body.appendChild(V.root); V.prog = 0;
  { const C = cityOf(), cn = V.root.querySelector('.vload .cn'), L = V.root.querySelector('.vload'), img = { marseille: 'marseille', paris: 'paris' }[C.id] || 'taxi'; cn.textContent = C.n; L.style.backgroundImage = 'linear-gradient(#0b0d1266,#0b0d12f2),url(media/intro/' + img + '.jpg)' }
  PEND.n = PEND.tot = 0; if (!api.halftime) preload(cityOf().id); progress(.05);
  V.actBtn = V.root.querySelector('.act'); V.hudPlace = V.root.querySelector('.vplace'); V.hudNet = V.root.querySelector('.vnet');
  V.root.querySelector('.vquit').onclick = () => { leave(); api.back() };
  V.root.querySelector('.vlook').onclick = () => relooking();
  V.root.querySelector('.vphone').onclick = () => phone();
  V.root.querySelector('.vcal').onclick = () => { V.tab = 'agenda'; phone() };
  V.root.querySelector('.vspd').onclick = () => speedBtn(); V.root.querySelector('.vexit').onclick = () => fadeV(() => forceOut()); V.root.querySelector('.vcal').onclick = () => V.VIE ? V.VIE.timeMenu() : speedBtn(); V.root.querySelector('.vcal').style.cursor = 'pointer';
  V.root.querySelector('.vday').onclick = () => { V.dayOpen = !V.dayOpen; V.dayK = null; dayCard() }; V.root.querySelector('.vgpsb').onclick = () => gpsMenu(); V.root.querySelector('.vgps').onclick = () => { gpsStop(); toastV('🧭 Guidage arrêté') }; V.root.querySelector('.mini').onclick = () => (V.inside && V.room && V.room.id === 'mall' && V.MALL) ? V.MALL.plan() : bigMap(); V.root.querySelector('.vtaxib').onclick = () => taxiMenu(); V.root.querySelector('.vticket').onclick = () => matchList(); V.root.querySelector('.vnetb').onclick = () => netMenu(); V.root.querySelector('.vparty').onclick = () => partyMenu(); V.root.querySelector('.vspec').onclick = e => { const b = e.target.closest('[data-s]'); if (!b || !V.spec) return; if (b.dataset.s === 'fast') { V.spec.fast = !V.spec.fast; b.textContent = V.spec.fast ? '▶️ Normal' : '⏩ Accélérer' } else endSpectate() }; V.root.querySelector('.vhw').onclick = e => { const b = e.target.closest('[data-h]'); if (!b || !V.HWY) return; const h = b.dataset.h; if (h === 'q') V.HWY.quit(); else V.HWY.skip(h === 'all' ? 1e5 : 50) }; V.root.querySelector('.vpunch').onclick = () => punch(); V.root.querySelector('.vkick').onclick = () => kick(); V.root.querySelector('.vjump').onclick = () => jump(); V.root.querySelector('.vgun').onclick = () => shoot(); combatHud(); V.root.querySelector('.vzoom').onclick = e => { const b = e.target.closest('[data-z]'); if (!b) return; V.zoom = Math.max(.7, Math.min(6, (V.zoom || 1) * (b.dataset.z === 'in' ? 1 / 1.4 : 1.4))); toastV(V.zoom > 2.5 ? '🔭 Vue de loin' : V.zoom < .9 ? '🔍 Vue rapprochée' : '🎥 Vue normale') }; { let pd = 0; const two = e => { const t = e.touches; if (t.length !== 2 || [...t].some(q => q.clientX < innerWidth * .45 && q.clientY > innerHeight * .35)) return 0; return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) };   // pincer pour zoomer / dézoomer
    V.root.addEventListener('touchstart', e => { pd = two(e) }, { passive: true }); V.root.addEventListener('touchmove', e => { const d = two(e); if (d && pd) { V.zoom = Math.max(.7, Math.min(6, (V.zoom || 1) * pd / d)); pd = d } }, { passive: true }) }
  V.root.addEventListener('wheel', e => { V.zoom = Math.max(.7, Math.min(6, (V.zoom || 1) * (e.deltaY > 0 ? 1.12 : 1 / 1.12))) }, { passive: true });
  V.root.querySelector('.vcarb').onclick = () => { if (!V.save.car) { toastV('Pas encore de voiture : va à la concession (🧭 GPS → Concession)'); gpsStart(V.spots.find(s => s.kind === 'cars'), 'Concession') } else if (V.driving) exitCar(); else callCar(false) };
  V.mini = V.root.querySelector('.mini');
  V.root.querySelector('.park').onclick = () => autoPark();
  for (const [cls, key] of [['.gas', 'gas'], ['.brk', 'brk'], ['.stl', 'stL'], ['.str', 'stR']]) { const b = V.root.querySelector(cls); const on = v => e => { e.preventDefault(); V[key] = v; b.classList.toggle('on', v) }; b.addEventListener('pointerdown', on(true)); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, on(false)) }
  V.root.querySelector('.vhome').onclick = () => { if (V.fly || V.driving) return toastV('Arrête-toi d\'abord'); if (V.inside) return; const h = V.homes[V.save.home]; if (h) { V.me.g.position.set(h[0], 0, h[1]); enterHome() } };
  const lo = matchMedia('(pointer:coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4; V.mob = matchMedia('(pointer:coarse)').matches; V.lo = V.mob || (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2;   // 📱 téléphone : mode léger
  let gfx = 'auto'; try { gfx = localStorage.getItem('fc_gfx') || 'auto' } catch (e) {} V.gfx = gfx === 'auto' ? (V.mob ? 'mob' : 'qual') : gfx;   // 📱 graphismes : perf / mob (équilibré) / qual
  V.r = new T.WebGLRenderer({ canvas: V.root.querySelector('canvas'), antialias: V.gfx !== 'perf', powerPreference: 'high-performance', stencil: false });
  V.prMax = Math.min(devicePixelRatio || 1, V.gfx === 'perf' ? 1 : V.gfx === 'mob' ? 1.8 : 2); V.gov = null; V.pr = V.gfx === 'qual' ? V.prMax : Math.min(V.prMax, V.gfx === 'perf' ? .9 : 1.5); V.r.setPixelRatio(V.pr); V.r.setSize(innerWidth, innerHeight, false);
  V.r.outputColorSpace = T.SRGBColorSpace; V.r.toneMapping = T.ACESFilmicToneMapping; V.r.toneMappingExposure = 1.08; V.r.shadowMap.enabled = V.gfx !== 'perf'; if (V.gfx === 'mob') V.r.shadowMap.autoUpdate = false; V.r.shadowMap.type = lo ? T.PCFShadowMap : T.PCFSoftShadowMap; V.aniso = Math.min(8, V.r.capabilities.getMaxAnisotropy());
  // 🛟 un objet défectueux ne doit jamais empêcher de dessiner tout le reste : on le cache et on continue
  { const draw = V.r.renderBufferDirect; V.r.renderBufferDirect = function (c, sc, g, m, o, gr) { try { draw(c, sc, g, m, o, gr) } catch (e) { o.visible = false; V.drawErr = (V.drawErr || 0) + 1; if (V.drawErr < 6) console.error('objet caché', o.name || o.type, m.type, e) } } }
  V.S = new T.Scene(); V.S.background = new T.Color(0x9fd0f2); V.S.fog = new T.Fog(0x9fd0f2, 90, 320); V.cam = new T.PerspectiveCamera(60, innerWidth / innerHeight, .25, 900);
  V.hemi = new T.HemisphereLight(0xdff1ff, 0x4a4030, 1.1); V.S.add(V.hemi); V.sky = makeSky(); V.S.add(V.sky); makeEnv();
  V.sun = new T.DirectionalLight(0xfff2dd, 2.6); V.sun.castShadow = V.gfx !== 'perf'; { const q = lo || V.gfx === 'mob' ? 1024 : 2048; V.sun.shadow.mapSize.set(q, q) } const sc = V.sun.shadow.camera; const sh = V.gfx === 'mob' ? 26 : 40; sc.left = sc.bottom = -sh; sc.right = sc.top = sh; sc.far = 160; V.sun.shadow.bias = -.0008; V.sun.shadow.normalBias = .02; V.sun.shadow.intensity = .62; V.S.add(V.sun); V.S.add(V.sun.target);
  try { await loadModel(); progress(.25); await loadAssets(); progress(.4); if (ASSETS) for (const [k, st] of Object.entries(CAR_STYLE)) try { ASSETS[k] = makeCar(T, st) } catch (e) { console.warn('voiture', k, e) } } catch (e) { console.error(e); V.root.querySelector('.vload .card').innerHTML = '<h2>Oups</h2><p>Le monde 3D n\'a pas pu se charger.</p><pre style="white-space:pre-wrap;font-size:12px">' + String(e && e.message || e).replace(/[<>&]/g, '') + '</pre><button class="big" onclick="document.getElementById(\'ville\').remove()">Retour</button>'; return }
  { // 🛟 le téléphone coupe la 3D (mémoire, appli en arrière-plan) : la ville revient toute seule, au même endroit
    const cv = V.r.domElement; let tm = 0, ov = null;
    cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); if (!V.on || V.root !== cv.closest('#ville')) return; try { save() } catch (e) {} if (!ov) { ov = el('<div class="panel" style="z-index:60;background:#0b0d12"><p style="font-weight:800">Un instant, la ville revient…</p></div>'); V.root.appendChild(ov) }
      const go = () => { if (!V.on || !ov) return; if (document.hidden) { tm = setTimeout(go, 1000); return } const a = V.api, me = V.me && !V.inside ? V.me.g.position.clone() : null, yaw = V.yaw; if (V.reopenN > 2) { leave(); a.back && a.back(); return } const n = (V.reopenN || 0) + 1; leave(); open(Object.assign({}, a, { create: false, result: null })).then(() => { V.reopenN = n; if (me && V.me && V.on && !V.inside) { V.me.g.position.copy(me); V.yaw = yaw } }) };
      clearTimeout(tm); tm = setTimeout(go, 2500) });
    cv.addEventListener('webglcontextrestored', () => { clearTimeout(tm); if (ov) { ov.remove(); ov = null } V.last = 0 }) }
  try { const M = await import('./jourdematch.js' + new URL(import.meta.url).search); V.JD = M.makeMatchDay({ V, walkout, coachTalk, panel, closePanel, toastV, hm, DOW, evKey, save, hud, salaryDay, eur, gpsStart, leave, cityOf, simNow, showSim, simLine, endSeasonPrompt, dayEvents }) } catch (e) { console.error('jour de match indisponible', e); V.JD = null }
  try { const M = await import('./telephone.js' + new URL(import.meta.url).search); V.TEL = M.makePhone({ V, panel, closePanel, toastV, hm, DOW, save, hud, dayEvents, gpsStart, leave, phone, coachName: () => V.JD ? V.JD.coachName() : 'du club' }) } catch (e) { console.error('téléphone indisponible', e); V.TEL = null }
  V.SO = null; if (V.TEL) try { const M = await import('./sorties.js' + new URL(import.meta.url).search); V.SO = M.makeOutings({ V, TEL: () => V.TEL, makePerson, label, animate, panel, closePanel, toastV, hm, save, advance, pay, food, friendly: (f, n) => startFriendly(f, n), spotAct, IN, stade: { o: ST, loge: ST_LOGE }, enterStade: () => enterStade(V.spots.find(s => s.kind === 'club')) }) } catch (e) { console.error('sorties indisponibles', e); V.SO = null }
  V.VIE = null; try { const M = await import('./vie.js' + new URL(import.meta.url).search); V.VIE = M.makeVie({ V, T, IN, panel, closePanel, toastV, pay, save, hud, advance, sleep, exitHome, enterHome, makePerson, randLook: k => randLook(k || Object.values(V.api.KIT_IMG || {})), animate, gpsStart, spawnGuests, phonePose, hm, DOW, dayEvents, speedBtn, showSim, friendly: (f, n) => startFriendly(f, n) }) } catch (e) { console.error('vie indisponible', e) }
  V.HOT = null; try { V.HOT = makeHotels({ V, T, makePerson, randLook: k => randLook(k || Object.values(V.api.KIT_IMG || {})), animate, seatPose, panel, closePanel, exitCar, roomVis, toastV, fadeV, pay, save, hud, advance, sleep, hm, cityId: () => cityOf().id, blackout: (t, ms, cb) => V.VIE ? V.VIE.blackout(t, ms, cb) : cb && cb() }) } catch (e) { console.error('hôtels indisponibles', e) }
  V.NUIT = null; try { V.NUIT = makeNuit(V, T) } catch (e) { console.warn('nuit', e) }
  V.LO = null; try { V.LO = makeLoisirs({ V, T, makePerson, randLook: k => randLook(k || Object.values(V.api.KIT_IMG || {})), animate, seatPose, panel, closePanel, roomVis, toastV, fadeV, pay, save, advance, blackout: (t, ms, cb) => V.VIE ? V.VIE.blackout(t, ms, cb) : cb && cb() }) } catch (e) { console.error('loisirs indisponibles', e) }
  V.IMMO = null; try { const M = await import('./immo.js' + new URL(import.meta.url).search); V.IMMO = M.makeImmo({ V, HOUSES, IN, buildInterior, makePerson, label, animate, panel, closePanel, toastV, pay, save, hud, advance, gpsStart, cityOf, exitCar }) } catch (e) { console.error('immobilier indisponible', e); V.IMMO = null }
  V.HWY = null; try { const M = await import('./autoroute.js' + new URL(import.meta.url).search); V.HWY = M.makeHighway({ V, T, panel, closePanel, toastV, pay, save, hud, advance, eur, carMesh, sign, canvasTex, arrive: (C, m) => arriveIn(C, m), CITIES, cityOf, callCar, syncCar, buzz }) } catch (e) { console.error('autoroute', e) }
  V.MALL = null; try { const M = await import('./mall.js' + new URL(import.meta.url).search); V.MALL = M.makeMall({ V, T, label, cityId: () => cityOf().id, makePerson, seatPose, cinema: n => V.LO && V.LO.cinema(n), randLook: () => randLook(Object.values(V.api.KIT_IMG)), animate, panel, closePanel, toastV, save, pay, advance, food: k => k === 'boulangerie' && V.VIE ? V.VIE.boulangerie() : food(k), shop, hud, relook: () => relooking(), rebuildMe: () => { rebuildMe(); net.sendLook && net.sendLook() } }) } catch (e) { console.error('centre commercial', e) }
  if (api.halftime) { V.realR = null; V.real = null; V.world = new T.Group(); V.S.add(V.world); V.homes = V.homes || {}; V.spots = []; V.solids = []; V.npcs = []; V.traffic = null; T.Cache.enabled = false; T.Cache.clear(); rebuildMe(); bindControls(); V.root.querySelector('.vload').remove(); V.on = true; V.last = 0; requestAnimationFrame(frame); halftimeVest(api.halftime); return }
  syncWeek(); V.realR = await loadRealSafe(cityOf().id); V.world = buildCity(V.S); setDay(); try { buildMarks() } catch (e) { console.warn('repères', e) }
  rebuildMe(); const h = V.homes[V.save.home] || [0, 0]; V.me.g.position.set(h[0], 0, h[1] + 2); V.yaw = Math.PI; V.cam.position.set(h[0], 6, h[1] + 12);
  spawnNPCs(); spawnWomen(); spawnGuests(); bindControls(); V.yaw = Math.PI;
  V.on = true; V.last = 0; requestAnimationFrame(frame); { const root = V.root; await cityReady(); if (V.root !== root || !V.on) return; const L = root.querySelector('.vload'); if (L) { L.style.opacity = 0; setTimeout(() => L.remove(), 350) } }
  if (api.create || !V.save.created) setTimeout(() => creator(true), 400);
  else if (V.save.back && V.save.back.k === 'train') { const b = V.save.back; V.save.back = null; V.me.g.position.set(b.x, 0, b.z); V.cam.position.set(b.x, 6, b.z + 10); save(); setTimeout(() => { if (b.m) advance(b.m, true); hud(); toastV('💪 Séance terminée : te revoilà en ville') }, 600) }
  else if (api.result) setTimeout(() => { if (/carrière/.test(api.result)) { const h = V.homes[V.save.home]; if (h) V.me.g.position.set(h[0], 0, h[1]); syncWeek(); if (V.save.cal.t < 1320) V.save.cal.t = 1350; setDay(); save(); hud(); toastV('De retour à la maison après le match 🏠'); const cc = V.api.career && V.api.career(); if (V.VIE && cc && cc.last) V.VIE.afterMatch(cc.last) } else press(api.result) }, 600);
  hud(); if (V.TEL) V.TEL.badge(); if (V.moved) toastV('📦 Nouveau club : tu as emménagé à ' + V.moved + ' !'); else toastV('Bienvenue à ' + cityOf().n + ' 🏙️ Bouge avec le joystick, parle aux gens, entre partout !');
  net.start();
}
