
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { TUNE, createBoat, stepBoat, speed as boatSpeed } from './physics.js';
import { createStroke, stepStroke } from './stroke.js';
import { makeCurrent } from './current.js';
import { createWake } from './wake.js';
import { createHud } from './hud.js';
{
const TIMES = {
  fog:{top:'#b8c2c6',hor:'#e4e3da',sun:[0.45,0.2,-0.87],sunC:'#e8dccb',sunI:0.9,hemiS:'#dadedd',hemiG:'#6a6458',hemiI:1.25,fog:'#d8dad4',fn:3,ff:120,mist:0.45,rays:0,flies:0,exp:0.82,chop:0.15,mirror:0.92,rain:0},
  noon:{top:'#5b8fc9',hor:'#dfe8ea',sun:[0.35,0.86,-0.37],sunC:'#fff2d8',sunI:2.8,hemiS:'#d3e3ee',hemiG:'#5e5040',hemiI:1.05,fog:'#c9d6da',fn:40,ff:380,mist:0.05,rays:0.3,flies:0,exp:1.0,chop:1.0,mirror:0.55,rain:0},
  dusk:{top:'#29366c',hor:'#ff8646',sun:[-0.22,0.075,-0.97],sunC:'#ff8a42',sunI:2.2,hemiS:'#9888bf',hemiG:'#5a4030',hemiI:1.0,fog:'#d27f5e',fn:18,ff:270,mist:0.2,rays:1.3,flies:1,exp:1.1,chop:0.55,mirror:0.8,rain:0},
  rain:{top:'#454f59',hor:'#8a949b',sun:[0.2,0.6,-0.5],sunC:'#b9c4cc',sunI:0.5,hemiS:'#aab7c1',hemiG:'#4c4a44',hemiI:1.35,fog:'#7f898f',fn:6,ff:160,mist:0.3,rays:0,flies:0,exp:1.0,chop:1.5,mirror:0.5,rain:1}
};
let state = {time:'dusk'};
const shot = location.hash.startsWith('#shot');
if (shot) { const t = location.hash.split('-')[1]; if (t in TIMES) state.time = t; }

// ---------- helpers ----------
const rng = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(11);
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; };
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const cx = z => 18 * Math.sin(z * 0.02) + 8 * Math.sin(z * 0.047 + 1);
const hw = z => 10 + 3 * Math.sin(z * 0.013 + 2);
const bankD = (x, z) => Math.abs(x - cx(z)) - hw(z);
const height = (x, z) => {
  const d = bankD(x, z);
  if (d < 0) return Math.max(-3.5, -0.95 + d * 0.3);
  return -0.95 + sstep(0, 2.4, d) * 2.35 + (vnoise(x * 0.4, z * 0.4) - 0.5) * 0.25 * sstep(0, 1.5, d) + sstep(4, 30, d) * 0.4 + (vnoise(x * 0.05, z * 0.05) - 0.5) * 1.2 * sstep(2, 10, d);
};
const GLSL_NOISE = `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p*=2.03;a*=.5;}return v;}
`;
const canvasTex = (size, draw) => { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ---------- renderer ----------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({canvas, powerPreference:'high-performance'});
const dpr = Math.min(devicePixelRatio || 1, 1.5);
renderer.setPixelRatio(dpr);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xffffff, 20, 300);
const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 1400);

const U = {time:{value:0}, sunView:{value:new THREE.Vector3()}, sunC:{value:new THREE.Color()}};
const sunDir = new THREE.Vector3();
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left:-55, right:55, top:55, bottom:-55, near:1, far:260});
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06;
scene.add(hemi, sun, sun.target);

// sky
const skyU = {top:{value:new THREE.Color()}, hor:{value:new THREE.Color()}, fogC:{value:new THREE.Color()}, sunDir:{value:sunDir}, sunC:U.sunC, time:U.time};
const sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), new THREE.ShaderMaterial({
  uniforms:skyU, side:THREE.BackSide, depthWrite:false, depthTest:false, fog:false,
  vertexShader:`varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:GLSL_NOISE + `uniform vec3 top,hor,fogC,sunDir,sunC;uniform float time;varying vec3 vDir;
  void main(){vec3 d=normalize(vDir);float y=d.y;float s=max(dot(d,normalize(sunDir)),0.);
  vec3 c=mix(hor,top,pow(smoothstep(0.,.6,y),.7));
  c=mix(c,hor*1.15+sunC*.25,pow(s,4.)*smoothstep(.4,0.,y)*.8);
  c=mix(c,fogC,smoothstep(.04,-.08,y));
  vec2 cp=d.xz/(y+.18)*1.2+vec2(time*.003,0.);float cl=fbm(cp)*.7+fbm(cp*2.7+7.)*.3;
  float cm=smoothstep(.42,.72,cl)*smoothstep(.015,.22,y);
  vec3 cc=mix(top*1.4+hor*.2,hor*1.3+sunC*.7,pow(s,2.)*.8+.2);cc=mix(cc,sunC*2.2,pow(s,10.)*.7);
  c=mix(c,cc,cm*.85);
  c+=sunC*(pow(s,2200.)*30.+pow(s,60.)*.6+pow(s,6.)*.25)*(1.-cm*.6);
  gl_FragColor=vec4(c,1.);}`
}));
sky.renderOrder = -1; scene.add(sky);

// terrain: grey Sundarbans mud, glossy where wet, leaf litter under the forest
const tGeo = new THREE.PlaneGeometry(700, 640, 220, 256);
tGeo.rotateX(-Math.PI / 2);
{
  const p = tGeo.attributes.position, col = [], c = new THREE.Color();
  const wet = new THREE.Color('#57524a'), mud = new THREE.Color('#70675a'), litter = new THREE.Color('#3f3824'), moss = new THREE.Color('#4a5629');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = height(x, z);
    p.setY(i, y);
    const n = vnoise(x * 0.15, z * 0.15);
    if (y < 0.6) c.copy(wet).lerp(mud, sstep(-0.9, 0.6, y) * 0.5); else if (y < 1.25) c.copy(wet).lerp(mud, sstep(0.6, 1.25, y)); else c.copy(mud).lerp(n > 0.55 ? moss : litter, sstep(1.25, 1.5, y));
    col.push(c.r, c.g, c.b);
  }
  tGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  tGeo.computeVertexNormals();
}
const tMat = new THREE.MeshStandardMaterial({vertexColors:true, roughness:1, metalness:0});
tMat.onBeforeCompile = sh => {
  sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.)).xyz;');
  sh.fragmentShader = 'varying vec3 vWp;\n' + sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_NOISE)
    .replace('#include <color_fragment>', '#include <color_fragment>\n float dn = noise(vWp.xz*1.7)*.55 + noise(vWp.xz*6.3)*.3 + noise(vWp.xz*19.)*.15; diffuseColor.rgb *= .8 + .4*dn;')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(.18, .95, smoothstep(.3, 1.3, vWp.y + (dn - .5)*.35));');
};
const terrain = new THREE.Mesh(tGeo, tMat);
terrain.receiveShadow = true; scene.add(terrain);


// water: planar reflection
const waterShader = {
  uniforms:{color:{value:null}, tDiffuse:{value:null}, textureMatrix:{value:null}, time:{value:0}, silt:{value:new THREE.Color('#7c7a5c')}, deep:{value:new THREE.Color('#4f4934')}, chop:{value:1}, mirror:{value:0.7}, rain:{value:0}, sunDir:{value:new THREE.Vector3()}, sunC:{value:new THREE.Color()}, fogC:{value:new THREE.Color()}, hemiS:{value:new THREE.Color()}, fogN:{value:20}, fogF:{value:300}, boat:{value:new THREE.Vector3()}, speed:{value:0}},
  vertexShader:`uniform mat4 textureMatrix;varying vec4 vR;varying vec3 vW;void main(){vR=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GLSL_NOISE + `uniform sampler2D tDiffuse;uniform float time,fogN,fogF,speed,chop,mirror,rain;uniform vec3 silt,deep,sunDir,sunC,fogC,hemiS,boat;varying vec4 vR;varying vec3 vW;
  float h(vec2 p){return noise(p*.45+vec2(0.,time*.35))*.5+noise(p*1.4+vec2(time*.5,-time*.3))*.3+noise(p*3.7-vec2(time*.2,time*.6))*.12;}
  void main(){vec2 p=vW.xz;float e=.1;float hx=h(p+vec2(e,0.))-h(p-vec2(e,0.)),hz=h(p+vec2(0.,e))-h(p-vec2(0.,e));
  vec3 n=normalize(vec3(-hx*.5*chop,1.,-hz*.5*chop));
  if(rain>0.){vec2 g=p*1.4;vec2 id=floor(g);vec2 f=fract(g)-.5;float tt=fract(time*1.4+hash(id));vec2 o=(vec2(hash(id+3.1),hash(id+7.7))-.5)*.6;vec2 q=f-o;float dd=length(q);float ring=exp(-pow((dd-tt*.45)*28.,2.))*(1.-tt);n.xz+=normalize(q+.0001)*ring*rain*.8;}
  vec2 bd=p-boat.xz;float d=length(bd);float wake=sin(d*2.2-time*4.5)*exp(-d*.18)*speed;n.xz+=normalize(bd+.0001)*wake*.3;n=normalize(n);
  vec3 v=normalize(cameraPosition-vW);float ndv=max(dot(n,v),0.);
  float fr=mix(.05,mirror,pow(1.-ndv,2.6));
  vec4 rp=vR;rp.xy+=n.xz*vec2(1.,1.)*.9*rp.w*.06;vec3 refl=texture2DProj(tDiffuse,rp).rgb;
  vec3 base=mix(deep,silt,smoothstep(.3,.75,fbm(p*.025+vec2(0.,time*.01))))*(hemiS*.65+sunC*.55);
  vec3 r=reflect(-v,n);float sp=pow(max(dot(r,normalize(sunDir)),0.),260.)*14.+pow(max(dot(r,normalize(sunDir)),0.),30.)*.25;
  vec3 c=mix(base,refl,fr)+sunC*sp;
  float foam=smoothstep(.55,1.,abs(wake))*.25;c+=foam*hemiS;
  float f=smoothstep(fogN,fogF,length(cameraPosition-vW));gl_FragColor=vec4(mix(c,fogC,f),1.);}`
};
const water = new Reflector(new THREE.PlaneGeometry(700, 640), {textureWidth:512, textureHeight:512, clipBias:0.02, shader:waterShader});
water.rotation.x = -Math.PI / 2; scene.add(water);
const WU = water.material.uniforms;

// ---------- vegetation: Sundarbans mangrove ----------
const dummy = new THREE.Object3D(), tc = new THREE.Color();
// leaf clusters: lumpy silhouettes from sub-centres, grey twigs behind, optional red old leaves / silver undersides
const leafCluster = (count, len, wid, hue, sat, lit, o = {}) => canvasTex(256, g => {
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
// species textures (colours read from footage): baen sage-grey, gewa olive + red, goran glossy yellow-green, sundari deep green
const texBaen = leafCluster(560, 7, 3.2, 92, 14, 40, {silver:0.3, lumps:5, spread:1.05});
const texGewa = leafCluster(440, 11, 5, 74, 34, 30, {red:0.035, lumps:3, spread:0.95, gloss:0.1});
const texGoran = leafCluster(560, 7, 4.5, 76, 34, 23, {lumps:4, gloss:0.16});
const texSundari = leafCluster(420, 12, 5.5, 100, 28, 17, {lumps:5, silver:0.08, gloss:0.08, twig:'#5e554b'});
const texSnag = canvasTex(256, g => {
  g.lineCap = 'round';
  const tw = (x, y, a, l, w, d) => { if (d > 6 || l < 4) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.strokeStyle = `hsl(35,${6 + rng() * 6}%,${52 + rng() * 14}%)`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    if (d > 3 && rng() < 0.25) { g.fillStyle = `hsl(${60 + rng() * 40},25%,${25 + rng() * 10}%)`; g.beginPath(); g.ellipse(x2, y2, 5, 2.5, rng() * 3, 0, 6.28); g.fill(); }
    tw(x2, y2, a - 0.35 - rng() * 0.4, l * (0.6 + rng() * 0.2), w * 0.62, d + 1); tw(x2, y2, a + 0.35 + rng() * 0.4, l * (0.6 + rng() * 0.2), w * 0.62, d + 1); };
  tw(128, 256, -Math.PI / 2, 70, 7, 0);
});
const texKeora = canvasTex(256, g => {
  for (let s = 0; s < 52; s++) {
    const x = 16 + rng() * 224, y = 6 + rng() * 70, L = 110 + rng() * 120, hue = 78 + rng() * 22;
    for (let k = 0; k < L && y + k < 250; k += 6) { g.save(); g.translate(x + Math.sin(k * 0.03 + s) * 6, y + k); g.rotate(Math.PI / 2 + (rng() - 0.5) * 1.0); g.fillStyle = `hsl(${hue},${34 + rng() * 16}%,${28 + rng() * 18}%)`; g.beginPath(); g.ellipse(0, 0, 8, 2.6, 0, 0, 6.28); g.fill(); g.restore(); }
  }
});
const texGolpata = canvasTex(256, g => {
  g.strokeStyle = '#7d8a3e'; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 0); g.stroke();
  for (let y = 250; y > 6; y -= 4.5) {
    const t = 1 - y / 256, w = 118 * Math.sin(Math.min(1, t * 1.1) * Math.PI * 0.85 + 0.2) * (0.85 + rng() * 0.15);
    for (const sd of [-1, 1]) { g.strokeStyle = `hsl(${78 + rng() * 14},${45 + rng() * 15}%,${27 + rng() * 16}%)`; g.lineWidth = 3.2; g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + sd * w * 0.5, y - w * 0.3, 128 + sd * w, y - w * 0.55); g.stroke(); }
  }
});
function foliageMat(map, sway, trans) {
  const m = new THREE.MeshLambertMaterial({map, alphaTest:0.5, side:THREE.DoubleSide});
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = U.time; sh.uniforms.uSunV = U.sunView; sh.uniforms.uSunC = U.sunC;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 iw = modelMatrix * instanceMatrix * vec4(0.,0.,0.,1.);
      float k = (position.y + .5) * ${sway.toFixed(3)};
      transformed.x += sin(uTime*1.7 + iw.x*.35 + iw.z*.27) * k;
      transformed.z += cos(uTime*1.3 + iw.x*.21 - iw.z*.3) * k * .7;`).replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
      transformedNormal = normalize(mix(transformedNormal, normalize(mat3(viewMatrix) * vec3(0.,1.,0.)), .75));`);
    sh.fragmentShader = 'uniform vec3 uSunV; uniform vec3 uSunC;\n' + sh.fragmentShader.replace('#include <normal_fragment_begin>', `float faceDirection = gl_FrontFacing ? 1.0 : -1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb * uSunC * ${trans.toFixed(2)} * pow(max(dot(normalize(-vViewPosition), uSunV), 0.), 5.);`);
  };
  return m;
}
const depthMat = map => new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking, map, alphaTest:0.5});
const place = (dMin, dMax, pw) => { const z = -310 + rng() * 620, side = rng() < 0.5 ? -1 : 1, d = dMin + Math.pow(rng(), pw) * (dMax - dMin), x = cx(z) + side * (hw(z) + d); return {x, z, d, side, y:height(x, z)}; };

