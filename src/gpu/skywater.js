// Sky and river of the new look. Clouds are marched through a real layer of air into a sheet that covers the dome, a small part each frame; the river's ripples are 36 trains of waves added up into one repeating sheet. Both run as compute work on the graphics chip, and the game's own sky and water shaders read the sheets.
import * as W from 'three/webgpu';
const T = W.TSL, { Fn, vec2, vec3, vec4, float, uint, uniform, texture3D, textureStore, mix, smoothstep, dot, fract, sin, cos, exp, pow, max, min, sqrt, Loop, If, Break, instanceIndex, uvec2 } = T;
const U = { time: uniform(0) };
const swap = (s, a, b) => { if (!s.includes(a)) { console.warn('look: shader changed near', a.slice(0, 50)); return s; } return s.replace(a, () => b); };

// ---------- one small block of repeating noise: soft shapes in red, crumbs in green ----------
function noiseBlock() {
  const N = 64, d = new Uint8Array(N * N * N * 4), rnd = (x, y, z, s) => { let h = x * 374761393 + y * 668265263 + z * 2147483647 + s * 1274126177 | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }, w = (a, n) => (a % n + n) % n;
  const worley = (n, s) => { const P = new Float32Array(n * n * n * 3); for (let i = 0; i < n * n * n; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = rnd(i, k, 7, s); return (x, y, z) => { x *= n; y *= n; z *= n; const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let m = 9; for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = ((w(Z + k, n) * n + w(Y + j, n)) * n + w(X + i, n)) * 3, a = X + i + P[q] - x, b = Y + j + P[q + 1] - y, c = Z + k + P[q + 2] - z, e = a * a + b * b + c * c; if (e < m) m = e; } return 1 - Math.min(1, Math.sqrt(m)); }; };
  const value = (n, s) => { const f = t => t * t * (3 - 2 * t); return (x, y, z) => { x *= n; y *= n; z *= n; const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), a = f(x - X), b = f(y - Y), c = f(z - Z); let r = 0; for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) r += rnd(w(X + i, n), w(Y + j, n), w(Z + k, n), s) * (i ? a : 1 - a) * (j ? b : 1 - b) * (k ? c : 1 - c); return r; }; };
  const v1 = value(4, 1), v2 = value(8, 2), v3 = value(16, 3), a = worley(4, 4), b = worley(8, 5), c = worley(16, 6);
  for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, o += 4) { const p = [x / N, y / N, z / N], A = a(...p), B = b(...p), C = c(...p), V = v1(...p) * .57 + v2(...p) * .29 + v3(...p) * .14; d[o] = Math.min(255, 255 * (V * .55 + (A * .62 + B * .38) * .45)); d[o + 1] = 255 * (B * .6 + C * .4); d[o + 2] = 255 * V; d[o + 3] = 255; }
  const t = new W.Data3DTexture(d, N, N, N); t.format = W.RGBAFormat; t.minFilter = t.magFilter = W.LinearFilter; t.wrapS = t.wrapT = t.wrapR = W.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

