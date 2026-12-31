// The game changes three.js's standard materials by editing their GLSL text (onBeforeCompile). Here the same edits are run on a small stand-in text that has the same marks in the
// same order; the result is translated, and its colour, roughness, glow, normal and shade go into three.js's WebGPU lighting.
import * as W from 'three/webgpu';
import { ShaderChunk } from './chunks.js?v=331';
import { stageCall, passOn, vEnv, fEnv, attrOf, V_KNOWN, F_KNOWN, hashOf, idOf, ownFrom } from './compile.js?v=331';
const T = W.TSL, inc = L => L.map(n => `#include <${n}>\n`).join(''), NONE = W.Material.prototype.onBeforeCompile;
const VS = '#include <common>\nvoid main() {\n' + inc(['uv_vertex', 'color_vertex', 'beginnormal_vertex', 'morphnormal_vertex', 'skinbase_vertex', 'skinnormal_vertex', 'defaultnormal_vertex', 'normal_vertex', 'begin_vertex', 'morphtarget_vertex', 'skinning_vertex', 'project_vertex', 'worldpos_vertex', 'shadowmap_vertex', 'fog_vertex']) + '}';
const FS = '#include <common>\nvoid main() {\nvec4 diffuseColor = vec4(gpBase, 1.0);\nvec3 totalEmissiveRadiance = gpGlow;\n' + inc(['map_fragment', 'color_fragment', 'alphamap_fragment', 'alphatest_fragment', 'roughnessmap_fragment', 'metalnessmap_fragment', 'normal_fragment_begin', 'normal_fragment_maps', 'emissivemap_fragment', 'lights_fragment_begin', 'lights_fragment_maps', 'lights_fragment_end', 'aomap_fragment', 'opaque_fragment', 'fog_fragment']) + '}';
const VC = {
  common: '#ifdef GP_MAP\nvarying vec2 vMapUv; uniform mat3 gpMapM;\n#endif\n#ifdef GP_N\nvarying vec3 vNormal;\n#endif\nvec3 gpPos, gpNor;\n',
  uv_vertex: '#ifdef GP_MAP\nvMapUv = (gpMapM * vec3(uv, 1.0)).xy;\n#endif\n', beginnormal_vertex: 'vec3 objectNormal = normal;\n',
  defaultnormal_vertex: '#ifdef GP_N\nvec3 transformedNormal = objectNormal;\n#ifdef USE_INSTANCING\ntransformedNormal = mat3(instanceMatrix) * transformedNormal;\n#endif\ntransformedNormal = normalMatrix * transformedNormal;\n#endif\n',
  normal_vertex: '#ifdef GP_N\nvNormal = normalize(transformedNormal);\n#endif\n', begin_vertex: 'vec3 transformed = position;\n',
  project_vertex: '#ifdef GP_PROJ\nvec4 mvPosition = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nmvPosition = instanceMatrix * mvPosition;\n#endif\nmvPosition = modelViewMatrix * mvPosition;\n#endif\n',
  fog_vertex: 'gpPos = transformed; gpNor = objectNormal;\n' };
const FC = {
  common: '#ifdef GP_MAP\nvarying vec2 vMapUv; uniform sampler2D map;\n#endif\n#ifdef GP_N\nvarying vec3 vNormal;\n#endif\nvec4 gpCol; vec3 gpEm, gpNo; float gpRo; float gpAO = 1.0;\n',
  map_fragment: '#ifdef GP_MAP\nvec4 sampledDiffuseColor = texture2D(map, vMapUv);\ndiffuseColor *= sampledDiffuseColor;\n#endif\n', color_fragment: 'diffuseColor.rgb *= vColor;\n', roughnessmap_fragment: 'float roughnessFactor = gpRough;\n',
  normal_fragment_begin: '#ifdef GP_N\nfloat faceDirection = gl_FrontFacing ? 1.0 : -1.0; vec3 normal = normalize(vNormal);\n#ifdef GP_DOUBLE\nnormal *= faceDirection;\n#endif\n#endif\n',
  lights_fragment_end: 'gpCol = diffuseColor; gpEm = totalEmissiveRadiance; gpRo = roughnessFactor;\n#ifdef GP_N\ngpNo = normal;\n#endif\n' };