// species lists
const shrubs = [], keora = [], sundari = [], garjan = [], palms = [], knees = [], hyac = [], snags = [];
const golWall = (z, side) => vnoise(z * 0.018 + (side > 0 ? 40 : 0), 3.7) > 0.5;
// bank species in patches: baen / gewa / goran zones that change every 20-40 m
const bankSp = (z, side) => { const n = vnoise(z * 0.035 + side * 13, 5.5) + (rng() - 0.5) * 0.28; return n < 0.38 ? 0 : n < 0.62 ? 1 : 2; };
for (let i = 0; i < 4200 && shrubs.length < 3400; i++) { const p = place(1.4, 14, 1.6); if (p.d < 5 && golWall(p.z, p.side)) continue; p.sp = bankSp(p.z, p.side); shrubs.push(p); }
for (let i = 0; i < 120; i++) keora.push(place(1, 12, 1.3));
// inner forest: mostly sundari, with gewa and baen trees mixed in
for (let i = 0; i < 9000 && sundari.length < 1700; i++) { const p = place(5, 150, 1.5); if (p.d > 50 && rng() < 0.6) continue; const n = vnoise(p.z * 0.02 + 7, p.d * 0.05 + p.side * 3); p.sp = n < 0.22 ? 1 : n > 0.8 ? 0 : 3; sundari.push(p); }
for (let i = 0; i < 400; i++) garjan.push(place(-0.6, 4, 1));
for (let i = 0; i < 90; i++) snags.push(place(1, 40, 1.4));
for (const side of [-1, 1]) for (let z = -305; z < 305; z += 1.05) { if (!golWall(z, side)) continue; const d = 0.1 + rng() * 1.8, x = cx(z) + side * (hw(z) + d); palms.push({x, z, d, side, y:height(x, z)}); }
for (let i = 0; i < 160; i++) palms.push(place(0, 3, 1));
for (let i = 0; i < 17000; i++) knees.push(place(-2.6, 2.6, 1));
for (let i = 0; i < 4000; i++) knees.push(place(2.6, 10, 1));
for (let i = 0; i < 260; i++) { const p = place(-6, -0.6, 0.5); hyac.push([p.x, p.z]); }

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
// tube with a radius that tapers from r0 to r1 along the curve
const taperTube = (curve, segs, r0, r1, rad, knob = 0) => { const ph = rng() * 6;
  const g = new THREE.TubeGeometry(curve, segs, 1, rad, false), pos = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) { curve.getPointAt(i / segs, c); const r = (r0 + (r1 - r0) * Math.pow(i / segs, 0.8)) * (1 + 0.5 * Math.exp(-i / segs * 14)) * (1 + knob * Math.sin(i * 1.9 + ph) * Math.sin(i * 0.7 + ph * 2)); for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c); pos.setXYZ(k, v.x, v.y, v.z); } }
  return g;
};
const paint = (g, col, patch) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), c1 = new THREE.Color(col), c2 = new THREE.Color(patch); const seg = Math.floor(rng() * 6); for (let k = 0; k < n; k++) { const ring = Math.floor(k / 6), t = vnoise(ring * 0.35 + seg * 7, (k % 6) * 0.5 + seg) ; const c = c1.clone().lerp(c2, smoothstep01(t, 0.6, 0.85) * 0.8); a[k * 3] = c.r; a[k * 3 + 1] = c.g; a[k * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const smoothstep01 = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const card = new THREE.PlaneGeometry(1, 1);
const nTrunks = keora.length + sundari.length + garjan.length + snags.length;
const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.24, 1, 7).translate(0, 0.5, 0), stain(new THREE.MeshStandardMaterial({map:barkTrunk, bumpMap:barkTrunk, bumpScale:2, roughness:0.9})), nTrunks);
let ti = 0;
const trunk = (x, y, z, h, r, lean, dir, col = '#5e554b') => { tc.set(col).offsetHSL(0, 0, (rng() - 0.5) * 0.08); trunks.setColorAt(ti, tc); dummy.position.set(x, y, z); dummy.rotation.set(Math.sin(dir) * lean, 0, Math.cos(dir) * lean); dummy.scale.set(r, h, r); dummy.updateMatrix(); trunks.setMatrixAt(ti++, dummy.matrix); };
const cardsFor = (mesh, start, cx_, cy_, cz_, R, Ry, n, sMin, sMax, col, vertical) => {
  for (let k = 0; k < n; k++) {
    const a = rng() * 6.28, rr = Math.sqrt(rng()) * R;
    dummy.position.set(cx_ + Math.cos(a) * rr, cy_ + (rng() - 0.35) * Ry, cz_ + Math.sin(a) * rr);
    dummy.rotation.set(vertical ? (rng() - 0.5) * 0.3 : (rng() - 0.5) * 1.2, rng() * 6.28, (rng() - 0.5) * (vertical ? 0.2 : 0.6), 'YXZ');
    const s = sMin + rng() * (sMax - sMin); dummy.scale.set(s, s, s); dummy.updateMatrix(); mesh.setMatrixAt(start + k, dummy.matrix);
    tc.set(col).offsetHSL((rng() - 0.5) * 0.02, 0, (rng() - 0.5) * 0.06 + (dummy.position.y - cy_) * 0.012); mesh.setColorAt(start + k, tc);
  }
};
// one instanced card mesh per species; crowns are appended and count trimmed at the end
const leafSet = (tex, sway, trans, max) => ({mesh:new THREE.InstancedMesh(card, foliageMat(tex, sway, trans), max), i:0});
const crown = (L, x, y, z, R, Ry, n, sMin, sMax, col, vert = false) => { cardsFor(L.mesh, L.i, x, y, z, R, Ry, n, sMin, sMax, col, vert); L.i += n; };
const BAEN = leafSet(texBaen, 0.06, 0.9, 30000), GEWA = leafSet(texGewa, 0.08, 0.8, 30000), GORAN = leafSet(texGoran, 0.06, 0.7, 30000), SUND = leafSet(texSundari, 0.07, 0.75, 16000), SNAG = leafSet(texSnag, 0.03, 0.1, 2400);
const SPECIES = [BAEN, GEWA, GORAN, SUND];
const TINT = [['#eef0e6', '#e2e6da', '#f6f4ea'], ['#f2efdc', '#e6e8d0', '#fbf3dc'], ['#f0f2d8', '#e4ead0', '#f8f6dc'], ['#e8ecdf', '#dde4d6', '#f0f0e4']];
const tint = (sp, i) => TINT[sp][i % 3];
// pale grey branches and stems: a curving tube, scaled per use
const branchCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.12, 0.6, 0), new THREE.Vector3(0.5, 1, 0));
const branchM = new THREE.InstancedMesh(new THREE.TubeGeometry(branchCurve, 5, 0.018, 5), stain(new THREE.MeshStandardMaterial({map:barkStem, roughness:0.9})), 26000);
let bi = 0;
const branch = (x, y, z, len, yaw, tilt, col = '#8c877d', th = 1) => { if (bi >= 26000) return; dummy.position.set(x, y, z); dummy.rotation.set(0, yaw, -tilt); dummy.scale.set(len, len, len * th); dummy.updateMatrix(); branchM.setMatrixAt(bi, dummy.matrix); tc.set(col).offsetHSL(0, 0, (rng() - 0.5) * 0.1); branchM.setColorAt(bi++, tc); };

