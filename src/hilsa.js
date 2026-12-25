// Dec 25 (Shawon: "Hilsha fish should be real, while giving it feels fake"): the hilsa, modelled in Blender (980 triangles close, 167 in a heap, one picture, 120 KB),
// and two hands that hold it. The model is 1 long, nose along +z, back +y.
export function hilsaGeometry(src, L, roll = null) { const g = src.clone(), P = g.attributes.position; // roll: the big one hangs a little over the hands, for a fish carried with this roll
  if (roll != null) for (let i = 0; i < P.count; i++) { const z = P.getZ(i), d = 0.42 * z * z + (z < -0.3 ? (z + 0.3) * (z + 0.3) * 0.9 : 0); P.setX(i, P.getX(i) - Math.sin(roll) * d); P.setY(i, P.getY(i) - Math.cos(roll) * d); }
  g.scale(L, L, L); g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }

export function createHands(THREE) {
  const V3 = THREE.Vector3, Q4 = THREE.Quaternion, S = new V3(), E = new V3(), H = new V3(), n = new V3(), u = new V3(), a = new V3(), b = new V3(), c = new V3(), r = new Q4(), w0 = new Q4(), p0 = new Q4(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4();
  const pos = (o, v) => v.setFromMatrixPosition(o.matrixWorld), turn = (o, q) => { o.getWorldQuaternion(w0); o.parent.getWorldQuaternion(p0); o.quaternion.copy(p0.invert().multiply(r.copy(q).multiply(w0))); o.updateWorldMatrix(false, true); }, q = new Q4();
  const bones = g => { const B = {}; g.traverse(o => { if (o.isBone) { const k = o.name.replace(/^mixamorig\d*:?/, ''); B[k] = B[k] || o; } }); return B; };
  const basis = (m, f, up) => { const x = a.crossVectors(up, f).normalize(), y = b.crossVectors(f, x).normalize(); return m.makeBasis(x, y, f); };
  // the wrist goes to T (world), the elbow hangs toward pole, the fingers point along fd and the palm looks along pd; k: how much of it (0 leaves the clip alone)
  function reach(B, side, T, pole, fd, pd, k = 1) { const U = B[side + 'Arm'], F = B[side + 'ForeArm'], W = B[side + 'Hand']; if (!U || !F || !W || k <= 0) return; const was = [U.quaternion.clone(), F.quaternion.clone(), W.quaternion.clone()];
    U.updateWorldMatrix(true, true); pos(U, S); pos(F, E); pos(W, H); const l1 = S.distanceTo(E), l2 = E.distanceTo(H); n.copy(T).sub(S); const d = Math.min(n.length(), (l1 + l2) * 0.985); n.normalize(); const co = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
    u.copy(pole).addScaledVector(n, -pole.dot(n)).normalize(); c.copy(n).multiplyScalar(co).addScaledVector(u, Math.sqrt(1 - co * co)); turn(U, q.setFromUnitVectors(a.copy(E).sub(S).normalize(), c));
    pos(F, E); pos(W, H); turn(F, q.setFromUnitVectors(a.copy(H).sub(E).normalize(), b.copy(T).sub(E).normalize()));
    const mid = B[side + 'HandMiddle1'], th = B[side + 'HandThumb1']; if (mid && th) { pos(W, H); const f = pos(mid, new V3()).sub(H).normalize(), t = pos(th, new V3()).sub(H).normalize(), up = side === 'Right' ? new V3().crossVectors(t, f) : new V3().crossVectors(f, t); basis(M, f, up.normalize()); basis(M2, fd, pd); turn(W, q.setFromRotationMatrix(M2.multiply(M.transpose()))); }
    else { W.getWorldQuaternion(w0); basis(M, new V3(0, 1, 0.12).normalize().applyQuaternion(w0), new V3(0, 0, 1).applyQuaternion(w0)); basis(M2, fd, pd); turn(W, q.setFromRotationMatrix(M2.multiply(M.transpose()))); } // the majhi has no finger bones: his fingers run along the bone's y and his palms look along its z
    if (k < 1) [U, F, W].forEach((o, i) => { o.quaternion.copy(was[i].slerp(o.quaternion, k)); }); U.updateWorldMatrix(false, true); }
  // both palms under something at p (world), carried by someone who looks along dir (world, flat). half: how far each hand is from its middle, along the line ax
  const up = new V3(0, 1, 0), T = new V3(), pole = new V3(), fd = new V3(), left = new V3();
  function carry(B, p, dir, ax, half, k = 1, low = 0.075) { left.crossVectors(up, dir).normalize(); const s = ax.dot(left) < 0 ? -1 : 1; for (const [side, m] of [['Left', 1], ['Right', -1]]) { T.copy(p).addScaledVector(ax, m * s * half).addScaledVector(dir, -0.085); T.y -= low; pole.copy(left).multiplyScalar(m * 0.55).addScaledVector(dir, -0.25); pole.y -= 1; fd.copy(dir).addScaledVector(left, -m * 0.25).addScaledVector(up, 0.12).normalize(); reach(B, side, T, pole, fd, up, k); } }
  // whoever hands something over stands square to the other one and looks at him, whatever his idle clip does. dir: world, flat; at: where he looks (world)
  const face = (B, dir, at) => { const L = B.LeftArm, R = B.RightArm, sp = B.Spine, hd = B.Head; if (!L || !R || !sp || !hd) return; pos(L, S); pos(R, E); n.copy(S).sub(E).setY(0).normalize(); left.crossVectors(up, dir).normalize(); turn(sp, q.setFromUnitVectors(n, left)); hd.getWorldQuaternion(w0); n.set(0, 0, 1).applyQuaternion(w0); u.copy(at).sub(pos(hd, S)).normalize(); turn(hd, q.setFromUnitVectors(n, u)); };
  return { bones, reach, carry, face }; }
