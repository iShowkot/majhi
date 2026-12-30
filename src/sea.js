// The open sea south of the old map (z > ~1000): long waves that lift the boat, white crests, surf on the beaches.
// The same sum of waves is worked out here for the boat and in the water's shader for the picture, so the hull sits on the wave you see.
// On the rivers nothing of this runs: the water keeps its flat sheet there.
export const Z0 = 985, Z1 = 1140; // the swell grows from nothing at the river's mouth to its full height
const G = 9.81, WAVES = [[0.55, -0.835, 27, 0.42], [0.17, -0.985, 17.5, 0.27], [0.87, -0.49, 12.5, 0.18], [-0.31, -0.95, 8.3, 0.13]].map(([x, z, L, a]) => { const l = Math.hypot(x, z), k = 2 * Math.PI / L; return { x: x / l, z: z / l, k, w: Math.sqrt(G * k) * 0.82, a }; });
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, f = n => { const s = String(+n.toFixed(5)); return /[.e]/.test(s) ? s : s + '.'; };

const GL = `
uniform float swell;
float seaK(vec2 p){return smoothstep(${f(Z0)},${f(Z1)},p.y)*swell;}
vec3 seaW(vec2 p,float t){vec3 r=vec3(0.);float q,s,c;${WAVES.map(W => `q=(p.x*${f(W.x)}+p.y*${f(W.z)})*${f(W.k)}-t*${f(W.w)};s=sin(q);c=cos(q);r+=vec3(${f(W.a)}*(s-.22*(c*c-s*s)),vec2(${f(W.x * W.k * W.a)},${f(W.z * W.k * W.a)})*(c+.88*s*c));`).join('')}return r;}`;

// one great wave (Mission 19): a steep front, a long back and two smaller ones running after it. bigP: its place (x, z), its way (x, z); bigA: height, 0 = none; big1-3: six houses that break it
const GB = `
uniform vec4 bigP,big1,big2,big3;uniform float bigA;
float bigS(vec2 p){vec2 q=p-bigP.xy;float l=dot(q,vec2(-bigP.w,bigP.z));return dot(q,bigP.zw)+.9*sin(l*.12+1.)+.45*sin(l*.33);}
float bigF(float s){float r=s-6.,a=(s+12.)/3.4,b=(s+21.)/3.6;return exp(-s*s/(s>0.?9.:36.))-.15*exp(-r*r*.15)+.4*exp(-a*a)+.2*exp(-b*b);}
float bigK(vec2 p){vec2 q=p-bigP.xy;float l=dot(q,vec2(-bigP.w,bigP.z)),k=(1.-smoothstep(18.,42.,abs(l)))*(.87+.13*sin(l*.21+2.));vec3 a=vec3(length(p-big1.xy),length(p-big1.zw),length(p-big2.xy)),b=vec3(length(p-big2.zw),length(p-big3.xy),length(p-big3.zw));
  a=.2+.8*smoothstep(vec3(3.),vec3(10.),a);b=.2+.8*smoothstep(vec3(3.),vec3(10.),b);return bigA*k*a.x*a.y*a.z*b.x*b.y*b.z;}`;