// bank shrubs by species: baen low and spreading, gewa taller and ragged, goran dense and low
shrubs.forEach((p, i) => {
  const sp = p.sp, yb = Math.max(p.y, 1.3), ov = p.d < 4 ? 1 + rng() * 2.2 : 0, x = p.x - p.side * ov;
  const h = sp === 0 ? 2 + rng() * 3 : sp === 1 ? 3 + rng() * 3 : 1.2 + rng() * 1.3;
  const R = sp === 0 ? 1.8 + rng() * 1.2 : sp === 1 ? 1.1 + rng() * 1.3 : 1.1 + rng() * 0.6;
  const cy = yb + 0.9 + h * 0.5 + (sp === 1 ? 0.6 : 0);
  crown(SPECIES[sp], x + (rng() - 0.5) * (sp === 1 ? 1.4 : 0.4), cy, p.z, R, h * (sp === 0 ? 0.45 : 0.6), sp === 0 ? 7 : 6, sp === 0 ? 1.8 : 1.4, sp === 0 ? 3.0 : sp === 1 ? 2.8 : 2.2, tint(sp, i));
  // grey stems visible between mud and the leaf line
  const base = Math.max(p.y, -0.4), top = cy - h * 0.25;
  for (let k = 0; k < (sp === 2 ? 4 : 3); k++) { // crooked stems: two bent segments each
    const sx0 = x + (rng() - 0.5) * 0.6, sz0 = p.z + (rng() - 0.5) * 0.6, L = Math.max(0.6, top - base) * (0.8 + rng() * 0.3), y0 = rng() * 6.28, col = sp === 1 ? '#6f675d' : '#7f786d';
    branch(sx0, base, sz0, L * 0.55, y0, 0.25 + rng() * 0.3, col, 1.6);
    const ex = sx0 + Math.cos(y0) * L * 0.55 * 0.5 * 0.9, ez = sz0 - Math.sin(y0) * L * 0.55 * 0.5 * 0.9;
    branch(ex, base + L * 0.5, ez, L * 0.55, y0 + 2 + rng() * 2.2, 0.2 + rng() * 0.4, col, 1.3); }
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
    for (let j = 0; j <= 7; j++) { const q = base0.getPointAt(j / 7); if (j > 0 && j < 7) q.add(new THREE.Vector3((rng() - 0.5) * 0.12, (rng() - 0.5) * 0.08, (rng() - 0.5) * 0.12).multiplyScalar(reach)); kp.push(q); }
    const curve = new THREE.CatmullRomCurve3(kp, false, 'centripetal');
    const r0 = (aerial ? 0.04 : 0.065 + rng() * 0.04);
    parts.push(paint(taperTube(curve, 16, r0, r0 * 0.5, 6, 0.18), rng() < 0.5 ? '#9a7962' : '#8a6e5b', '#c9c5b5'));
    if (!aerial && rng() < 0.55) { // secondary root forking down from the elbow
      const q = curve.getPointAt(0.55 + rng() * 0.15), l2 = 0.4 + rng() * 0.6, sd = rng() < 0.5 ? -1 : 1;
      const c2 = new THREE.CatmullRomCurve3([q, new THREE.Vector3(q.x + (dx * 0.25 + sx * 0.2 * sd) * l2, q.y * 0.5, q.z + (dz * 0.25 + sz * 0.2 * sd) * l2), new THREE.Vector3(q.x + (dx * 0.5 + sx * 0.4 * sd) * l2, -0.35, q.z + (dz * 0.5 + sz * 0.4 * sd) * l2)], false, 'centripetal');
      parts.push(paint(taperTube(c2, 8, r0 * 0.6, r0 * 0.35, 6, 0.15), '#8f7360', '#c9c5b5'));
    }
  }
  return mergeGeometries(parts);
};
const RV = 6, rootMat = stain(new THREE.MeshStandardMaterial({vertexColors:true, map:barkTex, bumpMap:barkTex, bumpScale:2.2, roughness:0.85, metalness:0}), 1);
const rootMeshes = [];
for (let v = 0; v < RV; v++) { const m = new THREE.InstancedMesh(rootCluster(), rootMat, Math.ceil(garjan.length / RV) + 1); m.count = 0; rootMeshes.push(m); }
garjan.forEach((p, i) => {
  const yb = Math.max(p.y, -0.95), h = 3 + rng() * 3, s0 = 0.8 + rng() * 0.45, m = rootMeshes[i % RV];
  dummy.position.set(p.x, yb, p.z); dummy.rotation.set((rng() - 0.5) * 0.08, rng() * 6.28, (rng() - 0.5) * 0.08); dummy.scale.set(s0 * (0.9 + rng() * 0.25), s0, s0 * (0.9 + rng() * 0.25)); dummy.updateMatrix(); m.setMatrixAt(m.count++, dummy.matrix);
  const tb = yb + 0.5 * s0;
  trunk(p.x, tb, p.z, h + 1.2 * s0, 0.62, 0.04, rng() * 6.28, '#8a7260');
  for (let k = 0; k < 2; k++) branch(p.x, tb + h * 0.75, p.z, 1.6, rng() * 6.28, 0.5, '#6e655a', 1.6);
  crown(GORAN, p.x, tb + 1.2 * s0 + h, p.z, 1.8, 1.6, 7, 2.2, 3.4, '#dfe6c6');
});
// keora (Sonneratia): tall, leaning to water, weeping crown, pale bark
const KC = 11;
const keoraLeaf = new THREE.InstancedMesh(card, foliageMat(texKeora, 0.14, 0.9), keora.length * KC);
keora.forEach((p, i) => {
  const h = 10 + rng() * 5, lean = 0.08 + rng() * 0.12, dir = p.side > 0 ? Math.PI : 0;
  trunk(p.x, p.y - 0.2, p.z, h, 1.0, lean, dir, '#a29b8f');
  const topX = p.x - p.side * Math.sin(lean) * h;
  for (let k = 0; k < 4; k++) branch(topX + p.side * 0.5, p.y + h * (0.6 + k * 0.08), p.z, 2.4 + rng() * 1.5, rng() * 6.28, 0.6 + rng() * 0.4, '#a29b8f', 1.6);
  cardsFor(keoraLeaf, i * KC, topX, p.y + h * 0.88, p.z, 2.8, 2.2, KC, 3, 5, '#c8d09c', true);
});
// inner canopy: sundari (some with dead grey tops, "top dying"), gewa and baen trees mixed in
sundari.forEach((p, i) => {
  const sp = p.sp, h = sp === 3 ? 5 + rng() * 5 : sp === 1 ? 4 + rng() * 3 : 3.5 + rng() * 3, lean = (rng() - 0.5) * 0.14;
  trunk(p.x, p.y - 0.2, p.z, h, sp === 3 ? 1 : 0.8, lean, rng() * 6.28, sp === 0 ? '#8f897d' : sp === 1 ? '#6b6157' : '#5e554b');
  const R = (sp === 0 ? 2.6 : 2) + rng() * 1.6, cy = p.y + h * 0.9;
  for (let k = 0; k < 3; k++) branch(p.x, p.y + h * (0.55 + rng() * 0.2), p.z, R * 0.9, rng() * 6.28, 0.7 + rng() * 0.4, sp === 0 ? '#9a9488' : '#6e655a', 1.8);
  crown(SPECIES[sp], p.x + (rng() - 0.5) * 1.2, cy, p.z, R, 2, sp === 3 ? 8 : 7, 2.4, 4.4, tint(sp, i));
  if (sp === 3 && rng() < 0.16) { crown(SNAG, p.x, cy + 1.6, p.z, 0.8, 0.8, 3, 2.4, 3.6, '#ffffff', true); for (let k = 0; k < 3; k++) branch(p.x, cy - 0.5, p.z, 2.2 + rng(), rng() * 6.28, 0.25 + rng() * 0.3, '#b3ac9f', 1.2); }
});
// dead snags: bleached grey trunks with bare branches, scattered in the bank and forest
snags.forEach(p => {
  const h = 4 + rng() * 6, lean = (rng() - 0.5) * 0.3;
  trunk(p.x, p.y - 0.3, p.z, h, 0.8, lean, rng() * 6.28, '#aaa397');
  for (let k = 0; k < 5; k++) branch(p.x, p.y + h * (0.5 + rng() * 0.4), p.z, 1.6 + rng() * 2, rng() * 6.28, 0.35 + rng() * 0.6, '#aaa397', 1.4);
  crown(SNAG, p.x, p.y + h * 0.95, p.z, 0.6, 0.8, 2, 2.2, 3.2, '#ffffff', true);
});
[...SPECIES, SNAG].forEach(L => { L.mesh.count = L.i; });
branchM.count = bi;
// golpata (nipa palm): long arching fronds straight out of water and mud
const FR = 10;
const frondGeo = new THREE.PlaneGeometry(1.25, 1, 1, 10);
{ const fp = frondGeo.attributes.position; for (let i = 0; i < fp.count; i++) { const v = fp.getY(i) + 0.5, a = v * 0.6; fp.setY(i, Math.sin(a) / 0.6); fp.setZ(i, (1 - Math.cos(a)) / 0.6); } frondGeo.computeVertexNormals(); }
const fronds = new THREE.InstancedMesh(frondGeo, foliageMat(texGolpata, 0.04, 0.7), palms.length * FR);
const DF = 4;
const deadFronds = new THREE.InstancedMesh(frondGeo, foliageMat(texGolpata, 0.02, 0.25), palms.length * DF);
palms.forEach((p, i) => {
  const yb = Math.max(p.y, -0.9), base = rng() * 6.28, L = 3.4 + rng() * 2.6;
  for (let k = 0; k < FR; k++) {
    dummy.position.set(p.x + (rng() - 0.5) * 0.4, yb, p.z + (rng() - 0.5) * 0.4); dummy.rotation.set(-0.25 + rng() * 0.45, base + k * 0.63 + rng() * 0.3, 0, 'YXZ');
    const s = L * (0.75 + rng() * 0.35); dummy.scale.set(0.7, s, s); dummy.updateMatrix(); fronds.setMatrixAt(i * FR + k, dummy.matrix);
    tc.set('#f0f2c0').offsetHSL((rng() - 0.5) * 0.04, 0.05, (rng() - 0.5) * 0.1); fronds.setColorAt(i * FR + k, tc);
  }
  for (let k = 0; k < DF; k++) {
    dummy.position.set(p.x + (rng() - 0.5) * 0.5, yb + 0.2, p.z + (rng() - 0.5) * 0.5); dummy.rotation.set(1.15 + rng() * 0.5, base + rng() * 6.28, 0, 'YXZ');
    const s = 2 + rng() * 1.8; dummy.scale.set(0.8, s, s); dummy.updateMatrix(); deadFronds.setMatrixAt(i * DF + k, dummy.matrix);
    tc.set('#9a7446').offsetHSL(0, (rng() - 0.5) * 0.1, (rng() - 0.5) * 0.12); deadFronds.setColorAt(i * DF + k, tc);
  }
});
// pneumatophores: pencil-thin breathing roots in dense carpets around baen and sundari, pale dry tips
const kneeGeo = new THREE.CylinderGeometry(0.014, 0.042, 1, 5, 4, true).translate(0, 0.5, 0);
{ const ps = kneeGeo.attributes.position, ca = new Float32Array(ps.count * 3), lo = new THREE.Color('#5a5045'), hi = new THREE.Color('#9e927d'); for (let k = 0; k < ps.count; k++) { const y = ps.getY(k), c = lo.clone().lerp(hi, Math.pow(y, 1.2)); ps.setX(k, ps.getX(k) + y * y * 0.05); ca[k * 3] = c.r; ca[k * 3 + 1] = c.g; ca[k * 3 + 2] = c.b; } kneeGeo.setAttribute('color', new THREE.BufferAttribute(ca, 3)); kneeGeo.computeVertexNormals(); }
const kneeSeeds = [...shrubs.filter(p => p.sp === 0 && p.d < 9), ...sundari.filter(p => p.d < 16)];
const kneePts = [];
kneeSeeds.forEach(p => { const n = 30 + rng() * 50, R = 1.2 + rng() * 1.8; for (let k = 0; k < n && kneePts.length < 42000; k++) { const a = rng() * 6.28, r = Math.pow(rng(), 0.7) * R; kneePts.push([p.x + Math.cos(a) * r - p.side * rng() * 2.5, p.z + Math.sin(a) * r]); } });
for (const q of knees) if (kneePts.length < 62000 && rng() < 0.9) kneePts.push([q.x, q.z]);
const kneeM = new THREE.InstancedMesh(kneeGeo, new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.85}), kneePts.length);
kneePts.forEach(([x, z], i) => { const y = height(x, z); dummy.position.set(x, y - 0.03, z); dummy.rotation.set((rng() - 0.5) * 0.35, rng() * 6.28, (rng() - 0.5) * 0.35); const s = 0.16 + Math.pow(rng(), 1.4) * 0.34; dummy.scale.set(0.8 + rng() * 0.6, s, 0.8 + rng() * 0.6); dummy.updateMatrix(); kneeM.setMatrixAt(i, dummy.matrix); });
const cardMeshes = [BAEN.mesh, GEWA.mesh, GORAN.mesh, SUND.mesh, SNAG.mesh, keoraLeaf, fronds, deadFronds];
cardMeshes.forEach(m => { m.customDepthMaterial = depthMat(m.material.map); m.castShadow = m.receiveShadow = true; });
branchM.castShadow = branchM.receiveShadow = trunks.castShadow = trunks.receiveShadow = kneeM.receiveShadow = true; rootMeshes.forEach(m => m.castShadow = m.receiveShadow = true);
scene.add(trunks, ...rootMeshes, branchM, kneeM, ...cardMeshes);

