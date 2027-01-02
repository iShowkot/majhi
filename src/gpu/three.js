// What the game gets when it asks for three.js where it draws with WebGPU (index.html chooses): the WebGPU build, with the few things it lacks filled in, so the game's own files stay as they are.
import * as W from 'three/webgpu';
import { ShaderChunk } from './chunks.js?v=358';
import { stageCall, passOn, vEnv, fEnv, attrOf, V_KNOWN, F_KNOWN, hashOf, idOf, white } from './compile.js?v=358';
import { makeFinish } from './look.js?v=358';
export { rainHits } from './rainhits.js?v=358';
import { infoOf, patchedNode, ShadowMove, fogU, fogPars, relEye } from './patched.js?v=358';
export * from 'three/webgpu';
export { ShaderChunk };
const T = W.TSL;
export const PCFSoftShadowMap = W.PCFShadowMap;
export const ShaderLib = { all: { uniforms: Object.assign(fogU, { fogColor: { value: new W.Color() }, fogNear: { value: 1 }, fogFar: { value: 1000 } }) } };
export const UniformsUtils = { clone(src) { const o = {}; for (const k in src) { const v = src[k].value; o[k] = { value: v && v.clone && !v.isTexture && !v.isRenderTargetTexture ? v.clone() : Array.isArray(v) ? v.slice() : v }; } return o; }, merge(L) { return Object.assign({}, ...L.map(UniformsUtils.clone)); } };

// ---------- the game's own shaders ----------
const dressed = { fn: null }; // the new look adds its part when a shader is first built
export class ShaderMaterial extends W.NodeMaterial {
  static get type() { return 'ShaderMaterial'; }
  constructor(o) { super(); this.fog = false; this.isShaderMaterial = true; const own = { uniforms: {}, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }', defines: {} };
    for (const k in own) Object.defineProperty(this, k, { value: own[k], writable: true, enumerable: false, configurable: true }); this.gpMark = { isNode: true, getCacheKey: () => 0 }; if (o) this.setValues(o); }
  copy(s) { for (const k of ['transparent', 'side', 'depthWrite', 'depthTest', 'blending', 'blendSrc', 'blendDst', 'blendSrcAlpha', 'blendDstAlpha', 'blendEquation', 'blendEquationAlpha', 'opacity', 'alphaToCoverage', 'colorWrite', 'visible']) this[k] = s[k]; this.uniforms = UniformsUtils.clone(s.uniforms); this.vertexShader = s.vertexShader; this.fragmentShader = s.fragmentShader; this.defines = { ...s.defines }; return this; }
  customProgramCacheKey() { if (dressed.fn) dressed.fn(this); return 'gs' + hashOf(this.vertexShader + '|' + this.fragmentShader + '|' + JSON.stringify(this.defines)) + Object.keys(this.uniforms).map(k => k + idOf(this.uniforms[k]) + (this.uniforms[k].value && this.uniforms[k].value.isDepthTexture ? (this.uniforms[k].value.renderTarget && this.uniforms[k].value.renderTarget.samples > 1 ? 'dm' : 'd') : '')).join(); }
  setup(b) { const defs = { ...this.defines, ...(b.object.isInstancedMesh ? { USE_INSTANCING: '' } : {}) }, U = this.uniforms, pts = b.object.isGpuPoints;
    this.vertexNode = T.Fn(() => { const V = stageCall(b, this.vertexShader, { stage: 'vertex', tag: 'v', defs, known: V_KNOWN, uniforms: U, env: vEnv(b), attr: attrOf(b), each: true, out: { n: 'gl_Position', ty: 'vec4' } }), p = V.call.toVar(); passOn(V); if (!pts) return p;
      const c = T.attribute('gpCorner', 'vec2'), s = V.get('gl_PointSize', 'float'); T.varyingProperty('vec2', 'gv_pointCoord').assign(T.vec2(c.x.add(.5), T.float(.5).sub(c.y))); return T.vec4(p.xy.add(c.mul(s).mul(2).div(T.screenSize).mul(p.w)), p.z, p.w); })();
    this.fragmentNode = T.Fn(() => stageCall(b, this.fragmentShader, { stage: 'fragment', tag: 'f', defs, known: F_KNOWN, uniforms: U, env: fEnv, each: true, out: { n: 'gl_FragColor', ty: 'vec4' } }).call)();
    return super.setup(b); }
  setupOutput(b, o) { return o; } }
