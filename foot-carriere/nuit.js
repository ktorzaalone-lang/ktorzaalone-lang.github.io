// Alonek27 Football — LA VILLE LA NUIT (module séparé, chargé par ville.js)
// Fenêtres des immeubles qui s'allument une par une (chaque façade a ses appartements allumés/éteints), halos des
// lampadaires et flaques de lumière orangée sur les trottoirs, faisceaux des phares des voitures, ciel étoilé avec la lune,
// coucher de soleil orangé. Tout est piloté par l'heure du jeu, en douceur.
export function makeNuit(V, T) {
  const N = { k: -1, facades: [], beam: null, lampsDone: false, monMats: [] };
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,230,170,1)'); g.addColorStop(.25, 'rgba(255,200,120,.55)'); g.addColorStop(1, 'rgba(255,170,80,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t })();

  // ---- fenêtres : on repère le verre dans la texture de chaque façade et on allume une fenêtre sur deux ou trois, au hasard
  function litMap(img, seed) {
    const mx = V.mob ? 256 : 512, w = Math.min(mx, img.width || mx), h = Math.min(mx, img.height || mx), c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true });
    q.drawImage(img, 0, 0, w, h); const D = q.getImageData(0, 0, w, h), d = D.data, cell = Math.max(8, w / 40 | 0);
    let s = seed * 9301 + 49297; const on = new Map(), isOn = (cx, cy) => { const k = cx * 977 + cy; if (!on.has(k)) { s = (s * 16807 + k * 31) % 2147483647; on.set(k, (s % 100) < 42 ? 1 + (s % 3) : 0) } return on.get(k) };
    const warm = [[255, 206, 140], [255, 232, 190], [190, 215, 255]];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2], L = (r * .3 + g * .59 + b * .11) / 255;
      const glass = L > .05 && L < .4 && b >= r + 2 && b >= g - 1, st = glass ? 1 : 0;
      if (st) { const C = warm[st - 1], k = .7 + .3 * (1 - L); d[i] = C[0] * k; d[i + 1] = C[1] * k; d[i + 2] = C[2] * k; d[i + 3] = 255 } else { d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = 255 } }
    q.putImageData(D, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function prepFacades() {
    if (N.facDone || !V.world || (N.facT = (N.facT || 0) + 1) % 20) return; const seen = new Set(); let i = 0;
    V.world.traverse(o => { if (!o.isMesh || !o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { if (seen.has(m) || !m.map || !m.map.image || !m.emissive || !m.isMeshStandardMaterial) continue; if (!/^(Facade|RDC|P_Facade|Paris_fac)/i.test(m.name || '')) { if (m.name) continue; const gb = o.geometry; if (!gb.boundingBox) gb.computeBoundingBox(); if (gb.boundingBox.max.y - gb.boundingBox.min.y < 6) continue } seen.add(m);
      try { if (/^RDC/i.test(m.name || '')) { m.emissiveMap = m.map; m.emissive = new T.Color(0xffe3bd); m.emissiveIntensity = 0; m.needsUpdate = true; N.facades.push(m); N.facDone = true; continue } const em = litMap(m.map.image, ++i); em.wrapS = m.map.wrapS; em.wrapT = m.map.wrapT; em.repeat.copy(m.map.repeat); em.offset.copy(m.map.offset); em.flipY = m.map.flipY; em.channel = m.map.channel || 0; m.emissiveMap = em; m.emissive = new T.Color(0xffffff); m.emissiveIntensity = 0;
        // chaque fenêtre (selon sa vraie position dans la ville) est allumée ou éteinte, avec une teinte chaude ou froide
        m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvNW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNW;\nfloat nh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec2 cl = vec2(floor((vNW.x + vNW.z) / 2.6), floor(vNW.y / 3.2)); float r = nh(cl); totalEmissiveRadiance *= step(0.52, r) * mix(vec3(1.0, 0.82, 0.6), vec3(0.75, 0.85, 1.0), step(0.86, r)) * (0.75 + 0.5 * nh(cl + 7.0)); }') };
        m.needsUpdate = true; N.facades.push(m); N.facDone = true } catch (e) { console.warn('fenêtres', e) } } });
  }
  // ---- lampadaires : halo + flaque de lumière au sol
  function prepLamps() {
    if (N.lampsDone || !V.inst || !V.inst.lampadaire || !V.inst.lampadaire.length || !V.world) return; N.lampsDone = true; const L = V.inst.lampadaire;
    const halo = new T.InstancedMesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, fog: false }), L.length);
    const pool = new T.InstancedMesh(new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }), L.length);
    const m4 = new T.Matrix4(); L.forEach(([x, z], i) => { m4.makeTranslation(x, 5.3, z); halo.setMatrixAt(i, m4); m4.makeTranslation(x, .04, z); pool.setMatrixAt(i, m4) });
    halo.frustumCulled = pool.frustumCulled = false; halo.renderOrder = pool.renderOrder = 5; V.world.add(halo); V.world.add(pool); N.halo = halo; N.pool = pool; N.lampPos = L;
  }
  // ---- étoiles et lune
  function prepSky() {
    if (N.stars) return; const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, e = .08 + Math.random() * 1.35, r = 900; p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); N.stars = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); N.stars.frustumCulled = false; V.S.add(N.stars);
    N.moon = new T.Mesh(new T.SphereGeometry(18, 24, 16), new T.MeshBasicMaterial({ color: 0xf4f1e6, fog: false, transparent: true, opacity: 0 })); V.S.add(N.moon);
    const mh = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshBasicMaterial({ map: glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0, color: 0xbfd4ff })); N.moon.add(mh); N.moonHalo = mh;
  }
  // ---- faisceaux des phares (un seul matériau partagé par toutes les voitures)
  function beamMat() { if (!N.beam) N.beam = new T.MeshBasicMaterial({ map: glowTex, color: 0xfff2cc, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }); return N.beam }
  function addBeams(car) { // car : groupe d'une voiture (avant vers +x)
    if (!car || car.userData.beams) return; car.userData.beams = 1; const bb = new T.Box3().setFromObject(car), L = bb.max.x - bb.min.x, W = bb.max.z - bb.min.z, s = car.scale.x || 1;
    const c = new T.Mesh(new T.PlaneGeometry(9, 4).rotateX(-Math.PI / 2), beamMat()); c.position.set((bb.max.x - car.position.x) / s + 4.2, .06 / s, 0); c.renderOrder = 6; c.raycast = () => {}; car.add(c); for (const z of [-1, 1]) { const f = new T.Mesh(new T.PlaneGeometry(.9, .9), N.flare || (N.flare = new T.MeshBasicMaterial({ map: glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0, color: 0xeaf4ff }))); f.position.set((bb.max.x - car.position.x) / s + .05, .7 / s, z * W * .3 / s); f.rotation.y = Math.PI / 2; car.add(f) } }

  // ---- monuments éclairés la nuit (tour Eiffel dorée qui scintille 5 min à chaque heure, les autres en projecteurs chauds)
  function prepMonuments() {
    if (N.monDone || !V.world || (N.monT = (N.monT || 0) + 1) % 30) return; let found = 0;
    V.world.traverse(o => { if (!o.userData || !o.userData.monument || o.userData.litDone) return; o.userData.litDone = 1; found++; const eif = /eiffel/i.test(o.userData.monument), col = new T.Color(eif ? 0xffb347 : 0xffe2b0), pts = [];
      o.traverse(m => { if (!m.isMesh || !m.material) return; m.material = (Array.isArray(m.material) ? m.material : [m.material]).map(x => { if (!x.emissive) return x; const c = x.clone(); c.emissive = col.clone(); c.emissiveIntensity = 0; if (c.map && !c.emissiveMap) c.emissiveMap = c.map; N.monMats.push({ c, eif }); return c }); if (m.material.length === 1) m.material = m.material[0];
        if (eif) { const P = m.geometry.attributes.position; m.updateWorldMatrix(true, false); const v = new T.Vector3(); for (let i = 0; i < P.count; i += Math.max(1, P.count / 1500 | 0)) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); pts.push(v.x, v.y, v.z) } } });
      if (pts.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); const ph = new Float32Array(pts.length / 3).map(() => Math.random()); g.setAttribute('ph', new T.BufferAttribute(ph, 1));
        const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, a: { value: 0 } }, vertexShader: 'attribute float ph; uniform float t; varying float vk; void main(){ vk = step(.82, fract(ph * 7.3 + t * (1.5 + ph * 2.))); vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = max(3., 16. * (300. / -mv.z)); gl_Position = projectionMatrix * mv; }', fragmentShader: 'uniform float a; varying float vk; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(1., .97, .88, a * vk * (1. - d * 2.)); }' });
        N.spark = new T.Points(g, mat); N.spark.frustumCulled = false; N.spark.renderOrder = 7; V.world.add(N.spark) } });
    if (found) N.monDone = true;
  }
  function tick(dt) {
    if (!V.save || !V.save.cal || !V.world) return; const t = V.save.cal.t, h = t / 60, s = x => Math.max(0, Math.min(1, x));
    const day = s((h - 6) / 2) * (1 - s((h - 19.5) / 2)), n = 1 - day, inside = !!V.inside;
    if (N.w !== V.world) { N.w = V.world; N.facDone = N.lampsDone = false; N.facades = []; N.k = -1; N.facT = 0; N.halo = N.pool = null; N.monDone = false; N.monMats = []; N.spark = null }
    prepFacades(); prepLamps(); prepSky(); prepMonuments();
    for (const M of N.monMats) M.c.emissiveIntensity = n * (M.eif ? 1.1 : .45);
    if (N.spark) { const on = n > .6 && (t % 60) < 8; N.spark.visible = on && !inside; N.spark.material.uniforms.t.value += dt; N.spark.material.uniforms.a.value = on ? 1 : 0 }
    const k = Math.round(n * 50) / 50; if (k !== N.k) { N.k = k; for (const m of N.facades) m.emissiveIntensity = k * (/^RDC/i.test(m.name) ? .55 : 1.25) }
    if (N.halo) { N.halo.material.opacity = n * .95; N.pool.material.opacity = n * .55; N.halo.visible = N.pool.visible = n > .02 && !inside;
      if (N.halo.visible) { const q = V.cam.quaternion, m4 = new T.Matrix4(), P3 = new T.Vector3(), S1 = new T.Vector3(1, 1, 1), c = V.cam.position; N.hT = (N.hT || 0) + dt; if (N.hT > .15) { N.hT = 0; N.lampPos.forEach(([x, z], i) => { if (Math.abs(x - c.x) > 260 || Math.abs(z - c.z) > 260) { m4.makeScale(0, 0, 0) } else { P3.set(x, 5.3, z); m4.compose(P3, q, S1) } N.halo.setMatrixAt(i, m4) }); N.halo.instanceMatrix.needsUpdate = true } } }
    if (N.stars) { const c = V.cam.position; N.stars.position.copy(c); N.stars.scale.setScalar(Math.min(1, V.cam.far * .9 / 900)); N.stars.material.opacity = Math.max(0, n - .35) * 1.4; N.stars.visible = n > .3 && !inside;
      const a = (h - 18) / 12 * Math.PI; const mk = Math.min(1, V.cam.far * .85 / 980); N.moon.position.set(c.x + Math.cos(a) * 700 * mk, c.y + (120 + Math.sin(a) * 420) * mk, c.z - 520 * mk); N.moon.scale.setScalar(mk); N.moon.material.opacity = N.moonHalo.material.opacity = s((n - .4) * 2); N.moonHalo.material.opacity *= .5; N.moonHalo.lookAt(c); N.moon.visible = n > .4 && !inside }
    if (N.beam) N.beam.opacity = n * .7; if (N.flare) N.flare.opacity = n;
    // les voitures qui roulent allument leurs phares
    if (n > .3) for (const L of [V.traffic && V.traffic.cars]) if (Array.isArray(L)) for (const c of L) { const g = c && (c.g || c.mesh); if (g && g.isObject3D) addBeams(g) }
    if (n > .3 && V.car && V.car.g) addBeams(V.car.g);
  }
  return { tick, N };
}