// fishing nets on bamboo stakes, as seen in the khals
const netTex = canvasTex(128, g => { g.strokeStyle = 'rgba(230,225,205,.9)'; g.lineWidth = 1.2; for (let i = 0; i <= 128; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } });
netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping;
const stakeM = lam({color:'#b39a68'}), netM = new THREE.MeshLambertMaterial({map:netTex, color:'#8c876c', transparent:true, alphaTest:0.3, side:THREE.DoubleSide, depthWrite:false});
const nets = new THREE.Group(); scene.add(nets);
for (const [z0, side] of [[120, 1], [40, -1], [-60, 1], [-150, -1], [-230, 1]]) {
  const P = d => new THREE.Vector3(cx(z0) + side * (hw(z0) + d), 0, z0);
  const a = P(1.2), b = P(-6);
  for (let d = 1.2; d >= -6; d -= 1.2) { const q = P(d), st = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 4.4, 6), stakeM); st.position.set(q.x, height(q.x, q.z) + 1.4 + (d < 0 ? 0 : 0.3), q.z); st.rotation.z = (rng() - 0.5) * 0.12; nets.add(st); }
  const len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5), ng = new THREE.PlaneGeometry(len, 1.7);
  netTex.repeat.set(len * 2, 3.4);
  const net = new THREE.Mesh(ng, netM); net.position.set(mid.x, 0.35, mid.z); net.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x); nets.add(net);
}

// monsoon rain streaks around the camera
const RN = 5000, rainPos = new Float32Array(RN * 6), rainSeed = [];
for (let i = 0; i < RN; i++) rainSeed.push([rng() * 70 - 35, rng() * 30, rng() * 70 - 35]);
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({color:'#cfd7dc', transparent:true, opacity:0.38}));
rainLines.frustumCulled = false; scene.add(rainLines);


