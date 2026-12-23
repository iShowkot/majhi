// Dec 23: many small parts that never move on their own become a few meshes, so the graphics card gets a handful of
// orders instead of eighty for one boat. Plain-coloured parts of the same kind of paint share one mesh (their colour goes
// into the vertices); parts with a picture on them are joined only with parts using that same material.
// Left alone: anything named, see-through, glowing, skinned, hidden, or listed in `skip` (with all it contains).
export function mergeStatic(THREE, mergeGeometries, root, { skip = [] } = {}) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), bins = new Map(), M = new THREE.Matrix4(), no = new Set(skip.filter(Boolean));
  const plain = m => !m.map && !m.normalMap && !m.roughnessMap && !m.vertexColors && !Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') && (m.isMeshLambertMaterial || (m.isMeshStandardMaterial && !m.isMeshPhysicalMaterial));
  const glows = m => m.emissiveMap || (m.emissive && m.emissiveIntensity > 0 && m.emissive.getHex() !== 0);
  (function walk(o) {
    if (no.has(o) || !o.visible || o.isLOD) return;
    if (o !== root && o.name) return;
    for (const c of o.children) walk(c);
    if (!o.isMesh || o === root || o.isInstancedMesh || o.isSkinnedMesh || o.children.length || Array.isArray(o.material) || Object.prototype.hasOwnProperty.call(o, 'onBeforeRender')) return;
    const m = o.material, g = o.geometry;
    if (m.transparent || glows(m) || g.morphAttributes.position || !g.attributes.normal || M.multiplyMatrices(inv, o.matrixWorld).determinant() <= 0) return;
    const p = plain(m), col = !p && m.vertexColors, key = [p ? `${m.type}|${m.roughness}|${m.metalness}|${m.side}|${m.flatShading}|${m.envMapIntensity}|${m.alphaTest}` : m.uuid, o.castShadow, o.receiveShadow, o.renderOrder, o.layers.mask, col].join('|');
    let B = bins.get(key); if (!B) bins.set(key, B = { p, col, list: [], o }); B.list.push(o);
  })(root);
  let before = 0, after = 0;
  for (const B of bins.values()) { before += B.list.length; if (B.list.length < 2) { after++; continue; }
    const uv = !B.p && B.list.every(o => o.geometry.attributes.uv), geos = B.list.map(o => { let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const k of Object.keys(g.attributes)) if (!(k === 'position' || k === 'normal' || (k === 'uv' && uv) || (k === 'color' && B.col))) g.deleteAttribute(k);
      g.applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld)); g.clearGroups();
      if (B.p) { const n = g.attributes.position.count, a = new Float32Array(n * 3), c = o.material.color; for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
      return g; });
    const g = mergeGeometries(geos, false); if (!g) { after += B.list.length; continue; }
    const m = B.p ? B.o.material.clone() : B.o.material; if (B.p) { m.color.set(0xffffff); m.vertexColors = true; }
    const J = new THREE.Mesh(g, m); J.castShadow = B.o.castShadow; J.receiveShadow = B.o.receiveShadow; J.renderOrder = B.o.renderOrder; J.layers.mask = B.o.layers.mask; root.add(J);
    for (const o of B.list) o.parent.remove(o); after++; }
  return { before, after };
}
