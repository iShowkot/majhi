
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'; // the models are meshopt-packed (gltfpack -cc): about half the download
const gltfLoader = () => { const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); if (!TOUCH) return L; const parse = L.parse.bind(L); L.parse = (b, p, ok, bad) => parse(b, p, g => { lessTex(g.scene, p === 'majhi'); ok(g); }, bad); return L; };
// Dec 24 (Shawon's iPad: "the graphics stopped" within 5 seconds of play): a person's pictures take 16-33 MB of graphics memory, and the first ones all arrive as the play begins.
// On phones and tablets a face and the majhi keep 1024 points, everything else 512: 2-7 MB each
function lessTex(root, sharp) { const done = new Set(); root.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) for (const k of ['map', 'normalMap', 'metalnessMap', 'roughnessMap', 'aoMap', 'emissiveMap']) { const t = m[k], im = t && t.image; if (!im || done.has(t.source)) continue; done.add(t.source);
  const cap = k === 'map' && (m.name === 'head' || sharp) ? 1024 : 512, w = im.width, h = im.height; if (!w || Math.max(w, h) <= cap) continue; const c = document.createElement('canvas'), s = cap / Math.max(w, h); c.width = Math.round(w * s); c.height = Math.round(h * s);
  const g = c.getContext('2d'); if (!g) continue; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); t.image = c; t.needsUpdate = true; if (im.close) im.close(); } }); }
import { makeDeerRig } from './deer.js?v=358';
import { turnedClips, turnedArms, upright } from './share.js?v=358'; import { createArms } from './arms.js?v=358';
import { createClear } from './clear.js?v=358';
import { makeForest } from './forest.js?v=358';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
import { tally } from './tally.js?v=358';
import { count } from './count.js?v=358'; // who plays, for how long
import { goldOwned, goldWanted, setGold } from './goldboat.js?v=358';
import { S30_CLEAR } from './salt30.js?v=358';
import { G26_CLEAR } from './gazi26.js?v=358';
import { R24_CLEAR } from './raft24.js?v=358';
import { B21_CLEAR } from './bhangon21.js?v=358';
import { stampKali, kaliK, kaliOn } from './kalidaha.js?v=358';
import { J_CLEAR } from './temple29.js?v=358';
import { K18_CLEAR } from './kana18.js?v=358';
import { P11_CLEAR } from './pugs11.js?v=358'; // the lane through the trees where Mission 11's tiger walks
import { K23_CLEAR } from './dukhe23.js?v=358';
import { H28_CLEAR } from './harmad28.js?v=358';
import { fireBare } from './bon22.js?v=358';
import { burnLook } from './blaze22.js?v=358';
import { K27_CLEAR } from './shyamol27.js?v=358';
import { N17_CLEAR } from './nishi17.js?v=358';
import { TUNE, createBoat, stepBoat, speed as boatSpeed, helm } from './physics.js?v=358';
import { createTouch, touchText, RING } from './touch.js?v=358';
import { createPrompt } from './prompt.js?v=358';
/* phones and tablets: coarse pointer, or ?touch in the address; a touch on a hybrid laptop switches it on later (touchOn) */
let TOUCH = (typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches) || /[?&]touch\b/.test(location.search), touchUI = null;
const tt = s => TOUCH ? touchText(s) : s;
/* High graphics level (Shawon, Dec 21: closer to console quality on strong devices). Off unless asked for: ?hi in the address or localStorage majhi-hi = 1. It never changes the shared rng, so the world is the same at every level. */
const HI = !TOUCH && (/[?&]hi\b/.test(location.search) || (() => { try { return localStorage.getItem('majhi-hi') === '1'; } catch (e) { return false; } })()); window.majhiHI = HI;
const NEWF = !/[?&]forest=0/.test(location.search), GARJ = []; // Dec 23: the new forest (forest.js); ?forest=0 shows the old one for comparison. Phones and tablets too since the iPad fix: planting the old forest over the whole map took about 800 MB while loading, and an iPad closes a page long before that
const rngOf = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Dec 23 (Shawon: "On my iPad mini I couldnt play the game at all"): an iPad or iPhone closes a page that takes too much memory and opens it again, without a word to the page.
// guard.js notices that (the last visit ended without a goodbye) and the game then opens in a lighter form: SAFE.
import { createGuard } from './guard.js?v=358'; import { NAMES as GFXN, NOTES as GFXT, pickTable, makeLooks, LOOK_U, LOOK_HEAD, LOOK_BODY, hdrGrade } from './looks.js?v=358';
const GUARD = createGuard(TOUCH), SAFE = GUARD.safe, TABLET = TOUCH && Math.min(screen.width, screen.height) >= 700;
import { createStroke, stepStroke } from './stroke.js';
import { loadMap } from './worldmap.js?v=358'; import { makeSea, seaShader } from './sea.js?v=358'; import { makeRain, rainWater } from './rain.js?v=358'; import { makeFishLeap } from './fishleap.js?v=358'; import { makeWaterFx } from './waterfx.js?v=358'; import { touchWater, makeTouchWater } from './touchwater.js?v=358'; import { makeFireflies, flyH, flyS } from './fireflies.js?v=358';
const MAP = await loadMap('map/'); stampKali(MAP);
window.majhiMapHalf = MAP.half;
import { createWake } from './wake.js?v=358'; import { wakeWater, makeWakeField } from './wakefield.js?v=358';
import { createHud } from './hud.js?v=358';
import { buildNouka, dressNouka } from './nouka.js?v=358';
import { mergeStatic } from './merge.js?v=358';
import { createScore } from './score.js?v=358';
import { R16_CLEAR } from './race16.js?v=358';
import { createMission } from './mission.js?v=358';
import { createBirds } from './birds.js?v=358';
import { makeMeadows, makeUnder } from './meadow.js?v=358';
import { makeHurricane } from './lantern.js?v=358';
import { createPlaytest } from './playtest.js?v=358';
import { makeFloats } from './flora.js?v=358';
import { makeHifi, loadHifiModels } from './hifi.js?v=358';
import { makeBank, bedByte } from './bank.js?v=358'; import { makeLogs } from './logs.js?v=358'; import { makeBankPlants } from './bankplants.js?v=358'; import { makeFresh } from './fresh.js?v=358';
import { makeEngine } from './engine.js?v=358';
import { lateTime, dayTime, goldenFog, goldenSky, goldenWater, goldenGrade, goldenSet } from './golden.js?v=358'; // the late afternoon look
import { oilUniforms, oilWater, oilGround } from './oil.js?v=358';
import { createShushuk } from './shushuk.js?v=358';
import { createPirateBoat } from './pirateboat.js?v=358';
goldenFog(THREE);
// Mission 22 burns part of the forest: the shared fog then also blackens and lights what the fire has reached. Every mission starts on a fresh page, so no other one pays for it
const FIRE22 = (() => { try { const m = JSON.parse(sessionStorage.getItem('majhi-mission') || 'null'); return !!(m && m.stage === 'quest' && m.q && m.q.id === 'fire'); } catch (e) { return false; } })(); if (FIRE22) burnLook(THREE);
import { makeJetty } from './jetty.js?v=358';
import { makeStars, starSky, starWater } from './stars18.js?v=358';
import { makeBigMap } from './bigmap.js?v=358';
import { makeHold, held } from './hush.js?v=358';
import { createFaces } from './faces.js?v=358'; // lips, eyelids and brows of everybody who comes near
{
const TIMES = {
  fog:{top:'#b8c2c6',hor:'#e4e3da',sun:[0.45,0.2,-0.87],sunC:'#e8dccb',sunI:0.9,hemiS:'#dadedd',hemiG:'#6a6458',hemiI:1.25,fog:'#d8dad4',fn:3,ff:120,mist:0.45,rays:0,flies:0,exp:0.82,chop:0.15,mirror:0.92,rain:0},
  noon:{top:'#5b8fc9',hor:'#dfe8ea',sun:[0.35,0.86,-0.37],sunC:'#fff2d8',sunI:2.8,hemiS:'#d3e3ee',hemiG:'#5e5040',hemiI:1.05,fog:'#c9d6da',fn:40,ff:380,mist:0.05,rays:0.3,flies:0,exp:1.0,chop:1.0,mirror:0.55,rain:0},
  sunny:{top:'#2f78cf',hor:'#cfe6f2',sun:[0.5,0.68,0.3],sunC:'#fff0cf',sunI:3.9,hemiS:'#cfe4fa',hemiG:'#9a8466',hemiI:1.75,fog:'#c3dcea',fn:70,ff:620,mist:0,rays:0.25,flies:0,exp:1.12,chop:0.9,mirror:0.6,rain:0}, // Shawon, Jan 2: "The mission should be a very sunny day" (একাত্তরের মাঝি); reached through window._skyMix over noon
  dusk:{top:'#29366c',hor:'#ff8646',sun:[-0.22,0.075,-0.97],sunC:'#ff8a42',sunI:2.2,hemiS:'#9888bf',hemiG:'#5a4030',hemiI:1.0,fog:'#d27f5e',fn:18,ff:270,mist:0.2,rays:1.3,flies:1,exp:1.1,chop:0.55,mirror:0.8,rain:0},
  // Dec 22 (Shawon: "at night it is too difficult to see", then "now the night doesnt feel like night, its almost dawn"): a dark sky and haze, with strong moonlight on the banks, boat and water
  night:{top:'#060a14',hor:'#1c2a45',moon:1,sun:[0.35,0.24,-0.9],sunC:'#a8bde8',sunI:1.9,hemiS:'#7086bc',hemiG:'#38353a',hemiI:1.65,fog:'#1a2740',fn:12,ff:200,mist:0.16,rays:0,flies:0,exp:1.2,chop:1.4,mirror:0.7,rain:1},
  dawn:{top:'#34446a',hor:'#f2a88a',sun:[0.62,0.07,-0.78],sunC:'#ffb38a',sunI:1.3,hemiS:'#a3a6c6',hemiG:'#6a5848',hemiI:1.45,fog:'#b79a9c',fn:12,ff:220,mist:0.38,rays:0.9,flies:0,exp:1.0,chop:0.45,mirror:0.85,rain:0},
  rain:{top:'#454f59',hor:'#8a949b',sun:[0.2,0.6,-0.5],sunC:'#b9c4cc',sunI:0.5,hemiS:'#aab7c1',hemiG:'#4c4a44',hemiI:1.35,fog:'#7f898f',fn:6,ff:160,mist:0.3,rays:0,flies:0,exp:1.0,chop:1.5,mirror:0.5,rain:1}
};
TIMES.late = lateTime;
// Dec 30: the light of the daytime missions; `noon` itself stays as it was for rowing freely. One sun for each, to the side of the way the player goes (?day=0 = the old light, for comparing)
const DAY = { wood: { sun: [-0.78, 0.52, -0.35] }, pugs: { sun: [-0.825, 0.523, 0.216], haze: 0.3 }, race: { sun: [-0.45, 0.523, 0.72], fn: 80, ff: 500, sunI: 4.7 }, gazi: { sun: [-0.7, 0.523, 0.49] }, char: { sun: [0.72, 0.523, 0.456], top: '#3f7fc4', fog: '#aebfca', fn: 90, ff: 560, mist: 0.02, sunI: 4.4, hemiI: 2.2 }, bhangon: { sun: [-0.42, 0.52, 0.74], ff: 440, fn: 50, mist: 0.04, chop: 1.2 } }; window._DAY = DAY;
const dayOf = () => { if (/[?&]day=0/.test(location.search)) return null; const D = DAY[questNow()]; return D ? { ...dayTime, ...D } : null; };
TIMES.clear = { ...TIMES.noon, top: '#3f7fc4', hor: '#cfe3ec', fog: '#bdd5df', fn: 90, ff: 560, mist: 0.015, sunI: 3.1, hemiI: 1.12, mirror: 0.62 }; // a washed, sunny forenoon on the wide river (Mission 15)
TIMES.monsoon = { ...TIMES.noon, top: '#4a80b4', hor: '#e4ebe6', sun: [-0.34, 0.5, 0.6], sunC: '#fff1d2', sunI: 3.3, hemiS: '#d2e0e8', hemiG: '#7a6a52', hemiI: 1.3, fog: '#cad6d6', fn: 45, ff: 400, mist: 0.04, rays: 0.15, exp: 1.08, chop: 1.3, mirror: 0.5 }; // Mission 21: a washed monsoon forenoon, the sun on the falling bank (never chosen by itself)
TIMES.smoky = { ...lateTime, gold: 0, top: '#6b4f43', hor: '#e58a4b', sun: [-0.42, 0.13, -0.9], sunC: '#ff9148', sunI: 2.3, hemiS: '#a08a94', hemiG: '#5a4030', hemiI: 1.45, fog: '#ad7650', fn: 2, ff: 118, mist: 0.2, rays: 0.7, exp: 1.12, chop: 0.5, mirror: 0.8 }; // Mission 22: the late sun behind the smoke of the forest fire (never chosen by itself)
TIMES.oilfog = { ...TIMES.fog, top: '#7f8c93', hor: '#b9bfbc', sun: [0.82, 0.2, 0.53], sunC: '#ecd3b6', sunI: 0.85, hemiS: '#c3cccd', hemiG: '#5c584e', hemiI: 1.15, fog: '#a8b0af', fn: 2, ff: 105, mist: 0.4, exp: 0.9, chop: 0.2, mirror: 0.85 }; // Mission 20: five in the morning in December, the sun not yet through
 TIMES.starry = { ...TIMES.night, top: '#050913', hor: '#1d2e50', sun: [-0.42, 0.62, 0.66], sunI: 1.75, hemiI: 1.7, fog: '#16243c', fn: 16, ff: 235, mist: 0.03, chop: 0.5, mirror: 0.95, rain: 0, exp: 1.22 }; // Mission 18: a clear night, the moon high behind the boat, stars low in the north (never chosen by itself)
TIMES.cyclone = { ...TIMES.night, top: '#080d15', hor: '#26323f', sun: [0.3, 0.42, 0.6], sunC: '#9db2cc', sunI: 1.5, hemiS: '#7f93b4', hemiI: 1.95, fog: '#1e2a36', fn: 9, ff: 190, mist: 0.12, chop: 1.9, mirror: 0.42, rain: 1, exp: 1.25 }; // Mission 19: the cyclone, and its eye
TIMES.eye = { ...TIMES.starry, ff: 260 }; TIMES.after = { ...TIMES.dawn, hemiI: 2.5, hemiS: '#c3b6c8', hemiG: '#8a7364', mist: 0.2, exp: 1.08 };
TIMES.pat = { ...TIMES.noon, top: '#2f5f95', hor: '#ecc98a', fog: '#dcb87f', fn: 26, ff: 300, sun: [0.42, 0.5, -0.5], sunC: '#ffdca4', sunI: 3.0, hemiS: '#d6cfcc', hemiG: '#8a5a40', hemiI: 1.32, mist: 0.06, rays: 0.6, chop: 0.55, mirror: 0.66, exp: 1.06 }; // Mission 26: inside the painted scroll, its blue above and old ochre cloth all round (never chosen by itself)
TIMES.temple = { ...lateTime, sun: [-0.93, 0.235, 0.28], sunI: 6.2, hemiI: 2.9 }; // Mission 29: the last sun stands in the west, straight on the temple's west wall
TIMES.temple2 = { ...lateTime, gold: 0.35, top: '#26305a', hor: '#c98a62', sun: [-0.95, 0.09, 0.28], sunC: '#ff9a5c', sunI: 1.5, hemiS: '#8088b4', hemiG: '#54463c', hemiI: 3.3, fog: '#8d7a7c', rays: 0.4, exp: 1.2 }; /* 1.75 and 1.08 left the narrow khal almost black (Jan 1) */ // and has gone down behind the trees
TIMES.storm = { ...lateTime, gold: 0, top: '#252d36', hor: '#59656c', sun: [-0.2, 0.55, -0.6], sunC: '#a3b1ba', sunI: 0.55, hemiS: '#8d9ba6', hemiG: '#44423c', hemiI: 1.35, fog: '#59656c', fn: 5, ff: 175, mist: 0.3, rays: 0, exp: 1.0, chop: 2.0, mirror: 0.42, rain: 1 }; // Mission 14: the sky the late sun turns into (never chosen by itself)
const POSTER_X = 0.68, posterD = () => 13.5 * (camera.aspect > 1.2 ? Math.max(1.1, 2.2 / camera.aspect) : 1.2); // title screen: how far to the side the boat waits, and from how far it is seen
let misted = false, curtain = -1, curT = 0, curCalm = 0, curW = 0, state = {time:'dusk'}, cricketTimer = 2, posterMode = false, posterA = null, TW8 = null /* the opening screen's river under the pointer (touchwater.js) */;
const shot = location.hash.startsWith('#shot');
if (shot) { const t = location.hash.split('-')[1]; if (t in TIMES) state.time = t; }

// ---------- helpers ----------
// The loading screen follows what is really done (index.html, majhiLoad). Between two big parts of the building the page draws once, so the chalk can move. Only here, before the first
// model is fetched: later on an answer could come in the middle of the building and ask for something that is not there yet
const LOAD = window.majhiLoad || { stage() {}, part() {} }, built = n => { LOAD.stage(n); return new Promise(ok => { let d = 0; const go = () => { if (!d++) ok(); }; requestAnimationFrame(() => setTimeout(go)); setTimeout(go, 60); }); };
LOAD.stage('land');
let dice = rngOf(11); const diceN = dice, diceS = rngOf(1430), rng = () => dice(), south = on => { dice = on ? diceS : diceN; }; // the south has dice of its own: the old map is planted with exactly the throws it always had
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
// the same numbers for whole x and y, remembered: the banks ask for the same few corners again and again while the world is built (Dec 31)
const HX = new Int32Array(65536).fill(0x7fffffff), HY = new Int32Array(65536), HV = new Float64Array(65536), hashI = (x, y) => { const i = (x + y * 419) & 65535; if (HX[i] !== x || HY[i] !== y) { HV[i] = hash(x, y); HX[i] = x; HY[i] = y; } return HV[i]; };
const vnoise = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); const a = hashI(ix, iy), b = hashI(ix + 1, iy), c = hashI(ix, iy + 1), d = hashI(ix + 1, iy + 1); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; };
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// ---------- the real creek: a 700 x 640 m tile of the Sentinel-2 map (see src/worldmap.js) ----------
// world (0,0) sits at map (OX,OZ). Crossing near the tile edge re-centres the tile on the boat (short reload).
const TILE = (() => { try { const v = JSON.parse(sessionStorage.getItem('majhi-tile') || 'null'); sessionStorage.removeItem('majhi-tile'); return v; } catch (e) { return null; } })();
// On the way to the title, what the title does not show (the other people, the tiger, the crocodile, the small map) waits until the opening screen has arrived (Dec 31). On the way to a mission everything comes at once, as before
const TITLE = !TILE && !shot && !window.majhiLoads, laterQ = [], later = f => { if (TITLE && !later.go) laterQ.push(f); else f(); };
const TW = MAP.half, TH = MAP.half, TSEG = Math.round(354 * TW / 500), AK = (TW * TH) / (350 * 320) * (TW > 500 ? 0.78 : 1), NK = n => Math.round(n * AK), clampO = (v, m) => Math.max(-m, Math.min(m, v));
// the map goes on south of the old square (z 940..1960): TS is its southern edge, ROWS the rows of ground squares, GZ the middle of the ground from north to south
const TS = MAP.zMax, GST = (2 * TH + 60) / TSEG, ROWS = TSEG + Math.ceil((TS - TH) / GST), GD = ROWS * GST, GZ = GD / 2 - TH - 30;
MAP.meta.start = [-103, 345]; // v50: the game opens ~140 m up-river of the new jetty
const OX = TILE ? TILE.ox : clampO(MAP.meta.start[0], MAP.half - TW), OZ = TILE ? TILE.oz : clampO(MAP.meta.start[1], MAP.half - TH);
const bankD = (x, z) => MAP.bankD(x + OX, z + OZ) + (vnoise(x * 0.35, z * 0.35) - 0.5) * 0.5;
const HULLPTS = [[3.4, 0, -0.2], [-3.4, 0, -0.2], [1.8, 0.5, -0.15], [1.8, -0.5, -0.15], [-1.8, 0.5, -0.15], [-1.8, -0.5, -0.15], [0, 0, -0.9]]; // [ahead m, right m, how far inside the water it must stay]
const hullClear = (x, z, psi, m = 0.3) => { const fx = -Math.sin(psi), fz = -Math.cos(psi), rx = Math.cos(psi), rz = -Math.sin(psi); return (window._bigHull || HULLPTS).every(([a, b, lim]) => bankD(x + fx * a + rx * b, z + fz * a + rz * b) < lim - m); };
const bedAt = (x, z) => MAP.bedAt(x + OX, z + OZ);
const bankN = (x, z) => { const e = 1.2, gx = bankD(x + e, z) - bankD(x - e, z), gz = bankD(x, z + e) - bankD(x, z - e), l = Math.hypot(gx, gz) || 1; return [gx / l, gz / l]; };
const inTile = (x, z) => Math.abs(x) < TW - 5 && z > 5 - TH && z < TS - 5, inOld = (x, z) => Math.abs(x) < TW - 5 && Math.abs(z) < TH - 5; // inOld: the square map of before; what is planted by the shared dice stays inside it, so nothing old moves
// beaches: the sandy strip of Dublar Char between the sea and its creek, and the sandbank in the river's mouth. A long flat slope of sand instead of a mud step, and no trees
const beachK = (x, z) => { if (z < 1100) return 0; if (kaliOn) { const k = kaliK(x + OX, z + OZ); if (k > 0) return k; } const c = sstep(34, 26, Math.hypot(x + 300, (z - 1165) / 1.9)); if (z < 1420) return c; const w = -74 + (z - 1450) * 0.42; return sstep(1428, 1446, z) * sstep(1672, 1640, z) * sstep(w - 60, w - 40, x) * sstep(w + 48, w + 34, x); };
const height = (x, z) => {
  const d = bankD(x, z), bk = z > 1100 ? beachK(x, z) : 0;
  if (d < 0) return Math.max(-bedAt(x, z) - 0.3, -0.95 + d * (0.3 - 0.16 * bk));
  if (bk > 0) { const y = -0.95 + sstep(0, 2.4, d) * 2.35, b = -0.95 + (1 - Math.pow(1 - Math.min(1, d / 16), 1.7)) * (kaliOn && x + OX > 480 && z + OZ > 1690 ? 1.0 : 2.02) /* the banks of কালীদহ stay lower */ + (vnoise(x * 0.16, z * 0.16) - 0.5) * 0.16 * sstep(3, 9, d); return y + (b - y) * bk; }
  if (!inTile(x, z)) return -0.95 + sstep(0, 2.4, d) * 2.35 + sstep(5, 22, d) * 6.5 + (vnoise(x * 0.06, z * 0.06) - 0.5) * 2.5 * sstep(5, 22, d); // distant forest mass beyond the planted tile
  return -0.95 + sstep(0, 2.4, d) * 2.35 + (vnoise(x * 0.4, z * 0.4) - 0.5) * 0.25 * sstep(0, 1.5, d) + sstep(4, 30, d) * 0.4 + (vnoise(x * 0.05, z * 0.05) - 0.5) * 1.2 * sstep(2, 10, d);
};
// start: the map's chosen wide-river point, heading inland up the creek (or where the last tile left off)
const SX = TILE ? TILE.x : MAP.meta.start[0] - OX, SZ = TILE ? TILE.z : MAP.meta.start[1] - OZ;
const SPSI = TILE ? TILE.psi : (() => { const e = 3, g = (x, z) => MAP.geoAt(x + OX, z + OZ), gx = g(SX + e, SZ) - g(SX - e, SZ), gz = g(SX, SZ + e) - g(SX, SZ - e); return Math.atan2(-gx, -gz); })();
const T0 = TILE ? TILE.t || 0 : 0;
const GLSL_NOISE = `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p*=2.03;a*=.5;}return v;}
`;
// a model file is text (base 64): the browser's own reader does in 2 ms what the loop does in 15 to 40
const bytesOf = window._bytes = t => { t = t.trim(); if (Uint8Array.fromBase64) try { return Uint8Array.fromBase64(t); } catch (e) {} const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
// the majhi and his boat are fetched and unpacked while the world is being built (Dec 31): asked for afterwards, they held the loading screen up for as long again on a slow machine
const unpack = (f, as) => fetch(f).then(r => r.ok ? r.text() : Promise.reject(r.status)).then(t => new Promise((ok, bad) => gltfLoader().parse(bytesOf(t).buffer, as, ok, bad))), early = { majhi: unpack('majhi.txt', 'majhi'), boat: unpack('majhiboat.txt', 'majhi') }; for (const k in early) early[k].catch(() => {});
const canvasTex = (size, draw) => { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; /* painted pictures (boat planks, tar, thatch) stay sharp at a low angle */ return t; };

// ---------- renderer ----------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({canvas, powerPreference:'high-performance'});
let dpr = Math.min(devicePixelRatio || 1, 1.5);
// adaptive quality (Dec 21, Shawon: "too laggy"): the game watches its own frame rate and steps down until it runs smoothly; the level is remembered for the next visit
const QLEV = [{ dpr: 1.5, refl: 0.6, shadow: 2048, rays: true, bloom: true, cull: 100, view: 380 }, { dpr: 1.25, refl: 0.45, shadow: 2048, rays: true, bloom: true, cull: 60, view: 320 },
  { dpr: 1.0, refl: 0.38, shadow: 1024, rays: false, bloom: true, cull: 35, view: 270 }, { dpr: 0.8, refl: 0.3, shadow: 1024, rays: false, bloom: false, cull: 15, view: 220 }];
// measured on the iMac M3 (Dec 23): light shafts, glow and shadows cost next to nothing there, the number of pixels does. So on computers the lower levels keep the effects and give up pixels
if (TOUCH) QLEV[3].least = 0.75; // a weak phone may go below one pixel a point
if (!TOUCH) { Object.assign(QLEV[2], { shadow: 2048, rays: true, view: 300 }); Object.assign(QLEV[3], { bloom: true, view: 250 }); }
// Dec 23 (Shawon: "if it can detect the system load considering the device so that the gameplay adapt"): a first visit starts at a level that fits the graphics chip, so an old
// laptop is not at its hottest in the first minute. Chips built into older processors (Intel), machines with little memory or few cores, and drawing without a graphics chip start
// at the lowest level and climb only where there is room; the rest start as before.
const QDEV = (() => { let g = ''; try { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); g = String(e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); } catch (e) {}
  const weak = /Intel|SwiftShader|llvmpipe|Basic Render/i.test(g) && !/Arc|Iris.*Xe/i.test(g), strong = /NVIDIA|GeForce|RTX|GTX|Radeon.*(RX|Pro)|Apple M[0-9]+ (Pro|Max|Ultra)/i.test(g);
  const small = (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4; return { gpu: g, start: weak || SAFE || TABLET /* a tablet has many pixels and a phone's chip: it climbs from the lowest level where there is room */ || (small && !strong) ? 3 : TOUCH ? 2 : 1 }; })();
let qLev = (() => { try { const v = localStorage.getItem('majhi-q2'); return v == null ? QDEV.start /* starts at High and climbs to the top by itself where it runs smoothly; the old saved levels came from the slow builds before Dec 23 */ : Math.min(3, +v || 0); } catch (e) { return 0; } })(), QUAL = QLEV[qLev];
if (SAFE) { qLev = 3; QUAL = QLEV[3]; }
// the level the player chose by name (Settings, Graphics); 'auto' = the game finds it by itself. "Cool running" was here until Dec 24: whoever had it on gets Low
const GFX = pickTable(QLEV, TOUCH); let gfx = (() => { try { if (localStorage.getItem('majhi-cool')) { if (localStorage.getItem('majhi-cool') === '1' && !localStorage.getItem('majhi-gfx')) localStorage.setItem('majhi-gfx', 'low'); localStorage.removeItem('majhi-cool'); } return localStorage.getItem('majhi-gfx'); } catch (e) { return null; } })() || 'auto';
if (SAFE || !GFX[gfx]) gfx = 'auto'; let autoLev = qLev, sharp = 1; if (GFX[gfx]) { qLev = GFX[gfx].lev; QUAL = GFX[gfx].q; }
// Dec 30 (Shawon: "Every mission has glitch"): every mission is a fresh page, and each one began at full sharpness, ran at 45 frames for ten seconds and then changed its size in front of the player.
// What this machine settled on for this level and window is kept for a day, so the next mission starts with it.
const sharpWas = (() => { try { const o = JSON.parse(localStorage.getItem('majhi-sharp') || '0'); return o && gfx !== 'auto' && !SAFE && o.g === gfx && Math.abs(o.w / (innerWidth * innerHeight) - 1) < 0.15 && Date.now() - o.t < 864e5 && o.s > 0.3 && o.s <= 1 ? o : null; } catch (e) { return null; } })(); if (sharpWas) sharp = sharpWas.s;
const sharpKeep = fail => { if (gfx !== 'auto') try { localStorage.setItem('majhi-sharp', JSON.stringify({ g: gfx, w: innerWidth * innerHeight, s: sharp, f: fail ? 1 : 0, t: Date.now() })); } catch (e) {} };
const dprOf = Q => { const full = Math.min(devicePixelRatio || 1, Q.dpr * (SAFE ? 1.25 : TOUCH ? 1.6 : 1)); return sharp < 1 ? Math.max(Math.min(full, Q.least || 1), full * sharp) : full; }; // Dec 22 (iPhone 17 Pro looked blocky at 1 pixel per point on a 3x screen): phones draw 1.3-2.4x
dpr = dprOf(QUAL);
renderer.setPixelRatio(dpr); GUARD.watch(canvas);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
// real glass refraction (the scanned lantern's globe) makes three.js draw the whole scene once more, in the picture AND in the water's mirror: it halved the speed on Shawon's Mac. Clear blended glass instead.
Object.defineProperty(THREE.MeshPhysicalMaterial.prototype, 'transmission', { configurable: true, get() { return 0; }, set(v) { if (v > 0) queueMicrotask(() => { this.transparent = true; this.opacity = Math.min(this.opacity, 0.3); this.depthWrite = false; this.needsUpdate = true; }); } });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
// Dec 23: every point of the picture was worked out against all eight lamps of the world, also those 300 m away. A lamp's light is exactly zero beyond its distance, so there
// it is skipped; and a face turned away from the sun gets no sunlight, so its shadow need not be looked up. Not one pixel changes.
if (!/[?&]lamps=0/.test(location.search)) { const C = THREE.ShaderChunk, sw = (a, b) => { if (!C.lights_fragment_begin.includes(a)) { console.warn('lamp skip: three.js changed'); return; } C.lights_fragment_begin = C.lights_fragment_begin.replace(a, b); };
  const L = C.lights_fragment_begin, a = L.indexOf('pointLight = pointLights[ i ];'), dir = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  const b = L.indexOf(dir, a); if (a > 0 && b > a) C.lights_fragment_begin = L.slice(0, a) + `pointLight = pointLights[ i ];
		if ( pointLight.color.r > 0.0 && ( pointLight.distance <= 0.0 || distance( pointLight.position, geometryPosition ) < pointLight.distance ) ) {` + L.slice(a + 30, b) + dir + '\n\t\t}' + L.slice(b + dir.length);
  sw('directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap', `#ifdef STANDARD
		if ( dot( geometryNormal, directLight.direction ) > 0.0 )
		#endif
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap`); }
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xffffff, 20, 300);
const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 1400); scene.userData.eye = camera; // gpu/three.js: what he sees is made ready first

const U = {nearR:{value:-1e9}, time:{value:0}, sunView:{value:new THREE.Vector3()}, sunC:{value:new THREE.Color()}};
const sunDir = window._sunAt = new THREE.Vector3();
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.castShadow = true; sun.shadow.mapSize.set(HI ? 4096 : QUAL.shadow, HI ? 4096 : QUAL.shadow);
Object.assign(sun.shadow.camera, {left:-(QUAL.span || 55), right:QUAL.span || 55, top:QUAL.span || 55, bottom:-(QUAL.span || 55), near:1, far:260});
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06;
scene.add(hemi, sun, sun.target);

// sky
const skyU = {top:{value:new THREE.Color()}, hor:{value:new THREE.Color()}, fogC:{value:new THREE.Color()}, sunDir:{value:sunDir}, sunC:U.sunC, time:U.time, moon:{value:0}, disk:{value:1}, starK:{value:1}, fogK:{value:0}};
const sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), new THREE.ShaderMaterial({
  uniforms:skyU, side:THREE.BackSide, depthWrite:false, depthTest:false, fog:false,
  vertexShader:`varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`, // as far away as can be: before, the mirror cut off the dome's far side and left a dark line along the bottom of the screen
  fragmentShader:GLSL_NOISE + `uniform vec3 top,hor,fogC,sunDir,sunC;uniform float time,moon,disk,starK,fogK;varying vec3 vDir;
  void main(){vec3 d=normalize(vDir);float y=d.y;float s=max(dot(d,normalize(sunDir)),0.);
  vec3 c=mix(hor,top,pow(smoothstep(0.,.6,y),.7));
  c=mix(c,hor*1.15+sunC*(moon>.5?.05*disk:.25),pow(s,4.)*smoothstep(.4,0.,y)*.8);
  c=mix(c,fogC,smoothstep(.04,-.08,y));
  vec2 cp=d.xz/(y+.18)*1.2+vec2(time*.003,0.);float cl=fbm(cp)*.7+fbm(cp*2.7+7.)*.3;
  float cm=smoothstep(.42,.72,cl)*smoothstep(.015,.22,y);
  vec3 cc=mix(top*1.4+hor*.2,hor*1.3+sunC*.7,pow(s,2.)*.8+.2);cc=mix(cc,sunC*2.2,pow(s,10.)*.7);if(moon>.5)cc=mix(top*1.7+hor*.18,sunC*.34,pow(s,16.)*.8*disk);
  c=mix(c,cc,cm*.85);
  if(moon>.5){ // Dec 20: a full moon low over the forest, with a halo; clouds drift across it
    vec3 md=normalize(sunDir),mu=normalize(cross(md,vec3(0.,1.,0.))),mv=cross(mu,md);vec2 mq=vec2(dot(d,mu),dot(d,mv))*70.;float disc=smoothstep(1.02,.98,length(mq))*disk;
    float mare=fbm(mq*1.3+3.)*.55+fbm(mq*3.1)*.25;vec3 mc=vec3(1.,.97,.9)*(1.25-mare*.6);
    {vec2 sp=vec2(atan(d.z,d.x)*95.,asin(clamp(d.y,-1.,1.))*95.);vec2 si=floor(sp),sf=fract(sp)-.5;float sh=hash(si+11.);vec2 so=(vec2(hash(si+3.),hash(si+27.))-.5)*.6;float st=step(.93,sh)*smoothstep(.13,.02,length(sf-so))*(.55+.45*sin(time*(1.+sh*2.)+sh*60.));c+=vec3(.75,.84,1.)*st*(sh-.9)*(15.-6.*disk)*starK*(1.-cm)*smoothstep(.06,.3,y);} // stars in the gaps between the clouds
    c=mix(c,mc*2.2,disc*(1.-cm*.75));c+=vec3(.55,.62,.75)*(pow(s,700.)*.9+pow(s,90.)*.26+pow(s,14.)*.05)*(1.-cm*.4)*disk;
  } else
  c+=sunC*(pow(s,2200.)*30.+pow(s,60.)*.6+pow(s,6.)*.25)*(1.-cm*.6);
  c=mix(c,fogC,fogK*(1.-.4*smoothstep(.12,.8,y))); // deep in the fog the sky goes too (Mission 17)
  gl_FragColor=vec4(c,0.);}` // the sky leaves its pixels marked 0: that is how the light shafts know where the sun is not covered
}));
const STARS = makeStars(THREE); starSky(sky.material, STARS()); /* Mission 18 */ goldenSky(sky.material); sky.renderOrder = -1; scene.add(sky); // drawn first: tried last, behind everything solid, and the iMac lost 3-4 frames a second (Dec 23)

// Dec 21 (Shawon: "the diversity of the Sundarbans should be there"): zones on the 1.9 km map.
// Meadows: open grassland deep inside the biggest islands (like Kochikhali / Katka), with spotted deer. Chars: pale sand on the wide rivers' banks.
const MEADOWS = (() => { const c = [], st = 8; for (let gz = st; gz < MAP.N - st; gz += st) for (let gx = st; gx < MAP.N - st; gx += st) { const x = gx * MAP.cell - MAP.half - OX, z = gz * MAP.cell - MAP.half - OZ, d = bankD(x, z); if (d > 30 && Math.abs(x) < TW - 130 && Math.abs(z) < TH - 130) c.push([d, x, z]); }
  c.sort((a, b) => b[0] - a[0]); const out = [], keep = [[395 - OX, 119 - OZ], [-227 - OX, 305 - OZ], [SX, SZ]];
  for (const [d, x, z] of c) { if (out.length >= 6) break; if (out.some(m => Math.hypot(m.x - x, m.z - z) < 260) || keep.some(([a, b]) => Math.hypot(a - x, b - z) < 140)) continue; out.push({ x, z, r: Math.min(d - 10, 48) }); } return out; })();
const meadowK = (x, z) => { let k = 0; for (const m of MEADOWS) { const dx = x - m.x, dz = z - m.z, far = m.r * 1.13 + 8; if (dx * dx + dz * dz > far * far) continue; /* beyond the widest edge the noise can give */ const rr = m.r * (0.72 + 0.4 * vnoise(x * 0.035 + 4, z * 0.035 + 9)); const d = Math.sqrt(dx * dx + dz * dz); if (d < rr + 8) k = Math.max(k, 1 - sstep(rr - 6, rr + 8, d)); } return k; };
window._meadows = MEADOWS;
const charK = (x, z) => sstep(38, 70, MAP.hwAt(x + OX, z + OZ)); // half-width of the nearest channel (real metres): only the big rivers get sand
// terrain: grey Sundarbans mud, glossy where wet, leaf litter under the forest
const groundCol = (() => {const canopy = new THREE.Color('#2f3a1c'), wet = new THREE.Color('#57524a'), mud = new THREE.Color('#70675a'), litter = new THREE.Color('#3f3824'), moss = new THREE.Color('#4a5629'), sand = new THREE.Color('#bfae8e'), grass = new THREE.Color('#6d7a36'), grassD = new THREE.Color('#58662c');
  return (x, z, y, c) => {
    const n = vnoise(x * 0.15, z * 0.15);
    if (y < 0.6) c.copy(wet).lerp(mud, sstep(-0.9, 0.6, y) * 0.5); else if (y < 1.25) c.copy(wet).lerp(mud, sstep(0.6, 1.25, y)); else c.copy(mud).lerp(n > 0.55 ? moss : litter, sstep(1.25, 1.5, y));
    { const ck = charK(x, z); if (ck > 0 && y > -0.4 && y < 1.9) c.lerp(sand, ck * (1 - sstep(1.3, 1.9, y)) * (0.75 + 0.25 * n)); }
    { const bk = beachK(x, z); if (bk > 0 && y > -0.9) c.lerp(sand, bk * (0.55 + 0.45 * sstep(-0.5, 0.5, y)) * (0.85 + 0.15 * n)); }
    { const mk = meadowK(x, z); if (mk > 0 && y > 1.1) c.lerp(n > 0.5 ? grass : grassD, mk * 0.9); }
    if (!inTile(x, z)) c.lerp(canopy, sstep(2, 4, y) * (0.85 + 0.15 * n));
    return c; }; })();
const tGeo = new THREE.PlaneGeometry(2 * TW + 60, GD, TSEG, ROWS);
tGeo.rotateX(-Math.PI / 2);
{
  const p = tGeo.attributes.position, uv = tGeo.attributes.uv, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const iz = Math.floor(i / (TSEG + 1)), x = p.getX(i), z = iz * GST - TH - 30; p.setZ(i, z); uv.setY(i, 1 - iz / TSEG); const y = height(x, z); p.setY(i, y); groundCol(x, z, y, c); col.push(c.r, c.g, c.b); }
  tGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  tGeo.computeVertexNormals();
}
// Dec 20: CC0 photo detail from Poly Haven (tex/CREDITS.md): wet mud on the banks, leaf litter under the trees.
// The photos are divided by their own average colour, so they add real grain without changing the palette above.
const texL = new THREE.TextureLoader(), rptTex = (u, rep, srgb = true, done) => { const t = texL.load(u, done); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep, rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const mudT = rptTex('tex/mud.jpg', 0, true, () => { uMud.value = mudT; }), litT = rptTex('tex/litter.jpg', 0, true, () => { uLit.value = litT; }), mudN = rptTex('tex/mudN.jpg', (2 * TW + 60) / 3.2, false);
// until the photos arrive the ground uses their average colour (a missing picture reads as black, which showed as black banks in the first seconds)
const avgT = (r, g, b) => { const t = new THREE.DataTexture(new Uint8Array([r * 255, g * 255, b * 255, 255]), 1, 1); t.needsUpdate = true; return t; }, uMud = { value: avgT(.302, .267, .217) }, uLit = { value: avgT(.395, .329, .201) };
const uBank = { box: { value: new THREE.Vector3(1e9, 1e9, 0), w: 2 * TW + 60, h: GD }, tide: { value: 0 }, sky: { value: 1 } }; // sky: how much light the open sky throws on shaded ground; box: where the fine ground patch replaces this mesh; tide: the water level
const OILU = window._oilU = oilUniforms(THREE); // Mission 20: oil on the river and on its banks
const groundMat = fine => { const tMat = new THREE.MeshStandardMaterial({vertexColors:true, roughness:1, metalness:0, normalMap:mudN, normalScale:new THREE.Vector2(0.9, 0.9)});
tMat.customProgramCacheKey = () => 'ground' + fine;
tMat.onBeforeCompile = sh => { sh.uniforms.uBox = uBank.box; sh.uniforms.uTide = uBank.tide; sh.uniforms.uSky = uBank.sky;
  sh.uniforms.tMud = uMud; sh.uniforms.tLit = uLit;
  sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.)).xyz;');
  sh.fragmentShader = 'varying vec3 vWp;\nuniform vec3 uBox; uniform float uTide, uSky;\nuniform sampler2D tMud;\nuniform sampler2D tLit;\n' + sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_NOISE)
    .replace('#include <color_fragment>', '#include <color_fragment>\n' + (fine ? '' : ' if (max(abs(vWp.x - uBox.x), abs(vWp.z - uBox.y)) < uBox.z) discard;\n') + ' float dn = noise(vWp.xz*1.7)*.55 + noise(vWp.xz*6.3)*.3 + noise(vWp.xz*19.)*.15; diffuseColor.rgb *= .88 + .24*dn;'
      + ' vec3 mdT = texture2D(tMud, vWp.xz/3.2).rgb/vec3(.302,.267,.217), ltT = texture2D(tLit, vWp.xz/2.6).rgb/vec3(.395,.329,.201);'
      + ' float hm = smoothstep(1.15, 1.55, vWp.y + (dn-.5)*.3), far = 1. - smoothstep(70., 240., length(vViewPosition));'
      + ' diffuseColor.rgb *= mix(vec3(1.), clamp(mix(mdT, ltT, hm), 0., 2.2), .8*far);'
      // the wet edge: mud just above the water is dark and slick, and the last few centimetres take the colour of the silty water, so the bank melts into the river instead of ending in a hard line
      + ' float up = vWp.y - uTide + (dn-.5)*.16, wetK = 1. - smoothstep(.02, .5, up), lapK = 1. - smoothstep(-.6, .02, up); diffuseColor.rgb *= mix(1., .62, wetK); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.2, .185, .13), lapK*.75);')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(.34, .95, smoothstep(.3, 1.3, vWp.y + (dn - .5)*.35)); roughnessFactor = mix(roughnessFactor, .36, wetK*.8); roughnessFactor = min(1., roughnessFactor + clamp(length(vViewPosition) / 70., 0., .35)); /* wet mud shines in sheets, not in single glittering pixels */')
    .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse *= uSky;'); oilGround(sh, OILU);
}; return tMat; };
const tMat = groundMat(false);
// Dec 21 deep diagnosis: the ground was one 887K-triangle mesh, drawn whole in every pass. Now 10x10 tiles that share its vertices, so the camera frustum and the fog distance cull most of it.
const terrain = new THREE.Group(), terrainTiles = [];
{ const G = 10, N = TSEG, src = tGeo.index.array, P = tGeo.attributes.position, per = Math.ceil(N / G);
  for (let tz = 0; tz * per < ROWS; tz++) for (let tx = 0; tx < G; tx++) { const x0 = tx * per, x1 = Math.min(N, x0 + per), z0 = tz * per, z1 = Math.min(ROWS, z0 + per); if (x1 <= x0 || z1 <= z0) continue;
    const idx = new Uint32Array((x1 - x0) * (z1 - z0) * 6); let k = 0, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let iz = z0; iz < z1; iz++) { const o = (iz * N + x0) * 6; idx.set(src.subarray(o, o + (x1 - x0) * 6), k); k += (x1 - x0) * 6; }
    for (let iz = z0; iz <= z1; iz++) for (let ix = x0; ix <= x1; ix++) { const v = iz * (N + 1) + ix, a = [P.getX(v), P.getY(v), P.getZ(v)]; for (let c = 0; c < 3; c++) { if (a[c] < lo[c]) lo[c] = a[c]; if (a[c] > hi[c]) hi[c] = a[c]; } }
    if (hi[1] < -2.6) continue; // the bottom of the open sea: nobody ever sees it
    const g = new THREE.BufferGeometry(); for (const n in tGeo.attributes) g.setAttribute(n, tGeo.attributes[n]); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.boundingBox = new THREE.Box3(new THREE.Vector3(...lo), new THREE.Vector3(...hi)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(g, tMat); m.receiveShadow = true; terrain.add(m); terrainTiles.push(m); } }
// ground height exactly as the terrain mesh draws it (its ~3 m grid flattens the steep bank, so height() can sit above or below the drawn mud)
const groundY = (() => { const N = TSEG, Wd = 2 * TW + 60, Hd = 2 * TH + 60, sx = Wd / N, sz = GST, P = tGeo.attributes.position, hv = (ix, iz) => P.getY(Math.max(0, Math.min(ROWS, iz)) * (N + 1) + Math.max(0, Math.min(N, ix)));
  return (x, z) => { const fx = (x + Wd / 2) / sx, fz = (z + Hd / 2) / sz, ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, v = fz - iz;
    const ha = hv(ix, iz), hb = hv(ix, iz + 1), hc = hv(ix + 1, iz + 1), hd = hv(ix + 1, iz);
    return u + v <= 1 ? ha + (hd - ha) * u + (hb - ha) * v : hc + (hb - hc) * (1 - u) + (hd - hc) * (1 - v); }; })();
window.majhiGroundY = groundY;

terrain.receiveShadow = true; scene.add(terrain);
// what the feet stand on near the camera: the true bank shape plus rain runnels and slumps on the slope (the fine patch in bank.js draws exactly this)
const fineH = TOUCH ? groundY : (x, z) => { const y = height(x, z), d = bankD(x, z); if (d < -1.5 || d > 6) return y; const k = sstep(-1.2, 0.5, d) * (1 - sstep(1.8, 3.4, d)), n = vnoise((x + OX) * 0.8, (z + OZ) * 0.8), r = 1 - Math.abs(2 * n - 1); return y - r * r * 0.2 * k + (vnoise((x + OX) * 2.3 + 7, (z + OZ) * 2.3) - 0.5) * 0.09 * (k + 0.25); };


// water: planar reflection
const BEDN = `vec2(${(TSEG + 1).toFixed(1)},${(ROWS + 1).toFixed(1)})`;
const waterShader = {
  uniforms:{hull:{value:new THREE.Vector3(0, 1, 0)}, color:{value:null}, tDiffuse:{value:null}, textureMatrix:{value:null}, time:{value:0}, specK:{value:1}, silt:{value:new THREE.Color('#7c7a5c')}, deep:{value:new THREE.Color('#4f4934')}, chop:{value:1}, mirror:{value:0.7}, rain:{value:0}, sunDir:{value:new THREE.Vector3()}, sunC:{value:new THREE.Color()}, fogC:{value:new THREE.Color()}, hemiS:{value:new THREE.Color()}, fogN:{value:20}, fogF:{value:300}, boat:{value:new THREE.Vector3()}, speed:{value:0}, uBox:uBank.box, tBedN:{value:null}, tBedF:{value:null}, bedS:{value:new THREE.Vector4(2 * TW + 60, GD, 0, GZ)}, clearK:{value:1}},
  vertexShader:`uniform mat4 textureMatrix;varying vec4 vR;varying vec3 vW;void main(){vR=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GLSL_NOISE + `uniform sampler2D tDiffuse;uniform float time,fogN,fogF,speed,chop,mirror,rain,specK;uniform vec3 silt,deep,sunDir,sunC,fogC,hemiS,boat,hull,uBox;uniform sampler2D tBedN,tBedF;uniform vec4 bedS;uniform float clearK;varying vec4 vR;varying vec3 vW;
  float bedY(vec2 p){vec2 q=abs(p-uBox.xy);float b=max(q.x,q.y)<uBox.z?texture2D(tBedN,((p-uBox.xy)/.6+90.5)/181.).r:texture2D(tBedF,((p-bedS.zw)/bedS.xy+.5)*(1.-1./${BEDN})+.5/${BEDN}).r;return b*5.-3.;}
  float h(vec2 p){return noise(p*.45+vec2(0.,time*.35))*.5+noise(p*1.4+vec2(time*.5,-time*.3))*.3+noise(p*3.7-vec2(time*.2,time*.6))*.12;}
  void main(){vec2 p=vW.xz;
  if(hull.z>.5){vec2 q=p-boat.xz;float f=dot(q,hull.xy),up=clamp(vW.y-boat.y+.2-f*(hull.z-1.),-.2,.25),al=abs(f)/(2.8+up*3.);if(al<1.&&abs(q.x*hull.y-q.y*hull.x)<.67*(1.-pow(al,2.7))-.04+up*.6)discard;} // no river inside the boat. Dec 31: measured on the hull from Blender, at the height the river stands on it; the old cut was wider than the hull and left a pale rim beside it
  float e=.1;float hx=h(p+vec2(e,0.))-h(p-vec2(e,0.)),hz=h(p+vec2(0.,e))-h(p-vec2(0.,e));
  float wd=length(cameraPosition-vW),nk=1.-smoothstep(6.,34.,wd);float gust=smoothstep(.35,.7,noise(p*.06+vec2(time*.05,-time*.03))); // cat's paws: patches of wind on a calm river
  if(nk>.01){float e2=.03;vec2 a=p*vec2(6.,7.5)+vec2(time*.9,-time*.7),b=p.yx*vec2(15.,13.)-vec2(time*1.3,time*1.1);float s0=noise(a)*.5+noise(b)*.22;vec2 fr2=vec2(noise(a+vec2(6.*e2,0.))*.5+noise(b+vec2(0.,13.*e2))*.22-s0,noise(a+vec2(0.,7.5*e2))*.5+noise(b+vec2(15.*e2,0.))*.22-s0)/e2*.016*nk*(.35+gust);hx+=fr2.x;hz+=fr2.y;} // the fine skin of ripples close to the eye
  hx*=.75+gust*.7;hz*=.75+gust*.7;
  vec3 n=normalize(vec3(-hx*.5*chop,1.,-hz*.5*chop));
  if(rain>0.){vec2 g=p*1.4;vec2 id=floor(g);vec2 f=fract(g)-.5;float tt=fract(time*1.4+hash(id));vec2 o=(vec2(hash(id+3.1),hash(id+7.7))-.5)*.6;vec2 q=f-o;float dd=length(q);float ring=exp(-pow((dd-tt*.45)*28.,2.))*(1.-tt);n.xz+=normalize(q+.0001)*ring*rain*.8;}
  vec2 bd=p-boat.xz;float d=length(bd);float wake=sin(d*2.2-time*4.5)*exp(-d*.18)*speed;n.xz+=normalize(bd+.0001)*wake*.3;n=normalize(n);
  vec3 v=normalize(cameraPosition-vW);float ndv=max(dot(n,v),0.);
  float fr=mix(.05,mirror,pow(1.-ndv,2.6));
  vec4 rp=vR;rp.xy+=n.xz*vec2(1.,1.)*.9*rp.w*.06;vec3 refl=texture2DProj(tDiffuse,rp).rgb;
  vec3 base=mix(deep,silt,smoothstep(.3,.75,fbm(p*.025+vec2(0.,time*.01))))*(hemiS*.65+sunC*.55);
  vec3 r=reflect(-v,n);float sp=(pow(max(dot(r,normalize(sunDir)),0.),260.)*14.+pow(max(dot(r,normalize(sunDir)),0.),30.)*.25)*specK;
  vec3 c=mix(base,refl,fr)+sunC*sp;
  float foam=smoothstep(.55,1.,abs(wake))*.25;c+=foam*hemiS;
  // the shallows (Dec 23): over the last half metre of depth the silt thins out and the wet mud, roots and trunks show through; a thin bright line laps up and down the bank
  float dep=vW.y-bedY(p)+(noise(p*1.3+vec2(time*.35,-time*.2))-.5)*.05,thick=mix(1.,1.-exp(-max(dep,0.)*3.2),clearK*(1.-smoothstep(35.,90.,wd)));
  float lap=(1.-smoothstep(.0,.07,abs(dep-.035-.02*sin(time*.9+p.x*.7+p.y*.5))))*smoothstep(.35,.75,noise(p*5.+vec2(time*.3,0.)))*(1.-smoothstep(12.,40.,wd));c+=lap*.05*(hemiS*.6+sunC*.4);
  float al=clamp(max(thick,fr*.85)+lap*.12+min(dot(sunC,vec3(.33))*sp,1.),0.,1.);
  float f=smoothstep(fogN,fogF,length(cameraPosition-vW));gl_FragColor=vec4(mix(c,fogC,f),max(al,f));}`
};
starWater(waterShader, STARS()); goldenWater(waterShader); seaShader(waterShader, BEDN, THREE.Vector4); oilWater(waterShader, OILU); rainWater(waterShader); touchWater(waterShader, THREE); const NEWWAKE = !/[?&]wake=0/.test(location.search); if (NEWWAKE) wakeWater(waterShader, THREE);
// the old sheet over the rivers, and a much wider one from there to the horizon, so the sea has no edge
const flatG = mergeGeometries([new THREE.PlaneGeometry(2 * TW + 60, 2 * TH + 60), new THREE.PlaneGeometry(4200, 2400).translate(0, -(TH + 30 + 1200), 0)]);
flatG.deleteAttribute('normal'); flatG.deleteAttribute('uv'); // Jan 1: built of the same parts as the sheet with waves (sea.js). When they differed, WebGPU made the river's shader anew at each change from river to open water and back, and for up to half a second there was no river at all
const water = new Reflector(flatG, {textureWidth:512, textureHeight:512, clipBias:0.02, multisample:0 /* ripples hide the edges */, shader:waterShader});
water.rotation.x = -Math.PI / 2; scene.add(water);
const WU = water.material.uniforms; Object.assign(WU, OILU); water.material.transparent = true; water.renderOrder = -1; // drawn after the ground and before every other see-through thing
{ const N = TSEG + 1, n2 = N * (ROWS + 1), d = new Uint8Array(n2), P = tGeo.attributes.position; for (let i = 0; i < n2; i++) d[i] = bedByte(P.getY(i)); const t = new THREE.DataTexture(d, N, ROWS + 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; WU.tBedF.value = WU.tBedN.value = t; }
const SEA = makeSea(THREE, { water, flat: flatG, bedY: groundY, W: WU }); window.seaY = SEA.y; window._sea = SEA;

// ---------- vegetation: Sundarbans mangrove ----------
const dummy = new THREE.Object3D(), tc = new THREE.Color();
// leaf clusters: lumpy silhouettes from sub-centres, grey twigs behind, optional red old leaves / silver undersides
const leafCluster = (...a) => leafClusterLo(...a), sheet = (lo, sp) => { if (TOUCH) return lo; lo.dispose(); return clusterTex(sp); }; // the old sheet is still drawn first: it takes its turns of the shared random generator, so the planted world stays put
const leafClusterLo = (count, len, wid, hue, sat, lit, o = {}) => canvasTex(256, g => {
  const lumps = o.lumps || 4, red = o.red || 0, silver = o.silver || 0, spread = o.spread || 1;
  g.strokeStyle = o.twig || '#8a8378'; g.lineCap = 'round';
  const twig = (x, y, a, l, w, d) => { if (d > 4 || l < 6) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); twig(x2, y2, a - 0.45 - rng() * 0.3, l * 0.68, w * 0.65, d + 1); twig(x2, y2, a + 0.45 + rng() * 0.3, l * 0.68, w * 0.65, d + 1); };
  twig(128, 256, -Math.PI / 2 + (rng() - 0.5) * 0.3, 62, 6, 0);
  const C = []; for (let k = 0; k < lumps; k++) { const a = rng() * 6.28, r = (0.25 + rng() * 0.45) * 70 * spread; C.push([128 + Math.cos(a) * r, 118 + Math.sin(a) * r * 0.8, (34 + rng() * 26) * spread]); }
  for (let i = 0; i < count; i++) {
    const c = C[i % lumps], a = rng() * 6.28, r = Math.sqrt(rng()) * c[2], x = c[0] + Math.cos(a) * r, y = c[1] + Math.sin(a) * r * 0.85;
    g.save(); g.translate(x, y); g.rotate(rng() * 6.28);
    const ln = len * (0.7 + rng() * 0.6), wd = wid * (0.7 + rng() * 0.6), rr = rng();
    let l = lit + rng() * 12 - (y - c[1]) * 0.12;
    if (rr < red) g.fillStyle = `hsl(${18 + rng() * 22},${40 + rng() * 15}%,${30 + rng() * 10}%)`;
    else if (rr < red + silver) g.fillStyle = `hsl(${80 + rng() * 25},${6 + rng() * 8}%,${l + 18}%)`;
    else g.fillStyle = `hsl(${hue + (rng() - 0.5) * 14},${sat + rng() * 10}%,${l}%)`;
    g.beginPath(); g.ellipse(0, 0, ln, wd, 0, 0, 6.28); g.fill();
    if (o.gloss) { g.fillStyle = `rgba(255,255,230,${o.gloss})`; g.beginPath(); g.ellipse(-ln * 0.2, -wd * 0.3, ln * 0.5, wd * 0.3, 0, 0, 6.28); g.fill(); }
    g.restore();
  }
});
// Dec 22 evening (Shawon picked 'Real 3D trees'): the near clusters are no longer pictures of leaves on small cards but leaves: each a folded blade
  // of its own, growing along forking twigs. len/wid follow the species: gewa and sundari long, baen narrow, goran round.
const cluster = (seed, len, wid, nL) => { const r = rngOf(seed), P = [], N = [], T = [], I = [], C = [], V = (x, y, z) => new THREE.Vector3(x, y, z), up = V(0, 1, 0);
    const quad = (a, b, w, c) => { const d = b.clone().sub(a).normalize(), s = d.clone().cross(Math.abs(d.y) > 0.9 ? V(1, 0, 0) : up).normalize(), t = s.clone().cross(d); // a twig: a thin three-sided stick
      const o = P.length / 3; for (const [p, k] of [[a, 1], [b, 0.5]]) for (let q = 0; q < 3; q++) { const e = q * 2.094, n = s.clone().multiplyScalar(Math.cos(e)).addScaledVector(t, Math.sin(e)), v = p.clone().addScaledVector(n, w * k); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); T.push(0, 0); C.push(...c); }
      for (let q = 0; q < 3; q++) { const q2 = (q + 1) % 3; I.push(o + q, o + q2, o + 3 + q, o + q2, o + 3 + q2, o + 3 + q); } };
    const leaf = (b, dir, l, w) => { const s = dir.clone().cross(up).normalize().applyAxisAngle(dir, (r() - 0.5) * 1.6), n = s.clone().cross(dir).normalize(), m = b.clone().addScaledVector(dir, l * 0.45), tip = b.clone().addScaledVector(dir, l).addScaledVector(n, -l * 0.18), o = P.length / 3, k = 0.72 + r() * 0.5, old = r() < 0.03;
      for (const v of [b, m.clone().addScaledVector(s, w).addScaledVector(n, w * 0.45), tip, m.clone().addScaledVector(s, -w).addScaledVector(n, w * 0.45)]) { P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); T.push(0.5, 0.5); C.push(...(old ? [k * 1.7, k * 0.95, k * 0.4] : [k * (0.92 + r() * 0.16), k, k * 0.9])); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
    const tw = 13, per = Math.floor(nL / tw); for (let q = 0; q < tw; q++) { const a = r() * 6.283, e = Math.asin(-0.35 + r() * 1.25), d = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), o = V((r() - 0.5) * 0.12, (r() - 0.5) * 0.1 - 0.06, (r() - 0.5) * 0.12), L = 0.24 + r() * 0.2, mid = o.clone().addScaledVector(d, L * 0.55).add(V(0, 0.02, 0)), end = o.clone().addScaledVector(d, L).add(V((r() - 0.5) * 0.08, -0.015, (r() - 0.5) * 0.08));
      const bark = [0.62, 0.5, 0.42]; quad(o, mid, 0.0045, bark); quad(mid, end, 0.003, bark);
      for (let i = 0; i < per; i++) { const f = 0.22 + 0.8 * Math.pow(i / per, 0.8), b = f < 0.55 ? o.clone().lerp(mid, f / 0.55) : mid.clone().lerp(end, Math.min(1, (f - 0.55) / 0.45)), sd = V(r() - 0.5, r() - 0.35, r() - 0.5).normalize(), dir = d.clone().multiplyScalar(0.55).add(sd).normalize(); leaf(b.addScaledVector(sd, r() * 0.055), dir, len * (0.75 + r() * 0.5), wid * (0.8 + r() * 0.4)); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; };
const KIND = [[0.062, 0.0125, 220, '#6f7c5a'], [0.075, 0.019, 200, '#5f6b2e'], [0.058, 0.02, 220, '#53632a'], [0.074, 0.02, 210, '#3a5426']];
// the far cards are a picture of exactly that cluster (drawn leaf by leaf from the 3D shape), so a tree keeps its look as you walk up to it
const clusterTex = sp => { const g3 = cluster(4242 + sp * 31, KIND[sp][0] * 1.35, KIND[sp][1] * 1.5, KIND[sp][2]), P = g3.attributes.position.array, C = g3.attributes.color.array, N = g3.attributes.normal.array, I = g3.index.array, tri = [], bc = new THREE.Color(KIND[sp][3]), k2 = new THREE.Color(); g3.dispose();
  for (let i = 0; i < I.length; i += 3) tri.push([I[i], I[i + 1], I[i + 2], P[I[i] * 3 + 2] + P[I[i + 1] * 3 + 2] + P[I[i + 2] * 3 + 2]]); tri.sort((a, b) => a[3] - b[3]);
  const t = canvasTex(512, g => { const X = v => 256 + P[v * 3] * 500, Y = v => 262 - P[v * 3 + 1] * 500; g.lineJoin = 'round'; g.lineWidth = 0.8;
    g.strokeStyle = '#5a4c3e'; g.lineWidth = 7; g.beginPath(); g.moveTo(256, 512); g.quadraticCurveTo(250, 380, 256, 280); g.stroke(); g.lineWidth = 0.8;
    for (const [a, b, c, z] of tri) { const sh = 0.72 + 0.28 * Math.max(0, Math.min(1, z / 3 * 1.4 + 0.5)) + 0.16 * Math.abs(N[a * 3 + 1]) - 0.08; k2.setRGB(bc.r * C[a * 3] * sh, bc.g * C[a * 3 + 1] * sh, bc.b * C[a * 3 + 2] * sh); g.fillStyle = g.strokeStyle = '#' + k2.getHexString(); g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.lineTo(X(c), Y(c)); g.closePath(); g.fill(); g.stroke(); } }); t.anisotropy = 8; return t; };
// species textures (colours read from footage): baen sage-grey, gewa olive + red, goran glossy yellow-green, sundari deep green
const texBaen = sheet(leafCluster(560, 7, 3.2, 92, 14, 40, {silver:0.3, lumps:5, spread:1.05}), 0);
const texGewa = sheet(leafCluster(440, 11, 5, 74, 34, 30, {red:0.035, lumps:3, spread:0.95, gloss:0.1}), 1);
const texGoran = sheet(leafCluster(560, 7, 4.5, 76, 34, 23, {lumps:4, gloss:0.16}), 2);
const texSundari = sheet(leafCluster(420, 12, 5.5, 100, 28, 17, {lumps:5, silver:0.08, gloss:0.08, twig:'#5e554b'}), 3);
const texSnag = canvasTex(256, g => {
  g.lineCap = 'round';
  const tw = (x, y, a, l, w, d) => { if (d > 6 || l < 4) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.strokeStyle = `hsl(35,${6 + rng() * 6}%,${52 + rng() * 14}%)`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    if (d > 3 && rng() < 0.25) { g.fillStyle = `hsl(${60 + rng() * 40},25%,${25 + rng() * 10}%)`; g.beginPath(); g.ellipse(x2, y2, 5, 2.5, rng() * 3, 0, 6.28); g.fill(); }
    tw(x2, y2, a - 0.35 - rng() * 0.4, l * (0.6 + rng() * 0.2), w * 0.62, d + 1); tw(x2, y2, a + 0.35 + rng() * 0.4, l * (0.6 + rng() * 0.2), w * 0.62, d + 1); };
  tw(128, 256, -Math.PI / 2, 70, 7, 0);
});
const keoraLo = canvasTex(256, g => {
  for (let s = 0; s < 52; s++) {
    const x = 16 + rng() * 224, y = 6 + rng() * 70, L = 110 + rng() * 120, hue = 78 + rng() * 22;
    for (let k = 0; k < L && y + k < 250; k += 6) { g.save(); g.translate(x + Math.sin(k * 0.03 + s) * 6, y + k); g.rotate(Math.PI / 2 + (rng() - 0.5) * 1.0); g.fillStyle = `hsl(${hue},${34 + rng() * 16}%,${28 + rng() * 18}%)`; g.beginPath(); g.ellipse(0, 0, 8, 2.6, 0, 0, 6.28); g.fill(); g.restore(); }
  }
});
// Dec 22: keora crowns were neon curtains; now drooping sprays of narrow sage leaves with sky between them (own random numbers)
const texKeora = TOUCH ? keoraLo : (keoraLo.dispose(), canvasTex(512, g => { const r = rngOf(909); g.lineCap = 'round';
  for (let s = 0; s < 30; s++) { const a = r() * 3.14, R = 60 + r() * 150, x0 = 256 + Math.cos(a) * R, y0 = 210 - Math.sin(a) * R * 0.95, L = 90 + r() * 190, bow = (x0 - 256) * 0.18, sh = r() * 9, P = f => [x0 + bow * f + Math.sin(f * 5 + s) * 7, y0 + L * f];
    g.strokeStyle = '#6b6250'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(256, 330); g.quadraticCurveTo((256 + x0) / 2, y0 - 4, x0, y0); g.stroke(); g.lineWidth = 1.3; g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(...P(k / 8)); g.stroke();
    for (let k = 0; k < L / 5.5; k++) { const f = k / (L / 5.5), [x, y] = P(f), sd = k % 2 ? 1 : -1, ln = (17 + r() * 9) * (1 - f * 0.35); g.save(); g.translate(x, y); g.rotate(1.57 - sd * (0.45 + r() * 0.55)); g.fillStyle = `hsl(${76 + r() * 20},${20 + r() * 12}%,${20 + sh + r() * 11}%)`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(ln * 0.45, -4.4, ln, 0); g.quadraticCurveTo(ln * 0.45, 4.4, 0, 0); g.fill(); g.restore(); } } }));
const golLo = canvasTex(256, g => {
  g.strokeStyle = '#7d8a3e'; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 0); g.stroke();
  for (let y = 250; y > 6; y -= 6) {
    const t = 1 - y / 256, w = 118 * Math.sin(Math.min(1, t * 1.1) * Math.PI * 0.85 + 0.2) * (0.85 + rng() * 0.15);
    for (const sd of [-1, 1]) { g.strokeStyle = t > 0.9 && rng() < 0.35 ? `hsl(${58 + rng() * 14},${34 + rng() * 12}%,${28 + rng() * 8}%)` : `hsl(${86 + rng() * 16},${34 + rng() * 14}%,${17 + rng() * 15}%)`; g.lineWidth = 3.6; /* yellowing tips, dark glossy leaflets with sky between them */ g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + sd * w * 0.5, y - w * 0.3, 128 + sd * w, y - w * 0.55); g.stroke(); }
  }
});
// golpata: separate drooping leaflets along the rib, with real gaps between them (it read as a banana leaf)
const texGolpata = TOUCH ? golLo : (golLo.dispose(), canvasTex(512, g => { const r = rngOf(733); g.strokeStyle = '#8a8a4a'; g.lineCap = 'round'; g.lineWidth = 8; g.beginPath(); g.moveTo(256, 512); g.lineTo(256, 10); g.stroke();
  for (let k = 0; k < 25; k++) { const t = k / 24, y = 492 - t * 480, w = 240 * Math.pow(Math.sin(Math.min(1, t * 0.86 + 0.16) * Math.PI), 0.55) * (0.85 + r() * 0.2); for (const sd of [-1, 1]) { if (r() < 0.06) continue; const dry = r() < 0.08, h = dry ? 44 + r() * 10 : 74 + r() * 20, l = dry ? 30 + r() * 10 : 15 + r() * 13, up = w * (0.32 + r() * 0.2), x1 = 256 + sd * w, y1 = y - up, hw = 17 - t * 5; // wide enough that the leaflets survive the small mips seen from the river
     
      g.fillStyle = `hsl(${h},${26 + r() * 14}%,${l}%)`; g.beginPath(); g.moveTo(256, y + hw * 0.6); g.quadraticCurveTo(256 + sd * w * 0.5, y - up * 0.75 - hw, x1, y1); g.quadraticCurveTo(256 + sd * w * 0.5, y - up * 0.75 + hw, 256, y + hw * 0.6); g.fill(); g.strokeStyle = `hsla(${h},30%,${l + 14}%,.8)`; g.lineWidth = 1; g.beginPath(); g.moveTo(256, y); g.quadraticCurveTo(256 + sd * w * 0.5, y - up * 0.75, x1, y1); g.stroke(); } } }));
function foliageMat(map, sway, trans, vol = false, near = 0) {
  const m = new THREE.MeshLambertMaterial({map, alphaTest:TOUCH ? 0.5 : 0.38, side:THREE.DoubleSide}); if (!TOUCH) m.alphaToCoverage = true; m.defines = {}; if (vol) m.defines.VOL = ''; if (near) m.defines.NEAR = near;
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = U.time; sh.uniforms.uSunV = U.sunView; sh.uniforms.uSunC = U.sunC; sh.uniforms.uNearR = U.nearR;
    sh.vertexShader = 'uniform float uTime;\n#ifdef NEAR\nvarying vec3 vNW;\n#endif\n#ifdef VOL\nattribute vec4 aN; varying float vIn;\n#endif\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 iw = modelMatrix * instanceMatrix * vec4(0.,0.,0.,1.);
      float k = (position.y + .5) * ${sway.toFixed(3)};
      transformed.x += sin(uTime*1.7 + iw.x*.35 + iw.z*.27) * k;
      transformed.z += cos(uTime*1.3 + iw.x*.21 - iw.z*.3) * k * .7;
      #ifdef NEAR
      vNW = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;
      #endif`).replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
      #ifdef VOL
      transformedNormal = normalize(mix(normalize(mat3(viewMatrix) * mat3(modelMatrix) * aN.xyz), normalize(mat3(viewMatrix) * vec3(0.,1.,0.)), .22)); vIn = aN.w;
      #if defined(NEAR) && NEAR == 2
      { vec3 ln = normalize(mat3(viewMatrix) * mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal); transformedNormal = normalize(transformedNormal + ln * .7 * sign(dot(ln, transformedNormal) + .0001)); } // each leaf catches the light on its own
      #endif
      #else
      transformedNormal = normalize(mix(transformedNormal, normalize(mat3(viewMatrix) * vec3(0.,1.,0.)), .75));
      #endif`);
    sh.fragmentShader = 'uniform vec3 uSunV; uniform vec3 uSunC; uniform float uNearR;\n#ifdef NEAR\nvarying vec3 vNW;\n#endif\n#ifdef VOL\nvarying float vIn;\n#endif\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      #ifdef NEAR
      { float nd = distance(vNW, cameraPosition) - uNearR, hz = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) * 4. - 4.;
      #if NEAR == 1
      if (nd < hz) discard;
      #else
      if (nd >= hz) discard;
      #endif
      }
      #endif
      #ifdef VOL
      diffuseColor.rgb *= mix(.55, 1.0, smoothstep(.1, .95, vIn));
      #endif`).replace('#include <normal_fragment_begin>', `float faceDirection = gl_FrontFacing ? 1.0 : -1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb * uSunC * ${trans.toFixed(2)} * pow(max(dot(normalize(-vViewPosition), uSunV), 0.), 5.);`);
  };
  return m;
}
const depthMat = map => new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking, map, alphaTest:0.5});
// placement: every 2 m map cell in the tile, binned by distance to the bank (1 m bins)
const BIN0 = -14, NB = 180, bins = Array.from({length:NB}, () => []);
// open ground where people live: no trees or roots at Modhu Bazar's ghat (map 395,119) or right at the moual's jetty (map -271,-215)
// Dec 20 (Shawon): the game starts on foot in the forest; the majhi's boat is tied at the nearest bank to the start (TIE),
// and a little clearing is kept there so he can walk down to it
const TIE = TILE ? null : (() => { for (const strict of [true, false]) for (let r = 2; r < 90; r += 1.5) for (let k = 0; k < 48; k++) { const a = k / 48 * 6.283, x = SX + Math.sin(a) * r, z = SZ + Math.cos(a) * r, d = bankD(x, z); if (d > -2.6 && d < -1.1 && inTile(x, z)) { const [nx, nz] = bankN(x, z); if (!strict || hullClear(x, z, Math.atan2(-nz, nx))) return { x, z, nx, nz }; } } return null; })();
// Dec 21 (Shawon): the walk to the boat was too short; the majhi now starts about 25-35 m inland, on a cleared footpath
const FOOT0 = TIE ? (() => { let best = null, near = null; for (let r = 3; r < 40; r += 0.5) { const x = TIE.x + TIE.nx * r, z = TIE.z + TIE.nz * r, d = bankD(x, z); if (d < 1.5 && r > 6) break; if (!near && d > 5.2) near = { x, z, r }; if (d > 4 && r >= 22) { best = { x, z, r }; if (r >= 32) break; } } return best || near; })() : null;
const SHOPS = (() => { const c = [], keep = [[395 - OX, 119 - OZ], [-227 - OX, 305 - OZ], [SX, SZ]];
  for (let gz = 6; gz < MAP.N - 6; gz += 5) for (let gx = 6; gx < MAP.N - 6; gx += 5) { const x = gx * MAP.cell - MAP.half - OX, z = gz * MAP.cell - MAP.half - OZ, d = bankD(x, z); if (d > 1.0 && d < 2.6 && inTile(x, z) && Math.abs(x) < TW - 60 && Math.abs(z) < TH - 60) { const hw = MAP.hwAt(x + OX, z + OZ); if (hw > 14 && hw < 60) c.push([x, z]); } }
  const out = []; let seeds = [[SX, SZ]]; for (let k = 0; k < 3; k++) { let best = null, bd = -Infinity; for (const [x, z] of c) { if (keep.some(([a, b]) => Math.hypot(a - x, b - z) < 120)) continue; const dm = Math.min(...seeds.map(([a, b]) => Math.hypot(a - x, b - z)), ...out.map(o => Math.hypot(o.x - x, o.z - z))); const sc = k === 0 ? -Math.abs(dm - 260) : dm; if (sc > bd) { bd = sc; best = [x, z]; } } if (!best) break; const [nx, nz] = bankN(best[0], best[1]); out.push({ x: best[0], z: best[1], nx, nz }); } return out; })();
// clearings at the fuel shops and the Mission 2-4 sites (bawali ghat, wood khal landing, forest camp, jele camp)
const SITES = [[330, 126, 12], [300, -318, 9], [-540, 420, 16], [60, 850, 16], [23, 149, 10], [767, -157, 13], [307, 131, 9], [61, 346, 5], [700, -740, 8], [-752, 350, 8], [-665, 366, 13], [-94, 1160, 15] /* the landing of Mission 15 */, [-328, -200, 12] /* the landing of Mission 20 */, ...R16_CLEAR /* the crowd's places at the boat race (Mission 16) */]; // last three: the deer trap and the grazing deer (Mission 3);: the pirates' landing (Mission 7)
const VILC = [[-716, 126, 15, 14], [-716, 140, 15, 12], [-716, 154, 15, 14], [-716, 126, 15, 30], [-716, 140, 15, 30], [-716, 154, 15, 30], [-716, 129, 13, 44], [-716, 144, 14, 46], [-868, 136, 8, 4]]; // the village of Mission 13 and the far bank where the tiger is set down
const CLEAR = [...SHOPS.map(S => [S.x + S.nx * 4, S.z + S.nz * 4, 9]), ...SITES.map(([x, z, r]) => { let px = x - OX, pz = z - OZ; for (let k = 0; k < 120 && bankD(px, pz) < 2; k++) { const [nx, nz] = bankN(px, pz); px += nx * 0.5; pz += nz * 0.5; } return [px, pz, r]; }), [395 - OX, 119 - OZ, 22], [-227 - OX, 305 - OZ, 18] /* Mission 1 jetty: wider so no tree stands behind or in front of a face in the opening talk */, ...(TOUCH ? VILC.map(([x, z, r, into]) => { let px = x - OX, pz = z - OZ; for (let k = 0; k < 160 && bankD(px, pz) < 2 + into; k++) { const [nx, nz] = bankN(px, pz); px += nx * 0.5; pz += nz * 0.5; } return [px, pz, r]; }) : []), [740 - OX, -752 - OZ, 17], [722 - OX, -746 - OZ, 8], [712 - OX, -743 - OZ, 6], /* Mission 7: the pirates' feast clearing and the path up from their landing */ ...(TIE ? [[TIE.x + TIE.nx * 5, TIE.z + TIE.nz * 5, 6.5]] : []),
  ...(FOOT0 ? Array.from({ length: Math.ceil((FOOT0.r + 4) / 3) }, (_, i) => { const r = 6 + i * 3, w = Math.sin(r * 0.35) * 1.2; return [TIE.x + TIE.nx * r - TIE.nz * w, TIE.z + TIE.nz * r + TIE.nx * w, r > FOOT0.r - 3 ? 5 : 3.2]; }) : [])];
await built('plants');
for (let gz = 0; gz < MAP.N; gz++) for (let gx = 0; gx < MAP.N; gx++) {
  const x = gx * MAP.cell - MAP.half + 1 - OX, z = gz * MAP.cell - MAP.half + 1 - OZ;
  if (!inOld(x, z) || CLEAR.some(([cx, cz, r]) => (x - cx) * (x - cx) + (z - cz) * (z - cz) < r * r) || meadowK(x, z) > 0.35 * (0.6 + 0.8 * hash(gx, gz))) continue; const b = Math.floor(bankD(x, z) - BIN0); if (b >= 0 && b < NB) bins[b].push(x, z);
}
let BIN = bins; const place = (dMin, dMax, pw) => {
  let b = Math.max(0, Math.min(NB - 1, Math.floor(dMin + Math.pow(rng(), pw) * (dMax - dMin) - BIN0)));
  for (let k = 0; k < NB && !BIN[b].length; k++) b = (b + 1) % NB;
  const a = BIN[b], j = Math.floor(rng() * a.length / 2) * 2, x = a[j] + (rng() - 0.5) * 2, z = a[j + 1] + (rng() - 0.5) * 2, [nx, nz] = bankN(x, z);
  return {x, z, d:bankD(x, z), nx, nz, y:height(x, z)};
};
// a random open-water point within R of (x0,z0)
const waterNear = (x0, z0, R, minDepth = -2.5) => { for (let k = 0; k < 40; k++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * R, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r; if (bankD(x, z) < minDepth) return [x, z]; } return null; };

// species lists
const shrubs = [], keora = [], sundari = [], garjan = [], palms = [], knees = [], hyac = [], snags = [];
const golWall = (x, z) => vnoise(x * 0.018 + 3.1, z * 0.018 + 3.7) > 0.5;
// bank species in patches: baen / gewa / goran zones that change every 20-40 m
const bankSp = (x, z) => { const n = vnoise(x * 0.035 + 13, z * 0.035 + 5.5) + (rng() - 0.5) * 0.28; return n < 0.38 ? 0 : n < 0.62 ? 1 : 2; };
for (let i = 0; i < NK(9000) && shrubs.length < NK(6800); i++) { const p = place(1.4, 14, 1.6); if (p.d < 5 && golWall(p.x, p.z)) continue; p.sp = bankSp(p.x, p.z); shrubs.push(p); }
for (let i = 0; i < NK(240); i++) keora.push(place(1, 12, 1.3));
// inner forest: mostly sundari, with gewa and baen trees mixed in
for (let i = 0; i < NK(18000) && sundari.length < NK(3400); i++) { const p = place(5, 150, 1.5); if (p.d > 50 && rng() < 0.6) continue; const n = vnoise(p.z * 0.02 + p.x * 0.013 + 7, p.d * 0.05); p.sp = n < 0.22 ? 1 : n > 0.8 ? 0 : 3; sundari.push(p); }
for (let i = 0; i < NK(800); i++) garjan.push(place(-0.6, 4, 1));
for (let i = 0; i < NK(180); i++) snags.push(place(1, 40, 1.4));
// Dec 21 (Shawon: forest detail): saplings 1.5-4 m fill the empty band between the mud and the crowns
const saps = []; for (let i = 0; i < NK(2600); i++) { const p = place(4, 120, 1.4), n = vnoise(p.z * 0.02 + p.x * 0.013 + 7, p.d * 0.05); p.sp = n < 0.22 ? 1 : n > 0.8 ? 0 : 3; saps.push(p); }
for (let i = 0; i < NK(6000) && palms.length < NK(1500); i++) { const p = place(0.1, 1.9, 1); if (golWall(p.x, p.z)) palms.push(p); } // golpata walls line whole stretches of bank
for (let i = 0; i < NK(260); i++) palms.push(place(0, 3, 1));
for (let i = 0; i < NK(26000); i++) knees.push(place(-2.6, 2.6, 1));
for (let i = 0; i < NK(6000); i++) knees.push(place(2.6, 10, 1));
for (let i = 0; i < NK(520); i++) { const p = place(-6, -0.6, 0.5); hyac.push(Math.hypot(p.x + OX - 399.3, p.z + OZ - 810.5) < 5.5 ? [p.x + 3, p.z + 8] /* not through the floor of Sona Mia's empty boat (Mission 17) */ : [p.x, p.z]); }
const under = []; for (let i = 0; i < NK(15000); i++) { const p = place(2.2, 120, 1.25); const kind = p.d < 9 || vnoise(p.x * 0.03 + 21, p.z * 0.03 + 4) > 0.62 ? 1 : 0; if (kind === 1 && rng() < 0.45) continue; under.push([p.x, p.y, p.z, kind]); } // undergrowth: ferns everywhere under the canopy, hental clumps by the banks and in patches

const underS = []; // the same planting for the south, added after the old lists. The new forest grows its own trees: it only needs the roots, palms and stilt roots
{ const S = Array.from({ length: NB }, () => []); let nb = 0, ni = 0, ob = 0, oi = 0; for (let gz = MAP.N - 4; gz < MAP.NZ; gz++) for (let gx = 0; gx < MAP.N; gx++) { const x = gx * MAP.cell - MAP.half + 1, z = gz * MAP.cell - MAP.half + 1; if (!inTile(x, z) || inOld(x, z) || beachK(x, z) > 0.05) continue; const b = Math.floor(bankD(x, z) - BIN0); if (b >= 0 && b < NB) S[b].push(x, z); }
  for (let b = 0; b < NB; b++) if (b + BIN0 >= -2 && b + BIN0 < 14) { nb += S[b].length; ob += bins[b].length; } else if (b + BIN0 >= 14) { ni += S[b].length; oi += bins[b].length; }
  const kb = nb / ob, ki = ni / oi, SB = n => Math.round(NK(n) * kb), SI = n => Math.round(NK(n) * ki), put = (L, p) => { p.s = 1; L.push(p); }; BIN = S; south(true);
  if (!NEWF) { for (let i = 0; i < SB(6800); i++) { const p = place(1.4, 14, 1.6); if (p.d < 5 && golWall(p.x, p.z)) continue; p.sp = bankSp(p.x, p.z); put(shrubs, p); }
    for (let i = 0; i < SB(240); i++) put(keora, place(1, 12, 1.3));
    for (let i = 0; i < SI(3400); i++) { const p = place(5, 150, 1.5), n = vnoise(p.z * 0.02 + p.x * 0.013 + 7, p.d * 0.05); p.sp = n < 0.22 ? 1 : n > 0.8 ? 0 : 3; put(sundari, p); }
    for (let i = 0; i < SI(2600); i++) { const p = place(4, 120, 1.4), n = vnoise(p.z * 0.02 + p.x * 0.013 + 7, p.d * 0.05); p.sp = n < 0.22 ? 1 : n > 0.8 ? 0 : 3; put(saps, p); } }
  for (let i = 0; i < SB(800); i++) put(garjan, place(-0.6, 4, 1));
  for (let i = 0; i < SB(180); i++) put(snags, place(1, 40, 1.4));
  for (let i = 0; i < SB(3000); i++) { const p = place(0.1, 1.9, 1); if (golWall(p.x, p.z)) put(palms, p); }
  const deepB = p => p.d > -2.6; for (let i = 0; i < SB(26000); i++) { const p = place(-2.6, 2.6, 1); if (deepB(p)) put(knees, p); }
  for (let i = 0; i < SB(6000); i++) put(knees, place(2.6, 10, 1));
  for (let i = 0; i < SI(9000); i++) { const p = place(2.2, 120, 1.25), kind = p.d < 9 || vnoise(p.x * 0.03 + 21, p.z * 0.03 + 4) > 0.62 ? 1 : 0; if (kind === 1 && rng() < 0.45) continue; underS.push([p.x, p.y, p.z, kind]); }
  BIN = bins; south(false); }
// a list that holds both throws each half with its own dice
// Jan 2: no tree through the Chairman's jetty and the boat tied beside it (Mission 3), nor through the big boat where the mother comes aboard (Mission 2)
for (const [x, z, r] of [[-716, 140, 10], [-727.5, 141, 7], [453, 827, 8], [465, 821, 8]]) for (const L of [garjan, shrubs, keora, snags, palms]) for (let i = L.length - 1; i >= 0; i--) if (Math.hypot(L[i].x + OX - x, L[i].z + OZ - z) < r) L.splice(i, 1);
for (const [x, z, r] of [[126.6, 799.6, 5], [130.2, 796.1, 5.5], [133.7, 792.6, 5.5], [137.3, 789.1, 5.5], [140.5, 786, 5.5]]) for (const L of [garjan, shrubs, keora, sundari, snags, saps, palms]) for (let i = L.length - 1; i >= 0; i--) if (Math.hypot(L[i].x + OX - x, L[i].z + OZ - z) < r) L.splice(i, 1); // nor through its roof where the four singers wait (Mission 2, seen on the iMac)
const twoDice = L => { L.forEach = function (f) { for (let i = 0; i < this.length; i++) { south(this[i].s); f(this[i], i); } south(false); }; return L; }; [shrubs, garjan, keora, sundari, snags, saps, palms].forEach(twoDice);

const lam = o => new THREE.MeshLambertMaterial(Object.assign({color:0xffffff}, o));
// tide stain: wood below the high-tide line is darker and wet, the lowest part is coated in grey mud
const stain = (m, ao = 0) => { m.onBeforeCompile = sh => {
  sh.vertexShader = 'varying vec3 vWQ; varying float vLY;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    vec4 wq = vec4(transformed, 1.);
    #ifdef USE_INSTANCING
    wq = instanceMatrix * wq;
    #endif
    vWQ = (modelMatrix * wq).xyz; vLY = position.y;`);
  sh.fragmentShader = 'varying vec3 vWQ; varying float vLY;\n' + sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_NOISE).replace('#include <color_fragment>', `#include <color_fragment>
    float n1 = noise(vWQ.xz * 3.1 + vWQ.y * 2.3), n2 = noise(vWQ.xz * 11. + vWQ.y * 9.);
    float wy = vWQ.y + (n1 - .5) * .25 + (n2 - .5) * .1;
    float wet = 1. - smoothstep(.55, .9, wy), mudc = 1. - smoothstep(-.55, .05, wy + (n2 - .5) * .25);
    float alg = wet * (1. - mudc) * smoothstep(.45, .75, n1);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.7, .71, .66), wet * .8);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.72, .86, .6) + vec3(.0, .015, 0.), alg * .7);
    vec3 mudCol = mix(vec3(.33, .31, .27), vec3(.45, .42, .37), n2);
    diffuseColor.rgb = mix(diffuseColor.rgb, mudCol, mudc * .92);
    diffuseColor.rgb *= ${ao ? 'mix(.42, 1., smoothstep(-.3, .9, vLY)) * (.85 + .3 * n2)' : '1.'};`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
    roughnessFactor = mix(roughnessFactor, .45, mudc * .8 + wet * .3);`);
}; return m; };
// bark: fibres along the root, pale lenticels, cracks and lichen blotches (grey-scale, tinted by vertex colour)
const barkTex = canvasTex(256, g => {
  g.fillStyle = '#c8c2b8'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 520; i++) { const y = rng() * 256, x = rng() * 256, l = 20 + rng() * 80; g.strokeStyle = `rgba(${rng() < 0.5 ? '60,48,40' : '235,228,215'},${0.12 + rng() * 0.22})`; g.lineWidth = 1 + rng() * 3; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + (rng() - 0.5) * 6, x + l * 0.6, y + (rng() - 0.5) * 6, x + l, y + (rng() - 0.5) * 4); g.stroke(); }
  for (let i = 0; i < 60; i++) { const x = rng() * 256, y = rng() * 256; g.strokeStyle = 'rgba(40,30,25,.55)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rng() - 0.5) * 4, y + 6 + rng() * 14); g.stroke(); }
  for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(245,238,220,.55)'; g.beginPath(); g.ellipse(rng() * 256, rng() * 256, 3 + rng() * 3, 1 + rng(), 0, 0, 6.28); g.fill(); }
  for (let i = 0; i < 26; i++) { const x = rng() * 256, y = rng() * 256, r = 6 + rng() * 18; for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(${215 + rng() * 25},${220 + rng() * 20},${200 + rng() * 15},${0.25 + rng() * 0.3})`; g.beginPath(); g.arc(x + (rng() - 0.5) * r, y + (rng() - 0.5) * r * 0.6, r * (0.2 + rng() * 0.35), 0, 6.28); g.fill(); } }
});
barkTex.wrapS = barkTex.wrapT = THREE.RepeatWrapping; barkTex.repeat.set(6, 1); barkTex.anisotropy = 4;
const barkTrunk = barkTex.clone(); barkTrunk.center.set(0.5, 0.5); barkTrunk.rotation = Math.PI / 2; barkTrunk.repeat.set(3, 2);
const barkStem = barkTex.clone(); barkStem.repeat.set(3, 1);
const barkPhoto = rptTex('tex/bark.jpg'), barkPhotoN = rptTex('tex/barkN.jpg', 0, false); barkPhoto.repeat.set(2, 3); barkPhotoN.repeat.set(2, 3); // Poly Haven bark_willow (CC0), greyscale so the per-tree tint stays
// tube with a radius that tapers from r0 to r1 along the curve
const taperTube = (curve, segs, r0, r1, rad, knob = 0) => { const ph = rng() * 6;
  const g = new THREE.TubeGeometry(curve, segs, 1, rad, false), pos = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) { curve.getPointAt(i / segs, c); const r = (r0 + (r1 - r0) * Math.pow(i / segs, 0.8)) * (1 + 0.5 * Math.exp(-i / segs * 14)) * (1 + knob * Math.sin(i * 1.9 + ph) * Math.sin(i * 0.7 + ph * 2)); for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c); pos.setXYZ(k, v.x, v.y, v.z); } }
  return g;
};
const paint = (g, col, patch) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), c1 = new THREE.Color(col), c2 = new THREE.Color(patch); const seg = Math.floor(rng() * 6); for (let k = 0; k < n; k++) { const ring = Math.floor(k / 6), t = vnoise(ring * 0.35 + seg * 7, (k % 6) * 0.5 + seg) ; const c = c1.clone().lerp(c2, smoothstep01(t, 0.6, 0.85) * 0.8); a[k * 3] = c.r; a[k * 3 + 1] = c.g; a[k * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const smoothstep01 = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const card = new THREE.PlaneGeometry(1, 1);
window._barkOf = () => trunks.material; // mission.js: which meshes are tree trunks (close-ups dodge them)
const nTrunks = keora.length + sundari.length + garjan.length + snags.length + saps.length;
const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.24, 1, 12, 3).translate(0, 0.5, 0), stain(new THREE.MeshStandardMaterial({map:barkPhoto, normalMap:barkPhotoN, normalScale:new THREE.Vector2(1.7, 1.7), color:new THREE.Color(1 / 0.219 * 1.2, 1 / 0.219 * 1.16, 1 / 0.219 * 1.1), roughness:0.92})), nTrunks);
let ti = 0;
const trunk = (x, y, z, h, r, lean, dir, col = '#5e554b') => { tc.set(col).offsetHSL(0, 0, (rng() - 0.5) * 0.08); trunks.setColorAt(ti, tc); dummy.position.set(x, y, z); dummy.rotation.set(Math.sin(dir) * lean, 0, Math.cos(dir) * lean); dummy.scale.set(r, h, r); dummy.updateMatrix(); trunks.setMatrixAt(ti++, dummy.matrix); TA[0] = x; TA[1] = y; TA[2] = z; TA[3] = Math.sin(dir) * lean; TA[4] = Math.cos(dir) * lean; };
// Dec 22 (Shawon: 'trees are horrible'): branches and crowns used to start on the straight-up line, so on a leaning trunk they floated beside it. ax(t) = the point t metres up the last trunk's own (leaning) axis
const TA = [0, 0, 0, 0, 0], ax = t => [TA[0] - t * Math.sin(TA[4]), TA[1] + t * Math.cos(TA[4]) * Math.cos(TA[3]), TA[2] + t * Math.cos(TA[4]) * Math.sin(TA[3])];
// Dec 20 (Shawon: "the forest still feels not well created"): crowns are no longer a few big cards round one centre (lollipops).
// Each crown is 3-5 lumps of smaller cards with sky between them, and every card carries the direction out from the crown
// centre (aN) so the shader lights a crown as a volume: sunlit side, shaded side, dark inside.
let LUMP = null;
const cardsFor = (mesh, start, cx_, cy_, cz_, R, Ry, n, sMin, sMax, col, vertical) => {
  const aN = mesh.userData.aN, lumps = vertical ? 1 : 3 + Math.floor(rng() * 3), Lc = [];
  for (let q = 0; q < lumps; q++) { const a = rng() * 6.28, r = vertical ? 0 : (0.22 + rng() * 0.45) * R, dy = vertical ? 0 : (rng() - 0.3) * Ry * 0.9;
    if (LUMP) { const t = LUMP[(q + LUMP.o) % LUMP.length]; Lc.push([t[0] + Math.cos(a) * r * 0.25, t[1] + dy * 0.2 + R * 0.12, t[2] + Math.sin(a) * r * 0.25]); } // Dec 22: leaves grow on the branch tips of the 3D trunk
    else Lc.push([cx_ + Math.cos(a) * r, cy_ + dy, cz_ + Math.sin(a) * r]); }
  if (mesh.userData.dead) { for (let i = n * (vertical ? 9 : 10); i > 0; i--) rng(); return; } // same number of throws as the loop below, so the rest of the world is planted exactly as before
  for (let k = 0; k < n; k++) {
    const c = Lc[k % lumps], a = rng() * 6.28, lr = vertical ? R : R * (0.55 + rng() * 0.25), rr = Math.sqrt(rng()) * lr * (LUMP ? 0.5 : 1); // on a 3D frame the leaves stay close round their branch tip
    dummy.position.set(c[0] + Math.cos(a) * rr, c[1] + (rng() - 0.4) * (vertical ? Ry : Ry * 0.7) * (LUMP ? 0.45 : 1), c[2] + Math.sin(a) * rr);
    if (aN) { let nx = dummy.position.x - cx_, ny = (dummy.position.y - cy_) * 1.2 + R * 0.12, nz = dummy.position.z - cz_; const l = Math.hypot(nx, ny, nz) || 1; aN[(start + k) * 4] = nx / l; aN[(start + k) * 4 + 1] = ny / l; aN[(start + k) * 4 + 2] = nz / l; aN[(start + k) * 4 + 3] = Math.min(1, l / (R * 1.1)); }
    dummy.rotation.set(vertical ? (rng() - 0.5) * 0.3 : (rng() - 0.5) * 1.2, rng() * 6.28, (rng() - 0.5) * (vertical ? 0.2 : 0.6), 'YXZ');
    const s = (sMin + rng() * (sMax - sMin)) * (LUMP ? 0.72 : 1); dummy.scale.set(s, s, s); dummy.updateMatrix(); mesh.setMatrixAt(start + k, dummy.matrix);
    tc.set(col).offsetHSL((rng() - 0.5) * 0.02, 0, (rng() - 0.5) * 0.06 + (dummy.position.y - cy_) * 0.012); mesh.setColorAt(start + k, tc);
  }
};
// one instanced card mesh per species; crowns are appended and count trimmed at the end
const leafSet = (tex, sway, trans, max, vol = true) => { const cap = max; if (NEWF) max = 1; /* the new forest never draws these cards: keep the count and the dice, skip the 300 MB of arrays and the matrix work (Dec 23 diagnosis) */ const near = vol && !TOUCH ? 1 : 0; const g = card.clone(), aN = vol ? new Float32Array(max * 4) : null; if (vol) g.setAttribute('aN', new THREE.InstancedBufferAttribute(aN, 4)); const mesh = new THREE.InstancedMesh(g, foliageMat(tex, sway, trans, vol, near), max); mesh.userData.aN = aN; mesh.userData.dead = NEWF; return { mesh, i:0, aN, tex, sway, trans, cap }; };
const crown = (L, x, y, z, R, Ry, n, sMin, sMax, col, vert = false) => { if (!vert && L.aN) { n = Math.round(n * 1.7); sMin *= 0.86; sMax *= 0.86; } n = Math.min(n, L.cap - L.i); if (n <= 0) return; cardsFor(L.mesh, L.i, x, y, z, R, Ry, n, sMin, sMax, col, vert); L.i += n; };
const BAEN = leafSet(texBaen, 0.06, 0.9, NK(160000)), GEWA = leafSet(texGewa, 0.08, 0.8, NK(160000)), GORAN = leafSet(texGoran, 0.06, 0.7, NK(140000)), SUND = leafSet(texSundari, 0.07, 0.75, NK(115000)), SNAG = leafSet(texSnag, 0.03, 0.1, NK(5000), false);
const SPECIES = [BAEN, GEWA, GORAN, SUND];
const TINT = [['#eef0e6', '#e2e6da', '#f6f4ea'], ['#f2efdc', '#e6e8d0', '#fbf3dc'], ['#f0f2d8', '#e4ead0', '#f8f6dc'], ['#e8ecdf', '#dde4d6', '#f0f0e4']];
const tint = (sp, i) => TINT[sp][i % 3];
// pale grey branches and stems: a curving tube, scaled per use
const branchCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.12, 0.6, 0), new THREE.Vector3(0.5, 1, 0));
const branchM = new THREE.InstancedMesh((() => { const g = new THREE.TubeGeometry(branchCurve, 6, 1, 6, false), pos = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3(); for (let i = 0; i <= 6; i++) { branchCurve.getPointAt(i / 6, c); const r = 0.03 - 0.022 * Math.pow(i / 6, 0.8); for (let j = 0; j <= 6; j++) { const k = i * 7 + j; v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c); pos.setXYZ(k, v.x, v.y, v.z); } } g.computeVertexNormals(); return g; })(), stain(new THREE.MeshStandardMaterial({map:barkStem, roughness:0.95})), NK(52000)); // tapered: thick where it leaves the stem, a twig at the tip
let bi = 0;
const branch = (x, y, z, len, yaw, tilt, col = '#8c877d', th = 1) => { if (bi >= NK(52000)) return; dummy.position.set(x, y, z); dummy.rotation.set(0, yaw, -tilt); dummy.scale.set(len, len, len * th); dummy.updateMatrix(); branchM.setMatrixAt(bi, dummy.matrix); tc.set(col).offsetHSL(0, 0, (rng() - 0.5) * 0.1); branchM.setColorAt(bi++, tc); };


// Dec 22 (Shawon: 'trees are horrible ... how can we have much better render?'): sundari, gewa and baen trees near and far get a real 3D frame:
// the trunk flares at the mud, splits into 3-4 limbs, the limbs fork into twigs, and side branches come off lower down. The leaf clusters
// then sit on those tips (LUMP), so a crown hangs on its branches instead of a ball of cards on a bare pole. 10 shapes, built with their own
// random generator so the shared one (and so the whole planted world) stays exactly as it was. Phones keep the old light trunks.
const SKEL = !TOUCH, SV = 10, skelMeshes = [];
const SKD = { sy: [0.5, 0.62], n: 3, reach: [0.14, 0.27], rise: [0.24, 0.4], twigs: 2, side: 2, r0: 0.026, r1: 0.015, flare: 0.9, droop: 0 };
const skelShape = (seed, K = SKD) => { const r = rngOf(seed * 7919 + 17), U = a => a[0] + r() * (a[1] - a[0]), parts = [], tips = [], twig = [], side = [], V = (x, y, z) => new THREE.Vector3(x, y, z);
  const tube = (pts, segs, rad, r0, r1, flare = 0) => { const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), g = new THREE.TubeGeometry(c, segs, 1, rad, false), pos = g.attributes.position, uv = g.attributes.uv, cp = new THREE.Vector3(), v = new THREE.Vector3(), L = c.getLength();
    for (let i = 0; i <= segs; i++) { const f = i / segs; c.getPointAt(f, cp); const rr = (r0 + (r1 - r0) * Math.pow(f, 0.85)) * (1 + flare * Math.exp(-f * 10)); for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; v.fromBufferAttribute(pos, k).sub(cp).multiplyScalar(rr).add(cp); pos.setXYZ(k, v.x, v.y, v.z); uv.setXY(k, j / rad, f * L * 6); } }
    parts.push(g); return c; };
  const sy = U(K.sy), bx = (r() - 0.5) * 0.05, bz = (r() - 0.5) * 0.05, top = V(bx, sy, bz);
  tube([V(0, -0.04, 0), V(bx * 0.3 + (r() - 0.5) * 0.02, sy * 0.45, bz * 0.3 + (r() - 0.5) * 0.02), top], 7, 7, K.r0, K.r1, K.flare);
  const n = K.n + (r() < 0.5 ? 1 : 0), a0 = r() * 6.28;
  for (let q = 0; q < n; q++) { const a = a0 + q / n * 6.28 + (r() - 0.5) * 0.7, reach = U(K.reach), rise = U(K.rise), dx = Math.cos(a), dz = Math.sin(a);
    const tip = V(top.x + dx * reach, sy + rise, top.z + dz * reach), mid = V(top.x + dx * reach * 0.38, sy + rise * 0.55, top.z + dz * reach * 0.38);
    const c = tube([top.clone().add(V(0, -0.02, 0)), mid, tip], 5, 5, K.r1 * 0.8, K.r1 * 0.27); tips.push([tip.x, tip.y, tip.z]);
    for (let w = 0; w < K.twigs; w++) { const f = 0.5 + r() * 0.3, b = c.getPointAt(f), ta = a + (w ? 1 : -1) * (0.5 + r() * 0.6), tl = 0.07 + r() * 0.07;
      const tt = V(b.x + Math.cos(ta) * tl, b.y + tl * (0.5 + r() * 0.5 - K.droop), b.z + Math.sin(ta) * tl); tube([b, b.clone().lerp(tt, 0.5).add(V(0, 0.01, 0)), tt], 3, 4, 0.0055, 0.0018); twig.push([tt.x, tt.y, tt.z]); } }
  tips.push(...twig); // limb tips first, then twig tips: a crown's 3-5 lumps land on different limbs
  for (let q = 0; q < K.side; q++) { const y = 0.3 + r() * 0.17, a = a0 + 1 + q * 3.1 + (r() - 0.5), l = 0.1 + r() * 0.08, b = V(bx * y / sy, y, bz * y / sy), tt = V(b.x + Math.cos(a) * l, y + l * 0.55, b.z + Math.sin(a) * l);
    tube([b, V(b.x + Math.cos(a) * l * 0.5, y + l * 0.15, b.z + Math.sin(a) * l * 0.5), tt], 4, 4, 0.0075, 0.0025); side.push([tt.x, tt.y, tt.z]); }
  const g = mergeGeometries(parts); parts.forEach(p => p.dispose()); return { g, tips, side }; };
// a set = SV shapes of one kind, one InstancedMesh each
const skelSet = (K, seed0, max) => { if (!SKEL) return null; const S = [], M = []; for (let v = 0; v < SV; v++) { S.push(skelShape(seed0 + v, K)); const m = new THREE.InstancedMesh(S[v].g, trunks.material, Math.ceil(max / SV) + 2); m.count = 0; M.push(m); skelMeshes.push(m); } return { S, M }; };
const SK_SUND = skelSet(SKD, 1, NK(3400));
const SK_KEORA = skelSet({ sy: [0.62, 0.74], n: 3, reach: [0.1, 0.18], rise: [0.16, 0.26], twigs: 2, side: 1, r0: 0.02, r1: 0.011, flare: 0.7, droop: 0.9 }, 101, keora.length); // tall, thin, twigs hang down
const SK_GARJ = skelSet({ sy: [0.42, 0.52], n: 4, reach: [0.18, 0.27], rise: [0.22, 0.34], twigs: 2, side: 1, r0: 0.032, r1: 0.02, flare: 0, droop: 0 }, 201, garjan.length); // short, wide, on its stilt roots
const SK_SNAG = skelSet({ sy: [0.5, 0.75], n: 2, reach: [0.08, 0.17], rise: [0.1, 0.3], twigs: 1, side: 1, r0: 0.024, r1: 0.013, flare: 0.5, droop: 0.4 }, 301, snags.length); // dead: few broken limbs
const skelM = new THREE.Matrix4(), skelP = new THREE.Vector3();
// one sundari frame: same rng use as trunk() (one call, the bark tint); returns the world tips for the leaves
const skelTree = (set, i, x, y, z, h, lean, dir, col) => { tc.set(col).offsetHSL(0, 0, (rng() - 0.5) * 0.08); const v = i % SV, m = set.M[v], S = set.S[v];
  dummy.position.set(x, y, z); dummy.rotation.set(Math.sin(dir) * lean, (i * 2.399) % 6.283, Math.cos(dir) * lean); dummy.scale.set(h, h, h); dummy.updateMatrix(); skelM.copy(dummy.matrix);
  m.setMatrixAt(m.count, skelM); m.setColorAt(m.count++, tc);
  const W = a => a.map(t => { skelP.set(t[0], t[1], t[2]).applyMatrix4(skelM); return [skelP.x, skelP.y, skelP.z]; }); const T = W(S.tips), Sd = W(S.side); T.o = 0; Sd.o = i % 2; let mx = 0, my = 0, mz = 0; for (const t of T) { mx += t[0]; my += t[1]; mz += t[2]; } return { T, Sd, mid: [mx / T.length, my / T.length, mz / T.length] }; };
await built('roots');
const TIP = new THREE.Vector3(), TEU = new THREE.Euler();
// bank shrubs by species: baen low and spreading, gewa taller and ragged, goran dense and low
shrubs.forEach((p, i) => {
  const sp = p.sp, yb = Math.max(p.y, 1.3), ov = p.d < 4 ? 1 + rng() * 2.2 : 0, x = p.x - p.nx * ov, zo = p.z - p.nz * ov;
  const h = sp === 0 ? 2 + rng() * 3 : sp === 1 ? 3 + rng() * 3 : 1.2 + rng() * 1.3;
  const R = sp === 0 ? 1.8 + rng() * 1.2 : sp === 1 ? 1.1 + rng() * 1.3 : 1.1 + rng() * 0.6;
  const cy = yb + 0.9 + h * 0.5 + (sp === 1 ? 0.6 : 0);
  crown(SPECIES[sp], x + (rng() - 0.5) * (sp === 1 ? 1.4 : 0.4), cy, zo, R, h * (sp === 0 ? 0.45 : 0.6), sp === 0 ? 7 : 6, sp === 0 ? 1.8 : 1.4, sp === 0 ? 3.0 : sp === 1 ? 2.8 : 2.2, tint(sp, i));
  // grey stems visible between mud and the leaf line
  const base = Math.max(p.y, -0.4), top = cy - h * 0.05; // stems run up into the leaves, not stop below them
  for (let k = 0; k < (sp === 2 ? 4 : 3); k++) { // crooked stems: two bent segments each
    const sx0 = x + (rng() - 0.5) * 0.6, sz0 = zo + (rng() - 0.5) * 0.6, L = Math.max(0.6, top - base) * (0.8 + rng() * 0.3), y0 = rng() * 6.28, col = sp === 1 ? '#4f483f' : '#5a5349', t1 = 0.25 + rng() * 0.3;
    branch(sx0, base, sz0, L * 0.55, y0, t1, col, 1.6);
    const E = TIP.set(0.5, 1, 0).applyEuler(TEU.set(0, y0, -t1)).multiplyScalar(L * 0.55);
    branch(sx0 + E.x, base + E.y - 0.03, sz0 + E.z, L * 0.5, y0 + 2 + rng() * 2.2, 0.2 + rng() * 0.4, col, 1.15); }
});
// stilt-root garjan (Rhizophora): many arching prop roots of different heights and reach, tapering,
// branching near the mud, plus a few aerial drop roots; bark red-grey with pale lichen patches
const rootCluster = () => {
  const parts = [], n = 15 + Math.floor(rng() * 9);
  for (let k = 0; k < n; k++) {
    const a = k / n * 6.28 + (rng() - 0.5) * 0.6, dx = Math.cos(a), dz = Math.sin(a), sx = -dz, sz = dx, w = (rng() - 0.5) * 0.5;
    const aerial = rng() < 0.18, h0 = aerial ? 2.3 + rng() * 0.9 : 0.6 + rng() * 1.6, reach = aerial ? 0.8 + rng() * 0.9 : 0.9 + rng() * 1.5 + h0 * 0.35;
    const P = (f, y, l = 0) => new THREE.Vector3(dx * f + sx * l, y, dz * f + sz * l);
    const pts = aerial ? [P(0.15, h0), P(reach * 0.45, h0 + 0.12), P(reach * 0.85, h0 * 0.5, w), P(reach, -0.35, w)]
      : [P(0.12, h0), P(reach * 0.32, h0 + 0.2 + rng() * 0.35, w * 0.3), P(reach * 0.72, h0 * 0.55 + 0.1, w), P(reach, -0.35, w * 1.4)];
    const base0 = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), kp = [];
    for (let j = 0; j <= 7; j++) { const q = base0.getPointAt(j / 7); if (j > 0 && j < 7) q.add(new THREE.Vector3((rng() - 0.5) * 0.12, (rng() - 0.5) * 0.08, (rng() - 0.5) * 0.12).multiplyScalar(reach * (NEWF ? 0.42 : 1))); kp.push(q); }
    const curve = new THREE.CatmullRomCurve3(kp, false, 'centripetal');
    const r0 = (aerial ? 0.04 : 0.065 + rng() * 0.04);
    parts.push(paint(taperTube(curve, NEWF ? 16 : 10, r0, r0 * 0.5, NEWF ? 7 : 5, 0.18), rng() < 0.5 ? '#9a7962' : '#8a6e5b', '#c9c5b5'));
    if (!aerial && rng() < 0.55) { // secondary root forking down from the elbow
      const q = curve.getPointAt(0.55 + rng() * 0.15), l2 = 0.4 + rng() * 0.6, sd = rng() < 0.5 ? -1 : 1;
      const c2 = new THREE.CatmullRomCurve3([q, new THREE.Vector3(q.x + (dx * 0.25 + sx * 0.2 * sd) * l2, q.y * 0.5, q.z + (dz * 0.25 + sz * 0.2 * sd) * l2), new THREE.Vector3(q.x + (dx * 0.5 + sx * 0.4 * sd) * l2, -0.35, q.z + (dz * 0.5 + sz * 0.4 * sd) * l2)], false, 'centripetal');
      parts.push(paint(taperTube(c2, NEWF ? 8 : 5, r0 * 0.6, r0 * 0.35, NEWF ? 5 : 4, 0.15), '#8f7360', '#c9c5b5'));
    }
  }
  return mergeGeometries(parts);
};
const RV = 6, rootMat = stain(new THREE.MeshStandardMaterial(NEWF ? { vertexColors: true, map: barkPhoto, normalMap: barkPhotoN, normalScale: new THREE.Vector2(1.3, 1.3), color: new THREE.Color(5.4, 5.2, 5), roughness: 0.85, metalness: 0 } : {vertexColors:true, map:barkTex, bumpMap:barkTex, bumpScale:2.2, roughness:0.85, metalness:0}), 1);
const rootMeshes = [];
for (let v = 0; v < RV; v++) { const m = new THREE.InstancedMesh(rootCluster(), rootMat, Math.ceil(garjan.length / RV) + 1); m.count = 0; m.userData.range = 230; rootMeshes.push(m); } // Dec 21 diagnosis: stilt roots were 4.3M triangles in view at noon (5K each, drawn to 400 m): lighter tubes, and none past 230 m
garjan.forEach((p, i) => {
  const yb = Math.max(p.y, -0.95), h = 3 + rng() * 3, s0 = 0.8 + rng() * 0.45, m = rootMeshes[i % RV];
  dummy.position.set(p.x, yb, p.z); dummy.rotation.set((rng() - 0.5) * 0.08, rng() * 6.28, (rng() - 0.5) * 0.08); dummy.scale.set(s0 * (0.9 + rng() * 0.25), s0, s0 * (0.9 + rng() * 0.25)); dummy.updateMatrix(); m.setMatrixAt(m.count++, dummy.matrix);
  const tb = yb + 0.5 * s0; GARJ.push({ x: p.x, y: tb, z: p.z, s: (h + 1.2 * s0) / 7.4 * 0.95 });
  if (SK_GARJ) { const SK = skelTree(SK_GARJ, i, p.x, tb, p.z, h + 1.2 * s0, 0.04, rng() * 6.28, '#8a7260'); rng(); rng(); LUMP = SK.T; crown(GORAN, SK.mid[0], SK.mid[1], SK.mid[2], 1.25, 1.6, 7, 2.2, 3.4, '#dfe6c6'); LUMP = null; return; }
  trunk(p.x, tb, p.z, h + 1.2 * s0, 0.62, 0.04, rng() * 6.28, '#8a7260');
  { const A = ax(h * 0.75); for (let k = 0; k < 2; k++) branch(A[0], A[1], A[2], 1.6, rng() * 6.28, 0.5, '#6e655a', 1.6); }
  { const A = ax(1.2 * s0 + h); crown(GORAN, A[0], A[1], A[2], 1.8, 1.6, 7, 2.2, 3.4, '#dfe6c6'); }
});
// keora (Sonneratia): tall, leaning to water, weeping crown, pale bark
const KC = 11;
const keoraLeaf = new THREE.InstancedMesh(card, foliageMat(texKeora, 0.14, 0.9), keora.length * KC);
keora.forEach((p, i) => {
  const h = 10 + rng() * 5, lean = 0.08 + rng() * 0.12, dir = Math.atan2(-p.nz, p.nx);
  if (SK_KEORA) { const SK = skelTree(SK_KEORA, i, p.x, p.y - 0.2, p.z, h, lean, dir, '#a29b8f'); for (let k = 0; k < 12; k++) rng(); cardsFor(keoraLeaf, i * KC, SK.mid[0], SK.mid[1] - 0.4, SK.mid[2], 2.4, 2.2, KC, 3, 5, '#c8d09c', true); return; }
  trunk(p.x, p.y - 0.2, p.z, h, 1.0, lean, dir, '#a29b8f');
  const topX = p.x - p.nx * Math.sin(lean) * h, topZ = p.z - p.nz * Math.sin(lean) * h;
  for (let k = 0; k < 4; k++) { const A = ax(0.2 + h * (0.6 + k * 0.08)); branch(A[0], A[1], A[2], 2.4 + rng() * 1.5, rng() * 6.28, 0.6 + rng() * 0.4, '#a29b8f', 1.6); }
  cardsFor(keoraLeaf, i * KC, topX, p.y + h * 0.88, topZ, 2.8, 2.2, KC, 3, 5, '#c8d09c', true);
});
// inner canopy: sundari (some with dead grey tops, "top dying"), gewa and baen trees mixed in
sundari.forEach((p, i) => {
  const sp = p.sp, h = sp === 3 ? 7 + rng() * 7 : sp === 1 ? 5 + rng() * 4 : 4 + rng() * 3.5, lean = (rng() - 0.5) * 0.14;
  const tcol = sp === 0 ? '#8f897d' : sp === 1 ? '#6b6157' : '#5e554b', SK = SKEL ? skelTree(SK_SUND, i, p.x, p.y - 0.2, p.z, h, lean, rng() * 6.28, tcol) : (trunk(p.x, p.y - 0.2, p.z, h, sp === 3 ? 1 : 0.8, lean, rng() * 6.28, tcol), null);
  const R = (sp === 0 ? 2.8 : 2.4) + rng() * 1.8, cy = p.y + h * 0.84, o = f => { if (SK) return f > 0.8 ? [SK.T[0][0] - p.x, SK.T[0][2] - p.z] : [0, 0]; const A = ax(0.2 + h * f); return [A[0] - p.x, A[2] - p.z]; }, oT = o(0.84), oM = o(0.5), oL = o(0.36);
  for (let k = 0; k < 3; k++) { if (SK) { rng(); rng(); rng(); continue; } const A = ax(0.2 + h * (0.55 + rng() * 0.2)); branch(A[0], A[1], A[2], R * 0.9, rng() * 6.28, 0.7 + rng() * 0.4, sp === 0 ? '#9a9488' : '#6e655a', 1.8); }
  LUMP = SK && SK.T; crown(SPECIES[sp], p.x + oT[0] + (rng() - 0.5) * 1.2, cy, p.z + oT[1], SK ? R * 0.62 : R, Math.max(2, h * 0.3), sp === 3 ? 9 : 7, 2.4, 4.4, tint(sp, i));
  LUMP = SK && SK.Sd; if (h > 8 && rng() < 0.55) crown(SPECIES[sp], p.x + oL[0] + (rng() - 0.5) * 1.8, p.y + h * (0.32 + rng() * 0.1), p.z + oL[1] + (rng() - 0.5) * 1.8, R * 0.5, 1.1, 3, 1.6, 2.6, tint(sp, i + 2)); // tall trees: a third, low tier so the trunk is not a bare pole
  if (rng() < 0.85) crown(SPECIES[sp], p.x + oM[0] + (rng() - 0.5) * 1.6, p.y + h * (0.5 + rng() * 0.12), p.z + oM[1] + (rng() - 0.5) * 1.6, R * 0.7, 1.4, 4, 2, 3.4, tint(sp, i + 1)); // a lower tier of leaves on the side branches
  LUMP = null;
  if (sp === 3 && rng() < 0.16) { const s0 = SNAG.i, b0 = bi; crown(SNAG, p.x + oT[0], cy + 1.6, p.z + oT[1], 0.8, 0.8, 3, 2.4, 3.6, '#ffffff', true); if (SK) SNAG.i = s0; for (let k = 0; k < 3; k++) branch(p.x + oT[0], cy - 0.5, p.z + oT[1], 2.2 + rng(), rng() * 6.28, 0.25 + rng() * 0.3, '#b3ac9f', 1.2);  if (SK) bi = b0; } // Dec 22 (Shawon: 'floating branches'): with the 3D frame these painted dead tops hung in the air: still planted (same random numbers), not drawn
});
saps.forEach((p, i) => { const sp = p.sp, h = 1.6 + rng() * 2.4; trunk(p.x, p.y - 0.1, p.z, h, 0.32 + rng() * 0.12, (rng() - 0.5) * 0.3, rng() * 6.28, sp === 0 ? '#8f897d' : '#6b6157');
  crown(SPECIES[sp], p.x, p.y + h * 0.92, p.z, 0.9 + rng() * 0.6, 1.0, 3, 1.3, 2.3, tint(sp, i)); });
// dead snags: bleached grey trunks with bare branches, scattered in the bank and forest
snags.forEach((p, i) => {
  const h = 4 + rng() * 6, lean = (rng() - 0.5) * 0.3;
  if (SK_SNAG) { const SK = skelTree(SK_SNAG, i, p.x, p.y - 0.3, p.z, h, lean, rng() * 6.28, '#aaa397'); for (let k = 0; k < 20; k++) rng(); const A = SK.T[0], s0 = SNAG.i; crown(SNAG, A[0], A[1], A[2], 0.6, 0.8, 2, 2.2, 3.2, '#ffffff', true); SNAG.i = s0; return; } // the frame is the dead tree: no painted branch card
  trunk(p.x, p.y - 0.3, p.z, h, 0.8, lean, rng() * 6.28, '#aaa397');
  for (let k = 0; k < 5; k++) { const A = ax(0.3 + h * (0.5 + rng() * 0.4)); branch(A[0], A[1], A[2], 1.6 + rng() * 2, rng() * 6.28, 0.35 + rng() * 0.6, '#aaa397', 1.4); }
  { const A = ax(0.3 + h * 0.95); crown(SNAG, A[0], A[1], A[2], 0.6, 0.8, 2, 2.2, 3.2, '#ffffff', true); }
});
[...SPECIES, SNAG].forEach(L => { L.mesh.count = L.i; });
branchM.count = bi;
// golpata (nipa palm): long arching fronds straight out of water and mud
const FR = 10;
const frondGeo = new THREE.PlaneGeometry(1.25, 1, 1, 10);
{ const fp = frondGeo.attributes.position; for (let i = 0; i < fp.count; i++) { const v = fp.getY(i) + 0.5, a = v * 0.6; fp.setY(i, Math.sin(a) / 0.6); fp.setZ(i, (1 - Math.cos(a)) / 0.6); } frondGeo.computeVertexNormals(); }
const fronds = new THREE.InstancedMesh(frondGeo, foliageMat(texGolpata, 0.04, NEWF ? 0.85 : 0.4), palms.length * FR);
// one golpata clump as its own object (the bawalis' cutting ground in Mission 2)
window.golpataClump = (n, L, seed) => { const m = new THREE.InstancedMesh(frondGeo, fronds.material, n), h = k => { const v = Math.sin((seed + k) * 91.7) * 43758.5453; return v - Math.floor(v); }, c = new THREE.Color(), d = new THREE.Object3D();
  for (let k = 0; k < n; k++) { d.position.set((h(k) - 0.5) * 0.4, 0, (h(k + 50) - 0.5) * 0.4); d.rotation.set(-0.25 + h(k + 100) * 0.5, h(3) * 6.28 + k * 6.283 / n + h(k + 150) * 0.3, 0, 'YXZ'); const s = L * (0.75 + h(k + 200) * 0.35); d.scale.set(0.7, s, s); d.updateMatrix(); m.setMatrixAt(k, d.matrix); m.setColorAt(k, c.set('#d2d6a8').offsetHSL((h(k + 250) - 0.5) * 0.05, 0, (h(k + 300) - 0.5) * 0.14)); }
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const g = new THREE.Group(); g.add(m); return g; };
const DF = 4;
const deadFronds = new THREE.InstancedMesh(frondGeo, foliageMat(texGolpata, 0.02, 0.25), palms.length * DF);
palms.forEach((p, i) => {
  const yb = Math.max(p.y, -0.9), base = rng() * 6.28, L = 3.4 + rng() * 2.6;
  for (let k = 0; k < FR; k++) {
    dummy.position.set(p.x + (rng() - 0.5) * 0.4, yb, p.z + (rng() - 0.5) * 0.4); dummy.rotation.set(-0.25 + rng() * 0.45, base + k * 0.63 + rng() * 0.3, 0, 'YXZ');
    const s = L * (0.75 + rng() * 0.35); dummy.scale.set(0.7, s, s); dummy.updateMatrix(); fronds.setMatrixAt(i * FR + k, dummy.matrix);
    tc.set('#d2d6a8').offsetHSL((rng() - 0.5) * 0.05, 0, (rng() - 0.5) * 0.14); if (NEWF) tc.multiplyScalar(2.1); fronds.setColorAt(i * FR + k, tc);
  }
  for (let k = 0; k < DF; k++) {
    dummy.position.set(p.x + (rng() - 0.5) * 0.5, yb + 0.2, p.z + (rng() - 0.5) * 0.5); dummy.rotation.set(1.15 + rng() * 0.5, base + rng() * 6.28, 0, 'YXZ');
    const s = 2 + rng() * 1.8; dummy.scale.set(0.8, s, s); dummy.updateMatrix(); deadFronds.setMatrixAt(i * DF + k, dummy.matrix);
    tc.set('#9a7446').offsetHSL(0, (rng() - 0.5) * 0.1, (rng() - 0.5) * 0.12); if (NEWF) { const v = 0.7 + tc.g * 2; tc.setRGB(2.1 * v, 1.0 * v, 1.5 * v); } /* dry straw brown over the green picture (they came out black) */ deadFronds.setColorAt(i * DF + k, tc);
  }
});
// pneumatophores: pencil-thin breathing roots in dense carpets around baen and sundari, pale dry tips
const kneeGeo = new THREE.CylinderGeometry(0.014, 0.042, 1, 5, 4, true).translate(0, 0.5, 0);
{ const ps = kneeGeo.attributes.position, ca = new Float32Array(ps.count * 3), lo = new THREE.Color('#5a5045'), hi = new THREE.Color('#9e927d'); for (let k = 0; k < ps.count; k++) { const y = ps.getY(k), c = lo.clone().lerp(hi, Math.pow(y, 1.2)); ps.setX(k, ps.getX(k) + y * y * 0.05); ca[k * 3] = c.r; ca[k * 3 + 1] = c.g; ca[k * 3 + 2] = c.b; } kneeGeo.setAttribute('color', new THREE.BufferAttribute(ca, 3)); kneeGeo.computeVertexNormals(); }
const kneeSeeds = twoDice([0, 1].flatMap(k => [...shrubs.filter(p => p.sp === 0 && p.d < 9), ...sundari.filter(p => p.d < 16)].filter(p => (p.s || 0) === k)));
const kneePts = [];
kneeSeeds.forEach(p => { const n = 30 + rng() * 50, R = 1.2 + rng() * 1.8; for (let k = 0; k < n && kneePts.length < NK(52000) * (p.s ? 1.35 : 1); k++) { const a = rng() * 6.28, r = Math.pow(rng(), 0.7) * R; const o = rng() * 2.5; kneePts.push([p.x + Math.cos(a) * r - p.nx * o, p.z + Math.sin(a) * r - p.nz * o, p.s]); } });
for (const q of knees) { south(q.s); if (kneePts.length < (q.s ? 98000 : 72000) && rng() < 0.9) kneePts.push([q.x, q.z, q.s]); } south(false);
const kneeM = new THREE.InstancedMesh(kneeGeo, new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.85}), kneePts.length);
kneePts.forEach(([x, z, sd], i) => { south(sd); const y = height(x, z); dummy.position.set(x, y - 0.03, z); dummy.rotation.set((rng() - 0.5) * 0.35, rng() * 6.28, (rng() - 0.5) * 0.35); const s = 0.16 + Math.pow(rng(), 1.4) * 0.34; dummy.scale.set(0.8 + rng() * 0.6, s, 0.8 + rng() * 0.6); dummy.updateMatrix(); kneeM.setMatrixAt(i, dummy.matrix); }); south(false);
const cardMeshes = [BAEN.mesh, GEWA.mesh, GORAN.mesh, SUND.mesh, SNAG.mesh, keoraLeaf, fronds, deadFronds];
cardMeshes.forEach(m => { m.customDepthMaterial = depthMat(m.material.map); m.castShadow = m.receiveShadow = true; });
skelMeshes.forEach(m => { m.castShadow = m.receiveShadow = true; m.userData.range = 400; });
branchM.castShadow = branchM.receiveShadow = trunks.castShadow = trunks.receiveShadow = kneeM.receiveShadow = true; rootMeshes.forEach(m => m.castShadow = m.receiveShadow = true);
// the whole map is planted once; instanced meshes are split into 125 m chunks so only what is near the camera is drawn
const CH = 125, chunks = [];
// range: small things (ferns, knee roots, lily pads: under ~2 m) are only drawn near the camera; at 110-180 m they are 2-4 pixels in the fog but each chunk of them was a draw call in every pass
const chunkify = m => { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const br = m.geometry.boundingSphere.radius, range = m.userData.range || (br < 0.8 ? 110 : br < 2 ? 180 : 1e9); const n = m.count, bk = new Map(); let a = m.instanceMatrix.array, col = m.instanceColor && m.instanceColor.array; let lean = null; if (m.userData.aN) { m.geometry.deleteAttribute('aN'); lean = m.geometry; }
  for (let i = 0; i < n; i++) { const k = Math.floor(a[i * 16 + 12] / CH) + ',' + Math.floor(a[i * 16 + 14] / CH); let b = bk.get(k); if (!b) bk.set(k, b = []); b.push(i); }
  const g = new THREE.Group();
  bk.forEach((ids, k) => { const c = new THREE.InstancedMesh(m.geometry, m.material, ids.length);
    ids.forEach((id, j) => c.instanceMatrix.array.set(a.subarray(id * 16, id * 16 + 16), j * 16));
    if (col) { c.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(ids.length * 3), 3); ids.forEach((id, j) => c.instanceColor.array.set(col.subarray(id * 3, id * 3 + 3), j * 3)); }
    if (m.userData.aN) { const an = new Float32Array(ids.length * 4), src = m.userData.aN; ids.forEach((id, j) => an.set(src.subarray(id * 4, id * 4 + 4), j * 4)); c.geometry = lean.clone(); c.geometry.setAttribute('aN', new THREE.InstancedBufferAttribute(an, 4)); }
    c.castShadow = m.castShadow; c.receiveShadow = m.receiveShadow; if (m.customDepthMaterial) c.customDepthMaterial = m.customDepthMaterial; c.computeBoundingSphere();
    const [cx, cz] = k.split(',').map(Number); c.userData.cx = (cx + 0.5) * CH; c.userData.cz = (cz + 0.5) * CH; c.userData.range = range; g.add(c); chunks.push(c); });
  Object.defineProperty(g, 'material', { get: () => m.material, set: v => { m.material = v; for (const c of g.children) c.material = v; } });
  m._ck = g; m.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(16), 16); m.instanceColor = null; m.count = 0; delete m.userData.aN; a = col = null; return g; }; // the chunks hold the instances now: free the big source arrays (the 1.9 km map)
let chunkT = 0, warm = 3;
// Dec 21 deep diagnosis: every cast model (30K triangles, skinned, never frustum-culled) was drawn and animated wherever it stood on the 1.9 km map.
// Now a model more than 170 m from the camera is not drawn and its animation rests.
// small parts (under ~30 cm: lashings, pegs, cups, marigolds) no longer go through the shadow pass: their shadows were a pixel or two but each cost a draw call
const trimShadows = () => { let n = 0; scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.castShadow || o.userData.keepShadow) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() < 0.3) { o.castShadow = false; n++; } }); return n; };
window.majhiTrimShadows = trimShadows; for (const ms of [4000, 12000, 40000]) setTimeout(trimShadows, ms);
const _cv = new THREE.Vector3();
const castCull = () => { const A = window._castAll; if (!A) return; for (const R of A) { if (!R.g.parent) continue; R.g.getWorldPosition(_cv); const d2 = _cv.distanceToSquared(camera.position), far = d2 > 170 * 170; if (far !== R.far) { R.far = far; R.seen = !far; for (const m of R.meshes) m.visible = !far; }
  if (!far && window._castLod) { const kf = camera.fov / 50, lim = (R.loOn ? 32 : 38) * (TOUCH ? 0.45 : QUAL.people || 1) / kf, lo = d2 > lim * lim; /* a long lens brings far people close: the light version starts further away */ if (lo !== !!R.loOn) { let any = false; for (const m of R.meshes) { const f = m._fullG || (m._fullG = m.geometry), l = window._castLod.get(f); if (lo) { if (l) { m.geometry = l; any = true; } } else m.geometry = f; } R.loOn = lo && any; /* any, not all: a head with a living face has no light version; the Sardar's body then stayed light, with holes in his shirt, when he was near again */ } } }
  const ff = scene.fog.far + 60; for (const T of terrainTiles) { const b = T.geometry.boundingSphere; T.visible = Math.hypot(b.center.x - camera.position.x, b.center.z - camera.position.z) - b.radius < ff; } };
// Dec 23: people were drawn even behind the camera (14 bazar people at the ghat = 360,000 triangles, twice a frame). three.js cannot cull a moving skeleton by itself, so each camera asks:
// is this person in my view? Within 30 m of the player's camera they always stay, for the shadow they throw into the picture; the water mirror shows people up to 60 m away
{ const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), sp = new THREE.Sphere(new THREE.Vector3(), 4);
  scene.onBeforeRender = (r, sc, cam) => { const A = window._castAll; if (!A || warmN > 0) return; fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const mirror = cam !== camera, cp = camera.position;
    for (const R of A) { if (R.far || !R.g.parent) continue; sp.center.setFromMatrixPosition(R.g.matrixWorld); sp.center.y += 1; const d2 = sp.center.distanceToSquared(cp), see = (!mirror && d2 < 900) || ((!mirror || d2 < 3600) && fr.intersectsSphere(sp));
      if (see !== R.seen) { R.seen = see; for (const m of R.meshes) m.visible = see; } } }; }
let bankFirst = true;
// eyes get used to the shade: under the leaves the sky light and the exposure rise, slowly, and fall again at the water
let shadeK = 0; const shadeEye = dt => { const x = camera.position.x, z = camera.position.z, d = inTile(x, z) ? bankD(x, z) : 0, want = d > 3 && FOREST && FOREST.crowns(x, z) ? sstep(3, 9, d) * (state.time === 'night' ? 0.4 : 1) : 0; shadeK += (want - shadeK) * Math.min(1, dt * 1.6);
  if (!shadeEye.g) shadeEye.g = [...new Set([...terrainTiles, ...(bankPatch ? bankPatch.meshes : [])].map(m => (m._ck || m).material).filter(m => m && m.color))].map(m => [m, m.color.clone()]); for (const [m, c] of shadeEye.g) m.color.copy(c).multiplyScalar(1 + shadeK * 0.8); };
const cullChunks = dt => { if (FOREST) { FOREST.tick(camera, scene.fog.far); LOGS.tick(camera); shadeEye(dt || 0.016); } if (nearLeaves) nearLeaves.tick(dt, camera); if (PLANTS) PLANTS.step(camera.position.x, camera.position.z, bankFirst); if (bankPatch) { bankPatch.step(camera.position.x, camera.position.z, bankFirst); bankFirst = false; } if (warm > 0) { warm--; chunkT = 0; for (const c of chunks) c.userData.warm = warm > 0; /* the far ones are sent to the chip by warmPre, one plant each */ } chunkT -= dt; if (chunkT > 0) return; chunkT = 0.4; const R = scene.fog.far + Math.min(20, QUAL.cull), px = camera.position.x, pz = camera.position.z;
  for (const c of chunks) { const dx = Math.max(0, Math.abs(c.userData.cx - px) - CH / 2), dz = Math.max(0, Math.abs(c.userData.cz - pz) - CH / 2), r = Math.min(R, c.userData.range); c.visible = dx * dx + dz * dz < r * r; } }; // distance to the chunk's nearest edge, not its centre: with centre distance a 125 m chunk whose trees were 40 m away could vanish (Shawon: 'the whole forest disappeared for a while')
trunks.count = ti;

// Dec 22 (Shawon: 'push the highest possible bar ... as much reality as possible'): within ~30 m of the camera every leaf card is swapped for a
// cluster of 24 small leaf sprays, each turned its own way, so a crown up close is a volume of leaves and never one flat sheet. The cards
// fade out and the clusters in through the same screen dither (NEAR 1 / NEAR 2 in foliageMat), so there is no visible line. Desktop only.
const nearLeaves = (() => { if (TOUCH || NEWF) return null;
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;
  const sets = SPECIES.map((L, sp) => { const geo = cluster(4242 + sp * 31, ...KIND[sp].slice(0, 3)); const n = L.i, a = L.mesh.instanceMatrix.array, c = L.mesh.instanceColor.array, aN = L.aN, rec = new Float32Array(n * 11);
    for (let i = 0; i < n; i++) { const o = i * 16, w = i * 11; rec[w] = a[o + 12]; rec[w + 1] = a[o + 13]; rec[w + 2] = a[o + 14]; rec[w + 3] = Math.hypot(a[o], a[o + 1], a[o + 2]); rec[w + 4] = c[i * 3]; rec[w + 5] = c[i * 3 + 1]; rec[w + 6] = c[i * 3 + 2]; for (let j = 0; j < 4; j++) rec[w + 7 + j] = aN[i * 4 + j]; }
    const C = 32, cell = new Int32Array(n), keys = new Map(); for (let i = 0; i < n; i++) { const k = Math.floor(rec[i * 11] / C) * 4096 + Math.floor(rec[i * 11 + 2] / C); let b = keys.get(k); if (!b) keys.set(k, b = []); b.push(i); }
    const MAX = 5000, g = geo, an = new Float32Array(MAX * 4); g.setAttribute('aN', new THREE.InstancedBufferAttribute(an, 4));
    const m = new THREE.InstancedMesh(g, foliageMat(white, L.sway, L.trans, true, 2), MAX); m.material.vertexColors = true; m.material.color.set(KIND[sp][3]); m.material.alphaToCoverage = false; m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
    return { rec, keys, C, m, an, MAX }; });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); let t = 0, lx = 1e9, lz = 1e9;
  return { meshes: sets.map(s => s.m), tick(dt, cam) { t -= dt; const cx = cam.position.x, cz = cam.position.z; if (t > 0 && Math.hypot(cx - lx, cz - lz) < 3) return; t = 0.3; lx = cx; lz = cz; const RR = U.nearR.value + 4, R2 = RR * RR;
    for (const st of sets) { const { rec, keys, C, m, an, MAX } = st; let n = 0; const ia = m.instanceMatrix.array, ca = m.instanceColor.array;
      for (let ix = Math.floor((cx - RR) / C); ix <= Math.floor((cx + RR) / C); ix++) for (let iz = Math.floor((cz - RR) / C); iz <= Math.floor((cz + RR) / C); iz++) { const b = keys.get(ix * 4096 + iz); if (!b) continue;
        for (const i of b) { const w = i * 11, dx = rec[w] - cx, dz = rec[w + 2] - cz; if (dx * dx + dz * dz > R2 || n >= MAX) continue; const sc = rec[w + 3];
          P.set(rec[w], rec[w + 1], rec[w + 2]); Q.setFromAxisAngle(Y, (i * 2.399) % 6.283); S.set(sc, sc, sc); M4.compose(P, Q, S); M4.toArray(ia, n * 16); ca[n * 3] = rec[w + 4]; ca[n * 3 + 1] = rec[w + 5]; ca[n * 3 + 2] = rec[w + 6]; for (let j = 0; j < 4; j++) an[n * 4 + j] = rec[w + 7 + j]; n++; } }
      m.count = n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.geometry.attributes.aN.needsUpdate = true; } } };
})();
if (nearLeaves) { U.nearR.value = 30; scene.add(...nearLeaves.meshes); window._nearLeaves = nearLeaves; }
// clearings only the new forest knows (the old placing order must stay as it was): the tiger's tracks (Mission 11), the pirates' lair, the hiding place, the bazar's stalls and its tea corner
const CLEAR2 = [...J_CLEAR /* the temple and the road to it (Mission 29) */, ...K23_CLEAR /* the camp and the path on Dukhe's island (Mission 23) */, ...R24_CLEAR /* the three ghats of Behula's river (Mission 24) */, ...G26_CLEAR /* the way through the trees to Gazi's thaan (Mission 26) */, ...S30_CLEAR /* the salt makers' hut, the chauki, the village, the old boatman's ghat and the rags on the bank (Mission 30) */, ...B21_CLEAR /* the village on the falling bank (Mission 21) */, ...H28_CLEAR /* three ghats, the old boatman's place and the banks where the ship runs aground (Mission 28) */, ...K27_CLEAR /* the old boatman's ghat and the checkpost (Mission 27) */, ...K18_CLEAR /* the tea stall and two homes (Mission 18) */, ...N17_CLEAR /* the way in among the trees and the clearing (Mission 17) */, ...P11_CLEAR, [-877, 442.6, 6, -90], [-871, 442.6, 5, -90], [-866, 442.6, 3.5, -90] /* the wounded tiger's glade (Mission 11) */, [-823, 440, 8, 0], [-823, 440, 6, 9], [-823, 440, 6, 17], [737, 921, 9, 3], [-760, 860, 8, 2], [400.5, 94, 14, -90], [390, 98, 7, -90], [-557.8, 354, 11, -90], [-565, 353, 7, -90], [-550, 351, 8, -90], [-559.6, 345, 9, -90] /* the forest guards' post */, ...VILC].map(([x, z, r, into]) => { let px = x - OX, pz = z - OZ; for (let k = 0; k < 160 && bankD(px, pz) < 2 + into; k++) { const [nx, nz] = bankN(px, pz); px += nx * 0.5; pz += nz * 0.5; } return [px, pz, r]; });
const inClear2 = (x, z) => { for (let i = 0; i < CLEAR2.length; i++) { const c = CLEAR2[i], a = x - c[0], b = z - c[1]; if (c[2] > 0 && a * a + b * b < c[2] * c[2]) return true; } return false; };
const BOATS2 = [[137.5, 793.6, 1], [136, 787.1, 1], [134.5, 787.5, 1], [139.6, 786.1, 1]]; // Jan 2: the new forest's trees whose leaves hung in the big boat's cabin at the singers' stop (map places, measured on the iMac)
const CLEARN = NEWF ? CLEAR.concat(CLEAR2) : CLEAR, bare = (x, z) => CLEARN.some(c => (x - c[0]) * (x - c[0]) + (z - c[1]) * (z - c[1]) < c[2] * c[2]) || BOATS2.some(c => (x + OX - c[0]) * (x + OX - c[0]) + (z + OZ - c[1]) * (z + OZ - c[1]) < c[2] * c[2]) || beachK(x, z) > 0.12 || (FIRE22 && fireBare(x + OX, z + OZ));
const bankPatch = TOUCH ? null : makeBank(THREE, { material: groundMat(true), fineH, groundY, colorAt: groundCol, bankD, inTile, ox: OX, oz: OZ, uBox: uBank.box, uBed: WU.tBedN, canvasTex, uTime: U.time, meadowK, floor: !HI, clear: bare, sand: (x, z) => beachK(x, z) > 0.4 });
if (bankPatch) { scene.add(bankPatch.group); window._bankPatch = bankPatch; }
const PLANTS = !bankPatch || /[?&]plants=0/.test(location.search) ? null : makeBankPlants(THREE, { fineH, groundY, bankD, inTile, ox: OX, oz: OZ, uTime: U.time, clear: bare, sand: (x, z) => beachK(x, z) > 0.12 }); if (PLANTS) { scene.add(PLANTS.group); window._plants = PLANTS; }
await built('forest');
const FOREST = NEWF ? makeForest(THREE, { renderer, bark: barkPhoto, barkN: barkPhotoN, stain, uTime: U.time, uSunV: U.sunView, uSunC: U.sunC, near: 32, lite: TOUCH /* phones: quarter-size tree pictures, 33 MB instead of 132 */, nmax: SAFE ? 60 : TOUCH ? 120 : 480, OX, OZ, bankD: (x, z) => inTile(x, z) ? bankD(x, z) : -99, bankN, groundY, vnoise, golWall, hw: (x, z) => MAP.hwAt(x + OX, z + OZ), extra: GARJ,
  skip: (x, z) => bare(x, z) || meadowK(x, z) > 0.3 }) : null;
if (FOREST) { scene.add(FOREST.group); window._forest = FOREST; }
const LOGS = FOREST ? makeLogs(THREE, { material: stain(new THREE.MeshStandardMaterial({ map: barkPhoto, normalMap: barkPhotoN, normalScale: new THREE.Vector2(1.5, 1.5), color: new THREE.Color('#7d756a').multiplyScalar(12), roughness: 0.9 })), OX, OZ, bankD, bankN, groundY: fineH, inTile, skip: (x, z) => CLEARN.some(c => (x - c[0]) * (x - c[0]) + (z - c[1]) * (z - c[1]) < (c[2] + 3) * (c[2] + 3)) || (FIRE22 && fireBare(x + OX, z + OZ, 2.5)) || beachK(x, z) > 0.05 || meadowK(x, z) > 0.3 }) : null; if (LOGS) { scene.add(LOGS.group); window._logs = LOGS; }
if (NEWF) { const Z = new THREE.Matrix4().makeScale(0, 0, 0); for (const m of [...rootMeshes, kneeM, fronds, deadFronds]) if (m && m.isInstancedMesh) { const a = m.instanceMatrix.array; for (let i = 0; i < m.count; i++) { const x = a[i * 16 + 12], z = a[i * 16 + 14]; if (inClear2(x, z) || Math.hypot(x + OX - 529, z + OZ - 670) < 2.6 /* the bent tree of Mission 17: no leaf stems through its trunk */ || (FIRE22 && fireBare(x + OX, z + OZ, 0.4))) m.setMatrixAt(i, Z); } m.instanceMatrix.needsUpdate = true; } } // roots and leaf stems without their tree
scene.add(...(NEWF ? [...(SK_SNAG ? SK_SNAG.M : []), ...rootMeshes, kneeM, fronds, deadFronds] : [trunks, ...skelMeshes, ...rootMeshes, branchM, kneeM, ...cardMeshes]).map(chunkify));
if (NEWF) { for (const m of [trunks, ...skelMeshes, branchM, ...cardMeshes.filter(m => m !== fronds && m !== deadFronds)]) { if (m.geometry.attributes.aN) m.geometry.deleteAttribute('aN'); m.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(16), 16); m.instanceColor = null; m.count = 0; delete m.userData.aN; } for (const L of [...SPECIES, SNAG]) L.aN = null; } // the old forest is planted so the random numbers stay the same, but never drawn with the new one: free its arrays (about 310 MB)
// Dec 21 (Shawon): "inside the jungle a few places where the majhi can buy oil for the engine". Three tel-dokan ghats spread over the map:
// tie up close (slow, within 16 m) and press B to buy a can (৳150, up to 3 cans). Taka come from deliveries (localStorage 'majhi-taka').
const WALLET = { get t() { return +(localStorage.getItem('majhi-taka') ?? 600); }, set t(v) { try { localStorage.setItem('majhi-taka', Math.max(0, Math.round(v))); } catch (e) {} } };
const FUEL_P = 150, CAN_MAX = 3;
window._shops = SHOPS;
{ const wood = new THREE.MeshStandardMaterial({ color: '#5b4733', roughness: 0.92 }), bam = new THREE.MeshStandardMaterial({ color: '#8a7a52', roughness: 0.8 }), tinM = new THREE.MeshStandardMaterial({ color: '#8b8f8c', roughness: 0.5, metalness: 0.4 }),
    drumM = new THREE.MeshStandardMaterial({ color: '#2f5f8a', roughness: 0.55, metalness: 0.3 }), canM = new THREE.MeshStandardMaterial({ color: '#c8452f', roughness: 0.6 }), canY = new THREE.MeshStandardMaterial({ color: '#d9a42c', roughness: 0.6 });
  const hutM = (() => { const tex = (draw, rx, ry) => { const c = document.createElement('canvas'); c.width = c.height = 256; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
    const mat = tex(g => { g.fillStyle = '#9c8458'; g.fillRect(0, 0, 256, 256); /* woven bamboo strips, over-under */
      for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const o = (i + j) % 2, x = i * 16, y = j * 16, l = 44 + ((i * 7 + j * 13) % 7) - (o ? 4 : 0); g.fillStyle = `hsl(36,${24 + (j % 3) * 3}%,${l}%)`; if (o) g.fillRect(x + 1, y, 14, 16); else g.fillRect(x, y + 1, 16, 14); g.fillStyle = 'rgba(40,28,14,.22)'; if (o) g.fillRect(x, y, 1, 16); else g.fillRect(x, y, 16, 1); } }, 4, 3);
    const thatch = tex(g => { g.fillStyle = '#5e4a2c'; g.fillRect(0, 0, 256, 256); g.lineCap = 'round'; /* dried golpata leaves laid in rows, ends hanging down */
      for (let row = 0; row < 9; row++) for (let k = 0; k < 70; k++) { const x = Math.random() * 256, y = row * 30 - 6 + Math.random() * 8, L = 26 + Math.random() * 18; g.strokeStyle = `hsl(${32 + Math.random() * 14},${24 + Math.random() * 18}%,${24 + Math.random() * 22}%)`; g.lineWidth = 1.5 + Math.random() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 6, y + L); g.stroke(); } }, 3, 2);
    const mud = tex(g => { g.fillStyle = '#7a644a'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '50,38,26' : '150,128,96'},${0.08 + Math.random() * 0.12})`; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 8, 0, 6.3); g.fill(); } }, 2, 1);
    return { mat: new THREE.MeshStandardMaterial({ map: mat, roughness: 0.95, side: THREE.DoubleSide }), thatch: new THREE.MeshStandardMaterial({ map: thatch, roughness: 1 }), ridge: new THREE.MeshStandardMaterial({ color: '#4a3a24', roughness: 1 }),
      mud: new THREE.MeshStandardMaterial({ map: mud, roughness: 1 }), bottle: new THREE.MeshStandardMaterial({ color: '#3d6b3a', roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.85 }) }; })();
  window._hutM = hutM; // the shrine (shrine.js) uses the same mud, mat and thatch
  const sign = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#e8d9a8'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#7a1f12'; g.font = '700 54px "Noto Serif Bengali", serif'; g.textAlign = 'center'; g.fillText('তেল', 128, 62); g.font = '700 18px sans-serif'; g.fillText('DIESEL · KEROSENE', 128, 86); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshLambertMaterial({ map: t }); })();
  // Dec 23: real jerrycans (rounded body, pressed X, three-bar handle, spout) and ribbed oil drums, one mesh each
  const canG = (() => { const r = 0.045, w = 0.13, h = 0.17, sh = new THREE.Shape(); sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.absarc(w - r, -h + r, r, -Math.PI / 2, 0); sh.lineTo(w, h - 0.07); sh.lineTo(w - 0.06, h); sh.lineTo(-w + r, h); sh.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); sh.lineTo(-w, -h + r); sh.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
    const L = [new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, -0.05)]; const bar = (w0, h0, d0, x, y, z, rz = 0) => L.push(new THREE.BoxGeometry(w0, h0, d0).rotateZ(rz).translate(x, y, z).toNonIndexed());
    for (const z of [-0.076, 0.076]) { bar(0.26, 0.018, 0.012, 0, -0.02, z, 0.85); bar(0.26, 0.018, 0.012, 0, -0.02, z, -0.85); } for (const z of [-0.045, 0, 0.045]) { bar(0.15, 0.018, 0.02, -0.03, h + 0.05, z); bar(0.018, 0.05, 0.02, -0.1, h + 0.025, z); bar(0.018, 0.05, 0.02, 0.04, h + 0.025, z); }
    L.push(new THREE.CylinderGeometry(0.026, 0.03, 0.07, 10).rotateZ(-0.75).translate(w - 0.02, h - 0.01, 0).toNonIndexed()); return mergeGeometries(L); })();
  const drumG = new THREE.LatheGeometry([[0, -0.42], [0.27, -0.42], [0.28, -0.44], [0.3, -0.44], [0.3, -0.42], [0.285, -0.4], [0.285, -0.17], [0.302, -0.15], [0.285, -0.13], [0.285, 0.13], [0.302, 0.15], [0.285, 0.17], [0.285, 0.4], [0.3, 0.42], [0.3, 0.44], [0.28, 0.44], [0.27, 0.42], [0, 0.42]].map(a => new THREE.Vector2(...a)), 20);
  for (const S of SHOPS) { const g = new THREE.Group(), yaw = Math.atan2(S.nx, S.nz); g.position.set(S.x, 0, S.z); g.rotation.y = yaw; scene.add(g); // local +z runs inland, -z out over the water
    const gy = (lx, lz) => { const v = g.localToWorld(new THREE.Vector3(lx, 0, lz)); return Math.max(groundY(v.x, v.z), -0.3); }; g.updateMatrixWorld(true);
    g.add(makeJetty(THREE, 5.5, S.x * 0.37 + S.z)); (window._decks || (window._decks = [])).push({ g, w: 0.75, z0: -5.7, z1: 1.3, y: 1.03 });
    // Dec 22 (Shawon): the oil is sold from a small hut, not an open shed. A mud plinth, woven bamboo-mat (bera) walls,
    // a two-slope roof of dried golpata thatch over a small verandah, and a wide counter window facing the water.
    const sh = new THREE.Group(); sh.position.set(0, gy(0, 5), 5); g.add(sh);
    const box = (w, h, d, m, x, y, z, cast = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; sh.add(o); return o; };
    const P0 = 0.3, WH = 2.15, HW = 1.6, HD = 1.3; // plinth top, wall height, half width, half depth
    box(2 * HW + 0.5, P0 + 0.2, 2 * HD + 0.9, hutM.mud, 0, P0 / 2 - 0.1, -0.2, false); // mud plinth, a little wider in front for the verandah
    box(0.05, WH, 2 * HD, hutM.mat, -HW, P0 + WH / 2, 0); box(0.05, WH, 2 * HD, hutM.mat, HW, P0 + WH / 2, 0); box(2 * HW, WH, 0.05, hutM.mat, 0, P0 + WH / 2, HD); // sides, back
    const winL = -0.95, winR = 0.95, sill = P0 + 0.75, head = P0 + 1.6; // front wall around the counter window
    box(winL + HW, WH, 0.05, hutM.mat, (-HW + winL) / 2, P0 + WH / 2, -HD); box(HW - winR, WH, 0.05, hutM.mat, (winR + HW) / 2, P0 + WH / 2, -HD);
    box(winR - winL, sill - P0, 0.05, hutM.mat, 0, (P0 + sill) / 2, -HD); box(winR - winL, P0 + WH - head, 0.05, hutM.mat, 0, (head + P0 + WH) / 2, -HD);
    box(winR - winL + 0.3, 0.06, 0.5, wood, 0, sill + 0.03, -HD - 0.12); // the counter board
    box(winR - winL + 0.1, 0.07, 0.07, bam, 0, head, -HD - 0.03); box(0.07, head - sill, 0.07, bam, winL, (sill + head) / 2, -HD - 0.03); box(0.07, head - sill, 0.07, bam, winR, (sill + head) / 2, -HD - 0.03);
    const flap = box(winR - winL + 0.2, 0.05, 0.75, hutM.mat, 0, head + 0.17, -HD - 0.36); flap.rotation.x = 0.42; // the propped-up window flap
    const prop = (x) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 5), bam); o.position.set(x, sill + 0.45, -HD - 0.62); o.rotation.x = -0.3; sh.add(o); }; prop(winL + 0.1); prop(winR - 0.1);
    for (const [x, z] of [[-HW, -HD], [HW, -HD], [-HW, HD], [HW, HD], [-HW - 0.05, -HD - 0.75], [HW + 0.05, -HD - 0.75]]) { const t = z < -HD - 0.1 ? 1.75 : WH + 0.05; const o = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, t, 6), bam); o.position.set(x, P0 + t / 2, z); o.castShadow = true; sh.add(o); }
    { const ry = P0 + WH + 0.85, ez = -HD - 0.95, ey = P0 + 1.72, bz = HD + 0.45, by = P0 + WH - 0.12, W = 2 * HW + 0.95; // thatch: long front slope over the verandah, short back slope
      for (const [z0, y0] of [[ez, ey], [bz, by]]) { const dz = z0, dy = y0 - ry, L = Math.hypot(dz, dy); const o = box(W, 0.16, L + 0.1, hutM.thatch, 0, (ry + y0) / 2, dz / 2); o.rotation.x = Math.atan2(-dy, Math.abs(dz)) * Math.sign(dz); }
      const rd = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, W + 0.1, 8).rotateZ(Math.PI / 2), hutM.ridge); rd.position.set(0, ry + 0.05, 0); rd.castShadow = true; sh.add(rd);
      const gs = new THREE.Shape([new THREE.Vector2(-HD, 0), new THREE.Vector2(HD, 0), new THREE.Vector2(0, ry - P0 - WH)]), gg = new THREE.ShapeGeometry(gs).rotateY(-Math.PI / 2); // gable triangles
      for (const x of [-HW, HW]) { const o = new THREE.Mesh(gg, hutM.mat); o.position.set(x, P0 + WH, 0); sh.add(o); } }
    box(2 * HW - 0.3, 0.05, 0.32, wood, 0, P0 + 1.25, HD - 0.2, false); box(2 * HW - 0.3, 0.05, 0.32, wood, 0, P0 + 1.75, HD - 0.2, false); // shelves inside
    for (let k = 0; k < 14; k++) { const top = k >= 7, x = -HW + 0.35 + (k % 7) * 0.4, y = P0 + (top ? 1.775 : 1.275); const b = new THREE.Mesh(k % 3 ? new THREE.CylinderGeometry(0.07, 0.08, 0.3, 8) : new THREE.BoxGeometry(0.2, 0.3, 0.13), k % 3 === 0 ? canM : k % 3 === 1 ? hutM.bottle : canY); b.position.set(x, y + 0.15, HD - 0.2); sh.add(b); }
    for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(canG, k % 2 ? canY : canM); c.position.set(-0.55 + k * 0.36, sill + 0.23, -HD - 0.15); c.rotation.y = (k - 1.5) * 0.12; c.castShadow = true; sh.add(c); } // cans set out on the counter
    for (let k = 0; k < 3; k++) { const d = new THREE.Mesh(drumG, drumM); d.position.set(HW + 0.55, P0 + 0.24, -0.9 + k * 0.66); d.castShadow = true; sh.add(d); } // drums by the side wall
    { const d = new THREE.Mesh(drumG, drumM); d.rotation.x = Math.PI / 2; d.rotation.z = 0.3; d.position.set(-HW - 0.55, P0 - 0.02, -0.6); d.castShadow = true; sh.add(d); }
    for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(canG, k % 2 ? canM : canY); c.position.set(-HW - 0.45 + (k % 3) * 0.3, P0 - 0.02 + 0.18 + Math.floor(k / 3) * 0.37, 0.3); c.castShadow = true; sh.add(c); }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.52), sign); sg.position.set(0, P0 + 1.9, -HD - 0.04); sg.rotation.y = Math.PI; sh.add(sg);
    const lt = makeHurricane(THREE, {}).g; lt.scale.setScalar(1.6); lt.position.set(-1.25, P0 + 1.25, -HD - 0.75); sh.add(lt); // hung from the verandah eave
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexMain(), color: '#ffb866', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6 })); gl.scale.setScalar(1.7); gl.position.set(-1.25, P0 + 1.42, -HD - 0.86); sh.add(gl); S.gl = gl;
    const man = new THREE.Group(); man.position.set(0.15, 0.3, -0.6); man.rotation.y = Math.PI; sh.add(man); (window._merged || (window._merged = [])).push(mergeStatic(THREE, mergeGeometries, sh, { skip: [lt, man] })); S.man = man; S.tip = g.localToWorld(new THREE.Vector3(0, 0, -5.5)); S.g = g; } }
function glowTexMain() { if (glowTexMain.t) return glowTexMain.t; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return glowTexMain.t = new THREE.CanvasTexture(c); }
let shopNear = null, shopHintT = 0;
function shopTick(dt) { for (const S of SHOPS) if (!S.real && window.simpleFigure) { const f = window.simpleFigure('#6b4a2e', '#d9cdb4', '#e8e0cc', 0.97); S.real = { g: f, f }; S.man.add(f); if (window.missionCast) window.missionCast(f, ['tank', 'merchant', 'harvest'][SHOPS.indexOf(S) % 3]); }
  for (const S of SHOPS) { if (S.gl) S.gl.visible = !window._day; if (S.real && S.real.f && S.real.f.userData.real) S.real = S.real.f.userData.real; } // the lamp is out by day; missionCast drives the shopkeeper's clip
  if (foot || posterMode) { shopNear = null; return; }
  shopNear = SHOPS.find(S => Math.hypot(B.x - S.tip.x, B.z - S.tip.z) < 16 && boatSpeed(B) < 1.6) || null;
  if (shopNear && (shopHintT -= dt) < 0) { shopHintT = 3.4; footMsg(fuelFull() ? 'Fuel cans full · ৳ ' + WALLET.t : '<kbd>B</kbd> buy engine oil · ৳' + FUEL_P + ' a can · you have ৳ ' + WALLET.t, 3.5); } }
function buyFuel() { if (!shopNear) return; if (fuelFull()) { footMsg('Fuel cans full', 2); return; } if (WALLET.t < FUEL_P) { footMsg('Not enough taka · deliver honey to earn more', 3); return; }
  WALLET.t = WALLET.t - FUEL_P; addCans(1); engBtn && engBtn(); Sound.coin && Sound.coin(1.2); footMsg('Bought a can of oil · ৳ ' + WALLET.t + ' left', 3); shopHintT = 3.2; if (shopNear.real && shopNear.real.play) shopNear.real.play('talk'); setTimeout(() => shopNear && shopNear.real && shopNear.real.play && shopNear.real.play('idle'), 2500); }
window._buyFuel = buyFuel;
await built('boat');
scene.add(...makeUnder(THREE, { pts: under.map(p => inClear2(p[0], p[2]) || (FIRE22 && fireBare(p[0] + OX, p[2] + OZ)) ? [p[0], -60, p[2], p[3]] : p) /* swept yards */, rng }).map(m => { m.castShadow = false; return chunkify(m); }));
south(true); if (underS.length) scene.add(...makeUnder(THREE, { pts: underS, rng }).map(m => { m.castShadow = false; return chunkify(m); })); south(false);
if (HI && TIE) { const T = (arr, r) => arr.map(p => ({ x: p.x, z: p.z, r })); const hf = makeHifi(THREE, { groundY, bankD, canvasTex, centre: TIE, radius: 130, uTime: U.time, clear: (x, z) => CLEAR.some(c => Math.hypot(x - c[0], z - c[1]) < c[2]),
    trunkPts: [...T(keora, 3.2), ...T(sundari, 2.4), ...T(garjan, 3.4), ...T(saps, 0.9), ...T(shrubs, 2.2), ...T(snags, 1.6)] }); scene.add(...hf); window._hifi = hf;
  const tx = -TIE.nz, tz = TIE.nx, F = FOOT0 || { x: TIE.x + TIE.nx * 20, z: TIE.z + TIE.nz * 20 }, hero = [[-27, 4], [-17, 6.5], [-8.5, 4.5], [9.5, 5], [18, 7], [28, 4.5], [-12, 15], [12, 17], [-20, 26], [21, 28]].map(([k, d]) => [TIE.x + TIE.nx * d + tx * k, TIE.z + TIE.nz * d + tz * k]).concat([[F.x + tx * 8, F.z + tz * 8], [F.x - tx * 9, F.z - tz * 9], [F.x + TIE.nx * 10 + tx * 4, F.z + TIE.nz * 10 + tz * 4], [F.x + TIE.nx * 13 - tx * 7, F.z + TIE.nz * 13 - tz * 7]]).filter(p => bankD(p[0], p[1]) > 1.2);
  loadHifiModels(THREE, GLTFLoader, { hero, scene, groundY, bankD, centre: TIE, clear: (x, z) => CLEAR.some(c => Math.hypot(x - c[0], z - c[1]) < c[2] * 0.8), v: '?v=358' }); }
const MEAD = makeMeadows(THREE, { meadows: MEADOWS, meadowK, groundY, rng }); scene.add(chunkify(MEAD.grass), MEAD.herd); window.makeChital = MEAD.makeDeer; // Bonbibi's deer uses the same chital
// shader warm-up (Dec 21): a mesh compiles its shaders the first frame it is drawn, which froze the game for a moment (the storm's lightning tiger, the scanned lantern up close).
// warmAll draws everything once with culling off; warmObj draws a fresh model just behind the camera for a few frames, so its first real appearance costs nothing
let warmN = 3; const warmL = [], warmHeld = [];
window.warmAll = (n = 2) => { warmN = Math.max(warmN, n); };
window.warmObj = o => { if (!o) return; o.traverse(m => { if (m.isMesh) m.frustumCulled = false; m.userData.noGround = true; });
  const add = () => { scene.add(o); let sk = false; o.traverse(m => { sk = sk || m.isSkinnedMesh; }); const b = sk ? new THREE.Box3(new THREE.Vector3(-2, -2, -2), new THREE.Vector3(2, 2, 2)).translate(o.position) /* measuring a body point by point takes 5 to 20 ms */ : new THREE.Box3().setFromObject(o), r = b.isEmpty() ? 0 : Math.max(b.min.distanceTo(o.position), b.max.distanceTo(o.position)); warmL.push({ o, n: 3, back: 3 + Math.min(r, 40) }); /* a boat is longer than 3 m: its bow stuck through the lens for a moment */ }; // then one real draw picks up the shadow and occlusion variants
  if (window._gpuLeft !== undefined) { const L = document.getElementById('load'); if (!L || L.classList.contains('out')) return add(); } // there a drawn thing is made ready a few milliseconds a picture (gpu/three.js); compileAsync makes all of it in one go
  try { const rt = renderer.getRenderTarget(); renderer.setRenderTarget(composer.readBuffer); const p = renderer.compileAsync(o, camera, scene); renderer.setRenderTarget(rt); p.then(add, add); } catch (e) { add(); } }; // compiles off the main thread where the browser allows it
const warmFwd = new THREE.Vector3();
// Dec 24: "once" used to mean the whole map in full, 70-110 million triangles in one frame, and an iPad's graphics chip gave up. What is out of sight now draws one triangle of
// one copy: enough to compile its shader and send its data. What is in sight is left as it is
const warmFr = new THREE.Frustum(), warmPM = new THREE.Matrix4();
function warmPre() { camera.getWorldDirection(warmFwd); for (const w of warmL) { w.o.position.copy(camera.position).addScaledVector(warmFwd, -w.back); w.o.updateMatrixWorld(true); } // v242 works out all places before this line, so without the update a new model hung in the air for a moment
  if (warmN <= 0) return; camera.updateMatrixWorld(); warmFr.setFromProjectionMatrix(warmPM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const seen = new Set(), rest = [];
  const walk = (o, hid) => { if (o.isLOD) { warmHeld.push([o, 'lod', o.autoUpdate]); o.autoUpdate = false; for (const l of o.levels) if (!l.object.visible) { warmHeld.push([l.object, 'vis', false]); l.object.visible = true; l.object.userData.warmHid = true; } }
    if (o.userData.warmHid) { hid = true; delete o.userData.warmHid; } if (o.userData.warm && !o.visible) { warmHeld.push([o, 'vis', false]); o.visible = true; hid = true; }
    if (o.isMesh || o.isPoints || o.isLine) { if (!hid && (!o.frustumCulled || warmFr.intersectsObject(o))) seen.add(o.geometry); else rest.push(o); } else if (o.isSprite && o.frustumCulled) { warmHeld.push([o, 'fc', true]); o.frustumCulled = false; }
    for (const c of o.children) walk(c, hid); };
  walk(scene, false); const thin = new Set();
  for (const o of rest) { const g = o.geometry, r = g.drawRange; if (o.isInstancedMesh) { warmHeld.push([o, 'n', o.count]); o.count = seen.has(g) ? 0 : Math.min(o.count, 1); /* 0: the shape and its shader are drawn in sight, only the places are sent */ } else if (seen.has(g)) continue; /* the same shape is in sight already */
    if (!seen.has(g) && !thin.has(g)) { thin.add(g); warmHeld.push([g, 'dr', [r.start, r.count]]); r.count = Math.min(r.count, 3); } if (o.frustumCulled) { warmHeld.push([o, 'fc', true]); o.frustumCulled = false; } } }
function warmPost() { for (let i = warmL.length - 1; i >= 0; i--) { const w = warmL[i]; if (window._gpuLeft && (w.more = (w.more || 0) + 1) < 90) continue; /* its turn has not come yet (gpu/three.js) */ if (--w.n <= 0) { w.o.userData.warmed = true; scene.remove(w.o); warmL.splice(i, 1); } }
  if (warmN <= 0) return; warmN--; for (const [o, k, v] of warmHeld) { if (k === 'lod') o.autoUpdate = v; else if (k === 'vis') o.visible = v; else if (k === 'n') o.count = v; else if (k === 'dr') o.setDrawRange(v[0], v[1]); else o.frustumCulled = v; } warmHeld.length = 0; }

// fishing nets on bamboo stakes, as seen in the khals
const netTex = canvasTex(128, g => { g.strokeStyle = 'rgba(230,225,205,.9)'; g.lineWidth = 1.2; for (let i = 0; i <= 128; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } });
netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping;
const stakeM = lam({color:'#b39a68'}), netM = new THREE.MeshLambertMaterial({map:netTex, color:'#8c876c', transparent:true, alphaTest:0.3, side:THREE.DoubleSide, depthWrite:false});
const nets = new THREE.Group(); scene.add(nets);
for (let ni = 0, tries = 0; ni < 9 && tries < 400; tries++) {
  const p0 = place(-0.3, 0.3, 1); if (Math.hypot(p0.x - SX, p0.z - SZ) < 25) continue;
  const P = d => new THREE.Vector3(p0.x + p0.nx * d, 0, p0.z + p0.nz * d);
  let dEnd = -1.2; for (let d = -1.2; d >= -6; d -= 0.6) { const q = P(d); if (bankD(q.x, q.z) > d + 0.8) break; dEnd = d; }
  if (dEnd > -2.4) continue; ni++;
  const a = P(1.2), b = P(dEnd);
  for (let d = 1.2; d >= dEnd; d -= 1.2) { const q = P(d), st = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 4.4, 6), stakeM); st.position.set(q.x, height(q.x, q.z) + 1.4 + (d < 0 ? 0 : 0.3), q.z); st.rotation.z = (rng() - 0.5) * 0.12; nets.add(st); }
  const len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5), ng = new THREE.PlaneGeometry(len, 1.7);
  netTex.repeat.set(len * 2, 3.4);
  const net = new THREE.Mesh(ng, netM); net.position.set(mid.x, 0.35, mid.z); net.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x); nets.add(net);
}

for (let i = 0; i < 15000; i++) rng(); // the old rain drew this many numbers here: without them everything planted below would stand somewhere else


// floating water hyacinth (kochuripana), rides the tide
const floatG = new THREE.Group(); scene.add(floatG);
// Dec 20: real kochuripana rosettes with flower spikes, and shapla (water lily) patches with pads, flowers and buds (src/flora.js)
const flora = makeFloats(hyac, rng); floatG.add(flora); window._flora = flora.userData.counts; { const ims = []; flora.traverse(o => { if (o.isInstancedMesh && o.count > 64) ims.push(o); }); for (const m of ims) { const par = m.parent; par.remove(m); par.add(chunkify(m)); } } // water plants span the whole map: draw only the chunks near the camera
// drifting hyacinth rafts: they ride the tidal current, so the player can read the flow
const rafts = flora.userData.rafts(40); for (const c of rafts.hold) { const w = waterNear(SX, SZ, 110) || [SX, SZ]; c.position.set(w[0], 0.02, w[1]); c.userData.fl = 1; floatG.add(c); } floatG.add(rafts.all); rafts.ride();

// mist
const mistTex = canvasTex(128, (g, S) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const mists = []; let mistK = 0;
for (let i = 0; i < 70; i++) {
  const { x, z } = place(-10, 8, 1);
  const m = new THREE.Sprite(new THREE.SpriteMaterial({map:mistTex, transparent:true, depthWrite:false, opacity:0.2}));
  const sy = 5 + rng() * 5; m.position.set(x, sy * 0.42 + 0.4, z); m.scale.set(30 + rng() * 30, sy, 1); m.userData.p = rng() * 6.28; mists.push(m); scene.add(m);
}

// fireflies
for (let i = 0; i < 900; i++) { place(-1, 8, 1); rng(); rng(); } // the old fireflies drew these numbers: without them every tree planted after would move
// birds (birds.js): egret flocks crossing the river, egrets on the mud that lift off near the boat, bats at night
const birds = [];
const birdSys = createBirds({ THREE, scene, bankD, bankN, height, inTile });
// the shushuk (river dolphin, shushuk.js); its model comes a little after the start. journey.js calls it up
const shushuk = createShushuk({ THREE, scene, bankD, light: WU, clone: o => skClone(o), sfx: { splash: k => Sound.splash(k), blow: k => Sound.blow(k) }, load: done => later(() => setTimeout(() => fetch('shushuk.txt').then(r => r.text()).then(t => { const b = bytesOf(t); gltfLoader().parse(b.buffer, '', done, e => console.warn('shushuk model', e)); }).catch(e => console.warn('shushuk model', e)), 5000)) });
window._shushuk = shushuk;
// the pirates' boat (pirateboat.js): fetched the first time a mission wants one
window.bentTree = done => fetch('benttree.txt').then(r => r.text()).then(t => { const b = bytesOf(t); gltfLoader().parse(b.buffer, '', g => done(g.scene), e => console.warn('bent tree', e)); }).catch(e => console.warn('bent tree', e)); // nishi17.js, Mission 17
{ let M = null, W = null; window.mealModel = done => { const give = f => { const m = M.clone(); f(m); }; if (M) return give(done); if (W) return W.push(done); W = [done]; fetch('meal.txt').then(r => r.text()).then(t => { const b = bytesOf(t); gltfLoader().parse(b.buffer, '', g => { M = g.scene; M.traverse(o => { if (!o.isMesh) return; o.receiveShadow = true; o.castShadow = true; o.material.envMapIntensity = 0.35; for (const k of ['map', 'normalMap']) if (o.material[k]) o.material[k].anisotropy = 8; }); W.forEach(give); W = null; }, e => console.warn('meal', e)); }).catch(e => console.warn('meal', e)); }; } // a boatman's meal, modelled in Blender (blender-meal/): Missions 17 and 30
window.palmModel = done => fetch('palm.txt').then(r => r.text()).then(t => { const b = bytesOf(t); gltfLoader().parse(b.buffer, '', g => done(g.scene), e => console.warn('palm model', e)); }).catch(e => console.warn('palm model', e)); // palm.js
window.hilsaModel = done => fetch('hilsa.txt').then(r => r.text()).then(t => { const b = bytesOf(t); gltfLoader().parse(b.buffer, '', g => done(g.scene), e => console.warn('hilsa model', e)); }).catch(e => console.warn('hilsa model', e)); // hilsa.js, Mission 27
window.pirateBoat = createPirateBoat({ THREE, load: done => fetch('pirateboat.txt').then(r => r.text()).then(t => { const b = bytesOf(t); gltfLoader().parse(b.buffer, '', g => done(g.scene), e => console.warn('pirate boat model', e)); }).catch(e => console.warn('pirate boat model', e)) });

// boat: plank nouka with upswept bow, woven chhoi; placeholder majhi until the real model
const boat = new THREE.Group();
{
  const NK = buildNouka(THREE, { canvasTex, rng, vnoise }); boat.add(NK.boat); boat.userData.lamp = NK.lamp; boat.userData.lampGlass = NK.glass;
  { const EG = makeEngine(THREE), eg = EG.g; boat.userData.engWheel = EG.wheel; // engine.js
    // Dec 20 (Shawon): a little light on the engine so you can see it is running: an amber pilot bulb and a warm glow on the hull
    const bulbM = new THREE.MeshBasicMaterial({ color: '#ffb347', toneMapped: false }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), bulbM); bulb.position.set(0.14, 0.2, -0.12); eg.add(bulb); bulb.visible = false; bulb.userData.warm = true;
    const eL = new THREE.PointLight('#ffa040', 0, 3.2, 2); eL.name = 'engLight'; eL.position.set(0.1, 0.35, -0.1); 
    eg.position.set(-0.4, NK.sheerAt(0.8) + 0.02, 0.8 * NK.L); eg.traverse(o => { if (o.isMesh) o.castShadow = true; }); NK.boat.add(eg, eL); eL.position.add(eg.position); /* beside the engine, not in it: the old tales (Missions 23, 27, 28) hide the engine, and a light that is hidden makes every shader of the map anew (Jan 1) */ boat.userData.eng = eg; boat.userData.engBulb = bulb; boat.userData.engLight = eL; }
  (window._merged || (window._merged = [])).push(mergeStatic(THREE, mergeGeometries, NK.boat, { skip: [NK.haal, NK.lantern, boat.userData.eng] })); // merge.js
  const m = new THREE.Group(); m.position.set(0, -0.28, 2.55);
  const lungi = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.75, 10), lam({color:'#2b6a8a'})); lungi.position.y = 0.38;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.62, 10), lam({color:'#ece4d2'})); torso.position.y = 1.06;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), lam({color:'#7d5136'})); head.position.y = 1.55;
  const gam = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.05, 8, 16).rotateX(Math.PI / 2), lam({color:'#c0392b'})); gam.position.y = 1.62;
  m.add(lungi, torso, head, gam); // only stands in the boat if the real one cannot be had (noMajhi)
  // real majhi model: sits on a plank at the stern working the haal
  const mPivot = new THREE.Group(); mPivot.position.set(0, 0.02, 2.5); boat.add(mPivot); boat.userData.majhi = mPivot;
  { const sZ = 2.5, sY = NK.sheerAt(sZ / NK.L) - 0.16; boat.userData.seatY = sY; const pl = new THREE.Mesh(new THREE.BoxGeometry(NK.wAt(sZ / NK.L) * 1.9, 0.05, 0.42), new THREE.MeshStandardMaterial({ color: '#5a4430', roughness: 0.9 })); pl.position.set(0, sY - 0.03, sZ + 0.05); pl.castShadow = pl.receiveShadow = true; boat.add(pl); boat.userData.seatPlank = pl; boat.userData.floorY = NK.keelAt ? NK.keelAt(sZ / NK.L) + 0.12 : 0; }
  // Dec 20 (Shawon: "no lip movement"): the Meshy faces have no mouth rig, so each head gets a jaw morph target made here.
  // The face profile (front-most points near the middle line) gives the nose tip; the mouth is the dip just below it.
  // Lower-face points in front rotate down and back about a pivot behind the mouth, so the lips part when the morph is driven.
  window.setMouth = (root, k) => root && window._faces && window._faces.chat(root, k); // chatter without a recording; recorded lines go through faces.js
  window._faces = createFaces({ THREE, camera, boat, touch: () => TOUCH, warm: window.warmObj });
  const onMajhi = g => { window._majhiG = g;
    const body = g.scene, bb = new THREE.Box3().setFromObject(body), k = 1.72 / (bb.max.y - bb.min.y);
    body.scale.setScalar(k); body.position.y = -bb.min.y * k; body.rotation.y = Math.PI;
    // the pouch beside his bag was tied to the left forearm and flew about with it (Dec 31): it hangs from the belt. Four runs of points in majhi.txt; another model has another count and is left alone
    body.traverse(o => { const A = o.isSkinnedMesh && o.geometry.attributes; if (!A || A.position.count !== 22513) return; const hip = o.skeleton.bones.findIndex(b => /Hips$/.test(b.name)); if (hip < 0) return; for (const [a, b] of [[18301, 18308], [20980, 21035], [21041, 21097], [21159, 21164]]) for (let i = a; i <= b; i++) { A.skinIndex.setXYZW(i, hip, 0, 0, 0); A.skinWeight.setXYZW(i, 1, 0, 0, 0); } });
    body.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.material.metalness = 0; o.material.roughness = 0.85; o.material.envMapIntensity = 0.6; } });
    mPivot.add(body);
    // Meshy Pro model (Dec 20). Shawon: majhis sit and work the oar comfortably; the Meshy row/idle clips were too harsh.
    // So the body is posed in code: seated on the stern plank, legs and arms solved by 2-bone IK onto the haal grip, a slow breath;
    // his hello (window.majhiWave) is posed in code too: the wave clip was made for a standing man and flung the arm out with a limp hand (Dec 31).
    const ud = boat.userData, bn = {}; body.traverse(o => { if (o.isBone) bn[o.name.replace(/^mixamorig:?/, '')] = o; });
    if (bn.Hips && bn.RightHand && bn.LeftFoot) {
      ud.rig = bn; ud.bind = Object.values(bn).map(b => [b, b.quaternion.clone()]);
      const mixer = new THREE.AnimationMixer(body); ud.mixer = mixer;
      boat.updateMatrixWorld(true); const hp = boat.worldToLocal(bn.Hips.getWorldPosition(new THREE.Vector3()));
      mPivot.position.y += ud.seatY + 0.09 - hp.y; mPivot.position.z += 2.5 - hp.z;
      ud.hand = bn.RightHand;
    }
  };
  // model ships as base64 text (the host serves .txt, not .glb); parse it in-page
  const noMajhi = e => { console.warn('majhi model', e); if (!window._majhiG) { window._majhiBad = true; boat.add(m); } };
  const getMajhi = () => { const p = early.majhi || unpack('majhi.txt', 'majhi'); early.majhi = null; return p; };
  const mT0 = performance.now(); window._majhiComing = () => !window._majhiG && !window._majhiBad && performance.now() - mT0 < 25000; // the loading screen and the scenes wait for him; not for ever
  getMajhi().catch(() => new Promise(r => setTimeout(r, 1500)).then(getMajhi)).then(onMajhi).catch(noMajhi);
  // the Bengal tiger (Meshy model, rigged quadruped, clips cat_idle/cat_idle2/cat_walk/cat_run/horse_Jump_Canter); journey.js asks for copies
  let tigerSrc = null;
  later(() => fetch('tiger.txt').then(r => r.text()).then(t => { const b = bytesOf(t); gltfLoader().parse(b.buffer, '', g => { tigerSrc = g; { const W = window.tigerClone(); if (W) { W.mats.forEach(m => m.opacity = 0.01); window.warmObj(W.g); } } }, e => console.warn('tiger model', e)); }).catch(e => console.warn('tiger model', e)));
  window.tigerClone = () => { if (!tigerSrc) return null;
    const inner = skClone(tigerSrc.scene); inner.rotation.y = Math.PI; inner.scale.setScalar(1.55); // model faces +z and is 1.36 m long; the game's tiger faces -z, ~2.1 m nose to rump
    const g = new THREE.Group(); g.add(inner); const mats = [];
    inner.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); const m = o.material; m.emissive = new THREE.Color('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.1; m.transparent = true; m.opacity = 0; mats.push(m); o.frustumCulled = false; o.castShadow = true; } });
    inner.updateMatrixWorld(true); const ear = inner.getObjectByName('head_02'), hb = ear ? ear.parent : inner;
    const eyeM = new THREE.MeshBasicMaterial({ color: '#ffd35a', transparent: true, opacity: 0 });
    for (const sx of [-0.048, 0.048]) { const p = new THREE.Vector3(sx, 0.655, 0.615).applyMatrix4(inner.matrixWorld); hb.worldToLocal(p); const e = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), eyeM); e.position.copy(p); hb.add(e); }
    const eyeP = new THREE.Object3D(); eyeP.position.set(0, 0.655, 0.615); inner.add(eyeP); inner.updateMatrixWorld(true); hb.attach(eyeP); // between the eyes, +z along the nose, moves with the head: a cloth can lie there (Mission 11)
    const mix = new THREE.AnimationMixer(inner), A = {}; for (const c of tigerSrc.animations) { A[c.name] = mix.clipAction(c); A[c.name].play(); A[c.name].setEffectiveWeight(0); }
    return { g, inner, mix, A, mats, eyeM, eyeP }; };
  // the crocodile (Meshy Smart Rig, no clips): tail sway and jaw are posed in code; journey.js asks for copies
  let crocSrc = null;
  later(() => fetch('croc.txt').then(r => r.text()).then(t => { const b = bytesOf(t); gltfLoader().parse(b.buffer, '', g => { crocSrc = g; { const W = window.crocClone(); if (W) window.warmObj(W.g); } }, e => console.warn('croc model', e)); }).catch(e => console.warn('croc model', e)));
  window.parseGlb = t => new Promise((ok, bad) => { const b = bytesOf(t); gltfLoader().parse(b.buffer, '', ok, bad); });
  window.crocClone = () => { if (!crocSrc) return null;
    const inner = skClone(crocSrc.scene); inner.updateMatrixWorld(true); // model faces +z, 15.4 units nose to tail; the game's croc faces -z, ~4.5 m
    const bone = n => inner.getObjectByName(n), q = new THREE.Quaternion(), J = [];
    const joint = (n, ax) => { const b = bone(n); if (!b) return null; b.parent.getWorldQuaternion(q); const a = new THREE.Vector3(...ax).applyQuaternion(q.clone().invert()).normalize(); const j = { b, a, bind: b.quaternion.clone() }; J.push(j); return j; };
    const tail = ['Bone_004', 'Bone_003', 'Bone_002'].map(n => joint(n, [0, 1, 0])).filter(Boolean), neck = joint('Bone_013', [0, 1, 0]), jaw = joint('Bone_024', [1, 0, 0]);
    inner.rotation.y = Math.PI; inner.scale.setScalar(0.29); inner.position.y = -0.28;
    const g = new THREE.Group(); g.add(inner);
    inner.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.frustumCulled = false; o.castShadow = true; } });
    const tq = new THREE.Quaternion();
    const pose = (t, sway, freq, open) => { for (const j of J) j.b.quaternion.copy(j.bind);
      tail.forEach((j, i) => { tq.setFromAxisAngle(j.a, Math.sin(t * freq - i * 0.9) * sway * (0.6 + i * 0.35)); j.b.quaternion.premultiply(tq); });
      if (neck) { tq.setFromAxisAngle(neck.a, -Math.sin(t * freq) * sway * 0.25); neck.b.quaternion.premultiply(tq); }
      if (jaw && open) { tq.setFromAxisAngle(jaw.a, open); jaw.b.quaternion.premultiply(tq); } };
    return { g, inner, pose }; };
  // the Mission 1 cast (Meshy Pro models made from Shawon's face photos, Humanoid rig, clips Idle_4 / Talk_with_Hands_Open / Walking / Running)
  // window.castClone(name) gives a fresh copy: { g, mix, A: { idle, talk, walking, running }, head, play(name) }
  const ARM = window._arms = window._arms || createArms(THREE); // elbows, wrists and fingers that work like a person's (arms.js)
  const castSrc = {}, CLR = window._clear = createClear({ THREE, bytes: bytesOf, camera }); // no arm goes through clothes or a bag (clear.js)
  // Dec 20: + bepari (Modhu Bazar buyer), fishseller, boatman (ghat boatman) and elder (the old majhi on the hail boat); these load 6 s later so the start is not slowed
  const CAST_H = window._CH = { /* Jan 2 (Shawon: "the scaling is not right"): the first nine people stood 1.9 m beside a majhi of 1.72 and women of 1.56 */ crew1: 1.72, crew2: 1.74, sardar: 1.7, monir: 1.77, pcrew: 1.72, elder: 1.64, bepari: 1.7, fishseller: 1.67, boatman: 1.71, nishi: 1.86, behula: 1.58, sonamia: 1.7, dukhe: 1.5, chital: 1.22, bonbibi: 1.6, goat: 0.78, honeypot: 0.4, villager: 1.68, sareew: 1.56, fruitman: 1.69, batik: 1.64, nana: 1.63, nani: 1.5, mom: 1.56, kid: 1.9 /* her figure is already scaled to 0.62 */, bawali: 1.7, wood1: 1.67, wood2: 1.64, guard: 1.76, dancer: 1.6, bride: 1.57, chairman: 1.74, kashem: 1.68, doctor: 1.7, jamal: 1.7, captive1: 1.7, captive2: 1.71, crab: 1.66, crew3: 1.72, pak1: 1.76, pak2: 1.74, razakar: 1.7, mowlana: 1.7, haripada: 1.68, rijvi: 1.75, maeen: 1.71, borshon: 1.72, sohel: 1.74, gohor: 1.67, hena: 1.58, mukti1: 1.68, badal: 1.65, gshawl: 1.74, gbrown: 1.66, gjeans: 1.73, gbeard: 1.72, ggrey: 1.68, gvest: 1.7, rcapt: 1.78, rred: 1.7, rgreen: 1.75, rsail: 1.74, rsold: 1.8, tank: 1.68, harvest: 1.66, hatman: 1.7, merchant: 1.72, turban: 1.72, boyb: 2.1, boyt: 2.28 /* like kid: their figures are scaled to about 0.62 */, purple: 1.56, rabeya: 1.56, maroon: 1.57, kurta: 1.58, yellow: 1.5, didima: 1.47, shawlw: 1.54, burqa: 1.56, scarf: 1.55, vegman: 0.92, spicew: 0.9 }; // metres from the sole to the top of the head; a new person needs a line here
  const fitH = (o, h) => { const bb = new THREE.Box3().setFromObject(o), k = h / Math.max(1e-3, bb.max.y - bb.min.y); o.scale.multiplyScalar(k); o.position.y -= bb.min.y * k; };
  // models that are only fetched when one of their people is about to be seen (mission.js castTick asks), and whose missing clips come from a shared skeleton
  const FREE30 = ['rcapt', 'rred', 'rgreen', 'rsail', 'rsold', 'tank', 'harvest', 'hatman', 'merchant', 'turban', 'boyb', 'boyt', 'purple', 'rabeya', 'maroon', 'kurta', 'yellow', 'didima', 'shawlw', 'burqa', 'scarf']; // Dec 30 (Shawon: "All 24"): free community people (CC0); r... = the Harmad crew, the rest = bazar, ghats and villages. vegman and spicew are still props: a seller sitting among the goods
  const PEOPLE = ['dukhe', 'villager', 'sareew', 'fruitman', 'batik', 'nana', 'nani', 'mom', 'kid', 'gshawl', 'gbrown', 'gjeans', 'gbeard', 'ggrey', 'gvest', ...FREE30]; // free community people (CC0): the bazar crowd, the pilgrims, the mother and her girl, six of Monir's men (g...) (Dec 23)
  const PARTY = new Set(['gshawl', 'gbrown', 'gjeans', 'gbeard', 'ggrey', 'gvest', 'villager', 'fruitman', 'batik']); // they need pcrew's dances (Mission 7)
  const castShare = { ...Object.fromEntries(PEOPLE.map(n => [n, PARTY.has(n) ? ['crew1', 'pcrew'] : ['crew1']])), bawali: ['crew1'], wood1: ['crew1', 'bawali', 'pcrew'], wood2: ['crew1', 'bawali', 'pcrew'], guard: ['crew1', 'bawali'], dancer: ['crew1', 'pcrew'], bride: ['crew1'], behula: ['crew1'], chairman: ['crew1'], kashem: ['crew1'], doctor: ['crew1'], jamal: ['crew1'], captive1: ['crew1'], captive2: ['crew1'], crab: ['crew1', 'bawali'], crew3: ['crew1', 'pcrew'], pak1: ['crew1'], pak2: ['crew1'], razakar: ['crew1'], mowlana: ['crew1'], haripada: ['crew1'], rijvi: ['crew1'], maeen: ['crew1'], borshon: ['crew1'], sohel: ['crew1'], gohor: ['crew1'], hena: ['crew1', 'pcrew'], ...Object.fromEntries(FREE30.map(n => [n, ['crew1']])), sareew: ['crew1', 'pcrew'] /* she dances in Mission 27 */, ...Object.fromEntries(['tank', 'harvest', 'merchant'].map(n => [n, ['crew1', 'pcrew']])) /* they dance at Monir's fire */, vegman: [], spicew: [], mukti1: ['crew1'], badal: ['crew1'], sonamia: ['crew1'], nishi: [] };
  const STOOP = new Set(['nishi', 'goat', 'honeypot', 'chital', 'rowboat', 'vegman', 'spicew', 'boyt']); // not people who stand
  window.castLazy = castShare; const castWait = {};
  // Dec 31: what is worked out for a new person (his clips turned to his bones, his stance) took up to 0.1 s in one go. During play it is done in small pieces, 4 ms a picture, one person after the other
  const covered = () => { const L = document.getElementById('load'); return window._dark || (!!L && !L.classList.contains('out')); }; /* nobody sees a stop behind the loading screen or while a scene waits in the dark for its people (mission.js) */ let sliceT = 0, heavyQ = Promise.resolve();
  const breathe = async () => { if (covered()) return; if (performance.now() - sliceT > Math.min(10, 4 + (window._castBusy || 0) / 4)) { /* longer pieces while many are waiting, or a crowd would come late on a phone */ await castFrame(); sliceT = performance.now(); } }, heavy = f => { const p = heavyQ.then(async () => { if (!covered()) await castFrame(); sliceT = performance.now(); return f(); }); heavyQ = p.catch(() => {}); return p; };
  // clips move between Meshy humanoids by bone name: rotations as they are, the hips' travel scaled to the new leg length
  const shareClips = async (G, from) => { const hip = o => { let h = null; o.traverse(b => { if (b.isBone && /Hips$/.test(b.name)) h = b; }); return h; }, a = hip(G.scene), b = hip(from.scene); if (!a || !b) return; const k = a.position.y / (b.position.y || 1), names = {}; G.scene.traverse(o => { if (o.isBone) names[o.name] = 1; });
    const tc = PEOPLE.includes(G.who) ? turnedClips(THREE, G, from) : null, arms = tc ? null : turnedArms(THREE, G, from, ARM.handOf);
    for (const c of from.raw || from.animations) { if (G.animations.some(x => x.name === c.name)) continue; await breathe(); if (tc) { const h = c.tracks.filter(t => /Hips\.position$/.test(t.name)).map(t => { const t2 = t.clone(); t2.name = a.name + '.position'; for (let q = 0; q < t2.values.length; q++) t2.values[q] *= k; return t2; }); G.animations.push(new THREE.AnimationClip(c.name, c.duration, [...tc.conv(c), ...h])); continue; } const turned = arms && arms(c), tr = []; for (const t of c.tracks) { const i = t.name.lastIndexOf('.'), bn = t.name.slice(0, i), pr = t.name.slice(i + 1); if (!names[bn]) continue; if (pr === 'quaternion') tr.push(turned && turned.get(t.name) || t); else if (pr === 'position' && /Hips$/.test(bn)) { const t2 = t.clone(); for (let q = 0; q < t2.values.length; q++) t2.values[q] *= k; tr.push(t2); } } G.animations.push(new THREE.AnimationClip(c.name, c.duration, tr)); } };
  // Dec 23 diagnosis: 53 people in view at the bazar were 15,000-30,000 triangles each, also in the mirror and the shadow map. cast/lod/<n>.txt holds the same
  // person at about 3,000 triangles (gltfpack -si 0.1), without pictures or clips: its geometry is put on the full model's own mesh and skeleton beyond ~35 m (castCull).
  const LOD_N = new Set(['sonamia', 'badal', 'batik', 'bawali', 'bepari', 'boatman', 'behula', 'bonbibi', 'bride', 'captive1', 'captive2', 'chairman', 'crab', 'crew1', 'crew2', 'crew3', 'dancer', 'doctor', 'elder', 'fishseller', 'fruitman', 'gbeard', 'gbrown', 'ggrey', 'gjeans', 'gshawl', 'gvest', 'guard', 'jamal', 'kashem', 'kid', 'mom', 'monir', 'mukti1', 'nana', 'nani', 'pak1', 'pak2', 'pcrew', 'razakar', 'mowlana', 'haripada', 'rijvi', 'maeen', 'borshon', 'sohel', 'gohor', 'gohor', 'hena', ...FREE30, 'sardar', 'sareew', 'villager', 'wood1', 'wood2']), castLod = window._castLod = new Map();
  const LIGHT = !/[?&]light=0/.test(location.search); // far-away people use lighter models (Shawon, Dec 23: "Good to go"); ?light=0 shows the full ones everywhere
  const castLodLoad = (n, G) => { if (!LIGHT || !LOD_N.has(n)) return; fetch('cast/lod/' + n + '.txt?v=358').then(r => r.ok ? r.text() : Promise.reject(r.status)).then(t => new Promise((ok, bad) => { const b = bytesOf(t); gltfLoader().parse(b.buffer, '', ok, bad); }))
    .then(L => { const F = [], Lm = []; G.scene.traverse(o => { if (o.isSkinnedMesh) F.push(o); }); L.scene.traverse(o => { if (o.isSkinnedMesh) Lm.push(o); });
      F.forEach((f, k) => { const l = Lm.find(x => x.material.name === f.material.name) || Lm[k]; if (!l) return; const g = l.geometry, si = g.attributes.skinIndex, map = l.skeleton.bones.map(b => f.skeleton.bones.findIndex(x => x.name === b.name)); if (map.some(i => i < 0)) return;
        const arr = new (window._gpu ? Uint32Array : Uint16Array)(si.count * 4); for (let i = 0; i < arr.length; i++) arr[i] = map[si.array[i]]; g.setAttribute('skinIndex', new THREE.BufferAttribute(arr, 4)); alike(g); g.boundingSphere = f.geometry.boundingSphere; g.boundingBox = f.geometry.boundingBox; castLod.set(f.geometry, g); }); }).catch(e => console.warn('cast lod ' + n, e)); };
  // Dec 24 (Shawon: "sometimes little lag" on the iMac and the MacBook). Measured on the iMac: when the boat comes to a place, its people all arrived within the same few frames
  // and each sent its pictures to the graphics chip in the frame it was first drawn: up to 30 pictures in one frame, a picture that stood still for 0.2-0.6 s, five or six times
  // in two seconds. Now the people come one after another, and each one's pictures go up one a frame before it is first drawn.
  const castFrame = () => new Promise(r => { const id = setTimeout(r, 60); requestAnimationFrame(() => { clearTimeout(id); r(); }); });
  const castTex = async g => { const T = new Set(); g.scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap']) if (m[k] && m[k].isTexture && m[k].image) T.add(m[k]); });
    for (const t of T) { try { renderer.initTexture(t); } catch (e) {} await castFrame(); } return g; };
  window._step = { tex: g => covered() ? g : castTex(g), rest: () => covered() ? null : castFrame() }; // pirateboat.js: its pictures one at a time, its parts one a picture
  const castGet = n => castGet1(n).catch(() => new Promise(r => setTimeout(r, 1500)).then(() => castGet1(n))), /* a second try */ castGet1 = n => fetch('cast/' + n + '.txt?v=358').then(r => r.ok ? r.text() : Promise.reject(r.status)).then(t => new Promise((ok, bad) => { const b = bytesOf(t); gltfLoader().parse(b.buffer, '', ok, bad); })).then(g => TOUCH ? castTex(g) : g); window.castBad = {};
  // WebGPU widens a model's bone numbers when it first sends them, and a light body comes with packed places: the same person then counted as three kinds of thing, each with a shader of its own to be made during play. Now all are alike from the start (Dec 31)
  const alike = g => { if (!window._gpu) return; const A = g.attributes, S = A.skinIndex, P = A.position; if (S && !(S.array instanceof Uint32Array && !S.isInterleavedBufferAttribute)) { const a = new Uint32Array(S.count * 4); for (let i = 0; i < S.count; i++) { a[i * 4] = S.getX(i); a[i * 4 + 1] = S.getY(i); a[i * 4 + 2] = S.getZ(i); a[i * 4 + 3] = S.getW(i); } g.setAttribute('skinIndex', new THREE.BufferAttribute(a, 4)); }
    if (P && (P.isInterleavedBufferAttribute || !(P.array instanceof Float32Array))) { const a = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { a[i * 3] = P.getX(i); a[i * 3 + 1] = P.getY(i); a[i * 3 + 2] = P.getZ(i); } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); } };
  const castDone = () => { window._castBusy--; window._castT = performance.now(); }, castTurn = f => { const p = (castTurn.q || Promise.resolve()).then(f), rest = t => new Promise(r => setTimeout(r, t)); castTurn.q = Promise.race([p.catch(() => {}), rest(12000)]).then(() => rest(TOUCH ? 150 : 0)); return p; } /* a phone unpacks one person at a time; one that fails or hangs does not hold up the others */, castLoad = n => castWait[n] || (window._castBusy = (window._castBusy || 0) + 1, window._castT = performance.now(), castWait[n] = (TOUCH ? castTurn(() => castGet(n)) : castGet(n).then(g => castTurn(() => castTex(g))))
    .then(async g => { g.who = n; const D = castShare[n] || []; for (const d of D) await castLoad(d); await heavy(async () => { for (const d of D) if (castSrc[d]) await shareClips(g, castSrc[d]); await breathe(); g.scene.traverse(o => { if (o.isSkinnedMesh) alike(o.geometry); }); if (!STOOP.has(n)) await upright(THREE, g, breathe); await breathe(); if (CAST_H[n]) fitH(g.scene, CAST_H[n]); }); if (n !== 'nishi' && !(STOOP.has(n) && n !== 'boyt')) { const L = []; g.scene.traverse(o => { if (o.isSkinnedMesh) L.push(o); }); CLR.load(n, L); } castSrc[n] = g; castLodLoad(n, g); setTimeout(() => { const W = window.castClone && window.castClone(n); if (W) window.warmObj(W.g); }, 0); if (n === 'honeypot') window.potModel = g.scene; }).catch(e => { window.castBad[n] = true; console.warn('cast ' + n, e); }).then(castDone));
  later(() => { for (const n of ['sardar', 'honeypot', 'crew1', 'crew2', 'monir', 'pcrew']) castLoad(n); });
  // Meshy community models (CC0, free on Pro; remeshed and rigged with Meshy's free steps): the bazar crowd, a goat, the honey pot
  let mkChital = null; window.chital = () => { if (!castSrc.chital) { castLoad('chital'); return null; } return (mkChital || (mkChital = makeDeerRig(THREE, skClone)))(castSrc.chital.scene); }; // the real spotted deer (deer.js), fetched when first wanted
  later(() => setTimeout(() => { for (const n of ['elder', 'bepari', 'fishseller', 'boatman', 'goat', 'rowboat', 'bonbibi']) castLoad(n); }, TITLE ? 1500 : 6000));
  // a Meshy community wooden boat (CC0) for the tied-up and passing boats: 5.2 m long along z, keel about 0.35 m under the water
  window.boatModel = now => { const src = castSrc.rowboat; if (!src) { if (now) castLoad('rowboat'); /* a scene that needs it at once does not wait the six seconds */ return null; } const m = src.scene.clone(), w = new THREE.Group(); m.scale.setScalar(2.72); m.rotation.y = Math.PI / 2; m.position.y = 0.32; w.userData.hull = true;
    m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.material.metalness = 0; o.material.roughness = 0.9; } }); w.add(m); w.add(boatFloor(m)); return w; };
  // Dec 23: the floor of the bare hull lies under the waterline, so the river showed inside. Loose boards just above it, cut to the hull's own shape; people in these boats stand on them
  let floorG = null, floorM = null; const FLOOR_Y = 0.2;
  function boatFloor(m) { if (!floorG) { m.updateMatrixWorld(true); const N = 26, L = 2.6, half = new Float32Array(N), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
      m.traverse(o => { if (!o.isMesh) return; const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count, Q = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).toArray(Q, i * 3); const at = (i, t) => t.fromArray(Q, (I ? I.getX(i) : i) * 3); // each corner is placed once, not six times
        for (let i = 0; i < n; i += 3) for (let e = 0; e < 3; e++) { at(i + e, a); at(i + (e + 1) % 3, b); if ((a.y - FLOOR_Y) * (b.y - FLOOR_Y) > 0 || a.y === b.y) continue; v.lerpVectors(a, b, (FLOOR_Y - a.y) / (b.y - a.y)); const k = Math.floor((v.z + L) / (2 * L) * N); if (k >= 0 && k < N) half[k] = Math.max(half[k], Math.abs(v.x)); } }); // where the hull crosses the floor's height
      const pos = [], col = []; const w = 2 * L / N; for (let k = 0; k < N; k++) { const h = Math.min(half[k], half[Math.max(0, k - 1)] || half[k], half[Math.min(N - 1, k + 1)] || half[k]) - 0.03; if (h < 0.08) continue; const z0 = -L + k * w + 0.006, z1 = -L + (k + 1) * w - 0.006, t = 0.75 + 0.35 * Math.abs(Math.sin(k * 12.9898) * 43758.5453 % 1), y = FLOOR_Y + 0.006 * (k % 3 - 1);
        for (const [x, zz, yy] of [[-h, z0, y], [-h, z1, y], [h, z1, y], [-h, z0, y], [h, z1, y], [h, z0, y], [-h, z0 - 0.02, y - 0.03], [-h, z1 + 0.02, y - 0.03], [h, z1 + 0.02, y - 0.03], [-h, z0 - 0.02, y - 0.03], [h, z1 + 0.02, y - 0.03], [h, z0 - 0.02, y - 0.03]]) { pos.push(x, yy, zz); const c = yy < y ? 0.18 : t; col.push(c, c, c); } } // each board, and a dark layer under the gaps
      floorG = new THREE.BufferGeometry(); floorG.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); floorG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); floorG.computeVertexNormals(); floorM = new THREE.MeshStandardMaterial({ color: '#5a4836', vertexColors: true, roughness: 0.95, metalness: 0, side: THREE.DoubleSide }); window._floorHalf = [...half].map(x => +x.toFixed(2)); }
    const f = new THREE.Mesh(floorG, floorM); f.receiveShadow = true; return f; }
  // the same body in other clothes: cloth colours are turned around the colour wheel, skin tones and greys stay
  window.castTint = (R, a) => R.g.traverse(o => { if (!o.isMesh) return; const m = o.material, was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { was && was.call(m, s, r); s.uniforms.uTurn = { value: a, own: 'uTurn' }; /* own: each material keeps its number, all share one shader (gpu/compile.js) */ s.fragmentShader = 'uniform float uTurn;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { vec3 c = diffuseColor.rgb; float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), sat = (mx - mn) / max(mx, 1e-3);
      float skin = step(c.b, c.g) * step(c.g, c.r) * smoothstep(0.12, 0.3, c.g / max(c.r, 1e-3)) * (1.0 - smoothstep(0.80, 0.92, c.g / max(c.r, 1e-3)));
      vec3 k = vec3(0.57735); float cs = cos(uTurn), sn = sin(uTurn); vec3 t = c * cs + cross(k, c) * sn + k * dot(k, c) * (1.0 - cs);
      diffuseColor.rgb = mix(c, clamp(t, 0.0, 1.0), smoothstep(0.12, 0.35, sat) * (1.0 - skin)); }`); }; m.customProgramCacheKey = () => 'turn'; m.needsUpdate = true; });
  window.castReady = n => { if (!castSrc[n]) castLoad(n); return !!castSrc[n]; }; // fetches a person ahead of need and says when it is here
  window.castClone = n => { const src = castSrc[n]; if (!src) { if (castShare[n]) castLoad(n); return null; }
    const g = skClone(src.scene), bn = {};
    g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); const hd = o.material.name === 'head'; o.material.metalness = hd ? 1 : 0; o.material.roughness = hd ? 1 : 0.85; /* 'head': its own map marks the hair */ o.material.envMapIntensity = 0.6; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } if (o.isBone) bn[o.name.replace(/^mixamorig:?/, '')] = o; });
    const mix = new THREE.AnimationMixer(g), A = {}, on = (k, get) => Object.defineProperty(A, k, { configurable: true, enumerable: true, get, set(v) { Object.defineProperty(A, k, { value: v, writable: true, configurable: true, enumerable: true }); } });
    for (const c of src.animations) { const k = c.name.toLowerCase().replace(/^dog_/, ''), a = () => mix.clipAction(c); /* a movement is tied to his bones when he first makes it: all of them at once was most of the work of a new person */ on(k.split('_')[0], a); on(k, a); } // goat: dog_walk -> walk, dog_dog_over -> dog (its idle); full names too (funnydancing_01, sitting_clap, sneaky_walk)
    const R = { g, mix, A, bn, arms: null, head: bn.Head || g, cur: null, far: false, meshes: [] }; g.traverse(o => { if (o.isMesh) R.meshes.push(o); }); R.n0 = n; if (n !== 'nishi' && n !== 'goat' && n !== 'honeypot' && n !== 'chital' && n !== 'rowboat') ARM.adopt(R, n); R.geo0 = R.meshes.map(m => m.geometry); /* for faces.js */ (window._castAll || (window._castAll = [])).push(R);
    const raw = (k, fade = 0.4) => { const a = A[k]; if (!a || R.cur === a) return; a.reset().setEffectiveWeight(1).play(); if (k === 'idle' || k === 'talk') { a.time = Math.random() * a.getClip().duration; a.timeScale = 0.88 + Math.random() * 0.24; } /* nobody moves in step with his neighbour */ if (R.cur) R.cur.crossFadeTo(a, fade, false); R.cur = a; };
    const pick = k => R.gait && (k === 'idle' || k === 'talk' || k === 'dog') && A[R.gait] ? R.gait : R.chat && k === 'idle' ? 'talk' : k; /* R.gait: he is being moved over the ground, so he walks (mission.js gaits) */ R.play = (k, fade) => { R.asked = k; raw(pick(k), fade); }; R.redo = fade => { if (R.asked === 'idle' || R.asked === 'talk' || R.asked === 'dog' || !R.asked) raw(pick(R.asked || 'idle'), fade ?? 0.6); }; // R.chat: life.js gives him the word in a chat
    R.play(A.idle ? 'idle' : 'dog', 0);
    // sitting on the boat's floor with the knees up: legs and arms are aimed bone by bone (absolute, so the running idle clip never piles up on it)
    R.sit = (bench, low) => { if (R.sitQ) return; g.updateMatrixWorld(true); const inv = g.getWorldQuaternion(new THREE.Quaternion()).invert(), P = (b) => g.worldToLocal(b.getWorldPosition(new THREE.Vector3())), hip = P(bn.Hips).y; let Q = [];
      const aim = (a, b, dir) => { if (!bn[a] || !bn[b]) return; const f = P(bn[b]).sub(P(bn[a])).normalize(), r = new THREE.Quaternion().setFromUnitVectors(f, new THREE.Vector3(...dir).normalize()), gq = inv.clone().multiply(bn[a].getWorldQuaternion(new THREE.Quaternion())), pq = inv.clone().multiply(bn[a].parent.getWorldQuaternion(new THREE.Quaternion())); bn[a].quaternion.copy(pq.invert().multiply(r.multiply(gq))); g.updateMatrixWorld(true); Q.push([bn[a], bn[a].quaternion.clone()]); };
      // flat on the planks, face down, arms over the head (R.lie): worked out from the standing body, before he sits
      if (!R.lieQ) { const was = Object.values(bn).map(b => [b, b.quaternion.clone()]); for (const [s, x] of [['Left', 1], ['Right', -1]]) { aim(s + 'UpLeg', s + 'Leg', [x * 0.09, -1, 0]); aim(s + 'Leg', s + 'Foot', [x * 0.03, -1, -0.04]); aim(s + 'Foot', s + 'ToeBase', [x * 0.2, -0.9, 0.4]); aim(s + 'Arm', s + 'ForeArm', [x * 0.9, 0.3, 0.16]); aim(s + 'ForeArm', s + 'Hand', [-x * 0.5, 0.85, 0.1]); } R.lieQ = new Map(Q); Q = []; for (const [b, q] of was) b.quaternion.copy(q); g.updateMatrixWorld(true); }
      // Dec 24: on the floor the feet stand ON it, knees up, worked out from each body's own legs (one pose for all put the shins through boat floors and the ground). low: a rower's thwart, his feet are deeper down
      const k = g.scale.y, len = (a, b) => bn[a] && bn[b] ? P(bn[a]).distanceTo(P(bn[b])) * k : 0.4, fl = !bench && !low && bn.LeftFoot && bn.LeftToeBase && bn.LeftUpLeg ? (() => { const sh = len('LeftLeg', 'LeftFoot'), th = len('LeftUpLeg', 'LeftLeg'), a = Math.max(0.05, Math.min(0.12, P(bn.LeftFoot).y * k)), h0 = 0.13 + (P(bn.LeftUpLeg).y - hip) * k, up = Math.max(0.3, Math.min(0.86, (a + 0.92 * sh - h0) / th)), dn = Math.max(0.3, Math.min(0.97, (h0 + th * up - a) / sh)), tl = len('LeftFoot', 'LeftToeBase'); return { up, dn, toe: Math.max(-0.7, Math.min(0, (P(bn.LeftToeBase).y - P(bn.LeftFoot).y) * k / tl)) }; })() : null;
      for (const [s, x] of [['Left', 1], ['Right', -1]]) { if (fl) { aim(s + 'UpLeg', s + 'Leg', [x * 0.26, fl.up, Math.sqrt(Math.max(0.05, 0.93 - fl.up * fl.up))]); aim(s + 'Leg', s + 'Foot', [-x * 0.08, -fl.dn, Math.sqrt(Math.max(0.01, 0.99 - fl.dn * fl.dn))]); } else if (bench) { aim(s + 'UpLeg', s + 'Leg', [x * 0.16, -0.05, 1]); aim(s + 'Leg', s + 'Foot', [0, -1, 0.06]); } else { aim(s + 'UpLeg', s + 'Leg', [x * 0.3, 0.42, 0.86]); aim(s + 'Leg', s + 'Foot', [-x * 0.12, -0.97, 0.22]); } aim(s + 'Foot', s + 'ToeBase', fl ? [x * 0.15, fl.toe, Math.sqrt(1 - fl.toe * fl.toe)] : [x * 0.15, -0.25, 1]); aim(s + 'Arm', s + 'ForeArm', [x * 0.28, -0.72, 0.62]); aim(s + 'ForeArm', s + 'Hand', [-x * 0.45, 0.12, 0.88]); }
      let own = 0; if (fl) for (let q = g.parent; q; q = q.parent) if (q === boat) own = 0.05; /* the majhi's own boat rises toward the bow: a little higher keeps toes inside the planks */ R.sitB = !!bench; R.sitQ = Q; R.sitY = hip * g.scale.y - (bench ? 0.55 : 0.13) - own; /* hip is in the model's own size: women and elders are scaled down and used to sink through the floor */ g.position.y -= R.sitY; }; R.stand = () => { if (!R.sitQ) return; R.lie(0); R.sitQ = null; g.position.y += R.sitY; };
    R.lie = k => { if (!R.sitQ || k === (R.lieK || 0)) return; g.position.y += (k - (R.lieK || 0)) * R.sitY; R.lieK = k; }; // 0 sitting, 1 stretched out; his mission turns the whole figure over
    { const up = mix.update.bind(mix); const _f = new THREE.Vector3(), _d = new THREE.Vector3(), _r = new THREE.Quaternion(), _w = new THREE.Quaternion(), _p2 = new THREE.Quaternion(), _i = new THREE.Quaternion();
      mix.update = dt => { const LF = R.life && window._life; CLR.undo(R); if (R.armC) ARM.begin(R); if (LF) LF.undo(R); up(dt); if (R.sitQ) for (const [b, q] of R.sitQ) { b.quaternion.copy(q); if (R.lieK) b.quaternion.slerp(R.lieQ.get(b) || q, R.lieK); } if (R.sitQ && R.armC && !R.lieK && !R.arms && !(R.hands && (!R.hands.grips || R.hands.grips.Left && R.hands.grips.Right))) ARM.lap(R, R.sitB); if (LF) LF.pose(R, dt); if (R.arms && R.armC) ARM.hold(R, R.arms); if ((R.hands || R.held) && window._holds) window._holds.carry(R, dt);
        if (R.arms && !R.armC) { g.updateWorldMatrix(true, false); g.getWorldQuaternion(_i); for (const [a, b, dir] of R.arms) { const A1 = bn[a], B1 = bn[b]; if (!A1 || !B1) continue; A1.updateWorldMatrix(true, true); _f.setFromMatrixPosition(B1.matrixWorld).sub(_d.setFromMatrixPosition(A1.matrixWorld)).normalize(); _d.set(...dir).normalize().applyQuaternion(_i); _r.setFromUnitVectors(_f, _d); A1.getWorldQuaternion(_w); A1.parent.getWorldQuaternion(_p2); A1.quaternion.copy(_p2.invert().multiply(_r.multiply(_w))); A1.updateWorldMatrix(false, true); } } // arms held up: a stick, a gun, a pole on the shoulder
        if (R.tail) R.tail(dt); // hands on something that moves (Mission 27)
        if (R.armC && !R.far) ARM.settle(R);
        CLR.apply(R, n, bn, g, dt);
        return mix; }; }
    if (n === 'boatman') addGlasses(g, R.head); // his photo has clear glasses; the 3D model lost them
    if (SPECS[n]) addSpecs(g, R.head, SPECS[n]);
    return R; };
  // thin clear-rimmed glasses, built in the model's own space (it faces +z) and then parented to the head bone so they move with it
  // glasses copied from the people's own photos. Eye places are measured on each model (metres from the head bone): ex, y, z of the lens; w, h half size; p corner shape (2 = round, 5 = square); r frame thickness
  const SPECS = { doctor: { ex: 0.0395, y: 0.142, z: 0.137, w: 0.0315, h: 0.0295, p: 2.1, r: 0.0014, col: '#2b2523', met: 0.7, ear: [0.099, 0.146, 0.005] },
    jamal: { ex: 0.0375, y: 0.133, z: 0.157, w: 0.0325, h: 0.0215, p: 4.2, r: 0.0026, col: '#101112', met: 0, ear: [0.094, 0.142, 0.01] },
    chairman: { ex: 0.0375, y: 0.123, z: 0.139, w: 0.0345, h: 0.0265, p: 4.6, r: 0.0021, col: '#8a6a55', met: 0.1, top: '#1b1a1a', ear: [0.096, 0.13, 0.005] } };
  function addSpecs(g, head, E) { if (!head || head === g) return; g.updateMatrixWorld(true);
    const hp = g.worldToLocal(head.getWorldPosition(new THREE.Vector3())), G = new THREE.Group(), rim = new THREE.MeshStandardMaterial({ color: E.col, metalness: E.met, roughness: 0.32 }), arm = E.top ? new THREE.MeshStandardMaterial({ color: E.top, metalness: 0.5, roughness: 0.35 }) : rim,
      lens = new THREE.MeshStandardMaterial({ color: '#cfd8e6', metalness: 0, roughness: 0.04, transparent: true, opacity: 0.1, depthWrite: false });
    const bar = (a, b, r, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 6), m); q.position.copy(A).lerp(B, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); G.add(q); };
    for (const sx of [-1, 1]) { const pt = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = 2 / E.p; pt.push(new THREE.Vector3(Math.sign(c) * Math.pow(Math.abs(c), e) * E.w, Math.sign(s) * Math.pow(Math.abs(s), e) * E.h, 0)); }
      const L = new THREE.Group(), cv = new THREE.CatmullRomCurve3(pt, true); L.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 80, E.r, 6, true), rim), new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pt.map(p => new THREE.Vector2(p.x, p.y)))), lens)); L.position.set(sx * E.ex, E.y, E.z); L.rotation.set(0.06, sx * 0.2, 0); G.add(L);
      const ox = sx * (E.ex + E.w * 0.98), oz = E.z - E.w * 0.2, oy = E.y + E.h * 0.45; bar([ox, oy, oz], [sx * (E.ear[0] + 0.001), oy + 0.002, oz - 0.012], E.r * 1.15, arm); bar([sx * (E.ear[0] + 0.001), oy + 0.002, oz - 0.012], E.ear.map((v, i) => i ? v : v * sx), E.r * 1.15, arm); }
    const bx = E.ex - E.w * 0.97; bar([-bx, E.y + E.h * 0.38, E.z + 0.004], [bx, E.y + E.h * 0.38, E.z + 0.004], E.r, arm);
    G.position.copy(hp); g.add(G); g.updateMatrixWorld(true); head.attach(G); }
  function addGlasses(g, head) { if (!head || head === g) return; g.updateMatrixWorld(true);
    const hp = g.worldToLocal(head.getWorldPosition(new THREE.Vector3())), G = new THREE.Group(), rim = new THREE.MeshStandardMaterial({ color: '#c9c2b4', metalness: 0.2, roughness: 0.35, transparent: true, opacity: 0.85 }),
      lens = new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 0, roughness: 0.05, transparent: true, opacity: 0.12, depthWrite: false });
    const E = window._glassFit || { y: 0.115, z: 0.152, w: 0.030, s: 1, tx: -0.18 };
    for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(E.w, 0.0021, 6, 24), rim); r.scale.y = 0.78; r.position.set(sx * E.w * 1.12, 0, -0.004); r.rotation.y = sx * 0.32; G.add(r); const l = new THREE.Mesh(new THREE.CircleGeometry(E.w, 16), lens); l.scale.y = 0.78; l.position.copy(r.position); l.rotation.y = r.rotation.y; G.add(l);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.0028, 0.0028, 0.11), rim); arm.position.set(sx * E.w * 2.1, 0.004, -0.07); G.add(arm); }
    const br = new THREE.Mesh(new THREE.BoxGeometry(E.w * 0.55, 0.004, 0.004), rim); br.position.y = 0.006; G.add(br);
    G.scale.setScalar(E.s); G.rotation.x = E.tx || 0; G.position.set(hp.x, hp.y + E.y, hp.z + E.z); g.add(G); g.updateMatrixWorld(true); head.attach(G); }
  // Dec 20 (Shawon): free exploring on foot. A walking copy of the majhi, driven by the cast's Walking / Running / Idle clips
  // (same Meshy humanoid skeleton, so the rotation tracks retarget by bone name; position tracks are dropped).
  window.makeWalker = () => { const G = window._majhiG, src = castSrc.crew1 || castSrc.sardar; if (!G || !src) return null; // crew1: the sardar's own clips now hold his shoulders higher
    const inner = skClone(G.scene), bones = {}; inner.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } if (o.isBone) bones[o.name.replace(/^mixamorig:?/, '')] = o.name; });
    const g = new THREE.Group(), piv = new THREE.Group(), back = new THREE.Group(); piv.rotation.y = back.rotation.y = Math.PI; g.add(piv); piv.add(back); back.add(inner); const mix = new THREE.AnimationMixer(inner), A = {}; // he looks along -z; arms.js and holds.js want a body that looks along +z: inside piv he does
    const own = G.animations.find(a => /^idle/i.test(a.name)); // the majhi's own standing idle (the cast files carry no idle: without it he kept his seated pose)
    for (const c of (own ? [...(src.raw || src.animations).filter(a => !/^idle/i.test(a.name)), own] : src.raw || src.animations)) { const tr = []; for (const t of c.tracks) { const i = t.name.lastIndexOf('.'), node = t.name.slice(0, i).replace(/^mixamorig:?/, ''), prop = t.name.slice(i + 1); if (prop !== 'quaternion' || !bones[node]) continue; const t2 = t.clone(); t2.name = bones[node] + '.quaternion'; tr.push(t2); }
      const k = c.name.split('_')[0].toLowerCase(); A[k] = mix.clipAction(new THREE.AnimationClip(k, c.duration, tr)); A[k].play(); A[k].setEffectiveWeight(k === 'idle' ? 1 : 0); }
    // g.userData.arms = [[bone, next bone, direction in his own space]]: an arm that holds something on the shoulder while he walks (Mission 22)
    { const up = mix.update.bind(mix), B = {}, old = [], f = new THREE.Vector3(), d = new THREE.Vector3(), r = new THREE.Quaternion(), w = new THREE.Quaternion(), p = new THREE.Quaternion(), own = new THREE.Quaternion(); inner.traverse(o => { if (o.isBone) B[o.name.replace(/^mixamorig:?/, '')] = o; });
      const W = { g: piv, bn: B, meshes: [] }; inner.traverse(o => { if (o.isSkinnedMesh) W.meshes.push(o); }); if (B.Head && B.Hips && B.LeftArm) { up(0); ARM.adopt(W, 'majhi walks'); } /* read while he stands, his file rests seated */ g.userData.armR = W; // what he holds: window._holds.hands(foot.g, ...)
      mix.update = dt => { for (const [b, q] of old) b.quaternion.copy(q); old.length = 0; if (W.armC) ARM.begin(W); up(dt); const L = g.userData.arms; if (W.armC) { if (L) ARM.hold(W, L.map(([a, b, d]) => [a, b, [-d[0], d[1], -d[2]]])); if ((W.hands || W.held) && window._holds) window._holds.carry(W, dt); return mix; } if (!L) return mix; g.updateWorldMatrix(true, false); g.getWorldQuaternion(own);
        for (const [a, b, dir] of L) { const A1 = B[a], B1 = B[b]; if (!A1 || !B1) continue; old.push([A1, A1.quaternion.clone()]); A1.updateWorldMatrix(true, true); f.setFromMatrixPosition(B1.matrixWorld).sub(d.setFromMatrixPosition(A1.matrixWorld)).normalize(); d.set(...dir).normalize().applyQuaternion(own); r.setFromUnitVectors(f, d); A1.getWorldQuaternion(w); A1.parent.getWorldQuaternion(p); A1.quaternion.copy(p.invert().multiply(r.multiply(w))); } return mix; }; }
    return { g, mix, A }; };
  boat.userData.oar = NK.haal;
  // the boat from Blender (nouka.js, dressNouka) replaces the hand-built one as soon as it is here; without it the old one stays
  early.boat.then(g => { dressNouka(THREE, NK, g.scene, { keep: [boat.userData.eng], old: [boat.userData.seatPlank] }); boat.userData.dressed = true; }).catch(e => console.warn('majhi boat model', e));
  // the majhi's own boat and the majhi once more (Mission 17). pairs: every moving part and its copy. No lights in it, so nothing has to recompile
  window._cloneBoat = () => { if (!window._majhiG) return null; const keep = [], off = []; boat.traverse(o => { keep.push([o, o.userData]); o.userData = {}; if (o.isLight) off.push([o, o.parent]); }); off.forEach(([o]) => o.removeFromParent());
    const inner = skClone(boat), pairs = []; keep.forEach(([o, u]) => { o.userData = u; }); (function walk(a, b) { if (a !== boat) pairs.push([a, b]); a.children.forEach((c, i) => b.children[i] && walk(c, b.children[i])); })(boat, inner); off.forEach(([o, p]) => p.add(o));
    inner.position.set(0, 0, 0); inner.rotation.set(0, 0, 0); inner.traverse(o => { o.castShadow = false; if (o.isSkinnedMesh) o.frustumCulled = false; }); const g = new THREE.Group(); g.add(inner); return { g, inner, pairs: pairs.filter(([a]) => a.isBone || (a.children && a.children.length)) }; };
  boat.traverse(o => { if (o.isMesh) o.castShadow = true; });
}

scene.add(boat);

// ---------- light shafts (occlusion pass) ----------
// Until Dec 23 the whole scene was drawn a second time, small, only to learn what covers the sun. The picture itself knows: the sky leaves 0 in its fourth channel and everything solid leaves 1.
const occRT = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
// slower machines get a shorter ring of 3D leaves, and the lowest level drops them and the grass
const nearByQ = () => { if (FOREST) FOREST.setNear(QUAL.near || [30, 24, 18, 12][qLev]); if (nearLeaves) { U.nearR.value = [30, 26, 18, 0][qLev]; for (const m of nearLeaves.meshes) m.visible = qLev < 3; } if (PLANTS) PLANTS.share = [1, 1, 0.75, 0.45][qLev]; if (bankPatch && bankPatch.floor) bankPatch.floor.grass.visible = bankPatch.floor.leaf.visible = qLev < 3; };
nearByQ();
// thin things that never covered the sun for the shafts (mist, rain, glows) leave the mark as it is
const noMark = m => { if (!m || m.blending === THREE.CustomBlending) return m; const add = m.blending === THREE.AdditiveBlending; m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = add ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; return m; };
for (const o of mists) o && o.traverse(q => { for (const m of [].concat(q.material || [])) if (m.transparent) noMark(m); });

const FLIES = makeFireflies(THREE, { scene, bankD, groundY, inTile, touch: TOUCH, trees: FOREST && FOREST.trees }); window._flies = FLIES;
const RAIN = makeRain(THREE, { scene, noMark, touch: TOUCH, roof: [0.88, -1.87, 0.29, 1.25], water: { ...WU, BEDN } }); window._rain = RAIN; let rainK = 0, rainNight = false, rainT = 0;
const passVS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const GradeShader = {
  uniforms:{tDiffuse:{value:null}, time:{value:0}, toe:{value:1}},
  vertexShader:passVS,
  // toe: the film curve crushes deep shade to black; this opens the darkest tones a little and leaves the rest alone
  // Dec 20 lens finish (Salmon Run reference): soft focus falloff and a hint of colour fringing toward the frame edge,
  // filmic grain that is stronger in the shadows, then the existing grade and vignette
  fragmentShader:`uniform sampler2D tDiffuse;uniform float time,toe;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 d=vUv-.5;float r=length(d*vec2(1.,.8));float e=smoothstep(.28,.75,r);
  vec2 ca=d*e*.0035;vec3 c=vec3(texture2D(tDiffuse,vUv+ca).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-ca).b);
  if(e>.01){vec2 o=d*e*.006;vec3 b=texture2D(tDiffuse,vUv+o.yx*vec2(1.,-1.)).rgb+texture2D(tDiffuse,vUv-o.yx*vec2(1.,-1.)).rgb+texture2D(tDiffuse,vUv+o).rgb+texture2D(tDiffuse,vUv-o).rgb;c=mix(c,b*.25,e*.7);}
  float l=dot(c,vec3(.299,.587,.114));
  c*=1.+toe*exp(-l*11.);l=dot(c,vec3(.299,.587,.114));
  c=mix(vec3(l),c,1.03);c+=mix(vec3(-.004,.004,.022),vec3(.03,.012,-.02),smoothstep(.1,.8,l));
  float v=smoothstep(1.05,.3,r*1.25);c*=mix(.7,1.,v);
  float g=h(floor(vUv*vec2(1600.,900.))/vec2(1600.,900.)+fract(time*7.3))-.5;c+=g*mix(.035,.012,smoothstep(.05,.5,l));gl_FragColor=vec4(c,1.);}`
};
// The picture is drawn once into a smoothed (4 samples a pixel) target; everything after it works on plain pixels.
// Before Dec 23 every finishing step also ran on 4-sample targets and the light shafts read 72 points for every pixel: about 20 ms a frame on Shawon's Mac.
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, {type:THREE.HalfFloatType, depthBuffer:false}));
const rays = { enabled: true, uniforms: { sunPos: { value: new THREE.Vector2() }, strength: { value: 1 }, sunC: { value: new THREE.Color() } } };
const looks = makeLooks(THREE, { FullScreenQuad, vs: passVS });
class ScenePass extends Pass {
  target(depth) { return new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: SAFE ? 2 : 4, resolveDepthBuffer: depth, ...(depth ? { depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) } : {}) }); }
  use(Q) { if (!!Q.ao !== !!this.ms.depthTexture) { const o = this.ms, d = o.depthTexture; this.ms = this.target(!!Q.ao); this.ms.setSize(o.width, o.height); this.occ.material.uniforms.tD.value = this.mix.material.uniforms.tD.value = this.ms.texture; o.dispose(); if (d) d.dispose(); } looks.use(Q); this.mix.material.uniforms.top.value = Q.hdr ? 3.6 : 3; }
  constructor() { super(); this.ms = this.target(false); this.sh = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    const mk = (uniforms, fragmentShader) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms, vertexShader: passVS, fragmentShader, depthTest: false, depthWrite: false }));
    this.occ = mk({ tD: { value: this.ms.texture }, px: { value: new THREE.Vector2() }, ray: { value: new THREE.Vector2() }, sunV: { value: new THREE.Vector3() } }, `uniform sampler2D tD;uniform vec2 px,ray;uniform vec3 sunV;varying vec2 vUv;
      void main(){vec3 d=normalize(vec3((vUv*2.-1.)*ray,-1.));float s=smoothstep(.99796,.99832,dot(d,sunV));if(s<=0.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
      float a=texture2D(tD,vUv+px*vec2(-.75,-.75)).a+texture2D(tD,vUv+px*vec2(.75,-.75)).a+texture2D(tD,vUv+px*vec2(-.75,.75)).a+texture2D(tD,vUv+px*vec2(.75,.75)).a;gl_FragColor=vec4(vec3(s*clamp(1.-a*.25,0.,1.)),1.);}`);
    this.shaft = mk({ tOcc: { value: occRT.texture }, sunPos: rays.uniforms.sunPos }, `uniform sampler2D tOcc;uniform vec2 sunPos;varying vec2 vUv;
      void main(){vec2 d=(vUv-sunPos)/72.*.96;vec2 uv=vUv;float ill=1.,sum=0.;for(int i=0;i<72;i++){uv-=d;sum+=texture2D(tOcc,clamp(uv,0.,1.)).r*ill;ill*=.972;}gl_FragColor=vec4(vec3(sum/72.),1.);}`);
    this.mix = mk({ tD: { value: this.ms.texture }, tS: { value: this.sh.texture }, k: { value: 0 }, sunC: rays.uniforms.sunC, top: { value: 3 }, ...LOOK_U() }, `uniform sampler2D tD,tS;uniform float k,top;uniform vec3 sunC;varying vec2 vUv;${LOOK_HEAD}void main(){vec3 c=min(texture2D(tD,vUv).rgb,vec3(top));${LOOK_BODY}gl_FragColor=vec4(c+(k>0.?sunC*texture2D(tS,vUv).r*k:vec3(0.)),1.);}`); }
  setSize(w, h) { looks.setSize(w, h); this.ms.setSize(w, h); this.sh.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2)); }
  render(r, write) { const ac = r.autoClear; r.autoClear = false; r.setRenderTarget(this.ms); r.clear(); r.render(scene, camera); const k = rays.enabled ? rays.uniforms.strength.value : 0, on = k > 0.01;
    if (on) { const u = this.occ.material.uniforms, t = Math.tan(camera.fov * Math.PI / 360); u.px.value.set(1 / this.ms.width, 1 / this.ms.height); u.ray.value.set(t * camera.aspect, t); u.sunV.value.copy(sunDir).transformDirection(camera.matrixWorldInverse); r.setRenderTarget(occRT); this.occ.render(r); r.setRenderTarget(this.sh); this.shaft.render(r); } looks.draw(r, this.ms, camera, this.mix.material.uniforms); this.mix.material.uniforms.k.value = on ? k : 0; r.setRenderTarget(write); this.mix.render(r); r.autoClear = ac; }
}
const scenePass = new ScenePass(); composer.addPass(scenePass);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.5, 0.75, 0.92); { const ss = bloomPass.setSize.bind(bloomPass); bloomPass.setSize = (w, h) => ss(w >> 1, h >> 1); } composer.addPass(bloomPass); // a glow is soft: half the pixels look the same
composer.addPass(new OutputPass()); rays.enabled = QUAL.rays; bloomPass.enabled = QUAL.bloom;
goldenGrade(GradeShader); hdrGrade(GradeShader); const grade = new ShaderPass(GradeShader); composer.addPass(grade);
const lookByQ = () => { scenePass.use(QUAL); grade.uniforms.hdr.value = QUAL.hdr ? 1 : 0; bloomPass.strength = QUAL.hdr ? 0.62 : 0.5; bloomPass.radius = QUAL.hdr ? 0.85 : 0.75; }; lookByQ();

// ---------- sound ----------
const Sound = {
  on:false, ctx:null,
  start() {
    if (this.ctx) { if (!held()) this.ctx.resume(); this.set(true); return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // an iPhone switched to silent would mute the voices but not the music
    const ctx = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = this.master = ctx.createGain(); master.gain.value = 0.0; master.connect(ctx.destination); this.loadSamples();
    const len = ctx.sampleRate * 4, mk = brown => { const b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; } return b; };
    this.brown = mk(true); this.white = mk(false);
    // every noise bed (water, lapping, wind, rain, rumble, rush) goes through one bus that sits low and ducks under music moments and special sounds
    const bed = this.bed = ctx.createGain(); bed.gain.value = 0.6; bed.connect(master); this.bedBase = 0.6; this.duckK = 0; this.duckT = 0; this.rainK = 1; this.stormOn = false;
    const loop = (buf, filt, f, q, gain) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = filt; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); g.gain.value = gain; s.connect(fl).connect(g).connect(bed); s.start(); return g; };
    const lfo = (target, f, amt) => { const o = ctx.createOscillator(); o.frequency.value = f; const g = ctx.createGain(); g.gain.value = amt; o.connect(g).connect(target); o.start(); };
    const waterG = loop(this.brown, 'lowpass', 420, 0.7, 0.16); lfo(waterG.gain, 0.17, 0.07);
    const lapG = loop(this.brown, 'bandpass', 900, 0.9, 0.04); lfo(lapG.gain, 0.43, 0.03);
    const windG = loop(this.brown, 'lowpass', 220, 0.5, 0.012); lfo(windG.gain, 0.05, 0.008); this.windBus = ctx.createGain(); this.windBus.gain.value = 0.15; windG.disconnect(); windG.connect(this.windBus).connect(bed);
        this.rainG = loop(this.white, 'lowpass', 1700, 0.3, 0); this.rumbleG = loop(this.brown, 'lowpass', 220, 0.6, 0);
    this.crickets = true;
    this.rushG = loop(this.brown, 'lowpass', 380, 0.7, 0);
    this.music = createScore(ctx, master); if (this.music.user) this.music.user(this.uvol.m ?? 1); this.music.set(state.music !== false); this.music.mood(state.time === 'night' ? 'rain' : state.time); this.music.scene(!TILE && (posterMode || document.getElementById('load')) ? 'title' : 'calm'); musBtn();
    this.set(true); this.setTime(state.time);
  },
  // wide water is windier, close banks are louder with insects: k = 0 tight khal .. 1 open river
  place(k) { if (this.windBus && !this.stormOn) this.windBus.gain.setTargetAtTime((0.1 + 0.15 * k) * (this.windK || 1) /* Mission 27: the wind in the flag */, this.ctx.currentTime, 1.5); this.placeK = 0.6 + 0.8 * (1 - k); },
  // the bed level: low by default, lower still in 'wonder' (fireflies) and under any special sound (duck), back up after
  duck(k = 0.6, secs = 2.5) { if (!this.ctx) return; this.duckK = Math.max(this.duckK, k); this.duckT = Math.max(this.duckT, secs); if (k >= 0.5 && this.music && this.music.duck) { this.music.duck(1); clearTimeout(this._md); this._md = setTimeout(() => this.music.duck(0), secs * 1000); } },
  mixStep(dt) { if (!this.bed) return; if (false && this.sceneN === 'calm' && this.on) { /* synth hum off (Dec 20, siren-like) */ if ((this.humT = (this.humT ?? 8) - dt) < 0) { this.humT = 12 + Math.random() * 10; this.hum(); } } else this.humT = 6; if (this.duckT > 0) this.duckT -= dt; else this.duckK = Math.max(0, this.duckK - dt * 0.5); this.bed.gain.setTargetAtTime(this.bedBase * (1 - this.duckK), this.ctx.currentTime, 0.25); },
  rain(k) { if (!this.rainG || Math.abs(k - (this.rainKs ?? -1)) < 0.01) return; this.rainKs = k; this.rainK = k; this.rainSet(); },
  rainSet() { const c = this.ctx.currentTime, k = this.rainK * (this.rainOn ? 1 : 0); this.rainG.gain.setTargetAtTime((this.stormOn ? 0.075 : 0.035) * k, c, 1.5); this.rumbleG.gain.setTargetAtTime((this.stormOn ? 0.22 : 0.1) * k, c, 1.5); },
  creak(k) { // rope lashing and wood of the haal post taking the load
    if (!this.on) return; const ctx = this.ctx, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + 0.08;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(70 + Math.random() * 30, t); o.frequency.linearRampToValueAtTime(55 + Math.random() * 20, t + 0.35);
    f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 500; f.Q.value = 7; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.025 * k, t + 0.06); g.gain.linearRampToValueAtTime(0.018 * k, t + 0.25); g.gain.linearRampToValueAtTime(0, t + 0.4);
    o.connect(f).connect(g).connect(this.master); o.start(t); o.stop(t + 0.45); },
  rush(v) { if (this.rushG) this.rushG.gain.setTargetAtTime(Math.min(0.04 + Math.max(0, v - 4) * 0.007, v * 0.015), this.ctx.currentTime, 0.3); }, // the hiss of speed grows on the engine
  burst(buf, type, f, q, peak, dur, delay = 0) { if (!this.on) return; const ctx = this.ctx, s = ctx.createBufferSource(); s.buffer = buf; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(), t = ctx.currentTime + delay; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(fl).connect(g).connect(this.master); s.start(t, Math.random() * 3, dur + 0.05); },
  stroke(q, dir) { // a soft swish of the blade through water: slow attack, no knock (the old wooden 'dhop' was tiring over a long trip)
    if (!this.on) return; const ctx = this.ctx, t = ctx.currentTime + 0.03, s = ctx.createBufferSource(); s.buffer = this.white;
    const f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(); f.type = 'lowpass'; f.Q.value = 0.4;
    f.frequency.setValueAtTime(700 + Math.random() * 250, t); f.frequency.linearRampToValueAtTime(380, t + 0.55); p.pan.value = (Math.random() - 0.5) * 0.4;
    const a = (q > 1 ? 0.07 : 0.05) * (0.85 + Math.random() * 0.3); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.14); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    s.connect(f).connect(g).connect(p).connect(this.master); s.start(t, Math.random() * 3, 0.75);
  },
  drip() { for (let i = 0; i < 3; i++) this.burst(this.white, 'bandpass', 2400 + Math.random() * 1800, 6, 0.015, 0.08, 0.05 + i * (0.05 + Math.random() * 0.12)); },
  // journey sounds: kept low and dark (no bright noise layers)
  hush(on) { this.hushed = on; }, // the forest goes quiet (crickets and birds stop); the music turns tense instead of stopping
  // the majhi hums a line of a bhatiali to himself in the calm stretches; he stops by himself the moment anything feels wrong
  engine(on) { if (!this.ctx) return; const ctx = this.ctx, t = ctx.currentTime;
    if (on && this.on && !this.engN) { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.value = 52; o2.type = 'square'; o2.frequency.value = 26; lfo.type = 'square'; lfo.frequency.setValueAtTime(7, t); lfo.frequency.linearRampToValueAtTime(15, t + 1.4); lg.gain.value = 0.5;
      f.type = 'lowpass'; f.frequency.value = 380; f.Q.value = 0.8; const am = ctx.createGain(); am.gain.value = 0.5; lfo.connect(lg).connect(am.gain); o.connect(am); o2.connect(am); am.connect(f).connect(g).connect(this.master);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.5); o.start(); o2.start(); lfo.start(); this.engN = { o, o2, lfo, g }; }
    else if (!on && this.engN) { const n = this.engN; this.engN = null; n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0, t, 0.25); for (const k of [n.o, n.o2, n.lfo]) k.stop(t + 1.5); } },
  hum() { if (!this.on) return; const ctx = this.ctx, N = [146.8, 164.8, 196, 220, 246.9, 293.7], ph = [[3, 4, 3, 2, 1], [1, 2, 3, 3, 2, 0], [4, 3, 2, 3, 1, 0], [0, 2, 3, 2, 1]][Math.floor(Math.random() * 4)]; let t = ctx.currentTime + 0.2;
    const out = ctx.createGain(); out.gain.value = 0.055; const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 420; f1.Q.value = 1.1; const pan = ctx.createStereoPanner(); pan.pan.value = 0.12; f1.connect(out).connect(pan).connect(this.master);
    ph.forEach((n, i) => { const d = (i === ph.length - 1 ? 1.5 : 0.55 + Math.random() * 0.35), o = ctx.createOscillator(), g = ctx.createGain(), v = ctx.createOscillator(), vg = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(N[n] * 0.985, t); o.frequency.linearRampToValueAtTime(N[n], t + 0.12);
      v.frequency.value = 5.2; vg.gain.value = 2.2; v.connect(vg).connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.1); g.gain.setValueAtTime(1, t + d - 0.15); g.gain.linearRampToValueAtTime(0, t + d + 0.1); o.connect(g).connect(f1); o.start(t); v.start(t); o.stop(t + d + 0.2); v.stop(t + d + 0.2); t += d; }); },
  musicVol(v) { if (this.music && this.music.vol) this.music.vol(v); }, // the feast music swells as you near the camp
  scene(n) { this.sceneN = n; if (this.music) this.music.scene(n); this.bedBase = { wonder: 0.28, calm: 0.5, relief: 0.45, tense: 0.4, danger: 0.55, sad: 0.4, storm: 0.85 }[n] ?? 0.5; },
  dawn(k) { if (!this.ctx) return; const ctx = this.ctx; if (!this.crowdG) { this.crowdG = ctx.createGain(); this.crowdG.gain.value = 0; const src = ctx.createBufferSource(); src.buffer = this.brown || this.white; src.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 1.4; const am = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 3.1; lg.gain.value = 0.4; am.gain.value = 0.6; lfo.connect(lg).connect(am.gain); src.connect(f).connect(am).connect(this.crowdG).connect(this.master); src.start(); lfo.start(); }
    this.crowdG.gain.setTargetAtTime(Math.max(0, k - 0.3) * 0.22, ctx.currentTime, 1.5);
    if (k > 0.35 && !this.bellsDone) { this.bellsDone = true; for (let i = 0; i < 7; i++) setTimeout(() => this.bell(i % 2 ? 0.7 : 1), i * 1900 + Math.random() * 300); } },
  cheer(k) { if (!this.ctx) return; const ctx = this.ctx; if (!this.cheerG) { if (!(k > 0)) return; const g = this.cheerG = ctx.createGain(); g.gain.value = 0; g.connect(this.master); for (const [hz, q, rate, a] of [[620, 1.6, 2.3, 1], [1150, 2.4, 3.7, 0.7], [2100, 3, 5.1, 0.25]]) { const src = ctx.createBufferSource(); src.buffer = this.white; src.loop = true; src.playbackRate.value = 0.8 + a * 0.3; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; const am = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = rate; lg.gain.value = 0.35 * a; am.gain.value = 0.6 * a; lfo.connect(lg).connect(am.gain); src.connect(f).connect(am).connect(g); src.start(); lfo.start(); } }
    this.cheerG.gain.setTargetAtTime(this.on ? k * k * 0.16 : 0, ctx.currentTime, 0.5); }, // the crowd at the boat race: many voices, no words
  bell(k = 1) { if (!this.on) return; this.duck(0.5, 3); const ctx = this.ctx, t = ctx.currentTime; [[392, 1], [784.6, 0.35], [1053, 0.25], [1567, 0.12]].forEach(([f, a]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * (0.995 + Math.random() * 0.01); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05 * a * k, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0003, t + 4.5); o.connect(g).connect(this.master); o.start(t); o.stop(t + 4.6); }); },
  coin(k = 1) { if (!this.on) return; const ctx = this.ctx, t = ctx.currentTime; [2600, 3900, 5200].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f + Math.random() * 200; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03 * k / (i + 1), t + 0.002); g.gain.exponentialRampToValueAtTime(0.0002, t + 0.35); o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.4); }); },
  bell(k = 1) { if (!this.on || held()) return; this.duck(0.5, 3); const ctx = this.ctx, t = ctx.currentTime; [[392, 1], [784.6, 0.35], [1053, 0.25], [1567, 0.12]].forEach(([f, a]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * (0.995 + Math.random() * 0.01); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05 * a * k, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0003, t + 4.5); o.connect(g).connect(this.master); o.start(t); o.stop(t + 4.6); }); },
  coin(k = 1) { if (!this.on || held()) return; const ctx = this.ctx, t = ctx.currentTime; [2600, 3900, 5200].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f + Math.random() * 200; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03 * k / (i + 1), t + 0.002); g.gain.exponentialRampToValueAtTime(0.0002, t + 0.35); o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.4); }); },
  rustle(pan = 0, k = 1) { if (!this.on) return; const ctx = this.ctx, t = ctx.currentTime; for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) { const s = ctx.createBufferSource(); s.buffer = this.white; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400 + Math.random() * 1800; f.Q.value = 0.8; const g = ctx.createGain(), p = ctx.createStereoPanner(), t0 = t + i * (0.08 + Math.random() * 0.12); p.pan.value = Math.max(-1, Math.min(1, pan)); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.05 * k, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18); s.connect(f).connect(g).connect(p).connect(this.master); s.start(t0, Math.random() * 3, 0.2); } },
  blow(k = 1) { if (!this.on) return; this.burst(this.white, 'bandpass', 900 / k, 0.8, 0.07, 0.26); this.burst(this.white, 'bandpass', 1500 / k, 1.2, 0.035, 0.2, 0.3); }, // the shushuk's breath: a short puff out, a shorter one in
  hiss(k = 1) { if (!this.on) return; this.duck(0.4 * k, 1.2); this.burst(this.white, 'bandpass', 2600, 1.1, 0.11 * k, 1.0); this.burst(this.white, 'highpass', 5200, 0.7, 0.05 * k, 0.7, 0.08); }, // crocodile hiss
  bellow(k = 1) { if (!this.on) return; this.duck(0.55 * k, 2); const ctx = this.ctx, t = ctx.currentTime, o = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), l = ctx.createBiquadFilter(), g = ctx.createGain(); // a low, throbbing croc growl
    o.type = 'sawtooth'; o.frequency.setValueAtTime(52, t); o.frequency.linearRampToValueAtTime(39, t + 1.1); m.frequency.value = 11; mg.gain.value = 0.5; l.type = 'lowpass'; l.frequency.value = 210; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.32 * k, t + 0.12); g.gain.setTargetAtTime(0, t + 0.85, 0.22);
    const am = ctx.createGain(); am.gain.value = 0.5; m.connect(mg).connect(am.gain); o.connect(l).connect(am).connect(g).connect(this.master); o.start(t); m.start(t); o.stop(t + 1.8); m.stop(t + 1.8); this.burst(this.brown, 'lowpass', 140, 0.8, 0.25 * k, 0.9); },
  plop(k = 1) { if (!this.on) return; this.duck(0.35 * k, 0.8); const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(260, t + 0.09); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06 * k, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14); o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.16); this.splash(0.35 * k); },
  // a fish leaving the water (out), going in nose first (in) or falling flat (slap): the body of the water, the hiss of the drops, and air that bubbles up after it
  fish(what, k, pan = 0) { if (!this.on || !this.ctx) return; const ctx = this.ctx, t = ctx.currentTime, out = ctx.createStereoPanner(); out.pan.value = pan; out.connect(this.master); setTimeout(() => out.disconnect(), 4000);
    const hit = (buf, type, f0, f1, q, peak, rise, dur, at = 0) => { const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = ctx.createGain(), a = t + at; s.buffer = buf; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f0, a); l.frequency.exponentialRampToValueAtTime(f1, a + dur); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(peak * k, a + rise); g.gain.exponentialRampToValueAtTime(0.0005, a + dur); s.connect(l).connect(g).connect(out); s.start(a, Math.random() * 2, dur + 0.05); };
    const bub = (f, at, p) => { const o = ctx.createOscillator(), g = ctx.createGain(), a = t + at, d = 0.05 + 18 / f; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(f * 1.7, a + d); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(p * k, a + 0.004); g.gain.exponentialRampToValueAtTime(0.0004, a + d); o.connect(g).connect(out); o.start(a); o.stop(a + d + 0.02); };
    if (what === 'out') { hit(this.white, 'bandpass', 900, 2600, 0.8, 0.09, 0.03, 0.26); hit(this.white, 'highpass', 4200, 6000, 0.5, 0.022, 0.05, 0.5, 0.06); return; }
    const flat = what === 'slap'; hit(this.brown, 'lowpass', flat ? 520 : 380, 140, 0.8, flat ? 0.5 : 0.34, 0.006, flat ? 0.2 : 0.24); hit(this.white, 'bandpass', flat ? 2100 : 1300, 600, 0.7, flat ? 0.2 : 0.11, 0.008, flat ? 0.3 : 0.36); hit(this.white, 'highpass', 3800, 5200, 0.5, 0.03, 0.05, 0.7, 0.05);
    for (let i = 0; i < (flat ? 3 : 5); i++) bub(320 + Math.random() * 620, 0.07 + Math.random() * 0.3, 0.028); },
  chime() { if (!this.on) return; this.duck(0.6, 3); const ctx = this.ctx, t = ctx.currentTime; [1174.7, 1568, 1760].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(), t0 = t + i * 0.35; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.025, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 2.8); o.connect(g).connect(this.master); o.start(t0); o.stop(t0 + 3); }); },
  wet(on) { if (!this.ctx || !this.rainG) return; this.rainOn = on; this.rainSet(); }, // rain that starts in the middle of a mission
  // the volunteers' hand-cranked siren: two slow rises, far off over the camp
  siren() { if (!this.on) return; const c = this.ctx, t = c.currentTime + 0.1, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(170, t); o.frequency.linearRampToValueAtTime(520, t + 1.7); o.frequency.linearRampToValueAtTime(300, t + 2.8); o.frequency.linearRampToValueAtTime(540, t + 4.1); o.frequency.linearRampToValueAtTime(150, t + 6); f.type = 'lowpass'; f.frequency.value = 1100; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.8); g.gain.setValueAtTime(0.05, t + 4.3); g.gain.linearRampToValueAtTime(0, t + 6); o.connect(f).connect(g).connect(this.master); o.start(t); o.stop(t + 6.1); },
  storm(on) { if (!this.ctx) return; const c = this.ctx.currentTime; this.stormOn = on; this.rainSet(); if (this.windBus) this.windBus.gain.setTargetAtTime(on ? 1.0 : 0.15, c, 2); },
  growl(pan = 0) { if (!this.on) return; this.duck(0.75, 3); if (this.sample('tiger-growl', 0.8, 1, pan)) return; const ctx = this.ctx, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), am = ctx.createOscillator(), ag = ctx.createGain(), t = ctx.currentTime + 0.05;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(62, t); o.frequency.linearRampToValueAtTime(48, t + 2.2); f.type = 'lowpass'; f.frequency.value = 240; f.Q.value = 3; am.frequency.value = 18; ag.gain.value = 0.5; am.connect(ag).connect(g.gain);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.5); g.gain.linearRampToValueAtTime(0.16, t + 1.6); g.gain.linearRampToValueAtTime(0, t + 2.4); o.connect(f).connect(g).connect(this.master); o.start(t); am.start(t); o.stop(t + 2.5); am.stop(t + 2.5);
    this.burst(this.brown, 'lowpass', 180, 1.5, 0.35, 2.2, 0.1); },
  // real recordings, if the files are there (sfx/tiger-roar.mp3, sfx/tiger-growl.mp3); otherwise the synthesised sounds below play
  loadSamples() { if (this.samples) return; this.samples = {}; for (const id of ['tiger-roar', 'tiger-growl']) fetch('sfx/' + id + '.mp3').then(r => r.ok ? r.arrayBuffer() : null).then(b => b && this.ctx.decodeAudioData(b)).then(buf => { if (buf) this.samples[id] = buf; }).catch(() => {}); },
  sample(id, vol = 1, rate = 1, pan = 0) { const b = this.samples && this.samples[id]; if (!b || !this.on) return false; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; if (pan) { const p = this.ctx.createStereoPanner(); p.pan.value = pan; s.connect(g).connect(p).connect(this.master); } else s.connect(g).connect(this.master); s.start(); return true; },
  // a spotted deer's alarm call: a sharp, high "pow!" from somewhere in the forest, with a slap of echo
  // a caught deer's distress cry: a thin, breaking bleat, falling at the end
  deer(k = 1, pan = 0) { if (!this.on) return; const ctx = this.ctx, n = 1 + Math.floor(Math.random() * 2); for (let i = 0; i < n; i++) { const t = ctx.currentTime + 0.05 + i * (0.55 + Math.random() * 0.2), d = 0.34 + Math.random() * 0.2, f0 = 820 + Math.random() * 160, o = ctx.createOscillator(), v = ctx.createOscillator(), vg = ctx.createGain(), g = ctx.createGain(), p = ctx.createStereoPanner(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * 0.8, t); o.frequency.linearRampToValueAtTime(f0 * 1.15, t + d * 0.3); o.frequency.linearRampToValueAtTime(f0 * 0.72, t + d); v.frequency.value = 31; vg.gain.value = 60; v.connect(vg).connect(o.frequency);
    const a = ctx.createBiquadFilter(), b = ctx.createBiquadFilter(); a.type = b.type = 'bandpass'; a.frequency.value = 1150; a.Q.value = 2.2; b.frequency.value = 2600; b.Q.value = 3; p.pan.value = pan; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16 * k, t + 0.05); g.gain.setValueAtTime(0.13 * k, t + d * 0.6); g.gain.linearRampToValueAtTime(0, t + d); o.connect(a).connect(g); o.connect(b).connect(g); g.connect(p).connect(this.master); o.start(t); v.start(t); o.stop(t + d + 0.05); v.stop(t + d + 0.05); } },
  alarm(pan = 0, k = 1) { if (!this.on) return; this.duck(0.5, 2.5); const ctx = this.ctx; for (let i = 0; i < 3; i++) for (const [dl, v] of [[0, 1], [0.21, 0.3]]) { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(), t = ctx.currentTime + 0.1 + i * (0.8 + Math.random() * 0.3) + dl;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(1050, t); o.frequency.exponentialRampToValueAtTime(540, t + 0.13); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 1.6; p.pan.value = pan;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16 * k * v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(f).connect(g).connect(p).connect(this.master); o.start(t); o.stop(t + 0.25); } },
  roar(pan = 0) { if (!this.on) return; this.duck(0.9, 3.5); if (this.sample('tiger-roar', 1.1, 1, pan)) { this.splash && this.splash(0.6); return; } const ctx = this.ctx, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(95, t); o.frequency.linearRampToValueAtTime(140, t + 0.3); o.frequency.linearRampToValueAtTime(70, t + 1.4); f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 2;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.35, t + 0.12); g.gain.exponentialRampToValueAtTime(0.001, t + 1.6); o.connect(f).connect(g).connect(this.master); o.start(t); o.stop(t + 1.7);
    this.burst(this.brown, 'lowpass', 400, 0.8, 0.5, 1.4); this.splash && this.splash(1.2); },
  thunder(k = 1) { if (!this.on) return; this.duck(0.3, 2); const d = 0.3 + Math.random() * 1.2; this.burst(this.brown, 'lowpass', 120, 0.7, Math.min(0.55, 0.25 * k), 3.5, d); this.burst(this.brown, 'lowpass', 300, 0.6, 0.12 * k, 0.6, d); },
  shout() { if (!this.on) return; const ctx = this.ctx; for (let i = 0; i < 3; i++) { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + 0.1 + i * 0.45;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(190 + Math.random() * 60, t); o.frequency.linearRampToValueAtTime(150 + Math.random() * 40, t + 0.35); f.type = 'bandpass'; f.frequency.value = 800; f.Q.value = 2.5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03, t + 0.05); g.gain.linearRampToValueAtTime(0, t + 0.38);
    o.connect(f).connect(g).connect(this.master); o.start(t); o.stop(t + 0.4); } },
  // a clay pot bursts (Dec 31): a dull crack, bright pieces ringing apart, the smaller ones landing after it, then the thick pour of the honey
  potBreak() { if (!this.on || held()) return; this.duck(0.8, 2.2); const ctx = this.ctx, t = ctx.currentTime, W = this.white, ping = (f, at, a, d) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(f * 0.93, t + at + d); g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(a, t + at + 0.002); g.gain.exponentialRampToValueAtTime(0.0003, t + at + d); o.connect(g).connect(this.master); o.start(t + at); o.stop(t + at + d + 0.02); };
    this.burst(this.brown, 'lowpass', 210, 0.9, 0.75, 0.32); this.burst(W, 'bandpass', 1250, 0.8, 0.42, 0.1); this.burst(W, 'highpass', 3400, 0.7, 0.2, 0.2, 0.012); for (const [f, a] of [[430, 0.16], [905, 0.11], [1480, 0.08], [2310, 0.05]]) ping(f * (0.96 + Math.random() * 0.08), 0, a, 0.13);
    for (let i = 0; i < 11; i++) { const at = 0.09 + Math.pow(Math.random(), 1.6) * 0.75, a = 0.055 * (1 - at); ping(1300 + Math.random() * 2600, at, a, 0.05 + Math.random() * 0.06); this.burst(W, 'bandpass', 2200 + Math.random() * 1800, 2, a * 1.3, 0.04, at); }
    for (let i = 0; i < 4; i++) { const at = 0.55 + i * 0.2 + Math.random() * 0.05, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150 - i * 12, t + at); o.frequency.exponentialRampToValueAtTime(260 - i * 20, t + at + 0.13); g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(0.09 * (1 - i * 0.18), t + at + 0.03); g.gain.exponentialRampToValueAtTime(0.0005, t + at + 0.17); o.connect(g).connect(this.master); o.start(t + at); o.stop(t + at + 0.2); } },
  bump(k) { this.burst(this.brown, 'lowpass', 160, 0.7, Math.min(0.6, 0.25 + k * 0.4), 0.5); this.burst(this.white, 'bandpass', 700, 0.6, 0.1 * k, 0.3, 0.02); },
  uvol: (() => { try { return JSON.parse(localStorage.getItem('majhi-vol') || '{}'); } catch (e) { return {}; } })(),
  setVol(k, v) { this.uvol[k] = v; try { localStorage.setItem('majhi-vol', JSON.stringify(this.uvol)); } catch (e) {} if (k === 's' && this.master && this.on) this.master.gain.setTargetAtTime(0.7 * v, this.ctx.currentTime, 0.08); if (k === 'm' && this.music && this.music.user) this.music.user(v); },
  set(on) { this.on = on; if (this.master) this.master.gain.setTargetAtTime(on ? 0.7 * (this.uvol.s ?? 1) : 0, this.ctx.currentTime, 0.4); const b = document.getElementById('snd'); b.textContent = on ? 'Sound on' : 'Sound off'; b.setAttribute('aria-pressed', on); },
  setTime(t) { if (t === 'night') t = 'rain'; if (this.crickets) { this.rainOn = t === 'rain'; this.rainSet(); if (this.music) this.music.mood(t); } this.cricketRate = t === 'dusk' ? 0.5 : t === 'rain' ? 0 : t === 'fog' ? 0.1 : 0; this.birdRate = t === 'rain' ? 0.05 : t === 'dusk' ? 0.25 : t === 'fog' ? 0.6 : 0.4; },
  splash(k) { if (!this.on) return; const ctx = this.ctx, s = ctx.createBufferSource(); s.buffer = this.white; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700 + Math.random() * 600; f.Q.value = 0.9; const g = ctx.createGain(), t = ctx.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.3 * k, t + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + 0.55); s.connect(f).connect(g).connect(this.master); s.start(t, Math.random() * 3, 0.6); },
  cricket() { // a few soft chirps from somewhere in the forest, not a constant tone
    if (!this.on) return; const ctx = this.ctx, p = ctx.createStereoPanner(), g = ctx.createGain(), o = ctx.createOscillator(); p.pan.value = Math.random() * 1.8 - 0.9; g.gain.value = 0; o.frequency.value = 3600 + Math.random() * 600; o.connect(g).connect(p).connect(this.master);
    let t = ctx.currentTime + 0.05; const n = 2 + Math.floor(Math.random() * 3), a = 0.004 + Math.random() * 0.004; for (let k = 0; k < n; k++) { for (let j = 0; j < 3; j++) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.008); g.gain.linearRampToValueAtTime(0, t + 0.028); t += 0.04; } t += 0.25 + Math.random() * 0.15; } o.start(); o.stop(t + 0.1); },
  egret() { if (!this.on) return; const ctx = this.ctx, t0 = ctx.currentTime + 0.02; for (let k = 0; k < 2; k++) { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = t0 + k * 0.32; o.type = 'sawtooth'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(260, t + 0.22); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 2.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25); o.connect(f).connect(g).connect(this.bed || this.master); o.start(t); o.stop(t + 0.3); } }, // the egret's harsh "kraak" as it lifts off
  bird() { if (!this.on) return; const ctx = this.ctx, p = ctx.createStereoPanner(), g = ctx.createGain(), o = ctx.createOscillator(); p.pan.value = Math.random() * 1.6 - 0.8; g.gain.value = 0; o.connect(g).connect(p).connect(this.master); let t = ctx.currentTime + 0.05; const base = 1700 + Math.random() * 1900, n = 2 + Math.floor(Math.random() * 5), up = Math.random() < 0.5; for (let k = 0; k < n; k++) { o.frequency.setValueAtTime(base * (up ? 1 : 1.5), t); o.frequency.exponentialRampToValueAtTime(base * (up ? 1.45 : 1), t + 0.09); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03, t + 0.02); g.gain.linearRampToValueAtTime(0, t + 0.11); t += 0.13 + Math.random() * 0.09; } o.start(); o.stop(t + 0.1); },
  // UI sounds (Dec 21): a plucked dotara-like string (Karplus-Strong, made once) for hovering the Play button, a lower pluck and a soft splash for pressing it
  pluckBuf(f) { const ctx = this.ctx, sr = ctx.sampleRate, n = Math.floor(sr * 1.4), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), P = Math.round(sr / f); const ring = new Float32Array(P); for (let i = 0; i < P; i++) ring[i] = Math.random() * 2 - 1;
    let k = 0; for (let i = 0; i < n; i++) { const a = ring[k], c = ring[(k + 1) % P]; d[i] = a; ring[k] = 0.4985 * (a + c); k = (k + 1) % P; } return b; },
  ui(kind) { if (!this.ctx || !this.on || held() || this.ctx.state !== 'running') return; const ctx = this.ctx, t = ctx.currentTime; this.plk = this.plk || { hover: this.pluckBuf(587.3), go: this.pluckBuf(293.7), go2: this.pluckBuf(440) };
    const hit = (buf, at, amp, pan = 0) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = buf; f.type = 'lowpass'; f.frequency.value = 3200; g.gain.value = amp; p.pan.value = pan; s.connect(f).connect(g).connect(p).connect(this.master); s.start(at); };
    if (kind === 'hover') { if (t - (this.lastHover || 0) < 0.12) return; this.lastHover = t; hit(this.plk.hover, t, 0.22, 0.1); }
    else if (kind === 'go') { hit(this.plk.go, t, 0.32, -0.1); hit(this.plk.go2, t + 0.11, 0.2, 0.15); this.burst && this.white && this.burst(this.white, 'bandpass', 700, 0.8, 0.05, 0.5, 0.05); } },
};
// sound from the very start (Dec 21): try at once; browsers usually hold audio until the first click or key, so it starts then (the loader and title keep listening)
window.majhiSound = Sound;
// everything that sounds stops with the pause menu, and when the tab or the phone's screen is put away (src/hush.js)
const holdSound = makeHold(() => Sound.ctx, go => { const back = () => { for (const ev of ['pointerdown', 'touchend', 'keydown']) removeEventListener(ev, back, true); if (!held()) { Sound.ctx.resume().catch(() => {}); go(); } }; for (const ev of ['pointerdown', 'touchend', 'keydown']) addEventListener(ev, back, true); });
const holdAway = () => holdSound('away', document.hidden); document.addEventListener('visibilitychange', holdAway); holdAway();
if (!shot) { try { Sound.start(); } catch (e) {} const wake = async () => { if (held()) return; try { Sound.start(); if (Sound.ctx) await Sound.ctx.resume(); Sound.music && Sound.music.kick && Sound.music.kick(); } catch (e) {} if (Sound.ctx && Sound.ctx.state === 'running') { removeEventListener('pointerdown', wake, true); removeEventListener('keydown', wake, true); } };
  addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
  // Dec 24 (Shawon, iPad: "sound comes sometimes"): an iPhone or iPad allows sound only when a finger is lifted, not when it lands, and can take it away later (a call, another app). Every lifted finger brings back what should be playing
  for (const ev of ['touchend', 'click']) addEventListener(ev, () => { const c = Sound.ctx; if (!c || !Sound.on || held()) return; if (c.state !== 'running') c.resume().catch(() => {}); Sound.music && Sound.music.kick && Sound.music.kick(); }, { capture: true, passive: true });
  for (const id of ['go']) { const el = document.getElementById(id); if (el) { el.addEventListener('pointerenter', () => Sound.ui('hover')); el.addEventListener('focus', () => Sound.ui('hover')); } } }

// ---------- state & UI ----------
// blend two looks (used for the dawn arriving at the end of Mission 1)
const _ca = new THREE.Color(), _cb = new THREE.Color();
function blendTimes(a, b, k) { const day = dayOf(), A = day && a === 'noon' ? day : TIMES[a], Bt = day && /^(clear|monsoon)$/.test(b) ? day : { mud: [1, 1, 1], sparks: 1, ...TIMES[b] }, o = {};
  for (const key in A) { const va = A[key], vb = Bt[key]; o[key] = typeof va === 'number' ? va + ((vb ?? 0) - va) * k : Array.isArray(va) ? va.map((x, i) => x + (vb[i] - x) * k) : '#' + _ca.set(va).lerp(_cb.set(vb), k).getHexString(); }
  return o; }
// brightness (pause menu): screens differ, so the player can lift or lower the whole picture
let timeExp = 1, brightK = (() => { const v = +(localStorage.getItem('majhi-bright') || 100); return v >= 60 && v <= 180 ? v / 100 : 1; })();
const farOf = t => Math.min(t.ff * (QUAL.far || 1), QUAL.view || 1e9); // how far one sees at this level
window.majhiBright = v => { if (v !== undefined) { brightK = Math.max(60, Math.min(180, v)) / 100; try { localStorage.setItem('majhi-bright', String(Math.round(brightK * 100))); } catch (e) {} renderer.toneMappingExposure = timeExp * brightK; } return Math.round(brightK * 100); };
let dawnK = 0, skyK = 0, skyAB = '', nowT = null;
// Dec 24 (Shawon: "Moon is not necessary every time everywhere"): the moon shines where the night is a feast or a tale (Missions 1, 7, 23, 24). The others are nights of rain, hiding or fear: only stars, a faint glow from the sky, and lamps. Rowing freely, it is there about every other visit
const NO_MOON = /^(ransom|ghost|fever|nishi|kana|cyclone|ekattor|harmad|salt)$/, moonCoin = Math.random() < 0.5; let moonOff = false, moonWet = false;
function questNow() { let id = null; try { id = mission && mission.quest; } catch (e) { /* the first look is set before the mission exists */ } if (!id) try { const m = JSON.parse(sessionStorage.getItem('majhi-mission') || 'null'); if (m && m.stage === 'quest' && m.q) id = m.q.id; } catch (e) {} return id; }
const moonless = () => { let free = false; try { free = exploreMode || (mission && (mission.stage === 'explore' || mission.stage === 'done')); } catch (e) {} const id = questNow(); moonWet = id === 'fever' || id === 'cyclone'; return id ? NO_MOON.test(id) : free && moonCoin; };
function starlight(t) { const k = t.moon || 0; return { ...t, sunI: t.sunI * (1 - 0.62 * k), hemiI: t.hemiI * (1 + 0.32 * k) }; } // no moonlight from one side; the whole sky gives a little more instead, so banks, boat and people can still be made out
function applyTime(name, tObj) {
  const t0 = tObj || (name === 'noon' && dayOf()) || TIMES[name], dark = moonOff = t0.moon > 0 && moonless(), t = nowT = dark ? starlight(t0) : t0; skyU.disk.value = dark ? 0 : 1; skyU.starK.value = dark && moonWet ? Math.max(0, 1 - (t.rain || 0)) : 1; /* no stars through the rain of Missions 12 and 19, only in the eye of the storm */
  skyU.fogK.value = 0; skyU.top.value.set(t.top); skyU.moon.value = t.moon ? 1 : 0; skyU.hor.value.set(t.hor); skyU.fogC.value.set(t.fog); U.sunC.value.set(t.sunC);
  sunDir.set(...t.sun).normalize();
  scene.fog.color.set(t.fog); scene.fog.near = t.fn; scene.fog.far = farOf(t); // lower quality levels see a little less far through the haze
  WU.specK.value = (dark ? 1 - t.moon : 1 - 0.75 * (t.moon || 0)) * (t.glint ?? 1); WU.fogN.value = t.fn; WU.fogF.value = farOf(t); WU.fogC.value.set(t.fog); WU.sunC.value.set(t.sunC); WU.sunDir.value.copy(sunDir); WU.hemiS.value.set(t.hemiS);
  sun.color.set(t.sunC); sun.intensity = t.sunI; goldenSet(THREE, t, sunDir, grade);
  window._day = name === 'noon' || name === 'late' || name === 'fog' || name === 'rain';
  { const lv = {fog:0.6, noon:0.5, late:0.5, dusk:2.2, rain:1.2, night:2.8}[name] ?? 1; boat.userData.lamp.intensity = lv; boat.userData.lampGlass.emissiveIntensity = {fog:1.2, noon:1.2, late:1.2, dusk:1.3, rain:1.0, night:1.5}[name] ?? 1; boat.userData.lampBase = [lv, boat.userData.lampGlass.emissiveIntensity]; }
  hemi.color.set(t.hemiS); hemi.groundColor.set(t.hemiG); hemi.intensity = hemi.userData.base = t.hemiI;
  mists.forEach(m => { m.material.color.set(t.fog).lerp(new THREE.Color(t.sunC), 0.25); m.material.opacity = mistK = t.mist; m.visible = t.mist > 0.06; });
  WU.chop.value = t.chop; WU.mirror.value = t.mirror; WU.rain.value = t.rain; rainK = t.rain > 0.3 ? t.rain : 0; rainNight = name === 'night';
  FLIES.set(t.flies || 0); rays.uniforms.sunC.value.set(t.sunC); if (window._forest) window._forest.U.uDim.value = state.time === 'night' ? 0.6 : 1; /* moonlit leaves stay darker than the sky and the water */ timeExp = t.exp; renderer.toneMappingExposure = timeExp * brightK;
  if (!tObj) Sound.setTime(name);
}

function applyState() {
  applyTime(state.time);
  document.querySelectorAll('#times button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === state.time));
  try { localStorage.setItem('majhi-v2', JSON.stringify(state)); } catch (e) {}
}
document.getElementById('times').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { state.time = b.dataset.t; applyState(); } });
document.getElementById('snd').addEventListener('click', () => { if (!Sound.ctx) Sound.start(); else Sound.set(!Sound.on); });
function musBtn() { const b = document.getElementById('mus'), on = state.music !== false; b.textContent = on ? 'Music on' : 'Music off'; b.setAttribute('aria-pressed', on); }
document.getElementById('mus').addEventListener('click', () => { state.music = state.music === false; musBtn(); applyState(); if (!Sound.ctx) Sound.start(); else if (Sound.music) Sound.music.set(state.music); });
document.getElementById('explore') && document.getElementById('explore').addEventListener('click', e => { e.stopPropagation(); exploreMode = true; document.getElementById('go').click(); });
addEventListener('keydown', e => { if (posterMode && (e.key === 'x' || e.key === 'X') && document.getElementById('explore')) document.getElementById('explore').click(); }); // free explore without the mission: X on the title (Dec 21 the button left the title screen)
let exploreMode = false;
document.getElementById('go').addEventListener('click', () => { try { Sound.start(); } catch (e) {} if (TOUCH) goFull(); if (Sound.music) { Sound.music.explore(exploreMode); Sound.music.scene('calm'); } Sound.ui && Sound.ui('go'); posterMode = false; if (TW8) TW8.stop(); document.body.classList.remove('poster'); if (mission) { exploreMode ? (mission.explore(), count.explore()) : (mission.start(), count.start('honey')); } startOnFoot(); const i = document.getElementById('intro'); i.style.opacity = 0; i.style.pointerEvents = 'none'; setTimeout(() => i.remove(), 1700); setTimeout(() => { document.getElementById('hint').style.opacity = 0; }, 9000); });

const eyeP0 = new THREE.Vector3(), eyeD0 = new THREE.Vector3();
let wiped = false; // a new size empties the river's mirror and the shadows. Both are redrawn only every second picture, so the whole river went dark for one picture each time the game changed its own sharpness (Jan 1): the next picture draws them anew
function resize() { wiped = true;
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; // the canvas's real size: on iPhone innerWidth/innerHeight and 100vw/100vh disagree, which stretched the picture
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  composer.setPixelRatio(dpr); composer.setSize(w, h);
  occRT.setSize(Math.floor(w * dpr / 3), Math.floor(h * dpr / 3));
  water.getRenderTarget().setSize(Math.floor(w * dpr * QUAL.refl), Math.floor(h * dpr * QUAL.refl));
}
const onResize = () => { resize(); redraw(); wake.material.uniforms.uPx.value = innerHeight * dpr * 0.5 / Math.tan(camera.fov * Math.PI / 360); };
addEventListener('resize', onResize); if (window.visualViewport) visualViewport.addEventListener('resize', onResize); addEventListener('orientationchange', () => { for (const ms of [120, 400, 900]) setTimeout(onResize, ms); }); // iOS reports the new size late after turning
function useLevel() {
  dpr = dprOf(QUAL); renderer.setPixelRatio(dpr); resize(); wake.material.uniforms.uPx.value = innerHeight * dpr * 0.5 / Math.tan(camera.fov * Math.PI / 360);
  if (!HI && sun.shadow.mapSize.x !== QUAL.shadow) { sun.shadow.mapSize.set(QUAL.shadow, QUAL.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  { const c = sun.shadow.camera, s = QUAL.span || 55; if (c.right !== s) { c.left = c.bottom = -s; c.right = c.top = s; c.updateProjectionMatrix(); } }
  rays.enabled = QUAL.rays; bloomPass.enabled = QUAL.bloom; lookByQ(); nearByQ();
  try { if (!misted) WU.fogF.value = scene.fog.far = farOf(nowT || TIMES[state.time]); } catch (e) {} } // the haze of the light there is now, not of the plain hour (storm, dawn); a mission's mist finds its own way: it was blown off and crept back at each change of level (Jan 1)
function setQuality(l) { qLev = autoLev = Math.max(0, Math.min(QLEV.length - 1, l)); QUAL = QLEV[qLev]; try { localStorage.setItem('majhi-q2', String(qLev)); } catch (e) {} useLevel(); }
// Settings, Graphics: no argument tells the choice, a name makes it. The menu stands over a still picture, so that is drawn again at once
window.majhiGfx = v => { if (v !== undefined && !SAFE && (v === 'auto' || GFX[v])) { gfx = v; sharp = 1; sharpLow = sharpFail = false; sharpFrom = 0; qAcc = qN = qGood = qBad = qProbe = 0; qDrop = null; qWait = 2; qHold = 0; try { localStorage.setItem('majhi-gfx', v); localStorage.removeItem('majhi-sharp'); } catch (e) {}
    if (v === 'auto') { qFail = -1; batOK = false; setQuality(autoLev); } else { qLev = GFX[v].lev; QUAL = GFX[v].q; useLevel(); } redraw(); }
  return { pick: SAFE ? 'low' : gfx, now: ['hd', 'hd', 'medium', 'low'][qLev], safe: SAFE, dpr: +dpr.toFixed(2), sharp: +sharp.toFixed(2), full: gfx !== 'auto' && (sharp < 1 || sharpLow), list: ['auto', ...Object.keys(GFX)] }; };
window.majhiQuality = l => l === undefined ? qLev : (gfx = 'auto', sharp = 1, setQuality(l));
let shF = 0, qAcc = 0, qN = 0, qWait = 8; // seconds of play to ignore (shader warm-up), then 3 s windows
// while people models are being fetched and unpacked every machine stutters: that says nothing about how well it can draw. Counting starts 3 s after the last one (or 15 s after the last one started, if it never arrives)
const qLoading = () => performance.now() - (window._castT || 0) < (window._castBusy > 0 ? 15000 : 3000);
// Dec 23 (a player's MacBook ran hot and lagged). Measured on a MacBook Air M2: the graphics chip works 28% at the lowest level, 43% and 70% at the next two and flat out at the top
// (46 fps), and after half a minute flat out the laptop slows its own chip down (45 -> 25 fps). So a level is only tried when there is room for it: for a second and a half the
// same picture is drawn twice a frame (nothing to see). Only where that still runs smoothly, so the level in use takes less than half the chip, does the game step up.
// A laptop on battery gets one more check: if the level in use takes more than half the chip, the game steps one level down (and looks again there), for less heat and a longer charge.
let onBat = false, batOK = false, qpDown = false; try { navigator.getBattery && navigator.getBattery().then(b => { const f = () => { onBat = !b.charging; if (onBat) batOK = false; }; f(); b.addEventListener('chargingchange', f); }).catch(() => {}); } catch (e) {}
let qProbe = 0, qpAcc = 0, qpN = 0, qK = 1; // qK: the pace the game is held at, against 60 (120 Hz screens, an idle window)
// a level chosen by name keeps its look. Where the machine cannot hold it, the picture gives up some sharpness, in proportion to what is missing and never below QUAL.least (pixels per point).
// If that brings no speed (the processor is the slow part, or the window is held at 30) all of it comes back and that is the end of it. While it is given up, Ultra also refreshes shadows and mirror every second frame
let sharpUp = 0, sharpFrom = 0, sharpFail = !!(sharpWas && sharpWas.f), sharpLow = false; // the speed before the first step; giving up sharpness did not help; there is no more to give
function sharpWatch(fps) { if (sharpFrom && fps < sharpFrom * 1.08 && fps < 52 && (!TOUCH || dpr < (QUAL.least || 1) + 0.02)) { /* a phone waits for the screen: 30 a second stays 30 until there is room for 60, so it goes all the way down before it is judged */ sharp = 1; sharpFrom = 0; sharpFail = true; sharpKeep(true); useLevel(); return; }
  if (!TOUCH) sharpFrom = 0; /* the step paid: a heavier place later on is no reason to undo it */ qBad = fps < 50 ? qBad + 1 : 0; if (sharpFail || sharpLow || !(qBad > 1 || fps < 40)) return;
  const was = dpr, s0 = sharp; sharp *= Math.max(0.6, Math.min(0.9, Math.sqrt(fps / 54))); if (dprOf(QUAL) >= was - 0.01) { sharp = s0; sharpLow = true; return; } sharpFrom = sharpFrom || fps; qBad = 0; qWait = 1.5; sharpKeep(false); useLevel(); }
let qLong = 0; function qWatch(raw) { if (raw > 0.25 || document.hidden || paused) { qProbe = 0; return; } if (raw > 0.1) { if (++qLong < 4) return; } else qLong = 0; /* one short stop, such as a person's model arriving, is no slow machine: it made the picture softer in the middle of play */ if (qLoading()) { qAcc = qN = qGood = qProbe = 0; return; }
  if (qProbe) { if (++qProbe < 6) return; qpAcc += raw; qpN++; if (qpAcc < 1.5 && !(qpAcc > 0.25 && qpN / qpAcc * qK < 50)) return; const f = qpN / qpAcc * qK; /* clearly no room: stop after a quarter of a second, not one and a half */ qProbe = 0; qAcc = qN = qGood = 0; qWait = 4; if (qpDown) { if (f > 57 || qLev >= QLEV.length - 1) batOK = true; else { qFail = Math.max(qFail, qLev); setQuality(qLev + 1); } } else if (f > 57) setQuality(qLev - 1); else qFail = qLev - 1; try { sessionStorage.setItem('majhi-qf', String(qFail)); } catch (e) {} return; }
  if ((qWait -= raw) > 0) return; qAcc += raw; qN++;
  if (qAcc >= 3 || (gfx !== 'auto' && qAcc >= 1.5 && qN < 45)) { const fps = qN / qAcc * qK; qAcc = 0; qN = 0; if (gfx !== 'auto') { sharpWatch(fps); return; } qHold -= 3;
    // a step down has to pay: where it brings less than an eighth more frames (the iMac: 50 fps at High, 40-59 at the lowest), the better picture comes back and stays. Under 40 fps it keeps stepping down: at dusk by the bank the iMac made 25 at High, 28 a step lower, 40 at the lowest
    if (qDrop) { const D = qDrop; qDrop = null; if (D.fps >= 40 && fps < 55 && fps < D.fps * 1.125) { setQuality(D.lev); qFail = Math.max(-1, D.lev - 1); qWait = 4; qGood = 0; qHold = 180; return; } }
    if (TOUCH && qLev === QLEV.length - 1 && (sharp < 1 || fps < 48)) { const was = sharp; if (sharp < 1 && fps > 58.5) { if (++qGood >= 6 && sharpUp < 2) { sharpUp++; qGood = 0; sharp = Math.min(1, sharp / 0.85); sharpFrom = 0; sharpLow = false; useLevel(); } return; } /* smooth for a while: some of it back, twice at most */ qGood = 0; sharpWatch(fps); if (sharp !== was || sharp < 1) return; } // the lightest level is still too much for this phone: fewer pixels, step by step
    qBad = fps < 48 ? qBad + 1 : 0; // one short dip (a model arriving, a cut) is no reason for a softer picture: two slow windows in a row, or one under 40
    if (fps < 48 && (qBad > 1 || fps < 40) && qHold <= 0 && qLev < QLEV.length - 1) { qFail = Math.max(qFail, qLev); qDrop = { lev: qLev, fps }; setQuality(qLev + 1); qWait = 4; qGood = qBad = 0; } // aim for a steady 60: below 48 it judders more than one step less detail shows
    else if (fps > 58.5 && onBat && !batOK && qLev < QLEV.length - 1) { if (++qGood >= 2) { qGood = 0; qProbe = 1; qpDown = true; qpAcc = qpN = 0; } }
    else if (fps > 58.5 && qLev > qFail + 1) { if (++qGood >= 4) { qGood = 0; qProbe = 1; qpDown = false; qpAcc = qpN = 0; } } // 12 smooth seconds: see whether there is room for one level up (once per level per session; a saved low level from an old slow build can recover)
    else qGood = 0; } }
let qFail = Math.max(SAFE ? 2 : -1, (() => { try { const v = sessionStorage.getItem('majhi-qf'); return v == null ? -1 : Math.min(+v || 0, qLev - 1); } catch (e) { return -1; } })()) /* a new part of the map reloads the page: what was found out about this machine is kept for the visit */, qGood = 0, qDrop = null, qHold = 0, qBad = 0;

const keys = {};
addEventListener('keydown', e => { if (paused) return; if (e.key.toLowerCase() === 'l' && !e.repeat) toggleLamp(); if (e.key === 'Shift' && !e.repeat && !foot) startEngine(); if (e.key.toLowerCase() === 'f' && !e.repeat) stepAshore(); if (e.key.toLowerCase() === 'b' && !e.repeat) buyFuel(); if (e.key.toLowerCase() === 'h' && !e.repeat && mission && mission.shout) mission.shout(); keys[e.key.toLowerCase()] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
const freeKeys = () => { for (const k in keys) if (k !== 'grab') keys[k] = false; if (touchUI) touchUI.release(); }; // nothing may stay pressed when the game loses the player's hands
addEventListener('blur', freeKeys); document.addEventListener('visibilitychange', () => { if (document.hidden) { freeKeys(); drag = null; } });
let footR = 0, yawOff = 0, pitchOff = 0, drag = null, dragT = 0;
window._turnBoat = d => { B.psi += d; if (!foot) yawOff -= d; }; // a mission turns the hull (Mission 3, coming alongside): the view stays where it was
canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !TOUCH) touchOn(); if (drag && performance.now() - dragT < 1200) return; dragT = performance.now(); drag = [e.clientX, e.clientY, e.pointerId]; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} });
canvas.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag[2]) return; dragT = performance.now(); yawOff -= (e.clientX - drag[0]) * 0.005; pitchOff = Math.max(-0.25, Math.min(0.7, pitchOff + (e.clientY - drag[1]) * 0.003)); drag = [e.clientX, e.clientY, e.pointerId]; });
{ const dragEnd = e => { if (drag && e.pointerId === drag[2]) drag = null; }; canvas.addEventListener('pointerup', dragEnd); canvas.addEventListener('pointercancel', dragEnd); for (const n of ['touchend', 'touchcancel']) addEventListener(n, e => { if (!e.touches.length) drag = null; }, { capture: true, passive: true }); }
function touchOn() { TOUCH = true; if (touchUI) return;
  touchUI = createTouch({ keys, actions: { lamp: () => toggleLamp(), engine: () => { keys.eng = true; if (!foot) startEngine(); }, engineUp: () => { keys.eng = false; }, foot: () => stepAshore(), buy: () => buyFuel(), shout: () => mission && mission.shout && mission.shout() } });
  const h = document.getElementById('hint'); if (h) h.innerHTML = 'Left thumb: push the stick where you want to go · drag anywhere to look'; }
// Dec 23 (Shawon: the rope's percentage at the top was barely noticeable): every hold that has an end fills a ring with its percentage, round the
// button on a phone, in the instruction (prompt.js) on a computer. Missions set window._handsWant and window._holdP (0..1) each frame while a hold is offered.
const holdUI = { label: '', p: 0, done: 0, wel: null, wt: 0 }; let PROMPT = null;
const ringEl = (id, html) => { const e = document.createElement('div'); e.id = id; e.innerHTML = html; document.body.appendChild(e); return e; };
const put = (e, s) => { if (e.textContent !== s) e.textContent = s; };
// what to draw now: { hold, shout, engine } for the phone's buttons; prompt.js says what to press. #watch (by the map) serves both
function holdTick(want) { const h = holdUI, W = window, cut = !!(posterMode || (mission && (mission.hold || mission.cam))), p = cut ? null : W._holdP, n = W._holdN || '', w = cut ? null : W._watch;
  let lv = cut || foot ? null : W._holdLv, sh = cut ? null : W._shoutP; if (!lv && !cut && !foot && mission && mission.bilge > 0.1) lv = { v: mission.bilge, txt: Math.round(mission.bilge * 100) + '%', hi: mission.bilge > 0.7 };
  W._holdP = W._holdLv = W._shoutP = W._watch = null; W._holdN = '';
  if (p != null && want) { if (want === h.label && p < h.p - 0.5 && h.p > 0.9) h.done = simT + 0.55; h.label = want; h.p = p; } // the hold started over: it was finished
  else if (h.label) { if (h.p > 0.9) h.done = simT + 0.55; h.label = ''; h.p = 0; }
  const full = simT < h.done, fin = full || (!!h.label && (!foot || W._footHold)), hold = fin ? { v: full ? 1 : h.p, txt: full || h.p > 0.02 ? Math.round((full ? 1 : h.p) * 100) + '%' : n, full } : lv ? { v: lv.v, txt: lv.txt, hi: lv.hi, lv: true } : null;
  if (w || h.wel) { if (!h.wel) h.wel = ringEl('watch', '<span></span><div>' + RING + '<b></b></div>'); const e = h.wel; if (w) h.wt = simT + 0.25; const on = simT < h.wt && !cut; e.classList.toggle('on', on);
    if (w) { e.classList.toggle('hi', !!w.hi); e.style.setProperty('--p', Math.max(0, Math.min(1, w.p)).toFixed(3)); put(e.firstChild, w.label); put(e.querySelector('b'), w.txt || ''); } }
  const al = mission && mission.alarm, eng1 = eng.fuel >= ENG_MIN && !eng.run, ask = sh && sh.near !== false ? sh.label : w && w.ask != null ? w.ask : w && w.label !== 'Lose them' && !(w.label === 'Get closer' && !eng1) ? w.label : W._ask === 'ashore' && (foot || boatSpeed(B) > 1.3) ? '' : W._ask; W._ask = ''; if ((al && al.eng != null) || (w && w.label === 'Lose them')) eng.hunt = 2.5;
  if (!PROMPT) PROMPT = createPrompt({ touch: () => TOUCH });
  PROMPT(stepDt, { quest: mission && mission.quest, want: foot && !W._footHold ? '' : full ? h.last : want || (lv ? 'Bail' : ''), held: !!(keys.e || keys.bail), ring: sh ? { v: sh.p, hi: sh.hi } : hold, ask, first: !!sh, count: sh ? sh.txt : hold && !lv ? n : '',
    off: cut || (!sh && al && ((al.lamp && ask !== 'Lantern out!') || (al.eng && eng1))) }); // the red pirate alarm says what to press by itself
  if (want) h.last = want;
  return { hold, shout: sh && { v: sh.p, txt: sh.txt || '', hi: sh.hi }, engine: eng.fuel > 0 ? openCan() : 0 }; }
function touchTick() { const hw = window._handsWant, ho = holdTick(hw); window._handsWant = ''; if (!touchUI) return; touchUI.rings(ho); window._handsWant0 = hw || (ho.hold && ho.hold.full ? holdUI.last : ''); const al = mission && mission.alarm, busy = posterMode || (mission && (mission.hold || mission.cam || mission.pilot));
  touchUI.update({ foot: !!foot, fKind: foot ? (Math.hypot(foot.x - B.x, foot.z - B.z) < 7.5 ? 'boat' : null) : (!busy && !window._stay && boatSpeed(B) < 1.3 && (window._landAt || bankD(B.x, B.z) > -4.5) ? 'foot' : null),
    shop: !!shopNear && !fuelFull(), shout: !!(mission && mission.canShout), bail: mission && (!foot || window._footHold) ? (mission.quest && window._handsWant0 || (mission.bilge > 0.1 ? 'Bail' : window._handsWant0 || '')) : '', lamp: !(mission && mission.lampOff), lampAlert: !!(al && al.lamp), cans: eng.run || eng.fuel >= ENG_MIN ? cansLeft() : 0, engOn: eng.run, engAlert: !!(al && al.eng && eng.fuel >= ENG_MIN && !eng.run) }); }
if (TOUCH) touchOn();
const IPAD = /iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
function goFull() { if (IPAD) return; /* Safari on iPad lays its own X over the top left corner, on our pause button, and a swipe down leaves full screen */ const d = document.documentElement; try { const p = d.requestFullscreen && d.requestFullscreen({ navigationUI: 'hide' }); p && p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (e) {} } /* Android goes full screen and sideways on Play; iPhones cannot */

const B = createBoat(SX, SZ, SPSI);
const potIcons = (n, tot) => Array.from({ length: tot }, (_, i) => `<svg class="pot${i < n ? '' : ' lost'}" viewBox="0 0 24 28"><use href="#potI"/>${i < n ? '<path class="b" d="M4.6 10.4 Q12 12.6 19.4 10.4"/>' : ''}</svg>`).join('');
window.majhiUI = null;
const UI = {
  who: () => { const e = document.querySelector('#sub .who'); return e ? e.textContent : ''; },
  subtitle(bn, en, who) { const el = document.getElementById('sub'); if (!bn) { el.classList.remove('on'); return; } el.querySelector('.who').textContent = who || ''; el.querySelector('.bn').textContent = bn; el.querySelector('.en').textContent = en || ''; el.classList.add('on'); },
  objective(title, detail, pots) { const el = document.getElementById('obj'); if (!title) { el.hidden = true; return; } el.hidden = false; const put = (q, v) => { const n = el.querySelector(q); if (n.textContent !== v) n.textContent = v; }; put('b', tt(title)); put('span', tt(detail || '')); const pe = el.querySelector('.pots'), key = pots == null ? '' : String(pots); if (pe.dataset.k !== key) { pe.dataset.k = key; pe.innerHTML = pots == null ? '' : potIcons(pots, 6); } },
  result(r) { if (r.pay > 0) WALLET.t = WALLET.t + r.pay; try { const qid = r.quest ? r.quest.id : 'honey', ok = r.quest ? !r.quest.failed : !(r.robbed || r.pots === 0); count.end(qid, ok); if (ok) { const D = new Set(JSON.parse(localStorage.getItem('majhi-done') || '[]')); if (!localStorage.getItem('majhi-lit')) localStorage.setItem('majhi-lit', JSON.stringify([...D])); D.add(qid); localStorage.setItem('majhi-done', JSON.stringify([...D])); } else tally.add('fails'); } catch (e) {} { const cur = r.quest ? Math.max(0, MISSIONS.indexOf(r.quest.id)) : 0, nb = document.getElementById('nextM'), nk = (r.quest ? r.quest.failed : r.robbed || r.pots === 0) ? Math.max(0, cur) : (cur + 1) % MISSIONS.length; /* Jan 2: Mission 1 lost (robbed, or every pot gone) said Try again and began Mission 2 */ nb.dataset.k = nk; nb.querySelector('span').textContent = (r.quest && r.quest.failed) || (!r.quest && (r.robbed || r.pots === 0)) ? 'Try again' : 'Next mission'; if (nb.querySelector('span').textContent === 'Next mission' && allDone() && !doneSet().has('party')) { nb.dataset.k = 'party'; nb.querySelector('span').textContent = 'Go to Modhu Bazar'; } const rp = document.getElementById('replayM'); rp.dataset.k = r.quest ? r.quest.id : 'honey'; rp.hidden = nb.querySelector('span').textContent === 'Try again'; /* Jan 2: Replay, on a mission that was passed */ } const el = document.getElementById('result'); el.hidden = false; el.classList.toggle('robbed', !!r.robbed); { const po = el.querySelector('.potrow'); po.innerHTML = potIcons(r.pots, r.total); po.setAttribute('aria-label', r.pots + ' of ' + r.total + ' pots whole'); } setTimeout(() => document.getElementById('nextM').focus(), 400); el.classList.toggle('quest', !!r.quest); { const pe = el.querySelector('.pay'); let shown = 0; pe.style.minWidth = ''; pe.textContent = '৳ ' + r.pay.toLocaleString('en-IN'); pe.style.minWidth = getComputedStyle(pe).width; /* the counting never moves the time beside it */ pe.textContent = '৳ 0'; const step = Math.max(50, Math.round(r.pay / 24)); const tick = () => { shown = Math.min(r.pay, shown + step); pe.textContent = '৳ ' + shown.toLocaleString('en-IN'); Sound.coin(shown % 400 === 0 ? 1.4 : 0.8); if (shown < r.pay) setTimeout(tick, 70); }; if (r.pay > 0) setTimeout(tick, 900); } el.querySelector('.time').textContent = Math.floor(Math.round(r.time) / 60) + ' min ' + Math.round(r.time) % 60 + ' s'; const Qr = r.quest; const failed = Qr ? Qr.failed : r.robbed || r.pots === 0; el.querySelector('.kick').innerHTML = '<i></i>' + (Qr ? Qr.kick : 'মিশন ১ · মধুর চালান') + '<i></i>'; el.classList.toggle('robbed', failed); el.querySelector('h2').textContent = failed ? 'Mission failed' : 'Mission passed'; el.querySelector('.what').textContent = !failed ? '' : Qr ? Qr.what : r.robbed ? 'The pirates took the honey' : 'Every pot cracked on the way'; el.querySelector('.note').textContent = Qr ? tt(Qr.note) : r.robbed ? 'Monir Joldossu took every pot. Next time put the lantern out, start the engine and run.' : r.pots === r.total ? '' : 'Keep to the middle of the river, away from the banks.'; },
  cine(on) { document.body.classList.toggle('cine', !!on); },
  wait(on) { document.body.classList.toggle('wait', !!on); document.getElementById('wait').hidden = on !== 2; }, // 1: the dark is coming, so the goal and the bars go; 2: something still has to load, so the small title writes itself there (no text: Shawon, Dec 31)
  black(k) { const el = document.getElementById('blk'); if (el) { el.style.opacity = Math.max(0, Math.min(1, k)); el.style.display = k > 0.002 ? '' : 'none'; } }, // a see-through full-screen layer still costs time, so it is taken away
  // play the Flow video if it exists (plain mp4, or base64 in a .txt when the host won't serve video); resolves false if there is none
  // the opening video: stream the mp4 straight from the host (preloaded at Begin); if the browser refuses it, try a blob,
  // then the base64 .txt copy. Resolves false only if nothing would play, so the in-engine scene runs instead.
  prepVideo(url) { const v = document.getElementById('vid'); if (v.dataset.src === url) return; v.preload = 'auto'; v.dataset.src = url; v.src = url; try { v.load(); } catch (e) {} },
  async playVideo(urls, script) {
    const v = document.getElementById('vid'), ld = document.getElementById('vload'); ld.hidden = false;
    const ready = (src, ms) => new Promise(r => { const fin = ok => { clearTimeout(tm); v.removeEventListener('canplay', okH); v.removeEventListener('error', erH); r(ok); };
      const okH = () => fin(true), erH = () => fin(false), tm = setTimeout(() => fin(v.readyState >= 2), ms);
      v.addEventListener('canplay', okH); v.addEventListener('error', erH);
      if (src) { v.dataset.src = src; v.src = src; v.load(); } else if (v.readyState >= 3) fin(true); else if (v.error) fin(false); });
    let ok = v.dataset.src === urls[0] && !v.error ? await ready(null, 12000) : await ready(urls[0], 12000);
    if (!ok) { console.warn('[majhi] video stream failed', v.error && v.error.code); try { const r = await fetch(urls[0]); if (r.ok) ok = await ready(URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'video/mp4' })), 8000); } catch (e) { console.warn('[majhi] video blob failed', e); } }
    if (!ok) try { const r = await fetch(urls[1]); if (r.ok) { const b = atob((await r.text()).trim()), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); ok = await ready(URL.createObjectURL(new Blob([u], { type: 'video/mp4' })), 8000); } } catch (e) { console.warn('[majhi] video txt failed', e); }
    ld.hidden = true;
    if (!ok) return false;
    v.currentTime = 0; v.muted = !(Sound.ctx && Sound.on); v.hidden = false;
    if (Sound.music) Sound.music.set(false);
    return new Promise(res => { let played = false; const done = () => { clearInterval(tk); v.pause(); v.hidden = true; UI.subtitle(null); if (Sound.music) Sound.music.set(state.music !== false); this._stop = null; res(played); }; this._stop = done;
      const tk = setInterval(() => { const t = v.currentTime; if (t > 0.2) played = true; const s = script.find(c => t >= c[0] && t < c[1]); if (s && s[3]) UI.subtitle(s[3], s[4], s[2]); else UI.subtitle(null); }, 250);
      v.onended = done; v.onerror = done; v.play().catch(() => { v.muted = true; v.play().catch(done); }); });
  },
  stopVideo() { if (this._stop) this._stop(); },
  bolt() { const f = document.getElementById('bolt'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); f.onanimationend = () => f.classList.remove('on'); boltK = 1; }, // the overlay flash + the world itself lights up
  flash() { const f = document.getElementById('hit'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); f.onanimationend = () => f.classList.remove('on'); }
};
const mission = shot ? null : createMission({ THREE, scene, camera, boat, OX, OZ, MAP, bankD, bankN, ui: UI, sfx: Sound, groundAt: height, setWeather: w => { state.time = w; applyState(); } });
window.majhiSound = Sound;
// playtest kit: FPS meter + P to note a moment (playtest.js)
const PT = shot ? null : createPlaytest({ on: () => document.body.classList.contains('dev'), canvas: renderer.domElement, getState: () => ({ where: (foot ? 'on foot' : 'in the boat') + ' · ' + (mission ? mission.stage : '') + ' · ' + state.time + ' · map ' + Math.round(B.x + OX) + ',' + Math.round(B.z + OZ), stage: mission && mission.stage, time: state.time, pots: mission && mission.pots, speed: +boatSpeed(B).toFixed(2), explore: exploreMode }) });
document.getElementById('skip').addEventListener('click', e => { e.stopPropagation(); mission && mission.skip(); });
// Dec 20 (Shawon): the top bar is a test tool, not the game. Dec 31 (Shawon met it by accident after Mission 1): only an address with ?dev or #dev
// has it, no key opens it for a player and nothing is remembered. There, ` hides and shows it. The old remembered switch is cleared.
const DEV = /[?&#]dev\b/.test(location.search + location.hash), setDev = on => document.body.classList.toggle('dev', on);
setDev(DEV); try { localStorage.removeItem('majhi-dev'); } catch (e) {}
let paused = false, mapHeld = false; const menu = document.getElementById('menu');
const menuLabels = () => { const sOn = /on/i.test(document.getElementById('snd').textContent), mOn = /on/i.test(document.getElementById('mus').textContent);
  for (const [b, r, n, on, k] of [['mSnd', 'vSnd', 'vSndN', sOn, 's'], ['mMus', 'vMus', 'vMusN', mOn, 'm']]) { const B = document.getElementById(b), R = document.getElementById(r), N = document.getElementById(n); if (!B || !R) continue;
    B.textContent = on ? 'On' : 'Off'; B.classList.toggle('off', !on); B.setAttribute('aria-pressed', on); const v = Math.round((Sound.uvol[k] ?? 1) * 100); R.value = v; R.parentNode.style.setProperty('--p', v + '%'); R.disabled = !on; if (N) N.textContent = v; }
  const G = window.majhiGfx(); document.querySelectorAll('#gfx button').forEach(b => { const on = b.dataset.g === G.pick; b.hidden = !G.list.includes(b.dataset.g); b.disabled = G.safe && !on; b.setAttribute('aria-pressed', on); });
  document.getElementById('gfxN').textContent = G.safe ? 'This device ran out of room, so the game stays on its lightest picture for now.' : G.pick === 'auto' ? `The game finds the best picture that still runs smoothly. Now ${GFXN[G.now]}.` : GFXT[G.pick] + (G.full && G.pick !== 'low' ? ' This device is at its limit here: a lower level runs smoother.' : ''); };
document.getElementById('gfx').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) { window.majhiGfx(b.dataset.g); menuLabels(); } });
document.querySelectorAll('#menu [data-tab]').forEach(t => t.addEventListener('click', () => { document.querySelectorAll('#menu [data-tab]').forEach(x => { x.classList.toggle('sel', x === t); x.setAttribute('aria-selected', x === t); }); document.querySelectorAll('#menu .pane').forEach(p => p.hidden = p.dataset.p !== t.dataset.tab); if (t.dataset.tab === 'mis') menuMarks(); }));
for (const [r, k] of [['vSnd', 's'], ['vMus', 'm']]) { const R = document.getElementById(r); if (R) R.addEventListener('input', () => { const v = R.value / 100; Sound.setVol(k, v); R.parentNode.style.setProperty('--p', R.value + '%'); const N = document.getElementById(r + 'N'); if (N) N.textContent = R.value; }); }
{ const R = document.getElementById('vBri'), N = document.getElementById('vBriN'), B = document.getElementById('mBri'); if (R) { const show = () => { const v = window.majhiBright(); R.value = v; N.textContent = v; R.parentNode.style.setProperty('--p', (v - 60) / 1.2 + '%'); }; show(); R.addEventListener('input', () => { window.majhiBright(+R.value); show(); }); B.addEventListener('click', () => { window.majhiBright(100); show(); }); } }
try { const k = 'majhi-cheat', R = JSON.parse(localStorage.getItem(k) || 'null'); if (R) { for (const n of ['majhi-done', 'majhi-lit', 'majhi-tried', 'majhi-gold']) R[n] == null ? localStorage.removeItem(n) : localStorage.setItem(n, R[n]); localStorage.removeItem(k); } } catch (e) {} // whoever still had the old test cheat on gets their real progress back (the cheat itself is gone, Jan 1)
const doneSet = () => { try { return new Set(JSON.parse(localStorage.getItem('majhi-done') || '[]')); } catch (e) { return new Set(); } };
const triedSet = () => { try { return new Set(JSON.parse(localStorage.getItem('majhi-tried') || '[]')); } catch (e) { return new Set(); } };
// the mission path (Dec 22): small chalk drawings down a winding brush line. Dec 23 (Shawon: "Doesn't feel like completed mission"): a finished stop gets a painted DONE stamp
// over its drawing (Shawon's pick) and a green ticked marker, and it paints the river half way to its neighbours, in whatever order the missions are played. 'majhi-lit' = stamps already seen; a new one lands once.
const litSet = () => { try { const v = localStorage.getItem('majhi-lit'); return v ? new Set(JSON.parse(v)) : null; } catch (e) { return new Set(doneSet()); } };
function misPath(cur) { const box = document.querySelector('#menu .ms'), W = box && box.clientWidth; if (!W) return; const B = [...box.querySelectorAll('[data-q]')], small = innerHeight <= 560 || innerWidth <= 900;
  const iw = Math.min(small ? 124 : 188, W * 0.23), ih = iw * 0.625, step = Math.max(ih * 1.24, small ? 106 : 142), sway = Math.min(W * 0.035, 34), r = small ? 15 : 19, P = [];
  const next = B.findIndex(b => !b.classList.contains('done')), now = cur ? B.findIndex(b => b.dataset.q === cur) : next, lit = i => i !== now && B[i].classList.contains('done'), H = step * (B.length - 1) + ih + 84;
  B.forEach((b, i) => { const L = i % 2 === 0, x = W / 2 + (L ? 1 : -1) * sway, y = 38 + ih / 2 + i * step, tw = Math.min(W / 2 - sway - iw - r - 26, 250), gap = r + 10, w = iw + 10 + tw; P.push([x, y]); b.classList.toggle('r', L); b.classList.toggle('next', !cur && i === next && !b.classList.contains('done'));
    b.style.cssText = `width:${w + gap}px;height:${ih * 0.8}px;top:${y - ih * 0.4}px;left:${L ? x - gap - w : x}px`; const g = b.querySelector('img'), t = b.querySelector('.x'), n = b.querySelector('b');
    g.style.cssText = `width:${iw}px;top:${-ih * 0.1}px;` + (L ? `right:${gap}px` : `left:${gap}px`); t.style.cssText = `width:${tw}px;` + (L ? `right:${gap + iw + 10}px` : `left:${gap + iw + 10}px`); n.style.left = (L ? w + gap : 0) + 'px'; n.style.top = '50%'; b.classList.toggle('lit', lit(i));
    let st = b.querySelector('.st'); if (lit(i) && !st) { st = document.createElement('span'); st.className = 'st'; st.innerHTML = '<span>Done</span>'; b.append(st); } if (st) { st.hidden = !lit(i); st.style.cssText = `top:${ih * (iw < 110 ? 0.68 : 0.6)}px;${L ? 'right' : 'left'}:${gap + iw / 2}px;font-size:${Math.max(12, iw * 0.107)}px`; }
    let rp = b.querySelector('.rp'); if (lit(i) && !rp) { rp = document.createElement('span'); rp.className = 'rp'; rp.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.2 6.4A7 7 0 1 1 3 10.6M3.6 2.2 4 6.9 8.7 6.4"/></svg>Replay'; b.querySelector('.tm').after(rp); } if (rp) rp.hidden = !lit(i); }); // the whole stop is the button; this is what says so (Shawon, Jan 2: "There should be a replay button to the missions")
  const half = (p, q) => { const m = (q[1] - p[1]) / 2, x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; return `M${p[0]} ${p[1]}C${p[0]} ${p[1] + m / 2} ${(p[0] + x) / 2} ${y - m / 4} ${x} ${y}`; }, br = (ok, c, o) => { const d = P.map((p, i) => ok(i) ? (i ? half(p, P[i - 1]) : '') + (i < P.length - 1 ? half(p, P[i + 1]) : '') : '').join(''), w = small ? 8 : 11; return `<g fill="none" stroke="${c}" stroke-linecap="round" opacity="${o}"><path d="${d}" stroke-width="${w}"/><path d="${d}" stroke-width="2" transform="translate(3 ${w * 0.7})" opacity=".7"/><path d="${d}" stroke-width="1.6" transform="translate(-4 ${-w * 0.7})" opacity=".6"/></g>`; };
  const node = (b, i) => { const [x, y] = P[i], k = b.classList, hot = i === now, dn = lit(i), tr = k.contains('tried'), R = hot ? r + 5 : r; return (hot ? `<circle cx="${x}" cy="${y}" r="${R + 9}" fill="#ffb45a" opacity=".28"/>` : '') + `<circle cx="${x}" cy="${y}" r="${R}" fill="${hot ? '#e2643a' : dn ? '#6fbf78' : tr ? '#6b5140' : '#26312f'}" stroke="#f3ece0" stroke-width="2.5" stroke-opacity="${hot || dn || tr ? 1 : 0.5}" ${tr && !hot ? 'stroke-dasharray="7 5"' : ''}/>` + (dn ? `<path d="M${x - R * 0.48} ${y + R * 0.02}L${x - R * 0.1} ${y + R * 0.42}L${x + R * 0.52} ${y - R * 0.42}" fill="none" stroke="#10210f" stroke-width="${R * 0.27}" stroke-linecap="round" stroke-linejoin="round"/>` : ''); };
  let v = box.querySelector(':scope>svg'); if (!v) { v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.setAttribute('aria-hidden', 'true'); box.prepend(v); } v.setAttribute('width', W); v.setAttribute('height', H);
  v.innerHTML = `<defs><filter id="misR" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#misR)">${br(() => true, '#7f8a84', 0.4)}${br(i => B[i].classList.contains('done'), '#efcf9e', 0.95)}${B.map(node).join('')}</g>`;
  B.forEach((b, i) => b.classList.toggle('hot', i === now));
  const seen = litSet(), fresh = seen ? B.findIndex((b, i) => lit(i) && !seen.has(b.dataset.q)) : -1; try { localStorage.setItem('majhi-lit', JSON.stringify([...doneSet()])); } catch (e) {}
  if (seen) B.forEach((b, i) => { if (lit(i) && !seen.has(b.dataset.q)) { b.classList.add('fresh'); setTimeout(() => b.classList.remove('fresh'), 2400); } });
  const at = fresh >= 0 ? fresh : now >= 0 ? now : B.length - 1; if (fresh >= 0 || misPath.at !== now + '/' + W) { misPath.at = now + '/' + W; box.scrollTop = Math.max(0, P[at][1] - box.clientHeight * 0.45); } }
addEventListener('resize', () => { if (paused) menuMarks(); });
// after all 30 a 31st stop appears on the path, with no word about what waits there; it is not counted as a mission (party31.js)
const allDone = () => { const D = doneSet(); return MISSIONS.every(m => D.has(m)); };
function partyStop() { const box = document.querySelector('#menu .ms'), has = box.querySelector('[data-q="party"]'), on = allDone() || doneSet().has('party'); if (has) { if (!on) has.remove(); else has.querySelector('.t').textContent = doneSet().has('party') ? 'মাঝি নাম্বার ওয়ান' : 'মধু বাজারের ডাক'; return; } if (!on) return;
  const b = document.createElement('button'); b.dataset.q = 'party'; b.innerHTML = '<img src="tex/mis/31.webp?v=358" alt="" width="480" height="300" decoding="async"><b>★</b><span class="x"><span class="t" lang="bn"></span><span class="d">Word came from Modhu Bazar. They want you there. Nobody says why.</span><i class="tm">Afternoon</i><i class="ok" aria-label="done">✓</i></span>'; b.addEventListener('click', () => { setPaused(false); startQuest('party', true); }); box.append(b); partyStop(); }
function goldRow() { let r = document.getElementById('goldR'); const on = goldOwned(); if (!r && on) { const p = document.getElementById('gfx').closest('.vr'); r = document.createElement('div'); r.id = 'goldR'; r.className = 'vr gq'; r.innerHTML = '<span class="vl">Boat</span><div class="gr" role="group" aria-label="Your boat"><button data-b="1">Golden, with goat</button><button data-b="0">Plain</button></div><span class="cn">For free rowing. Missions always use the plain boat.</span>'; { const c = document.createElement('style'); c.textContent = '#goldR[hidden]{display:none}#goldR .gr{display:flex;flex-wrap:wrap;gap:0 10px;margin-left:-9px}#goldR button{min-height:44px;padding:0 9px;font:700 21px/1 var(--hud-f);letter-spacing:.03em;opacity:.6;filter:url(#chalk)}#goldR button.sel{opacity:1;text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:7px;text-decoration-color:var(--amber)}#goldR button:hover{opacity:1;color:var(--amber)}'; document.head.append(c); } p.after(r); r.addEventListener('click', e => { const b = e.target.dataset && e.target.dataset.b; if (b) { setGold(b === '1'); goldRow(); } }); } if (!r) return; r.hidden = !on; r.querySelectorAll('[data-b]').forEach(b => { const s = (b.dataset.b === '1') === goldWanted(); b.classList.toggle('sel', s); b.setAttribute('aria-pressed', s); }); }
const menuMarks = () => { partyStop(); goldRow(); const D = doneSet(), cur = mission && mission.quest ? mission.quest : (mission && mission.stage && mission.stage !== 'done' && mission.stage !== 'explore' ? 'honey' : null); let n = 0;
  document.querySelectorAll('#menu .ms [data-q]').forEach(b => { const d = D.has(b.dataset.q); if (d && b.dataset.q !== 'party') n++; b.classList.toggle('done', d); b.classList.toggle('cur', b.dataset.q === cur); b.classList.toggle('tried', !d && b.dataset.q !== cur && triedSet().has(b.dataset.q)); });
  misPath(cur); askExit.marks();
  const el = document.getElementById('mDone'); if (el) el.textContent = n + ' of ' + MISSIONS.length + ' done'; };
function setPaused(on) { if (on && (posterMode || document.body.classList.contains('cine'))) return; paused = on; mapHeld = false; menu.hidden = !on; document.body.classList.toggle('paused', on); holdSound('menu', on); if (on) { freeKeys(); menuLabels(); menuMarks(); document.getElementById('mResume').focus({ focusVisible: false }); } }
document.getElementById('mResume').addEventListener('click', () => setPaused(false));
{ // The menu button, top left on every device. Dec 24 (Shawon, iPad: "when i click on pause nothing appears"): a browser makes no click while another finger is on the
  // glass, so it answers the lifted finger itself; preventDefault stops the click that would follow (it could land on the menu). click stays for mouse and keyboard.
  const b = document.getElementById('mBtn');
  b.addEventListener('touchend', e => { e.preventDefault(); const t = e.changedTouches[0], r = b.getBoundingClientRect(), m = 30; if (t.clientX > r.left - m && t.clientX < r.right + m && t.clientY > r.top - m && t.clientY < r.bottom + m) setPaused(true); }, { passive: false });
  b.addEventListener('click', () => setPaused(true)); b.addEventListener('contextmenu', e => e.preventDefault()); }
// Start over (only inside a mission) and Exit: back to the title screen. They always ask first, on a board over the menu (Shawon, Dec 30). Stay, Esc or a press outside the board go back to the menu.
const askExit = (() => { const $ = i => document.getElementById(i), box = $('mAsk'), card = document.querySelector('#menu .card');
  const show = on => { if (box.hidden === !on) return; box.hidden = !on; card.inert = on; if (on) $('mStay').focus({ focusVisible: false }); else if (paused) $(from).focus({ focusVisible: false }); };
  const inMis = () => !!mission && ['pickup', 'carry', 'arrive', 'quest'].includes(mission.stage), title = () => document.querySelector('#menu .ms .cur .t'); let over = false, from = 'mExit';
  $('mOver').addEventListener('click', () => { const t = title(), p = $('mAskD'); if (!inMis() || !t) return; over = true; from = 'mOver'; $('mLeave').textContent = 'Start over'; $('mAskT').textContent = 'Start over?'; p.textContent = ''; const b = document.createElement('b'); b.lang = 'bn'; b.textContent = t.textContent; p.append(b, ' will start again from the beginning.'); show(true); });
  $('mExit').addEventListener('click', () => { const on = inMis(), t = on && title(), p = $('mAskD'); over = false; from = 'mExit'; $('mLeave').textContent = 'Exit';
    $('mAskT').textContent = on ? 'Exit this mission?' : 'Exit to the title screen?'; p.textContent = '';
    if (t) { const b = document.createElement('b'); b.lang = 'bn'; b.textContent = t.textContent; p.append(b, ' will start again from the beginning next time.'); } else p.textContent = on ? 'It will start again from the beginning next time.' : 'Your finished missions stay done.';
    show(true); });
  $('mStay').addEventListener('click', () => show(false)); box.addEventListener('click', e => { if (e.target === box) show(false); });
  box.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); $(document.activeElement === $('mStay') ? 'mLeave' : 'mStay').focus(); } });
  $('mLeave').addEventListener('click', () => { if (over) { const id = mission.quest || 'honey'; show(false); setPaused(false); startQuest(id, true); return; } leaveFor(() => { count.exit(); sessionStorage.removeItem('majhi-mission'); sessionStorage.removeItem('majhi-tile'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }); });
  return { get open() { return !box.hidden; }, close: () => show(false), marks: () => { $('mOver').hidden = !(inMis() && title()); } }; })();
document.getElementById('mMap') && document.getElementById('mMap').addEventListener('click', () => { if (!window._mapToggle || window._mapWide()) return; menu.hidden = true; document.body.classList.remove('paused'); mapHeld = true; window._mapToggle(); }); // the map opened from here keeps the game paused; closing it comes back to the menu
document.getElementById('mSnd').addEventListener('click', () => { document.getElementById('snd').click(); menuLabels(); });
document.getElementById('mMus').addEventListener('click', () => { document.getElementById('mus').click(); menuLabels(); });
document.getElementById('mNotes').addEventListener('click', () => { setPaused(false); const b = document.querySelector('#pt .all'); b && b.click(); });
addEventListener('keydown', e => { if (document.getElementById('ptBox')) return;
  if (e.key === 'Escape') { if (askExit.open) { if (!e.repeat) askExit.close(); } else if (document.body.classList.contains('cine') && mission) mission.skip(); else setPaused(!paused); }
  if (DEV && e.key === '`' && !e.repeat) setDev(!document.body.classList.contains('dev')); });
// player status: lantern, two fuel cans, tide

// compass markers: in the mission, the next bend of the water route to the target (not the straight line through the forest)
// with the distance by water; when exploring freely, the jetty and Modhu Bazar as straight bearings
const _cdir = new THREE.Vector3(); let cmpT = 0, cmpList = [];
const bearing = (dx, dz) => (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
const fmtM = m => m >= 1000 ? (m / 1000).toFixed(1) + ' KM' : Math.round(m / 10) * 10 + ' M';
function compassMarks() {
  if (!mission) return [];
  const px = foot ? foot.x : B.x, pz = foot ? foot.z : B.z, st = mission.stage;
  if (st === 'pickup' || st === 'carry') { const T = mission.target(); if (!T) return []; const name = st === 'pickup' ? 'MOUAL' : 'MODHU BAZAR';
    let x = px + OX, z = pz + OZ; const d0 = mission.fieldAt(x, z);
    if (d0 == null) return [{ deg: bearing(T[0] - x, T[1] - z), label: name }];
    for (let k = 0; k < 7; k++) { let best = null, bv = mission.fieldAt(x, z) ?? 1e9; for (let a = 0; a < 16; a++) { const t = a / 16 * 6.2832, nx = x + Math.sin(t) * 9, nz = z + Math.cos(t) * 9, v = mission.fieldAt(nx, nz); if (v != null && v < bv) { bv = v; best = [nx, nz]; } } if (!best) break; x = best[0]; z = best[1]; }
    const dx = x - (px + OX), dz = z - (pz + OZ); return [{ deg: Math.hypot(dx, dz) > 2 ? bearing(dx, dz) : bearing(T[0] - px - OX, T[1] - pz - OZ), label: name + ' · ' + fmtM(d0) }]; }
  if (st === 'quest') { const T = mission.target(); if (!T) return []; const x = px + OX, z = pz + OZ;
    return [{ deg: bearing(T[0] - x, T[1] - z), label: (window._stopName || 'NEXT STOP') + ' · ' + fmtM(Math.hypot(T[0] - x, T[1] - z)) }]; }
  if (st === 'idle' || st === 'done') { const P = mission.PICKUP, Z = mission.BAZAR, out = [];
    if (Z) out.push({ deg: bearing(Z[0] - px - OX, Z[1] - pz - OZ), label: 'MODHU BAZAR · ' + fmtM(Math.hypot(Z[0] - px - OX, Z[1] - pz - OZ)) });
    if (P) out.push({ deg: bearing(P[0] - px - OX, P[1] - pz - OZ), label: 'JETTY · ' + fmtM(Math.hypot(P[0] - px - OX, P[1] - pz - OZ)) });
    return out; }
  return [];
}
window.majhiUI = UI;
function gsUpdate(tide) { const lampOn = !(mission && mission.lampOff); document.getElementById('gsLamp').classList.toggle('on', lampOn); document.querySelector('#gsLamp .fl').style.opacity = lampOn ? 1 : 0;
  const cans = document.querySelectorAll('#gsEng .can'); const n = cansLeft(); cans.forEach((c, i) => { c.classList.toggle('used', i >= n); const f = c.querySelector('.fill'), v = i === n - 1 ? openCan() : 1; f.setAttribute('y', 7 + 25 * (1 - v)); f.setAttribute('height', 25 * v); });
  document.getElementById('gsEng').classList.toggle('on', eng.run); alarmUI();
  if (tide != null) { const rising = Math.cos(tidePh) > 0; document.getElementById('gsTideT').textContent = rising ? 'RISING' : 'FALLING'; document.querySelector('#gsTide .ar').style.transform = rising ? '' : 'rotate(180deg)'; document.querySelector('#gsTide .ar').style.transformOrigin = '15px 9px'; } }
document.getElementById('roam').addEventListener('click', () => { document.getElementById('result').hidden = true; });
// Dec 21: mission select (pause menu) and "Next mission" on the result card. Missions 2-4 start at their own ghat (the world reloads centred there).
const MISSIONS = ['honey', 'ekattor', 'tigervil', 'feast', 'race', 'nishi', 'cyclone']; // the order players see (Jan 2, Shawon: the boatman of 1971 second); the same order and numbers stand in index.html, play.html and QUESTS (quests.js). Files keep their old numbers
// Every mission starts on a freshly loaded page. The old page runs on until the browser lets go of it, so first the old mission is shut:
// otherwise its next save wrote the old mission over the new one (Dec 23: Mission 1's goal and call in a daytime place). Then the picture goes dark, and only then the page reloads.
function leaveFor(write) { if (leaving) return; leaving = true; if (mission) mission.leave(); try { write(); } catch (e) {}
  const f = document.getElementById('fade'); f.style.transition = 'opacity .25s'; f.hidden = false; requestAnimationFrame(() => { f.style.opacity = 1; }); setTimeout(() => location.reload(), 300); }
// fresh (Replay, Start over): from the very beginning, also when a safe place of an earlier try is still remembered; only "Try again" goes back to that place
function startQuest(id, fresh) { if (!mission || leaving) return; const j = id === 'honey' ? null : mission.questJump(id, fresh); if (id !== 'honey' && !j) return;
  try { localStorage.setItem('majhi-tried', JSON.stringify([...triedSet().add(id)])); } catch (e) {}
  count.exit(); leaveFor(() => { sessionStorage.removeItem('majhi-mission'); if (!j) { sessionStorage.removeItem('majhi-tile'); sessionStorage.setItem('majhi-autoplay', '1'); return; }
    sessionStorage.setItem('majhi-began', id); sessionStorage.setItem('majhi-mission', JSON.stringify(j.state)); sessionStorage.setItem('majhi-tile', JSON.stringify({ ox: 0, oz: 0, x: j.mx - OX, z: j.mz - OZ, psi: j.psi, vx: 0, vz: 0, t: 0, snd: !!(Sound.ctx && Sound.on), auto: false, time: j.time }));
    localStorage.setItem('majhi-v2', JSON.stringify({ ...state, time: j.time })); }); } // the new time of day is only written down here: the old place must not jump from night to noon before it goes
window.majhiQuest = startQuest;
document.querySelectorAll('#menu [data-q]').forEach(b => b.addEventListener('click', () => { setPaused(false); startQuest(b.dataset.q, b.matches('.done,.cur')); }));
document.getElementById('replayM').addEventListener('click', e => startQuest(e.currentTarget.dataset.k, true));
document.getElementById('nextM').addEventListener('click', () => { const k = document.getElementById('nextM').dataset.k || 0; startQuest(k === 'party' ? k : MISSIONS[+k]); });
const WAVE_T = 2.6; window.majhiWave = () => { const ud = boat.userData; if (!ud.rig || ud.waveT > 0) return; ud.waveT = WAVE_T; };
window.majhiDebug = { B, OX, OZ, bankD, MAP, mission, chunks, boat, renderer, scene, birdSys, TIE, FOOT0, groundY, fineH, camera, sun, hemi }; if (TILE) { B.vx = TILE.vx || 0; B.vz = TILE.vz || 0; }
const strokeS = createStroke(), hud = createHud(TUNE);
// tidal current from the real map: flood runs inland (up the distance-to-sea field), ebb runs out to sea.
// Strongest mid-channel and mid-tide, slack at high and low water. Shallows come from the real bed depth.
const geoAt = (x, z) => MAP.geoAt(x + OX, z + OZ);
let ebbNow = 0; // extra fall of the water asked for by a mission (Mission 2: the khal runs dry)
function flow(x, z, tidePhase, t, peak) {
  const ty = window._tideTy ?? Math.cos(tidePhase) /* Mission 20 has its own tide */, tide = 0.85 * Math.sin(tidePhase) - ebbNow, e = 2;
  let gx = geoAt(x + e, z) - geoAt(x - e, z), gz = geoAt(x, z + e) - geoAt(x, z - e); const gl = Math.hypot(gx, gz);
  const bd = bankD(x, z), prof = sstep(0, 6, -bd);
  const eddy = 0.12 * Math.sin(z * 0.11 + t * 0.3) * Math.sin(x * 0.4 + t * 0.21);
  const m = gl > 0.05 && gl < 20 ? peak * ty * (prof * 0.92 + 0.08) * (1 + eddy) : 0;
  if (gl > 0) { gx /= gl; gz /= gl; }
  const depth = tide - height(x, z);
  if (window._flow) { const w = window._flow(x, z); return { ...w, shallow: sstep(0.95, 0.3, depth), depth, state: 'ebb', speed: Math.hypot(w.vx, w.vz) }; } // a river that a mission needs to run one way (Mission 27)
  return { vx: m * gx, vz: m * gz, shallow: sstep(0.95, 0.3, depth), depth, state: Math.abs(ty) < 0.2 ? 'slack' : ty > 0 ? 'flood' : 'ebb', speed: Math.abs(m) };
}
const lightW = { hemiS: WU.hemiS, sunC: WU.sunC, hull: WU.hull, boat: WU.boat, ...(NEWWAKE ? { tFoam: WU.tFoam } : {}) }, wake = createWake(THREE, scene, 1600, lightW); const WAKEF = NEWWAKE ? makeWakeField({ THREE, W: WU, few: TOUCH }) : null; window._wakeF = WAKEF; /* somebody falls into the river or pulls himself out of it */ let drawMirror = () => {};
// the fish that leap beside the boat (fishleap.js); journey.js says when
const WFX = makeWaterFx({ THREE, scene, noMark, light: lightW, few: TOUCH, foam: (...a) => wake.emit(...a), ring: (x, z, k, f, r) => { if (WAKEF) WAKEF.ring(x, z, k, f, r); }, wake: WAKEF && ((key, x, z, psi, dt, L, sz, amp) => WAKEF.boat(key, x, z, psi, dt, L, null, sz, amp)) }); window._water = WFX; // waterfx.js: one splash for everything that comes out of the river or falls into it
window._rings = (x, z, k = 1) => WFX.hit(x, z, k); /* somebody falls into the river or pulls himself out of it */
// what a mission throws up by itself (an oar, a falling bank, a boat in the surf): the spray of before, and real drops in it
window._wakeEmit = (x, y, z, vx, vy, vz, life, size, kind) => { if (kind === 1 && vy > 0.5) { for (let i = TOUCH ? 1 : 2; i > 0; i--) WFX.drop(x, y, z, vx * (0.7 + Math.random() * 0.6), vy * (0.7 + Math.random() * 0.5), vz * (0.7 + Math.random() * 0.6), Math.min(0.022, 0.003 + size * (0.01 + Math.random() * 0.05))); if (size < 0.2 && Math.random() < 0.5) return; size *= 0.8; } wake.emit(x, y, z, vx, vy, vz, life, size, kind); };
const LEAP = makeFishLeap({ THREE, scene, few: TOUCH, load: done => later(() => setTimeout(() => window.hilsaModel(done), 4000)), fx: WFX, sound: (what, D) => { const dx = D.x - B.x, dz = D.z - B.z; Sound.fish && Sound.fish(what, D.k * Math.max(0.12, 1 - Math.hypot(dx, dz) / 26), Math.max(-0.8, Math.min(0.8, (dx * Math.cos(B.psi) - dz * Math.sin(B.psi)) / 10))); } }); window._fish = LEAP;
// a person's bones cannot move between two drawings of the same frame: they are worked out and sent to the graphics card once
let frameNo = 0, frameCount = 0; { const P = THREE.Skeleton.prototype, up = P.update; P.update = function () { if (frameNo && this._fn === frameNo) return; this._fn = frameNo; up.call(this); }; }
// the water's mirror renders the scene a second time; it was the biggest single cost on Shawon's Mac (18 -> 29 fps without it).
// Draw only what a reflection needs: tree crowns and trunks near enough to see, not the floating plants, knees, roots, nets, rain, birds or spray
{ const reflHide = [floatG, kneeM, nets, RAIN.drops, RAIN.hits, WFX.drops, WFX.crown, wake.points, ...mists, ...birds, ...rootMeshes, branchM].map(o => o && (o._ck || o)).filter(Boolean), ob = water.onBeforeRender.bind(water), nothing = () => {}, mP = new THREE.Vector3(1e9, 0, 0), mD = new THREE.Vector3(), mv = new THREE.Vector3(); let rf = 0;
  // The picture in the mirror is one picture old every second time. It lay still on the river while the eye moved on, so every reflection went back a little and forward again, 30 times a second (Jan 1: water flickers while the boat moves).
  // Now the old picture goes along with the eye: right for the far bank, the sky and the boat itself. ?hold=0 = as it was
  const mT = water.material.uniforms.textureMatrix, mB = new THREE.Matrix4(), mS = new THREE.Matrix4(), HOLD = !/[?&]hold=0/.test(location.search); let mY = 0;
  // Dec 23: it is drawn before the picture, not from inside it. three.js keeps a second set of lights for a drawing inside a drawing, and then every material was
  // set up anew twice a frame, hundreds of them: on the iMac about 10 ms of the processor's time.
  water.onBeforeRender = nothing; drawMirror = (r, sc, cam) => { if (!water.visible) return; cam.updateMatrixWorld(); cam.getWorldDirection(mv); const jump = wiped || mP.distanceToSquared(cam.position) > 1 || mv.dot(mD) < 0.97; // a cut to another camera: the last picture in the mirror belongs to another place
    if (SEA.on) water.updateMatrixWorld(); if ((qLev >= 1 || sharp < 1) && (rf++ & 1) && !jump && !still) { if (HOLD && mT) { const y = water.matrixWorld.elements[13]; mT.value.copy(mB).multiply(mS.makeTranslation(mP.x - cam.position.x, cam.position.y - mP.y - 2 * (y - mY), mP.z - cam.position.z)).multiply(water.matrixWorld); } return; } mP.copy(cam.position); mD.copy(mv); mY = water.matrixWorld.elements[13]; // below the top quality: refresh the mirror every second frame
    const ghosts = (window._noMirror || []).filter(o => o.visible); ghosts.forEach(o => o.visible = false); /* the boat without a reflection (Mission 17) */ const vis = reflHide.map(o => o.visible); reflHide.forEach(o => o.visible = false); const R2 = Math.pow(QUAL.mirror || (qLev >= 2 ? 110 : 170), 2), cx = cam.position.x, cz = cam.position.z, cv = [];
    for (const c of chunks) if (c.visible) { const dx = Math.max(0, Math.abs(c.userData.cx - cx) - CH / 2), dz = Math.max(0, Math.abs(c.userData.cz - cz) - CH / 2); if (dx * dx + dz * dz > (c.userData.range === 180 ? 900 : R2)) { c.visible = false; cv.push(c); } }
    if (FOREST) FOREST.mirror(true); const sh = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false; const sA = skyU.stA.value, sx = sA.x; if (sx) sA.x = 0; /* the river has its own stars (stars18.js) */ flyS.value = 0.5; try { ob(r, sc, cam); if (mT) mB.copy(mT.value).multiply(mS.copy(water.matrixWorld).invert()); } finally { flyS.value = 1; sA.x = sx; r.shadowMap.needsUpdate = sh; if (FOREST) FOREST.mirror(false); reflHide.forEach((o, i) => o.visible = vis[i]); ghosts.forEach(o => o.visible = true); for (const c of cv) c.visible = true; } }; }
// glowing water at night: a second, additive blue copy of every ripple and splash (like the plankton that lights up in the Sundarbans)
const glowW = createWake(THREE, scene, 1600, lightW); glowW.material.blending = THREE.AdditiveBlending; glowW.material.uniforms.uCol.value.set('#47d4ff'); glowW.material.uniforms.uOp.value = 0; glowW.material.uniforms.uGlow.value = 1;
{ const e0 = wake.emit; wake.emit = (x, y, z, vx, vy, vz, life, s, kind) => { e0(x, y, z, vx, vy, vz, life, s, kind); if (glowW.material.uniforms.uOp.value > 0.05) glowW.emit(x, y, z, vx, vy, vz, life * 1.3, s * 0.8, kind); }; }
let shake = 0, wakeTimer = 0, tidePh = 0, steerS = 0, helmS = { rev: false, k: 1 }, engVib = 0, speedK = 0;
// grey-blue exhaust puffs from the engine pipe while it runs
const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,0.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const puffs = []; { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: '#7d8590', transparent: true, depthWrite: false })); sp.visible = false; sp.userData.warm = true; scene.add(sp); puffs.push({ sp, life: 0 }); } // made up front so the first Shift does not build and compile it
function smokePuff(t) { const e = boat.userData.eng; if (!e) return; let p = puffs.find(q => q.life <= 0); if (!p) { if (puffs.length > 24) return; p = { sp: new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: '#7d8590', transparent: true, depthWrite: false })) }; scene.add(p.sp); puffs.push(p); }
  e.updateMatrixWorld(); p.sp.position.copy(e.localToWorld(new THREE.Vector3(0.075, 0.6, -0.12))); p.life = 1; p.v = new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.5 + Math.random() * 0.3, (Math.random() - 0.5) * 0.3); }
function stepPuffs(dt) { for (const p of puffs) { if (p.life <= 0) { p.sp.visible = false; continue; } p.life -= dt / 1.8; p.sp.visible = true; p.sp.position.addScaledVector(p.v, dt); const u = 1 - p.life; p.sp.scale.setScalar(0.25 + u * 1.1); p.sp.material.opacity = 0.35 * p.life; } }
// emergency engine: a small shallow-engine on the stern. It runs ONLY while Shift (or the Engine button) is held and stops at once on release (Shawon, Jan 1); what is left in the can stays there. A can lasts ENG_T seconds.
// Shawon (Dec 20): at least 3x rowing speed, ~12 m/s, and it must FEEL fast
let mWay = null; // the way by water to the next stop, as the small map draws it
const ENG_T = 12, ENG_F = 4400, eng = { fuel: 2 * ENG_T, run: false, on: 0, off: 9, way: 0, due: 0, need: 1000, hunt: 0, stop: null }, FILL_T = 45, FILL_TO = 2 * ENG_T, ENG_MIN = 1;
// Shawon (Jan 1): the oil also comes back by itself, slowly, after a stretch of river "that adapts with the mission". The stretch (need, metres) is the way by water to the mission's next stop, so a mission gives about one can for each
// leg between two stops, sooner where the stops lie close, later where they lie far apart (250 to 900 m); 1 km when there is no stop to go to. way: 0..1 of the stretch done, counted while less than two cans are left. Then one can (due) runs in over FILL_T seconds while the engine rests.
// While somebody hunts the boat (hunt) nothing is counted and nothing runs in: a chase is won with the oil one has. The third can is bought. ENG_MIN: seconds of oil the engine needs to start.
function fillTick(dt, held) { const tg = mission && mission.target(), w = mWay && !mWay.foot && mWay.w;
  if (!tg) { eng.stop = null; eng.need = 1000; }
  else if (w && Math.hypot(mWay.t[0] - tg[0], mWay.t[1] - tg[1]) < 12 && (!eng.stop || Math.hypot(tg[0] - eng.stop[0], tg[1] - eng.stop[1]) > 60)) { eng.stop = [tg[0], tg[1]]; eng.need = Math.max(250, Math.min(900, w.m)); }
  if (eng.hunt > 0) { eng.hunt -= dt; return; }
  if (!eng.run && eng.due > 0 && eng.off > 1.5) { const a = Math.min(eng.due, dt * ENG_T / FILL_T); eng.due -= a; eng.fuel += a; if (eng.fuel >= FILL_TO) { eng.fuel = Math.min(eng.fuel, Math.max(FILL_TO, eng.fuel - a)); eng.due = 0; } }
  if (eng.fuel + eng.due >= FILL_TO) eng.way = 0; else if (!foot && !held) { eng.way += Math.min(16, boatSpeed(B)) * dt / eng.need; if (eng.way >= 1) { eng.way = 0; eng.due += ENG_T; footMsg('A can of oil is filling up', 4); } } }
// fuel: seconds left in all the cans; on / off: seconds since it was started / let go
const cansLeft = () => Math.ceil(eng.fuel / ENG_T - 1e-6), openCan = () => eng.fuel / ENG_T - cansLeft() + 1, fuelFull = () => eng.fuel > (CAN_MAX - 0.5) * ENG_T, addCans = n => { eng.fuel = Math.min(CAN_MAX * ENG_T, eng.fuel + n * ENG_T); engBtn(); };
window.majhiRowed = m => { if (eng.fuel + eng.due >= FILL_TO || (eng.way += m / eng.need) < 1) return; eng.way = 0; eng.due += ENG_T; }; /* a stretch left out (passage in quests.js) still brings its oil */ window.majhiEngineOn = () => eng.run; window.majhiCans = (add = 0) => { if (add) addCans(add); return Math.round(eng.fuel / ENG_T); }; // less than half a can counts as none
function engBtn() { const b = document.getElementById('engBtn'); if (!b) return; b.textContent = eng.run ? 'Engine running' : 'Engine · hold Shift · ' + cansLeft() + ' left'; b.setAttribute('aria-pressed', eng.run); }
function startEngine() { if (window._engCut && !eng.run) { footMsg(window._engCut === 'quiet' ? 'No engine here: it frightens the shushuk' : 'The engine will not run in the oil. Row!'); return; } if (window._race || window._noEng || window._noEng /* 1971: a boat with oars and nothing else (Mission 27) */ || eng.run || posterMode || (mission && mission.hold)) return; if (eng.fuel < ENG_MIN) { footMsg(eng.hunt > 0 ? 'Out of oil · row!' : eng.due > 0 ? 'The oil is filling up · wait a moment' : 'Out of oil · a can fills up in ' + fmtM(Math.max(10, (1 - eng.way) * eng.need)).toLowerCase() + ', or buy one at an oil shop', 3.5); return; } const warm = eng.off < 1.5; eng.run = true; eng.on = 0; Sound.engine(true); engBtn(); if (warm) return; eng.kick = 1; // let go and pressed again at once: it goes on, without a second pull and shove
  // the start has to be felt: a pull-cord cough, a shove forward, the bow lifting, a short shudder
  if (Sound.on && Sound.ctx) { Sound.burst(Sound.white, 'lowpass', 300, 1.2, 0.16, 0.18); Sound.burst(Sound.white, 'lowpass', 220, 1.5, 0.2, 0.22, 0.28); Sound.burst(Sound.white, 'bandpass', 900, 2, 0.06, 0.12, 0.3); }
  B.vx -= Math.sin(B.psi) * 2.2; B.vz -= Math.cos(B.psi) * 2.2; shake += 0.1; }
function stopEngine() { if (!eng.run) return; eng.run = false; eng.off = 0; eng.kick = 0; if (eng.fuel < 0.25) eng.fuel = 0; Sound.engine(false); engBtn(); }
// wind streaks: faint chalk lines rushing past the edges of the screen while the engine drives the boat fast
const stC = document.createElement('canvas'); stC.id = 'streaks'; stC.setAttribute('aria-hidden', 'true'); document.body.appendChild(stC); const stX = stC.getContext('2d'), stL = [];
function streaks(dt, k) { if (k < 0.03 && !stL.length) { if (stC.style.display !== 'none') { stX.clearRect(0, 0, stC.width, stC.height); stC.style.display = 'none'; } return; } stC.style.display = ''; const W = innerWidth, H = innerHeight; if (stC.width !== (W >> 1)) { stC.width = W >> 1; stC.height = H >> 1; stX.setTransform(0.5, 0, 0, 0.5, 0, 0); } stX.clearRect(0, 0, W, H); // half-resolution canvas, kept between runs: cheaper to composite
  if (k > 0.03 && Math.random() < dt * 40 * k) { const a = Math.random() * 6.283; stL.push({ a, r: 0.32 + Math.random() * 0.1, v: 0.9 + Math.random() * 0.8, l: 0.05 + Math.random() * 0.08 }); }
  stX.lineCap = 'round'; for (let i = stL.length - 1; i >= 0; i--) { const L = stL[i]; L.r += L.v * dt; if (L.r > 0.85) { stL.splice(i, 1); continue; } const R = Math.hypot(W, H) * 0.5, cx = W / 2, cy = H * 0.45, c = Math.cos(L.a), s2 = Math.sin(L.a);
    stX.strokeStyle = 'rgba(240,232,214,' + (0.22 * k * Math.sin(Math.min(1, (L.r - 0.32) / 0.5) * Math.PI)).toFixed(3) + ')'; stX.lineWidth = 1.4; stX.beginPath(); stX.moveTo(cx + c * L.r * R, cy + s2 * L.r * R * 0.8); stX.lineTo(cx + c * (L.r + L.l) * R, cy + s2 * (L.r + L.l) * R * 0.8); stX.stroke(); } }
let autoRow = location.hash.includes('auto') || !!(TILE && TILE.auto);
function toggleLamp() { if (!mission) return; const off = mission.lamp(); lampBtn(); if (Sound.on && Sound.ctx) Sound.burst(Sound.white, 'bandpass', 3000, 3, 0.04, 0.12); }
function lampBtn() { const b = document.getElementById('lampBtn'); if (!b || !mission) return; const off = mission.lampOff; b.textContent = off ? 'Lantern off · L' : 'Lantern on · L'; b.setAttribute('aria-pressed', !off); }
document.getElementById('lampBtn').addEventListener('click', toggleLamp);
{ const b = document.getElementById('engBtn'); b.addEventListener('pointerdown', () => { keys.eng = true; if (!foot) startEngine(); }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, () => { keys.eng = false; }); } engBtn();
// Shawon (Dec 20): when the pirates come there must be a clear clue to run on the engine
function alarmUI() { const el = document.getElementById('alarm'), al = mission && mission.alarm; const lampNeed = al && al.lamp, engNeed = al && al.eng && eng.fuel >= ENG_MIN && !eng.run;
  el.hidden = !(lampNeed || engNeed); if (!el.hidden) { el.querySelector('.al-l').hidden = !lampNeed; el.querySelector('.al-e').hidden = !engNeed; }
  document.getElementById('gsLamp').classList.toggle('alert', !!lampNeed); document.getElementById('gsEng').classList.toggle('alert', !!engNeed); }
{ const fb = document.getElementById('fastBtn'); fb.addEventListener('click', () => { FAST = FAST % 3 + 1; fb.textContent = 'Speed ' + FAST + 'x'; fb.setAttribute('aria-pressed', FAST > 1); }); }
// test jumps (Tune panel): reload the world centred on a point of the mission route with the mission state set
function testJump(name) { if (!mission) return; const j = mission.testJump(name); if (!j) return;
  const nox = clampO(j.mx, MAP.half - TW), noz = clampO(j.mz, MAP.half - TH);
  mission.leave();
  try { sessionStorage.setItem('majhi-mission', JSON.stringify(j.state)); sessionStorage.setItem('majhi-tile', JSON.stringify({ ox: nox, oz: noz, x: j.mx - nox, z: j.mz - noz, psi: j.psi, vx: 0, vz: 0, t: 0, snd: !!(Sound.ctx && Sound.on), auto: false, time: name === 'jetty' ? state.time : 'night' })); } catch (e) {}
  if (name !== 'jetty') { state.time = 'night'; applyState(); } location.reload(); }
document.getElementById('jumps').addEventListener('click', e => { const b = e.target.closest('button[data-j]'); if (b) testJump(b.dataset.j); });
{ const ab = document.getElementById('autoBtn'); ab.setAttribute('aria-pressed', autoRow); ab.addEventListener('click', () => { autoRow = !autoRow; ab.setAttribute('aria-pressed', autoRow); }); }
const bladeP = new THREE.Vector3(), tmpP = new THREE.Vector3();
const clock = new THREE.Clock();
const tmpH = new THREE.Vector3(), tmpD = new THREE.Vector3(), downV = new THREE.Vector3(0, -1, 0);
const camTarget = new THREE.Vector3(), camPos = new THREE.Vector3(), tmp = new THREE.Vector3(), fwdV = new THREE.Vector3();
let boltK = 0, dbgT = 0, sideWas = 0, footSlide = 0;
let fovKick = 0, ringAt = 0, feather = 0, openK = 1, placeT = 0;
let birdTimer = 2, tideTimer = 0, autoT = 0, autoWant = B.psi, stuckT = 0, unstickT = 0, tileT = 0, leaving = false;
function pickHeading() { // auto-row: the heading with the most clearance from the banks over a 6-30 m look-ahead, preferring straight on
  let best = B.psi, bs = -1e9, bc = 0;
  for (let k = -10; k <= 10; k++) { const a = B.psi + k * 0.13; let cl = 1e9;
    for (let r = 4; r <= 30; r += 2) cl = Math.min(cl, -bankD(B.x - Math.sin(a) * r, B.z - Math.cos(a) * r) + r * 0.04);
    const sc = Math.min(cl, 6) - Math.abs(k) * 0.1 - (cl < 1.4 ? 10 : 0); if (sc > bs) { bs = sc; best = a; bc = cl; } }
  if (bc < 1.4) best = B.psi + 1.2; // dead end ahead: swing round
  return best;
}
if (!TILE) { // at the start: open water ahead AND behind (so the camera is not pushed up over a bank), leaning toward the jetty
  const tx = (mission ? mission.PICKUP[0] : 0) - OX - B.x, tz = (mission ? mission.PICKUP[1] : 0) - OZ - B.z, tl = Math.hypot(tx, tz) || 1;
  const clr = (a, R) => { let cl = 1e9; for (let r = 3; r <= R; r += 2) cl = Math.min(cl, -bankD(B.x - Math.sin(a) * r, B.z - Math.cos(a) * r)); return cl; };
  for (let k = 0; k < 60 && bankD(B.x, B.z) > -11; k++) { const [nx, nz] = bankN(B.x, B.z), d0 = bankD(B.x, B.z); if (bankD(B.x - nx * 0.5, B.z - nz * 0.5) >= d0) break; B.x -= nx * 0.5; B.z -= nz * 0.5; } // slide out to mid-channel
  let bs = -1e9; for (let k = 0; k < 48; k++) { const a = k / 48 * 6.283, sc = Math.min(clr(a, 40), 25) + Math.min(clr(a + Math.PI, 14), 6) + (mission ? 4 * (-Math.sin(a) * tx - Math.cos(a) * tz) / tl : 0); if (sc > bs) { bs = sc; B.psi = a; } } }
let lampWas = null;
let FAST = 1, stepDt = 0.016, simT = 0, noDraw = false; // FAST: 2x / 3x journey speed for testing (extra simulation steps per drawn frame)
// ---- seated majhi: world-space 2-bone IK (no assumptions about the rig's local axes)
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
const mH = new THREE.Vector3(), mF = new THREE.Vector3(), mL = new THREE.Vector3(), mT = new THREE.Vector3(), mP = new THREE.Vector3(), mAx = new THREE.Vector3(), mGrip = new THREE.Vector3(), mUp = new THREE.Vector3(), mPalm = new THREE.Vector3(), mAcr = new THREE.Vector3();
function aimBone(bone, child, want) { // turn bone so that child's world position moves toward want
  bone.getWorldPosition(_a); child.getWorldPosition(_b); _c.subVectors(_b, _a).normalize(); _d.subVectors(want, _a).normalize();
  _q.setFromUnitVectors(_c, _d); bone.getWorldQuaternion(_q2); _q2.premultiply(_q); bone.parent.getWorldQuaternion(_q3); bone.quaternion.copy(_q3.invert().multiply(_q2)); bone.updateMatrixWorld(true); }
function ik2(A, B, C, target, pole) {
  A.getWorldPosition(_a); B.getWorldPosition(_b); C.getWorldPosition(_c); const la = _a.distanceTo(_b), lb = _b.distanceTo(_c);
  _d.subVectors(target, _a); const dist = Math.min(Math.max(_d.length(), Math.abs(la - lb) + 1e-3), la + lb - 1e-3); _d.normalize();
  _e.subVectors(pole, _a); _e.addScaledVector(_d, -_e.dot(_d)).normalize(); const x = (la * la - lb * lb + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, la * la - x * x));
  const knee = _a.clone().addScaledVector(_d, x).addScaledVector(_e, h); aimBone(A, B, knee); aimBone(B, C, target); }
function turnBone(bone, axisW, ang) { _q.setFromAxisAngle(axisW, ang); bone.getWorldQuaternion(_q2); _q2.premultiply(_q); bone.parent.getWorldQuaternion(_q3); bone.quaternion.copy(_q3.invert().multiply(_q2)); bone.updateMatrixWorld(true); }
const L2W = (x, y, z, out) => boat.localToWorld(out.set(x, y, z));
// lying low (hold E when a mission offers it): a mission sets window._lie each frame; window._lieK runs 0..1 for everyone in the boat
let lieK = 0; window._lieK = 0; let lieOn = false; const LIE = { p: null, r: null, q: null };
function lieTick(dt) { const w = window._lie && !foot ? 1 : 0; window._lie = 0; lieK += Math.max(-dt / 0.75, Math.min(dt / 0.5, w - lieK)); window._lieK = lieK * lieK * (3 - 2 * lieK); if ((lieK > 0.2) !== lieOn) document.body.classList.toggle('lie', lieOn = !lieOn); } // body.lie: the ring moves off the man on the planks
// stretched out on the floorboards ahead of his plank, face down, arms over his head
function lieQuats(ud) { const R = ud.rig, pv = ud.majhi, q = new Map(); for (const [b, a] of ud.bind) b.quaternion.copy(a); pv.updateMatrixWorld(true); const pq = pv.getWorldQuaternion(new THREE.Quaternion()), a0 = new THREE.Vector3(), b0 = new THREE.Vector3(), w = new THREE.Quaternion(), u = new THREE.Quaternion();
  const aim = (A, B, d) => { if (!A || !B) return; A.getWorldPosition(a0); B.getWorldPosition(b0).sub(a0).normalize(); a0.set(...d).normalize().applyQuaternion(pq); A.getWorldQuaternion(w).premultiply(u.setFromUnitVectors(b0, a0)); A.quaternion.copy(A.parent.getWorldQuaternion(u).invert().multiply(w)); A.updateMatrixWorld(true); };
  for (const [s, x] of [['Left', -1], ['Right', 1]]) { aim(R[s + 'UpLeg'], R[s + 'Leg'], [x * 0.09, -1, 0]); aim(R[s + 'Leg'], R[s + 'Foot'], [x * 0.03, -1, 0.04]); aim(R[s + 'Foot'], R[s + 'ToeBase'], [x * 0.2, -0.9, -0.4]); aim(R[s + 'Arm'], R[s + 'ForeArm'], [x * 0.9, 0.3, -0.16]); aim(R[s + 'ForeArm'], R[s + 'Hand'], [-x * 0.5, 0.85, -0.1]); }
  for (const [b] of ud.bind) q.set(b, b.quaternion.clone()); return q; }
function lieDown(ud, k) { const pv = ud.majhi; for (const [b] of ud.bind) b.quaternion.slerp(LIE.q.get(b), k); pv.position.set(LIE.p.x + 0.2 * k, LIE.p.y + (ud.floorY + 0.15 - LIE.p.y) * k + Math.sin(k * Math.PI) * 0.1, LIE.p.z + (2.62 - LIE.p.z) * k); pv.rotation.x = -(Math.PI / 2 + 0.1) * k; pv.updateMatrixWorld(true); }
// a hand laid where it belongs: oY = the way the fingers point, oZ = the way the palm looks (both in the world, set by the caller). On his hand bones +y runs to the fingertips and +z out of the palm.
// The forearm takes half of the turn, or the wrist would be wrung.
const oX = new THREE.Vector3(), oY = new THREE.Vector3(), oZ = new THREE.Vector3(), oM = new THREE.Matrix4(), oQ = new THREE.Quaternion(), oP = new THREE.Quaternion(), oL = new THREE.Quaternion(), oB = new THREE.Quaternion();
function setHand(fore, hand, bind, k) {
  oZ.normalize(); oY.addScaledVector(oZ, -oY.dot(oZ)).normalize(); oX.crossVectors(oY, oZ); oQ.setFromRotationMatrix(oM.makeBasis(oX, oY, oZ));
  const rest = bind.find(x => x[0] === hand)[1]; fore.getWorldQuaternion(oP); oL.copy(oP).invert().multiply(oQ).multiply(_q3.copy(rest).invert()); if (oL.w < 0) oL.set(-oL.x, -oL.y, -oL.z, -oL.w);
  fore.quaternion.multiply(_q3.setFromAxisAngle(_d.set(0, 1, 0), Math.atan2(oL.y, oL.w) * k)); fore.updateMatrixWorld(true);
  fore.getWorldQuaternion(oP); hand.quaternion.slerp(oP.invert().multiply(oQ), k); hand.updateMatrixWorld(true); }
function poseMajhi(dt, t, oar) {
  { const ud = boat.userData, pv = ud.majhi; lieTick(dt); if (LIE.p) { pv.position.copy(LIE.p); pv.rotation.x = 0; LIE.p = null; } if (window._lieK > 0) { if (!LIE.q) LIE.q = lieQuats(ud); LIE.p = pv.position.clone(); } }
  const ud = boat.userData, R = ud.rig, rowing = window._rowing = strokeS.phase !== 'idle' && !(eng && eng.run);
  ud.rowW = (ud.rowW || 0) + ((rowing ? 1 : 0) - (ud.rowW || 0)) * Math.min(1, dt * 2.2); const rw = ud.rowW;
  for (const [b, q] of ud.bind) b.quaternion.copy(q);
  let ww = 0; if (ud.waveT > 0) { ud.waveT -= dt; ww = Math.max(0, Math.min(1, (WAVE_T - ud.waveT) / 0.6, ud.waveT / 0.75)); ww = ww * ww * (3 - 2 * ww); }
  ud.mixer.update(dt);
  for (const n of ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot']) { const e = ud.bind.find(x => x[0] === R[n]); if (e) R[n].quaternion.copy(e[1]); }
  boat.updateMatrixWorld(true);
  // stroke: a slow, round loop of the grip in front of his right hip (u = 0 reach forward, 0.5 pulled in)
  const u = strokeS.p01 * 6.2832, sY = ud.seatY, st = steerS;
  const gx = 0.3 - st * 0.08, gz = 2.27 + (-0.15 * Math.cos(u)) * rw, gy = sY + 0.34 + (0.05 * Math.max(0, -Math.sin(u))) * rw + Math.sin(t * 0.7) * 0.006 - 0.2 * window._lieK;
  L2W(gx + 0.3 * window._lieK, gy, gz, mH); L2W(0.62 - st * 0.35, 0.18, 3.05, mF); mAx.subVectors(mF, mH).normalize();
  // the haal: grip in the right hand, loom over the fulcrum, blade feathers on the way back
  boat.worldToLocal(_e.copy(mH)); _b.copy(mF); boat.worldToLocal(_b); _d.subVectors(_b, _e).normalize(); oar.position.copy(_e).addScaledVector(_d, -0.1); oar.quaternion.setFromUnitVectors(downV, _d);
  feather += ((rowing && strokeS.phase === 'recover' ? 1.0 : 0) - feather) * Math.min(1, dt * 5); oar.rotateY(feather); oar.scale.y = 0.85;
  // body: sits upright with a small forward lean that follows the reach; breathing; head looks ahead and drifts
  { const LF = window._life, T = LF && LF.majhiLook; let y = 0, p = 0; if (T) { R.Head.getWorldPosition(_c); boat.worldToLocal(_c); boat.worldToLocal(_b.copy(T)); const dx = _b.x - _c.x, dy = _b.y - _c.y, dz = _b.z - _c.z; y = Math.atan2(-dx, -dz); p = Math.atan2(dy, Math.hypot(dx, dz)); if (Math.abs(y) > 2.2) y = p = 0; } y = Math.max(-1.05, Math.min(1.05, y)); p = Math.max(-0.35, Math.min(0.3, p));
    const k = Math.min(1, dt * 3.6); ud.lookY = (ud.lookY || 0) + (y - (ud.lookY || 0)) * k; ud.lookP = (ud.lookP || 0) + (p - (ud.lookP || 0)) * k; ud.lookW = (ud.lookW || 0) + ((T ? 1 : 0) - (ud.lookW || 0)) * k; ud.talkW = (ud.talkW || 0) + ((LF && LF.majhiTalks && rw < 0.3 ? 1 : 0) - (ud.talkW || 0)) * Math.min(1, dt * 2.6); }
  L2W(1, 0, 0, mAx).sub(boat.getWorldPosition(_c)).normalize();
  const breathe = Math.sin(t * 1.6) * 0.012, lean = -0.1 - 0.07 * Math.cos(u) * rw + breathe;
  turnBone(R.Spine, mAx, lean * 0.6); turnBone(R.Spine1, mAx, lean * 0.4);
  if (R.Neck) turnBone(R.Neck, mAx, -lean * 0.7);
  if (R.Head) { L2W(0, 1, 0, _e).sub(boat.getWorldPosition(_c)).normalize(); turnBone(R.Head, _e.clone(), (Math.sin(t * 0.21) * 0.18 * (1 - rw * 0.6) + Math.sin(t * 0.53) * 0.04) * (1 - ud.lookW));
    // he looks at whoever talks to him (life.js); _e is still the boat's up
    if (Math.abs(ud.lookY) > 1e-3) { const up2 = _e.clone(); if (R.Spine2) turnBone(R.Spine2, up2, ud.lookY * 0.2); if (R.Neck) turnBone(R.Neck, up2, ud.lookY * 0.3); turnBone(R.Head, up2, ud.lookY * 0.5); turnBone(R.Head, mAx, ud.lookP); }
    if (ud.flinch) { const up3 = _e.clone(), k = Math.abs(ud.flinch); if (R.Neck) turnBone(R.Neck, up3, ud.flinch * 0.3); turnBone(R.Head, up3, ud.flinch * 0.55); turnBone(R.Head, mAx, -0.42 * k); } // struck: his face is turned away and down (mission.js, the robbery)
    if (ud.talkW > 0.01) turnBone(R.Head, mAx, -ud.talkW * (0.035 * Math.max(0, Math.sin(t * 4.1)) + 0.02 * Math.sin(t * 1.7))); } // small nods as he talks
  // legs: knees up, feet flat on the floorboards ahead of the plank
  for (const [sd, U, Lg, F] of [[1, R.RightUpLeg, R.RightLeg, R.RightFoot], [-1, R.LeftUpLeg, R.LeftLeg, R.LeftFoot]]) {
    U.getWorldPosition(_c); const X = window._legs && window._legs[sd > 0 ? 'R' : 'L']; /* Mission 27: on a flat roof he sits cross-legged: { at: ankle, pole: knee, toe: where the toes point, turn: foot's own roll } in the boat's space */ if (X) L2W(X.at[0], ud.floorY + X.at[1], 2.5 + X.at[2], mT); else L2W(sd * 0.17, ud.floorY + 0.09, 2.5 - 0.5, mT); mP.copy(_c); if (X) L2W(...X.pole, _e); else L2W(sd * 0.25, 1.2, 1.2, _e); mP.add(_e.sub(boat.getWorldPosition(_b)));
    ik2(U, Lg, F, mT, mP); if (X) { const tb = R[(sd > 0 ? 'Right' : 'Left') + 'ToeBase']; if (tb) { F.updateWorldMatrix(true, true); F.getWorldPosition(_c); tb.getWorldPosition(_d).sub(_c).normalize(); L2W(...X.toe, _e).sub(boat.getWorldPosition(_b)).normalize(); const an = Math.acos(Math.max(-1, Math.min(1, _d.dot(_e)))); if (an > 1e-3) { mAx.crossVectors(_d, _e).normalize(); turnBone(F, mAx, an); } turnBone(F, _e.clone(), X.turn); } L2W(1, 0, 0, mAx).sub(boat.getWorldPosition(_c)).normalize(); } }
  // arms: right hand on the grip, left hand further down the loom; elbows down and out
  R.RightArm.getWorldPosition(_c); L2W(0.6, -0.5, 0.4, _e); mP.copy(_c).add(_e.sub(boat.getWorldPosition(_b)));
  // the hello (Dec 31, Shawon: "The way majhi shows the hand is weird"): the elbow stays low by his side, the open hand comes up beside the shoulder, palm to whom he greets
  const gripD = mGrip.subVectors(mF, mH).normalize(), up = mUp.set(0, 1, 0).applyQuaternion(boat.getWorldQuaternion(oB)); mPalm.copy(up).addScaledVector(gripD, -up.dot(gripD)).normalize(); // across the haal, up: the back of the hand
  mAcr.crossVectors(mPalm, gripD); if (mAcr.dot(_e.set(1, 0, 0).applyQuaternion(oB)) > 0) mAcr.negate(); mAcr.multiplyScalar(0.8).addScaledVector(gripD, -0.6).normalize(); // the fingers lie across it, inward
  mH.addScaledVector(mAcr, -0.085).addScaledVector(mPalm, 0.045); // the palm is on the wood, the wrist a little behind it
  const sway = ww > 0 ? Math.sin((WAVE_T - ud.waveT) * 6.5) * ww : 0;
  if (ww > 0) { boat.worldToLocal(_b.copy(_c)); L2W(_b.x + 0.17 + sway * 0.025, _b.y + 0.05, _b.z - 0.25, _e); mH.lerp(_e, ww); mH.y += Math.sin(ww * Math.PI) * 0.03; }
  ik2(R.RightArm, R.RightForeArm, R.RightHand, mH, mP);
  { const y = Math.max(-0.6, Math.min(0.6, ud.lookY)), a = sway * 0.16 + 0.1; oZ.set(-Math.sin(y), 0.18, -Math.cos(y)).applyQuaternion(oB).multiplyScalar(ww).addScaledVector(mPalm, ww - 1); oY.set(Math.sin(a), Math.cos(a), 0).applyQuaternion(oB).multiplyScalar(ww).addScaledVector(mAcr, 1 - ww); setHand(R.RightForeArm, R.RightHand, ud.bind, 1); }
  // Dec 20 (Shawon: the hand looked broken): the haal's loom runs back to the stern post behind him, so the left hand on the loom twisted behind his back.
  // Now the left hand rests on his left thigh just behind the knee, like a boatman steering one-handed.
  R.LeftLeg.updateWorldMatrix(true, false); R.LeftLeg.getWorldPosition(mL); R.LeftUpLeg.getWorldPosition(_c); mL.lerp(_c, 0.1); L2W(0.07, 0.15, 0, _e).sub(boat.getWorldPosition(_b)); mL.add(_e); // the wrist just behind the knee, on the lungi (it stands 7 to 10 cm above the bone)
  // it stays there while he talks (Dec 31): it used to float about over the side of the boat for no reason; he nods instead (above)
  R.LeftArm.getWorldPosition(_c); L2W(-0.45, -0.6, 0.1, _e); mP.copy(_c).add(_e.sub(boat.getWorldPosition(_b)));
  ik2(R.LeftArm, R.LeftForeArm, R.LeftHand, mL, mP);
  L2W(0.25, -1, 0.22, oZ).sub(boat.getWorldPosition(_b)); L2W(-0.35, 0, -0.9, oY).sub(_b); setHand(R.LeftForeArm, R.LeftHand, ud.bind, 1);
  if (LIE.p) lieDown(ud, window._lieK);
}
const FRESH = /[?&]fresh=0/.test(location.search) ? null : makeFresh(THREE, scene, { keep: [boat, sky, water, floatG, terrain, ...(FOREST ? [FOREST.group, LOGS.group] : []), ...(bankPatch ? [bankPatch.group] : []), ...(PLANTS ? [PLANTS.group] : [])], far: () => camera.far }); window._fresh = FRESH;
let tallyT = 0, bumpAt = -9; // for the count of knocks: one long scrape is one knock
function drawWorld(dt) { frameNo = ++frameCount; try { drawMirror(renderer, scene, camera); if (WAKEF) WAKEF.draw(renderer); composer.render(dt); if (qProbe) composer.render(0); if (window._afterDraw) { const f = window._afterDraw; window._afterDraw = null; f(renderer.domElement); } /* a picture for the certificate */ } finally { frameNo = 0; wiped = false; if (FRESH) FRESH.end(); } }
// the picture behind the pause menu: a new size or a new level wipes it, and the loop rests. Draw it once more
let still = false; function redraw() { if (!paused || posterMode || noDraw || (window._big && window._big.open)) return; if (FOREST) FOREST.tick(camera, scene.fog.far); renderer.shadowMap.needsUpdate = still = true; try { if (FRESH) FRESH.begin(camera); drawWorld(0); } finally { still = false; } }
// ---------- pace (Dec 23, a player's MacBook ran hot) ----------
// The browser calls the loop once for every refresh of the screen: 120 times a second on a MacBook Pro and on many phones, where the game then drew twice the frames anyone asked for,
// at twice the heat. The game now draws 60 a second wherever the screen refreshes faster (every second refresh at 120 Hz, so the pace stays even), and 30 where nobody is playing:
// the title screen left alone, or a window that is not in front.
let paceHz = 60, paceN = 1, paceI = 0, paceLast = 0, paceK = 0, paceDrawn = 0, awayT = 0, handsT = performance.now(); const paceGap = new Float32Array(60), PACE = !/[?&]pace=0/.test(location.search); // ?pace=0: every refresh is drawn (for measuring)
for (const ev of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, () => { handsT = performance.now(); }, { passive: true, capture: true });
function pace(now) { // true: draw on this refresh of the screen
  if (paceLast) { const d = now - paceLast; if (d > 2 && d < 60) { paceGap[paceK++ % 60] = d; if (paceK % 30 === 0 && paceK >= 60) { const g = Array.from(paceGap).sort((a, b) => a - b); const hz = 1000 / g[6]; if (!TOUCH) paceHz = Math.max(paceHz, Math.min(360, hz)); else for (const s of [90, 120]) if (g[6] > 850 / s && g[30] < 1150 / s) paceHz = Math.max(paceHz, s); /* a phone in a hurry sends uneven beats: a few short ones are no fast screen */ } } } paceLast = now; // the shortest gaps between two calls are the screen's own beat. It only ever counts up from 60: a game that draws slowly must not pass for a slow screen
  if (TOUCH || document.hasFocus()) awayT = now; /* a phone shows one page at a time, and an iPhone does not always say that it has the focus: it was then held at 30 a second */ const idle = posterMode ? now - handsT > 20000 : now - awayT > 5000 && !document.body.classList.contains('cine'), want = idle ? 30 : 60;
  const was = paceN; paceN = PACE ? Math.max(1, Math.floor(paceHz / want + (want < 45 ? 0.5 : 0.3))) : 1; if (paceN !== was) { qAcc = qN = qGood = qBad = qProbe = 0; qDrop = null; qWait = Math.max(qWait, 1.5); } // a change of pace is no news about the machine: the count starts again
  qK = 60 * paceN / paceHz; if (qK > 0.9 && qK < 1.12) qK = 1;
  if (!wiped /* a new size leaves the page empty until the next picture */ && ++paceI < paceN && now - paceDrawn < 1000 / want - 3) return false; paceI = 0; paceDrawn = now; return true; } // a machine that draws slower than the pace anyway never skips
window._pace = () => ({ hz: +paceHz.toFixed(1), every: paceN, gfx: window.majhiGfx(), probe: qProbe, gpu: QDEV.gpu, start: QDEV.start, battery: onBat, batOK });
// Dec 31: one mistake in a mission's code must not stop the game for good (three's WebGL loop asks for its next picture only after this one ends well, so Mission 12 stood still for ever at the bazar).
// The mistake is still reported to the console, each kind once.
const faults = new Set(); function fault(e) { const k = String(e && e.stack || e).slice(0, 300); if (faults.has(k) || faults.size > 50) return; faults.add(k); setTimeout(() => { throw e; }); }
// small things round the boat (a dolphin, fish, birds, fireflies, splashes): a fault in one of them is reported, but it must never take the whole picture with it. Jan 2: the dolphin's breath did, and the
// view stood still for good while the voices and the mission went on
const deco = f => { try { f(); } catch (e) { fault(e); } };
function loop(time) { if (!pace(time || performance.now())) return; const raw = clock.getDelta(); PT && PT.tick(raw); qWatch(raw); if (paused) return; const sub = raw > 0.05 ? Math.min(3, Math.ceil(raw / 0.05)) : 1; stepDt = Math.min(raw, 0.15) / sub; // below 20 fps the world still moves at real speed (it used to slow down)
  const n = FAST * sub; for (let i = 0; i < n; i++) { noDraw = i < n - 1; try { step(); } catch (e) { fault(e); } } if (curtain >= 0) curtainTick(raw); }
// ---------- on foot (Dec 20, Shawon: "the land can be explorable by the Majhi, the land, the Modhubajar as well") ----------
// Dec 22 (Shawon: the majhi sank through the jetty): the height of a jetty deck at (x,z), or null when there is none; each deck is a box in its jetty's own space
window.deckY = (x, z) => { let y = null; for (const D of window._decks || []) { const p = D.g.position, dx = x - p.x, dz = z - p.z; if (dx * dx + dz * dz > 200) continue; const c = Math.cos(D.g.rotation.y), s = Math.sin(D.g.rotation.y), lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) < D.w && lz > D.z0 && lz < D.z1) y = Math.max(y ?? -9, D.h ? D.h(lz) : D.y); } return y; }; // D.h: a sloping deck
// the ground exactly as it is drawn here and now (fine patch near the camera, coarse grid beyond it, a village's plastered yard over both), and with the jetties
const drawnY = (x, z) => { let y = (bankPatch && bankPatch.heightAt(x, z)) ?? groundY(x, z); for (const Y of window._yards || []) { if (!Y.g.visible) continue; const p = Y.g.position, dx = x - p.x, dz = z - p.z, c = Math.cos(Y.g.rotation.y), s = Math.sin(Y.g.rotation.y), h = Y.y(dx * c - dz * s, dx * s + dz * c); if (h != null) y = Math.max(y, h + p.y); } return y; };
window._trunk = (x, z, r) => !!(FOREST && (FOREST.push(x, z, r) || LOGS.push(x, z, r)));
window.standY = (x, z) => Math.max(drawnY(x, z), window.deckY(x, z) ?? -9);
const walkY = (x, z) => Math.max(fineH(x, z), window.standY(x, z));
// Dec 30 (Shawon: the majhi was inside the planks by his boat instead of on them): on the sloping landing he keeps to the boards where they are high over the mud, and from the mud beside them he does not pop up through them
function onLanding(x, z) { const D = window._landing && window._landing.userData.deck; if (!D) return [x, z]; const p = D.g.position, c = Math.cos(D.g.rotation.y), s = Math.sin(D.g.rotation.y), L = (a, b) => [(a - p.x) * c - (b - p.z) * s, (a - p.x) * s + (b - p.z) * c], inn = q => Math.abs(q[0]) < D.w && q[1] > D.z0 && q[1] < D.z1, o = L(foot.x, foot.z), n = L(x, z);
  if (inn(o)) { if (inn(n) || D.h(o[1]) - drawnY(foot.x, foot.z) < 0.5) return [x, z]; const e = 0.01, a = Math.max(-D.w + e, Math.min(D.w - e, n[0])), b = Math.max(D.z0 + e, n[1]); return [p.x + a * c + b * s, p.z - a * s + b * c]; }
  return inn(n) && D.h(n[1]) - foot.y > 0.55 ? [foot.x, foot.z] : [x, z]; }
let foot = null, footHintT = 0, footWas = false, footWait = false;
const footEl = () => document.getElementById('foot');
function footMsg(html, sec = 3.5) { const el = footEl(); if (!el) return; html = tt(html); if (!html) return; el.innerHTML = html; el.classList.toggle('amb', sec < 1); el.style.opacity = 1; footHintT = sec; document.body.classList.add('fmsg'); } // the row hint steps aside while this one shows
// a standing hint (step ashore, get in the boat) shows for a few seconds when it first applies and comes back now and then, instead of staying on the view
const amb = { id: '', t: 0, at: -9 };
function ambient(id, html) { if (id !== amb.id || simT - amb.at > 4) { amb.id = id; amb.t = simT; } amb.at = simT; if ((simT - amb.t) % 30 < 6) footMsg(html, 0.6); }
function landNear() {
  if (window._landAt) { const [x, z] = window._landAt, d = Math.hypot(B.x - x, B.z - z); if (d < 15) return { x, z, d }; } // a mission's landing place (Mission 29): never the wrong bank of a narrow khal
  if (window._land) return window._land.step(B); // Mission 21: only by the ladder
  { let best = null; for (const D of window._decks || []) { const p = D.g.position, dx = B.x - p.x, dz = B.z - p.z; if (dx * dx + dz * dz > 400) continue; const c = Math.cos(D.g.rotation.y), s = Math.sin(D.g.rotation.y), lz = Math.min(D.z1 - 0.5, Math.max(D.z0 + 0.5, dx * s + dz * c)), x = p.x + lz * s, z = p.z + lz * c, d = Math.hypot(B.x - x, B.z - z); if (d < 6 && (!best || d < best.d)) best = { x, z, d, yaw: D.g.rotation.y + Math.PI }; } if (best) return best; } // beside a jetty he steps up onto its planks, facing the land
  for (const r of window._wadeOut ? [1.6, 3.2, 5.4, 7, 9, 11, 13] : [1.6, 2.4, 3.2, 4.2, 5.4, 7]) { /* _wadeOut: Mission 15, the flooded sandbank is flat for a long way */ let best = null; for (let k = 0; k < 32; k++) { const a = k / 32 * 6.283, x = B.x + Math.sin(a) * r, z = B.z + Math.cos(a) * r, d = bankD(x, z); if (d > 0.7 && inTile(x, z) && uBank.tide.value - walkY(x, z) < (window._wadeOut ? 0.62 : 0.5) && (!best || d < best.d)) best = { x, z, d }; } if (best) return best; } return null; }
function stepAshore(soft) { if (!soft && window._steps && window._steps.cutting) return; if (window._race || window._noEng) return;
  if (foot) { const dd = window._land ? window._land.back(foot, B) : Math.hypot(foot.x - B.x, foot.z - B.z); if (dd > (window._wadeOut ? Math.max(13.5, +window._wadeOut) : 7.5)) { footMsg('Walk back to the boat to get in · <kbd>F</kbd>'); return; }
    const first = foot.intro; if (!soft && window._steps) return window._steps.cut(() => { if (foot) stepAshore(true); }); scene.remove(foot.g); foot = null; boat.userData.majhi.visible = true; footMsg(first ? '<kbd>W</kbd> row · <kbd>A</kbd> <kbd>D</kbd> steer with the haal' : 'Back in the boat', first ? 5 : 2); return; }
  if (posterMode || (mission && (mission.hold || mission.cam || mission.pilot))) return;
  if (window._stay) return; // a mission wants him in the boat (Mission 11: the tiger lies in it)
  if (boatSpeed(B) > 1.3) { footMsg('Slow down to step ashore'); return; }
  const p = landNear(); if (!p) { footMsg('Row closer to the bank to step ashore'); return; }
  const W = window.makeWalker && window.makeWalker(); if (!W) { footMsg('The majhi is still getting ready…', 2); return; }
  if (!soft && window._steps) return window._steps.cut(() => { if (!foot) stepAshore(true); }); // Dec 30: one moment of darkness, and he stands there
  const [nx, nz] = bankN(p.x, p.z); foot = Object.assign(W, { x: p.x, z: p.z, y: walkY(p.x, p.z), yaw: p.yaw ?? Math.atan2(-nx, -nz), spd: 0, bx: B.x, bz: B.z });
  W.g.position.set(foot.x, foot.y, foot.z); W.g.rotation.y = foot.yaw; scene.add(W.g); boat.userData.majhi.visible = false; window._foot = foot;
  footMsg('<kbd>W</kbd> walk · <kbd>Shift</kbd> run · <kbd>A</kbd> <kbd>D</kbd> turn · <kbd>F</kbd> back to the boat', 6);
}
window._ashore = () => { if (!foot) stepAshore(true); }; // missions put him ashore and back aboard after a scene
window._aboard = () => { if (!foot) return; scene.remove(foot.g); foot = null; window._foot = null; boat.userData.majhi.visible = true; };
// Dec 23 (Shawon, iPhone: left and right seemed reversed): the thumb stick points on the SCREEN. angle: 0 = away from the viewer, + = left; m: how far it is pushed
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
const stickDir = () => { const x = keys.sx || 0, y = keys.sy || 0, m = Math.min(1, Math.hypot(x, y)); return m > 0.01 ? { a: Math.atan2(-x, -y), m } : null; };
let boatRef = 0, boatGrab = 0; // the view was turned when the stick was taken: the boat first swings round to that view
function stickBoat(st, dt) { // -> { steer, power (0..1), dir (1 row, -1 back-water) }
  if (boatGrab !== keys.grab) { boatGrab = keys.grab; boatRef = Math.abs(yawOff) > 0.35 ? yawOff : 0; }
  if (boatRef) { const d = B.r * dt, n = boatRef - d; yawOff -= d; boatRef = Math.abs(n) < 0.12 || n * boatRef < 0 ? 0 : wrapA(n); } // the view holds still in the world while the hull turns under it
  else if (!drag) yawOff *= Math.exp(-1.1 * dt); // rowing with the view aside: it comes back behind the boat
  const back = Math.abs(st.a) > 2.1 && Math.abs(boatRef) < 1, e = back ? wrapA(st.a + Math.PI) : wrapA(boatRef + st.a); // pulled back: back-water, the stern goes where the stick points
  const es = Math.sign(e) * Math.max(0, Math.abs(e) - 0.1); // a thumb is never exactly straight
  return { steer: Math.max(-1, Math.min(1, es * 1.15)) * Math.min(1, st.m * 1.4), power: st.m * (back ? 1 : Math.max(0.35, Math.cos(e))), dir: back ? -1 : 1 }; }
function footStep(dt) { const k = keys, fine = window._aim && !TOUCH, aim = window._aim && TOUCH, st = aim ? null : stickDir(), sx = aim ? k.sx || 0 : 0, sy = aim ? k.sy || 0 : 0; window._aim = false;
  // holding a light on something (Mission 13): sideways turns him where he stands, up and down step closer and back, and dragging the view turns him too
  const run = !!(k.shift || (st && k.run)), fw = st || k.w || k.arrowup || sy < -0.45, bk = k.s || k.arrowdown || sy > 0.45;
  if (aim) { const d = yawOff * Math.min(1, dt * 10); yawOff -= d; foot.yaw += d - sx * Math.abs(sx) * 1.5 * dt; }
  if (st) { // he turns to where the stick points on the screen and walks there; the view stays put, and only swings behind him while he walks away from it
    const e = wrapA(yawOff + st.a), d = Math.sign(e) * Math.min(Math.abs(e), 9 * dt); foot.yaw += d; yawOff = wrapA(yawOff - d); if (!drag) yawOff -= 1.1 * Math.max(0, Math.cos(yawOff)) * Math.sin(yawOff) * dt; }
  const wade = 1 - 0.55 * Math.min(1, Math.max(0, (uBank.tide.value - foot.y) / 0.55)), want = (fw ? (run ? 3.4 : 1.45) * (st ? Math.max(0.35, st.m) : 1) : bk ? -0.8 : 0) * wade; foot.spd += (want - foot.spd) * Math.min(1, dt * 4);
  foot.run = !!(run && fw); // Mission 7: nobody catches him while he runs, however slowly the water lets him
  { const t = ((k.a || k.arrowleft) ? 1 : 0) - ((k.d || k.arrowright) ? 1 : 0); foot.tt = t && t === foot.ts ? (foot.tt || 0) + dt : 0; foot.ts = t; foot.yaw += t * (fine ? 0.6 + 1.5 * Math.min(1, Math.max(0, foot.tt - 0.12) / 0.4) : 2.1) * dt; } // Dec 31: while a light must stay on something, a short press turns him only a little (it used to jump past the tiger), a long one as fast as ever
  const [nx, nz] = onLanding(foot.x - Math.sin(foot.yaw) * foot.spd * dt, foot.z - Math.cos(foot.yaw) * foot.spd * dt);
  // Dec 22 (Shawon: the view broke while the majhi was getting to the water): at high tide he waded in over his head. He now stops knee to thigh deep,
  // may always walk toward shallower water, and backs up the bank by himself when the tide rises round him.
  const wet = (x, z) => uBank.tide.value - walkY(x, z), deep = wet(foot.x, foot.z), dn = wet(nx, nz);
  const firm = (x, z) => bankD(x, z) > 0.2 || !!(window._land && window._land.on(x, z)); if ((firm(nx, nz) || window.deckY(nx, nz) != null) && inTile(nx, nz) && (dn < 0.55 || dn < deep)) { foot.x = nx; foot.z = nz; if (FOREST) { const q = FOREST.push(foot.x, foot.z, 0.32); if (q && bankD(q[0], q[1]) > 0.2) { foot.x = q[0]; foot.z = q[1]; } const lq = LOGS.push(foot.x, foot.z, 0.28); if (lq && bankD(lq[0], lq[1]) > 0.2) { foot.x = lq[0]; foot.z = lq[1]; } } /* trunks are solid */ if (window._solids) { const q = window._solids(foot.x, foot.z, 0.3); if (q && firm(q[0], q[1])) { foot.x = q[0]; foot.z = q[1]; } const lq = LOGS && LOGS.push(foot.x, foot.z, 0.28); if (lq && bankD(lq[0], lq[1]) > 0.2) { foot.x = lq[0]; foot.z = lq[1]; } } /* houses, fences; phones have no LOGS (Dec 23: Mission 13 stopped there) */ } else if (fw && !window._land && window.deckY(foot.x, foot.z) != null && [0.25, -0.25, 0.5, -0.5, 0.8, -0.8].some(a => { const l = foot.spd * dt * Math.cos(a), x = foot.x - Math.sin(foot.yaw + a) * l, z = foot.z - Math.cos(foot.yaw + a) * l; if (window.deckY(x, z) == null || !inTile(x, z)) return false; foot.x = x; foot.z = z; return true; })) { /* Dec 31: at the edge of a jetty he goes on along it; he used to stop dead when he walked a little aslant */ } else { foot.spd *= 0.3; if (window._land && fw) { const q = window._land.slide(foot.x, foot.z, dt); if (q) { foot.x = q[0]; foot.z = q[1]; } } } // Mission 21: at a broken edge he is turned inland, along it
  if (deep > 0.65) { const [ux, uz] = bankN(foot.x, foot.z), st = Math.min(1.2, deep) * dt; if (inTile(foot.x + ux * st, foot.z + uz * st)) { foot.x += ux * st; foot.z += uz * st; } }
  foot.y += (walkY(foot.x, foot.z) - foot.y) * Math.min(1, dt * 10); foot.g.position.set(foot.x, foot.y, foot.z); foot.g.rotation.y = foot.yaw;
  const sp = Math.abs(foot.spd), wr = Math.min(1, Math.max(0, (sp - 1.6) / 1.4)), ww = Math.min(1, sp / 1.2) * (1 - wr), A = foot.A;
  A.walking && (A.walking.setEffectiveWeight(ww), A.walking.timeScale = (foot.spd < 0 ? -0.8 : Math.max(0.7, sp / 1.35)));
  A.running && (A.running.setEffectiveWeight(wr), A.running.timeScale = Math.max(0.8, sp / 3.2)); A.idle && A.idle.setEffectiveWeight(Math.max(0, 1 - ww - wr));
  if (A.idle && window._ownT > 0) { window._ownT--; if (!foot.still) { foot.still = 1; A.idle.time = 1.5; } A.idle.timeScale = 0; } else if (foot.still) { foot.still = 0; A.idle.timeScale = 1; } // v339: his standing clip turns him 70 degrees to each side; in his own close view he turned away from the camera (Missions 21, 22, 23)
  { const LF = window._life, C = window._clear; C && C.undo(foot); LF && LF.undo(foot); foot.mix.update(dt); LF && LF.walker(foot, dt); if (C && foot.bn) { C.load('majhi', []); C.apply(foot, 'majhi', foot.bn, foot.g, dt); } }
  if (footHintT <= 0 && Math.hypot(foot.x - B.x, foot.z - B.z) < 6) ambient('in', '<kbd>F</kbd> get in the boat');
  B.x = foot.bx; B.z = foot.bz; B.vx = B.vz = 0; B.r = 0; // the boat waits, tied up at the bank
}
// the lowest the walking camera may be at (x, z): over the ground and the water there, and high enough that no hump of the bank hides the majhi
// the tied boat counts as a hump too (Dec 23: right after stepping ashore the camera sat inside the chhoi)
function humpY(x, z) { const y = walkY(x, z), dx = x - B.x, dz = z - B.z, s = Math.sin(B.psi), c = Math.cos(B.psi), al = dx * s + dz * c, si = dx * c - dz * s; if (Math.abs(al) > 4.2 || Math.abs(si) > 1.35) return y; return Math.max(y, uBank.tide.value + (al > -3.4 && al < 2 ? 1.6 : 0.9)); }
function footCamMin(x, z) { const hd = foot.y + 1.2; let m = Math.max(humpY(x, z) + 0.6, uBank.tide.value + 0.9);
  for (const k of [0.25, 0.5, 0.75]) m = Math.max(m, hd + (humpY(foot.x + (x - foot.x) * k, foot.z + (z - foot.z) * k) + 0.3 - hd) / k); return Math.min(m, foot.y + 5); }
function startOnFoot(tries = 0) { // Begin: the boat waits at the bank, the majhi stands a few metres up in the forest
  if (!TIE) return; const W = window.makeWalker && window.makeWalker(); if (!W) { footWait = tries < 120; if (footWait) setTimeout(() => startOnFoot(tries + 1), 250); return; } footWait = false; // every Play starts on foot: until the walking majhi is ready the boat waits (no rowing off early)
  B.x = TIE.x; B.z = TIE.z; B.vx = B.vz = 0; B.r = 0; B.psi = Math.atan2(-TIE.nz, TIE.nx);
  let p = FOOT0, p2 = null; if (!p) { for (let r = 3; r < 14; r += 0.5) { const x = TIE.x + TIE.nx * r, z = TIE.z + TIE.nz * r, d = bankD(x, z); if (!p2 && d > 2.6) p2 = { x, z }; if (d > 5.2) { p = { x, z }; break; } } p = p || p2; } if (!p) return;
  if (!window._landing) { // a little plank landing from the forest floor down to the tied boat, and the bamboo post it is tied to
    const L = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#5b4733', roughness: 0.92 }), bam = new THREE.MeshStandardMaterial({ color: '#8a7a52', roughness: 0.8 });
    const tx = -TIE.nz, tz = TIE.nx, at = (r, s = 0) => { const x = TIE.x + TIE.nx * r + tx * s, z = TIE.z + TIE.nz * r + tz * s; return new THREE.Vector3(x, Math.max(groundY(x, z), -0.25) + 0.06, z); };
    let r0 = 0.9; for (let r = 0.9; r < 6; r += 0.2) { if (bankD(TIE.x + TIE.nx * r, TIE.z + TIE.nz * r) > 2.6) { r0 = r; break; } }
    const Z0 = 1.0, Z1 = r0 + 0.4, a = at(Z0), b = at(Z1); a.y = Math.max(a.y, 0.17); const len = a.distanceTo(b), top = z => a.y + (b.y - a.y) * (z - Z0) / (Z1 - Z0) + 0.025; // both boards lie in one plane, side by side: what is drawn is what he walks on
    for (const s of [-0.165, 0.165]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.05, len), wood); m.position.copy(a).add(b).multiplyScalar(0.5); m.position.x += tx * s; m.position.z += tz * s; m.lookAt(b.x + tx * s, b.y, b.z + tz * s); m.castShadow = m.receiveShadow = true; L.add(m); }
    for (let k = 0; k < 4; k++) { const z = Z0 + 0.15 + (k / 4) * (Z1 - Z0), q = at(z); for (const s of [-0.24, 0.24]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.4, 6), bam); m.position.set(q.x + tx * s, top(z) - 0.06 - 1.2, q.z + tz * s); L.add(m); } } // the posts end under the boards
    { const g = new THREE.Object3D(); g.position.set(TIE.x, 0, TIE.z); g.rotation.y = Math.atan2(TIE.nx, TIE.nz); L.userData.deck = { g, w: 0.4, z0: Z0 + 0.2, z1: Z1, y: top(Z0), h: top }; (window._decks || (window._decks = [])).push(L.userData.deck); }
    const pa = at(0.5, 1.1); const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.6, 7), bam); post.position.set(pa.x, 0.3, pa.z); post.rotation.x = 0.08; L.add(post);
    scene.add(L); window._landing = L; }
  foot = Object.assign(W, { x: p.x, z: p.z, y: fineH(p.x, p.z), yaw: Math.atan2(TIE.nx, TIE.nz), spd: 0, bx: B.x, bz: B.z, intro: true });
  W.g.position.set(foot.x, foot.y, foot.z); W.g.rotation.y = foot.yaw; scene.add(W.g); boat.userData.majhi.visible = false; window._foot = foot;
  camera.position.set(foot.x + Math.sin(foot.yaw) * 4.4, foot.y + 2.5, foot.z + Math.cos(foot.yaw) * 4.4);
  footMsg('Walk down to your boat · <kbd>W</kbd> walk · <kbd>A</kbd> <kbd>D</kbd> turn', 7);
}
const pfm = n => { const P = window._pf; if (!P) return; const now = performance.now(); P[n] = (P[n] || 0) + now - (P._t || now); P._t = now; };
function step() { if (window._pf) { window._pf._t = performance.now(); window._pf.frames = (window._pf.frames || 0) + 1; }
  const dt = stepDt, t = (simT += stepDt) + T0; cullChunks(0.016);
  let fwd = keys.w || keys.arrowup, back = keys.s || keys.arrowdown, left = keys.a || keys.arrowleft, right = keys.d || keys.arrowright;
  const held = (mission && mission.hold) || footWait; if (held) fwd = back = left = right = false;
  const st = !foot && !held && !(mission && mission.pilot) ? stickDir() : null, bs = st && stickBoat(st, dt); if (bs) { fwd = bs.dir > 0; back = !fwd; }
  window._hands = !!((!foot || window._footHold) && !held && (keys.e || keys.bail));
  if (mission && !foot && !held && (keys.e || keys.bail) && mission.bail(dt)) fwd = back = false; // bailing: both hands on the scoop
  if (window._lieK > 0.1 && !foot) fwd = back = false; // nobody rows lying down
  window._rowing = !!(!foot && (fwd || back || autoRow)); // Mission 7: a boat he keeps rowing is not caught in the khal
  const pil = mission && mission.pilot; if (pil) ({ fwd, back, left, right } = pil); // the majhi rows himself in to the jetty
  if (!!foot !== footWas) { footWas = !!foot; document.body.classList.toggle('onfoot', footWas); }
  touchTick();
  if (foot) { fwd = back = left = right = false; footStep(dt); }
  if (footHintT > 0 && (footHintT -= dt) <= 0) { const el = footEl(); if (el) el.style.opacity = 0; document.body.classList.remove('fmsg'); }
  else if (!foot && !window._stay && !window._race && !window._noEng && footHintT <= 0 && !posterMode && !window._noEng && boatSpeed(B) < 1.0 && bankD(B.x, B.z) > -4.5 && !(mission && (mission.hold || mission.cam))) ambient('out', '<kbd>F</kbd> step ashore');
  if (autoRow && !held) { // #auto in the address: the majhi rows himself and follows the channel (demo and testing)
    fwd = true; stuckT = boatSpeed(B) < 0.25 ? stuckT + dt : 0; if (stuckT > 2.5) { unstickT = 1.8; stuckT = 0; autoWant = B.psi + Math.PI * 0.6; } if (unstickT > 0) { unstickT -= dt; fwd = false; back = true; } else if ((autoT -= dt) < 0) { autoT = 0.25; autoWant = pickHeading(); } let e = autoWant - B.psi; e = Math.atan2(Math.sin(e), Math.cos(e)); left = e > 0.06; right = e < -0.06;
    if (mission && mission.stage === 'carry') { const bx = mission.BAZAR[0] - (B.x + OX), bz = mission.BAZAR[1] - (B.z + OZ), bd = Math.hypot(bx, bz); if (bd < 55) { autoWant = Math.atan2(-bx, -bz); let e2 = autoWant - B.psi; e2 = Math.atan2(Math.sin(e2), Math.cos(e2)); left = e2 > 0.06; right = e2 < -0.06; fwd = boatSpeed(B) < (bd < 30 ? 0.9 : 2.2); back = false; } } }
  // ---- stroke rhythm -> thrust pulses
  const so = stepStroke(strokeS, { fwd, back }, dt);
  for (const e of so.events) {
    if (e.type === 'catch') { mission && mission.stroke && mission.stroke(); Sound.stroke(e.q, e.dir); tally.add('strokes'); if (Math.random() < 0.2) Sound.creak(e.q * 0.6); ringAt = e.q > 1 ? 1 : 0; hud.pulse(e.q > 1); B.catchT = 0.0; }
    else Sound.drip();
  }
  window._steer = steerS; steerS += ((bs ? bs.steer : (left ? 1 : 0) - (right ? 1 : 0)) - steerS) * Math.min(1, dt * 6);
  if (bs || pil || autoRow || foot) { helmS.rev = false; helmS.k = 1; } else helm(helmS, B.uf, fwd, back, dt); // keys: left is where the boat goes, also when it moves back
  // ---- tide and current
  tidePh = t * 0.035 - 1.2; { const w = mission && mission.ebb || 0; window._tideBase = 0.85 * Math.sin(tidePh); if (window._tideSnap && w) { ebbNow = w; window._tideSnap = false; } /* a mission that starts at its own water level */ { const v = window._tideSlow || 0.25; ebbNow += Math.max(-dt * v, Math.min(dt * v, w - ebbNow)); if (Math.abs(w - ebbNow) < 0.02) window._tideSlow = 0; } } const tide = 0.85 * Math.sin(tidePh) - ebbNow;
  const W = flow(B.x, B.z, tidePh, t, TUNE.current);
  // the stroke still pulses, but most of the push is spread over the whole cycle so the boat (and the screen) no longer surges and stalls on every stroke
  const strokeF = strokeS.phase !== 'idle' ? (0.15 * so.shape + 0.85 * 0.332 * strokeS.dir * strokeS.q) : 0;
  if (eng.run && (!(keys.shift || keys.eng) || held || foot || window._engCut)) stopEngine();
  if (eng.run) { eng.on += dt; eng.fuel = Math.max(0, eng.fuel - dt); if (eng.fuel <= 0) stopEngine(); } else { eng.off += dt; }
  fillTick(dt, held);
  const engK = eng.run ? Math.min(1, eng.on / 1.2, eng.fuel / 0.8) : 0;
  if (!eng.run && eng.off < 1.5) { const v = boatSpeed(B), top = 5.5; if (v > top) { const k = (top + (v - top) * Math.exp(-dt * 3)) / v; B.vx *= k; B.vz *= k; } } // let go: back to rowing speed in about a second, not a long glide
  { const ud = boat.userData; if (ud.engWheel && engK > 0) ud.engWheel.rotation.x += dt * 26 * engK; if (ud.engBulb) { ud.engBulb.visible = engK > 0; ud.engLight.intensity = engK > 0 ? 1.4 * (0.85 + 0.15 * Math.sin(t * 31)) : 0; } }
  if (speedK > 0.05) { const spdNow = boatSpeed(B), n = Math.floor(dt * 90 * speedK + Math.random()), fx = -Math.sin(B.psi), fz = -Math.cos(B.psi); for (let q = 0; q < n; q++) { const sd = Math.random() < 0.5 ? 1 : -1, bx = B.x + fx * 2.3 + fz * sd * 0.35, bz = B.z + fz * 2.3 - fx * sd * 0.35, out = 1.6 + Math.random() * 2.2;
    wake.emit(bx, tide + 0.08, bz, fz * sd * out + fx * spdNow * 0.25, 0.9 + Math.random() * 1.6 * speedK, -fx * sd * out + fz * spdNow * 0.25, 1.1, 0.12 + Math.random() * 0.12, 1); } }
  streaks(dt, speedK);
  if (eng.kick > 0) eng.kick = Math.max(0, eng.kick - dt / 1.6); engVib = engK;
  if (engK > 0) { boat.userData.eng.rotation.z = Math.sin(t * 70) * 0.012; if (Math.random() < dt * 8) smokePuff(t); if (Math.random() < dt * 60) { const sx = B.x + Math.sin(B.psi) * 4.6, sz = B.z + Math.cos(B.psi) * 4.6; wake.emit(sx + (Math.random() - 0.5) * 0.5, tide + 0.04, sz + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 1.4, 0.6 + Math.random() * 1.2, (Math.random() - 0.5) * 1.4, 1.4, 0.14 + Math.random() * 0.1, 1); } }
  stepBoat(B, { thrust: (strokeF * (strokeF > 0 ? TUNE.thrust : TUNE.backThrust) + engK * ENG_F) * (bs ? bs.power : 1) * (1 - 0.4 * (mission ? mission.bilge : 0)), steer: steerS * helmS.k, assist: bs ? 1 : 0, stroking: strokeS.phase !== 'idle' || engK > 0 }, W, dt);
  // ---- banks: the hull bumps off mud and roots
  // bank collision (Dec 21, Shawon: "the boat and the area get inside each other"): the old test used only the boat's centre, so the 7 m hull's bow and stern ran into the mud.
  // Now seven points along the hull (bow, stern, quarters, both sides of the beam) must stay in the water; the deepest one pushes the boat out and turns it about that point.
  { const sn = Math.sin(B.psi), cs = Math.cos(B.psi), fx = -sn, fz = -cs, rx = cs, rz = -sn; let worst = null;
    for (const [a, b, lim] of window._bigHull || HULLPTS) { /* Mission 27 steers a boat twice as long */ const px = B.x + fx * a + rx * b, pz = B.z + fz * a + rz * b, X = window._land && window._land.solid(px, pz), d0 = bankD(px, pz), d = X && X.d > d0 ? X.d : d0, pen = d - lim; if (pen > 0 && (!worst || pen > worst.pen)) worst = { px, pz, pen, n: d > d0 ? X.n : null }; } // _land: Mission 21, land that stands out in the river
    if (worst && !foot && !(mission && mission.kin)) { /* Dec 22 (Shawon: the Bonbibi mission starts and ends with a stormy jerk): while a mooring or scene places the boat by hand, the bank must not knock it (it fought the dock every frame: thuds, spray, shake) */ const [nx, nz] = worst.n || bankN(worst.px, worst.pz), pen = Math.min(worst.pen, 0.25); B.x -= nx * pen; B.z -= nz * pen;
      const lx = worst.px - B.x, lz = worst.pz - B.z, vpx = B.vx + B.r * lz, vpz = B.vz - B.r * lx, vn = vpx * nx + vpz * nz; // velocity of the touching point toward the bank
      if (vn > 0) { B.vx -= 1.2 * vn * nx; B.vz -= 1.2 * vn * nz; if (vn > 0.6) { const tv = 1 - 0.2 * Math.min(1, vn - 0.6); B.vx *= tv; B.vz *= tv; } // only a real knock scrubs speed; brushing the mud lets the boat slide along
        B.r += 0.35 * vn * (lz * -nx - lx * -nz) / 3.6; B.r *= 0.85; // the push at the bow or stern swings the hull away from the bank
        if (vn > 0.15) { Sound.bump(vn); if (mission) mission.bump(vn); if (tallyT - bumpAt > 1.2) tally.add('bumps'); bumpAt = tallyT; shake += Math.min(0.12, vn * 0.08); for (let k = 0; k < 10; k++) wake.emit(worst.px + (Math.random() - 0.5) * 1.2, tide + 0.1, worst.pz + (Math.random() - 0.5) * 1.2, -nx * Math.random() * 0.8, 1 + Math.random() * 1.2, -nz * Math.random() * 0.8, 1.4, 0.25, 1); } } } }
  // tile edge: re-centre the planted tile on the boat (short fade and reload), or stop at the end of the map
  if (!leaving && (tileT -= dt) < 0) { tileT = 0.5;
    if (Math.abs(B.x) > TW - 50 || B.z < 50 - TH) {
      const nox = clampO(OX + B.x, MAP.half - TW), noz = clampO(OZ + B.z, MAP.half - TH);
      if (Math.hypot(nox - OX, noz - OZ) > 40) { leaving = true;
        try { sessionStorage.setItem('majhi-tile', JSON.stringify({ox:nox, oz:noz, x:B.x + OX - nox, z:B.z + OZ - noz, psi:B.psi, vx:B.vx, vz:B.vz, t, snd:!!(Sound.ctx && Sound.on), auto:autoRow, time:state.time})); } catch (e) {}
        const f = document.getElementById('fade'); f.hidden = false; requestAnimationFrame(() => f.style.opacity = 1); setTimeout(() => location.reload(), 900); } } }
  if (Math.abs(B.x) > TW - 8 || B.z < 8 - TH || B.z > TS - 60) { B.x = Math.max(8 - TW, Math.min(TW - 8, B.x)); B.z = Math.max(8 - TH, Math.min(TS - 60, B.z)); B.vx *= 0.5; B.vz *= 0.5; }
  if ((tideTimer -= dt) < 0) { tideTimer = 0.5; const rising = (window._tideTy ?? Math.cos(tidePh)) > 0, lvl = tide > 0.45 ? 'high' : tide < -0.45 ? 'low' : 'mid'; document.getElementById('tide').textContent = `Tide ${lvl} · ${rising ? 'rising' : 'falling'}`; gsUpdate(tide); }
  if (mission && state.time === 'night' && (mission.mist || misted)) { const mk = mission.mist || 0, want = mk ? Math.min(mk > 1 ? mk : 85, QUAL.view || 1e9) : farOf(TIMES.night); // a misty night (Mission 10): the fog closes in so a lantern glows through it
    misted = Math.abs(scene.fog.far - want) > 0.5 || !!mk; scene.fog.far += (want - scene.fog.far) * Math.min(1, dt * (mk > 1 ? 1.1 : 0.6)); scene.fog.near = mk > 1 ? 1.5 : mk ? 3 : TIMES.night.fn; scene.fog.color.set(mk > 1 ? '#26344a' : mk ? '#2b3a50' : TIMES.night.fog); if (mk > 1 || skyU.fogK.value) { const fk = mk > 1 ? Math.max(0, Math.min(1, (115 - scene.fog.far) / 70)) : 0; skyU.fogK.value = fk > 0 || skyU.fogK.value > 0.01 ? skyU.fogK.value + (fk - skyU.fogK.value) * Math.min(1, dt) : 0; skyU.fogC.value.set(mk > 1 ? '#26344a' : TIMES.night.fog); } WU.fogF.value = scene.fog.far; WU.fogN.value = scene.fog.near; WU.fogC.value.copy(scene.fog.color); }
  Sound.mixStep && Sound.mixStep(dt);
  water.position.y = tide; uBank.tide.value = tide; floatG.position.y = tide; SEA.step(dt, t, camera);
  if (mission && (mission.dawn || 0) !== dawnK && state.time === 'night') { const k = mission.dawn || 0; if (Math.abs(k - dawnK) > 0.01 || k === 0 || k === 1) { dawnK = k; applyTime('night', k > 0 ? blendTimes('night', 'dawn', k) : null); Sound.dawn && Sound.dawn(k); } }
  { const M = window._skyMix, k = M ? M.k : 0, ab = k > 0 ? M.a + '>' + M.b : ''; if (Math.abs(k - skyK) > 0.006 || (k !== skyK && (k === 0 || k === 1)) || ab !== skyAB) { skyK = k; skyAB = ab; if (k > 0) { const o = blendTimes(M.a, M.b, k); if (M.rain != null) o.rain = M.rain; o.glint = M.glint; applyTime(state.time, o); } else applyTime(state.time); } } // the storm of Mission 14 rolls in over a clear sky
  if (mission && state.time === 'night') { const rk = mission.rain ?? 1; WU.rain.value = rk; rainK = rk; Sound.rain && Sound.rain(rk); } // after the two lines above: a new mix of night and dawn puts the rain of the night back, and for one picture it poured (Dec 30, Shawon: flicker like rain at the fireflies)
  { const Q = window._stars, a = skyU.stA.value, w = WU.stA.value; if (Q) { a.set(Q.k, Q.turn, 0, Q.k); skyU.stT.value = Q.tilt || 0; w.set(Q.k * Q.water, 0, Q.lines, Q.k); WU.chop.value = TIMES.starry.chop * (1 - 0.93 * Q.still); } else if (a.x || w.x || a.w) { a.set(0, 0, 0, 0); w.set(0, 0, 0, 0); } } // the sky of Mission 18, true or turned round, and the river that always shows it as it is
  if (boltK > 0.002) { boltK *= Math.exp(-dt * 5); hemi.intensity = hemi.userData.base + boltK * 3.2 * (0.6 + 0.4 * Math.sin(t * 70)); } else if (boltK) { boltK = 0; hemi.intensity = hemi.userData.base; }
  if (mission && (dbgT -= dt) < 0) { dbgT = 0.5; const el = document.getElementById('dbg'); if (el && !document.getElementById('tune').hidden) el.textContent = mission.debug || ''; }
  pfm('physics'); const spd = boatSpeed(B); if (mission) { tallyT += dt; if (!foot) tally.row(dt, spd); mission.update(dt, B, spd, { tide, t, tod: state.time }); const f = mission.force; if (f) { B.vx += f[0] * dt; B.vz += f[1] * dt; }
    const lb = boat.userData.lampBase, off = mission.lampOff; if (lb) { const lk = window._lampK ?? 1; /* Mission 17 dims it */ boat.userData.lamp.intensity = off ? 0 : lb[0] * lk; boat.userData.lampGlass.emissiveIntensity = off ? 0 : lb[1] * lk; } if (off !== lampWas) { lampWas = off; lampBtn(); } }
  const ride = SEA.ride(B.x, B.z, B.psi); if (ride && !foot && !(mission && mission.kin)) { B.vx += Math.sin(B.psi) * ride.pitch * 1.6 * dt; B.vz += Math.cos(B.psi) * ride.pitch * 1.6 * dt; } // uphill is hard work, downhill the wave carries you
  boat.position.set(B.x, tide + 0.2 + Math.sin(t * 1.3) * 0.035 + (ride ? ride.y : 0) + (window._dip ? window._dip.y : 0) /* Mission 18: a weight in the boat */, B.z);
  { // Dec 21 (Shawon: 'where the majhi walks you can barely see anything'): on foot he carries the lantern's light.
    // The boat's own PointLight is moved, not a new light, so no shader has to recompile
    const lamp = boat.userData.lamp, home = lamp.userData.home || (lamp.userData.home = { p: lamp.position.clone(), d: lamp.distance, dc: lamp.decay, par: lamp.parent }), lb = boat.userData.lampBase, base = lb ? lb[0] : 1;
    if (foot) { if (lamp.parent !== scene) scene.add(lamp); lamp.position.set(foot.x - Math.sin(foot.yaw) * 0.9, foot.y + 2.0, foot.z - Math.cos(foot.yaw) * 0.9); lamp.distance = 26; lamp.decay = 1.2; // Dec 22: lower, half as strong up close and a flatter falloff (same light 5 m out); it used to burn nearby leaves flat yellow
      // lantern out at night: the same light becomes a wide, cool patch of moonlight, so the ground under the trees stays readable
      const moonlit = mission && mission.lampOff && state.time === 'night' && !((mission.dawn || 0) > 0.5); lamp.color.set(moonlit ? '#8fabe6' : '#ffb35c');
      if (moonlit) { lamp.position.set(foot.x - Math.sin(foot.yaw) * 2.5, foot.y + 4.5, foot.z - Math.cos(foot.yaw) * 2.5); lamp.decay = 1; lamp.intensity = moonOff ? 7 : 9; }
      else lamp.intensity = (mission && mission.lampOff) || base <= 0 ? 0 : Math.min(8, base * 3.6 + 2.6) * (window._lampK ?? 1) * (0.94 + 0.06 * Math.sin(t * 13) * Math.sin(t * 7.3));
      if (window._lampAt && !moonlit) { lamp.position.set(window._lampAt[0], foot.y + (window._lampAt[2] ?? 2.4), window._lampAt[1]); lamp.intensity = window._lampAt[3] ?? 19; } /* held up over the two men (Mission 17) */ }
    { const n = state.time === 'night'; const k = n ? 1.4 : foot ? 1.45 : 2.05; uBank.sky.value = k + ((n ? 1.15 : foot ? 1.2 : 2.3) - k) * shadeK; grade.uniforms.toe.value = n ? 0.35 : 0.9; }
    if (!boltK) hemi.intensity = hemi.userData.base * (foot && base > 0 ? 1.5 : 1) * (1 + shadeK * 1.2); if (FOREST) renderer.toneMappingExposure = timeExp * brightK * (1 + shadeK * 0.3);
    if (!foot && window._lampPos) { const l = window._lampPos; if (lamp.parent !== scene) scene.add(lamp); lamp.color.set(l[4] || '#ffb35c'); lamp.position.set(l[0], l[1], l[2]); lamp.distance = 9; lamp.decay = 1.4; lamp.intensity = l[3]; } /* lent for a close look by another lamp (Mission 17) */ else if (foot) {} else if (lamp.parent !== home.par) { home.par.add(lamp); lamp.color.set('#ffb35c'); lamp.position.copy(home.p); lamp.distance = home.d; lamp.decay = home.dc; lamp.intensity = (mission && mission.lampOff) ? 0 : base * (window._lampK ?? 1); } }
  pfm('mission'); stepPuffs(dt);
  const kick = eng.kick || 0, lift = Math.sin(Math.min(1, 1 - kick) * Math.PI) * 0.055 * (kick > 0 ? 1 : 0); // the bow rises as the engine bites, then settles
  boat.rotation.set(B.pitch + Math.sin(t * 0.9) * 0.015 - lift - engVib * 0.012 - speedK * 0.07 + engVib * Math.sin(t * 43) * 0.0035, B.psi, B.roll + Math.sin(t * 1.1) * 0.015 + engVib * Math.sin(t * 57) * 0.004, 'YXZ'); if (ride) { boat.rotation.x += ride.pitch; boat.rotation.z += ride.roll; } if (window._dip) { boat.rotation.x += window._dip.pitch; boat.rotation.z += window._dip.roll; }
  if (engVib > 0) boat.position.y += Math.sin(t * 39) * 0.006 * engVib;
  WU.hull.value.set(-Math.sin(B.psi), -Math.cos(B.psi), window._bigHull ? 0 : 1 + Math.max(-0.3, Math.min(0.3, boat.rotation.x))); // the third number: there is a boat, and how far its bow is lifted
  { // rain and knocks leave real water in the bottom of the boat, as deep as the bar says
    let bw = boat.userData.bw; if (!bw) { const sh = new THREE.Shape(), q = 18; for (let i = 0; i <= q * 2; i++) { const up = i <= q, u = -0.72 + 1.44 * (up ? i : 2 * q - i) / q, w = 0.7 * (1 - Math.pow(Math.abs(u) / 0.74, 4)) * (up ? 1 : -1); sh[i ? 'lineTo' : 'moveTo'](w, u * 3.6); }
      bw = boat.userData.bw = new THREE.Mesh(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#4a4433', roughness: 0.12, metalness: 0, transparent: true, opacity: 0.78 })); bw.receiveShadow = true; boat.add(bw); }
    const k = mission ? mission.bilge : 0; bw.visible = k > 0.03; if (bw.visible) { bw.position.y = -0.36 + 0.26 * k + Math.sin(t * 1.7) * 0.006; bw.scale.x = 0.72 + 0.32 * k; bw.rotation.set(-boat.rotation.x * 0.8, 0, -boat.rotation.z * 0.8); } }
  // ---- majhi and haal follow the stroke
  const oar = boat.userData.oar;
  if (boat.userData.rig) poseMajhi(dt, t, oar);
  else { oar.rotation.x = 0.35 + Math.sin(strokeS.p01 * 6.28) * 0.3; oar.rotation.z = 0.25; }
  // ---- wake, bow ripples, stroke splash
  oar.updateMatrixWorld(true); bladeP.set(0, -2.9, 0); oar.localToWorld(bladeP);
  for (const e of so.events) if (e.type === 'catch') for (let k = 0; k < 14 * e.q; k++) window._wakeEmit(bladeP.x, tide + 0.05, bladeP.z, (Math.random() - 0.5) * 1.2, 1.2 + Math.random() * 1.6, (Math.random() - 0.5) * 1.2, 1.2, 0.12 + Math.random() * 0.1, 1);
  if (ringAt && WAKEF) { ringAt = 0; WAKEF.ring(bladeP.x, bladeP.z, 1); } if (ringAt) { ringAt = 0; for (let k = 0; k < 22; k++) { const a = k / 22 * 6.283; wake.emit(bladeP.x + Math.cos(a) * 0.25, tide + 0.02, bladeP.z + Math.sin(a) * 0.25, Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9, 2.2, 0.16, 0); } }
  if (!WAKEF && strokeS.phase === 'drive' && Math.random() < dt * 30) wake.emit(bladeP.x, tide, bladeP.z, (Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4, 2.5, 0.2, 0);
  if (!WAKEF && (wakeTimer -= dt) < 0 && spd > 0.2) { wakeTimer = 0.07 + Math.random() * 0.05;
    const k = Math.min(1, spd / 2.4);
    for (const sd of [-1, 1]) {
      tmpP.set(sd * (0.45 + Math.random() * 0.25), 0, 3.3 + Math.random() * 0.4); boat.localToWorld(tmpP); tmpD.set(sd * 0.35 * spd, 0, 0).applyAxisAngle(downV, B.psi);
      if (Math.random() < 0.8) wake.emit(tmpP.x, tide, tmpP.z, -tmpD.x * (0.6 + Math.random() * 0.8), 0, -tmpD.z * (0.6 + Math.random() * 0.8), 3 + 2 * k * Math.random(), (0.07 + 0.1 * k) * (0.6 + Math.random() * 0.8), 0);
      tmpP.set(sd * 0.5, 0, -2.9); boat.localToWorld(tmpP); tmpD.set(sd * 0.7 * spd, 0, 0).applyAxisAngle(downV, B.psi);
      if (k > 0.35) wake.emit(tmpP.x, tide, tmpP.z, -tmpD.x, 0, -tmpD.z, 1.6, 0.12 * k, 0);
    } }
  if (WAKEF) { WAKEF.boat('own', B.x, B.z, B.psi, dt, 5.7, W); WAKEF.step(dt, B.x + Math.sin(B.psi) * 7, B.z + Math.cos(B.psi) * 7); }
  wake.update(dt, tide, (x, z) => flow(x, z, tidePh, t, TUNE.current)); deco(() => LEAP.update(dt, tide)); deco(() => WFX.update(dt, tide, camera, canvas.height, boat.userData.lamp));
  { const gu = glowW.material.uniforms.uOp, want = state.time === 'night' ? 0.55 * (1 - Math.min(1, (mission && mission.dawn || 0) * 1.6)) * (1 - 0.9 * Math.min(1, WU.rain.value)) : 0; /* a river full of rain and mud does not glow */ gu.value += (want - gu.value) * Math.min(1, dt * 0.8);
    if (gu.value > 0.05) { if (spd > 0.4 && Math.random() < dt * spd * 9) { const sd = Math.random() < 0.5 ? -1 : 1, al = (Math.random() - 0.3) * 3; glowW.emit(B.x + Math.cos(B.psi) * 0.75 * sd - Math.sin(B.psi) * al, tide + 0.02, B.z - Math.sin(B.psi) * 0.75 * sd - Math.cos(B.psi) * al, Math.cos(B.psi) * sd * 0.3, 0, -Math.sin(B.psi) * sd * 0.3, 1.6, 0.07 + Math.random() * 0.06, 0); }
      glowW.update(dt, tide, (x, z) => flow(x, z, tidePh, t, TUNE.current)); } }
  pfm('wake'); Sound.rush(spd);
  { const fwdA = B.psi, ca = Math.atan2(-W.vx, -W.vz); hud.update(dt, { speed: spd, flow: W, relAngle: -(ca - fwdA), p01: strokeS.p01, phase: strokeS.phase, shallow: W.shallow }); }
  { camera.getWorldDirection(_cdir); const head = (Math.atan2(_cdir.x, -_cdir.z) * 180 / Math.PI + 360) % 360; // compass strip: where the camera looks
    if ((cmpT -= dt) < 0) { cmpT = 0.3; cmpList = compassMarks(); } hud.compass(head, cmpList); }
  // hyacinth and leaves drift with the tide, so the current is visible
  floatG.children.forEach(o => { if (!o.userData.fl) return; const w = flow(o.position.x, o.position.z, tidePh, t, TUNE.current); o.position.x += w.vx * dt; o.position.z += w.vz * dt; if (Math.hypot(o.position.x - B.x, o.position.z - B.z) > 130 || bankD(o.position.x, o.position.z) > -0.5) { const p = waterNear(B.x, B.z, 110); if (p) o.position.set(p[0], 0.02, p[1]); } if (window._shove) window._shove(o.position); /* a great hull pushes them aside */ }); rafts.ride();
  if (TW8) TW8.step(dt); U.time.value = t; WU.time.value = t; WU.boat.value.copy(boat.position); WU.speed.value += (Math.min(1, spd / 3) - WU.speed.value) * dt * 2;
  flyH.value = scenePass.ms.height; deco(() => FLIES.update(dt, t, camera));
  mists.forEach(m => { m.position.x += Math.sin(t * 0.05 + m.userData.p) * 0.01; if (m.visible) m.material.opacity = mistK * Math.min(1, Math.max(0.12, (m.position.distanceTo(camera.position) - 8) / 30)); }); // a bank of mist right at the lens would wash the picture out
  pfm('hud+floats'); deco(() => MEAD.update(dt, t, foot ? foot.x : B.x, foot ? foot.z : B.z));
  shopTick(dt); castCull(); window._faces && window._faces.tick(dt); pfm('meadow+shops');
  deco(() => birdSys.update(dt, t, B, state.time === 'night' && !((mission && mission.dawn || 0) > 0.6), tide));
  deco(() => shushuk.update(dt, tide));
  pfm('birds'); if (!Sound.hushed && (birdTimer -= dt * (Sound.birdRate ?? 0.4) * (Sound.placeK || 1)) < 0) { birdTimer = 1 + Math.random() * 2.5; Sound.bird(); }
  if (Sound.cricketRate && !Sound.hushed && (cricketTimer -= dt * Sound.cricketRate * (Sound.placeK || 1)) < 0) { cricketTimer = 1.5 + Math.random() * 3; Sound.cricket(); }
  yawOff = wrapA(yawOff); if (!drag && !(TOUCH && (foot || boatRef))) yawOff *= 1 - 0.35 * dt; // by touch on foot the view stays where the thumb left it
  if ((placeT -= dt) < 0) { placeT = 0.3; let cl = 0; for (let k = 0; k < 8; k++) { const q = k / 8 * 6.283; cl += Math.min(25, Math.max(0, -bankD(B.x + Math.cos(q) * 12, B.z + Math.sin(q) * 12))); } openK += (Math.min(1, cl / 8 / 12) - openK) * 0.3; Sound.place(openK); }
  fovKick *= 1 - Math.min(1, dt * 2.5); { const fast = Math.max(0, Math.min(1, (spd - 6.5) / 7)), fv = 50 + Math.min(3, spd * 0.6) + fast * 13 + fovKick; speedK = fast; if (Math.abs(camera.fov - fv) > 0.05) { camera.fov = fv; camera.updateProjectionMatrix(); } }
  // the view never turns by itself while the player rows or walks (Shawon, Dec 25). The story may crane it up and back (crane), or give a boat that is tied up its own still view (side); when the boat is free again that is let go like a dragged view
  const cr = mission ? mission.crane : 0, side = mission ? mission.side : 0; if (sideWas && !side) yawOff += sideWas; sideWas = side; footSlide += ((foot && window._footSlide || 0) - footSlide) * Math.min(1, dt * 2);
  const a = B.psi + yawOff + side; const dist = ((7.5 + 3 * openK) + Math.min(spd, 4.5) * 0.7 - speedK * 2.2) * (1 + 0.45 * cr) + (window._race ? window._race.back : 0) - 0.6 * window._lieK; shake *= 1 - Math.min(1, dt * 5); if (window._shake) { shake = Math.max(shake, window._shake); window._shake = 0; }
  camPos.set(B.x + Math.sin(a) * dist, tide + 3.7 - speedK * 1.3 + (speedK > 0 ? Math.sin(t * 23) * 0.025 * speedK : 0) + pitchOff * 8 + Math.sin(t * 0.5) * 0.08 + cr * 2.6 + (window._race ? window._race.up : 0) + 1.5 * window._lieK /* lying low: the view looks down into the boat */, B.z + Math.cos(a) * dist);
  const cf = mission && mission.cine; if (cf) { const ca = Math.atan2(B.x - cf.x, B.z - cf.z) + 0.9 + Math.sin(t * 0.05) * 0.3, mx = (B.x + cf.x) / 2, mz = (B.z + cf.z) / 2; camPos.set(mx + Math.sin(ca) * 11, tide + 2.4, mz + Math.cos(ca) * 11); }
  if (posterMode) { if (posterA === null) { const base = Math.atan2(-sunDir.x, -sunDir.z); let best = -1e9; for (let k = -7; k <= 7; k++) { const a = base + k * 0.14; let m = 1e9; for (const r of [3, 6, 9, 12, 15, 18, 22]) m = Math.min(m, -bankD(B.x + Math.sin(a) * r, B.z + Math.cos(a) * r)); const sc2 = Math.min(m, 9) - Math.abs(k) * 0.3; if (sc2 > best) { best = sc2; posterA = a; } } } const pa = posterA + Math.sin(t * 0.05) * 0.1; const pd = posterD(); camPos.set(B.x + Math.sin(pa) * pd, tide + 2.3 + Math.sin(t * 0.2) * 0.15, B.z + Math.cos(pa) * pd); }
  const idX = camPos.x, idZ = camPos.z;
  { const cd = bankD(camPos.x, camPos.z); if (cd > -2.5) { const [nx, nz] = bankN(camPos.x, camPos.z); camPos.x -= nx * (cd + 2.5); camPos.z -= nz * (cd + 2.5); camPos.y += sstep(-2.5, 6, cd) * 3; } }
  let nearK = 1; if (!foot && !cf && !posterMode) { const ex = camPos.x - B.x, ez = camPos.z - B.z, e = Math.hypot(ex, ez), m = Math.min(dist, 5.5); if (e < m) { const dx = ex + Math.sin(a) * (m - e), dz = ez + Math.cos(a) * (m - e), l = Math.hypot(dx, dz) || 1; camPos.x = B.x + dx / l * m; camPos.z = B.z + dz / l * m; } nearK = Math.max(0, Math.min(1, (Math.max(e, m) - 4.5) / 2)); nearK = Math.min(nearK, Math.max(0.15, 1 - Math.max(0, Math.hypot(camPos.x - idX, camPos.z - idZ) - 1.5) / 3)); /* pushed aside by more than 1.5 m: it looks at the boat, not past it */ } // Jan 2: with the stern towards a bank the view was pushed off the land until it stood over the boat, and only the tip of the bow was left in the picture, for as long as the boat lay there. It now keeps 5.5 m and looks down at the boat
  if (window._camHull && !foot) window._camHull(camPos, B.x, B.z);
  if (window._land) { const X = window._land.solid(camPos.x, camPos.z); if (X && X.d > -1.5) camPos.y = Math.max(camPos.y, 4.4 + 0.9 * Math.min(4, Math.max(0, X.d))); } // over the high bank, not inside it
  if (foot) { let R0 = 3.6; footR = 0; if (window._camIn) for (; R0 > 1.2 && window._camIn(foot.x + Math.sin(foot.yaw + yawOff) * R0, foot.z + Math.cos(foot.yaw + yawOff) * R0); R0 -= 0.3); camPos.set(foot.x + Math.sin(foot.yaw + yawOff) * R0, foot.y + 2.0 - (3.6 - R0) * 0.12 + pitchOff * 6, foot.z + Math.cos(foot.yaw + yawOff) * R0); camPos.x += Math.cos(foot.yaw + yawOff) * footSlide; camPos.z -= Math.sin(foot.yaw + yawOff) * footSlide; camPos.y = Math.max(camPos.y, footCamMin(camPos.x, camPos.z)); footR = R0; } // footSlide: he bends over something, so the view steps aside past his shoulder. It does not turn
  const sc = (mission && mission.cam) || window._fixCam; /* _fixCam: Mission 27 looks over the deck while the boat lies still */ if (sc) { camPos.copy(sc.p); if (sc.cut) camera.position.copy(sc.p); } else if (curtain >= 0 || window._cutCam) camera.position.copy(camPos);
  camera.position.lerp(camPos, 1 - Math.exp(-(sc ? 6 : 3) * dt)); if (foot && !sc) camera.position.y = Math.max(camera.position.y, footCamMin(camera.position.x, camera.position.z) - 0.2); if (foot && !sc && footR) { const ex = camera.position.x - foot.x, ez = camera.position.z - foot.z, e = Math.hypot(ex, ez), m = footR * 0.8; if (e < m && e > 0.01) { camera.position.x = foot.x + ex / e * m; camera.position.z = foot.z + ez / e * m; } } /* Jan 2: he walked towards a view that stood close under a roof, it followed too slowly, and his face filled the screen */ if (shake > 0.002) camera.position.add(tmp.set(Math.sin(t * 47) * shake, Math.sin(t * 61) * shake * 0.6, Math.cos(t * 53) * shake));
  { const va = B.psi + yawOff + side, ah = (window._race ? window._race.look : 8) * nearK; camTarget.set(B.x - Math.sin(va) * ah, tide + 1.9 - 0.9 * (1 - nearK), B.z - Math.cos(va) * ah); } // turned views look across the boat (a fixed point off the bow flipped the picture when looking back)
  if (cr > 0.01) camTarget.y += cr * 1.4;
  if (cf) camTarget.set((B.x + cf.x) / 2, tide + 1.6, (B.z + cf.z) / 2);
  if (sc) camTarget.copy(sc.t); else if (window._lowView && window._lowView.k > 0 && !foot) { const L = window._lowView, va = L.yaw + yawOff; tmp.set(L.x, tide + L.h, L.z); camPos.lerp(tmp, L.k); camera.position.lerp(tmp, L.k); camTarget.lerp(tmp.set(L.x - Math.sin(va) * 12, tide + L.h - 12 * L.down, L.z - Math.cos(va) * 12), L.k); } // Mission 18: low over the bow, looking into the still water
  if (posterMode) { // the title stands in the middle of the screen: the boat waits to the right of it, with the open river on the left, or below it on an upright screen
    const dx = B.x - camera.position.x, dz = B.z - camera.position.z, wide = camera.aspect > 1.2, k = Math.tan(camera.fov * Math.PI / 360) * (wide ? POSTER_X * camera.aspect : 0); camTarget.set(B.x + dz * k, tide + (wide ? 2.9 : 5.2), B.z - dx * k); }
  if (window._lens) window._lens.value = sc ? Math.max(2.7, (d => d < 6 ? d * 0.9 : 2.7)(sc.p.distanceTo(sc.t))) : foot ? 3.9 : 7.2; /* rowing: the boat is 8 to 11 m away */ // leaves between the lens and a face, or between the lens and his back, go (Jan 1)
  if (foot && !sc) camTarget.set(foot.x - Math.sin(foot.yaw + yawOff) * 2.2 + Math.cos(foot.yaw + yawOff) * footSlide, foot.y + 1.3, foot.z - Math.cos(foot.yaw + yawOff) * 2.2 - Math.sin(foot.yaw + yawOff) * footSlide);
  if (window._lieK > 0 && !foot && !sc) camTarget.lerp(_c.set(B.x, tide + 0.3, B.z), 0.3 * window._lieK);
  camera.lookAt(camTarget); if (window.majhiDebug && majhiDebug.camOv) majhiDebug.camOv(camera, boat);
  if (((sc && sc.cut) || curtain >= 0) && !window._cam) { camera.updateMatrixWorld(); cullChunks(0.016); if (sc) { const f = mission.faceL.position.copy(camera.position); f.y += 0.35; } /* the soft light on the face still stood at the last view: the first picture after a cut showed a dark face (Jan 1) */ } // a cut looks somewhere new: choose the trees for this view now, or its first frame shows bare land where the forest stands
  sky.position.copy(camera.position);
  { // Dec 21 deep diagnosis: the far plane sat at 1400 m, so everything inside the view cone was drawn even where the fog had already hidden it. It now follows the fog.
    const far = Math.min(1400, scene.fog.far + 80); if (Math.abs(camera.far - far) > 1) { camera.far = far; camera.updateProjectionMatrix(); } sky.scale.setScalar(far * 0.9 / 1000); }
  // sun, shadows
  { const fp = foot ? foot.g.position : boat.position; sun.position.copy(fp).addScaledVector(sunDir, 120); sun.target.position.copy(fp); } sun.target.updateMatrixWorld();
  camera.updateMatrixWorld(); U.sunView.value.copy(sunDir).transformDirection(camera.matrixWorldInverse);
  if (window._cam) { camera.position.fromArray(window._cam.p); camera.lookAt(window._cam.a[0], window._cam.a[1], window._cam.a[2]); if (window._cam.fov) { camera.fov = window._cam.fov; camera.updateProjectionMatrix(); } sky.position.copy(camera.position); } /* fixed camera for comparison screenshots */
  pfm('camera'); if (noDraw || (window._big && window._big.open)) return; // the open map hides the whole scene, so the world is not drawn behind it
  if (FRESH) FRESH.begin(camera);
  // where the sun stands in the picture, for the light shafts
  tmp.copy(camera.position).addScaledVector(sunDir, Math.min(900, camera.far * 0.85)).project(camera); rays.uniforms.sunPos.value.set((tmp.x + 1) / 2, (tmp.y + 1) / 2);
  camera.getWorldDirection(fwdV); const facing = Math.max(0, fwdV.dot(sunDir));
  const onScreen = 1 - Math.min(1, Math.max(0, Math.max(Math.abs(tmp.x), Math.abs(tmp.y)) - 1) * 1.5);
  rays.uniforms.strength.value = TIMES[state.time].rays * Math.pow(facing, 2) * (tmp.z < 1 ? onScreen : 0) * (document.body.classList.contains('cine') ? (window._faceClose ? 0.14 : 0.4) : 1); bloomPass.strength = (QUAL.hdr ? 0.62 : 0.5) * (window._faceClose && rainNight < 0.5 && document.body.classList.contains('cine') ? 1 - 0.6 * facing : 1); /* the glow of the sun and its path on the water lay over his whole face */ // softer in close-ups: a face against the sun must not wash out. Softer still while someone speaks: the elder in Mission 5 stood in a white haze at 0.4 (Jan 1)
  pfm('occlusion'); shF = (shF + 1) & 1023; const cutTo = eyeP0.distanceToSquared(camera.position) > 1 || eyeD0.dot(fwdV) < 0.97; eyeP0.copy(camera.position); eyeD0.copy(fwdV); renderer.shadowMap.needsUpdate = wiped || cutTo /* a cut to another view: its trees have no shadow yet, and the first picture was pale (Jan 1) */ || (shF & (TOUCH && sharp < 1 ? 3 : 1)) === 0 || (!!QUAL.ao && sharp === 1); // the shadows are redrawn every second frame; every frame on Ultra
  grade.uniforms.time.value = t;
  RAIN.update(Math.min(0.1, Math.max(0, t - rainT)), camera, scenePass.ms.height, { k: rainK, share: [1, 0.8, 0.6, 0.4][qLev], sky: { hor: skyU.hor.value, top: skyU.top.value }, night: rainNight, lamp: boat.userData.lamp, boat, bolt: boltK, gale: window._gale, tide, sea: SEA.on && window._sea ? window._sea.want : 0 }); rainT = t;
  warmPre(); drawWorld(dt); pfm('render'); warmPost(); PT && PT.afterDraw(); pfm('after');
}

// named places on the map (map coordinates). Dec 22 (Shawon): show the bazar and the ghats.
const MAP_PLACES = [{ n: 'Modhu Bazar', k: 'bazar', x: 395, z: 119, big: 1 }, { n: 'Home jetty', k: 'ghat', x: -227, z: 305, big: 1 }, { n: 'Bawali ghat', k: 'ghat', x: 330, z: 126, nl: 1 },
  { n: 'Old boatman’s ghat', k: 'ghat', x: 129, z: -199 }, { n: 'Wood khal landing', k: 'ghat', x: 300, z: -318 }, { n: 'Bonbibi\u2019s thaan', k: 'thaan', x: 767, z: -157 }, { n: 'Forest camp', k: 'camp', x: -559, z: 347 }, { n: 'Jele camp', k: 'camp', x: 60, z: 850 }, { n: 'Old boatman\u2019s ghat', i: 'ghat 1971', k: 'ghat', x: 606, z: 857, nl: 1 }, { n: 'Gangpar village', k: 'ghat', x: -716, z: 140 }, { n: 'Dublar Char', k: 'camp', x: -78, z: 1520 }, { n: 'Sinking char', k: 'ghat', x: -297, z: 1163 }, { n: 'Boat race start', k: 'ghat', x: 667, z: -196 }, { n: 'Kalidaha ghat', k: 'ghat', x: 600, z: 1574 }, { n: 'Cyclone shelter', k: 'ghat', x: -340, z: 1040 }, { n: 'Falling bank', k: 'ghat', x: -165, z: 822 }, { n: 'Firingi Khal', k: 'ghat', x: 545, z: 801 }, { n: 'Three Khals landing', k: 'ghat', x: -322, z: -198 }];
const PLACE_INFO = {
  'Old boatman’s ghat': { bn: 'বুড়া মাঝির ঘাট', d: 'An old boatman sits here at night and tells the river’s stories.', q: [] },
  'Modhu Bazar': { bn: 'মধু বাজার', d: 'The honey market. Bepari buys your pots here.', q: [] },
  'Home jetty': { bn: 'বাড়ির জেটি', d: 'Where the Moual waits with his honey.', q: ['honey'] },
  'Bawali ghat': { bn: 'বাওয়ালি ঘাট', d: 'The woodcutters set out from here.', q: ['feast'] },
  'Wood khal landing': { bn: 'কাঠের খাল', d: 'The golpata cutting ground, up a narrow tidal khal.' },
  'Bonbibi\u2019s thaan': { bn: 'বনবিবির থান', d: 'The shrine of the forest\u2019s guardian.' },
  'Forest camp': { bn: 'বন বিভাগের ক্যাম্প', d: 'The forest guards\u2019 post.', q: [] },
  'Gangpar village': { bn: 'গাঙপাড়', d: 'A few mud houses on the edge of the forest. The Chairman lives here.', q: ['tigervil'] },
  'ghat 1971': { bn: 'বুড়া মাঝির ঘাট', d: 'An old boatman sits here in the evening, and remembers 1971.', q: ['ekattor'] },
  'Jele camp': { bn: 'জেলে ক্যাম্প', d: 'The fishermen\u2019s camp by the big river.', q: ['nishi'] },
  'Dublar Char': { bn: 'দুবলার চর', d: 'The dried-fish camp on the open sea. Fishermen live here only in winter.', q: [] },
  'Sinking char': { bn: 'ডুবন্ত চর', d: 'A sandbank in the wide river. High water covers it twice a day.', q: [] },
  'Cyclone shelter': { bn: 'আশ্রয়কেন্দ্র', d: 'A white room on high legs, where a village goes when the storm comes.', q: ['cyclone'] },
  'Kalidaha ghat': { bn: 'কালীদহের ঘাট', d: 'The last ghat before the open water. Old boatmen say seven ships lie out there.', q: [] },
  'Boat race start': { bn: 'নৌকা বাইচ', d: 'Where the long boats line up. The race ends at Modhu Bazar.', q: ['race'] },
  'Falling bank': { bn: 'ভাঙন', d: 'The outer bend of the big river. It eats a little more of the village every year.', q: [] },
  'Firingi Khal': { bn: 'ফিরিঙ্গি খাল', d: 'An old boatman lives here. He knows how the khal got its name.', q: [] },
  'Three Khals landing': { bn: 'তিন খালের ঘাট', d: 'A fishermen\u2019s landing. Three khals leave the big river above it.', q: [] } };
// minimap: a round, painterly chart centred on the boat (north up). Click or Enter shows the whole area.
function setupMini() {
  const cv = document.getElementById('mini'); if (!cv) return; let S = 600; cv.width = cv.height = S;
  const BN = MAP.N * 2, H = MAP.half; // base: 1 px per game metre
  const BS = 2 * MAP.NZ, base = document.createElement('canvas'); base.width = BN; base.height = BS; const g = base.getContext('2d');
  const mix = (a, b, k) => a + (b - a) * k, hash = (i, j) => { const v = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return v - Math.floor(v); };
  const rows = (j0, j1) => { const im = g.createImageData(BN, j1 - j0); for (let j = j0; j < j1; j++) for (let i = 0; i < BN; i++) {
    const x = (i + 0.5) / BN * 2 * H - H, z = (j + 0.5) / BN * 2 * H - H, d = MAP.bankD(x, z), k = ((j - j0) * BN + i) * 4;
    const n = (hash(i >> 2, j >> 2) - 0.5) * 0.6 + (hash(i, j) - 0.5) * 0.4; let r, gg, bb;
    if (d < -0.4) { const dp = Math.min(1, -d / 14); r = mix(150, 70, dp); gg = mix(172, 108, dp); bb = mix(150, 104, dp); r += n * 6; gg += n * 6; bb += n * 6; }
    else if (d < 1.6) { r = 176; gg = 156; bb = 118; r += n * 14; gg += n * 12; bb += n * 10; }
    else { const f = Math.min(1, (d - 1.6) / 10); r = mix(86, 40, f); gg = mix(108, 60, f); bb = mix(60, 36, f); const mk = meadowK(x - OX, z - OZ); if (mk > 0.2) { r = mix(r, 118, mk); gg = mix(gg, 128, mk); bb = mix(bb, 62, mk); } r += n * 22; gg += n * 24; bb += n * 14; }
    im.data[k] = r; im.data[k + 1] = gg; im.data[k + 2] = bb; im.data[k + 3] = 255;
  }
  g.putImageData(im, 0, j0); };
  if (!TITLE) rows(0, BN); { let j = TITLE ? 0 : BN; const more = () => { if (j >= BS) return; rows(j, Math.min(BS, j + 20)); j += 20; setTimeout(more, 30); }; if (TITLE) later(more); else if (B.z + OZ > H - 200) { rows(BN, BS); } else setTimeout(more, 4000); } // the south is painted a little later, in small pieces
  // a tree the storm brought down (Mission 12): the way on the small map swings out round its crown
  const roundBlock = w => { const K = window._block; if (!K || !w) return w; return { ...w, p: w.p.map(([x, z], i) => { const u = (x - K.x) * K.dx + (z - K.z) * K.dz, v = Math.abs((z - K.z) * K.dx - (x - K.x) * K.dz), want = (K.len + 6) * Math.min(1, (34 - v) / 20); return !i || v > 34 || u < -6 || u > want ? [x, z] : [x + K.dx * (want - u), z + K.dz * (want - u)]; }) }; };
  const c = cv.getContext('2d'), trail = []; let wide = false, trailT = 0;
  const BIG = [...MAP_PLACES.map(p => ({ ...p, ...PLACE_INFO[p.i || p.n] /* i: two ghats share one name (Missions 24 and 27) */ })), ...SHOPS.map((S, i) => ({ n: 'Oil shop ' + (i + 1), k: 'oil', x: S.tip.x + OX, z: S.tip.z + OZ, bn: 'তেলের দোকান', d: 'Tie up slowly and press B (tap Buy oil on a phone) to fill a can.' }))];
  const mTitle = q => { const b = document.querySelector(`#menu .ms [data-q="${q}"]`); return b && { n: b.querySelector('b').textContent, t: b.querySelector('.t').textContent, done: doneSet().has(q) }; };
  const big = makeBigMap({ onClose: () => { if (mapHeld) setPaused(true); }, MAP, places: BIG, touch: TOUCH, meadow: (x, z) => meadowK(x - OX, z - OZ), get: () => { const ft = window._foot && foot, psi = ft ? foot.yaw : B.psi, h = a => Math.atan2(-Math.cos(a), -Math.sin(a)), tg = mission && mission.target();
    return { x: (ft ? foot.x : B.x) + OX, z: (ft ? foot.z : B.z) + OZ, a: h(psi), boat: { x: B.x + OX, z: B.z + OZ, a: h(B.psi) }, target: tg || null, objective: tg ? (document.querySelector('#obj b') || {}).textContent || '' : '', time: state.time, dawn: mission && mission.dawn || 0, lamp: !(mission && mission.lampOff), trail, title: mTitle }; } });
  window._big = big; const toggle = () => { if (!document.body.classList.contains('poster') && !document.body.classList.contains('cine') || big.open) { freeKeys(); big.toggle(); } };
  cv.addEventListener('click', toggle); window._mapToggle = toggle; window._mapWide = () => big.open; cv.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } }); /* M, Esc and the close button live in bigmap.js */
  const draw = () => {
    const ft = window._foot && foot, bx = (ft ? foot.x : B.x) + OX, bz = (ft ? foot.z : B.z) + OZ, span = wide ? 2 * H : 300, cx = wide ? 0 : bx, cz = wide ? 0 : bz, sc = S / span;
    const P = (x, z) => [(x - cx) * sc + S / 2, (z - cz) * sc + S / 2];
    if (performance.now() - trailT > 1500) { trailT = performance.now(); trail.push([bx, bz]); if (trail.length > 160) trail.shift(); }
    c.clearRect(0, 0, S, S); c.save(); c.beginPath(); if (wide) c.rect(0, 0, S, S); else c.arc(S / 2, S / 2, S / 2 - 6, 0, 6.2832); c.clip();
    c.fillStyle = '#28381f'; c.fillRect(0, 0, S, S);
    c.imageSmoothingEnabled = true; c.drawImage(base, (cx - span / 2 + H), (cz - span / 2 + H), span, span, 0, 0, S, S);
    if (!wide) { const vg = c.createRadialGradient(S / 2, S / 2, S * 0.3, S / 2, S / 2, S / 2); vg.addColorStop(0, 'rgba(18,14,10,0)'); vg.addColorStop(1, 'rgba(18,14,10,.45)'); c.fillStyle = vg; c.fillRect(0, 0, S, S); }
    { /* Dec 22 (Shawon): the map follows the time of day. Night is dark blue with lit ghats, dusk and dawn warm, rain grey. */
      const tm = state.time, dk = mission && mission.dawn || 0, tint = { night: '#6a7aae', dusk: '#e6b48c', late: '#efe0c0', dawn: '#c9bfd6', rain: '#a9b2b6', fog: '#dcdcd4' }[tm];
      if (tint) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = tm === 'night' ? 1 - 0.7 * dk : 1; c.fillStyle = tint; c.fillRect(0, 0, S, S); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
      const night = tm === 'night' && dk < 0.6, sz = wide ? 1.35 : 1.1;
      for (const pl of MAP_PLACES) { const [u, v] = P(pl.x, pl.z); if (u < -30 || v < -30 || u > S + 30 || v > S + 30) continue;
        if (night) { const gl = c.createRadialGradient(u, v, 0, u, v, 34 * sz); gl.addColorStop(0, 'rgba(255,196,110,.55)'); gl.addColorStop(1, 'rgba(255,196,110,0)'); c.fillStyle = gl; c.beginPath(); c.arc(u, v, 34 * sz, 0, 6.2832); c.fill(); }
        c.save(); c.translate(u, v); c.scale(sz, sz); c.fillStyle = 'rgba(14,10,7,.78)'; c.beginPath(); c.arc(0, 0, 14, 0, 6.2832); c.fill();
        c.strokeStyle = '#f3ece0'; c.fillStyle = pl.k === 'bazar' ? '#f2c14e' : pl.k === 'thaan' ? '#f7d98a' : '#c9a777'; c.lineWidth = 2; c.lineJoin = 'round';
        if (pl.k === 'bazar') { c.beginPath(); c.moveTo(-9, -1); c.lineTo(0, -8); c.lineTo(9, -1); c.closePath(); c.fill(); c.stroke(); c.fillRect(-6, -1, 12, 8); c.strokeRect(-6, -1, 12, 8); c.fillStyle = '#1b1611'; c.fillRect(-2, 2, 4, 5); }
        else if (pl.k === 'thaan') { c.beginPath(); c.moveTo(-7, 7); c.lineTo(-7, -1); c.lineTo(0, -9); c.lineTo(7, -1); c.lineTo(7, 7); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e2643a'; c.beginPath(); c.arc(0, 2, 2.4, 0, 6.2832); c.fill(); }
        else if (pl.k === 'camp') { c.beginPath(); c.moveTo(-9, 7); c.lineTo(0, -8); c.lineTo(9, 7); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 7); c.stroke(); }
        else { /* ghat: plank jetty running into the water */ c.fillRect(-3, -9, 6, 15); c.strokeRect(-3, -9, 6, 15); c.beginPath(); c.moveTo(-3, -4); c.lineTo(3, -4); c.moveTo(-3, 1); c.lineTo(3, 1); c.moveTo(-7, 8); c.lineTo(7, 8); c.stroke(); }
        c.restore();
        if (!(wide && pl.nl)) { c.font = `600 ${wide ? 24 : 22}px Barlow Condensed, sans-serif`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = 'rgba(14,10,7,.85)'; c.fillStyle = '#f3ece0'; c.strokeText(pl.n, u, v + 22 * sz + 14); c.fillText(pl.n, u, v + 22 * sz + 14); } } }
    if (wide) { const [x0, z0] = P(OX - TW, OZ - TH); c.strokeStyle = 'rgba(246,239,226,.35)'; c.lineWidth = 3; c.setLineDash([]); c.strokeRect(x0, z0, TW * 2 * sc, TH * 2 * sc); }
    { // Dec 23 (Shawon: "there are no to go trail"): the way ahead by water to the next stop, painted like on the big map; the way already rowed stays a faint dotted line
      const tg = mission && mission.target(), wx = B.x + OX, wz = B.z + OZ; if (!tg) mWay = null;
      else if (ft && Math.hypot(tg[0] - bx, tg[1] - bz) < 160) mWay = { t: [tg[0], tg[1]], x: -1e9, z: -1e9, at: 0, foot: 1, w: { p: [[bx, bz], [tg[0], tg[1]]] } }; // on foot it is a straight line to the spot, not a way by water
      else if (!mWay || mWay.foot || Math.hypot(mWay.t[0] - tg[0], mWay.t[1] - tg[1]) > 12 || (performance.now() - mWay.at > 1500 && Math.hypot(mWay.x - wx, mWay.z - wz) > 8)) mWay = { t: [tg[0], tg[1]], x: wx, z: wz, at: performance.now(), w: roundBlock(big.wayTo(wx, wz, tg[0], tg[1])) };
      if (mWay && mWay.w) { c.lineCap = 'butt'; c.lineJoin = 'round'; c.beginPath(); mWay.w.p.forEach(([x, z], i) => { const [u, v] = i ? P(x, z) : mWay.foot ? P(bx, bz) : P(wx, wz); i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.strokeStyle = 'rgba(18,15,12,.72)'; c.lineWidth = 17; c.stroke(); c.strokeStyle = '#e2643a'; c.lineWidth = 10; c.setLineDash([26, 9]); c.lineDashOffset = -performance.now() / 30; c.stroke(); c.setLineDash([]); } }
    if (trail.length > 1) { c.strokeStyle = 'rgba(255,236,200,.4)'; c.lineWidth = wide ? 3 : 4; c.setLineDash([2, 10]); c.lineCap = 'round'; c.beginPath(); trail.forEach(([x, z], i) => { const [u, v] = P(x, z); i ? c.lineTo(u, v) : c.moveTo(u, v); }); const [u, v] = P(bx, bz); c.lineTo(u, v); c.stroke(); c.setLineDash([]); }
    const tg = mission && mission.target(); if (tg) { let [u, v] = P(tg[0], tg[1]); const dx = u - S / 2, dy = v - S / 2, dd = Math.hypot(dx, dy), R = S / 2 - 34; const off = !wide && dd > R; if (off) { u = S / 2 + dx / dd * R; v = S / 2 + dy / dd * R; }
      const bl = 0.5 + 0.5 * Math.sin(performance.now() / 160); // Dec 21 (Shawon): the next stop blinks
      c.fillStyle = `rgba(255,190,80,${0.15 + 0.35 * bl})`; c.beginPath(); c.arc(u, v, 22 + 14 * bl, 0, 6.2832); c.fill(); c.globalAlpha = 0.55 + 0.45 * bl; c.fillStyle = '#ffc35a'; c.strokeStyle = '#1b1611'; c.lineWidth = 4; c.beginPath(); c.arc(u, v, 13, 0, 6.2832); c.stroke(); c.fill();
      if (off) { const a = Math.atan2(dy, dx); c.beginPath(); c.moveTo(u + Math.cos(a) * 30, v + Math.sin(a) * 30); c.lineTo(u + Math.cos(a + 2.5) * 16, v + Math.sin(a + 2.5) * 16); c.lineTo(u + Math.cos(a - 2.5) * 16, v + Math.sin(a - 2.5) * 16); c.closePath(); c.fill(); } c.globalAlpha = 1; }
    { // Dec 22 (Shawon): oil shops on the map. A red jerrycan at each tel-dokan ghat; in the close view a shop off the map sits on the rim, pointing the way. The nearest one pulses when the cans are empty.
      let near = null, nd = 1e9; for (const Sh of SHOPS) { const d = Math.hypot(Sh.tip.x - B.x, Sh.tip.z - B.z); if (d < nd) { nd = d; near = Sh; } }
      const need = !eng.run && eng.fuel < ENG_MIN, bl = 0.5 + 0.5 * Math.sin(performance.now() / 200);
      for (const Sh of SHOPS) { let [u, v] = P(Sh.tip.x + OX, Sh.tip.z + OZ); const dx = u - S / 2, dy = v - S / 2, dd = Math.hypot(dx, dy), R = S / 2 - 44, off = !wide && dd > R; if (off) { u = S / 2 + dx / dd * R; v = S / 2 + dy / dd * R; }
        const k = (wide ? 1.6 : 1.05) * (off ? 0.85 : 1), hot = need && Sh === near;
        if (hot) { c.fillStyle = `rgba(226,100,58,${0.2 + 0.35 * bl})`; c.beginPath(); c.arc(u, v, 26 + 12 * bl, 0, 6.2832); c.fill(); }
        c.save(); c.translate(u, v); c.scale(k, k); c.globalAlpha = off && !hot ? 0.8 : 1;
        c.fillStyle = 'rgba(14,10,7,.78)'; c.beginPath(); c.arc(0, 0, 17, 0, 6.2832); c.fill(); c.lineJoin = 'round';
        /* a proper jerrycan: rounded red body, handle cut-outs on top, side spout, pressed X, a highlight edge */
        c.fillStyle = '#c8452f'; c.strokeStyle = '#f3ece0'; c.lineWidth = 1.8; c.beginPath(); c.roundRect(-8, -8, 16, 18, 2.5); c.fill(); c.stroke();
        c.fillStyle = '#e0634a'; c.fillRect(-6.5, -6.5, 3, 15);
        c.fillStyle = 'rgba(14,10,7,.9)'; c.fillRect(-2, -6, 3, 2.6); c.fillRect(2.5, -6, 3, 2.6);
        c.fillStyle = '#d9b06a'; c.beginPath(); c.moveTo(-8, -6); c.lineTo(-12, -11); c.lineTo(-9.5, -13); c.lineTo(-5.5, -8); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(243,236,224,.7)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-3, 0); c.lineTo(5, 8); c.moveTo(5, 0); c.lineTo(-3, 8); c.stroke();
        if (off) { const a = Math.atan2(dy, dx); c.rotate(a); c.fillStyle = '#f3ece0'; c.beginPath(); c.moveTo(25, 0); c.lineTo(18, -5); c.lineTo(18, 5); c.closePath(); c.fill(); }
        c.restore(); c.globalAlpha = 1; } }
    // what a mission shows besides the next stop (window._marks): a gunboat that moves, with its heading and how far its soldiers see, and a place to hide with its name (Shawon, Jan 2)
    for (const m of window._marks || []) { let [u, v] = P(m.x, m.z); const dx = u - S / 2, dy = v - S / 2, dd = Math.hypot(dx, dy), R = S / 2 - 46, off = !wide && dd > R, bl = 0.5 + 0.5 * Math.sin(performance.now() / 200), gun = m.k === 'gun';
      if (gun && m.r && !off) { c.fillStyle = 'rgba(214,58,38,.14)'; c.strokeStyle = 'rgba(232,80,52,.75)'; c.lineWidth = 3; c.setLineDash([12, 9]); c.beginPath(); c.arc(u, v, m.r * sc, 0, 6.2832); c.fill(); c.stroke(); c.setLineDash([]); }
      if (off) { u = S / 2 + dx / dd * R; v = S / 2 + dy / dd * R; } c.save(); c.translate(u, v);
      if (gun) { c.fillStyle = `rgba(226,60,40,${0.2 + 0.3 * bl})`; c.beginPath(); c.arc(0, 0, 36 + 9 * bl, 0, 6.2832); c.fill(); c.save(); c.rotate(m.a); c.lineJoin = 'round'; c.strokeStyle = '#1b1611'; c.lineWidth = 4; c.fillStyle = '#e0452c'; c.beginPath(); c.moveTo(40, 0); c.lineTo(16, -13); c.lineTo(-30, -12); c.lineTo(-30, 12); c.lineTo(16, 13); c.closePath(); c.stroke(); c.fill(); c.fillStyle = '#fff3dc'; c.fillRect(-16, -6, 20, 12); if (!off) { c.strokeStyle = '#ff8a5c'; c.lineWidth = 6; for (const k of [0, 1]) { c.globalAlpha = 0.95 - 0.4 * k; c.beginPath(); c.moveTo(52 + k * 17, -13); c.lineTo(65 + k * 17, 0); c.lineTo(52 + k * 17, 13); c.stroke(); } } c.restore(); if (off) { c.rotate(Math.atan2(dy, dx)); c.fillStyle = '#ff6a48'; c.strokeStyle = '#1b1611'; c.lineWidth = 3; c.beginPath(); c.moveTo(44, 0); c.lineTo(30, -11); c.lineTo(30, 11); c.closePath(); c.stroke(); c.fill(); } }
      else { c.strokeStyle = `rgba(150,235,130,${0.5 + 0.5 * bl})`; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 27 + 9 * bl, 0, 6.2832); c.stroke(); }
      c.restore(); c.font = '700 27px Barlow Condensed, sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = 'rgba(14,10,7,.9)'; c.fillStyle = gun ? '#ffb19c' : '#c9f5b4'; const ty = v + (v > S - 90 ? -46 : 60); c.strokeText(m.n, u, ty); c.fillText(m.n, u, ty); }
    { // the boat itself, drawn as a little nouka (it blinks while the majhi is walking to it)
      const [u, v] = P(B.x + OX, B.z + OZ), hx = -Math.sin(B.psi), hz = -Math.cos(B.psi), L = wide ? 30 : 30, Wd = L * 0.32, bl = ft ? 0.5 + 0.5 * Math.sin(performance.now() / 160) : 1;
      if (ft) { c.fillStyle = `rgba(255,236,200,${0.12 + 0.3 * bl})`; c.beginPath(); c.arc(u, v, L * (0.9 + 0.4 * bl), 0, 6.2832); c.fill(); }
      c.save(); c.translate(u, v); c.rotate(Math.atan2(hz, hx)); c.fillStyle = '#7a5434'; c.strokeStyle = '#1b1611'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(L, 0); c.quadraticCurveTo(0, -Wd * 1.25, -L, 0); c.quadraticCurveTo(0, Wd * 1.25, L, 0); c.closePath(); c.stroke(); c.fill();
      c.fillStyle = '#d9c79a'; c.fillRect(-L * 0.15, -Wd * 0.45, L * 0.4, Wd * 0.9); c.restore(); }
    const psi = ft ? foot.yaw : B.psi, [px, pz] = P(bx, bz), fx = -Math.sin(psi), fz = -Math.cos(psi), q = (wide ? 36 : 34) * (ft ? 0.7 : 1);
    c.fillStyle = 'rgba(240,162,74,.25)'; c.beginPath(); c.arc(px, pz, q * 1.3, 0, 6.2832); c.fill();
    c.fillStyle = '#f0a24a'; c.strokeStyle = '#1b1611'; c.lineWidth = 3; c.beginPath(); c.moveTo(px + fx * q, pz + fz * q); c.lineTo(px - fz * q * 0.55 - fx * q * 0.55, pz + fx * q * 0.55 - fz * q * 0.55); c.lineTo(px - fx * q * 0.2, pz - fz * q * 0.2); c.lineTo(px + fz * q * 0.55 - fx * q * 0.55, pz - fx * q * 0.55 - fz * q * 0.55); c.closePath(); c.stroke(); c.fill();
    c.restore();
    if (wide) { c.font = '600 34px Barlow Condensed, sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = 'rgba(14,10,7,.8)'; c.fillStyle = '#f3ece0'; c.strokeText('N', S / 2, 46); c.fillText('N', S / 2, 46); c.beginPath(); c.moveTo(S / 2, 62); c.lineTo(S / 2 - 10, 78); c.lineTo(S / 2 + 10, 78); c.closePath(); c.fill(); }
    // ring, ticks and N come from the chalk overlay (#miniRing)
  };
  draw(); setInterval(() => { if (!big.open && !paused) draw(); }, 100);
}
// The loading screen goes (its lettering is chalked in full first), and the time it took is kept: the lettering fills at this pace the next time
function liftLoad() { const ld = document.getElementById('load'); if (!ld) return; setTimeout(() => { later.go = true; const f = () => { const g = laterQ.shift(); if (g) { g(); setTimeout(f, 60); } }; f(); }, 1500); LOAD.stage('done'); ld.classList.add('out'); setTimeout(() => ld.remove(), 1500); }
// From loading to the title (Shawon, Dec 31: "there is a gap"): the first frames show bare land from another side, then the forest and the real boat arrive. So the loading screen waits
// until the picture is whole and runs calmly, seven seconds at the most. The title's own lettering already stands in the same place behind it, so মাঝি never leaves the screen
// The view of the opening screen as this machine draws it, kept for the next loading (index.html, --view): that way the loading screen and the opening screen are one and the same
function keepView() { window._afterDraw = () => { try { const c = renderer.domElement, w = Math.min(1600, c.width), o = document.createElement('canvas'); o.width = w; o.height = Math.round(w * c.height / c.width); const g = o.getContext('2d'); g.drawImage(c, 0, 0, o.width, o.height);
  if (g.getImageData(o.width >> 1, o.height >> 2, 1, 1).data[3] < 250) return; const u = o.toDataURL('image/jpeg', 0.84); if (u.length < 9e5) localStorage.setItem('majhi-view', (innerWidth / innerHeight).toFixed(4) + '|' + u); } catch (e) {} }; }
let curMost = 0, curEven = 0, curRaw = 0; // WebGPU: the first picture is made in pieces (gpu/three.js), and curMost is the most that was still to come
function curtainTick(raw) { const now = performance.now(), left = (window._gpuLeft || 0) + (window._skyLeft || 0); if (!curtain++) curT = now; curCalm = raw < 0.1 ? curCalm + 1 : 0; curEven = raw < curRaw * 1.5 && raw > curRaw / 1.5 ? curEven + 1 : 0; curRaw = raw; /* a slow machine: its pictures are all equally slow, so waiting longer brings nothing */ curW = curtain ? curW + Math.min(raw, 0.25) : 0; const late = (now - curT >= 20000 || !left && (posterMode ? now - curT >= 7000 : curW >= 7)) && !window._majhiComing(); /* curW: a mission waits 7 s for its people, and a picture that held everything up for seconds does not use that up */
  curMost = Math.max(curMost, left); if (left) LOAD.part(1 - left / curMost); else if (curtain > 2) LOAD.stage('ready');
  if (!posterMode) { if (late && (!window._dark || now - curT > 45000) /* a scene that waits in the dark has its own limit */ || (curtain > 3 && !left && !window._dark && !(window._peopleMissing && window._peopleMissing()))) { curtain = -1; liftLoad(); } return; } // a mission: until the majhi and everybody near the boat are really there, and its first scene no longer waits in the dark (_dark): a small title wrote itself there, a second loading screen (Shawon, Jan 2)
  if (!(!left && (curtain > 8 && curCalm >= 4 || curEven >= 3) && boat.userData.dressed && !window._majhiComing()) && !late) return;
  curtain = -1; const ld = document.getElementById('load'), it = document.getElementById('intro'); it.classList.add('stay'); LOAD.stage('done'); ld.classList.add('full'); keepView(); setTimeout(() => { it.classList.add('in'); liftLoad(); }, 400); }
function start() {
  try { Object.assign(state, shot ? {} : JSON.parse(localStorage.getItem('majhi-v2') || '{}')); } catch (e) {}
  if (!(state.time in TIMES)) state.time = 'dusk';
  if (!shot && !TILE) state.time = 'dusk'; // the title always opens on the golden creek
  resize(); applyState();
  camera.position.set(B.x + Math.sin(B.psi) * 11, 4, B.z + Math.cos(B.psi) * 11); wake.material.uniforms.uPx.value = innerHeight * dpr * 0.5 / Math.tan(camera.fov * Math.PI / 360);
  if (shot) liftLoad(); else curtain = 0; musBtn(); // on the way to the title the loading screen stays until the river is ready (curtainTick)
  if (shot || TILE) document.body.classList.remove('poster'); // the page starts as 'poster', so no game HUD shows while loading or on the title
  if (!shot && !TILE) { posterMode = true; document.body.classList.add('poster'); const it = document.getElementById('intro'); 
    // Dec 31 (Shawon: "little interactive unless the game started"): the river answers the pointer, so a click on the river is a click on the river; Play (or Enter) starts the game
    TW8 = makeTouchWater({ THREE, W: WU, camera, canvas, bankD, waterY: () => water.position.y, few: TOUCH, plop: k => Sound.plop && Sound.plop(k * 0.6) }); window._touchWater = TW8;
    const off = e => !posterMode || e.target.closest('button,a,#load'); addEventListener('pointermove', e => { if (!posterMode) return; if (off(e)) { TW8.leave(); return; } TW8.lure(e.clientX, e.clientY); for (const q of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) TW8.move(q.clientX, q.clientY, q.timeStamp); }, { passive: true });
    // a browser sends no click for a tap that comes right after a swipe, so the river and Play look at the finger itself
    let down = null; it.addEventListener('pointerdown', e => { down = e.isPrimary ? [e.clientX, e.clientY] : null; }); it.addEventListener('pointercancel', () => { down = null; TW8.leave(); });
    it.addEventListener('pointerup', e => { TW8.leave(); const d = down; down = null; if (d && !off(e) && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 12) { TW8.lure(e.clientX, e.clientY); TW8.tap(e.clientX, e.clientY); } });
    { const go = document.getElementById('go'); go.addEventListener('touchend', e => { const p = e.changedTouches[0]; if (!posterMode || !p || !go.contains(document.elementFromPoint(p.clientX, p.clientY))) return; e.preventDefault(); go.click(); }); }
    addEventListener('keydown', e => { if (posterMode && e.key === 'Enter' && !e.target.closest('button,a')) document.getElementById('go').click(); });
    }
  try { if (!TILE && sessionStorage.getItem('majhi-autoplay')) { sessionStorage.removeItem('majhi-autoplay'); setTimeout(() => document.getElementById('go').click(), 300); } } catch (e) {}
  try { const id = sessionStorage.getItem('majhi-began'); sessionStorage.removeItem('majhi-began'); if (id && TILE) count.start(id); } catch (e) {} // a mission chosen in the menu, on its fresh page
  if (shot) { document.getElementById('intro').remove(); document.getElementById('hint').remove(); }
  else if (TILE) { // arriving on a new tile: no intro; sound resumes on the first key or click (browsers need a gesture)
    document.getElementById('intro').remove(); document.getElementById('hint').remove();
    const f = document.getElementById('fade'); f.hidden = false; f.style.opacity = 1; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; setTimeout(() => f.hidden = true, 1000); }));
    if (TILE.snd) { const go = () => { try { if (!Sound.ctx) Sound.start(); } catch (e) {} removeEventListener('keydown', go); removeEventListener('pointerdown', go); }; addEventListener('keydown', go); addEventListener('pointerdown', go); }
  }
  setupMini();
  LOAD.stage('picture');
  if (/[?&]spy\b/.test(location.search)) { // tools/human: a test player in the real game at its real speed. Nobody meets this without ?spy in the address
    window._t = { B, keys, camera, scene, boat, renderer, mission, Sound, bankD, OX, OZ, flood: t => MAP.flood(t), get foot() { return foot; }, get eng() { return eng; }, get paused() { return paused; }, get simT() { return simT; }, get yo() { return yawOff; }, set yo(v) { yawOff = v; }, get q() { return qLev; }, startQuest, setPaused , loop };
    import('../tools/human/human.js').catch(e => console.error(e)); }
  renderer.setAnimationLoop(loop);
}
start();
}

