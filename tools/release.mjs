// The last step of every release, after index.html was copied to play.html:  node tools/release.mjs [folder of the game]
// Writes release.json: the content hash and download size of every file the game can ask for. sw.js (offline storage) follows it.
// If this step is forgotten, phones notice that release.json and index.html disagree and simply play from the network.
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { createHash } from 'crypto';
const root = path.resolve(process.argv[2] || path.join(import.meta.dirname, '..')), T = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
const EXT = ['build/three.module.js', ...['utils/BufferGeometryUtils', 'utils/SkeletonUtils', 'loaders/GLTFLoader', 'objects/Reflector', 'postprocessing/EffectComposer', 'postprocessing/Pass', 'postprocessing/ShaderPass', 'postprocessing/MaskPass', 'postprocessing/RenderPass', 'postprocessing/UnrealBloomPass', 'postprocessing/OutputPass', 'shaders/CopyShader', 'shaders/LuminosityHighPassShader', 'shaders/OutputShader', 'libs/meshopt_decoder.module'].map(n => 'examples/jsm/' + n + '.js')].map(n => T + n).concat(['core', 'nodes', 'webgpu', 'tsl'].map(n => T.replace('0.170', '0.188') + 'build/three.' + n + '.js'));
const DIRS = ['src', 'cast', 'map', 'music', 'sfx', 'voice', 'brand', 'tex'], KEEP = /\.(js|json|txt|png|jpe?g|webp|svg|mp3|glb)$/, SKIP = /^(src\/main-v1-procedural\.js|map\/preview\.png|brand\/(share.*|glyphs\.json))$/;
const die = m => { console.error('release.mjs: ' + m); process.exit(1); }, read = f => fs.readFileSync(path.join(root, f));
const walk = d => !fs.existsSync(path.join(root, d)) ? [] : fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => e.name[0] === '.' ? [] : e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
const html = read('index.html').toString(), v = +(/src\/main\.js\?v=(\d+)/.exec(html) || [])[1];
if (!v) die('no version number (src/main.js?v=...) in index.html');
if (!read('play.html').equals(read('index.html'))) die('play.html is not a copy of index.html');
if (!html.includes(T + 'build/three.module.js')) die('the three.js address in index.html changed: update EXT here');
// a file asked for under an older ?v= is loaded a second time beside the new one (Dec 24: oil20.js after the twelve merges)
for (const f of ['index.html', ...walk('src')]) if (!/procedural/.test(f)) for (const m of read(f).toString().matchAll(/['"]([^'"\s]+\.js)\?v=(\d+)/g)) if (+m[2] !== v) die(`${f} asks for ${m[1]}?v=${m[2]}, but this release is v${v}`);
const list = ['index.html', ...fs.readdirSync(root).filter(f => f.endsWith('.txt')), ...DIRS.flatMap(walk).filter(f => KEEP.test(f) && !SKIP.test(f))].sort(), files = {};
for (const f of list) { const b = read(f); if (f.startsWith('src/')) for (const m of b.toString().matchAll(/from ['"]three\/addons\/([^'"]+)['"]/g)) if (!EXT.includes(T + 'examples/jsm/' + m[1])) die(`${f} uses three/addons/${m[1]}: add it, and what it imports, to EXT here`);
  files[f] = [createHash('sha256').update(b).digest('hex').slice(0, 16), /\.(js|json|txt|html|svg)$/.test(f) ? zlib.gzipSync(b).length : b.length]; }
const id = createHash('sha256').update(JSON.stringify([v, files, EXT])).digest('hex').slice(0, 16);
fs.writeFileSync(path.join(root, 'release.json'), JSON.stringify({ v, id, ext: EXT, files }));
console.log(`release.json: v${v}, ${list.length} files, ${(Object.values(files).reduce((n, f) => n + f[1], 0) / 1e6).toFixed(1)} MB to download in all`);