export const RawShaderMaterial = ShaderMaterial;

// ---------- points: WebGPU draws them one pixel wide, so each becomes a small square that faces the eye ----------
const CORNER = new W.BufferAttribute(new Float32Array([-.5, -.5, .5, -.5, .5, .5, -.5, .5]), 2), QUAD = new W.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1);
const PV = `uniform float size, px; uniform mat3 uvT; varying vec3 vC; varying float vA;
#ifdef VC
attribute vec3 color;
#endif
void main() { vC = vec3(1.0); vA = 1.0;
#ifdef VC
vC = color;
#endif
vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = size;
#ifdef ATT
gl_PointSize *= px / -mv.z;
#endif
}`, PF = `uniform vec3 col; uniform float op, aT; uniform mat3 uvT; varying vec3 vC; varying float vA;
#ifdef MAP
uniform sampler2D map;
#endif
void main() { vec4 c = vec4(col * vC, op);
#ifdef MAP
c *= texture2D(map, (uvT * vec3(gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1.0)).xy);
#endif
if (aT > 0.0 && c.a < aT) discard;
gl_FragColor = c;
#ifdef FOG
{ vec3 q = gl_FragColor.rgb; gl_FragColor.rgb = q; }
#endif
}`;
const pxOf = { h: 1 }, soft = new WeakMap(), pointsMat = m => { let s = soft.get(m); if (s) return s; const g = f => ({ get value() { return f(); } }); s = new ShaderMaterial({ vertexShader: PV, fragmentShader: PF, defines: { ...(m.vertexColors ? { VC: '' } : {}), ...(m.sizeAttenuation ? { ATT: '' } : {}), ...(m.map ? { MAP: '' } : {}) },
    uniforms: { size: g(() => m.size * (m.sizeAttenuation ? 1 : pxOf.dpr)), px: g(() => pxOf.h), col: g(() => m.color), op: g(() => m.opacity), aT: g(() => m.alphaTest), map: g(() => m.map), uvT: g(() => { if (!m.map) return new W.Matrix3(); m.map.updateMatrix(); return m.map.matrix; }) } }); // the game asks a Points for its material and gets this stand-in, so what it writes there must reach the real one. Without it `.material.color` was missing (Jan 2: the breath of a dolphin stopped the
    // whole picture for good, in every mission) and a new `.opacity` was lost (that breath, and Bonbibi's motes)
    for (const k of ['color', 'opacity', 'size', 'map', 'alphaTest']) Object.defineProperty(s, k, { get: () => m[k], set: v => { m[k] = v; }, enumerable: true, configurable: true }); soft.set(m, s); return s; };
const LOOK = ['transparent', 'side', 'depthWrite', 'depthTest', 'blending', 'blendSrc', 'blendDst', 'blendSrcAlpha', 'blendDstAlpha', 'blendEquation', 'blendEquationAlpha', 'visible', 'colorWrite'];
export class Points extends W.Mesh { constructor(geo = new W.BufferGeometry(), mat = new W.PointsMaterial()) { const g = new W.InstancedBufferGeometry(); g.index = QUAD; g.setAttribute('gpCorner', CORNER); super(g, mat); this.isGpuPoints = true; this.src = geo; this._mat = mat; this.link(); }
  link() { const g = this.geometry, a = this.src.attributes; for (const n in a) if (g.attributes[n] !== a[n]) { a[n].isInstancedBufferAttribute = true; a[n].meshPerAttribute = 1; g.setAttribute(n, a[n]); } const r = this.src.drawRange, c = a.position ? a.position.count : 0; g.instanceCount = Math.min(c, r.count === Infinity ? c : r.start + r.count); }
  get material() { const m = this._mat; if (!m || !m.isPointsMaterial) return m; const s = pointsMat(m); for (const k of LOOK) if (s[k] !== m[k]) s[k] = m[k]; return s; } set material(m) { this._mat = m; } }

