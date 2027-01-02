// Joins the translated shader code (glsl.js) to three.js's WebGPU materials: values, attributes and textures go in, the game's own code runs unchanged in between.
import * as W from 'three/webgpu';
import { LIB, preprocess, translate } from './glsl.js?v=356';
const T = W.TSL, lib = T.wgsl(LIB);
export const WG = { float: 'f32', int: 'i32', bool: 'bool', vec2: 'vec2<f32>', vec3: 'vec3<f32>', vec4: 'vec4<f32>', mat2: 'mat2x2<f32>', mat3: 'mat3x3<f32>', mat4: 'mat4x4<f32>' };
export const hashOf = s => { let a = 0x811c9dc5, b = 5381; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b, 33) + c | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
let nid = 0; const IDS = new WeakMap(); export const idOf = o => { if (!o || typeof o !== 'object') return String(o); let i = IDS.get(o); if (!i) IDS.set(o, i = ++nid); return i; };

// ---------- the game's uniforms are plain holders { value }: each gets one node that reads the holder again whenever something is drawn ----------
export const white = new W.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;
const START = { float: () => 0, int: () => 0, vec2: () => new W.Vector2(), vec3: () => new W.Vector3(), vec4: () => new W.Vector4(), mat3: () => new W.Matrix3(), mat4: () => new W.Matrix4() };
const put = (n, v) => { if (v === null || v === undefined) return; if (typeof v === 'number') n.value = v; else if (typeof v === 'boolean') n.value = +v; else if (v.isColor) n.value.set(v.r, v.g, v.b); else if (Array.isArray(v) || ArrayBuffer.isView(v)) n.value.fromArray(v); else if (n.value.isVector4 && v.isQuaternion) n.value.set(v.x, v.y, v.z, v.w); else n.value.copy(v); };
const nodes = new WeakMap(), hold = (h, key, make) => { let m = nodes.get(h); if (!m) nodes.set(h, m = {}); return m[key] || (m[key] = make()); };
// each: true = the holder may change between two things drawn in the same pass (a material of its own); false = one value for the whole pass, sent once
export const valueNode = (h, ty, each, ix = -1) => hold(h, ty + (each ? 'o' : 'r') + ix, () => { const n = T.uniform(START[ty](), ty === 'int' ? 'int' : undefined), read = () => { put(n, ix < 0 ? h.value : h.value && h.value[ix]); }; read(); if (!each) n.setGroup(T.renderGroup); n[each ? 'onObjectUpdate' : 'onRenderUpdate'](read); return n; });
// A holder marked own: 'name' belongs to one material only (the turn of a person's clothes). The number is read from the material that is being drawn, so that all of them share one
// shader: before, every person in other clothes had a shader of his own, 5 to 15 ms of work each, ten at once when a crowd came near (Dec 31)
let ownOf = null; export const ownFrom = f => { ownOf = f; }; const ownNodes = new Map(), ownNode = (n, ty) => { const k = n + ty; let x = ownNodes.get(k); if (!x) { x = T.uniform(START[ty](), ty === 'int' ? 'int' : undefined).onObjectUpdate(({ material }, s) => { const u = ownOf(material), h = u && u[n]; if (h) put(s, h.value); }); ownNodes.set(k, x); } return x; };
export const textureNode = (h, each) => hold(h, 't' + each, () => { const n = T.texture(h.value || white); n._mergeable = false; n.updateType = each ? 'object' : 'render'; n.update = () => { n.value = h.value || white; }; return n; });
const upsideDown = t => !!t && (t.isRenderTargetTexture || t._up); // _up: a depth picture; three.js's own mark would change how it cleans up
const flipNode = h => hold(h, 'flip', () => T.uniform(upsideDown(h.value) ? 1 : 0).onObjectUpdate((f, s) => { s.value = upsideDown(h.value) ? 1 : 0; }));

