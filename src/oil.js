// Mission 20 "কালো নদী" (Dec 24): furnace oil on the river. A few hundred kilos per parcel: about 1,600 parcels ride the tide along the real channels
// of the map, creep into every open khal, stop at a net, and stick to the mud. Ten times a second they are painted into one small picture of the water
// (2 m a point: red = oil now, green = the most that was ever there), which the river and the banks read. Nothing runs unless the mission does.
export const OILR = { x0: -420, z0: -660, w: 620, h: 600, n: 310, m: 300 }; // map metres, and the size of the picture
export const oilUniforms = THREE => ({ tOil: { value: null }, oilS: { value: new THREE.Vector4(0, 0, 1, 1) }, oilOn: { value: 0 }, oilH: { value: 0 } });
const DECL = 'uniform sampler2D tOil;uniform vec4 oilS;uniform float oilOn,oilH;\n';
const swap = (s, a, b) => { if (!s.includes(a)) { console.warn('oil: the shader changed near', a.slice(0, 40)); return s; } return s.replace(a, () => b); };

export function oilWater(sh, U) { Object.assign(sh.uniforms, U); let f = DECL + sh.fragmentShader;
  f = swap(f, 'float f=smoothstep(fogN,fogF,length(cameraPosition-vW));', `if(oilOn>0.){vec2 ou=(p-oilS.xy)*oilS.zw;if(ou.x>0.&&ou.y>0.&&ou.x<1.&&ou.y<1.){
    vec2 w1=vec2(noise(p*.22+vec2(time*.05,0.)),noise(p.yx*.22-vec2(0.,time*.04)))-.5,w2=vec2(noise(p*1.1+w1*3.+3.),noise(p.yx*1.1-w1*3.+7.))-.5;
    float o=texture2D(tOil,ou+(w1*7.+w2*2.4)*oilS.zw).r;
    if(o>.004){float fil=fbm(p*.42+w1*4.+w2*.8),q=o*1.15+(fil-.5)*.75*smoothstep(0.,.12,o)*(1.-.55*o),tk=smoothstep(.36,.47,q),film=smoothstep(.06,.34,q)*(1.-tk);
      // the thin edge is a rainbow, the thick middle a black mirror: ripples die in it
      float ph=q*5.5+fil*2.2+w2.x*.7;vec3 rb=.5+.5*cos(6.2832*(ph+vec3(0.,.33,.67)));vec3 lt=hemiS*.55+sunC*.45;
      c=mix(c,c*.62+lt*mix(vec3(.2,.17,.12),rb*vec3(.5,.42,.55),.55)*(.25+fr*.8),film*.8);
      vec3 n2=normalize(vec3(n.x*.42,1.,n.z*.42));vec4 r2=vR;r2.xy+=n2.xz*.9*r2.w*.06;vec3 rf=texture2DProj(tDiffuse,r2).rgb;float nv=max(dot(n2,v),0.),f2=mix(.04,.5,pow(1.-nv,3.4));
      float rope=smoothstep(.45,.75,noise(p*vec2(1.5,.9)+w2*3.+w1*6.));vec3 bk=mix(vec3(.012,.0095,.008),vec3(.075,.042,.02),rope*(1.-smoothstep(.45,.95,q))*.9)*(lt*1.3+.1);
      vec3 rr=reflect(-v,n2);float s2=pow(max(dot(rr,normalize(sunDir)),0.),90.)*1.6*specK;
      c=mix(c,bk+rf*vec3(1.,.93,.84)*f2*.85+sunC*s2,tk);al=max(al,max(tk,film*.55));}}}
  float f=smoothstep(fogN,fogF,length(cameraPosition-vW));`);
  sh.fragmentShader = f; }
