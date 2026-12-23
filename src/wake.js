// Foam, wake and spray as soft points. Foam floats and drifts with the current; spray flies and falls.
export function createWake(THREE, scene, N = 900) {
  const pos = new Float32Array(N * 3), age = new Float32Array(N), size = new Float32Array(N);
  const P = Array.from({ length: N }, () => ({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, a: 1, life: 1, s: 0.3, kind: 0 }));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('age', new THREE.BufferAttribute(age, 1));
  g.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uPx: { value: 600 }, uCol: { value: new THREE.Color('#f3efe6') }, uOp: { value: 0.32 } },
    vertexShader: `attribute float age;attribute float size;uniform float uPx;varying float vA;
      void main(){vA=clamp(age,0.,1.);vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(256.,size*(0.6+vA*1.6)*uPx/max(0.5,-mv.z));}`,
    fragmentShader: `uniform vec3 uCol;uniform float uOp;varying float vA;
      void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;
      float ring=smoothstep(1.,.2,r)*mix(1.,smoothstep(.1,.9,r),vA);
      float a=ring*pow(max(0.,1.-vA),1.6)*uOp;gl_FragColor=vec4(uCol,clamp(a,0.,1.));}`
  });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = 2; scene.add(pts);
  let head = 0;
  function emit(x, y, z, vx, vy, vz, life, s, kind) {
    const p = P[head]; head = (head + 1) % N;
    Object.assign(p, { x, y, z, vx, vy, vz, a: 0, life, s, kind });
  }
  function update(dt, tide, flow) { // on the open sea the water's height changes from place to place
    const sea = window._sea && window._sea.on ? window._sea.y : null;
    for (let i = 0; i < N; i++) {
      const p = P[i];
      if (p.a >= 1) { size[i] = 0; continue; }
      p.a += dt / p.life; const waterY = sea ? tide + sea(p.x, p.z) : tide;
      if (p.a >= 1) { size[i] = 0; continue; }
      if (p.kind === 1) { // spray
        p.vy -= 9.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.y < waterY) { p.kind = 0; p.y = waterY + 0.03; p.vy = 0; p.vx *= 0.2; p.vz *= 0.2; p.a = Math.max(p.a, 0.5); }
      } else if (p.kind === 3) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 0.6; p.vz *= 1 - dt * 0.6; // dust hangs in the air (Mission 21)
      } else { // foam drifts with the water
        const w = flow ? flow(p.x, p.z) : null, k = Math.min(1, dt * 1.5);
        p.vx += ((w ? w.vx : 0) - p.vx) * k; p.vz += ((w ? w.vz : 0) - p.vz) * k;
        p.x += p.vx * dt; p.z += p.vz * dt; p.y = waterY + 0.03;
      }
      pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; age[i] = p.a; size[i] = p.s;
    }
    g.attributes.position.needsUpdate = g.attributes.age.needsUpdate = g.attributes.size.needsUpdate = true;
  }
  return { points: pts, emit, update, material: mat };
}