// ---------- the renderer ----------
// WebGPU missing or failing: the page is opened again with WebGL, and stays with it for 14 days
const toGL = async why => { console.warn('WebGPU: ' + why + ', going on with WebGL'); try { localStorage.setItem('majhi-gl', Date.now()); } catch (e) {} const u = new URL(location.href); u.searchParams.delete('gpu'); u.searchParams.set('gl', '1'); location.replace(u); await new Promise(() => {}); };
if (!navigator.gpu || !(await navigator.gpu.requestAdapter().catch(() => null))) await toGL('no graphics chip');
const canvas = document.getElementById('c'), R = new W.WebGPURenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' }); try { await R.init(); } catch (e) { await toGL(e.message); } window._gpu = R;
// An object's numbers went to the graphics card in several small pieces (850 a frame); here one piece from the first changed number to the last (200 a frame). The copy on this side always holds them all
{ const B = R.backend, U = B.bindingUtils, old = U.updateBinding; U.updateBinding = function (b) { const L = b.updateRanges, a = b.buffer; if (L.length < 2 || a.BYTES_PER_ELEMENT !== 4) return old.call(U, b);
  let s = Infinity, e = 0; for (const r of L) { if (r.start < s) s = r.start; if (r.start + r.count > e) e = r.start + r.count; } B.device.queue.writeBuffer(B.get(b).buffer, s * 4, a, s, e - s); }; }
{ let n = 0; const D = R.backend.device; if (D) { D.lost.then(i => { if (i.reason !== 'destroyed') toGL('graphics lost'); }); D.addEventListener('uncapturederror', () => { if (++n === 300) toGL('too many errors'); }); } else await toGL('no device'); }
// the main picture keeps its depth, for the new look (look.js)
export class WebGLRenderTarget extends W.RenderTarget { constructor(w, h, o = {}) { super(w, h, o); if (o.samples > 1 && 'resolveDepthBuffer' in o && !this.depthTexture) this.depthTexture = new W.DepthTexture(w, h, W.UnsignedIntType); } }
export class WebGLRenderer { constructor() { return R; } }
const OFF = window._gpuOff ? new W.RenderTarget(4, 4, { depthBuffer: false }) : null; window._gpuShot = OFF; // the test browser cannot show a WebGPU canvas: there the finished picture goes into a target that can be read back

{ // materials: the game's edits of three.js's own shaders are found here
  const L = R.library, plain = L.fromMaterial.bind(L); L.fromMaterial = m => { const i = infoOf(m), K = i && L.getMaterialNodeClass(m.type); return K ? patchedNode(m, i, K) : plain(m); };
  const N = R._nodes, key = N.getCustomProgramCacheKey.bind(N); N.getCustomProgramCacheKey = (m, s) => { const i = m === s.overrideMaterial ? null : infoOf(m); return i ? i.key : key(m, s); };
  // haze: the words of the game's own fog, with the late afternoon and the smoke in it
  let fk = '', fnode = null; const fog = f => { const k = ShaderChunk.fog_pars_fragment + ShaderChunk.fog_fragment, id = hashOf(k) + idOf(f); if (id === fk) return fnode; fk = id; const g = q => ({ get value() { return f[q]; } });
    const U = { ...fogU, fogColor: g('color'), fogNear: g('near'), fogFar: g('far') }, src = fogPars() + 'void main() { gl_FragColor = gpIn;' + ShaderChunk.fog_fragment + '}';
    return fnode = T.Fn((_, b) => stageCall(b, src, { stage: 'fragment', tag: 'g', defs: { USE_FOG: '' }, known: { ...F_KNOWN, gpIn: 'vec4', vFogDepth: 'float', vFogW: 'vec3' }, uniforms: U, env: n => n === 'gpIn' ? T.output : n === 'vFogDepth' ? T.positionView.z.negate() : n === 'vFogW' ? relEye : fEnv(n), each: false, out: { n: 'gl_FragColor', ty: 'vec4' } }).call)(); };
  const uf = N.updateFog.bind(N); N.updateFog = s => { uf(s); if (s.fog && s.fog.isFog) N.get(s).fogNode = fog(s.fog); }; }

