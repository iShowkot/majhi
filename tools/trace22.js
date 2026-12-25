// Plays Mission 22 by itself with the real keys and writes down how long every frame takes. Load after gpu-boot.js, speed.js and gpu-steps.js (see there), then
//   await __fire22('a', sha, { level: 'low' }); await __trace22(__F.a.contentWindow, { ms: 40000 })  ->  per step: frames, median and 95th of the whole frame and of the processor's part, and every frame over 40 ms
window.__fire22 = (name, sha, { step = 0, at = [-803, 372, 0], q = {}, level = 'low', w = 1470, h = 836, warm = 60 } = {}) => __open(name, sha, { time: 'late', level, w, h, warm, session: { 'majhi-mission': JSON.stringify({ stage: 'quest', pots: 0, cracked: 0, t: 0, q: { id: 'fire', step, t: 9, tg: 0, pay: 2800, hurt: 0, seen: 0, ...q } }), 'majhi-tile': JSON.stringify({ ox: 0, oz: 0, x: at[0], z: at[1], psi: at[2], vx: 0, vz: 0, t: 0, snd: false, auto: false, time: 'late' }) } });
window.__trace22 = async (W, { ms = 40000, dt = 33, until = null } = {}) => { if (!W.brain) W.eval(window.__BOT22); const rows = W.__rows = W.__rows || [], t0 = performance.now(), end = () => !W.document.getElementById('result').hidden; let f = 0;
  while (performance.now() - t0 < ms && !end() && !(until && until(W._q))) { const a = performance.now(); W.brain(); __one(W, dt); const b = performance.now(); await __sync(W); const c = performance.now(); rows.push([W._q.step, W._mi.scn ? 1 : 0, +(c - a).toFixed(1), +(b - a).toFixed(1), +W._q.t.toFixed(1), W._t.foot ? 1 : 0, W._t.B.x | 0, W._t.B.z | 0]); if (f++ % 4 === 0) await __tick(); }
  const g = {}; for (const r of rows) (g[r[0] + (r[1] ? ' scene' : '')] = g[r[0] + (r[1] ? ' scene' : '')] || []).push(r); const pc = (L, p) => { const s = [...L].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
  return { end: end(), step: W._q.step, steps: Object.fromEntries(Object.entries(g).map(([k, L]) => [k, { n: L.length, ms: pc(L.map(r => r[2]), .5), p95: pc(L.map(r => r[2]), .95), cpu: pc(L.map(r => r[3]), .5), cpu95: pc(L.map(r => r[3]), .95) }])), slow: rows.filter(r => r[2] > 40).slice(-60), err: W.__err.slice(0, 3) }; };
window.__BOT22 = `const F0=p=>_Q.field(p); window.K=(o)=>{for(const k of ['w','a','s','d','e','l','h','f'])_t.keys[k]=!!(o&&o[k])};
window.steer=(tx,tz,thr=true)=>{const B=_t.B,want=Math.atan2(-(tx-B.x),-(tz-B.z)),d=Math.atan2(Math.sin(want-B.psi),Math.cos(want-B.psi));K({w:thr&&Math.abs(d)<1.2,a:d>0.08,d:d<-0.08})};
window.toward=(pt,thr)=>{const B=_t.B,F=F0(pt);let x=B.x,z=B.z;const cell=2;for(let k=0;k<5;k++){let b=null,bv=F(x,z)??1e9;for(let i=0;i<16;i++){const a=i/16*6.283,nx=x+Math.sin(a)*3,nz=z+Math.cos(a)*3,v=F(nx,nz);if(v!=null&&v<bv&&_t.bankD(nx,nz)<-1.6){bv=v;b=[nx,nz]}}if(!b)break;[x,z]=b}steer(x,z,thr)};
window.D2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
window.goFoot=(x,z,run=true,stop=1.2)=>{const f=_t.foot;if(!f)return 1e9;const dx=x-f.x,dz=z-f.z,d=Math.hypot(dx,dz);let w=Math.atan2(-dx,-dz),e=Math.atan2(Math.sin(w-f.yaw),Math.cos(w-f.yaw));
 if(!window._st)window._st={x:f.x,z:f.z,n:0,k:0};const s=window._st;if(++s.n>=30){if(d>stop&&Math.hypot(f.x-s.x,f.z-s.z)<.3)s.k=40*(s.sg=-(s.sg||1));s.x=f.x;s.z=f.z;s.n=0}if(s.k){e+=Math.sign(s.k)*1.2;s.k-=Math.sign(s.k)}
 K({w:d>stop&&Math.abs(e)<1,a:e>.09,d:e<-.09});_t.keys.shift=run&&d>3;return d};
window.brain=()=>{const q=_q,M=_Q.B22,f=_t.foot,BO=window.BADRUN||0;
 if(_mi.scn||_mi.moor&&!f&&!_mi.moor.release){K({});return}
 if(q.step===0){toward([-753,214]);return}
 if(q.step===1){if(!f){K({});return}
  const gap=M.on(25);if(q.deer===1&&!BO){const d=D2([f.x,f.z],gap);if(d<9.6&&q.cut.every((v,i)=>i===3||v>=1)){const p=M.on(8,-3);goFoot(p[0],p[1]);return}}
  let k=-1,b=1e9;q.cut.forEach((v,i)=>{if(v>=1||(i===3&&q.deer!==3&&q.deer!==-1&&!(BO&&q.deer===1)))return;const p=M.on(M.STN[i]),d=D2([f.x,f.z],p);if(d<b){b=d;k=i}});
  if(k<0){K({});return}const p=M.on(M.STN[k]);if(b>2.2)goFoot(p[0],p[1],true,1.8);else K({e:1});return}
 if(q.step===2){if(!f){K({});return}
  if(q.kol===1){if(_t.bankD(f.x,f.z)<2.2){K({e:1});return}let F=M.FILL[0],b=1e9;let t=null,m=0;q.sp.forEach((v,i)=>{if(v>m){m=v;t=i}});F=M.FILL[t==null?0:t];const dx=F[0]-6-f.x;goFoot(F[0]-3,F[1]);return}
  let t=-1,m=0;q.sp.forEach((v,i)=>{if(v>m){m=v;t=i}});if(t<0){K({});return}const s=M.SPOTS[t],d=D2([f.x,f.z],s);if(d>3.2)goFoot(s[0],s[1],true,2.9);else K({e:1});return}
 if(q.step===3){if(q.wade>0){K({});return}const d=D2([_t.B.x,_t.B.z],[-764,353]);const dT=D2([_t.B.x,_t.B.z],M.TRAP);if(dT<14.5){const v=Math.hypot(_t.B.vx,_t.B.vz);K(v>1.5?{s:1}:{e:1});return}toward(_Q.places.b22trap);_t.keys.shift=false;return}
 if(q.step===4){if(q.bf>0){K({e:1});return}toward(_Q.places.vil);return}
 K({})};
`;
