// Dec 23: the real spotted deer (chital). A free Meshy community model (CC0) with a plain skeleton; it has no clips, so the walk, the bounding run,
// grazing, looking up and the struggle in a net are posed here, joint by joint. The model's joints have no rest rotation: every angle is a swing about the body's side axis.
export function makeDeerRig(THREE, skClone) {
  const YAW = -0.341, L = new THREE.Vector3(Math.cos(YAW), 0, -Math.sin(YAW)), F = new THREE.Vector3(Math.sin(YAW), 0, Math.cos(YAW)), UP = new THREE.Vector3(0, 1, 0), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  const J = { pel: 1, sp: [5, 4, 3, 2], nk: [21, 20, 19], head: 18, ear: [32, 33], fl: [26, 25, 24, 23], fr: [31, 30, 29, 28], hl: [9, 8, 7, 6], hr: [13, 12, 11, 10], tail: [17, 16, 15] };
  const ids = Object.values(J).flat(), nm = n => 'joint_' + String(n).padStart(2, '0');
  return function make(src) { // the figure stands at y 0 and faces +z
    const inner = skClone(src), g = new THREE.Group(), b = {}, cur = {}, want = {}; inner.traverse(o => { if (o.isBone || /^joint_/.test(o.name)) b[o.name] = o; if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.material.roughness = 0.9; o.material.metalness = 0; o.material.envMapIntensity = 0.6; } });
    inner.rotation.y = -YAW; g.add(inner); const pel = b[nm(J.pel)], py = pel ? pel.position.y : 0, base = {}; for (const i of ids) { cur[i] = [0, 0, 0]; const o = b[nm(i)]; base[i] = o ? o.quaternion.clone() : null; }
    let t = Math.random() * 9, ph = 0, dip = 0; const S = (i, a, y = 0, r = 0) => { want[i] = [a, y, r]; };
    const pose = (mode, dt, k = 1) => { t += dt; for (const i of ids) want[i] = [0, 0, 0]; let rate = 9, dy = 0;
      const [n1, n2, n3] = J.nk, ear = Math.max(0, Math.sin(t * 1.3) * 3 - 2.4);
      S(J.ear[0], 0, ear * 0.7); S(J.ear[1], 0, -Math.max(0, Math.sin(t * 0.9 + 2) * 3 - 2.4) * 0.7); S(J.tail[0], 0, 0, Math.sin(t * 5) * 0.12);
      if (mode === 'run') { rate = 24; ph += dt * 7.2; const a = Math.sin(ph), c = Math.cos(ph); // a bounding run: hind legs drive together, then the front ones reach
        S(J.pel, 0.12 * c); J.sp.forEach(i => S(i, -0.09 * a)); S(n1, 0.18 - 0.1 * a); S(n2, 0.1); S(J.head, -0.12);
        for (const [Q, d] of [[J.hl, 0], [J.hr, 0.45]]) { const s = Math.sin(ph - d), u = Math.max(0, Math.cos(ph - d)); S(Q[0], 0.15 + 0.85 * s); S(Q[1], 0.75 * u); S(Q[2], -0.85 * u); S(Q[3], 0.5 * u); }
        for (const [Q, d] of [[J.fl, 2.5], [J.fr, 2.95]]) { const s = Math.sin(ph - d), u = Math.max(0, Math.cos(ph - d)); S(Q[0], 0.3 * s); S(Q[1], 0.75 * s - 0.35 * u); S(Q[2], 1.25 * u); S(Q[3], 0.8 * u); }
        S(J.tail[0], 1.9); S(J.tail[1], 0.3); }
      else if (mode === 'walk') { rate = 10; ph += dt * 5.2 * k; const leg = (Q, d, fr) => { const s = Math.sin(ph + d), u = Math.max(0, Math.cos(ph + d)); S(Q[fr ? 1 : 0], 0.32 * s); S(Q[fr ? 2 : 1], (fr ? 0.6 : 0.35) * u); S(Q[fr ? 3 : 2], (fr ? 0.45 : -0.4) * u); }; leg(J.hl, 0); leg(J.fl, 1.4, 1); leg(J.hr, Math.PI); leg(J.fr, Math.PI + 1.4, 1); S(n1, 0.2 + Math.sin(ph * 2) * 0.05); S(J.head, -0.1); }
      else if (mode === 'graze') { rate = 2.6; const nib = Math.sin(t * 6) * 0.04; S(J.sp[3], 0.18); S(n1, 0.85); S(n2, 0.65 + nib); S(n3, 0.35); S(J.head, -0.15 + nib, Math.sin(t * 0.5) * 0.2); S(J.fl[1], -0.16); S(J.fr[1], 0.1); }
      else if (mode === 'look') { rate = 6; const y = Math.sin(t * 0.55) * 0.5; S(n1, -0.12, y * 0.4); S(n2, -0.06, y * 0.4); S(J.head, 0.05, y * 0.5); }
      else if (mode === 'caught') { rate = 16; const w = Math.min(1.2, k), s = Math.sin(t * 15) * w, c = Math.cos(t * 12.3) * w; dy = -0.16 + 0.05 * w; // down on folded legs, throwing head and hind legs against the net
        S(J.pel, 0.1 + 0.16 * s); J.sp.forEach((i, j) => S(i, 0, 0.07 * c, 0)); S(n1, 0.25 - 0.4 * w + 0.25 * c, 0.4 * s); S(n2, 0.1 + 0.2 * s, 0.25 * c); S(J.head, 0.1, 0.35 * c, 0.2 * s);
        S(J.hl[0], -0.75 + 0.5 * s); S(J.hl[1], 1.2 - 0.6 * s); S(J.hl[2], -1.1); S(J.hr[0], -0.7 - 0.45 * s); S(J.hr[1], 1.15 + 0.5 * s); S(J.hr[2], -1.1);
        S(J.fl[1], -0.55 + 0.45 * c); S(J.fl[2], 1.35 - 0.3 * c); S(J.fl[3], 0.5); S(J.fr[1], -0.35 - 0.45 * c); S(J.fr[2], 1.1 + 0.3 * c); S(J.fr[3], 0.5); S(J.tail[0], 0.6 + 0.5 * s); }
      const e = 1 - Math.exp(-dt * rate); for (const i of ids) { const o = b[nm(i)]; if (!o) continue; const c = cur[i], w = want[i]; for (let n = 0; n < 3; n++) c[n] += (w[n] - c[n]) * e; o.quaternion.copy(base[i]); q1.setFromAxisAngle(UP, c[1]); q2.setFromAxisAngle(L, c[0]); q1.multiply(q2); if (c[2]) q1.multiply(q2.setFromAxisAngle(F, c[2])); o.quaternion.premultiply(q1); }
      dip += (dy - dip) * e; if (pel) pel.position.y = (pel.userData.y0 ?? (pel.userData.y0 = pel.position.y)) + dip; };
    pose('look', 0.01); return { g, pose, bones: b, inner }; };
}
