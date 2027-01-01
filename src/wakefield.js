// The river remembers where a boat went (Dec 31). Behind every moving boat lies a strip along the way it really took; from it a small map of the water round the player is drawn each picture:
// how the surface leans (the V of waves from bow and stern, the cross waves between them, rings where the oar goes in), how much foam lies on it, and where the hull has smoothed the ripples.
// The river's own shader reads the map once (wakeWater below), so sky, trees and lamps bend in the waves, and it is the same in both engines. `?wake=0` = the river of before.
const swap = (s, a, b) => { if (!s.includes(a)) { console.warn('wakefield: the water shader changed near', a.slice(0, 40)); return s; } return s.replace(a, () => b); };

export function wakeWater(sh, THREE) {
  Object.assign(sh.uniforms, { tWake: { value: null }, tFoam: { value: null }, wkB: { value: new THREE.Vector4(0, 0, 1, 0) }, wkD: { value: new THREE.Vector2() } }); // corner x, z, 1 / width, on; how far the current has carried the foam
  let f = swap(sh.fragmentShader, 'float h(vec2 p)', 'uniform sampler2D tWake,tFoam;uniform vec4 wkB;uniform vec2 wkD;\n  float h(vec2 p)');
  f = swap(f, 'vec2 bd=p-boat.xz;', `float wF=0.;vec2 wG=vec2(0.),fuv=(p-wkD)/2.3,fgx=dFdx(fuv),fgy=dFdy(fuv);if(wkB.w>0.){vec2 wu=(p-wkB.xy)*wkB.z,we=min(wu,1.-wu);float wi=min(we.x,we.y);if(wi>0.){vec4 wk=textureGrad(tWake,wu,vec2(0.),vec2(0.))*smoothstep(0.,.06,wi);
    wG=wk.xy;n.xz*=1.-.6*min(wk.a,1.);n.xz-=wG;if(wk.z>.004){float w0=textureGrad(tFoam,fuv+wG*.25,fgx,fgy).r,w1=textureGrad(tFoam,fuv.yx*2.7+.37,fgy.yx*2.7,fgx.yx*2.7).r,fd=min(wk.z,1.),wb=w0*.68+w1*.32;wF=smoothstep(1.-fd,1.3-fd*.7,wb)*min(1.,.35+fd*.8);}}}
  vec2 bd=p-boat.xz;`);
  f = swap(f, '*exp(-d*.18)*speed;', '*exp(-d*.18)*speed*(wkB.w>0.?0.:1.);');
  f = swap(f, 'c+=foam*hemiS;', 'c+=foam*hemiS;if(wkB.w>0.){float wl=dot(wG,normalize(vW.xz-cameraPosition.xz));c*=1.-.3*clamp(-wl*3.,0.,1.);c+=max(wl,0.)*.22*(hemiS*.6+sunC*.3);c=mix(c,(hemiS*.62+sunC*.36)*vec3(.93,.91,.84),wF*.8);}');
  f = swap(f, 'float f=smoothstep(fogN,fogF,length(cameraPosition-vW));', 'al=max(al,wF*.8);float f=smoothstep(fogN,fogF,length(cameraPosition-vW));');
  sh.fragmentShader = f;
}

// a repeating picture of foam: webs of bubbles of three sizes, bent a little so that no cell looks drawn
function foamTex(THREE) {
  const N = 256, d = new Uint8Array(N * N), h = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }, m = (a, n) => ((a % n) + n) % n;
  const web = (x, y, n, s) => { x *= n; y *= n; const X = Math.floor(x), Y = Math.floor(y); let a = 9, b = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = m(X + i, n), q = m(Y + j, n), dx = X + i + h(p, q, s) - x, dy = Y + j + h(p, q, s + 5) - y, e = dx * dx + dy * dy; if (e < a) { b = a; a = e; } else if (e < b) b = e; } return Math.sqrt(b) - Math.sqrt(a); };
  const T = 6.28318; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, a = u + 0.022 * Math.sin(T * (2 * v + u)) + 0.011 * Math.sin(T * (5 * v - 3 * u)), b = v + 0.022 * Math.cos(T * (2 * u - v)) + 0.011 * Math.sin(T * (4 * u + 3 * v));
    const w = Math.max(1 - web(a, b, 7, 1) * 2.6, 0) * 0.5 + Math.max(1 - web(a, b, 17, 2) * 2, 0) * 0.32 + Math.max(1 - web(a, b, 41, 3) * 1.6, 0) * 0.18; d[y * N + x] = Math.min(255, 255 * (w * 0.78 + 0.22 * (0.5 + 0.5 * Math.sin(T * (u * 2 + Math.sin(T * v) * 0.4)) * Math.cos(T * (v * 3 + Math.sin(T * u) * 0.3))))); }
  const t = new THREE.DataTexture(d, N, N, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.anisotropy = 4; t.needsUpdate = true; return t; }

