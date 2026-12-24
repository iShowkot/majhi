// The picture levels a player can choose by name (Shawon, Dec 24: "graphics quality control, like HD, Ultra etc", then Ultra "the way I seen on Pubg or MLBB", then "HDR mode?").
// Auto is the game choosing by itself (qWatch in main.js). A level chosen by name stays: if the machine cannot hold it, only the sharpness gives way (sharpWatch), never the look.
//   Low, Medium, HD   the automatic levels 3, 2 and 1
//   HDR               the best automatic level, plus eye-like tone: shade opens and glare holds its colour, light spills further, colours run deeper
//   Ultra             HDR, drawn at every pixel of the screen, with soft shade where things touch, shadows and real trees further out, a finer mirror, a longer view
export const NAMES = { auto: 'Auto', low: 'Low', medium: 'Medium', hd: 'HD', hdr: 'HDR', ultra: 'Ultra' };
export const NOTES = {
  low: 'The lightest picture. For a laptop that gets hot or runs on battery.',
  medium: 'A softer picture that runs smoothly on most computers.',
  hd: 'A sharp picture with every light effect.',
  hdr: 'Sharper still. Deep colours, open shade and glowing light.',
  ultra: 'The best picture: every pixel, longer shadows, more trees. For a strong computer. It runs warm.' };
export function pickTable(QLEV, touch) {
  const T = { low: { lev: 3, q: QLEV[3] }, medium: { lev: 2, q: QLEV[2] }, hd: { lev: 1, q: QLEV[1] }, hdr: touch ? { lev: 1, q: { ...QLEV[1], hdr: 1 } } : { lev: 0, q: { ...QLEV[0], least: 1.25, hdr: 1 } } };
  // not on phones and tablets: an iPad closes a game that takes this much of its graphics chip
  if (!touch) T.ultra = { lev: 0, q: { ...QLEV[0], dpr: 2, least: 1.25, refl: 0.7, shadow: 4096, span: 80, cull: 140, view: 460, far: 1.2, near: 42, people: 1.8, mirror: 230, hdr: 1, ao: 1 } };
  return T; }