{ // light from the sky as the game is painted for it: no sheen of the sky on matt things, and shade that is only shade (three.js added both after 0.170)
  const L = W.PhysicalLightingModel.prototype, own = L.indirectDiffuse; L.indirectRadiance = () => {};
  L.indirectDiffuse = function (b) { const c = b.context, { irradiance: i0, ambientOcclusion: a } = c, i = finish.bounce ? i0.add(finish.bounce()) : i0 /* light thrown up by the river (skywater.js), only with ?bounce=1 */; if (!a) { c.irradiance = i; try { own.call(this, b); } finally { c.irradiance = i0; } return; } c.irradiance = i.mul(a); c.ambientOcclusion = T.float(1); try { own.call(this, b); } finally { c.irradiance = i0; c.ambientOcclusion = a; } }; }

// three.js 0.188 knows the lamps of a picture by their order in the scene. The boat's lamp goes from the boat to the world when the player steps ashore: the same lamps in another order, and everything that is lit,
// the river too, was made anew and missing for moments (Jan 1). By number the order is always the same. ?lampsort=0 = as it was
if (!/[?&]lampsort=0/.test(location.search)) { const L = W.LightsNode.prototype, own = L.setLights, by = (a, b) => a.id - b.id; L.setLights = function (l) { for (let i = 1; i < l.length; i++) if (l[i].id < l[i - 1].id) { l.sort(by); break; } return own.call(this, l); }; }
// A lamp's light is exactly zero beyond its distance, and a face turned away from the sun gets none of it: there the sum, and the look into the shadow picture, are left out. The WebGL
// game has had this since Dec 23 as an edit of three.js's GLSL (main.js, "lamp skip"), which does nothing here. Not one pixel changes. `?lamps=0` = every lamp for every pixel.
if (!/[?&]lamps=0/.test(location.search)) { const L = W.LightsNode.prototype, own = L.setupDirectLight, begun = new WeakSet();
  L.setupDirectLight = function (b, n, data) { const sum = b.context.reflectedLight; // three.js sets a sum to zero where it is first used: that has to be here, before the first `if`, else every lamp wipes out the ones before it
    if (!begun.has(sum)) { begun.add(sum); sum.directDiffuse.addAssign(T.vec3(0)); sum.directSpecular.addAssign(T.vec3(0)); }
    const l = n.light, go = () => own.call(this, b, n, data);
    if (l && l.isPointLight && n.cutoffDistanceNode) { const v = n.getLightVector(b), d = n.cutoffDistanceNode, c = n.baseColorNode || n.colorNode; T.If(c.r.greaterThan(0).and(d.lessThanEqual(0).or(v.dot(v).lessThan(d.mul(d)))), go); }
    else if (l && l.isDirectionalLight) T.If(T.normalView.dot(data.lightDirection).greaterThan(0), go); else go(); }; }

// shadows: the game says on the renderer when they are to be drawn again; here each light keeps that itself
const lamps = []; export class PointLight extends W.PointLight { constructor(...a) { super(...a); lamps.push(this); } } // the river looks for the lamps near it
const suns = []; export class DirectionalLight extends W.DirectionalLight { constructor(...a) { super(...a); this.shadow.autoUpdate = false; Object.defineProperty(this.shadow, 'map', { get: () => null, set(v) { this._own = v; } }); /* a new shadow size is taken up by itself: the game must not throw the old one away */ suns.push(this); } }
W.Object3D.prototype.onBeforeShadow = function () { const d = this.customDepthMaterial, m = this.material; if (d && m && !m.castShadowPositionNode && !Array.isArray(m)) { const i = infoOf(d); m.castShadowPositionNode = i ? new ShadowMove(d, i) : T.positionLocal; if (R._cacheShadowNodes) R._cacheShadowNodes.delete(m); } };
R.shadowMap.autoUpdate = true; R.shadowMap.needsUpdate = false;