// ---------- clouds: marched through a real layer of air, a small part of the dome each frame ----------
// Four neighbours start at four different depths, and cloudAt() always reads the mean of just such four: no stripes and no grain (until Dec 30 each point started at a random depth, and soft edges looked speckled)
function makeClouds(L, nt) {
  const S = 2048, PH = 256, tex = new W.StorageTexture(S, S); tex.type = W.HalfFloatType; tex.generateMipmaps = false; tex.minFilter = tex.magFilter = W.LinearFilter;
  const phase = uniform(0, 'uint'), R = 3e5, H0 = 800, H1 = 2300, n3 = p => texture3D(nt, p, 0);
  const shell = (y, h) => sqrt(y.mul(y).mul(R * R).add(2 * R * h)).sub(y.mul(R));
  const alt = p => p.y.add(dot(p.xz, p.xz).div(2 * R)).sub(H0).div(H1 - H0);
  const dens = Fn(([p, fine]) => { const h = alt(p).toVar(), q = p.add(vec3(U.time.mul(9), 0, U.time.mul(-3))).toVar(), cov = n3(vec3(q.x.div(21000), .37, q.z.div(21000)).add(vec3(.13, 0, .41))).b.toVar(), base = n3(q.div(vec3(6200, 3600, 6200))).r;
    const prof = smoothstep(0, .1, h).mul(float(1).sub(smoothstep(.3, 1, h))), d = base.mul(prof.mul(.45).add(.55)).sub(mix(float(.66), float(.36), smoothstep(.36, .56, cov))).toVar(); d.subAssign(float(1).sub(n3(q.div(1150)).g).mul(.13).add(float(1).sub(n3(q.div(390)).g).mul(.06).mul(fine))); return d.mul(5).clamp(0, 1).mul(prof); });
  const run = Fn(() => { const y = instanceIndex.div(uint(S / PH)), x = instanceIndex.mod(uint(S / PH)).mul(uint(PH)).add(phase.add(y.mul(uint(101))).mod(uint(PH))), q = vec2(float(x), float(y)).add(.5).div(S).mul(2).sub(1).mul(1.03), r2 = dot(q, q).toVar(), out = vec4(0, 0, 0, 1).toVar();
    If(r2.lessThan(1.06), () => { const d = vec3(q.x.mul(2), float(1).sub(r2), q.y.mul(2)).div(r2.add(1)).toVar(), uy = max(d.y, .004), t0 = shell(uy, H0).toVar(), t1 = shell(uy, H1), dt = min(t1.sub(t0), 9000).div(36).toVar(), t = t0.add(dt.mul(float(x.bitAnd(uint(1)).mul(uint(2)).bitXor(y.bitAnd(uint(1)).mul(uint(3)))).mul(.25).add(.125))).toVar(), s = dot(d, L.sun);
      const hg = g => float(1 - g * g).div(pow(float(1 + g * g).sub(s.mul(2 * g)), 1.5)), ph = hg(.72).mul(.3).add(hg(.25).mul(.5)).add(hg(-.2).mul(.25)).min(2.1).toVar(), open = float(1).sub(pow(max(s, 0), 140).mul(.93)).toVar(), T0 = float(1).toVar(), C = vec3(0).toVar(), near = float(0).toVar();
      Loop(36, () => { const p = d.mul(t).toVar(), k = dens(p, float(1)).mul(open).toVar(); If(k.greaterThan(.004), () => { const od = float(0).toVar(); [70, 170, 340, 700, 1400].forEach((l, i, a) => od.addAssign(dens(p.add(L.sun.mul(l)), float(0)).mul(l - (a[i - 1] || 0))));
          const li = exp(od.mul(-.0062)).add(exp(od.mul(-.0014)).mul(.3)).mul(float(1).sub(exp(k.mul(-7))).mul(.6).add(.4)), h = alt(p).clamp(0, 1), amb = mix(L.hor.mul(.3).add(L.top.mul(.22)), L.top.mul(.62).add(L.hor.mul(.42)), h.sqrt()), hz = exp(t.mul(-.000052)), col = mix(L.hazeCol(d), L.sunC.mul(li).mul(ph).mul(.78).add(amb.mul(.56)), hz), a = exp(k.mul(dt).mul(-.0065));
          C.addAssign(col.mul(T0).mul(float(1).sub(a))); T0.mulAssign(a); }); t.addAssign(dt); If(T0.lessThan(.02), () => { Break(); }); });
      out.assign(vec4(C, T0)); }); textureStore(tex, uvec2(x, y), out).toWriteOnly(); })().compute(S * S / PH);
  let f = 0; const order = Array.from({ length: PH }, (_, i) => { let r = 0; for (let b = 0; b < 8; b++) r |= (i >> b & 1) << 7 - b; return r; });
  const step = r => { phase.value = order[f++ % PH]; r.compute(run); }, look = d => { const y = max(d.y, 0), q = d.xz.div(y.add(1)); return texture(tex, q.div(1.03).mul(.5).add(.5), 0); };
  return { tex, step, PH };
}

