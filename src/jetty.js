// Dec 23: every jetty in the game. Rough planks laid by hand on two long poles, posts blackened and green where the tide works.
// One merged mesh per jetty (the old one was a flat box and a separate mesh for every post).
let MAT = null;
export function makeJetty(THREE, len, seed = 1) {
  let sd = Math.floor(Math.abs(seed) * 7919) % 2147483646 + 1; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rn();
  if (!MAT) { // grey weathered grain: long fibres, a few knots, nail rust
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#b3a48c'; x.fillRect(0, 0, 512, 256); let q = 4242; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 1500; k++) { x.fillStyle = `rgba(${r() < 0.62 ? '58,44,30' : '222,212,190'},${0.05 + r() * 0.28})`; x.fillRect(r() * 512 - 60, r() * 256, 40 + r() * 260, 0.6 + r() * 1.5); }
    for (let k = 0; k < 10; k++) { const a = r() * 512, b = r() * 256; for (let i = 6; i > 0; i--) { x.strokeStyle = `rgba(48,34,22,${0.16 + (6 - i) * 0.07})`; x.lineWidth = 1.2; x.beginPath(); x.ellipse(a, b, i * 3.4, i * 1.3, 0, 0, 7); x.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; MAT = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.9 }); }
  const P = [], N = [], U = [], Cc = [], col = new THREE.Color(), wet = new THREE.Color('#2b261c'), moss = new THREE.Color('#4a5230'), m = new THREE.Matrix4(), e = new THREE.Euler();
  const put = (geo, x, y, z, rx, ry, rz, hex, tide, along) => { const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(m.makeRotationFromEuler(e.set(rx, ry, rz)).setPosition(x, y, z)); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, k = rr(0.78, 1.14), ou = rn(), ov = rn();
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); if (along) U.push(ou + u.getY(i) * along, ov + u.getX(i) * 0.25); else U.push(ou + p.getX(i) * 0.5, ov + u.getY(i) * 0.14 + (Math.abs(n.getY(i)) < 0.5 ? 0.4 : 0));
      col.set(hex).multiplyScalar(k); if (tide) { const y = p.getY(i); if (y < 0.62) col.lerp(moss, Math.min(1, (0.62 - y) * 3) * 0.75); if (y < 0.3) col.lerp(wet, Math.min(1, (0.3 - y) * 3.5)); } Cc.push(col.r, col.g, col.b); } };
  // planks: each one its own width, a little crooked, a little warped
  for (let z = 1.22; z > -len - 0.2;) { const w = rr(0.13, 0.21), l = 1.4 + rr(-0.05, 0.16); put(new THREE.BoxGeometry(l, 0.042, w), rr(-0.035, 0.035), 1.008 + rr(-0.009, 0.009), z - w / 2, rr(-0.03, 0.03), rr(-0.022, 0.022), rr(-0.008, 0.008), ['#a8977c', '#9a8a70', '#8c7a60', '#b0a088', '#85776a'][Math.floor(rn() * 5)]); z -= w + rr(0.008, 0.03); }
  for (const s of [-0.5, 0.5]) put(new THREE.CylinderGeometry(0.055, 0.06, len + 1.5, 7).rotateX(Math.PI / 2), s, 0.93, -len / 2 + 0.5, 0, 0, 0, '#7a6a52', false, 3);
  for (let i = 0; i <= len + 0.01; i += 1.5) { put(new THREE.CylinderGeometry(0.045, 0.05, 1.62, 7).rotateZ(Math.PI / 2), 0, 0.85, -i + 0.5, 0, rr(-0.04, 0.04), rr(-0.03, 0.03), '#7d6c50', false, 1);
    for (const s of [-1, 1]) { const tall = rn() < 0.36 ? rr(0.25, 0.5) : rr(0.03, 0.12), h = 3.0 + tall; put(new THREE.CylinderGeometry(0.052, 0.068, h, 8, 10), s * 0.69, 1.03 + tall - h / 2, -i + 0.5 + rr(-0.05, 0.05), rr(-0.035, 0.035), 0, rr(-0.035, 0.035), '#8d7b5c', true, 2); put(new THREE.TorusGeometry(0.075, 0.014, 5, 12).rotateX(Math.PI / 2), s * 0.69, 0.87, -i + 0.5, 0.1, 0, 0, '#a08c62', false, 0.5); } }
  for (let i = 0; i + 1.5 <= len; i += 3) put(new THREE.CylinderGeometry(0.028, 0.032, 1.85, 6), (i / 3) % 2 ? 0.69 : -0.69, 0.25, -i - 0.25, 1.05, 0, 0, '#7d6c50', true, 1); // braces under the deck
  const B = new THREE.BufferGeometry(); B.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); B.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); B.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); B.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); B.computeBoundingSphere();
  const me = new THREE.Mesh(B, MAT); me.castShadow = me.receiveShadow = true; return me;
}

// cut poles tied into a bundle, 1.8 m along x, about 0.36 m thick; one mesh
export function makeBundle(THREE, seed = 1) {
  let sd = seed * 48271 % 2147483646 + 1; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rn(), P = [], N = [], Cc = [], c = new THREE.Color();
  const add = (geo, hex, end) => { const g = geo.toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, k = rr(0.75, 1.15); for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); c.set(Math.abs(n.getX(i)) > 0.9 ? '#c9a06a' : hex).multiplyScalar(k); Cc.push(c.r, c.g, c.b); } }; // pale cut ends
  const at = [[0, 0]]; for (let i = 0; i < 6; i++) at.push([Math.cos(i * 1.047) * 0.066, Math.sin(i * 1.047) * 0.066]); for (let i = 0; i < 12; i++) at.push([Math.cos(i * 0.5236) * 0.131, Math.sin(i * 0.5236) * 0.131]);
  for (const [y, z] of at) { const r = rr(0.026, 0.036), l = rr(1.65, 1.95); add(new THREE.CylinderGeometry(r * 0.85, r, l, 7).rotateZ(Math.PI / 2 + rr(-0.012, 0.012)).rotateY(rr(-0.012, 0.012)).translate(rr(-0.06, 0.06), y, z), ['#6a5540', '#77614a', '#5c4a38', '#806a4c'][Math.floor(rn() * 4)]); }
  for (const x of [-0.55, 0.5]) for (const d of [0, 0.022]) add(new THREE.TorusGeometry(0.166, 0.011, 5, 18).rotateY(Math.PI / 2 + rr(-0.05, 0.05)).translate(x + d, 0, 0), '#a89060');
  const B = new THREE.BufferGeometry(); B.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); B.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); B.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3));
  const m = new THREE.Mesh(B, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 })); m.castShadow = m.receiveShadow = true; return m;
}