/* The two extra steps between the drawn scene and the glow. Both read the scene once, at a fraction of its size. */
export function makeLooks(THREE, { FullScreenQuad, vs }) {
  const rt = o => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, ...o }), mk = (uniforms, fragmentShader) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader, depthTest: false, depthWrite: false }));
  let L = null, A = null, w = 4, h = 4; // the targets are made when a level first asks for them and given back when it is left
  const one = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1), mid = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); one.needsUpdate = mid.needsUpdate = true;

  // HDR: how bright is this part of the picture, seen from afar? (log2 of the light, -8 to +4, kept in 0..1)
  const uLum = { tD: { value: null }, px: { value: new THREE.Vector2() }, ex: { value: 1 } }, uBlur = { tL: { value: null }, d: { value: new THREE.Vector2() } };
  const lum = mk(uLum, `uniform sampler2D tD;uniform vec2 px;uniform float ex;varying vec2 vUv;
    float L(vec2 o){return clamp((log2(max(dot(texture2D(tD,vUv+o*px).rgb,vec3(.2126,.7152,.0722))*ex,.0039))+8.)/12.,0.,1.);}
    void main(){gl_FragColor=vec4(vec3((L(vec2(-3.,-3.))+L(vec2(3.,-3.))+L(vec2(-3.,3.))+L(vec2(3.,3.)))*.25),1.);}`);
  const blur = mk(uBlur, `uniform sampler2D tL;uniform vec2 d;varying vec2 vUv;void main(){float s=0.,n=0.;for(int i=-8;i<=8;i++){float f=float(i),k=exp(-f*f/28.);s+=texture2D(tL,vUv+d*f*1.5).r*k;n+=k;}gl_FragColor=vec4(vec3(s/n),1.);}`);

  // Ultra: how closed in is this point? Twelve looks around it, from the depth of the picture alone
  const uAo = { tZ: { value: null }, px: { value: new THREE.Vector2() }, ray: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() } }, uAb = { tA: { value: null }, tZ: uAo.tZ, d: { value: new THREE.Vector2() }, nf: uAo.nf };
  const Z = `float lz(vec2 u){float z=texture2D(tZ,u).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}`;
  const ao = mk(uAo, `uniform sampler2D tZ;uniform vec2 px,ray,nf;varying vec2 vUv;${Z}
    vec3 P(vec2 u){float z=lz(u);return vec3((u*2.-1.)*ray*z,-z);}
    void main(){vec3 p=P(vUv);float z=-p.z;if(z>70.){gl_FragColor=vec4(1.);return;}
      vec3 r=P(vUv+vec2(px.x,0.))-p,l=p-P(vUv-vec2(px.x,0.)),u=P(vUv+vec2(0.,px.y))-p,b=p-P(vUv-vec2(0.,px.y));
      vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(b.z)?u:b));
      float R=.75,sr=min(R/(ray.y*z)*.5,.12),a=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),o=0.;
      for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,t=a+float(i)*2.39996;vec2 q=vUv+vec2(cos(t)*ray.y/ray.x,sin(t))*sr*f;
        vec3 v=P(q)-p;float d=dot(v,v),k=dot(v,n)/sqrt(d+1e-4);o+=smoothstep(.18,.75,k)*smoothstep(R*R*1.6,0.,d);}
      gl_FragColor=vec4(vec3(mix(clamp(1.-o*.17,0.,1.),1.,smoothstep(35.,70.,z))),1.);}`);
  const aob = mk(uAb, `uniform sampler2D tA,tZ;uniform vec2 d,nf;varying vec2 vUv;${Z}
    void main(){float z=lz(vUv),s=0.,n=0.;for(int i=-3;i<=3;i++){vec2 u=vUv+d*float(i);float k=exp(-abs(lz(u)-z)*6./(1.+z*.08));s+=texture2D(tA,u).r*k;n+=k;}gl_FragColor=vec4(vec3(s/n),1.);}`);

  const size = () => { if (L) for (const t of L) t.setSize(Math.max(1, w >> 3), Math.max(1, h >> 3)); if (A) for (const t of A) t.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1)); };
  const run = (r, q, t) => { r.setRenderTarget(t); q.render(r); };
  return {
    use({ hdr, ao: on }) { if (!!hdr !== !!L) { if (L) { L.forEach(t => t.dispose()); L = null; } else L = [rt(), rt()]; } if (!!on !== !!A) { if (A) { A.forEach(t => t.dispose()); A = null; } else A = [rt(), rt()]; } size(); },
    setSize(W, H) { w = W; h = H; size(); },
    // u: the uniforms of the step that puts the picture together
    draw(r, ms, camera, u) {
      if (L) { uLum.tD.value = ms.texture; uLum.px.value.set(1 / ms.width, 1 / ms.height); uLum.ex.value = r.toneMappingExposure; run(r, lum, L[0]);
        uBlur.tL.value = L[0].texture; uBlur.d.value.set(1 / L[0].width, 0); run(r, blur, L[1]); uBlur.tL.value = L[1].texture; uBlur.d.value.set(0, 1 / L[0].height); run(r, blur, L[0]); }
      if (A && ms.depthTexture) { const t = Math.tan(camera.fov * Math.PI / 360) / camera.zoom; uAo.tZ.value = ms.depthTexture; uAo.px.value.set(1 / A[0].width, 1 / A[0].height); uAo.ray.value.set(t * camera.aspect, t); uAo.nf.value.set(camera.near, camera.far); run(r, ao, A[0]);
        uAb.tA.value = A[0].texture; uAb.d.value.set(1 / A[0].width, 0); run(r, aob, A[1]); uAb.tA.value = A[1].texture; uAb.d.value.set(0, 1 / A[0].height); run(r, aob, A[0]); }
      u.tL.value = L ? L[0].texture : mid; u.tA.value = A ? A[0].texture : one; u.hdr.value = L ? 1 : 0; u.aoK.value = A ? 1 : 0; } }; }
// in the step that puts the picture together: the light of each part is drawn a quarter of the way to the middle, so shade opens and glare keeps its colour, while the contrast of small things stays whole
export const LOOK_U = () => ({ tL: { value: null }, tA: { value: null }, hdr: { value: 0 }, aoK: { value: 0 } });
export const LOOK_HEAD = `uniform sampler2D tL,tA;uniform float hdr,aoK;`;
export const LOOK_BODY = `if(aoK>0.)c*=mix(vec3(1.),vec3(texture2D(tA,vUv).r),.85);if(hdr>0.)c*=clamp(exp2(-.24*(texture2D(tL,vUv).r*12.-8.+2.2)),.7,1.4);`;
// in the last step, on the finished picture: a gentle film curve and deeper colour, least where the colour is already strong
export function hdrGrade(G) { G.uniforms.hdr = { value: 0 }; const a = 'float v=smoothstep(1.05,.3,r*1.25);', f = G.fragmentShader; if (!f.includes(a)) { console.warn('hdrGrade: the last step changed'); return; }
  G.fragmentShader = f.replace('varying vec2 vUv;', 'uniform float hdr;varying vec2 vUv;').replace(a, `if(hdr>0.){vec3 q=clamp(c,0.,1.);q=mix(q,q*q*(3.-2.*q),.36);float m=max(q.r,max(q.g,q.b)),s=m-min(q.r,min(q.g,q.b));q=max(mix(vec3(dot(q,vec3(.299,.587,.114))),q,1.+.36*(1.-s)),0.);c=mix(c,q,hdr);}
  ` + a); }