export function makeWakeField({ THREE, W, few }) {
  const RES = few ? 256 : 512, SIZE = few ? 38 : 54, PX = SIZE / RES, M = 64, BOATS = few ? 3 : 6, RINGS = few ? 18 : 28, NV = BOATS * M * 3 + RINGS * 4, STRIDE = 12;
  const rt = new THREE.WebGLRenderTarget(RES, RES, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  const g = new THREE.BufferGeometry(), at = n => { const a = new THREE.BufferAttribute(new Float32Array(NV * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NV * 3), 3)); const aC = at('aC'), aT = at('aT'), aK = at('aK'), I = [];
  for (let b = 0; b < BOATS; b++) for (let i = 0; i < M - 1; i++) for (let k = 0; k < 2; k++) { const o = (b * M + i) * 3 + k; I.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); }
  for (let r = 0; r < RINGS; r++) { const o = BOATS * M * 3 + r * 4; I.push(o, o + 1, o + 2, o, o + 2, o + 3); } g.setIndex(I);
  const uB = { value: new THREE.Vector4() };
  const mat = new THREE.ShaderMaterial({ uniforms: { uB }, depthTest: false, depthWrite: false, side: THREE.DoubleSide, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, toneMapped: false,
    // aC: x, z, metres to the side of the way, strength; aT: forward x, z, metres behind the bow, metres behind the bow in waves (the phase); aK: waves a metre, speed, length of the hull, kind (0 a boat's way, 1 a ring)
    vertexShader: 'attribute vec4 aC,aT,aK;uniform vec4 uB;varying vec4 vC,vT,vK;void main(){vC=aC;vT=aT;vK=aK;gl_Position=vec4((aC.xy-uB.xy)*uB.z*2.-1.,0.,1.);}',
    fragmentShader: `varying vec4 vC,vT,vK;
      vec3 arms(float X,float ph,float Y,float k){if(X<=0.)return vec3(0.);float y=abs(Y),o=y-.27*X-.42,q=o/(o>0.?.16+.05*X:.3+.17*X),e=exp(-q*q)*smoothstep(0.,.8,X)/(1.+X*.1),a=ph-k*.8*y,c=cos(a)+.3*cos(2.*a+.6);return vec3(-.6*c*e,-.8*sign(Y)*c*e,e*max(sin(a),0.));} // each crest is a feather: long towards the middle, ending short at the edge of the V
      void main(){
        if(vK.w>.5){float r=length(vT.xy),q=(r-vT.z)/(.16+vT.z*.22),e=exp(-q*q)*vT.w;gl_FragColor=vec4(vT.xy/max(r,.01)*cos((r-vT.z)*11.)*e*.3,vC.w*exp(-r*r*5.)*vT.w,0.);return;}
        float X=vT.z,Y=vC.z,k=vK.x,v=vK.y,L=vK.z,S=X-L,A=vC.w,y=abs(Y),go=mix(smoothstep(.3,2.,v)*.36+smoothstep(2.6,5.5,v)*.16,smoothstep(.1,1.1,v)*.85,step(.1,vK.w)); // a swimmer moves slowly and still cuts a clear V
       
        vec3 a=arms(X,vT.w,Y,k),b=arms(S,vT.w-k*.6*L,Y,k)*.75;vec2 w=(a.xy+b.xy)*go;
        float in1=.3*S+.5;if(S>0.)w.x-=cos((vT.w-k*.6*L)*.6)*exp(-y*y/(in1*in1))*go*.34*smoothstep(0.,2.,S)/(1.+S*.1); // the waves that lie across, between the arms
        float ws=.3+.045*max(S,0.)+.075*smoothstep(2.6,5.,v)*max(S,0.),st=max(S,0.)/max(v,.6),ce=exp(-y*y/(ws*ws));
        float foam=S>-.3?ce*smoothstep(-.3,.5,S)*exp(-st*.42)*(smoothstep(.7,2.6,v)*.34+smoothstep(2.6,5.,v)*.62):0.;
        foam+=a.z*exp(-X*.3)*smoothstep(.9,2.6,v)*1.05+b.z*exp(-max(S,0.)*.35)*smoothstep(1.2,3.,v)*.5;
        if(X>.5&&S<.4){float q=(y-.68*sqrt(L/5.7))/.13;foam+=exp(-q*q)*(smoothstep(.5,2.4,v)*.45+smoothstep(2.8,6.,v)*.45)*smoothstep(.5,1.6,X);}foam*=.86+.14*sin(vT.w*.9+Y*2.)+.1*sin(vT.w*.37);
        vec2 F=normalize(vT.xy+vec2(1e-5)),R=vec2(-F.y,F.x);
        gl_FragColor=vec4((F*w.x+R*w.y)*A,foam*A,S>0.?exp(-y*y/(ws*ws*3.))*exp(-st*.16)*smoothstep(.3,1.6,v)*A:0.);}` });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; const scene = new THREE.Scene(); scene.add(mesh); const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const boats = new Map(), free = [...Array(BOATS).keys()], rings = Array.from({ length: RINGS }, () => ({ a: 9, x: 0, z: 0, k: 0, f: 0.9, r: 0 })); let rh = 0, tick = 0, on = false, dirty = false, cx = 0, cz = 0;
  W.tFoam.value = foamTex(THREE); W.tWake.value = rt.texture;

  // where a boat is now. L: hull length on the water. Speed comes from the way it moved, so boats that a scene carries along leave a wake too
  // sz: how wide the wake is against a boat's (a swimming tiger 0.6, a snake 0.35); amp: how strong
  function boat(key, x, z, psi, dt, L = 5.7, fl, sz = 1, amp = 1) {
    let b = boats.get(key); if (!b) { if (free.length <= (sz < 1 && !few ? 1 : 0) || Math.hypot(x - cx, z - cz) > SIZE) return; /* the last place is kept for a boat */ b = { s: free.pop(), P: [], x, z, v: 0, way: 0, ph: 0, seen: 0, sg: 1 }; boats.set(key, b); }
    b.seen = tick; if (dt <= 0) return; const vx = (x - b.x) / dt - (fl ? fl.vx : 0), vz = (z - b.z) / dt - (fl ? fl.vz : 0), sp = Math.hypot(vx, vz); b.x = x; b.z = z;
    if (sp > 40) { b.P.length = 0; b.v = 0; return; } // set down somewhere else
    if (fl && key === 'own') { const d = W.wkD.value; d.x = (d.x + fl.vx * dt) % 23; d.y = (d.y + fl.vz * dt) % 23; } // the foam drifts with the current; 23 m = whole turns of both pictures of foam
    if (fl) for (const p of b.P) { p.x += fl.vx * dt; p.z += fl.vz * dt; }
    b.v += (sp - b.v) * Math.min(1, dt * 1.6); const fx = -Math.sin(psi), fz = -Math.cos(psi), sg = vx * fx + vz * fz < -0.15 ? -1 : 1; if (sg !== b.sg && sp > 0.3) { b.sg = sg; b.P.length = 0; }
    const k = Math.max(3, Math.min(10, 27 / Math.max(0.6, b.v) ** 2)); b.k = k; b.L = L; b.sz = sz; b.amp = b.amp == null ? amp : b.amp + (amp - b.amp) * Math.min(1, dt * 3); b.fx = fx * b.sg; b.fz = fz * b.sg; b.way += sp * dt; b.ph += sp * dt * k * 0.6;
    const q = b.P[0]; if (sp > 0.12 && (!q || Math.hypot(x - q.x, z - q.z) > Math.max(0.5, b.v * 0.13))) { b.P.unshift({ x, z, way: b.way, ph: b.ph, k, v: b.v, a: 0 }); if (b.P.length > M - 2) b.P.pop(); }
    for (const p of b.P) p.a += dt; while (b.P.length && b.P[b.P.length - 1].a > 16) b.P.pop();
  }
  // r: how wide the ring already is when it starts (the body that made it)
  const ring = (x, z, k = 1, foam = 0.9, r = 0) => { rings[rh] = { a: 0, x, z, k, f: foam, r }; rh = (rh + 1) % RINGS; };

  // the strip: from the bow (ahead of the boat's middle) back along the way
  function lay(b, base) {
    const C = aC.array, T = aT.array, K = aK.array, n = b.P.length, h = b.L / 2, sz = b.sz || 1, amp = b.amp ?? 1; let i = 0;
    const put = (x, z, dx, dz, X, ph, k, v, A, turn) => { const wd = Math.min(11, 1.5 + X / sz * 0.46) * sz; for (let s = -1; s < 2; s++) { const o = (base + i * 3 + s + 1) * 4, in1 = s && turn * s > 0 ? Math.max(0.12, Math.min(1, 1.25 - turn * s * wd)) : 1, w = s * wd; // on the inside of a sharp turn the strip would fold over itself: the waves die there
        C[o] = x - dz * w; C[o + 1] = z + dx * w; C[o + 2] = w / sz; C[o + 3] = A * in1 * amp; T[o] = dx; T[o + 1] = dz; T[o + 2] = X / sz; T[o + 3] = ph; K[o] = k * sz; K[o + 1] = v / Math.sqrt(sz); K[o + 2] = b.L / sz; K[o + 3] = sz < 1 ? 0.3 : 0; } i++; };
    if (n > 1) { put(b.x + b.fx * h, b.z + b.fz * h, b.fx, b.fz, 0, 0, b.k, b.v, 1, 0); put(b.x, b.z, b.fx, b.fz, h, h * b.k * 0.6, b.k, b.v, 1, 0); let ox = b.fx, oz = b.fz;
      for (let j = 0; j < n; j++) { const p = b.P[j], q = b.P[j + 1] || p, r = j ? b.P[j - 1] : b; let dx = r.x - q.x, dz = r.z - q.z, l = Math.hypot(dx, dz); if (l < 0.05) { dx = ox; dz = oz; l = 1; } dx /= l; dz /= l; const turn = (ox * dz - oz * dx) / Math.max(0.3, Math.hypot(r.x - p.x, r.z - p.z)); ox = dx; oz = dz;
        put(p.x, p.z, dx, dz, h + b.way - p.way, h * b.k * 0.6 + b.ph - p.ph, p.k, p.v, Math.min(1, (n - 1 - j) / 9) * Math.max(0, 1 - p.a / 15), turn); } }
    const last = Math.max(0, i - 1) * 3 * 4 + base * 4; for (; i < M; i++) for (let s = 0; s < 3; s++) { const o = (base + i * 3 + s) * 4; C[o] = n > 1 ? C[last + 4] : 1e5; C[o + 1] = n > 1 ? C[last + 5] : 1e5; C[o + 3] = 0; K[o + 3] = 0; }
  }
  // other boats: whoever builds one hands it over once; it leaves a wake whenever it is shown, near and moving
  const hulls = []; const track = (o, L = 6) => { if (!hulls.some(h => h.o === o)) hulls.push({ o, L }); };
  const follow = dt => { for (const h of hulls) { const m = h.o.matrixWorld.elements, x = m[12], z = m[14]; if (Math.abs(x - cx) > SIZE * 0.7 || Math.abs(z - cz) > SIZE * 0.7) continue; let on = true, top = h.o; for (let p = h.o; p; p = p.parent) { if (!p.visible) on = false; top = p; } if (on && top.isScene) boat(h, x, z, Math.atan2(m[8], m[10]), dt, h.L); } };
  return { boat, ring, track, rt, mesh,
    // once a picture, after the boats have moved: x, z = what the map is centred on
    step(dt, x, z) { follow(dt); tick++; for (const [key, b] of boats) if (b.seen < tick - 1) { b.P.length = 0; free.push(b.s); boats.delete(key); clear(b.s); }
      cx = x; cz = z; let any = false; for (const b of boats.values()) { lay(b, b.s * M * 3); if (b.P.length > 1) any = true; }
      const C = aC.array, T = aT.array, K = aK.array; rings.forEach((r, i) => { r.a += dt; const f = 0.12 + r.r + r.a * 0.85, k = r.a > 2.6 ? 0 : r.k * Math.max(0, 1 - r.a / 2.6) ** 1.5 * Math.min(1, r.a * 8 + 0.2), R = f * 1.7 + 0.6; if (k) any = true; for (let q = 0; q < 4; q++) { const o = (BOATS * M * 3 + i * 4 + q) * 4, sx = q === 1 || q === 2 ? R : -R, sz = q > 1 ? R : -R; C[o] = r.x + sx * (k ? 1 : 0); C[o + 1] = r.z + sz * (k ? 1 : 0); C[o + 3] = r.f; T[o] = sx; T[o + 1] = sz; T[o + 2] = f; T[o + 3] = k; K[o + 3] = 1; } });
      aC.needsUpdate = aT.needsUpdate = aK.needsUpdate = true; on = any; const x0 = Math.floor((x - SIZE / 2) / PX) * PX, z0 = Math.floor((z - SIZE / 2) / PX) * PX; uB.value.set(x0, z0, 1 / SIZE, 0); W.wkB.value.set(x0, z0, 1 / SIZE, 1); dirty = true; },
    draw(r) { if (!dirty) return; dirty = false; if (!on) { W.wkB.value.w = 1e-6; return; } const t = r.getRenderTarget(), c = r.getClearColor(new THREE.Color()), a = r.getClearAlpha(), ac = r.autoClear, sh = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false; r.setRenderTarget(rt); r.setClearColor(0, 0); r.autoClear = false; r.clear(true, false, false); r.render(scene, cam); r.setRenderTarget(t); r.setClearColor(c, a); r.autoClear = ac; r.shadowMap.needsUpdate = sh; },
    get boats() { return boats; } };
  function clear(s) { const C = aC.array; for (let o = s * M * 3; o < (s + 1) * M * 3; o++) { C[o * 4] = C[o * 4 + 1] = 1e5; C[o * 4 + 3] = 0; } }
}