// the banks: whatever the oil touched stays black up to the highest water since
export function oilGround(sh, U) { Object.assign(sh.uniforms, U); let f = DECL + sh.fragmentShader;
  f = swap(f, 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.2, .185, .13), lapK*.75);', `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.2, .185, .13), lapK*.75);
    float oilG = 0.; if (oilOn > 0.) { vec2 ou = (vWp.xz - oilS.xy) * oilS.zw; if (ou.x > 0. && ou.y > 0. && ou.x < 1. && ou.y < 1.) { float og = texture2D(tOil, ou).g; oilG = smoothstep(.12, .42, og + (dn - .5) * .35) * (1. - smoothstep(oilH - .1, oilH + .06, vWp.y + (dn - .5) * .22)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.016, .012, .009), oilG * .93); } }`);
  f = swap(f, 'roughnessFactor = mix(roughnessFactor, .36, wetK*.8);', 'roughnessFactor = mix(roughnessFactor, .36, wetK*.8); roughnessFactor = mix(roughnessFactor, .2, oilG);');
  sh.fragmentShader = f; }

// nets: [{ a: [x, z], b: [x, z], n: [nx, nz] into the khal, up: 0..1 }] in map metres. shut = 1 holds everything, 0 = open
// side(x, z): the number of the side khal that a place lies in, 0 for the river. Once the first khal has taken its fill (cap) the oil keeps to the river, a second flow with the khals left out;
// an open net's mouth still draws it in, a tied one sends it on along the bank (away)
export function makeOil({ THREE, MAP, OX, OZ, U, few, side = () => false }) {
  const R = OILR, NP = few ? 1000 : 1600, cell = 2, W = R.w / cell, H = R.h / cell, n = W * H, half = MAP.half, gx0 = Math.round((R.x0 + half) / cell), gz0 = Math.round((R.z0 + half) / cell);
  const bank = new Float32Array(n), dx = new Float32Array(n), dz = new Float32Array(n), nx = new Float32Array(n), nz = new Float32Array(n), acc = new Float32Array(n), pix = new Uint8Array(n * 2), tch = new Int32Array(n), ex = new Float32Array(n), ez = new Float32Array(n), sd = new Uint8Array(n);
  { const G = new Float32Array(n); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const s = (gz0 + j) * MAP.N + gx0 + i; bank[j * W + i] = MAP.bank[s]; G[j * W + i] = MAP.geo[s]; sd[j * W + i] = +side(R.x0 + i * cell, R.z0 + j * cell); }
    const wet = (i, j) => i >= 0 && j >= 0 && i < W && j < H && bank[j * W + i] < 0.2 && G[j * W + i] < 4500;
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const c = j * W + i; let a = bank[c + 1] - bank[c - 1], b = bank[c + W] - bank[c - W], l = Math.hypot(a, b) || 1; nx[c] = a / l; nz[c] = b / l; if (!wet(i, j)) continue;
      for (const [fx, fz, no] of [[dx, dz, 0], [ex, ez, 1]]) { let x = 0, z = 0; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if ((u || v) && wet(i + u, j + v) && !(no && sd[c + v * W + u] !== sd[c])) { const g = G[c + v * W + u] - G[c]; if (Math.abs(g) < 30) { const r2 = u * u + v * v; x += g * u / r2; z += g * v / r2; } } const m = Math.hypot(x, z) || 1; fx[c] = x / m; fz[c] = z / m; } } }
  const tex = new THREE.DataTexture(pix, W, H, THREE.RGFormat, THREE.UnsignedByteType); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
  const X = new Float32Array(NP).fill(1e6), Z = new Float32Array(NP), P = new Float32Array(NP), D = new Uint8Array(NP); for (let i = 0; i < NP; i++) P[i] = Math.random() * 6.283;
  const S = { kin: [], live: 0, t: 0, acc: 0, nt: 0 };
  const at = (x, z) => { const i = ((x - R.x0) / cell) | 0, j = ((z - R.z0) / cell) | 0; return x < R.x0 || z < R.z0 || i >= W || j >= H ? -1 : j * W + i; };
  const flow = (x, z) => { const c = at(x, z); return c < 0 ? null : [dx[c], dz[c], bank[c]]; };
  // o: { F: speed along the channel (+ inland), src: [x, z, r] or null, want: parcels released so far (0..1), nets, boat: { x, z, v } }
  function move(dt, o) { S.t += dt; const nets = o.nets || [], F = o.F || 0, want = Math.floor(NP * Math.min(1, o.want ?? 1)), sg = Math.sqrt(dt) * 0.42; let full = false; for (let k = 0; k < nets.length; k++) if (nets[k].cap && S.kin[k] > nets[k].cap) full = true; const FX = full ? ex : dx, FZ = full ? ez : dz; let live = 0, born = Math.ceil(dt * 60);
    for (let i = 0; i < NP; i++) { if (X[i] > 9e5) { if (!o.src || i >= want || born <= 0) continue; born--; const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (o.src[2] || 3); X[i] = o.src[0] + Math.cos(a) * r; Z[i] = o.src[1] + Math.sin(a) * r; D[i] = 0; }
      live++; const x0 = X[i], z0 = Z[i], c = at(x0, z0); if (c < 0) { X[i] = 1e6; continue; }
      const deep = Math.min(1, -bank[c] / 8), sp = F * (0.42 + 0.62 * Math.max(0, deep)) * (0.82 + 0.36 * Math.abs(Math.sin(P[i] * 7.1))), wa = 0.22 + Math.abs(F) * 0.12;
      let vx = FX[c] * sp + Math.sin(z0 * 0.06 + S.t * 0.11 + P[i]) * wa, vz = FZ[c] * sp + Math.cos(x0 * 0.06 - S.t * 0.09 + P[i] * 1.7) * wa;
      if (F > 0) for (let k = 0; k < nets.length; k++) { const N = nets[k]; if (N.up > 0.5 || (N.cap && S.kin[k] > N.cap)) continue; const mx = (N.a[0] + N.b[0]) / 2 + N.n[0] * 7, mz = (N.a[1] + N.b[1]) / 2 + N.n[1] * 7, ex = mx - x0, ez = mz - z0, d = Math.hypot(ex, ez), rr = N.r || 26; if (d < rr && d > 1 && (x0 - N.a[0]) * N.n[0] + (z0 - N.a[1]) * N.n[1] < 1) { const k = 1.05 * F * (1 - d / rr); vx += ex / d * k; vz += ez / d * k; } }
      if (full && F > 0) for (const N of nets) if (N.away && (N.up > 0.5 || (N.cap && S.kin[N.k ?? nets.indexOf(N)] > N.cap))) { const mx = x0 - (N.a[0] + N.b[0]) / 2, mz = z0 - (N.a[1] + N.b[1]) / 2, d = Math.hypot(mx, mz); if (d < 24 && mx * N.n[0] + mz * N.n[1] < 2) { const k = F * 1.5 * (1 - d / 30); vx += N.away[0] * k; vz += N.away[1] * k; } } // swept past the full mouth
      if (o.boat && o.boat.v > 0.6) { const ex = x0 - o.boat.x, ez = z0 - o.boat.z, d = Math.hypot(ex, ez); if (d < 3 && d > 0.05) { const k = Math.min(2.2, o.boat.v * 0.5) * (1 - d / 3); vx += ex / d * k; vz += ez / d * k; } }
      let x = x0 + vx * dt + (Math.random() - 0.5) * sg, z = z0 + vz * dt + (Math.random() - 0.5) * sg, e = at(x, z);
      if (e >= 0 && bank[e] > -0.6) { const q = bank[e] + 0.6; x -= nx[e] * Math.min(q, 1.4); z -= nz[e] * Math.min(q, 1.4); }
      for (let k = 0; k < nets.length; k++) { const N = nets[k], s0 = (x0 - N.a[0]) * N.n[0] + (z0 - N.a[1]) * N.n[1], s1 = (x - N.a[0]) * N.n[0] + (z - N.a[1]) * N.n[1]; if ((s0 > 0) === (s1 > 0)) continue; const lx = N.b[0] - N.a[0], lz = N.b[1] - N.a[1], u = ((x - N.a[0]) * lx + (z - N.a[1]) * lz) / (lx * lx + lz * lz); if (u < -0.15 || u > 1.15) continue;
        const up = N.cap && S.kin[k] > N.cap && s1 > 0 ? 1 : N.up; /* a khal takes only so much */ if (up > 0.5 && Math.random() < up) { x = x0 - vx * dt * 0.2; z = z0 - vz * dt * 0.2; if ((x - N.a[0]) * N.n[0] + (z - N.a[1]) * N.n[1] > 0 !== s0 > 0) { x = x0; z = z0; } } else S.kin[k] = Math.max(0, (S.kin[k] || 0) + (s1 > 0 ? 1 : -1)); }
      X[i] = x; Z[i] = z; }
    S.live = live; }
  const KER = [[0, 0, 1], [1, 0, 0.62], [-1, 0, 0.62], [0, 1, 0.62], [0, -1, 0.62], [1, 1, 0.36], [-1, 1, 0.36], [1, -1, 0.36], [-1, -1, 0.36], [2, 0, 0.16], [-2, 0, 0.16], [0, 2, 0.16], [0, -2, 0.16]];
  function paint() { for (let i = 0; i < S.nt; i++) { const c = tch[i]; acc[c] = 0; pix[c * 2] = 0; } S.nt = 0; const gain = few ? 0.8 : 0.52;
    for (let i = 0; i < NP; i++) { if (X[i] > 9e5) continue; const fx = (X[i] - R.x0) / cell, fz = (Z[i] - R.z0) / cell, a = fx | 0, b = fz | 0; if (a < 2 || b < 2 || a > W - 3 || b > H - 3) continue; for (const [u, v, w] of KER) { const c = (b + v) * W + a + u; if (acc[c] === 0) tch[S.nt++] = c; acc[c] += w * gain; } }
    for (let i = 0; i < S.nt; i++) { const c = tch[i], v = Math.min(255, 255 * (1 - Math.exp(-acc[c]))); pix[c * 2] = v; if (v > pix[c * 2 + 1]) pix[c * 2 + 1] = v; } tex.needsUpdate = true; }
  function step(dt, o) { S.acc += Math.min(dt, 0.2); if (S.acc < 0.1) return; move(S.acc, o); S.acc = 0; paint(); }
  const on = v => { U.oilOn.value = v ? 1 : 0; if (v) { U.tOil.value = tex; U.oilS.value.set(R.x0 - OX, R.z0 - OZ, 1 / R.w, 1 / R.h); } };
  return { S, X, Z, NP, on, step, move, paint, flow, get tex() { return tex; },
    clear() { X.fill(1e6); acc.fill(0); pix.fill(0); S.nt = 0; S.kin = []; S.t = 0; tex.needsUpdate = true; },
    // how thick it is at a place, 0..1
    density(x, z) { const c = at(x, z); return c < 0 ? 0 : pix[c * 2] / 255; },
    // thin patches for a khal: k parcels round a place
    pour(x, z, r, k) { for (let i = 0; i < NP && k > 0; i++) if (X[i] > 9e5) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; X[i] = x + Math.cos(a) * d; Z[i] = z + Math.sin(a) * d; k--; } },
    // skim some up at a place (people with pots and cloths)
    skim(x, z, r, k) { let got = 0; for (let i = 0; i < NP && got < k; i++) if (Math.abs(X[i] - x) < r && Math.abs(Z[i] - z) < r) { X[i] = 1e6; got++; } return got; },
    run(secs, o, h = 0.25) { for (let t = 0; t < secs; t += h) { move(h, typeof o === 'function' ? o(t) : o); if ((t / h | 0) % 8 === 0) paint(); } paint(); } };
}
