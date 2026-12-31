// Rain (Dec 30, Shawon: "The rain drops can be more real"). Everything is worked out on the graphics chip, in both engines; the processor only sends a few numbers a frame.
//   drops     each hangs in the world, not on the camera: rowing carries you through them. A drop is as long as the eye smears it (its speed against yours), a few millimetres wide, and
//             takes its light from what is around it: the sky, the lantern when it hangs behind the drop, lightning. Nothing falls under the boat's own roof or below the river
//   hits      a little crown of water where a drop lands. With WebGPU the chip looks at the picture just drawn (gpu/rainhits.js) and finds places on whatever is flat there: river, deck,
//             roof, jetty, ground. With WebGL they land on the river and the ground, from the map of heights
//   rings     in the river's own shader (rainWater below)
const swap = (s, a, b) => { if (!s.includes(a)) { console.warn('rain: the water shader changed near', a.slice(0, 40)); return s; } return s.replace(a, () => b); };

// rings: two sizes of cells; each drop picks a new place in its cell and sends out two or three small waves that die away
export function rainWater(sh) {
  sh.fragmentShader = swap(swap(swap(sh.fragmentShader, 'float h(vec2 p)', `vec2 rainRing(vec2 p,float size,float rate,float seed){vec2 g=p/size,id=floor(g);float c=time*rate+hash(id+seed)*7.,n=floor(c),a=c-n;vec2 r=vec2(hash(id+n*1.37+seed),hash(id*1.7+n*2.11+seed+4.));
    vec2 q=(fract(g)-.5-(r-.5)*.5)*size;float d=length(q),R=a*size*.27,w=.022+a*.03,x=(d-R)/w;return q/(d+.002)*cos(x*2.4)*exp(-x*x*.5)*(1.-a)*(1.-a)*step(hash(id-n+seed),rain);}
  float h(vec2 p)`),
  'if(rain>0.){vec2 g=p*1.4;vec2 id=floor(g);vec2 f=fract(g)-.5;float tt=fract(time*1.4+hash(id));vec2 o=(vec2(hash(id+3.1),hash(id+7.7))-.5)*.6;vec2 q=f-o;float dd=length(q);float ring=exp(-pow((dd-tt*.45)*28.,2.))*(1.-tt);n.xz+=normalize(q+.0001)*ring*rain*.8;}',
  `float rainL=0.;if(rain>0.&&wd<46.){vec2 rr=rainRing(p,.9,1.5,0.);if(wd<26.)rr+=(rainRing(p+7.3,.55,2.1,3.)+rainRing(vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8),.7,1.8,9.))*(1.-smoothstep(12.,26.,wd));n.xz+=rr*.85*(1.-smoothstep(20.,46.,wd));rainL=dot(rr,rr)*.5*(1.-smoothstep(16.,46.,wd));}
  if(rain>0.&&wd>14.){vec2 g=p*2.2,id=floor(g);float c=time*6.+hash(id)*7.,nn=floor(c);vec2 o=(vec2(hash(id+nn*.37),hash(id*1.3+nn*.61))-.5)*.7;float pk=step(.6,hash(id-nn*.53));rainL+=pk*smoothstep(.16,.05,length(fract(g)-.5-o))*(1.-(c-nn))*.5*smoothstep(14.,26.,wd)*(1.-smoothstep(45.,90.,wd));}
  if(rain>0.&&wd>8.)n.xz+=(vec2(noise(p*9.+time*vec2(3.,-4.)),noise(p*9.3-time*vec2(4.,3.)))-.5)*.10*rain*smoothstep(8.,40.,wd);`),
  'c+=foam*hemiS;', 'c+=foam*hemiS;c+=rainL*rain*(hemiS*.65+sunC*.55)*.55;'); // Dec 30: on a dark river a ring that only bends the mirror cannot be seen; its crest also catches the sky // far off the rings are too small to see: the river only loses its shine
}

const LIGHT = `uniform vec3 sky,lampP,lampC,bolt;
  vec3 lit(vec3 p){vec3 l=lampP-p,v=normalize(p-cameraPosition);float d2=dot(l,l),k=max(dot(v,l/sqrt(d2+.01)),0.);vec3 L=lampC*(.16+1.1*k*k*k*k)/(1.2+d2*.3)*smoothstep(260.,60.,d2);return sky+bolt+L/(1.+max(L.r,L.g)*3.4);}`;
