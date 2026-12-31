// Foam, wake and spray. Foam is a torn patch that lies flat on the water, follows its slope and drifts with the current; spray is a small soft drop that flies and falls.
// Until Dec 25 every bit was a round dot that faced the eye: the river cut each one in half at the waterline and the waves kept covering and uncovering them, which looked like
// two rows of flickering lamps behind the boat. The light of the sky and the sun now falls on the foam too, so it no longer shines at night.
export function createWake(THREE, scene, N = 900, light = {}) {
  const P = Array.from({ length: N }, () => ({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, a: 1, life: 1, s: 0.3, kind: 0, r: 0 }));
  const g = new THREE.InstancedBufferGeometry(), at = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0;
  const aP = at('aP', 4), aQ = at('aQ', 4), aS = at('aS', 2); // place and size; age, lying flat, turn, how much is above the water; slope of the water
  const own = { uPx: { value: 600 }, uCol: { value: new THREE.Color('#f3efe6') }, uOp: { value: 0.32 }, uGlow: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { hemiS: { value: new THREE.Color('#ffffff') }, sunC: { value: new THREE.Color('#ffffff') }, hull: { value: new THREE.Vector3(0, 1, 0) }, boat: { value: new THREE.Vector3() }, ...light, ...own },
    vertexShader: `attribute vec4 aP;attribute vec4 aQ;attribute vec2 aS;varying vec3 vA;varying vec2 vC;varying vec2 vXZ;
      void main(){float a=clamp(aQ.x,0.,1.),s=aP.w*(.6+a*1.6),c=cos(aQ.z),e=sin(aQ.z);vA=vec3(a,aQ.y,aQ.w);vC=position.xy;vec3 w=aP.xyz;vec4 mv;
      if(aQ.y>.5){vec2 q=vec2(c*position.x*1.35-e*position.y,e*position.x*1.35+c*position.y)*s*3.4;w+=vec3(q.x,dot(q,aS),q.y);mv=viewMatrix*vec4(w,1.);mv.xyz*=.988;}
      else{mv=viewMatrix*vec4(w,1.);mv.xy+=position.xy*s;}
      vXZ=w.xz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `${light.tFoam ? 'uniform sampler2D tFoam;' : ''}uniform vec3 uCol,hemiS,sunC,hull,boat;uniform float uOp,uGlow;varying vec3 vA;varying vec2 vC;varying vec2 vXZ;
      float fh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
      float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1.,0.)),f.x),mix(fh(i+vec2(0.,1.)),fh(i+vec2(1.,1.)),f.x),f.y);}
      void main(){float r=length(vC)*2.,a=0.;${light.tFoam ? 'vec2 fgx=dFdx(vXZ)/1.7,fgy=dFdy(vXZ)/1.7;' : ''}if(r>1.)discard;
      if(vA.y>.5){if(hull.z>.5){vec2 q=vXZ-boat.xz;float al=abs(dot(q,hull.xy))/3.6;if(al<.8&&abs(q.x*hull.y-q.y*hull.x)<.74*(1.-pow(al/.8,4.)))discard;}
        ${light.tFoam ? 'float w=textureGrad(tFoam,vXZ/1.7+vA.x*.03,fgx,fgy).r,fd=.86*(1.-vA.x);a=smoothstep(1.-fd,1.3-fd*.7,w)*smoothstep(0.,.6,1.-r)*smoothstep(0.,.1,vA.x)*uOp*2.;' : 'float n=fn(vXZ*6.5+vA.x*.7),m=fn(vXZ*19.-vA.x),e=1.-abs(n*2.-1.);a=smoothstep(.42+.36*vA.x,1.12,e*.72+m*.4)*smoothstep(0.,.55,1.-r)*pow(1.-vA.x,.9)*smoothstep(0.,.1,vA.x)*uOp*2.;'}}
      else a=smoothstep(1.,.15,r)*pow(1.-vA.x,1.4)*uOp*1.15*vA.z;
      gl_FragColor=vec4(uGlow>.5?uCol:uCol*(hemiS*.75+sunC*.35),clamp(a,0.,1.));}`
  });
  const pts = new THREE.Mesh(g, mat); pts.frustumCulled = false; pts.renderOrder = 2; scene.add(pts);
  let head = 0;
  function emit(x, y, z, vx, vy, vz, life, s, kind) {
    const p = P[head]; head = (head + 1) % N;
    Object.assign(p, { x, y, z, vx, vy, vz, a: 0, life, s, kind, r: Math.random() * 6.283 });
  }
  function update(dt, tide, flow) { // on the open sea the water's height changes from place to place
    const S = window._sea, sea = S && S.on ? S.y : null; let n = 0;
    for (let i = 0; i < N; i++) {
      const p = P[i];
      if (p.a >= 1) continue;
      p.a += dt / p.life; if (p.a >= 1) continue;
      const waterY = sea ? tide + sea(p.x, p.z) : tide; let sx = 0, sz = 0, up = 1;
      if (p.kind === 1) { // spray
        p.vy -= 9.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.y < waterY) { p.kind = 0; p.y = waterY + 0.02; p.vy = 0; p.vx *= 0.2; p.vz *= 0.2; p.a = Math.max(p.a, 0.5); }
        else up = Math.min(1, (p.y - waterY) / (p.s * 0.7)); // it fades into the river instead of being cut off by it
      } else if (p.kind === 3) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 0.6; p.vz *= 1 - dt * 0.6; // dust hangs in the air (Mission 21)
      } else { // foam drifts with the water
        const w = flow ? flow(p.x, p.z) : null, k = Math.min(1, dt * 1.5);
        p.vx += ((w ? w.vx : 0) - p.vx) * k; p.vz += ((w ? w.vz : 0) - p.vz) * k;
        p.x += p.vx * dt; p.z += p.vz * dt; p.y = waterY + 0.02;
        if (sea) { sx = (sea(p.x + 0.4, p.z) - waterY + tide) / 0.4; sz = (sea(p.x, p.z + 0.4) - waterY + tide) / 0.4; }
      }
      aP.setXYZW(n, p.x, p.y, p.z, p.s); aQ.setXYZW(n, p.a, p.kind === 0 ? 1 : 0, p.r, up); aS.setXY(n, sx, sz); n++;
    }
    g.instanceCount = n; pts.visible = n > 0; if (n) aP.needsUpdate = aQ.needsUpdate = aS.needsUpdate = true;
  }
  return { points: pts, emit, update, material: mat };
}