const fill = (s, C) => s.replace(/#include <(\w+)>/g, (_, n) => C[n] || '');
const VP = { ...V_KNOWN }, FP = { ...F_KNOWN, gpBase: 'vec3', gpGlow: 'vec3', gpRough: 'float', vColor: 'vec3', vViewPosition: 'vec3', vGpNormal: 'vec3' /* the finished normal, bones and picture worked in (nishiform.js) */, vFogDepth: 'float', vFogW: 'vec3' };

export const fogU = {}; // the fog's own values (golden.js and blaze22.js add theirs through ShaderLib)
export const fogPars = () => ShaderChunk.fog_pars_fragment.replace(/varying [^;]*;/g, '');
export const relEye = T.cameraWorldMatrix.mul(T.vec4(T.positionView, 0)).xyz;

const infos = new WeakMap();
export function infoOf(m) { if (m.onBeforeCompile === NONE || !m.onBeforeCompile || m.isNodeMaterial) return null; let i = infos.get(m); if (i && i.version === m.version && i.fn === m.onBeforeCompile) return i;
  const sh = { uniforms: {}, vertexShader: VS, fragmentShader: FS, defines: m.defines || {} }; m.onBeforeCompile.call(m, sh, null); const v = sh.vertexShader, f = sh.fragmentShader;
  i = { version: m.version, fn: m.onBeforeCompile, uniforms: sh.uniforms, defs: { ...(m.defines || {}) }, v, f, plainF: f === FS, N: /transformedNormal/.test(v) || !f.includes('#include <normal_fragment_begin>'), proj: !v.includes('#include <project_vertex>'), clip: !v.includes('#include <project_vertex>') && /gl_Position/.test(v), nor: !v.includes('#include <beginnormal_vertex>'),
    rough: /roughnessFactor/.test(f), glow: /totalEmissiveRadiance/.test(f.replace('vec3 totalEmissiveRadiance = gpGlow;', '')), ao: /reflectedLight\.indirectDiffuse/.test(f), flip: !!(m.map && m.map.isRenderTargetTexture) };
  i.key = 'gp' + hashOf(v + '|' + f + '|' + JSON.stringify(i.defs) + '|' + Object.keys(sh.uniforms).map(k => k + (sh.uniforms[k].own ? 'own' : idOf(sh.uniforms[k]))).join() + (i.flip ? 'f' : '') + (/burnAt/.test(f) ? hashOf(ShaderChunk.fog_pars_fragment) : '')); infos.set(m, i); return i; }
ownFrom(m => { const i = infoOf(m); return i && i.uniforms; });
const mapM = T.uniform(new W.Matrix3()).onObjectUpdate(({ material }, s) => { const t = material.map; if (t) { if (t.matrixAutoUpdate) t.updateMatrix(); s.value.copy(t.matrix); } });
const defsOf = (i, m, b) => { const d = { ...i.defs }; if (m.map) d.GP_MAP = ''; if (i.N) d.GP_N = ''; if (/mvPosition/.test(i.v)) d.GP_PROJ = ''; if (b.object.isInstancedMesh) d.USE_INSTANCING = ''; if (m.side === W.DoubleSide) d.GP_DOUBLE = ''; if (m.isMeshStandardMaterial) d.STANDARD = ''; if (m.fog !== false && b.scene && b.scene.fog) d.USE_FOG = ''; return d; };

// moves the points of a model as the game's vertex code says, before bones and copies are worked in
export function vertexStage(i, m, b, varyings) { const d = defsOf(i, m, b), env = vEnv(b); let src = fill(i.v, VC); if (i.clip) src = src.replace(/}\s*$/, 'gpClip = gl_Position; }').replace('vec3 gpPos, gpNor;', 'vec3 gpPos, gpNor; vec4 gpClip;');
  const V = stageCall(b, src, { stage: 'vertex', tag: varyings ? 'v' : 's', defs: d, known: VP, uniforms: { ...i.uniforms, gpMapM: { value: new W.Matrix3() } }, env, attr: attrOf(b), each: false, out: { n: 'gpPos', ty: 'vec3' }, over: { gpMapM: mapM } });
  const p = V.call.toVar(); if (varyings) passOn(V); if (i.nor) T.normalLocal.assign(V.get('gpNor', 'vec3')); if (i.clip) T.property('vec4', 'gpClipV').assign(V.get('gpClip', 'vec4')); T.positionLocal.assign(p); }

