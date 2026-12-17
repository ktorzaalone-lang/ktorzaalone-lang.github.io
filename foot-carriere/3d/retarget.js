// Retarget d'animations Mixamo (joueur_reel.glb) vers les personnages MPFB (rig « mixamo » MakeHuman).
// Même noms d'os, mais orientations de repos différentes : on transfère la rotation MONDE de chaque os
// relativement à sa pose de repos, puis on la reconvertit en rotation locale pour la cible.
import * as T from 'three';
function bones(root) { const m = {}; root.updateMatrixWorld(true); root.traverse(o => { if (o.isBone) m[o.name] = o }); return m }
function restWorld(B) { const r = {}; for (const n in B) { const q = new T.Quaternion(); B[n].getWorldQuaternion(q); r[n] = q } return r }
// met la cible dans la même pose de repos que la source (T-pose Mixamo) en alignant la direction de chaque os
function kid(b) { const c = b.children.filter(o => o.isBone); if (c.length === 1) return c[0]; return c.find(o => /Neck$|HandMiddle1$/.test(o.name)) || null }
function alignRest(SB, DB) {
  const list = Object.keys(DB).filter(n => SB[n]).sort((a, b) => dep(DB[a]) - dep(DB[b]));
  function dep(o) { let d = 0; while (o.parent) { d++; o = o.parent } return d }
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), e = new T.Vector3(), q = new T.Quaternion(), pw = new T.Quaternion(), w = new T.Quaternion();
  const orig = {}; for (const n of list) { orig[n] = new T.Quaternion(); DB[n].getWorldQuaternion(orig[n]) }
  for (const n of list) {
    if (/Hips$/.test(n)) continue; const db = DB[n], sb = SB[n], dk = kid(db), sk = sb && kid(sb); if (!dk || !sk || !SB[dk.name]) continue;
    db.updateMatrixWorld(true); sb.updateMatrixWorld(true);
    db.getWorldPosition(a); dk.getWorldPosition(b); sb.getWorldPosition(c); SB[dk.name].getWorldPosition(e);
    const dd = b.sub(a).normalize(), sd = e.sub(c).normalize(); if (dd.lengthSq() < .5 || sd.lengthSq() < .5) continue;
    q.setFromUnitVectors(dd, sd); db.getWorldQuaternion(w); w.premultiply(q);
    if (db.parent) db.parent.getWorldQuaternion(pw); else pw.identity();
    db.quaternion.copy(pw.invert().multiply(w)); db.updateMatrixWorld(true);
  }
  // les os terminaux (tête, bouts des doigts, orteils) gardent leur orientation monde d'origine
  for (const n of list) { const db = DB[n]; if (kid(db) || /Hips$/.test(n)) continue; if (db.parent) db.parent.getWorldQuaternion(pw); else pw.identity(); db.quaternion.copy(pw.invert().multiply(orig[n])); db.updateMatrixWorld(true) }
}
export function makeRetargeter(srcRoot, dstRoot) {
  const SB = bones(srcRoot), DB = bones(dstRoot), names = Object.keys(DB).filter(n => SB[n]);
  alignRest(SB, DB);
  const sRest = restWorld(SB), dRest = restWorld(DB);
  const dParentW = {}; for (const n of names) { const p = DB[n].parent, q = new T.Quaternion(); if (p) p.getWorldQuaternion(q); dParentW[n] = q }
  const HN = names.find(n => /Hips$/.test(n)), sh = SB[HN], dh = DB[HN], shp = new T.Vector3(), dhp = new T.Vector3(); sh.getWorldPosition(shp); dh.getWorldPosition(dhp);
  const k = dhp.y / Math.max(1e-4, shp.y); const dhParentInv = new T.Matrix4(); if (dh.parent) dhParentInv.copy(dh.parent.matrixWorld).invert();
  const order = names.slice().sort((a, b) => depth(DB[a]) - depth(DB[b]));
  function depth(o) { let d = 0; while (o.parent) { d++; o = o.parent } return d }
  return function retarget(clip, fps = 30) {
    const mixer = new T.AnimationMixer(srcRoot), act = mixer.clipAction(clip); act.play();
    const n = Math.max(2, Math.round(clip.duration * fps) + 1), times = new Float32Array(n), Q = {}, P = new Float32Array(n * 3);
    for (const b of names) Q[b] = new Float32Array(n * 4);
    const W = {}, tmp = new T.Quaternion(), inv = new T.Quaternion(), v = new T.Vector3();
    for (let i = 0; i < n; i++) {
      const t = Math.min(clip.duration, i / fps); times[i] = t; mixer.setTime(t); srcRoot.updateMatrixWorld(true);
      for (const b of order) {
        const sw = new T.Quaternion(); SB[b].getWorldQuaternion(sw);
        const w = sw.multiply(inv.copy(sRest[b]).invert()).multiply(dRest[b]); W[b] = w;   // monde cible
        const p = DB[b].parent, pw = p && W[p.name] ? W[p.name] : dParentW[b];
        tmp.copy(pw).invert().multiply(w); tmp.toArray(Q[b], i * 4);
      }
      sh.getWorldPosition(v); v.sub(shp).multiplyScalar(k).add(dhp).applyMatrix4(dhParentInv); v.toArray(P, i * 3);
    }
    act.stop(); mixer.uncacheRoot(srcRoot);
    const tracks = names.map(b => new T.QuaternionKeyframeTrack(b + '.quaternion', times, Q[b]));
    tracks.push(new T.VectorKeyframeTrack(HN + '.position', times, P));
    return new T.AnimationClip(clip.name, clip.duration, tracks);
  };
}
