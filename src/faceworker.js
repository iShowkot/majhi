// makes a living face (face.js) away from the game's own thread, so that nothing stutters when somebody comes close
import { buildFace, unpack } from './face.js?v=269';
onmessage = e => { const { id, g, rest, p } = e.data; let f = null; try { f = buildFace(unpack(g), rest, p); } catch (err) { console.warn('face', err); }
  const T = []; if (f) { for (const m of [f.skin, f.inside]) for (const k in m) for (const a of k === 'morphs' ? m[k] : [m[k]]) T.push(a.buffer); T.push(f.without.buffer); } postMessage({ id, f }, T); };
