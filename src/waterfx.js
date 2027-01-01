// The river answers whatever comes out of it, goes into it or moves through it (Jan 2, Shawon: "The way fish, crocodile, snake or other things come from the water should have real water
// effects currently its inconsistent"). Until now only the leaping fish had a real splash; the rest drew flat white circles over the river, each mission its own. Now there is one set for all:
//   drops, crown   one draw each, flown by the graphics chip; the processor writes a drop once, when it is born. Same code in both engines. First made for the fish (fishleap.js)
//   rings, wakes   go through the river's own surface (wakefield.js), so the sky and the lamps bend in them
// Reach it as window._water, also from a mission:
//   body(key, x, z, yaw, h, dt, o)   call it every frame for an animal or a swimmer. h: how far its back stands over the water (below 0 = under it), yaw as for a boat (it faces -z).
//                                    It finds out by itself when the body breaks the surface, sinks, swims (wake), lies still (slow rings) or comes on just under the surface (a swell and bubbles).
//                                    o: len, wide (m), k how heavy (a crocodile 1), sz width of the wake, rage 0-1 it thrashes, quiet = no splash when it comes or goes
//   croc(key, g, dt, rage)           the same for a model of window.crocClone()
//   hit(x, z, k, o)                  something falls in, or strikes the water: k 0.1 a pebble, 0.5 an oar or a pot, 1 a man, 2 a tree or a cannonball. o.dx, o.dz the way it goes, o.out, o.ring = false
//   ring(x, z, k, foam, r), step(x, z, k)   a ring alone; one wading step
const G = 9.8, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function makeWaterFx({ THREE, scene, noMark, light, few, ring, wake, foam }) {
  const N = few ? 480 : 2400, C = few ? 10 : 20, U = { time: { value: 0 }, waterY: { value: 0 }, px: { value: 0.001 }, hemiS: light.hemiS, sunC: light.sunC, lampP: { value: new THREE.Vector3(0, -99, 0) }, lampC: { value: new THREE.Vector3() } };
  const LIT = `uniform vec3 hemiS,sunC,lampP,lampC;vec3 lit(vec3 p){vec3 l=lampP-p;float d2=dot(l,l);return hemiS*.62+sunC*.3+lampC*(1./(1.+d2*.45))*smoothstep(120.,40.,d2);}`;
  const put = (g, n, k, count) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(count * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  const mesh = (g, vertexShader, fragmentShader, order) => { const m = new THREE.Mesh(g, noMark(new THREE.ShaderMaterial({ uniforms: U, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide }))); m.frustumCulled = false; m.renderOrder = order; m.visible = false; m.userData.noGround = true; m.userData.warm = true; scene.add(m); return m; };

  // ---------- drops: each hangs together as a bead when slow and is drawn out along its way when fast ----------
  const dg = new THREE.InstancedBufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); dg.setIndex([0, 1, 2, 0, 2, 3]);
  const dP = put(dg, 'dP', 4, N), dV = put(dg, 'dV', 4, N); dg.instanceCount = N; for (let i = 0; i < N; i++) dP.array[i * 4 + 3] = -99; // place, birth; speed, radius
  const drops = mesh(dg, `attribute vec4 dP,dV;uniform float time,waterY,px;varying vec2 vQ;varying vec4 vC;varying float vL;${LIT}
    void main(){float t=time-dP.w,dg=.55;vec3 V=vec3(dV.x,dV.y-${G}*t,dV.z),p=dP.xyz+vec3(dV.xyz)*t-vec3(0.,${(G / 2).toFixed(2)}*t*t,0.);p.xz-=dV.xz*t*t*.22;
      vec3 e=p-cameraPosition;float d=length(e),sp=length(V);vec3 v=e/d,ax=V/max(sp,.01);ax-=v*dot(ax,v);float al=length(ax);ax=al>.05?ax/al:normalize(vec3(v.z,0.,-v.x));vec3 sd=normalize(cross(ax,v));
      float r=dV.w*(1.-.25*min(t,1.)),W=max(r,px*d*.7),L=W+sp*al*.0085;vec3 q=p+sd*position.x*W+ax*position.y*L;
      float a=t<0.||t>2.4||p.y<waterY-.01?0.:min(1.,r*r/(W*W)*1.7)*(1.-smoothstep(1.5,2.4,t));
      vC=vec4(lit(p),a);vQ=position.xy;vL=1.-W/L;gl_Position=a<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(q,1.);}`,
  `varying vec2 vQ;varying vec4 vC;varying float vL;void main(){float r=dot(vQ,vQ);if(r>1.)discard;float s=sqrt(1.-r),e=1.-s; /* clear water: dim in the middle, light gathered along its edge, one spark */
      float g=smoothstep(.5,.0,length(vQ-vec2(-.3,.34)));vec3 c=vC.rgb*(.42+.75*e*e+1.15*g*(1.-.5*vL));gl_FragColor=vec4(c,vC.a*clamp(.4+.45*e+g*.6,0.,1.)*smoothstep(1.,.8,r));}`, 4);
  let dh = 0; const drop = (x, y, z, vx, vy, vz, r, late = 0) => { const o = dh * 4; dP.array.set([x, y, z, U.time.value + late], o); dV.array.set([vx, vy, vz, r], o); dh = (dh + 1) % N; fresh = true; wet = 2.6; };

  // ---------- the crown: a thin sheet of water thrown up in a circle, its lip torn into fingers, full of holes before it falls back ----------
  const cg = new THREE.InstancedBufferGeometry(), RA = few ? 30 : 44, RH = 6; { const P = [], I = []; for (let j = 0; j <= RH; j++) for (let i = 0; i <= RA; i++) P.push(i / RA, j / RH, 0); for (let j = 0; j < RH; j++) for (let i = 0; i < RA; i++) { const o = j * (RA + 1) + i; I.push(o, o + 1, o + RA + 1, o + 1, o + RA + 2, o + RA + 1); } cg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); cg.setIndex(I); }
  const cA = put(cg, 'cA', 4, C), cB = put(cg, 'cB', 4, C), cY = put(cg, 'cY', 1, C); cg.instanceCount = C; for (let i = 0; i < C; i++) cA.array[i * 4 + 2] = -99; // x, z, birth, radius; lean x, lean z, height, seed; height of the water there (the sea is not flat)
  const NOISE = `float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float nn(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,w),b=mod(i.x+1.,w);return mix(mix(hh(vec2(a,i.y)),hh(vec2(b,i.y)),f.x),mix(hh(vec2(a,i.y+1.)),hh(vec2(b,i.y+1.)),f.x),f.y);}`;
  const crown = mesh(cg, `attribute vec4 cA,cB;attribute float cY;uniform float time;varying vec4 vS;varying vec4 vC;varying float vB;${LIT}${NOISE}
    void main(){float life=.3+.42*sqrt(cB.z),a=(time-cA.z)/life,ang=position.x*6.28319,h=position.y,f=nn(vec2(position.x*17.,cB.w),17.),f2=nn(vec2(position.x*37.,cB.w+7.),37.);f=f*f*(3.-2.*f);
      float up=a<.36?sin(a/.36*1.5708):1.-pow((a-.36)/.64,1.7),R=cA.w*(.3+.95*sqrt(max(a,0.)));float H=cB.z*max(up,0.)*(.5+.42*f+.22*f2);
      vec2 dir=vec2(cos(ang),sin(ang));float lean=dot(dir,cB.xy);H*=1.+.45*lean;float rr=R*(1.+h*h*(.34+.5*a)+.1*(f2-.5)*h);
      vec3 p=vec3(cA.x+dir.x*rr+cB.x*h*H*.6,cY-.015+h*H,cA.y+dir.y*rr+cB.y*h*H*.6);vec3 n=normalize(vec3(dir.x,-.45,dir.y)),v=normalize(p-cameraPosition);
      vB=smoothstep(.16,.5,cB.z);vS=vec4(position.x,h,a,cB.w);vC=vec4(lit(p),1.-abs(dot(n,v)));gl_Position=a<0.||a>1.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `varying vec4 vS;varying vec4 vC;varying float vB;${NOISE}void main(){float h=vS.y,a=vS.z;float n=nn(vec2(vS.x*37.,h*3.5-a*2.2+vS.w),37.)*.55+nn(vec2(vS.x*97.,h*9.-a*4.+vS.w),97.)*.45;if(vB>.01){float m=nn(vec2(vS.x*83.,h*7.-a*3.+vS.w),83.)*.5+nn(vec2(vS.x*211.,h*19.-a*7.+vS.w),211.)*.5;n=mix(n,m,.8*vB);} /* a big sheet is torn finer, or it looks like cloth */
      float th=.24+.15*vB+(.6-.1*vB)*a*(.45+h*.75),hole=smoothstep(th,th+.09,n),lip=smoothstep(.62,1.,h)*(1.-a*.6),al=hole*(.1+.5*vC.w*vC.w+.38*lip+.2*n*n)*(1.-smoothstep(.7,1.,a))*(1.-smoothstep(.93,1.,h)*.6);
      float edge=1.-smoothstep(th+.09,th+.2,n);gl_FragColor=vec4(vC.rgb*(.38+.5*n+.4*lip+.35*edge),clamp(al*(1.-.3*vB),0.,.9));}`, 3);
  let ch = 0; const splash = (x, z, r, h, lx = 0, lz = 0, late = 0) => { const o = ch * 4; cA.array.set([x, z, U.time.value + late, r], o); cB.array.set([lx, lz, h, Math.random() * 40], o); cY.array[ch] = lev(x, z); ch = (ch + 1) % C; fresh = true; wet = 2.6; };
  let wet = 0, fresh = false, y0 = 0, cx = 0, cz = 0, tick = 0; // wet: seconds until the last drop is down
  const lev = (x, z) => { const S = window._sea; return y0 + (S && S.on && S.y ? S.y(x, z) : 0); }, far = (x, z) => Math.hypot(x - cx, z - cz), some = d => d < 22 ? 1 : d > 70 ? 0 : 1 - 0.8 * (d - 22) / 48; // fewer drops where nobody can count them

  // water thrown up at (x, z): k how hard, (dx, dz) the way the fish goes, out: how much of it goes sideways
  function throwUp(x, z, k, dx, dz, along, n, out) { const y = lev(x, z); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, big = Math.random() < 0.16, r = 0.05 + 0.1 * k, s = rnd(0.25, 1) * out * k; drop(x + Math.cos(a) * r, y, z + Math.sin(a) * r, Math.cos(a) * s + dx * along * rnd(0.2, 1), rnd(0.7, 2.5) * Math.sqrt(k) * (big ? 0.7 : 1), Math.sin(a) * s + dz * along * rnd(0.2, 1), big ? rnd(0.008, 0.014) : rnd(0.0025, 0.007), Math.random() * 0.05); } }
  const patch = (x, z, k, n) => { const y = lev(x, z); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = Math.random() * 0.22 * k; foam(x + Math.cos(a) * r, y + 0.02, z + Math.sin(a) * r, Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25, rnd(1.0, 1.9), rnd(0.045, 0.085) * (0.6 + 0.4 * k), 0); } };

  // ---------- heavier things: the same water, more of it. Sheets of spray stand over a big splash, drops are of all sizes ----------
  const late = []; const after = (t, f) => { late.push({ t, f }); };
  function spout(x, z, k, { dx = 0, dz = 0, out = 1, n = 1, wait = 0 } = {}) { const q = some(far(x, z)); if (q <= 0) return; const y = lev(x, z), s = Math.sqrt(k), m = Math.round((few ? 26 : 105) * Math.min(2.4, k) * n * q);
    for (let i = 0; i < m; i++) { const a = Math.random() * 6.283, c = Math.cos(a), e = Math.sin(a), u = Math.random(), big = u > 0.86, r = (0.06 + 0.2 * s) * rnd(0.5, 1), v = rnd(0.25, 1.25) * out * s; // the small ones fly far, the heavy ones stay together
      drop(x + c * r, y, z + e * r, c * v + dx * rnd(0.1, 1), rnd(0.8, 3.1) * s * (big ? 0.75 : 1), e * v + dz * rnd(0.1, 1), (big ? rnd(0.013, 0.026) : rnd(0.004, 0.011)) * (0.8 + 0.3 * s), wait + Math.random() * 0.09); }
    if (k > 0.55) for (let i = Math.round((few ? 8 : 40) * Math.min(3, k) * n * q); i > 0; i--) { const a = Math.random() * 6.283, v = rnd(0.2, 1.1) * out * s; drop(x + Math.cos(a) * 0.25 * s, y + 0.05, z + Math.sin(a) * 0.25 * s, Math.cos(a) * v + dx * 0.5, rnd(1, 3) * s, Math.sin(a) * v + dz * 0.5, rnd(0.002, 0.004), wait + Math.random() * 0.14); } } // fine spray between them
  function hit(x, z, k = 1, { dx = 0, dz = 0, out = 1, ring: rg = true, r = 0, jet = true } = {}) { const d = far(x, z); if (d > 90) return; const s = Math.sqrt(k), l = Math.hypot(dx, dz) || 1, lx = dx / Math.max(1, l) * 0.5, lz = dz / Math.max(1, l) * 0.5;
    splash(x, z, 0.2 * s + r, 0.34 * s * (0.6 + 0.4 * s), lx, lz); if (k > 0.9) { const a = Math.random() * 6.283; splash(x + Math.cos(a) * 0.22 * s, z + Math.sin(a) * 0.22 * s, 0.13 * s, 0.5 * s, lx, lz, 0.04); splash(x - Math.cos(a) * 0.16 * s, z - Math.sin(a) * 0.16 * s, 0.3 * s + r, 0.22 * s, lx, lz, 0.07); }
    spout(x, z, k, { dx, dz, out }); patch(x, z, 0.5 + k * 1.4, Math.round(clamp(2 + 5 * k, 2, few ? 6 : 12))); if (rg) { ring(x, z, clamp(0.5 + 0.9 * k, 0.4, 2), clamp(0.15 + 0.3 * k, 0.15, 0.7), r + 0.1 * s); }
    if (jet && k > 0.25) after(0.14 + 0.07 * s, () => { const y = lev(x, z), n = Math.round((few ? 5 : 12) * Math.min(2, s)); for (let i = 0; i < n; i++) drop(x + rnd(-0.03, 0.03) * s, y, z + rnd(-0.03, 0.03) * s, rnd(-0.2, 0.2) * s, (1 + 1.7 * i / n) * s, rnd(-0.2, 0.2) * s, rnd(0.005, 0.014) * s); if (rg) ring(x, z, clamp(0.45 * s, 0.3, 1.2), 0.08); }); }
  const step = (x, z, k = 0.3) => { const d = far(x, z); if (d > 45) return; splash(x, z, 0.09 + 0.12 * k, 0.07 + 0.22 * k); spout(x, z, k * 0.5, { out: 0.9 }); ring(x, z, 0.3 + 0.6 * k, 0.12, 0.05); };

  // ---------- bodies ----------
  const bodies = new Map();
  function body(key, x, z, yaw, h, dt, { len = 3, wide = 0.28, k = 1, sz = 0.6, rage = 0, quiet = false } = {}) {
    let S = bodies.get(key); if (!S) bodies.set(key, S = { x, z, h, v: 0, vy: 0, up: h > 0, run: 0, bub: 0, rg: rnd(0.3, 1.2), rt: 0, fd: 0 }); S.seen = tick; if (!(dt > 0)) return S;
    const mx = x - S.x, mz = z - S.z, mv = Math.hypot(mx, mz), vy = clamp((h - S.h) / dt, -4, 4); S.x = x; S.z = z; S.h = h; const moved = mv / dt > 30; if (moved) { S.v = 0; S.up = h > 0; S.vy = 0; return S; } // set down somewhere else
    S.v += (mv / dt - S.v) * Math.min(1, dt * 4); S.vy = Math.abs(vy) > Math.abs(S.vy) ? vy : S.vy + (vy - S.vy) * Math.min(1, dt * 6); const d = far(x, z); if (d > 75) { S.up = h > 0; return S; }
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), at = u => [x + fx * u * len, z + fz * u * len], y = lev(x, z);
    if (!S.up && h > 0.03) { S.up = true; S.run = 1.7; // it breaks the surface, head first
      if (!quiet) { const K = k * clamp(0.3 + S.vy * 0.5, 0.3, 1.7); for (const [u, w, m, t] of len > 1.6 ? [[0.4, 1, 1, 0], [0.08, 0.8, 0.7, 0.07], [-0.25, 0.5, 0.4, 0.16]] : [[0.3, 1, 1, 0]]) { const [px, pz] = at(u), side = wide * w; after(t, () => { for (const s of len > 1.6 && !few ? [-1, 1] : [0]) { const qx = px - fz * s * side * 0.7, qz = pz + fx * s * side * 0.7; splash(qx, qz, side * 0.8 + 0.06, 0.3 * Math.sqrt(K) * m + 0.05, -fz * s * 0.5, fx * s * 0.5); spout(qx, qz, K * m * 0.7, { dx: fx * 0.5 - fz * s * 0.6, dz: fz * 0.5 + fx * s * 0.6, out: 0.7, n: s ? 0.6 : 1 }); } patch(px, pz, 1 + K, few ? 2 : 4); ring(px, pz, clamp(0.55 + 0.6 * K * m, 0.4, 1.6), 0.28 * m, side); }); } } }
    else if (S.up && h < -0.03) { S.up = false; S.run = 0; // the water closes over it
      if (!quiet) { const K = k * clamp(0.28 + Math.abs(S.vy) * 0.3, 0.28, 1.2); for (const u of len > 1.6 ? [0.3, -0.2] : [0]) { const [px, pz] = at(u); splash(px, pz, wide + 0.08, 0.16 * Math.sqrt(K) + 0.04); spout(px, pz, K * 0.45, { out: 0.6 }); patch(px, pz, 1.3 + K, few ? 2 : 5); ring(px, pz, clamp(0.6 + 0.7 * K, 0.5, 1.5), 0.4, wide); }
        S.boil = 1.6; } }
    if (S.boil > 0) { S.boil -= dt; if (Math.random() < dt * 9) { const [px, pz] = at(rnd(-0.3, 0.35)); bubble(px - fz * rnd(-1, 1) * wide, pz + fx * rnd(-1, 1) * wide, y); } } // air it took down with it
    if (S.up) { // wet and out of the water
      if (S.run > 0) { S.run -= dt; for (let n = (few ? 45 : 130) * k * S.run * dt * some(d); n > Math.random(); n--) { const u = rnd(-0.38, 0.45), s = Math.random() < 0.5 ? -1 : 1, [px, pz] = at(u), o = s * wide * rnd(0.55, 1); drop(px - fz * o, y + h * rnd(0.3, 1), pz + fx * o, -fz * s * rnd(0.05, 0.35) + fx * S.v * 0.6, rnd(-0.4, 0.3), fx * s * rnd(0.05, 0.35) + fz * S.v * 0.6, rnd(0.003, 0.0095)); } } // the river runs off its back
      if (S.v > 0.3) { if (wake) wake(key, x, z, yaw, dt, len * 0.8, sz, clamp(0.65 + 0.35 * k, 0.4, 1.15)); if (d < 16 && (S.rg -= dt) < 0) { S.rg = rnd(0.55, 0.8); const [px, pz] = at(0.4); ring(px, pz, 0.34 * Math.sqrt(k), 0, wide * 0.6); } const q = (S.v - 0.5) * 9 * k * some(d); if (q > 0 && Math.random() < q * dt * (few ? 0.5 : 1)) { const s = Math.random() < 0.5 ? -1 : 1, [px, pz] = at(rnd(0.3, 0.48)), o = s * wide * 0.8; for (let i = 0; i < 3; i++) drop(px - fz * o, y, pz + fx * o, fx * S.v * 0.7 - fz * s * rnd(0.2, 0.9), rnd(0.4, 0.7 + S.v * 0.35), fz * S.v * 0.7 + fx * s * rnd(0.2, 0.9), rnd(0.003, 0.008)); } } // it pushes a wave before it
      else if ((S.rg -= dt) < 0) { S.rg = rnd(1.1, 2.1); const [px, pz] = at(rnd(0, 0.4)); ring(px, pz, 0.3 * Math.sqrt(k), 0, wide); } // it lies still and breathes
      if (rage > 0 && (S.rt -= dt) < 0) { S.rt = rnd(0.1, 0.3) / (0.4 + rage); const [px, pz] = at(Math.random() < 0.6 ? rnd(0.25, 0.5) : rnd(-0.5, -0.2)), s = Math.random() < 0.5 ? -1 : 1; splash(px - fz * s * wide, pz + fx * s * wide, 0.16 + 0.16 * k * rage, 0.2 + 0.4 * k * rage, -fz * s * 0.7, fx * s * 0.7); spout(px - fz * s * wide, pz + fx * s * wide, 0.9 * k * rage, { dx: -fz * s * 1.1, dz: fx * s * 1.1, out: 0.8 }); if (Math.random() < 0.5) ring(px, pz, 0.8, 0.35, wide); patch(px, pz, 1.6, 2); } }
    else if (h > -1.5 && (S.v > 0.4 || S.vy > 0.25)) { // it comes on under the surface: the water swells over it, and bubbles show the way it took
      if (wake) wake(key, x, z, yaw, dt, len * 0.7, sz * 1.15, clamp(0.5 + h * 0.3, 0.08, 0.45) * Math.min(1.2, 0.5 + 0.5 * k)); if ((S.bub -= dt) < 0) { S.bub = rnd(0.16, 0.3) / Math.max(1, Math.min(2, S.v / 3)); const o = rnd(-1, 1) * wide * 1.2, [px, pz] = at(rnd(-0.1, 0.4)); ring(px - fz * o, pz + fx * o, 0.45 + 0.35 * k, 0.55 + 0.3 * k); if (k > 0.5) patch(px - fz * o, pz + fx * o, 1.1, few ? 2 : 3); /* the player must be able to see a crocodile coming by its bubbles */ for (let i = few ? 3 : k > 0.5 ? 9 : 4; i > 0; i--) bubble(px - fz * (o + rnd(-0.15, 0.15)), pz + fx * (o + rnd(-0.15, 0.15)), y); } }
    return S; }
  const bubble = (x, z, y) => { drop(x, y, z, rnd(-0.15, 0.15), rnd(0.35, 0.85), rnd(-0.15, 0.15), rnd(0.004, 0.01)); if (Math.random() < 0.4) foam(x, y + 0.02, z, 0, 0, 0, rnd(0.9, 1.5), rnd(0.05, 0.085), 0, 1); };
  const croc = (key, g, dt, rage = 0) => { const s = g.scale.x; return body(key, g.position.x, g.position.z, g.rotation.y, g.position.y + 0.17 * s - y0, dt, { len: 4.2 * s, wide: 0.3 * s, k: s, sz: 0.62 * s, rage }); };

  return { drops, crown, drop, splash, throwUp, patch, hit, spout, step, ring, body, croc, bodies, get wet() { return wet; },
    update(dt, tide, camera, height, lamp) { y0 = tide; cx = camera.position.x; cz = camera.position.z; tick++;
      for (let i = late.length - 1; i >= 0; i--) if ((late[i].t -= dt) <= 0) late.splice(i, 1)[0].f(); for (const [key, S] of bodies) if (S.seen < tick - 3) bodies.delete(key);
      if (wet > 0) { wet -= dt; U.time.value += dt; U.waterY.value = tide - (window._sea && window._sea.on ? 1.2 : 0); U.px.value = 2 * Math.tan(camera.fov * Math.PI / 360) / camera.zoom / Math.max(200, height); if (fresh) { fresh = false; dP.needsUpdate = dV.needsUpdate = cA.needsUpdate = cB.needsUpdate = cY.needsUpdate = true; }
        if (lamp) { U.lampP.value.setFromMatrixPosition(lamp.matrixWorld); const li = lamp.visible ? Math.min(9, lamp.intensity) * 0.3 : 0; U.lampC.value.set(lamp.color.r * li, lamp.color.g * li, lamp.color.b * li); } }
      drops.visible = crown.visible = wet > 0; } };
}
