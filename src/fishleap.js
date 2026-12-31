// Dec 31 (Shawon: "When the fishes jump doesnt match the current visual quality"): the fish that leap beside the boat. The hilsa modelled in Blender for Mission 27 (980 triangles)
// takes the place of the hand-made fish. It comes up from under the surface, flies the way a thrown thing flies, beats its tail, rolls so that its silver side catches the light, and goes
// in nose first or falls flat on its side. The water answers: a torn crown stands up where it breaks the surface, drops fly and run off its tail, foam stays behind, and the rings go
// through the river's own surface (wakefield.js), so the sky and the lamps bend in them.
//   drops, crown   one draw each, flown by the graphics chip; the processor writes a drop once, when it is born. Same code in both engines
// makeFishLeap(...) -> { ready, leap(x, z, heading, o), update(dt, tide, camera, height, lamp), drops, crown }
import { hilsaGeometry } from './hilsa.js?v=332';
const G = 9.8, ST = 20, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
// two kinds: the hilsa, deep and silver, and the parshe (a mullet), slimmer and greener, the one that leaps most in these rivers
const KINDS = [{ w: 1, h: 1, col: [1.12, 1.12, 1.1] }, { w: 1.05, h: 0.74, col: [0.98, 1.02, 0.84] }];

export function makeFishLeap({ THREE, scene, noMark, light, few, load, ring, foam, sound }) {
  const N = few ? 200 : 420, C = 8, U = { time: { value: 0 }, waterY: { value: 0 }, px: { value: 0.001 }, hemiS: light.hemiS, sunC: light.sunC, lampP: { value: new THREE.Vector3(0, -99, 0) }, lampC: { value: new THREE.Vector3() } };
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
      float a=t<0.||t>1.6||p.y<waterY-.01?0.:min(1.,r*r/(W*W)*1.7)*(1.-smoothstep(.9,1.6,t));
      vC=vec4(lit(p),a);vQ=position.xy;vL=1.-W/L;gl_Position=a<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(q,1.);}`,
  `varying vec2 vQ;varying vec4 vC;varying float vL;void main(){float r=dot(vQ,vQ);if(r>1.)discard;float s=sqrt(1.-r),e=1.-s; /* clear water: dim in the middle, light gathered along its edge, one spark */
      float g=smoothstep(.5,.0,length(vQ-vec2(-.3,.34)));vec3 c=vC.rgb*(.42+.75*e*e+1.15*g*(1.-.5*vL));gl_FragColor=vec4(c,vC.a*clamp(.4+.45*e+g*.6,0.,1.)*smoothstep(1.,.8,r));}`, 4);
  let dh = 0; const drop = (x, y, z, vx, vy, vz, r, late = 0) => { const o = dh * 4; dP.array.set([x, y, z, U.time.value + late], o); dV.array.set([vx, vy, vz, r], o); dh = (dh + 1) % N; dP.needsUpdate = dV.needsUpdate = true; wet = 2; };

  // ---------- the crown: a thin sheet of water thrown up in a circle, its lip torn into fingers, full of holes before it falls back ----------
  const cg = new THREE.InstancedBufferGeometry(), RA = few ? 30 : 44, RH = 6; { const P = [], I = []; for (let j = 0; j <= RH; j++) for (let i = 0; i <= RA; i++) P.push(i / RA, j / RH, 0); for (let j = 0; j < RH; j++) for (let i = 0; i < RA; i++) { const o = j * (RA + 1) + i; I.push(o, o + 1, o + RA + 1, o + 1, o + RA + 2, o + RA + 1); } cg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); cg.setIndex(I); }
  const cA = put(cg, 'cA', 4, C), cB = put(cg, 'cB', 4, C); cg.instanceCount = C; for (let i = 0; i < C; i++) cA.array[i * 4 + 2] = -99; // x, z, birth, radius; lean x, lean z, height, seed
  const NOISE = `float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float nn(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,w),b=mod(i.x+1.,w);return mix(mix(hh(vec2(a,i.y)),hh(vec2(b,i.y)),f.x),mix(hh(vec2(a,i.y+1.)),hh(vec2(b,i.y+1.)),f.x),f.y);}`;
  const crown = mesh(cg, `attribute vec4 cA,cB;uniform float time,waterY;varying vec4 vS;varying vec4 vC;${LIT}${NOISE}
    void main(){float life=.3+.42*sqrt(cB.z),a=(time-cA.z)/life,ang=position.x*6.28319,h=position.y,f=nn(vec2(position.x*17.,cB.w),17.),f2=nn(vec2(position.x*37.,cB.w+7.),37.);f=f*f*(3.-2.*f);
      float up=a<.36?sin(a/.36*1.5708):1.-pow((a-.36)/.64,1.7),R=cA.w*(.3+.95*sqrt(max(a,0.)));float H=cB.z*max(up,0.)*(.5+.42*f+.22*f2);
      vec2 dir=vec2(cos(ang),sin(ang));float lean=dot(dir,cB.xy);H*=1.+.45*lean;float rr=R*(1.+h*h*(.34+.5*a)+.1*(f2-.5)*h);
      vec3 p=vec3(cA.x+dir.x*rr+cB.x*h*H*.6,waterY-.015+h*H,cA.y+dir.y*rr+cB.y*h*H*.6);vec3 n=normalize(vec3(dir.x,-.45,dir.y)),v=normalize(p-cameraPosition);
      vS=vec4(position.x,h,a,cB.w);vC=vec4(lit(p),1.-abs(dot(n,v)));gl_Position=a<0.||a>1.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `varying vec4 vS;varying vec4 vC;${NOISE}void main(){float h=vS.y,a=vS.z;float n=nn(vec2(vS.x*37.,h*3.5-a*2.2+vS.w),37.)*.55+nn(vec2(vS.x*97.,h*9.-a*4.+vS.w),97.)*.45;
      float th=.24+.6*a*(.45+h*.75),hole=smoothstep(th,th+.09,n),lip=smoothstep(.62,1.,h)*(1.-a*.6),al=hole*(.1+.5*vC.w*vC.w+.38*lip+.2*n*n)*(1.-smoothstep(.7,1.,a))*(1.-smoothstep(.93,1.,h)*.6);
      float edge=1.-smoothstep(th+.09,th+.2,n);gl_FragColor=vec4(vC.rgb*(.38+.5*n+.4*lip+.35*edge),clamp(al,0.,.9));}`, 3);
  let ch = 0; const splash = (x, z, r, h, lx = 0, lz = 0) => { const o = ch * 4; cA.array.set([x, z, U.time.value, r], o); cB.array.set([lx, lz, h, Math.random() * 40], o); ch = (ch + 1) % C; cA.needsUpdate = cB.needsUpdate = true; wet = 2; };
  let wet = 0, y0 = 0; // seconds until the last drop is down

  // water thrown up at (x, z): k how hard, (dx, dz) the way the fish goes, out: how much of it goes sideways
  function throwUp(x, z, k, dx, dz, along, n, out) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, big = Math.random() < 0.16, r = 0.05 + 0.1 * k, s = rnd(0.25, 1) * out * k; drop(x + Math.cos(a) * r, y0, z + Math.sin(a) * r, Math.cos(a) * s + dx * along * rnd(0.2, 1), rnd(0.7, 2.5) * Math.sqrt(k) * (big ? 0.7 : 1), Math.sin(a) * s + dz * along * rnd(0.2, 1), big ? rnd(0.008, 0.014) : rnd(0.0025, 0.007), Math.random() * 0.05); } }
  const patch = (x, z, k, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = Math.random() * 0.22 * k; foam(x + Math.cos(a) * r, y0 + 0.02, z + Math.sin(a) * r, Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25, rnd(1.0, 1.9), rnd(0.045, 0.085) * (0.6 + 0.4 * k), 0); } };

  // ---------- the fish ----------
  const pool = [], late = []; let base = null, t0 = 0;
  load(g => { const m = g.getObjectByName('hilsa'); if (!m) return; const M = m.material; base = hilsaGeometry(m.geometry, 1);
    const mats = KINDS.map(K => { const q = M.clone(); q.metalness = 0.35; q.roughness = 0.24; q.color.setRGB(...K.col); q.emissive.set('#ffffff'); q.emissiveMap = q.map; q.emissiveIntensity = 0.13; for (const t of [q.map, q.normalMap]) if (t) t.anisotropy = 4; return q; }); // wet scales
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(base.clone(), mats[0]); f.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage); f.geometry.attributes.normal.setUsage(THREE.DynamicDrawUsage); f.frustumCulled = false; f.visible = false; f.userData.noGround = true; scene.add(f); pool.push({ f, on: false }); }
    window.warmObj && window.warmObj(new THREE.Mesh(base, mats[0])); F.mats = mats; });

  // the body follows a bent spine: every slice across it is turned by how far the spine has turned there. a: beat of the tail, ph: where the beat is, c: the whole body in a bow
  const sx = new Float32Array(ST + 1), sz = new Float32Array(ST + 1), sa = new Float32Array(ST + 1);
  function bend(D) { const { a, ph, c } = D, mid = ST * 0.58, ang = s => { const u = s / ST - 0.58, tail = Math.max(0, -u) / 0.58; return a * (0.12 + 0.88 * tail * tail) * Math.sin(ph + u * 3.4) + c * u * 1.5; }; // slice 0 = tip of the tail, ST = nose
    for (let s = 0; s <= ST; s++) sa[s] = ang(s); const st = 1.004 / ST, m = Math.round(mid); sx[m] = 0; sz[m] = (m / ST - 0.5) * 1.004;
    for (let s = m + 1; s <= ST; s++) { const q = (sa[s] + sa[s - 1]) / 2; sx[s] = sx[s - 1] + Math.sin(q) * st; sz[s] = sz[s - 1] + Math.cos(q) * st; } for (let s = m - 1; s >= 0; s--) { const q = (sa[s] + sa[s + 1]) / 2; sx[s] = sx[s + 1] - Math.sin(q) * st; sz[s] = sz[s + 1] - Math.cos(q) * st; }
    const P = base.attributes.position.array, Q = base.attributes.normal.array, p = D.f.geometry.attributes.position, n = D.f.geometry.attributes.normal, A = p.array, B = n.array;
    for (let i = 0; i < P.length; i += 3) { const w = clamp((P[i + 2] / 1.004 + 0.5) * ST, 0, ST - 0.001), j = w | 0, k = w - j, q = sa[j] + (sa[j + 1] - sa[j]) * k, cs = Math.cos(q), sn = Math.sin(q); A[i] = sx[j] + (sx[j + 1] - sx[j]) * k + P[i] * cs; A[i + 1] = P[i + 1]; A[i + 2] = sz[j] + (sz[j + 1] - sz[j]) * k - P[i] * sn; B[i] = Q[i] * cs + Q[i + 2] * sn; B[i + 1] = Q[i + 1]; B[i + 2] = Q[i + 2] * cs - Q[i] * sn; }
    p.needsUpdate = n.needsUpdate = true; }

  // one fish leaps at (x, z). a: its heading; o.len metres, o.high metres over the water, o.flat: falls on its side, o.kind, o.delay
  function leap(x, z, a, { len = 0.46, high = 0.7, flat = false, kind = 0, delay = 0, far = 1 } = {}) { if (!base) return false; if (delay > 0) { late.push({ t: delay, x, z, a, o: { len, high, flat, kind, far } }); return true; }
    const D = pool.find(p => !p.on); if (!D) return false; const K = KINDS[kind], vy = Math.sqrt(2 * G * high), T = 2 * vy / G;
    Object.assign(D, { on: true, x, z, dx: Math.sin(a), dz: Math.cos(a), yaw: a, vy, T, vh: rnd(1.0, 1.7) * far, t: -0.16, len, k: len / 0.46 * (0.75 + 0.35 * high), flat, out: false, in: false, drip: 0, ph: Math.random() * 6, side: Math.random() < 0.5 ? 1 : -1, w: rnd(48, 58) / Math.sqrt(len / 0.46), end: 0 });
    D.f.material = F.mats[kind]; D.f.scale.set(len * K.w, len * K.h, len); D.f.rotation.order = 'YXZ'; D.f.visible = true; return true; }

  function fly(D, dt, tide) { const f = D.f, T = D.T, half = D.len * 0.5; D.t += dt; const t = D.t, u = clamp(t / T, 0, 1);
    // over the water it flies free; under it, before and after, it goes straight on along the way it had
    const air = clamp(t, 0, T), y = t < 0 ? D.vy * t * 0.9 : t > T ? -D.vy * (D.flat ? 0.22 : 0.62) * (1 - Math.exp(-(t - T) * 5)) / 2.2 : D.vy * t - G / 2 * t * t, s = D.vh * (air + (t < 0 ? t * 0.6 : t > T ? 0.12 * (1 - Math.exp(-(t - T) * 6)) : 0));
    f.position.set(D.x + D.dx * s, tide + y - half * 0.35, D.z + D.dz * s);
    // steep on the way up, level at the top, nose down on the way in; the one that falls flat stays level and rolls right over
    const slope = Math.atan2(D.vy - G * air, D.vh * 1.15), pitch = D.flat && slope < 0 ? slope * 0.28 : slope * 0.92; const roll = D.side * (D.flat ? 1.5 * sm(0.12, 0.85, u) : 0.75 * Math.sin(Math.PI * sm(0.05, 0.95, u))); f.rotation.set(-pitch, D.yaw, roll);
    D.ph -= D.w * dt * (t < 0 ? 1 : 1 - 0.45 * u); D.a = t < 0 ? 0.75 : 0.75 - 0.4 * sm(0, 0.45, u) + (D.flat ? 0.3 * sm(0.6, 1, u) : 0); D.c = D.side * (D.flat ? 1 : 0.6) * Math.sin(Math.PI * u) * 1.05; bend(D);
    if (!D.out && y > -half * 0.75) { D.out = true; const k = D.k; splash(D.x, D.z, 0.09 * k, 0.17 * k, D.dx * 0.5, D.dz * 0.5); throwUp(D.x, D.z, k * 0.8, D.dx, D.dz, 0.9, Math.round((few ? 14 : 26) * k), 0.55); patch(D.x, D.z, k * 0.7, 2); ring(D.x, D.z, Math.min(1.3, 0.75 * k), 0.4); sound('out', D); }
    // water runs off the tail while it climbs
    if (t > 0 && t < T * 0.8 && (D.drip -= dt) < 0) { D.drip = (few ? 0.03 : 0.013) * (1 + 3 * u); const q = rnd(-0.5, 0.15) * D.len, cp = Math.cos(pitch), vyN = D.vy - G * t; drop(f.position.x + D.dx * q * cp + rnd(-0.02, 0.02), f.position.y + Math.sin(pitch) * q - 0.02, f.position.z + D.dz * q * cp + rnd(-0.02, 0.02), D.dx * D.vh * 0.7 + rnd(-0.35, 0.35), vyN * 0.55 + rnd(-0.3, 0.3), D.dz * D.vh * 0.7 + rnd(-0.35, 0.35), rnd(0.002, 0.0065)); }
    if (!D.in && t > T * 0.6 && y < half * (D.flat ? 0.12 : 0.55)) { D.in = true; const k = D.k * (D.flat ? 1.45 : 1), r = D.flat ? 0 : half * 0.5, x = f.position.x + D.dx * r, z = f.position.z + D.dz * r; D.ix = x; D.iz = z; splash(x, z, (D.flat ? 0.16 : 0.1) * k, (D.flat ? 0.15 : 0.2) * k, D.dx * 0.25, D.dz * 0.25); throwUp(x, z, k, D.dx, D.dz, 0.55, Math.round((few ? 18 : 38) * k), D.flat ? 1.15 : 0.7); patch(x, z, k * 1.1, D.flat ? 5 : 3); ring(x, z, Math.min(1.8, 1.05 * k), 0.36); sound(D.flat ? 'slap' : 'in', D); D.end = 0.13; }
    // the hole closes and throws a little jet straight up, with a second ring
    if (D.in && D.end > 0 && (D.end -= dt) <= 0) { const n = few ? 5 : 11; for (let i = 0; i < n; i++) drop(D.ix + rnd(-0.02, 0.02), y0, D.iz + rnd(-0.02, 0.02), rnd(-0.16, 0.16), (1.1 + 1.5 * i / n) * Math.sqrt(D.k), rnd(-0.16, 0.16), rnd(0.004, 0.011)); ring(D.ix, D.iz, Math.min(1.2, 0.6 * D.k), 0.08); }
    if (t > T + 0.7) { D.on = false; f.visible = false; } }

  const F = { drops, crown, mats: null, pool, get ready() { return !!base; }, leap,
    update(dt, tide, camera, height, lamp) {
      for (let i = late.length - 1; i >= 0; i--) if ((late[i].t -= dt) <= 0) { const L = late.splice(i, 1)[0]; leap(L.x, L.z, L.a, L.o); }
      y0 = tide; let any = false; for (const D of pool) if (D.on) { fly(D, dt, tide); any = true; }
      if (any || wet > 0) { wet -= dt; U.time.value += dt; U.waterY.value = tide; U.px.value = 2 * Math.tan(camera.fov * Math.PI / 360) / camera.zoom / Math.max(200, height);
        if (lamp) { U.lampP.value.setFromMatrixPosition(lamp.matrixWorld); const li = lamp.visible ? Math.min(9, lamp.intensity) * 0.3 : 0; U.lampC.value.set(lamp.color.r * li, lamp.color.g * li, lamp.color.b * li); } }
      drops.visible = crown.visible = wet > 0; } };
  return F;
}
