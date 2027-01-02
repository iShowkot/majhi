// Jan 1 (Shawon, on the Bepari: "Fix these kind of overlaps"): his forearm went into his shoulder bag and the hand came out under it. The arms of all people hang at one angle, but one
// wears a vest and the next a wide panjabi, a shawl or a bag at the hip. Each model has a small map of its own body, clothes and bag (cast/body/<n>.txt, made by tools/body): how far
// every place round it is from the cloth. After every movement, whatever made it (clips, gestures, acted lines), the forearm, the hand and the fingers are looked up in that map, and
// an arm that is inside is turned outward at the shoulder just so far that it lies on the cloth. Hands that hold something (R.arms, R.tail) and seated people are left alone.
export function createClear({ THREE, bytes, camera }) {
  const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, maps = {}, wait = {};
  const load = (n, meshes) => wait[n] || (wait[n] = fetch('cast/body/' + n + '.txt?v=355').then(r => r.ok ? r.text() : Promise.reject(r.status)).then(t => { const i = t.indexOf('\n'), H = JSON.parse(t.slice(0, i)), b = bytes(t.slice(i + 1)), [x, y, z] = H.n, D = new Float32Array(x * y * z); let k = 0;
    for (let q = 0; q < b.length; q++) { const v = (b[q] & 63) / 8 - 6; if (b[q] & 64) { const e = k + b[++q]; while (k < e) D[k++] = v; } else D[k++] = v; } // in cells of about 3 cm, below 0 = inside
    if (H.s) loosen(meshes, H.s); const A = new M4().fromArray(H.a), B = new M4().fromArray(H.b); maps[n] = { n: H.n, D, A, B, r: H.r, y0: A.elements[13], y1: B.elements[13] }; }).catch(e => { console.warn('body ' + n, e); }));
  // cloth that Meshy tied to the arm by mistake (the Bepari's bag hung on his thumb) follows the body only. s: per mesh the numbers of its points, as steps and lengths
  const loosen = (meshes, s) => meshes.forEach((m, k) => { const L = s[k]; if (!L || !L.length) return; const I = m.geometry.attributes.skinIndex, W = m.geometry.attributes.skinWeight, arm = m.skeleton.bones.map(b => /(ForeArm|Hand)/.test(b.name)), X = ['X', 'Y', 'Z', 'W']; let last = 0;
    for (let q = 0; q < L.length; q += 2) { const a = last + L[q], e = a + L[q + 1]; last = e - 1; for (let i = a; i < e && i < W.count; i++) { let keep = 0; for (const c of X) if (!arm[I['get' + c](i)]) keep += W['get' + c](i); if (keep > 0.2) for (const c of X) W['set' + c](i, arm[I['get' + c](i)] ? 0 : W['get' + c](i) / keep); } }
    (W.data || W).needsUpdate = true; });

  const v = new V3(), g1 = new V3(), n1 = new V3(), ax = new V3(), q1 = new Q4(), q2 = new Q4(), HI = new M4(), SI = new M4(), c1 = new V3(), c2 = new V3();
  // the map at a place given in cells
  const look = (F, x, y, z) => { const [nx, ny, nz] = F.n, D = F.D; if (!(x >= 0 && y >= 0 && z >= 0 && x < nx - 1 && y < ny - 1 && z < nz - 1)) return 2; const i = x | 0, j = y | 0, k = z | 0, u = x - i, w = y - j, t = z - k, o = (j * nz + k) * nx + i, Z = nx, Y = nx * nz;
    return ((D[o] * (1 - u) + D[o + 1] * u) * (1 - t) + (D[o + Z] * (1 - u) + D[o + Z + 1] * u) * t) * (1 - w) + ((D[o + Y] * (1 - u) + D[o + Y + 1] * u) * (1 - t) + (D[o + Y + Z] * (1 - u) + D[o + Y + Z + 1] * u) * t) * w; };
  const cell = (F, p) => { c1.copy(p).applyMatrix4(HI); c2.copy(p).applyMatrix4(SI); const t = Math.max(0, Math.min(1, (c1.y - F.y0) / (F.y1 - F.y0 || 1))); return c1.lerp(c2, t); }; // below the hips it goes with the hips, above the waist with the back
  const TIPS = [['HandMiddle1', 0.55], ['HandIndex1', 0.55], ['HandPinky1', 0.55], ['HandMiddle3', 0.45], ['HandIndex3', 0.45], ['HandPinky3', 0.45], ['HandThumb2', 0.45], ['HandThumb3', 0.45]];
  const setup = (R, bn, g) => { const list = [], at = new Map(), put = b => { if (at.has(b)) return at.get(b); const p = b.parent === g ? -1 : put(b.parent), o = { b, p, m: new M4(), q: new Q4() }; list.push(o); at.set(b, list.length - 1); return list.length - 1; }; const back = bn.Spine1 || bn.Spine2; if (!bn.Hips || !back) return null;
    const C = { list, hips: put(bn.Hips), sp: put(back), side: {}, saved: [], cur: { Left: new Q4(), Right: new Q4() }, last: -1 };
    for (const s of ['Left', 'Right']) { if (!bn[s + 'Arm'] || !bn[s + 'ForeArm'] || !bn[s + 'Hand']) return null; C.side[s] = { arm: put(bn[s + 'Arm']), fore: put(bn[s + 'ForeArm']), hand: put(bn[s + 'Hand']), tips: TIPS.filter(t => bn[s + t[0]]).map(t => [put(bn[s + t[0]]), t[1]]), P: Array.from({ length: 11 }, () => new V3()), r: [], S: new V3() }; }
    return C; };
  const undo = R => { const C = R.clr; if (C) while (C.saved.length) { const o = C.saved.pop(); o[0].quaternion.copy(o[1]); } };
  let now = 0; const eye = new V3();
  // n: the model's name; bn: its bones by plain name; g: the model
  function apply(R, n, bn, g, dt) { const F = maps[n]; if (!F || R.far || R.sitQ || (R.tail && !R.actor)) return; now = performance.now(); eye.setFromMatrixPosition(g.matrixWorld); if (g.parent && eye.distanceToSquared(camera.position) > 400) return;
    const C = R.clr || (R.clr = setup(R, bn, g)); if (!C) return; const L = C.list;
    for (const o of L) { o.m.compose(o.b.position, o.b.quaternion, o.b.scale); o.q.copy(o.b.quaternion); if (o.p >= 0) { o.m.premultiply(L[o.p].m); o.q.premultiply(L[o.p].q); } }
    HI.copy(L[C.hips].m).invert().premultiply(F.A); SI.copy(L[C.sp].m).invert().premultiply(F.B); const e = HI.elements, k = Math.hypot(e[0], e[1], e[2]), cut = now - C.last > 250 || (R.life && R.life.snap); C.last = now; // k: cells in one unit of the model
    for (const s of ['Left', 'Right']) { const A = C.side[s], cur = C.cur[s]; if (R.armC && R.armC.still === s || R.hands && R.hands.grips && R.hands.grips[s] || R.arms && R.arms.some(a => a[0] === s + 'Arm')) { cur.identity(); continue; }
      const P = A.P, r = A.r, rr = F.r[s === 'Left' ? 0 : 1], S = A.S.setFromMatrixPosition(L[A.arm].m); let N = 0; v.setFromMatrixPosition(L[A.fore].m); g1.setFromMatrixPosition(L[A.hand].m);
      P[N].lerpVectors(v, g1, 0.25); r[N++] = Math.min(2, rr[0] * 0.8); P[N].lerpVectors(v, g1, 0.6); r[N++] = Math.min(1.7, rr[1] * 0.92); P[N].lerpVectors(v, g1, 0.95); r[N++] = Math.min(1.35, rr[2]); for (const [i, w] of A.tips) { P[N].setFromMatrixPosition(L[i].m); r[N++] = w; }
      const to = q2.identity(), x = s === 'Left' ? 1 : -1;
      for (let it = 0; it < 14; it++) { let bad = 0.05, w = -1; for (let i = 0; i < N; i++) { const c = cell(F, P[i]), d = r[i] - look(F, c.x, c.y, c.z); if (d > bad) { bad = d; w = i; } } if (w < 0) break;
        const c = cell(F, P[w]), X = c.x, Y = c.y, Z = c.z, h = 0.6; n1.set(look(F, X + h, Y, Z) - look(F, X - h, Y, Z), 0.5 * (look(F, X, Y + h, Z) - look(F, X, Y - h, Z)), look(F, X, Y, Z + h) - look(F, X, Y, Z - h)); n1.x += x * (0.15 + 0.25 * Math.max(0, bad - 2)); // out of the cloth, and rather to his own side
        n1.set(e[0] * n1.x + e[1] * n1.y + e[2] * n1.z, e[4] * n1.x + e[5] * n1.y + e[6] * n1.z, e[8] * n1.x + e[9] * n1.y + e[10] * n1.z).normalize(); v.subVectors(P[w], S); const l = v.length() || 1; v.divideScalar(l); const al = n1.dot(v), side = Math.max(0.35, 1 - al * al); ax.crossVectors(v, n1); const sn = ax.length(); if (sn < 1e-3) break;
        q1.setFromAxisAngle(ax.divideScalar(sn), Math.min(0.35, bad / k / l * sn / side)); to.premultiply(q1); for (let i = 0; i < N; i++) P[i].sub(S).applyQuaternion(q1).add(S); }
      { const a = 2 * Math.acos(Math.min(1, Math.abs(to.w))); if (a > 0.9) { q1.identity(); to.copy(q1.slerp(to, 0.9 / a)); } }
      if (cut) cur.copy(to); else cur.slerp(to, 1 - Math.exp(-dt * 16)); if (Math.abs(cur.w) > 0.999999) continue;
      const b = L[A.arm].b, pq = L[A.arm].p >= 0 ? L[L[A.arm].p].q : null; C.saved.push([b, b.quaternion.clone()]); if (pq) b.quaternion.premultiply(pq); b.quaternion.premultiply(cur); if (pq) b.quaternion.premultiply(q1.copy(pq).invert()); } }
  return { load, apply, undo, maps };
}