// the few words of three.js's own <common> piece that the game's shaders use
const COMMON = '#define PI 3.141592653589793\nfloat luminance(vec3 c) { return dot(c, vec3(0.2126729, 0.7151522, 0.0721750)); }\n';
// one stage of a shader, ready to be called. env(name, type) gives the node behind a name the engine provides; uniforms: the holders
export function stageCall(b, src, { stage, tag, defs, known, uniforms, env, attr, each, tex = {}, over = {}, out }) {
  const depth = new Set(), ms = new Set(); src = (/\bluminance\(|\bPI\b/.test(src) ? COMMON : '') + src.replace(/#include <common>/g, ''); for (const n in uniforms) if (uniforms[n] && uniforms[n].value && uniforms[n].value.isDepthTexture) { depth.add(n); if (uniforms[n].value.renderTarget && uniforms[n].value.renderTarget.samples > 1) ms.add(n); }
  const R = translate(preprocess(src, defs), { stage, tag, known, depth, ms }), P = [], A = [], I = [], pre = []; const arg = (n, ty, node) => { P.push(`p_${n}: ${WG[ty] || R.TY[ty]}`); A.push(node); };
  // the sampler is asked for by name: three.js leaves it out for a picture without smoothing, such as the one-pixel stand-in of a picture that is still loading
  for (const n of R.tex) { const h = uniforms[n], x = tex[n], nn = R.N(n); if (!h && !x) throw new Error('no texture ' + n); const node = x ? x.node : textureNode(h, each); P.push(`${nn}: ${depth.has(n) ? (ms.has(n) ? 'texture_depth_multisampled_2d' : 'texture_depth_2d') : 'texture_2d<f32>'}`); A.push(node); if (R.samp(n)) { P.push(`${nn}_s: sampler`); A.push(node); if (x && x.node.uniformType) x.node.generateNodeType(b); b.addSamplerNode(x && x.node.uniformType ? x.node.node : node); } }
  // pictures the game has drawn itself lie the other way up in WebGPU
  for (const n of R.sampled) { const nn = R.N(n), h = uniforms[n], x = tex[n]; if (x || !each) { const f = x ? x.flip : upsideDown(h.value); pre.push(`fn gl_uv_${nn}(u: vec2<f32>) -> vec2<f32> { return ${f ? 'vec2<f32>(u.x, 1.0 - u.y)' : 'u'}; }`); } else { pre.push(`var<private> gl_flip_${nn}: f32;\nfn gl_uv_${nn}(u: vec2<f32>) -> vec2<f32> { return vec2<f32>(u.x, mix(u.y, 1.0 - u.y, gl_flip_${nn})); }`); P.push(`p_flip_${n}: f32`); A.push(flipNode(h)); I.push(`gl_flip_${nn} = p_flip_${n};`); } }
  for (const n of R.use) { if (R.tex.includes(n) || /^sampler/.test((R.uniforms[n] || {}).ty)) continue; const g = R.N(n), u = R.uniforms[n], a = R.attributes[n], v = R.varyings[n];
    if (u && !known[n]) { const h = uniforms[n]; if (!h) { console.warn('gpu: no value for', n); continue; } const ty = u.ty === 'bool' ? 'float' : u.ty; if (u.len) for (let i = 0; i < u.len; i++) { arg(n + '_' + i, ty, valueNode(h, ty, each, i)); I.push(`${g}[${i}] = p_${n}_${i};`); } else { arg(n, ty, over[n] || (h.own ? ownNode(h.own, ty) : valueNode(h, ty, each))); I.push(`${g} = ${u.ty === 'bool' ? `p_${n} != 0.0` : `p_${n}`};`); } }
    else if (a) { arg(n, a.ty, attr(n, a.ty)); I.push(`${g} = p_${n};`); }
    else if (v) { if (stage === 'fragment') { arg(n, v.ty, T.varyingProperty(v.ty, 'gv_' + n)); I.push(`${g} = p_${n};`); } }
    else if (known[n]) { const e = env(n); if (e) { arg(n, known[n], e); I.push(`${g} = p_${n};`); } } }
  const body = T.wgsl(pre.join('\n') + '\n' + R.code, [lib]), O = out, call = T.wgslFn(`fn gl_run_${tag}(${P.join(', ')}) -> ${WG[O.ty]} {\n${I.join('\n')}\n${R.mainCall}\nreturn ${R.N(O.n)};\n}`, [body])(...A);
  return { R, call, get: (n, ty) => T.wgslFn(`fn gl_get_${n}_${tag}() -> ${WG[ty]} { return ${R.N(n)}; }`, [body])() }; }

const mvM = new W.Matrix4(); export const normalMat = T.uniform(new W.Matrix3()).onObjectUpdate(({ object, camera }, s) => { s.value.getNormalMatrix(mvM.multiplyMatrices(camera.matrixWorldInverse, object.matrixWorld)); });
export const V_KNOWN = { position: 'vec3', normal: 'vec3', uv: 'vec2', color: 'vec3', modelMatrix: 'mat4', viewMatrix: 'mat4', modelViewMatrix: 'mat4', projectionMatrix: 'mat4', normalMatrix: 'mat3', cameraPosition: 'vec3', instanceMatrix: 'mat4', gl_VertexID: 'int', gl_Position: 'vec4', gl_PointSize: 'float' };
export const F_KNOWN = { gl_FragCoord: 'vec4', gl_FrontFacing: 'bool', gl_PointCoord: 'vec2', cameraPosition: 'vec3', viewMatrix: 'mat4', gl_FragColor: 'vec4' };
export const vEnv = b => n => { switch (n) { case 'position': return T.positionGeometry; case 'normal': return b.geometry.hasAttribute('normal') ? T.normalGeometry : T.vec3(0, 1, 0); case 'uv': return b.geometry.hasAttribute('uv') ? T.attribute('uv', 'vec2') : T.vec2(0); case 'color': return attrOf(b)('color', 'vec3'); case 'modelMatrix': return T.modelWorldMatrix; case 'viewMatrix': return T.cameraViewMatrix; case 'modelViewMatrix': return T.modelViewMatrix; case 'projectionMatrix': return T.cameraProjectionMatrix; case 'normalMatrix': return normalMat; case 'cameraPosition': return T.cameraPosition; case 'instanceMatrix': return T.referenceAttribute('instanceMatrix', 'mat4'); case 'gl_VertexID': return T.int(T.vertexIndex); } };
export const fEnv = n => { switch (n) { case 'gl_FragCoord': return T.vec4(T.screenCoordinate.x, T.screenSize.y.sub(T.screenCoordinate.y), 0, 1); case 'gl_FrontFacing': return T.frontFacing; case 'gl_PointCoord': return T.varyingProperty('vec2', 'gv_pointCoord'); case 'cameraPosition': return T.cameraPosition; case 'viewMatrix': return T.cameraViewMatrix; } };
export const attrOf = b => (n, ty) => b.geometry.hasAttribute(n) ? T.attribute(n, ty) : ty === 'float' ? T.float(0) : T[ty](0);
export const passOn = V => { for (const n in V.R.varyings) T.varyingProperty(V.R.varyings[n].ty, 'gv_' + n).assign(V.get(n, V.R.varyings[n].ty)); };