const ROOF = `uniform mat4 boatI;uniform vec4 roof;
  float dry(vec3 p){vec3 b=(boatI*vec4(p,1.)).xyz;return abs(b.x)<roof.x&&b.z>roof.y&&b.z<roof.z&&b.y<roof.w&&b.y>-.6?1.:0.;}`;

export function makeRain(THREE, { scene, noMark, roof, water, touch }) {
  const GPU = !!THREE.rainHits, N1 = touch ? 9000 : 44000, N2 = touch ? 500 : GPU ? 2000 : 2200;
  const U = { time: { value: 0 }, fall: { value: 0 }, off: { value: new THREE.Vector2() }, wind: { value: new THREE.Vector2() }, camV: { value: new THREE.Vector3() }, px: { value: 0.001 }, waterY: { value: 0 }, thick: { value: 1 },
    sky: { value: new THREE.Vector3() }, bolt: { value: new THREE.Vector3() }, lampP: { value: new THREE.Vector3(0, -99, 0) }, lampC: { value: new THREE.Vector3() }, boatI: { value: new THREE.Matrix4() }, boatV: { value: new THREE.Vector3() }, roof: { value: new THREE.Vector4(...roof) } };
  let sd = 9; const rnd = () => (sd = Math.imul(sd, 1664525) + 1013904223 >>> 0) / 4294967296;
  const quad = n => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = rnd(); g.setAttribute('seed', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; return g; };
  const mesh = (g, uniforms, vertexShader, fragmentShader, order) => { const m = new THREE.Mesh(g, noMark(new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide }))); m.frustumCulled = false; m.renderOrder = order; m.castShadow = m.receiveShadow = false; scene.add(m); return m; };

  // ---------- drops: in three depths, so the whole view rains: within 9 m of the eye, out to 21 m, and out to 70 m, where one streak stands for a handful of drops ----------
  const drops = mesh(quad(N1), U, `attribute vec4 seed;uniform float time,fall,px,waterY,thick;uniform vec2 off,wind;uniform vec3 camV;varying vec2 vQ;varying vec4 vC;varying float vB;${LIGHT}${ROOF}
  void main(){float far=step(.38,seed.w),deep=step(.7,seed.w),s=fract(seed.w*37.7),k=.78+.22*floor(s*4.)/3.,v=9.*k;vec3 B=mix(mix(vec3(18.,12.,18.),vec3(42.,22.,42.),far),vec3(140.,44.,140.),deep);
    vec3 p=seed.xyz*B;p.y-=fall*k;p.xz+=off;p=mod(p-cameraPosition+B*.5,B)-B*.5+cameraPosition;
    vec3 V=vec3(wind.x,-v,wind.y),R=V-camV;float sp=length(R);vec3 ax=R/sp,eye=p-cameraPosition;float d=length(eye);
    float len=sp*mix(.034,.055,fract(s*7.3))*(1.+far*.4+deep*2.),w=(.0014+.0016*s)*(1.+far*1.2+deep*6.),pw=px*d*.75,W=max(w,pw)+.001*smoothstep(1.6,.5,d);
    vec3 side=cross(ax,eye/d);side/=max(length(side),.05);vec3 q=p+ax*(position.y-.5)*len+side*position.x*W;
    float a=min(1.,w/W*1.25)*smoothstep(1.4,4.5,d)*(1.-smoothstep(.62,1.,d/(B.x*.5)))*step(waterY,p.y)*(1.-dry(p));
    a*=mix(1.,.55+.75*smoothstep(.3,.7,sin(p.x*.13+off.x*.1+sin(p.z*.17)*1.7)*.5+.5),far)*mix(1.,smoothstep(12.,26.,d),deep); // the rain comes in veils
    vC=vec4(lit(p),a*thick*mix(.42,.48,far));vQ=vec2(position.x,position.y);vB=seed.x*40.+(1.-smoothstep(2.,5.,d))*100.;
    gl_Position=a<.004?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(q,1.);}`,
  `varying vec2 vQ;varying vec4 vC;varying float vB;void main(){float x=abs(vQ.x),y=vQ.y;float a=(1.-x*x)*smoothstep(0.,.3,y)*smoothstep(1.,.82,y);
    if(vB>40.)a*=.8+.3*sin(y*21.+vB); // a falling drop trembles: close by its streak is beaded
    gl_FragColor=vec4(vC.rgb*(.86+.3*smoothstep(.55,.95,y)),clamp(a*vC.a,0.,1.));}`, 3);

  // ---------- hits ----------
  const hg = quad(N2), H = GPU ? THREE.rainHits(N2, U) : null; if (H) { hg.setAttribute('hit', H.hit); hg.setAttribute('kind', H.kind); }
  const HU = { ...U, tBedN: water.tBedN, tBedF: water.tBedF, uBox: water.uBox, bedS: water.bedS, onGpu: { value: 0 }, amp: { value: 0 } }, BEDN = water.BEDN;
  const hits = mesh(hg, HU, `attribute vec4 seed;${GPU ? 'attribute vec4 hit,kind;' : ''}uniform float time,px,waterY,thick,onGpu,amp;uniform vec3 boatV,uBox;uniform vec4 bedS;uniform sampler2D tBedN,tBedF;varying vec2 vQ;varying vec4 vC;varying vec3 vA;${LIGHT}${ROOF}
  float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float bedY(vec2 p){vec2 q=abs(p-uBox.xy);float b=max(q.x,q.y)<uBox.z?texture2D(tBedN,((p-uBox.xy)/.6+90.5)/181.).r:texture2D(tBedF,((p-bedS.zw)/bedS.xy+.5)*(1.-1./${BEDN})+.5/${BEDN}).r;return b*5.-3.;}
  void main(){vec3 p=vec3(0.);float age=2.,wet=1.,sz=1.,sd=seed.w;
    ${GPU ? 'if(onGpu>.5){p=hit.xyz;age=(time-hit.w)/kind.y;wet=kind.x<.5?1.:0.;sd=kind.z;if(kind.x>1.5)p+=boatV*(time-hit.w);if(age<0.)age=2.;}else ' : ''}
    {float c=time/.3+seed.z*9.,n=floor(c);age=c-n;vec2 r=vec2(hs(seed.xy+n*.137),hs(seed.yx+n*.211+3.)),B=vec2(22.);p.xz=mod(r*B-cameraPosition.xz,B)-B*.5+cameraPosition.xz;float b=bedY(p.xz);wet=step(b,waterY);p.y=max(b,waterY);sd=r.x;if(wet*amp>.5)age=2.;/* no flat splashes over a swell */vec3 q=(boatI*vec4(p,1.)).xyz;if(abs(q.z)<3.7&&abs(q.x)<.72)age=2.;}
    vec3 e=p-cameraPosition;float d=length(e);sz=mix(.055,.085,wet)*(.65+.8*sd);float S=max(sz,px*d*1.6);vec3 up=vec3(0.,1.,0.),rt=normalize(vec3(-e.z,0.,e.x)+vec3(1e-4));
    vec3 v=e/d,u2=normalize(up-v*dot(up,v)*.55);vec3 q=p+vec3(0.,.004,0.)+rt*position.x*S+u2*(position.y*1.9-.35)*S-v*.03;
    float a=age>1.?0.:thick*mix(.26,.42,wet)*(1.-smoothstep(mix(9.,7.,onGpu),mix(14.,mix(24.,44.,wet),onGpu),d))*min(1.,sz*sz/(S*S)*1.6)*smoothstep(.4,1.,d)*(1.-dry(p));
    vC=vec4(lit(p),a);vQ=vec2(position.x,position.y*1.9-.35);vA=vec3(age,wet,sd);gl_Position=a<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(q,1.);}`,
  `varying vec2 vQ;varying vec4 vC;varying vec3 vA;float hf(float n){return fract(sin(n*12.9898)*43758.5453);}
  void main(){float a=vA.x,s=0.,f=1.-a;vec2 q=vQ;
    for(int i=0;i<6;i++){float n=float(i)+vA.z*31.,an=(float(i)+hf(n))*1.047,vx=cos(an)*(.35+.55*hf(n+3.)),vy=1.7+1.9*hf(n+7.);vec2 c=vec2(vx*(.25+a*.9),(vy*a-3.1*a*a)*.95+.02);float r=.06*(.5+hf(n+11.))*(1.-.4*a);vec2 o=(q-c)*vec2(1.,.55);s+=.75*smoothstep(r*1.3,0.,length(o))*step(-.05,c.y);} // crumbs thrown up, falling back
    float R=.16+.5*a,rim=length(vec2(q.x,(q.y-.02)*3.2))-R;s+=smoothstep(.13,.0,abs(rim))*f*(.45+.35*step(0.,q.y-.02));s+=.5*f*f*smoothstep(.34,.0,length(q*vec2(1.,.8)-vec2(0.,.1))); // the low cup they leave
    if(vA.y>.5){float h=.5*sin(min(a*1.7,1.)*3.1416);s+=smoothstep(.06,.0,abs(q.x))*step(0.,q.y)*smoothstep(h,h*.5,q.y)*.8*step(.12,h);} // on water a thin jet stands up in the middle
    gl_FragColor=vec4(vC.rgb,clamp(s*vC.a*.8*(1.-a*a*.7),0.,.8));}`, 4);

  const last = new THREE.Vector3(), v = new THREE.Vector3(), c = new THREE.Color(), GREY = new THREE.Color(), bLast = new THREE.Vector3(); let was = 0, gpuOn = false;
  drops.visible = hits.visible = false;
  return { drops, hits, U, get hitsGpu() { return gpuOn; },
    // k: how hard it rains, 0..1; share: how much of it this quality level draws; look: { hor, top } of the sky; lamp: the boat's light; gale: wind in m/s; sea: height of the swell
    update(dt, camera, height, { k, share, sky, night, lamp, boat, bolt, gale, tide, sea }) {
      const on = k > 0.03; drops.visible = hits.visible = on; if (!on) { if (H) H.on = false; was = 0; last.copy(camera.position); bLast.copy(boat.position); return; }
      U.time.value += dt; U.fall.value += dt * 9;
      const gx = gale ? gale[0] : 0, gz = gale ? gale[1] : 0, w = U.wind.value; w.x += (0.9 + gx * 1.6 - w.x) * Math.min(1, dt * 2); w.y += (0.35 + gz * 1.6 - w.y) * Math.min(1, dt * 2); U.off.value.addScaledVector(w, dt);
      if (dt > 0) { v.subVectors(camera.position, last).divideScalar(dt); if (v.length() > 14 || !was) v.set(0, 0, 0); U.camV.value.lerp(v, Math.min(1, dt * 8)); v.subVectors(boat.position, bLast).divideScalar(dt); if (v.length() > 14 || !was) v.set(0, 0, 0); U.boatV.value.copy(v); } last.copy(camera.position); bLast.copy(boat.position); was = 1;
      U.px.value = 2 * Math.tan(camera.fov * Math.PI / 360) / camera.zoom / Math.max(200, height); U.waterY.value = tide; U.thick.value = Math.min(1, 0.55 + k * 0.45) * (night ? 0.8 : 1);
      c.copy(sky.hor).lerp(sky.top, 0.25); if (night) { const l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11; c.lerp(GREY.setRGB(l, l, l), 0.45).multiplyScalar(7.5 / (1 + l * 24)); } else c.multiplyScalar(1.2); /* at night a drop gathers the whole sky and stands a little paler than the forest behind it, but never white: under a brighter sky (a night turning to dawn) it gains less and less */ U.sky.value.set(c.r, c.g, c.b); const b = Math.min(1, bolt || 0) * 1.6; U.bolt.value.set(b * 0.85, b * 0.93, b);
      lamp.updateWorldMatrix(true, false); U.lampP.value.setFromMatrixPosition(lamp.matrixWorld); const li = Math.min(9, lamp.intensity) * 0.55; U.lampC.value.set((lamp.color.r * 0.7 + 0.3) * li, (lamp.color.g * 0.7 + 0.3) * li, (lamp.color.b * 0.7 + 0.3) * li) /* water is clear: a drop shows the flame paler than wood does */;
      boat.updateWorldMatrix(true, false); U.boatI.value.copy(boat.matrixWorld).invert();
      drops.geometry.instanceCount = Math.floor(N1 * share * Math.max(0.06, k)); hits.geometry.instanceCount = Math.floor(N2 * share * Math.max(0.1, k));
      gpuOn = !!H && H.ready(); HU.onGpu.value = gpuOn ? 1 : 0; HU.amp.value = sea > 0.25 ? 1 : 0; if (H) { H.on = true; H.n = hits.geometry.instanceCount; } } };
}