// floating water hyacinth (kochuripana), rides the tide
const floatG = new THREE.Group(); scene.add(floatG);
const pad = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 5), lam({color:'#ffffff', emissive:'#1d2a10'}), hyac.length * 3);
const bloom = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 6, 4), lam({color:'#b78ad8', emissive:'#2a1638'}), hyac.length);
hyac.forEach(([x, z], i) => {
  for (let k = 0; k < 3; k++) { dummy.position.set(x + (rng() - 0.5) * 0.7, 0.02, z + (rng() - 0.5) * 0.7); dummy.rotation.set(0, rng() * 6, 0); const s = 0.16 + rng() * 0.2; dummy.scale.set(s, s * 0.35, s); dummy.updateMatrix(); pad.setMatrixAt(i * 3 + k, dummy.matrix); tc.set('#79a548').offsetHSL((rng() - 0.5) * 0.04, 0, (rng() - 0.5) * 0.1); pad.setColorAt(i * 3 + k, tc); }
  dummy.position.set(x, 0.2, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1.4, 1); dummy.updateMatrix(); bloom.setMatrixAt(i, dummy.matrix);
});
floatG.add(pad, bloom);
// drifting hyacinth rafts: they ride the tidal current, so the player can read the flow
{ const gm = lam({color:'#4f7a2a', emissive:'#10200a'}), bm = lam({color:'#b78ad8', emissive:'#2a1638'}), lg = new THREE.SphereGeometry(0.22, 7, 4), bg = new THREE.SphereGeometry(0.06, 6, 4);
  for (let i = 0; i < 40; i++) { const c = new THREE.Group(); for (let k = 0; k < 3 + (i % 3); k++) { const m = new THREE.Mesh(lg, gm); m.position.set((rng() - 0.5) * 0.5, 0, (rng() - 0.5) * 0.5); m.scale.set(1, 0.35, 1); c.add(m); } if (i % 2) { const b = new THREE.Mesh(bg, bm); b.position.y = 0.1; c.add(b); } const z = 110 + rng() * 120; c.position.set(cx(z) + (rng() - 0.5) * hw(z) * 1.4, 0.02, z); c.userData.fl = 1; floatG.add(c); } }

// mist
const mistTex = canvasTex(128, (g, S) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const mists = [];
for (let i = 0; i < 70; i++) {
  const z = -300 + rng() * 600, x = cx(z) + (rng() - 0.5) * 30;
  const m = new THREE.Sprite(new THREE.SpriteMaterial({map:mistTex, transparent:true, depthWrite:false, opacity:0.2}));
  const sy = 5 + rng() * 5; m.position.set(x, sy * 0.42 + 0.4, z); m.scale.set(30 + rng() * 30, sy, 1); m.userData.p = rng() * 6.28; mists.push(m); scene.add(m);
}

// fireflies
const flyN = 500, flyPos = new Float32Array(flyN * 3), flyBase = [];
for (let i = 0; i < flyN; i++) { const z = -300 + rng() * 600, side = rng() < 0.5 ? -1 : 1, d = -1 + rng() * 9; const x = cx(z) + side * (hw(z) + d); flyBase.push([x, Math.max(0.6, height(x, z)) + 0.5 + rng() * 3, z, rng() * 6.28]); }
const flyGeo = new THREE.BufferGeometry(); flyGeo.setAttribute('position', new THREE.BufferAttribute(flyPos, 3));
const flyMat = new THREE.PointsMaterial({map:mistTex, size:0.4, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, fog:false});
flyMat.color.setRGB(4, 5, 1.4);
const flies = new THREE.Points(flyGeo, flyMat); flies.frustumCulled = false; scene.add(flies);

// egrets
const birds = [];
{
  const wingGeo = new THREE.BufferGeometry(); wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.25, 0, 0, 0.3, 1.3, 0, 0.05], 3)); wingGeo.computeVertexNormals();
  const wm = lam({color:'#f4f1ea', side:THREE.DoubleSide});
  for (let i = 0; i < 9; i++) {
    const b = new THREE.Group(), body = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.9, 6).rotateX(-Math.PI / 2), wm), l = new THREE.Mesh(wingGeo, wm), r = new THREE.Mesh(wingGeo, wm);
    r.scale.x = -1; b.add(body, l, r); b.userData = {l, r, ph:rng() * 6.28, rad:18 + rng() * 22, h:14 + rng() * 12, sp:0.12 + rng() * 0.08, off:(rng() - 0.5) * 60};
    birds.push(b); scene.add(b);
  }
}

// boat: plank nouka with upswept bow, woven chhoi; placeholder majhi until the real model
const boat = new THREE.Group();
{
  const NS = 48, NR = 16, L = 3.6, W = 0.85;
  const sheerAt = s => 0.3 + 0.8 * Math.pow(Math.abs(s), 3.2) * (s < 0 ? 1.2 : 0.85);
  const keelAt = s => -0.42 + 0.5 * Math.pow(Math.abs(s), 2.6);
  const wAt = s => W * Math.pow(Math.max(0, 1 - s * s), 0.55) + 0.025;
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= NS; i++) {
    const s = -1 + 2 * i / NS, w = wAt(s), sh = sheerAt(s), kl = keelAt(s);
    for (let j = 0; j <= NR; j++) { const th = Math.PI * j / NR; pos.push(Math.cos(th) * w, sh - (sh - kl) * Math.pow(Math.sin(th), 0.6), s * L); uv.push(j / NR, i / NS); }
  }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); hg.setIndex(idx); hg.computeVertexNormals();
  const hullTex = canvasTex(512, (g, S) => {
    const planks = 9, pw = S / planks;
    for (let p = 0; p < planks; p++) { g.fillStyle = `hsl(${20 + rng() * 10},${18 + rng() * 12}%,${8 + rng() * 6}%)`; g.fillRect(p * pw, 0, pw, S); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(0,0,0,${rng() * 0.18})`; g.fillRect(p * pw + rng() * pw, rng() * S, 1 + rng() * 2, 20 + rng() * 80); } g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(p * pw, 0, 2, S); }
    for (const x0 of [0, S - 14]) { g.fillStyle = '#7d3a2c'; g.fillRect(x0, 0, 14, S); g.fillStyle = '#b99a4a'; g.fillRect(x0 + (x0 ? 0 : 10), 0, 4, S); } for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(160,150,130,${rng() * 0.12})`; g.fillRect(rng() * S, rng() * S, 2 + rng() * 6, 1 + rng() * 3); }
    for (const [ex, ey] of [[S * 0.2, S * 0.94], [S * 0.8, S * 0.94]]) { g.fillStyle = '#f1e7cf'; g.beginPath(); g.ellipse(ex, ey, 22, 12, 0, 0, 6.28); g.fill(); g.fillStyle = '#16110c'; g.beginPath(); g.arc(ex, ey, 8, 0, 6.28); g.fill(); }
  });
  const hull = new THREE.Mesh(hg, new THREE.MeshLambertMaterial({map:hullTex, side:THREE.DoubleSide}));
  const woodL = lam({color:'#8a6440'});
  for (const sd of [-1, 1]) {
    const pts = []; for (let i = 0; i <= 30; i++) { const s = -0.985 + 1.97 * i / 30; pts.push(new THREE.Vector3(sd * wAt(s), sheerAt(s) + 0.02, s * L)); }
    boat.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.045, 6), woodL));
  }
  for (const s of [-0.55, -0.05, 0.5]) { const th = new THREE.Mesh(new THREE.BoxGeometry(wAt(s) * 2, 0.05, 0.22), woodL); th.position.set(0, sheerAt(s) - 0.1, s * L); boat.add(th); }
  const plankM = lam({color:'#7a5a3a'});
  for (let k = 0; k < 7; k++) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.03, 1.1 + rng() * 0.6), plankM); pl.position.set(-0.36 + k * 0.12 + (rng() - 0.5) * 0.03, -0.24 + rng() * 0.02, -1.4 + (k % 3) * 1.4 + rng() * 0.3); pl.rotation.y = (rng() - 0.5) * 0.06; boat.add(pl); }
  const ribM = lam({color:'#2e2218'});
  for (let k = 0; k < 9; k++) { const sx = -0.72 + k * 0.18, w = wAt(sx) * 0.95, sh = sheerAt(sx) - 0.02, kl = keelAt(sx) + 0.04, pts = []; for (let j = 0; j <= 10; j++) { const th = Math.PI * j / 10; pts.push(new THREE.Vector3(Math.cos(th) * w, sh - (sh - kl) * Math.pow(Math.sin(th), 0.6), sx * L)); } boat.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.028, 5), ribM)); }
  const handi = new THREE.Mesh(new THREE.LatheGeometry([[0.02, 0], [0.16, 0.02], [0.2, 0.1], [0.17, 0.2], [0.12, 0.24], [0.13, 0.27]].map(([x, y]) => new THREE.Vector2(x, y)), 20), new THREE.MeshStandardMaterial({color:'#c8c8c4', metalness:0.85, roughness:0.35}));
  handi.position.set(0.28, -0.24, 1.25); boat.add(handi);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.55, 18), new THREE.MeshStandardMaterial({color:'#2a62c9', roughness:0.5})); drum.position.set(-0.05, 0.02, -2.15); boat.add(drum);
  const netCoil = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.11, 8, 18).rotateX(Math.PI / 2), lam({color:'#5d6448'})); netCoil.position.set(-0.25, -0.18, 1.6); netCoil.scale.y = 0.6; boat.add(netCoil);
  const bamboo = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 5.2, 7).rotateX(Math.PI / 2), lam({color:'#c4a668'})); bamboo.position.set(0.62, 0.36, 0.2); boat.add(bamboo);
  for (const s of [-1, 1]) { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.55, 6), woodL); tip.position.set(0, sheerAt(s * 0.985) + 0.18, s * L * 0.985); tip.rotation.x = s * -0.5; boat.add(tip); }
  const weave = canvasTex(256, (g, S) => { g.fillStyle = '#5e4524'; g.fillRect(0, 0, S, S); const n = 16, c = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = `hsl(${34 + rng() * 8},${42 + rng() * 12}%,${46 + rng() * 14}%)`; if ((i + j) % 2) g.fillRect(i * c + 1, j * c + 3, c - 2, c - 6); else g.fillRect(i * c + 3, j * c + 1, c - 6, c - 2); } });
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping; weave.repeat.set(3, 2);
  const cs = -0.2, cr = wAt(cs) + 0.04, cl = L * 0.62;
  const chhoi = new THREE.Mesh(new THREE.CylinderGeometry(cr, cr, cl, 24, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({map:weave, side:THREE.DoubleSide}));
  chhoi.position.set(0, sheerAt(cs) - 0.02, cs * L); boat.add(chhoi);
  { const tg = new THREE.CylinderGeometry(cr + 0.05, cr + 0.05, cl * 0.58, 24, 6, true, -Math.PI / 2 - 0.15, Math.PI * 0.82).rotateX(-Math.PI / 2); const tp = tg.attributes.position; for (let i = 0; i < tp.count; i++) { const k = 1 + (vnoise(tp.getX(i) * 6, tp.getZ(i) * 6) - 0.5) * 0.08; tp.setX(i, tp.getX(i) * k); tp.setY(i, tp.getY(i) * k); } tg.computeVertexNormals();
    const tarp = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({color:'#2c5aa6', roughness:0.42, side:THREE.DoubleSide})); tarp.position.set(0, sheerAt(cs) - 0.02, cs * L + cl * 0.18); boat.add(tarp); }
  for (const dz of [-0.48, -0.16, 0.16, 0.48]) { const rib = new THREE.Mesh(new THREE.TorusGeometry(cr + 0.02, 0.03, 5, 20, Math.PI), lam({color:'#3e2f1c'})); rib.position.set(0, sheerAt(cs) - 0.02, cs * L + dz * cl); boat.add(rib); }
  boat.add(hull);
  const m = new THREE.Group(); m.position.set(0, -0.28, 2.55);
  const lungi = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.75, 10), lam({color:'#2b6a8a'})); lungi.position.y = 0.38;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.62, 10), lam({color:'#ece4d2'})); torso.position.y = 1.06;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), lam({color:'#7d5136'})); head.position.y = 1.55;
  const gam = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.05, 8, 16).rotateX(Math.PI / 2), lam({color:'#c0392b'})); gam.position.y = 1.62;
  m.add(lungi, torso, head, gam); boat.add(m);
  // real majhi model (free TRELLIS stand-in, rigged in Blender): stands at the stern steering the haal; 'row' clip is scrubbed by stroke phase
  const mPivot = new THREE.Group(); mPivot.position.set(0, -0.26, 2.5); boat.add(mPivot); boat.userData.majhi = mPivot;
  const onMajhi = g => {
    const body = g.scene, bb = new THREE.Box3().setFromObject(body), k = 1.62 / (bb.max.y - bb.min.y);
    body.scale.setScalar(k); body.position.y = -bb.min.y * k; body.rotation.y = Math.PI;
    body.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.material.metalness = 0; o.material.roughness = 0.85; o.material.envMapIntensity = 0.6; } });
    mPivot.add(body); boat.remove(m);
    const clip = g.animations[0];
    if (clip) { const mixer = new THREE.AnimationMixer(body), act = mixer.clipAction(clip); act.play(); boat.userData.mixer = mixer; boat.userData.clipDur = clip.duration; }
    body.traverse(o => { if (o.isBone && /^hand\.?R$/.test(o.name)) boat.userData.hand = o; });
  };
  // model ships as base64 text (the host serves .txt, not .glb); parse it in-page
  fetch('majhi.txt').then(r => r.text()).then(t => { const s = atob(t.trim()), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); new GLTFLoader().parse(b.buffer, '', onMajhi, e => console.warn('majhi model', e)); }).catch(e => console.warn('majhi model', e));
  const oarPivot = new THREE.Group(); oarPivot.position.set(0.3, 0.5, 2.5);
  const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.2, 6).translate(0, -1.6, 0), lam({color:'#7a5a3a'}));
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75, 0.04).translate(0, -3.1, 0), lam({color:'#7a5a3a'}));
  oarPivot.add(oar, blade); boat.add(oarPivot); boat.userData.oar = oarPivot;
  boat.traverse(o => { if (o.isMesh) o.castShadow = true; });
}