// ---------- waves: 36 trains of ripples added up on the graphics chip into one repeating sheet ----------
function makeWaves() {
  const S = 256, TILE = 14, tex = new W.StorageTexture(S, S); tex.type = W.HalfFloatType; tex.wrapS = tex.wrapT = W.RepeatWrapping; tex.magFilter = W.LinearFilter; tex.minFilter = W.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8;
  let sd = 5; const r = () => (sd = Math.imul(sd, 1664525) + 1013904223 >>> 0) / 4294967296, TR = [], n = 36; for (let i = 0; i < n; i++) { const lam = 4.2 * Math.pow(.13 / 4.2, i / (n - 1)), a = 1.15 + (r() + r() - 1) * 2.1, k = TILE / lam, x = Math.round(Math.cos(a) * k), y = Math.round(Math.sin(a) * k) || 1, K = Math.hypot(x, y) * 6.28318 / TILE; TR.push([x, y, .5 * Math.sqrt(9.81 * K * Math.min(1, lam / 1.2)) * (.85 + .3 * (i * .618 % 1)) /* calmer than real: at true speed the hand-wide ripples beat several times a second and the mirrored trees flicker */, r() * 6.283, .017 * Math.pow(lam / .6, lam > .6 ? -.35 : .3)]); }
  const run = Fn(() => { const x = instanceIndex.mod(uint(S)), y = instanceIndex.div(uint(S)), p = vec2(float(x), float(y)).div(S).mul(6.283185).toVar(), g = vec2(0).toVar(), h = float(0).toVar(); for (const [a, b, w, f, s] of TR) { const K = Math.hypot(a, b), t = p.x.mul(a).add(p.y.mul(b)).sub(U.time.mul(w)).add(f).toVar(); g.addAssign(vec2(a / K, b / K).mul(cos(t).mul(s))); h.addAssign(sin(t).mul(s / K)); }
    textureStore(tex, uvec2(x, y), vec4(g, h, dot(g, g))).toWriteOnly(); })().compute(S * S);
  return { tex, run };
}


// ---------- the river as a real surface (Dec 30, a trial: look.glint) ----------
// Until now a ripple moved the mirror's picture a little to one side. On real water a ripple is a small tilted mirror: it shows another part of the bank, far more up and down than sideways, so
// everything bright is drawn out into a long broken path towards the eye. Here the mirrored ray itself is turned, and what the ripples too small to see would do is added up from a few looks along that path.
// Lamps and fires near the river (NL of them) lay their own path of sparks on it and light the silt under them.
const NL = 6, GLINT = `uniform float lkG; uniform mat4 textureMatrix; uniform vec4 lkLp[${NL}]; uniform vec4 lkLc[${NL}]; uniform int lkOwn;
  vec4 rayUv(vec3 v, vec3 n, float reach, vec4 flat0) { vec3 r = reflect(-v, n); r.y = abs(r.y) + 0.004; r *= reach; return flat0 + textureMatrix * vec4(r.x, -r.z, r.y, 0.0); } // where the turned ray ends, in the mirror's picture
  float facet(float q, float a) { q = max(q * q, 1e-4); return exp(-(1.0 - q) / q / a) / (a * q * q * 3.1416); } // how many of the small tilted mirrors face just so
`;
// sunlight thrown up by the ripples: a slow net of light on hulls, posts, roots and the foot of the bank, over whatever is within a few metres of the water
function makeBounce(tex) { const C = uniform(new W.Vector3()), S = uniform(new W.Vector3(0, 1, 0)), Y = uniform(0);
  return { C, S, Y, node: () => { const out = vec3(0).toVar(), P = T.positionWorld, h = P.y.sub(Y).toVar(); If(h.lessThan(3.4).and(h.greaterThan(-.1)).and(C.x.greaterThan(0)), () => { const n = T.normalWorld, q = P.xz.add(S.xz.mul(h.mul(.9))).add(n.xz.mul(h.mul(.3))).toVar(), a = T.texture(tex, q.div(7.3)).level(0), b = T.texture(tex, vec2(q.x.mul(.8).sub(q.y.mul(.6)), q.x.mul(.6).add(q.y.mul(.8))).div(4.1)).level(0);
      const w = a.z.mul(34).add(b.z.mul(34)).toVar(), net = exp(w.abs().mul(-5)).mul(1.5).add(exp(a.x.add(b.y).abs().mul(-34)).mul(.8)), low = float(1).sub(smoothstep(.2, 3.4, h)), face = float(.75).sub(n.y.mul(.75)).clamp(0, 1); out.assign(C.mul(net.mul(net)).mul(low).mul(face)); }); return out; } }; }