// a new shadow size: the picture is made again before anything of the frame is drawn, and every thing drawn with it takes up the new one (three.js would leave the unchanged ones holding the old picture)
let epoch = 0; const FULL = 2; const resize = () => { for (const l of suns) { const m = l.shadow._own, z = l.shadow.mapSize; if (m && (m.width !== z.x || m.height !== z.y)) { m.setSize(z.x, z.y); l.shadow.needsUpdate = true; epoch++; } } };
// a thing that still waited its turn (below) and is made anew has never taken its share of the common numbers, so it must not give one back: they were thrown away while others still used them (Dec 31)
{ const G = R._bindings, del = G.deleteForRender.bind(G); G.deleteForRender = o => { if (G.get(o).initialized === true) del(o); else { window._neverMade = (window._neverMade || 0) + 1; G.delete(o); } }; }
{ const X = R._textures, up = X.updateTexture.bind(X); X.updateTexture = (t, o) => { if (t.version > 0 && t.image === null && !t.isRenderTargetTexture && !t.isDepthTexture) t.version = 0; return up(t, o); }; } // a picture still on its way counts as not there yet
// what comes into view for the first time during play is made ready in the background and shown when it is, a few frames later, so the game does not stop for it. Only for the world itself: a sheet that is painted once must be whole at once
let world = null, drawn = 0, lazy = false, making = 0; const later = []; { const P = R._pipelines, g = P.getForRender.bind(P); P.getForRender = (o, p = null) => { if (p || !lazy || P.get(o).pipeline) return g(o, p); const r = g(o, later); for (const q of later) { making++; const f = () => { making--; }; q.then(f, f); } later.length = 0; return r; }; }
// Making a thing's shader ready takes the page itself 5 to 15 ms, and that part cannot go into the background. When ten people came into view in one picture the game stood still for 0.2 to 0.3 s
// (Dec 31). So a thing that was never on the screen waits its turn: a few milliseconds of such work in one picture, the rest in the next ones. What has been seen already never waits, and
// whatever must be whole at once says so with userData.must. What the player looks at comes first, then its mirror image and its shadow (world.userData.eye = the player's camera).
// window._gpuLeft: how many are waiting or still being made. ?turns=0 = all at once
let spent = 0, left = 0, eyeLeft = 0, eyeNow = 0, darkLeft = false; window._gpuLeft = 0; const TURN = /[?&]turns=0/.test(location.search) ? 1e9 : 5, shown = new WeakMap();
R._renderObjectDirect = function (object, material, scene, camera, lightsNode, group, clippingContext, passId) { const N = this._nodes, o = this._objects.get(object, material, scene, camera, lightsNode, this._currentRenderContext, clippingContext, passId); o.drawRange = object.geometry.drawRange; o.group = group; let t = 0;
  if (!o._ready) { if (lazy && !this._currentRenderBundle && N.get(o).nodeBuilderState === undefined && !N.nodeBuilderCache.has(o.initialCacheKey)) { const S = shown.get(object); const eye = camera === world.userData.eye && !material.isShadowPassMaterial; if ((spent >= (up ? TURN : Math.max(TURN, 90)) || (!eye && eyeLeft)) && !(S && S.has(camera)) && !object.userData.must) { left++; if (eye) eyeNow++; if (material.isShadowPassMaterial) darkLeft = true; return; } t = performance.now(); } }
  if (this._currentRenderBundle !== null) { this.backend.get(this._currentRenderBundle).renderObjects.push(o); o.bundle = this._currentRenderBundle.bundleGroup; }
  const r = N.needsRefresh(o); if (t) spent += performance.now() - t;
  if (r === FULL) { N.updateBefore(o); this._geometries.updateForRender(o); N.updateForRender(o); this._bindings.updateForRender(o); } else if (r === 1) { N.updateBefore(o); N.updateForRender(o); this._bindings.updateSharedForRender(o); }
  this._pipelines.updateForRender(o);
  if (this._pipelines.isReady(o)) { if (!o._ready) { o._ready = true; let S = shown.get(object); if (!S) shown.set(object, S = new WeakSet()); S.add(camera); } this.backend.draw(o, this.info); if (r) N.updateAfter(o); } else if (this._currentRenderBundle !== null) this.backend.get(this._currentRenderBundle).version = -1; };