export function seaShader(sh, bedN, V4) {
  sh.uniforms.swell = { value: 0 }; sh.uniforms.bigA = { value: 0 }; for (const n of ['bigP', 'big1', 'big2', 'big3']) sh.uniforms[n] = { value: new V4(1e5, 1e5, 1e5, 1e5) };
  sh.vertexShader = `uniform mat4 textureMatrix;uniform float time;uniform sampler2D tBedF;uniform vec4 bedS;varying vec4 vR;varying vec3 vW;${GL}${GB}
  void main(){vR=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);
  if(swell>0.){float k=seaK(w.xz)*(1.-smoothstep(60.,135.,length(w.xz-cameraPosition.xz)));if(k>0.){float b=texture2D(tBedF,((w.xz-bedS.zw)/bedS.xy+.5)*(1.-1./${bedN})+.5/${bedN}).r*5.-3.;w.y+=k*smoothstep(-1.2,-2.8,b)*seaW(w.xz,time).x;}}
  if(bigA>0.)w.y+=bigK(w.xz)*bigF(bigS(w.xz))*(1.-smoothstep(90.,150.,length(w.xz-cameraPosition.xz)));
  vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  let F = sh.fragmentShader; const swap = (a, b) => { if (!F.includes(a)) { console.warn('sea: the water shader changed near', a.slice(0, 40)); return; } F = F.replace(a, () => b); };
  swap('float h(vec2 p)', GL + GB + '\n  float h(vec2 p)');
  swap('vec3 n=normalize(vec3(-hx*.5*chop,1.,-hz*.5*chop));', `float sk=swell>0.?seaK(p):0.,cap=0.,surf=0.,thin=0.;vec3 sW=vec3(0.);
  if(sk>.001){float b=bedY(p),dp=max(vW.y-b,0.),sh=smoothstep(-1.2,-2.8,b);sW=seaW(p,time);float rough=smoothstep(.25,.95,sk);
    cap=smoothstep(.34-.1*rough,.8,sW.x+(noise(p*.8+vec2(time*.7,0.))-.5)*.5)*smoothstep(.35,.7,noise(p*vec2(2.3,3.1)+vec2(time*.5,-time*.9)))*rough*sh;
    cap+=smoothstep(.62,.9,noise(vec2(dot(p,vec2(.83,.55))*.22,dot(p,vec2(-.55,.83))*1.7)+time*vec2(.05,.6)))*.35*rough*sh; // streaks torn along the wind
    float bw=smoothstep(.15,.6,swell),ph=dp*mix(13.,3.4,bw)+time*1.05+(noise(p*.09)-.5)*7.;surf=(smoothstep(.55,1.,sin(ph))*.8+.25*bw)*smoothstep(mix(.42,1.9,bw),mix(.05,.25,bw),dp)*smoothstep(.0,.06,dp)*smoothstep(.3,mix(1.,.62,bw),noise(p*3.1+vec2(time*.4,time*.2))+.12)*mix(.4,min(1.,.45+sk),bw);
    sW.yz*=sk*sh*(1.-smoothstep(120.,330.,wd));hx*=1.+rough;hz*=1.+rough;}
  if(bigA>0.){float bk=bigK(p);if(bk>.01){float s=bigS(p),h0=bigF(s),ds=(bigF(s+.25)-bigF(s-.25))*2.*bk;float l=dot(p-bigP.xy,vec2(-bigP.w,bigP.z)),near=1.-smoothstep(60.,130.,wd),kk=bk/2.;sW.yz+=bigP.zw*ds*near;
    vec2 q=vec2(l*1.1,s*.55-time*1.6);float n1=noise(q),n2=noise(vec2(l*3.3,s*1.5-time*3.)),n3=noise(vec2(l*.45,s*.4+time*.3));
    vec2 g=p+bigP.zw*time*-1.2;float r1=1.-abs(noise(g*1.7+n3*2.)*2.-1.),r2=1.-abs(noise(g*4.3+n1*1.5)*2.-1.),r3=noise(vec2(g.x*.8-g.y*.6,g.x*.6+g.y*.8)*11.+n2*2.),web=r1*.45+r2*.4+r3*.3; // a web of bubbles: torn strands, never a flat white sheet
    float lip=smoothstep(-1.1,.1,s)*(1.-smoothstep(.3+n1*1.8,1.+n1*2.9,s)),lace=smoothstep(-16.,-1.,s)*(1.-smoothstep(-.8,.3,s))*smoothstep(.3,.75,n3*.7+n2*.3); // the crest breaking down its front in tongues; the foam left on its back
    lip*=smoothstep(.3,.72,web+lip*.22)*(.62+.38*r3);lace*=smoothstep(.62,.95,web+lace*.12)*.8;
    cap=max(cap,max(lip,lace)*smoothstep(.15,.7,kk));thin=smoothstep(.45,.95,h0)*smoothstep(3.2,.4,abs(s-.6))*kk;hx*=1.+kk;hz*=1.+kk;}}
  vec3 n=normalize(vec3(-hx*.5*chop-sW.y,1.,-hz*.5*chop-sW.z));`);
  swap('float foam=smoothstep(.55,1.,abs(wake))*.25;c+=foam*hemiS;', `float foam=smoothstep(.55,1.,abs(wake))*.25;c+=foam*hemiS;
  if(sk>.001||bigA>0.){c+=(hemiS*.8+sunC*.4)*vec3(.10,.17,.14)*thin;float se=smoothstep(${f(Z0)},${f(Z1 + 150)},p.y);c=mix(c,c*vec3(.82,1.02,1.08),se*.8);c=mix(c,(hemiS*.75+sunC*.35)*vec3(.86,.88,.86),clamp(max(cap*.8,surf*.85),0.,.9));}`);
  sh.fragmentShader = F;
}

export function makeSea(THREE, { water, flat, bedY, W }) {
  // a sheet that is fine round the camera and coarse at the horizon; it is only used where there are waves
  const n = 84, grid = (() => { const u = i => { const q = i / n, s = Math.sign(q), a = Math.abs(q); return s * (0.052 * a + 0.948 * a * a * a * a) * 1750; }, V = 2 * n + 1, P = new Float32Array(V * V * 3), I = new Uint32Array(4 * n * n * 6); let k = 0;
    for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) { P[k++] = u(i - n); P[k++] = -u(j - n); P[k++] = 0; } k = 0;
    for (let j = 0; j < 2 * n; j++) for (let i = 0; i < 2 * n; i++) { const a = j * V + i, b = a + V; I[k++] = a; I[k++] = b; I[k++] = a + 1; I[k++] = b; I[k++] = b + 1; I[k++] = a + 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g; })();
  // the same great wave for the boat, the raft and whatever floats. big = null, or { x, z, dx, dz, a }; calm = up to six [x, z] that break it
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const bigY = (B, x, z) => { const qx = x - B.x, qz = z - B.z, l = -qx * B.dz + qz * B.dx; if (Math.abs(l) > 42) return 0; const s = qx * B.dx + qz * B.dz + 0.9 * Math.sin(l * 0.12 + 1) + 0.45 * Math.sin(l * 0.33); if (s > 14 || s < -36) return 0; let k = B.a * (1 - smooth(18, 42, Math.abs(l))) * (0.87 + 0.13 * Math.sin(l * 0.21 + 2)); for (const c of S.calm) k *= 0.2 + 0.8 * smooth(3, 10, Math.hypot(x - c[0], z - c[1]));
    const a = (s + 12) / 3.4, b = (s + 21) / 3.6, r = s - 6; return k * (Math.exp(-s * s / (s > 0 ? 9 : 36)) - 0.15 * Math.exp(-r * r * 0.15) + 0.4 * Math.exp(-a * a) + 0.2 * Math.exp(-b * b)); };
  let fineG = null; const fine = () => { if (fineG) return fineG; const n = document.body.classList.contains('touch') ? 104 : 150, V = 2 * n + 1, P = new Float32Array(V * V * 3), I = new Uint32Array(4 * n * n * 6), u = i => { const q = i / n, a = Math.abs(q); return Math.sign(q) * (0.09 * a + 0.91 * a ** 5) * 1750; }; let k = 0;
    for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) { P[k++] = u(i - n); P[k++] = -u(j - n); P[k++] = 0; } k = 0; for (let j = 0; j < 2 * n; j++) for (let i = 0; i < 2 * n; i++) { const a = j * V + i, b = a + V; I[k++] = a; I[k++] = b; I[k++] = a + 1; I[k++] = b; I[k++] = b + 1; I[k++] = a + 1; }
    fineG = new THREE.BufferGeometry(); fineG.setAttribute('position', new THREE.BufferAttribute(P, 3)); fineG.setIndex(new THREE.BufferAttribute(I, 1)); fineG.computeBoundingSphere(); fineG.step = 0.09 * 1750 / n; return fineG; };
  const S = { big: null, calm: [], sharp: false /* a closer mesh, for a mission with great waves */, amp: 0.14, want: 0.14, t: 0, on: false,
    k: (x, z) => z < Z0 ? 0 : ss(Z0, Z1, z) * S.amp * ss(-1.2, -2.8, bedY(x, z)),
    // height of the waves over the still water at a point
    y: (x, z) => { const k = S.k(x, z), g = S.big ? bigY(S.big, x, z) : 0; if (k < 1e-4) return g; let h = 0; for (const w of WAVES) { const q = (x * w.x + z * w.z) * w.k - S.t * w.w, s = Math.sin(q), c = Math.cos(q); h += w.a * (s - 0.22 * (c * c - s * s)); } return h * k + g; },
    // how a boat lies on them: lift, bow up, right side up
    ride: (x, z, psi, L = 2.7, b = 0.8) => { if (z < Z0 - 5) return null; const fx = -Math.sin(psi), fz = -Math.cos(psi), A = S.y(x + fx * L, z + fz * L), Q = S.y(x - fx * L, z - fz * L), R = S.y(x - fz * b, z + fx * b), Lf = S.y(x + fz * b, z - fx * b), C = S.y(x, z); return { y: (A + Q + 2 * C) / 4, pitch: Math.atan2(A - Q, 2 * L) * 0.9, roll: Math.atan2(R - Lf, 2 * b) * 0.7 }; },
    step(dt, t, cam) { S.t = t; S.amp += (S.want - S.amp) * Math.min(1, dt * 0.35); const on = cam.position.z > Z0 - 330;
      W.swell.value = on ? S.amp : 0; { const B = on && S.big; W.bigA.value = B ? B.a : 0; if (B) { W.bigP.value.set(B.x, B.z, B.dx, B.dz); const c = i => S.calm[i] || [1e5, 1e5]; for (let i = 0; i < 3; i++) W['big' + (i + 1)].value.set(...c(i * 2), ...c(i * 2 + 1)); } }
      const want = on ? S.sharp ? fine() : grid : flat; if (want !== water.geometry) { S.on = on; water.geometry = want; if (!on) { water.position.x = water.position.z = 0; } }
      const st = water.geometry.step || 1.1; if (on) { water.position.x = Math.round(cam.position.x / st) * st; water.position.z = Math.round(cam.position.z / st) * st; } } };
  return S;
}