export function makeSkyWater({ fogU, look, lamps = [] }) {
  const c3 = () => uniform(new W.Vector3()), k = { sun: c3(), sunC: c3(), hor: c3(), top: c3(), haze: c3(), cool: c3(), gold: uniform(0) };
  k.hazeCol = Fn(([d]) => { const s = max(dot(d, k.sun), 0); return mix(k.cool, k.haze, s.mul(s).mul(s).mul(.6).add(pow(s, 24).mul(.4)).mul(k.gold)).mul(pow(s, 60).mul(.35).mul(k.gold).add(1)); });
  let wT = -1, skip = 0, clouds = null, waves = null, was = '', left = 0, skyU = null; const V4 = () => Array.from({ length: NL }, () => new W.Vector4()), lkG = { value: 0 }, lkOwn = { value: -1 }, lkLp = { value: V4() }, lkLc = { value: V4() }, wp = new W.Vector3(), lkC = { value: 0 }, lkW = { value: 0 }, tCl = { value: null }, tWv = { value: null }, set = (n, v) => { if (Array.isArray(v) || ArrayBuffer.isView(v)) n.value.fromArray(v); else if (v.isColor) n.value.set(v.r, v.g, v.b); else n.value.copy(v); };
  const start = () => { if (clouds) return; clouds = makeClouds(k, noiseBlock()); waves = makeWaves(); tCl.value = clouds.tex; tWv.value = waves.tex; }; start(); const bounce = makeBounce(waves.tex);
  return { bounce, night: () => !!skyU && skyU.moon.value > .5, moonless: () => !!skyU && skyU.moon.value > .5 && skyU.disk.value < .5,
    sky(m) { m._ls = true; skyU = m.uniforms; Object.assign(m.uniforms, { lkC, tCl }); let f = m.fragmentShader; f = swap(f, 'void main(){', 'uniform float lkC; uniform sampler2D tCl; vec4 cloudAt(vec3 d) { vec2 q = d.xz / (max(d.y, 0.0) + 1.0); q = q / 1.03 * 0.5 + 0.5; const vec2 o = vec2(0.5, -0.5) / 2048.0; return (texture2D(tCl, q + o.xx) + texture2D(tCl, q + o.xy) + texture2D(tCl, q + o.yx) + texture2D(tCl, q + o.yy)) * 0.25; }\nvoid main(){');
      f = swap(f, 'vec2 q=d.xz/(up+.14)*.85', 'if(lkC>0.){c+=sunC*(pow(s,3200.)*30.+pow(s,420.)*.9);vec4 k=cloudAt(d);c=c*k.a+k.rgb;c+=sunC*pow(s,40.)*.1;c=mix(hazeCol(d),c,smoothstep(-.02,.13,y));gl_FragColor=vec4(c,0.);return;}\n    vec2 q=d.xz/(up+.14)*.85');
      f = swap(f, 'vec2 cp=d.xz/(y+.18)', 'if(lkC>0.&&moon<.5){c+=sunC*(pow(s,2200.)*30.+pow(s,60.)*.6+pow(s,6.)*.25);vec4 k=cloudAt(d);c=mix(c,c*k.a+k.rgb,smoothstep(.0,.1,y));c=mix(c,fogC,fogK*(1.-.4*smoothstep(.12,.8,y)));gl_FragColor=vec4(c,0.);return;}\n  vec2 cp=d.xz/(y+.18)'); m.fragmentShader = f; },
    water(m) { m._lw = true; Object.assign(m.uniforms, { lkW, tWv, lkOwn, lkG, lkLp, lkLc }); let f = m.fragmentShader; f = swap(f, 'void main(){vec2 p=vW.xz;', GLINT + `uniform float lkW; uniform sampler2D tWv;
  vec3 waveAt(vec2 p) { vec4 a = texture2D(tWv, p / 14.0), b = texture2D(tWv, vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8) / 5.3); vec2 g = vec2(b.x * 0.8 + b.y * 0.6, b.y * 0.8 - b.x * 0.6); return vec3(a.xy + g * 0.55, max(a.w - dot(a.xy, a.xy), 0.0) + max(b.w - dot(b.xy, b.xy), 0.0) * 0.3); } // slope, and how rough the water is below what a pixel can show
  void main(){vec2 p=vW.xz;`);
      // Dec 24: what these ripples and this sun road replace is no longer worked out first and then thrown away; the shallows are only looked at where they can be seen. The picture is the same
      f = swap(f, 'float e=.1;float hx=h(p+vec2(e,0.))-h(p-vec2(e,0.)),hz=h(p+vec2(0.,e))-h(p-vec2(0.,e));', 'float e=.1;float hx=0.,hz=0.;if(lkW<=0.){hx=h(p+vec2(e,0.))-h(p-vec2(e,0.));hz=h(p+vec2(0.,e))-h(p-vec2(0.,e));}');
      f = swap(f, 'if(nk>.01){float e2', 'if(nk>.01&&lkW<=0.){float e2');
      f = swap(f, 'base*=gMud.xyz;vec3 r2=', 'base*=gMud.xyz;if(lkW<=0.){vec3 r2='); f = swap(f, '+path*(sk*7.+.1))*gMud.w;}', '+path*(sk*7.+.1))*gMud.w;}}');
      f = swap(f, 'float dep=vW.y-bedY(p)+(noise(p*1.3+vec2(time*.35,-time*.2))-.5)*.05,', 'float dep=vW.y-bedY(p);if(wd<90.)dep+=(noise(p*1.3+vec2(time*.35,-time*.2))-.5)*.05;float ');
      f = swap(f, 'float lap=(1.-smoothstep(.0,.07', 'float lap=0.;if(wd<40.)lap=(1.-smoothstep(.0,.07');
      f = swap(f, 'hx*=.75+gust*.7;hz*=.75+gust*.7;', 'hx*=.75+gust*.7;hz*=.75+gust*.7;vec3 wv=waveAt(p);float gk=(gust*.75+.4)*(.55+.45*chop);if(lkW>0.){if(lkG>0.&&wd<30.){vec4 c3=texture2D(tWv,vec2(p.x*.36+p.y*.93,p.y*.36-p.x*.93)/2.3);wv.xy+=vec2(c3.x*.36-c3.y*.93,c3.x*.93+c3.y*.36)*.5*(1.-smoothstep(10.,30.,wd));}hx=wv.x*gk*2./max(chop,.05);hz=wv.y*gk*2./max(chop,.05);}');
      f = swap(f, 'float fr=mix(.05,mirror,pow(1.-ndv,2.6));', 'float fr=lkW>0.?pow(1.-ndv,4.2)*min(mirror+.22,.93)+.035:mix(.05,mirror,pow(1.-ndv,2.6));'); f = swap(f, 'vec4 rp=vR;rp.xy+=n.xz*vec2(1.,1.)*.9*rp.w*.06;vec3 refl=texture2DProj(tDiffuse,rp).rgb;', `vec4 rp=vR;vec3 refl;float al2=0.01;
  if(lkG>0.){vec2 F=normalize(v.xz+1e-5);float reach=clamp(wd*.45,2.,24.);al2=clamp(mix(.0022,.02,smoothstep(6.,110.,wd))+wv.z*gk*gk*2.,.0016,.16);
    float calm=.22+.78*smoothstep(.15,.8,gust)*smoothstep(-.3,-2.2,bedY(p)); // in the lee of the bank and between the gusts the river lies still and shows the trees' own shapes
    float sp1=sqrt(al2)*.55*calm;vec3 n0=n;n=normalize(vec3(n.x*(.45+.55*calm),n.y,n.z*(.45+.55*calm)));vec3 sum=vec3(0.);float ws=0.;for(int i=0;i<7;i++){float t=(float(i)-3.)/3.,w=exp(-t*t*1.7);vec3 m=normalize(n+vec3(F.x,0.,F.y)*t*sp1*1.7);sum+=texture2DProj(tDiffuse,rayUv(v,m,reach,vR)).rgb*w;ws+=w;}
    refl=sum/ws;rp=rayUv(v,n,reach,vR);n=n0;}
  else{rp.xy+=n.xz*.9*rp.w*(lkW>0.?.11:.06);refl=texture2DProj(tDiffuse,rp).rgb;}`);
      f = swap(f, 'vec3 c=mix(base,refl,fr)+sunC*sp;', `if (lkW > 0.0) { vec3 S = normalize(sunDir), hv = normalize(v + S); if (lkG <= 0.0) al2 = clamp(mix(0.0016, 0.02, smoothstep(8.0, 120.0, wd)) + wv.z * gk * gk * 2.0, 0.0012, 0.2); float q = max(dot(n, hv), 0.0); q = max(q * q, 1e-4); // the sun on real slopes: sparks close by, a soft road far off
    sp = min(exp(-(1.0 - q) / q / al2) / (al2 * q * q * 3.1416) * (pow(1.0 - max(dot(v, hv), 0.0), 5.0) * 0.96 + 0.03) / max(v.y, 0.06) * 0.25, 40.0) * 0.9 * specK * (1.0 - 0.9 * smoothstep(0.15, 0.7, texture2DProj(tDiffuse, rp).a)); } // no blaze where the mirror shows trees in front of the sun
  vec3 lampS = vec3(0.0); if (lkG > 0.0) for (int i = 0; i < ${NL}; i++) { vec4 C = lkLc[i]; if (C.a <= 0.0) continue; vec3 L = lkLp[i].xyz - vW; float d2 = dot(L, L); if (d2 > C.a * C.a) continue; float open = 1.0; if (i == lkOwn && hull.z > 0.5) { vec2 A = vW.xz - boat.xz, B2 = lkLp[i].xz - boat.xz; float sa = A.x * hull.y - A.y * hull.x, sb = B2.x * hull.y - B2.y * hull.x, fa = -dot(A, hull.xy), fb = -dot(B2, hull.xy), k = clamp((abs(sa) - 0.8) / max(abs(sa - sb), 0.01), 0.0, 1.0), z = mix(fa, fb, k);
      open = (1.0 - smoothstep(-2.3, -0.9, z) * (1.0 - smoothstep(-0.4, 1.2, z))) * smoothstep(0.8, 1.6, length(vec2(sa / 1.2, fa / 4.1))); if (open < 0.002) continue; } /* the boat's own lantern: its roof and its side stand in the way. Their shade fades out over a metre or so; a plain yes or no here cut the light on the river with a ruler (Dec 31) */ vec3 l = L / sqrt(d2), hv = normalize(v + l);
    float a = al2 + lkLp[i].w / d2, near = 1.0 - d2 / (C.a * C.a), F1 = pow(1.0 - max(dot(v, hv), 0.0), 5.0) * 0.96 + 0.03;
    lampS += C.rgb * near * open * (min(facet(max(dot(n, hv), 0.0), a) * F1 / max(v.y, 0.05) * 0.25, 60.0) + 0.05 * max(l.y, 0.0)) / (d2 + 0.6); }
  vec3 c=mix(base,refl,fr)+sunC*sp+lampS;`); m.fragmentShader = f; },
    // once a frame, taking turns: the river's ripples (30 times a second are enough), or one more of the sky's 256 parts; the whole sky within four frames when the light has changed
    step(r, time, cam) { U.time.value = time; lkW.value = look.on && look.water ? 1 : 0; lkG.value = lkW.value * look.glint;
      if (skyU) { const c = skyU.sunC.value, k = lkG.value && look.bounce && skyU.moon.value < .5 ? look.bounceK : 0; bounce.C.value.set(c.r * k, c.g * k, c.b * k); bounce.S.value.copy(skyU.sunDir.value).normalize(); bounce.Y.value = window._waterY || 0; }
      if (lkG.value && cam) { const e = cam.matrixWorld.elements, L = []; for (const l of lamps) { if (!(l.intensity > .05)) continue; let o = l, seen = true; while (o) { if (!o.visible) { seen = false; break; } if (!o.parent) break; o = o.parent; } if (!seen || !o.isScene) continue; wp.setFromMatrixPosition(l.matrixWorld); const d = (wp.x - e[12]) ** 2 + (wp.z - e[14]) ** 2; if (d < 14400) L.push([l.intensity / (d + 60), l, wp.clone()]); }
        L.sort((a, b) => b[0] - a[0]); lkOwn.value = L.findIndex(q => q[1].userData.own && !q[1].parent.isScene) /* carried on foot it is no longer under the roof */; for (let i = 0; i < NL; i++) { const q = L[i]; if (!q) { lkLc.value[i].w = 0; continue; } const c = q[1].color, k = q[1].intensity * look.lampK; lkLp.value[i].set(q[2].x, q[2].y, q[2].z, .02); lkLc.value[i].set(c.r * k, c.g * k, c.b * k, 60); } } const turn = lkW.value && !(time - wT < .024 && time >= wT); if (turn) { wT = time; r.compute(waves.run); } if (!skyU || !look.on || !look.clouds || skyU.moon.value > .5) { lkC.value = 0; was = ''; return; }
      const gs = fogU.gSun && fogU.gSun.value, gold = gs ? gs[3] : 0; set(k.sun, skyU.sunDir.value); k.sun.value.normalize(); for (const n of ['sunC', 'hor', 'top']) set(k[n], skyU[n].value); set(k.cool, gold ? fogU.gCool.value : skyU.fogC.value); if (gold) set(k.haze, fogU.gHaze.value); k.gold.value = gold;
      const now = ['sun', 'sunC', 'hor', 'top', 'cool', 'haze'].map(n => k[n].value.toArray().map(x => x.toFixed(2)).join()).join('|'); if (now !== was) { left = Math.max(left, clouds.PH); if (!was) { for (let i = 0; i < clouds.PH; i++) clouds.step(r); left = 0; } was = now; }
      lkC.value = 1; for (let i = left > 0 ? 64 : turn && skip++ < 2 ? 0 : 1; i > 0; i--) { clouds.step(r); left--; skip = 0; } } }; }
