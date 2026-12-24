// Dec 23 (measured on the iMac: 30 fps, the processor busy, not the graphics card). The scene holds about 10,000 objects; three.js worked out the place of every
// one of them before each drawing (the picture, the water's mirror, the light shafts), also of those hidden or a kilometre away. Here it is done once per frame, for what can be seen.
export function makeFresh(THREE, scene, { keep, far }) {
  const kept = new Set(keep), sleepers = [], box = new THREE.Box3(), sph = new THREE.Sphere(); let fr = 0, si = 0, known = -1, hid = [];
  const calc = (o, force) => { if (!o.visible) { if (force) o.matrixWorldNeedsUpdate = true; return; } // moved while hidden: put right when it is shown
    if (o.userData.cx !== undefined && o.userData._pl && !force) return; // a chunk of plants never moves by itself
    // Most things never move. Their place is worked out again only when a number has changed, or the parent is another one (Dec 24)
    if (o.matrixAutoUpdate) { const p = o.position, q = o.quaternion, s = o.scale; let l = o._at;
      if (l === undefined) l = o._at = [NaN, 0, 0, 0, 0, 0, 0, 0, 0, 0, null];
      if (l[0] !== p.x || l[1] !== p.y || l[2] !== p.z || l[3] !== q.x || l[4] !== q.y || l[5] !== q.z || l[6] !== q.w || l[7] !== s.x || l[8] !== s.y || l[9] !== s.z || l[10] !== o.parent) {
        l[0] = p.x; l[1] = p.y; l[2] = p.z; l[3] = q.x; l[4] = q.y; l[5] = q.z; l[6] = q.w; l[7] = s.x; l[8] = s.y; l[9] = s.z; l[10] = o.parent; o.updateMatrix(); } }
    if (o.matrixWorldNeedsUpdate || force) { if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); o.matrixWorldNeedsUpdate = false; force = true; o.userData._pl = 1; }
    if (o.isSkinnedMesh || o.isCamera || o.isBone || o.isLight) { if (o.isSkinnedMesh) { o.updateMatrixWorld(true); return; } if (o.isCamera) { o.updateMatrixWorld(true); return; } }
    const c = o.children; for (let i = 0, l = c.length; i < l; i++) calc(c[i], force); };
  // places and people that can sleep when they are beyond the fog: groups of 12 objects or more; groups that only collect things from all over the map are opened up
  const collect = (o, depth) => { if (kept.has(o) || !o.isGroup || o._ck || o.userData.noSleep) return; let n = 0; o.traverse(() => n++); if (n < 12) return; if (o.children.some(c => c.userData.cx !== undefined)) return;
    if (depth < 3 && o.position.lengthSq() < 1 && !o.children.some(c => c.isMesh || c.isSkinnedMesh)) { for (const c of o.children) collect(c, depth + 1); return; }
    sleepers.push({ g: o, off: new THREE.Vector3(), r: -1 }); };
  const size = s => { box.makeEmpty(); s.g.updateWorldMatrix(true, true); s.g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry.attributes.position) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (isFinite(b.min.x)) box.union(_b.copy(b).applyMatrix4(o.matrixWorld)); } else if (o.isInstancedMesh) { o.computeBoundingSphere(); const q = _s.copy(o.boundingSphere).applyMatrix4(o.matrixWorld); if (q.radius > 0) q.getBoundingBox(_b), box.union(_b); } else if (o.isBone || o.isLight) box.expandByPoint(_v.setFromMatrixPosition(o.matrixWorld)); });
    if (box.isEmpty()) { s.r = 1e9; return; } box.getBoundingSphere(sph); s.g.getWorldPosition(_v); s.off.copy(sph.center).sub(_v); s.r = sph.radius + 14; };
  const _b = new THREE.Box3(), _s = new THREE.Sphere(), _v = new THREE.Vector3();
  return { sleepers,
    begin(cam) { fr++; if (scene.children.length !== known || fr % 600 === 0) { known = scene.children.length; const old = new Map(sleepers.map(s => [s.g, s])); sleepers.length = 0; for (const c of scene.children) collect(c, 0); sleepers.forEach((s, i) => { if (old.has(s.g)) sleepers[i] = old.get(s.g); }); }
      if (sleepers.length) { for (let k = 0; k < 2; k++) { const s = sleepers[si++ % sleepers.length]; if (s.r < 0 || si % 40 < 2) size(s); } }
      hid.length = 0; const F = fr < 8 ? 1e9 : far(); for (const s of sleepers) { if (s.r < 0 || !s.g.visible) continue; s.g.getWorldPosition(_v).add(s.off); if (_v.distanceTo(cam.position) - s.r > F) { s.g.visible = false; hid.push(s.g); } }
      const ch = scene.children, n = ch.length; if (scene.matrixAutoUpdate) scene.updateMatrix(); scene.matrixWorld.copy(scene.matrix); for (let i = 0; i < n; i++) if ((i + fr) % 24 === 0) ch[i].updateMatrixWorld(); else calc(ch[i], false); // hidden things are still refreshed a few times a second
      scene.matrixWorldAutoUpdate = false; },
    end() { for (const g of hid) g.visible = true; scene.matrixWorldAutoUpdate = true; }, get asleep() { return hid.length; } };
}