const P = { col: T.property('vec4', 'gpCol'), rough: T.property('float', 'gpRo'), glow: T.property('vec3', 'gpEm'), nor: T.property('vec3', 'gpNo'), ao: T.property('float', 'gpAO') };
const kinds = new Map(), make = Base => class extends Base {
  setupPosition(b) { const i = this._gp; vertexStage(i, this, b, true); if (!i.proj) return super.setupPosition(b); const c = b.object.instanceColor; if (c) T.varyingProperty('vec3', 'vInstanceColor').assign(T.referenceAttribute('instanceColor', 'vec3')); return T.positionLocal; }
  setupModelViewProjection(b) { return this._gp.clip ? T.property('vec4', 'gpClipV') : super.setupModelViewProjection(b); }
  setupDiffuseColor(b) { const i = this._gp; if (i.plainF && !i.N) return super.setupDiffuseColor(b); const { object: o, geometry: g } = b, d = defsOf(i, this, b);
    let col = this.vertexColors && g.hasAttribute('color') ? T.vertexColor().rgb : null; if (o.instanceColor) { const c = T.varyingProperty('vec3', 'vInstanceColor'); col = col ? col.mul(c) : c; }
    const env = n => n === 'gpBase' ? (this.color ? T.materialReference('color', 'color') : T.vec3(1)) : n === 'gpGlow' ? (this.emissive ? T.materialEmissive : T.vec3(0)) : n === 'gpRough' ? (this.roughness !== undefined ? T.materialRoughness : T.float(1)) : n === 'vColor' ? (col || T.vec3(1)) : n === 'vViewPosition' ? T.positionView.negate() : n === 'vGpNormal' ? T.normalView : n === 'vFogDepth' ? T.positionView.z.negate() : n === 'vFogW' ? relEye : fEnv(n);
    let src = (/burnAt|bnn\(/.test(i.f) ? fogPars() : '') + fill(i.f, FC).replace(/reflectedLight\.indirectDiffuse/g, 'gpAO'); if (/burnAt|bnn\(/.test(i.f)) src = src.replace(/uniform vec3 fogColor;/g, '');
    // what the game adds after the lights comes after the values are handed over: the shade is read at the very end
    const S = stageCall(b, src, { stage: 'fragment', tag: 'f', defs: d, known: FP, uniforms: { ...fogU, ...i.uniforms }, env, attr: null, each: false, tex: this.map ? { map: { node: T.materialReference('map', 'texture'), flip: i.flip } } : {}, out: { n: 'gpCol', ty: 'vec4' } });
    P.col.assign(S.call); if (i.rough) P.rough.assign(S.get('gpRo', 'float')); if (i.glow) P.glow.assign(S.get('gpEm', 'vec3')); if (i.N) P.nor.assign(S.get('gpNo', 'vec3')); if (i.ao) P.ao.assign(S.get('gpAO', 'float'));
    const D = T.diffuseColor; D.assign(P.col); D.a.assign(D.a.mul(T.materialOpacity)); if (this.alphaTest > 0) { const a = T.materialAlphaTest; if (this.alphaToCoverage) { D.a = T.smoothstep(a, a.add(T.fwidth(D.a)), D.a); D.a.lessThanEqual(0).discard(); } else D.a.lessThanEqual(a).discard(); } if (b.isOpaque()) D.a.assign(1); } };
export function patchedNode(m, i, Base) { let K = kinds.get(Base); if (!K) kinds.set(Base, K = make(Base)); const n = new K(); for (const k in m) n[k] = m[k]; n._gp = i; if (i.rough) n.roughnessNode = P.rough; if (i.glow) n.emissiveNode = P.glow; if (i.N) n.normalNode = P.nor; if (i.ao) n.aoNode = P.ao; n.gpMark = { isNode: true, getCacheKey: () => 0 }; return n; }

// a moving shadow: the same vertex code, run by three.js's shadow material
export class ShadowMove extends W.Node { static get type() { return 'ShadowMove'; } constructor(m, i) { super('vec3'); this.m = m; this.i = i; } customCacheKey() { let h = 0; for (const c of this.i.key) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h >>> 0; } run(b) { vertexStage(this.i, this.m, b, false); } }
{ const Q = W.NodeMaterial.prototype, own = Q.setupPosition; Q.setupPosition = function (b) { const q = this.positionNode; if (!q || !q.run) return own.call(this, b); q.run(b); this.positionNode = null; try { return q.i.proj ? T.positionLocal : own.call(this, b); } finally { this.positionNode = q; } }; }