scene.add(boat);

// ---------- light shafts (occlusion pass) ----------
const occRT = new THREE.WebGLRenderTarget(4, 4);
const occScene = new THREE.Scene();
const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(55, 16, 8), new THREE.MeshBasicMaterial({color:0xffffff, fog:false}));
occScene.add(sunDisc);
const black = new THREE.MeshBasicMaterial({color:0x000000, fog:false});
const occSwap = [[terrain, black], [trunks, black], ...rootMeshes.map(m => [m, black]), [branchM, black], ...cardMeshes.map(m => [m, new THREE.MeshBasicMaterial({color:0x000000, map:m.material.map, alphaTest:0.5, side:THREE.DoubleSide, fog:false})])];
const hideInOcc = [sky, water, flies, floatG, kneeM, boat, nets, rainLines, ...mists, ...birds];

const passVS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const RaysShader = {
  uniforms:{tDiffuse:{value:null}, tOcc:{value:occRT.texture}, sunPos:{value:new THREE.Vector2()}, strength:{value:1}, sunC:{value:new THREE.Color()}},
  vertexShader:passVS,
  fragmentShader:`uniform sampler2D tDiffuse,tOcc;uniform vec2 sunPos;uniform float strength;uniform vec3 sunC;varying vec2 vUv;
  void main(){vec3 base=texture2D(tDiffuse,vUv).rgb;vec2 d=(vUv-sunPos)/72.*.96;vec2 uv=vUv;float ill=1.,sum=0.;
  for(int i=0;i<72;i++){uv-=d;sum+=texture2D(tOcc,clamp(uv,0.,1.)).r*ill;ill*=.972;}
  sum/=72.;gl_FragColor=vec4(base+sunC*sum*strength,1.);}`
};
const GradeShader = {
  uniforms:{tDiffuse:{value:null}, time:{value:0}},
  vertexShader:passVS,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float time;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float l=dot(c,vec3(.299,.587,.114));
  c=mix(vec3(l),c,1.03);c+=mix(vec3(-.012,.004,.03),vec3(.03,.012,-.02),smoothstep(.1,.8,l));
  float v=smoothstep(1.05,.3,length((vUv-.5)*vec2(1.,.8))*1.25);c*=mix(.7,1.,v);
  c+=(h(vUv*943.+fract(time))-.5)*.02;gl_FragColor=vec4(c,1.);}`
};
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, {type:THREE.HalfFloatType, samples:4}));
composer.addPass(new RenderPass(scene, camera));
const rays = new ShaderPass(RaysShader); rays.uniforms.tOcc.value = occRT.texture; composer.addPass(rays);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.5, 0.75, 0.92); composer.addPass(bloomPass);
composer.addPass(new OutputPass());
const grade = new ShaderPass(GradeShader); composer.addPass(grade);

// ---------- sound ----------
const Sound = {
  on:false, ctx:null,
  start() {
    if (this.ctx) { this.ctx.resume(); this.set(true); return; }
    const ctx = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = this.master = ctx.createGain(); master.gain.value = 0.0; master.connect(ctx.destination);
    const len = ctx.sampleRate * 4, mk = brown => { const b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; } return b; };
    this.brown = mk(true); this.white = mk(false);
    const loop = (buf, filt, f, q, gain) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = filt; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); g.gain.value = gain; s.connect(fl).connect(g).connect(master); s.start(); return g; };
    const lfo = (target, f, amt) => { const o = ctx.createOscillator(); o.frequency.value = f; const g = ctx.createGain(); g.gain.value = amt; o.connect(g).connect(target); o.start(); };
    const waterG = loop(this.brown, 'lowpass', 520, 0.7, 0.4); lfo(waterG.gain, 0.17, 0.18);
    const lapG = loop(this.white, 'bandpass', 1400, 1.2, 0.02); lfo(lapG.gain, 0.43, 0.018);
    const windG = loop(this.white, 'bandpass', 340, 0.5, 0.045); lfo(windG.gain, 0.06, 0.035);
    const co = ctx.createOscillator(); co.frequency.value = 4700; const am = ctx.createOscillator(); am.type = 'square'; am.frequency.value = 27; const amg = ctx.createGain(); amg.gain.value = 0.5; const gate = ctx.createGain(); gate.gain.value = 0.5; am.connect(amg).connect(gate.gain);
    this.rainG = loop(this.white, 'highpass', 1800, 0.4, 0); this.rumbleG = loop(this.brown, 'lowpass', 260, 0.6, 0);
    this.crickets = ctx.createGain(); this.crickets.gain.value = 0; co.connect(gate).connect(this.crickets).connect(master); co.start(); am.start();
    this.rushG = loop(this.white, 'bandpass', 900, 0.7, 0);
    this.set(true); this.setTime(state.time);
  },
  rush(v) { if (this.rushG) this.rushG.gain.setTargetAtTime(Math.min(0.09, v * 0.035), this.ctx.currentTime, 0.3); },
  burst(buf, type, f, q, peak, dur, delay = 0) { if (!this.on) return; const ctx = this.ctx, s = ctx.createBufferSource(); s.buffer = buf; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(), t = ctx.currentTime + delay; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(fl).connect(g).connect(this.master); s.start(t, Math.random() * 3, dur + 0.05); },
  stroke(q, dir) { // wooden knock of the haal on its pivot, then the blade catching water
    if (!this.on) return; const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.frequency.setValueAtTime(q > 1 ? 150 : 190, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(q > 1 ? 0.16 : 0.09, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.2);
    this.burst(this.white, 'bandpass', 520 + Math.random() * 200, 0.8, 0.22 * q, 0.5, 0.05);
  },
  drip() { for (let i = 0; i < 4; i++) this.burst(this.white, 'bandpass', 2400 + Math.random() * 1800, 6, 0.03, 0.08, 0.05 + i * (0.05 + Math.random() * 0.12)); },
  bump(k) { this.burst(this.brown, 'lowpass', 160, 0.7, Math.min(0.6, 0.25 + k * 0.4), 0.5); this.burst(this.white, 'bandpass', 700, 0.6, 0.1 * k, 0.3, 0.02); },
  set(on) { this.on = on; if (this.master) this.master.gain.setTargetAtTime(on ? 0.8 : 0, this.ctx.currentTime, 0.4); const b = document.getElementById('snd'); b.textContent = on ? 'Sound on' : 'Sound off'; b.setAttribute('aria-pressed', on); },
  setTime(t) { if (this.crickets) { const c = this.ctx.currentTime; this.crickets.gain.setTargetAtTime(t === 'dusk' ? 0.018 : 0, c, 1.5); this.rainG.gain.setTargetAtTime(t === 'rain' ? 0.24 : 0, c, 1.2); this.rumbleG.gain.setTargetAtTime(t === 'rain' ? 0.35 : 0, c, 1.2); } this.birdRate = t === 'rain' ? 0.05 : t === 'dusk' ? 0.25 : t === 'fog' ? 0.6 : 0.4; },
  splash(k) { if (!this.on) return; const ctx = this.ctx, s = ctx.createBufferSource(); s.buffer = this.white; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700 + Math.random() * 600; f.Q.value = 0.9; const g = ctx.createGain(), t = ctx.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.3 * k, t + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + 0.55); s.connect(f).connect(g).connect(this.master); s.start(t, Math.random() * 3, 0.6); },
  bird() { if (!this.on) return; const ctx = this.ctx, p = ctx.createStereoPanner(), g = ctx.createGain(), o = ctx.createOscillator(); p.pan.value = Math.random() * 1.6 - 0.8; g.gain.value = 0; o.connect(g).connect(p).connect(this.master); let t = ctx.currentTime + 0.05; const base = 1700 + Math.random() * 1900, n = 2 + Math.floor(Math.random() * 5), up = Math.random() < 0.5; for (let k = 0; k < n; k++) { o.frequency.setValueAtTime(base * (up ? 1 : 1.5), t); o.frequency.exponentialRampToValueAtTime(base * (up ? 1.45 : 1), t + 0.09); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 0.02); g.gain.linearRampToValueAtTime(0, t + 0.11); t += 0.13 + Math.random() * 0.09; } o.start(); o.stop(t + 0.1); }
};

// ---------- state & UI ----------
function applyTime(name) {
  const t = TIMES[name];
  skyU.top.value.set(t.top); skyU.hor.value.set(t.hor); skyU.fogC.value.set(t.fog); U.sunC.value.set(t.sunC);
  sunDir.set(...t.sun).normalize();
  scene.fog.color.set(t.fog); scene.fog.near = t.fn; scene.fog.far = t.ff;
  WU.fogN.value = t.fn; WU.fogF.value = t.ff; WU.fogC.value.set(t.fog); WU.sunC.value.set(t.sunC); WU.sunDir.value.copy(sunDir); WU.hemiS.value.set(t.hemiS);
  sun.color.set(t.sunC); sun.intensity = t.sunI;
  hemi.color.set(t.hemiS); hemi.groundColor.set(t.hemiG); hemi.intensity = t.hemiI;
  mists.forEach(m => { m.material.color.set(t.fog).lerp(new THREE.Color(t.sunC), 0.25); m.material.opacity = t.mist; m.visible = t.mist > 0.06; });
  WU.chop.value = t.chop; WU.mirror.value = t.mirror; WU.rain.value = t.rain; rainLines.visible = !!t.rain;
  flies.visible = !!t.flies; rays.uniforms.sunC.value.set(t.sunC); renderer.toneMappingExposure = t.exp;
  Sound.setTime(name);
}
function applyState() {
  applyTime(state.time);
  document.querySelectorAll('#times button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === state.time));
  try { localStorage.setItem('majhi-v2', JSON.stringify(state)); } catch (e) {}
}
document.getElementById('times').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { state.time = b.dataset.t; applyState(); } });
document.getElementById('snd').addEventListener('click', () => { if (!Sound.ctx) Sound.start(); else Sound.set(!Sound.on); });
document.getElementById('go').addEventListener('click', () => { try { Sound.start(); } catch (e) {} const i = document.getElementById('intro'); i.style.opacity = 0; i.style.pointerEvents = 'none'; setTimeout(() => i.remove(), 1300); setTimeout(() => { document.getElementById('hint').style.opacity = 0; }, 9000); });

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  composer.setPixelRatio(dpr); composer.setSize(w, h);
  occRT.setSize(Math.floor(w * dpr / 2), Math.floor(h * dpr / 2));
  water.getRenderTarget().setSize(Math.floor(w * dpr * 0.6), Math.floor(h * dpr * 0.6));
}
addEventListener('resize', () => { resize(); wake.material.uniforms.uPx.value = innerHeight * dpr * 0.5 / Math.tan(camera.fov * Math.PI / 360); });

const keys = {};
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
let yawOff = 0, pitchOff = 0, drag = null;
canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (!drag) return; yawOff -= (e.clientX - drag[0]) * 0.005; pitchOff = Math.max(-0.25, Math.min(0.7, pitchOff + (e.clientY - drag[1]) * 0.003)); drag = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', () => { drag = null; });

const dcx = z => 0.36 * Math.cos(0.02 * z) + 0.376 * Math.cos(0.047 * z + 1);
const B = createBoat(cx(170), 170, Math.atan(dcx(170)));
const strokeS = createStroke(), flow = makeCurrent(cx, dcx, hw, bankD), hud = createHud(TUNE);
const wake = createWake(THREE, scene); hideInOcc.push(wake.points);
let shake = 0, wakeTimer = 0, tidePh = 0, steerS = 0;
let autoRow = location.hash.includes('auto');
{ const ab = document.getElementById('autoBtn'); ab.setAttribute('aria-pressed', autoRow); ab.addEventListener('click', () => { autoRow = !autoRow; ab.setAttribute('aria-pressed', autoRow); }); }
const bladeP = new THREE.Vector3(), tmpP = new THREE.Vector3();
const clock = new THREE.Clock();
const tmpH = new THREE.Vector3(), tmpD = new THREE.Vector3(), downV = new THREE.Vector3(0, -1, 0);
const camTarget = new THREE.Vector3(), camPos = new THREE.Vector3(), tmp = new THREE.Vector3(), fwdV = new THREE.Vector3();
let birdTimer = 2, tideTimer = 0;
function step() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  let fwd = keys.w || keys.arrowup, back = keys.s || keys.arrowdown, left = keys.a || keys.arrowleft, right = keys.d || keys.arrowright;
  if (autoRow) { // #auto in the address: the majhi rows himself and follows the channel (demo and testing)
    fwd = true; const ahead = B.z - 14 * Math.cos(B.psi), want = Math.atan2(-(cx(ahead) - B.x), -(ahead - B.z)); let e = want - B.psi; e = Math.atan2(Math.sin(e), Math.cos(e)); left = e > 0.06; right = e < -0.06; }
  // ---- stroke rhythm -> thrust pulses
  const so = stepStroke(strokeS, { fwd, back }, dt);
  for (const e of so.events) {
    if (e.type === 'catch') { Sound.stroke(e.q, e.dir); hud.pulse(e.q > 1); shake += e.q > 1 ? 0.05 : 0.02; B.catchT = 0.0; }
    else Sound.drip();
  }
  steerS += ((left ? 1 : 0) - (right ? 1 : 0) - steerS) * Math.min(1, dt * 6);
  // ---- tide and current
  tidePh = t * 0.035 - 1.2; const tide = 0.85 * Math.sin(tidePh);
  const W = flow(B.x, B.z, tidePh, t, TUNE.current);
  stepBoat(B, { thrust: so.shape * (so.shape > 0 ? TUNE.thrust : TUNE.backThrust), steer: steerS, stroking: strokeS.phase !== 'idle' }, W, dt);
  // ---- banks: the hull bumps off mud and roots
  { const d = bankD(B.x, B.z), lim = -1.25;
    if (d > lim) { const n = Math.sign(B.x - cx(B.z)), pen = d - lim; B.x -= n * pen; const vn = B.vx * n;
      if (vn > 0) { B.vx -= 1.35 * vn * n; B.r += -n * vn * 0.25 * Math.sign(Math.cos(B.psi)); B.vz *= 1 - 0.25 * Math.min(1, vn);
        if (vn > 0.15) { Sound.bump(vn); shake += Math.min(0.5, vn * 0.35); for (let k = 0; k < 10; k++) wake.emit(B.x + n * 1.0, tide + 0.1, B.z + (Math.random() - 0.5) * 3, -n * Math.random() * 0.8, 1 + Math.random() * 1.2, (Math.random() - 0.5), 1.4, 0.25, 1); } } } }
  if (B.z < -290 || B.z > 290) { B.z = Math.max(-290, Math.min(290, B.z)); B.vz *= -0.2; }
  if ((tideTimer -= dt) < 0) { tideTimer = 0.5; const rising = Math.cos(tidePh) > 0, lvl = tide > 0.45 ? 'high' : tide < -0.45 ? 'low' : 'mid'; document.getElementById('tide').textContent = `Tide ${lvl} · ${rising ? 'rising' : 'falling'}`; }
  if (rainLines.visible) { const cp = camera.position; for (let i = 0; i < RN; i++) { const sd = rainSeed[i], y = ((sd[1] - t * 24) % 30 + 30) % 30 - 2, x = cp.x + sd[0] - y * 0.12, z = cp.z + sd[2]; rainPos.set([x, y, z, x + 0.1, y + 0.8, z], i * 6); } rainGeo.attributes.position.needsUpdate = true; }
  water.position.y = tide; floatG.position.y = tide;
  const spd = boatSpeed(B);
  boat.position.set(B.x, tide + 0.2 + Math.sin(t * 1.3) * 0.035, B.z);
  boat.rotation.set(B.pitch + Math.sin(t * 0.9) * 0.015, B.psi, B.roll + Math.sin(t * 1.1) * 0.015, 'YXZ');
  // ---- majhi and haal follow the stroke
  const oar = boat.userData.oar;
  if (boat.userData.mixer) {
    const ud = boat.userData, p = strokeS.phase === 'idle' ? 0.25 + 0.03 * Math.sin(t * 0.8) : strokeS.p01;
    ud.mixer.setTime(p * ud.clipDur * 0.999);
    if (ud.hand) { boat.updateMatrixWorld(true); ud.hand.getWorldPosition(tmpH); boat.worldToLocal(tmpH);
      tmpD.set(0.62 - steerS * 0.35, 0.22, 3.0).sub(tmpH).normalize(); oar.position.copy(tmpH).addScaledVector(tmpD, -0.18); oar.quaternion.setFromUnitVectors(downV, tmpD); oar.scale.y = 0.85; }
  } else { oar.rotation.x = 0.35 + Math.sin(strokeS.p01 * 6.28) * 0.3; oar.rotation.z = 0.25; }
  // ---- wake, bow ripples, stroke splash
  oar.updateMatrixWorld(true); bladeP.set(0, -2.9, 0); oar.localToWorld(bladeP);
  for (const e of so.events) if (e.type === 'catch') for (let k = 0; k < 14 * e.q; k++) wake.emit(bladeP.x, tide + 0.05, bladeP.z, (Math.random() - 0.5) * 1.2, 1.2 + Math.random() * 1.6, (Math.random() - 0.5) * 1.2, 1.2, 0.12 + Math.random() * 0.1, 1);
  if (strokeS.phase === 'drive' && Math.random() < dt * 30) wake.emit(bladeP.x, tide, bladeP.z, (Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4, 2.5, 0.2, 0);
  if ((wakeTimer -= dt) < 0 && spd > 0.2) { wakeTimer = 0.07 + Math.random() * 0.05;
    const k = Math.min(1, spd / 2.4);
    for (const sd of [-1, 1]) {
      tmpP.set(sd * (0.45 + Math.random() * 0.25), 0, 3.3 + Math.random() * 0.4); boat.localToWorld(tmpP); tmpD.set(sd * 0.35 * spd, 0, 0).applyAxisAngle(downV, B.psi);
      if (Math.random() < 0.8) wake.emit(tmpP.x, tide, tmpP.z, -tmpD.x * (0.6 + Math.random() * 0.8), 0, -tmpD.z * (0.6 + Math.random() * 0.8), 3 + 2 * k * Math.random(), (0.07 + 0.1 * k) * (0.6 + Math.random() * 0.8), 0);
      tmpP.set(sd * 0.5, 0, -2.9); boat.localToWorld(tmpP); tmpD.set(sd * 0.7 * spd, 0, 0).applyAxisAngle(downV, B.psi);
      if (k > 0.35) wake.emit(tmpP.x, tide, tmpP.z, -tmpD.x, 0, -tmpD.z, 1.6, 0.12 * k, 0);
    } }
  wake.update(dt, tide, (x, z) => flow(x, z, tidePh, t, TUNE.current));
  Sound.rush(spd);
  { const fwdA = B.psi, ca = Math.atan2(-W.vx, -W.vz); hud.update(dt, { speed: spd, flow: W, relAngle: -(ca - fwdA), p01: strokeS.p01, phase: strokeS.phase, shallow: W.shallow }); }
  // hyacinth and leaves drift with the tide, so the current is visible
  floatG.children.forEach(o => { if (!o.userData.fl) return; const w = flow(o.position.x, o.position.z, tidePh, t, TUNE.current); o.position.x += w.vx * dt; o.position.z += w.vz * dt; if (Math.abs(o.position.z - B.z) > 120) { o.position.z = B.z - Math.sign(o.position.z - B.z) * 115; o.position.x = cx(o.position.z) + (Math.random() - 0.5) * hw(o.position.z) * 1.4; } });
  U.time.value = t; WU.time.value = t; WU.boat.value.copy(boat.position); WU.speed.value += (Math.min(1, spd / 3) - WU.speed.value) * dt * 2;
  if (flies.visible) { flyBase.forEach(([x, y, z, ph], i) => { flyPos[i * 3] = x + Math.sin(t * 0.7 + ph) * 0.7; flyPos[i * 3 + 1] = y + Math.sin(t * 1.1 + ph * 2) * 0.35; flyPos[i * 3 + 2] = z + Math.cos(t * 0.5 + ph) * 0.7; }); flyGeo.attributes.position.needsUpdate = true; flyMat.opacity = 0.55 + 0.45 * Math.sin(t * 2.7); }
  mists.forEach(m => { m.position.x += Math.sin(t * 0.05 + m.userData.p) * 0.01; });
  birds.forEach(b => { const u = b.userData, a = t * u.sp + u.ph, zc = B.z - 40 + u.off, xc = cx(zc); b.position.set(xc + Math.cos(a) * u.rad, u.h + Math.sin(t * 0.4 + u.ph) * 1.5, zc + Math.sin(a) * u.rad); b.rotation.set(0, -a, Math.sin(t * 0.4 + u.ph) * 0.15); const f = Math.sin(t * 6 + u.ph) * 0.55; u.l.rotation.z = f; u.r.rotation.z = -f; });
  if ((birdTimer -= dt * (Sound.birdRate || 0.4)) < 0) { birdTimer = 1 + Math.random() * 2.5; Sound.bird(); }
  if (!drag) yawOff *= 1 - 0.35 * dt;
  const a = B.psi + yawOff, dist = 10.5 + spd * 0.7; shake *= 1 - Math.min(1, dt * 5);
  camPos.set(B.x + Math.sin(a) * dist, tide + 3.7 + pitchOff * 8 + Math.sin(t * 0.5) * 0.08, B.z + Math.cos(a) * dist);
  { const cd = bankD(camPos.x, camPos.z); if (cd > -2.5) { const c0 = cx(camPos.z); camPos.x += Math.sign(c0 - camPos.x) * (cd + 2.5); } }
  camera.position.lerp(camPos, 1 - Math.exp(-3 * dt)); if (shake > 0.002) camera.position.add(tmp.set(Math.sin(t * 47) * shake, Math.sin(t * 61) * shake * 0.6, Math.cos(t * 53) * shake));
  camTarget.set(B.x - Math.sin(B.psi) * 8, tide + 1.9, B.z - Math.cos(B.psi) * 8);
  camera.lookAt(camTarget);
  sky.position.copy(camera.position);
  // sun, shadows
  sun.position.copy(boat.position).addScaledVector(sunDir, 120); sun.target.position.copy(boat.position); sun.target.updateMatrixWorld();
  camera.updateMatrixWorld(); U.sunView.value.copy(sunDir).transformDirection(camera.matrixWorldInverse);
  // occlusion pass for light shafts
  sunDisc.position.copy(camera.position).addScaledVector(sunDir, 900);
  tmp.copy(sunDisc.position).project(camera); rays.uniforms.sunPos.value.set((tmp.x + 1) / 2, (tmp.y + 1) / 2);
  camera.getWorldDirection(fwdV); const facing = Math.max(0, fwdV.dot(sunDir));
  const onScreen = 1 - Math.min(1, Math.max(0, Math.max(Math.abs(tmp.x), Math.abs(tmp.y)) - 1) * 1.5);
  rays.uniforms.strength.value = TIMES[state.time].rays * Math.pow(facing, 2) * (tmp.z < 1 ? onScreen : 0);
  if (rays.uniforms.strength.value > 0.01) {
    const vis = hideInOcc.map(o => o.visible); hideInOcc.forEach(o => o.visible = false);
    const mats = occSwap.map(([m, b]) => { const o = m.material; m.material = b; return o; });
    renderer.setRenderTarget(occRT); renderer.setClearColor(0x000000, 1); renderer.clear();
    renderer.autoClear = false; renderer.render(occScene, camera); renderer.clearDepth(); renderer.render(scene, camera); renderer.autoClear = true;
    renderer.setRenderTarget(null);
    occSwap.forEach(([m], i) => m.material = mats[i]); hideInOcc.forEach((o, i) => o.visible = vis[i]);
  }
  renderer.shadowMap.needsUpdate = true;
  grade.uniforms.time.value = t;
  composer.render(dt);
}

function start() {
  try { Object.assign(state, shot ? {} : JSON.parse(localStorage.getItem('majhi-v2') || '{}')); } catch (e) {}
  if (!(state.time in TIMES)) state.time = 'dusk';
  resize(); applyState();
  camera.position.set(B.x + Math.sin(B.psi) * 11, 4, B.z + Math.cos(B.psi) * 11); wake.material.uniforms.uPx.value = innerHeight * dpr * 0.5 / Math.tan(camera.fov * Math.PI / 360);
  document.getElementById('load').remove();
  if (shot) { document.getElementById('intro').remove(); document.getElementById('hint').remove(); }
  renderer.setAnimationLoop(step);
}
start();
}