R._handleObjectFunction = R._renderObjectDirect;
{ let on; R._heed = () => { const n = R._nodes; if (on === n || !n) return; on = n; const own = n.needsRefresh.bind(n), seen = new WeakMap(); n.needsRefresh = o => { const r = own(o); if ((seen.get(o) || 0) === epoch) return r; seen.set(o, epoch); return FULL; }; }; }

let pend; const draw = R.render.bind(R), wipe = R.clear.bind(R), v0 = new W.Vector4(), s0 = new W.Vector4();
R.clear = (...a) => { const t = R.getRenderTarget(); if (t && t.scissorTest && (t.scissor.x || t.scissor.y)) return; pend = t; }; // clearing is done as part of the next drawing, which is free; one tile of a sheet is never cleared by itself
const finish = makeFinish({ ShaderMaterial, suns, lamps, fogU, fogText: () => '\n#define USE_FOG 1\n' + ShaderChunk.fog_pars_fragment.replace(/varying [^;]*;/g, '') }); dressed.fn = finish.dress;
const lifted = () => { const L = document.getElementById('load'); return !L || L.classList.contains('out'); }; let up = false;
R.render = (scene, camera) => { const was = lazy; try { render1(scene, camera); } finally { lazy = was; } }; const render1 = (scene, camera) => { R._heed(); resize(); if (!up) up = lifted(); /* behind the loading screen in big pieces, 90 ms in one picture: the loading screen shows how much is left (_gpuLeft) and lifts when it is all there */ if (!world && scene.userData.eye) world = scene; lazy = scene === world && (!up || drawn > 3); if (scene.isMesh && scene.material.isShaderMaterial) finish.before(R, scene.material); const t = R.getRenderTarget(), ac = R.autoClear, sm = R.shadowMap; if (pend !== undefined) { if (pend === t) R.autoClear = true; pend = undefined; }
  if (sm.enabled && (sm.autoUpdate || sm.needsUpdate)) { for (const l of suns) if (l.castShadow) l.shadow.needsUpdate = true; if (scene.isScene) sm.needsUpdate = false; }
  const c = R.getDrawingBufferSize(v2); pxOf.dpr = R.getPixelRatio(); pxOf.h = (t ? t.height : c.y) * .5;
  if (!t) { window._gpuLeft = left + making; left = 0; spent = 0; eyeLeft = eyeNow; eyeNow = 0; if (darkLeft) { darkLeft = false; R.shadowMap.needsUpdate = true; } /* the shade of what came late */ const tm = R.toneMapping, cs = R.outputColorSpace; R.toneMapping = W.NoToneMapping; R.outputColorSpace = W.LinearSRGBColorSpace; if (OFF) { OFF.setSize(c.x, c.y); R.setRenderTarget(OFF); } try { draw(scene, camera); } finally { if (OFF) R.setRenderTarget(null); R.toneMapping = tm; R.outputColorSpace = cs; R.autoClear = ac; } return; }
  // tiles of a sheet are counted from below in the game and from above here
  const vp = t.viewport, sc = t.scissor, tile = vp.w !== t.height || vp.y; if (tile) { v0.copy(vp); s0.copy(sc); vp.y = t.height - vp.y - vp.w; sc.y = t.height - sc.y - sc.w; }
  try { draw(scene, camera); } finally { if (tile) { vp.copy(v0); sc.copy(s0); } R.autoClear = ac; } if (scene.isScene) { if (scene.fog) fogU.fogColor.value.copy(scene.fog.color); /* the mist on the water takes this colour; it was never filled in and stayed white, a bright striped band along every night river */ finish.seen(R, t, camera); } if (scene.isScene && t.samples > 1 && t.depthTexture) { world = scene; drawn++; } }; const v2 = new W.Vector2();
