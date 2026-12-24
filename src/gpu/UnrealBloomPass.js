// The glow of three.js (r170), without its last step: there the finished glow was laid over the whole picture in a drawing of its own, reading and writing every pixel once more.
// Here the next step (OutputPass.js), which reads every pixel anyway, adds it. `?glow=0` = the old way.
import { UnrealBloomPass as Own } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/UnrealBloomPass.js';
const ON = !/[?&]glow=0/.test(location.search); export const glow = { tex: null };
export class UnrealBloomPass extends Own {
  constructor(...a) { super(...a); if (ON) { const q = this.fsQuad, last = this.blendMaterial, draw = q.render.bind(q); q.render = r => { if (q.material === last) { glow.tex = this.renderTargetsHorizontal[0].texture; return; } draw(r); }; } } }
