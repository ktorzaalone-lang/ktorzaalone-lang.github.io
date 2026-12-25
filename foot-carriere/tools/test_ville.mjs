import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
// Test automatique d'une vraie ville : node tools/test_ville.mjs OL|OM|PSG tag 19.11  (serveur : python3 -m http.server 8765 dans foot-carriere)
const VER0=process.argv[4]||'19.11';
const CLUB=process.argv[2]||'OL', TAG=process.argv[3]||'x';
const b = await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:932,height:430}, userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'});
const errs=[]; p.on('pageerror',e=>errs.push('PAGEERR '+e.message)); p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text())});
await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(1500);
await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
const [li,ci]=await p.evaluate(c=>{for(let l=0;l<__FC.LEAGUES.length;l++){const i=__FC.LEAGUES[l].clubs.findIndex(x=>x.short===c); if(i>=0) return [l,i]} return [0,0]},CLUB); console.log('club',CLUB,li,ci);
await p.evaluate(()=>{__FC.go('create')}); await p.waitForTimeout(300); const inp=await p.$('#app input'); if(inp) await inp.fill('Test');
await p.click('[data-a=createGo]').catch(()=>{}); await p.waitForTimeout(300);
await p.evaluate(([li,ci])=>{__FC.act('league',String(li));__FC.act('club',String(ci))},[li,ci]); await p.waitForTimeout(26000);
const V = 'const m=await import("./ville.js?v='+VER0+'");const V=m._dbg.v();const RR=await import("./ville_reelle.js?v='+VER0+'");';
const E=(code)=>p.evaluate(new Function('return (async()=>{'+V+code+'})()'));
await E('m._dbg.close&&m._dbg.close(); V.creating=false; return 0'); await p.waitForTimeout(1500);
console.log('city', await E('return [V.save.city, !!V.realR, V.DOORS?V.DOORS.list.length:0, !!V.stGate]'));
// spots inside buildings or far from walkable
console.log('spots-in-bld', await E('const R=V.realR; return V.spots.filter(s=>RR.inBuilding(R,s.x,s.z)).map(s=>s.kind+":"+(s.name||s.house||"")+"@"+(s.x|0)+","+(s.z|0))'));
// random walks with game collision: count steps ending inside a building
console.log('walk', await E(`const R=V.realR; let ent=0, tot=0, ex=[], starts=0; for(let w=0; w<80; w++){ const s=V.spots[(w*7)%V.spots.length]; const q={x:s.x+(w%5)*2-4,z:s.z+((w*3)%5)*2-4}; if(RR.inBuilding(R,q.x,q.z)) continue; starts++; let a=Math.random()*6.28; for(let k=0;k<400;k++){ const o={x:q.x,z:q.z}; if(Math.random()<.05)a+=Math.random()*2-1; q.x+=Math.sin(a)*.18; q.z+=Math.cos(a)*.18; RR.collideReal(R,q,o,.45); if(Math.hypot(q.x-o.x,q.z-o.z)<.01) a+=1.7; tot++; const P=RR.inBuilding(R,q.x,q.z); if(P){ent++; if(ex.length<6) ex.push([o.x.toFixed(1),o.z.toFixed(1),q.x.toFixed(1),q.z.toFixed(1),!!RR.inBuilding(R,o.x,o.z),P.pts.length]); break} } } return [ent,starts,tot,ex]`));
// traffic inside buildings
await p.waitForTimeout(3000);
console.log('traffic', await E('const R=V.realR; const T=V.traffic; if(!T) return "none"; let bad=0,n=0; for(const c of (T.cars||[])){ const g=c.g||c.m||c.mesh; if(!g) continue; n++; if(RR.inBuilding(R,g.position.x,g.position.z)) bad++ } return [bad,n]'));
// door entry
const d=await E('const p=V.me.g.position; const L=V.DOORS.list.filter(d=>!d.sx); const d=L[(L.length/3)|0]; V.me.g.position.set(d.x+d.nx*.75,0,d.z+d.nz*.75); const a=Math.atan2(-d.nx,-d.nz); V.me.g.rotation.y=a; V.yaw=a; return [d.x,d.z,d.nx,d.nz]');
await p.waitForTimeout(2500); console.log('door', await E('return V.room&&V.room.id'));
await E('if(V.inside){V.inside=false;V.room=null} return 0');
// stadium gate
if (await E('return !!V.stGate')) { await E('V.me.g.position.set(V.stGate.x-.5,0,V.stGate.z); return 0'); await p.waitForTimeout(2500); console.log('stade', await E('return V.room&&V.room.id')); await E('if(V.inside){V.inside=false;V.room=null} return 0') }
// screenshots at street level around random spots
const shot=async(px,py,pz,tx,ty,tz,f)=>{const d=await p.evaluate(new Function('a','return (async()=>{'+V+'const [px,py,pz,tx,ty,tz]=a; const CC=await import("./ville_reelle.js"); CC.cullCells(px,pz,1); const c=V.cam.clone(); c.far=3000; c.position.set(px,py,pz); c.lookAt(tx,ty,tz); c.updateMatrixWorld(); V.r.render(V.S,c); return V.r.domElement.toDataURL("image/jpeg",.8)})()'),[px,py,pz,tx,ty,tz]); (await import('fs')).writeFileSync(f,Buffer.from(d.split(',')[1],'base64'))};
const pts=await E('const R=V.realR; const out=[]; let k=0; while(out.length<8 && k<500){ k++; const r=R.roads[(Math.random()*R.roads.length)|0]; if(!r.car) continue; const i=(Math.random()*(r.pts.length-1))|0; const [ax,az]=r.pts[i],[bx,bz]=r.pts[i+1]; out.push([ax,az,bx,bz]) } return out');
let i=0; for (const [ax,az,bx,bz] of pts) { await shot(ax,1.7,az,bx,1.5,bz,`/tmp/c_${TAG}_${i++}.jpg`); }
console.log(errs.filter(e=>/PAGEERR|TypeError|portes|warn/.test(e)).slice(0,8));
await b.close();
