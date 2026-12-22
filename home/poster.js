// The living poster. One still picture per framing (phone, tall, wide) and time (day, night); this moves what should move:
// the water, the gamchha, floating clouds by day, twinkling stars and wandering fireflies by night.
{
const root = document.documentElement, hero = document.getElementById('hero'), still = document.getElementById('still'), btn = document.getElementById('sky');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv = document.getElementById('gl'), fc = document.getElementById('fly'), f2 = fc.getContext('2d');
const gl = cv.getContext('webgl', { alpha: false, antialias: false });
// pos: which part stays in view when the picture is cropped. neck: where the gamchha is tied. hor: the waterline. disc: sun or moon.
// near, far: how many picture widths each cloud strip spans. lead: where the biggest cloud stands when the page opens. lamp: the lantern on the deck, and how far its glow reaches.
const SET = {
  wide: { pos: [.62, 1], neck: [.765, .70], hor: .592, near: 2.0, far: 1.5, lead: .8, lamp: [.703, .944, .10] },
  tall: { pos: [.5, 1], neck: [.735, .725], hor: .615, near: 3.6, far: 2.4, lead: .76, lamp: [.62, .915, .2] },
  phone: { pos: [.5, 1], neck: [.64, .74], hor: .605, near: 5, far: 3, lead: .98, lamp: [.522, .857, .24] }
};
let frame = '', sky = root.dataset.sky, forced = false, ready = false, token = 0, W = 1, H = 1, size = [1, 1], sc = [1, 1], of = [0, 0], U = {}, T = {}, visible = true;
const pick = () => { const a = hero.clientWidth / hero.clientHeight; return a < .6 ? 'phone' : a < 1.05 ? 'tall' : 'wide'; };
const byClock = () => { const h = new Date().getHours(); return h >= 6 && h < 18 ? 'day' : 'night'; };

if (gl) {
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D img,msk,cn,cf;
  uniform float lead,t,asp,hor,night,near,far;uniform vec2 sc,of,neck;
  float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  // one strip of clouds: w = picture widths it spans, r = its height / width, base = where its foot sits
  vec4 strip(sampler2D s,vec2 u,float w,float r,float base,float x){vec2 q=vec2((u.x+x)/w,1.-(base-u.y)/(w*asp*r));vec4 c=texture2D(s,vec2(fract(q.x),clamp(q.y,0.,1.)));return c*step(0.,q.y)*step(q.y,1.);}
  vec4 clouds(vec2 u){
    vec4 a=strip(cf,u,far,.0732,hor-.030,t*.0032),b=strip(cn,u,near,.0732,hor-.02,t*.0085+.417*near-lead);
    return b+a*(1.-b.a);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
  float wisp(vec2 u){vec2 p=vec2(u.x*asp*2.6+t*.016,u.y*9.);p.y+=.7*vn(p*vec2(.8,.4)+4.);float n=.5*vn(p)+.26*vn(p*vec2(2.1,2.4)+3.)+.14*vn(p*vec2(4.3,5.1)+9.+t*.01)+.1*vn(p*vec2(9.,11.));return smoothstep(.52,.86,n)*smoothstep(.0,.10,u.y)*smoothstep(hor-.10,hor-.30,u.y);}
  void main(){
    vec2 u=v*sc+of;vec3 m=texture2D(msk,u).rgb;
    float d=clamp((u.y-hor)/(1.-hor),0.,1.);
    float ph=9./(d+.09);
    vec2 w=vec2(sin(ph*2.3-t*1.5+sin(u.x*17.*asp+t*.4)*1.3)+.5*sin(ph*4.1+u.x*31.*asp+t*1.1),0.)*(.0007+.0022*d)*m.b*smoothstep(0.,.02,d);
    w*=texture2D(msk,u+w).b*texture2D(msk,u-w).b; // keeps the boat's edges still
    float r=distance(u*vec2(asp,1.),neck*vec2(asp,1.));
    float a=smoothstep(.03,.34,r)*smoothstep(.05,.7,m.r);
    vec2 s=vec2(.25,1.)*sin(r*24.-t*3.)*a*.0065;
    vec3 c=texture2D(img,u+w+s).rgb;
    vec3 tint=mix(vec3(1.),vec3(.27,.38,.56),night);
    if(night>.5){ // stars, behind the clouds
      vec2 g=u*vec2(asp,1.)*46.,i=floor(g);float h=hash(i);vec2 o=vec2(hash(i+7.1),hash(i+3.7))*.7+.15;
      float st=smoothstep(.075*(.4+h),.0,length(fract(g)-o))*step(.80,h)*(.55+.45*sin(t*(1.+3.*hash(i+1.3))+h*90.));
      c+=vec3(.85,.93,1.)*st*m.g*smoothstep(hor-.04,.0,u.y)*step(dot(c,vec3(.333)),.62);}
    if(m.g>.01){float z=wisp(u)*m.g*mix(.62,.20,night);c=mix(c,mix(vec3(1.,.97,.93),vec3(.55,.68,.85),night),z);vec4 k=clouds(u);float f=m.g*mix(1.,.6,night);c=c*(1.-k.a*f)+k.rgb*tint*f;}
    if(m.b>.01){vec2 q=vec2(u.x+w.x*2.5,hor-(u.y-hor)*1.02);vec4 k=clouds(q);float f=m.b*texture2D(msk,q).g*.45*(1.-.6*d)*mix(1.,.5,night);c=c*(1.-k.a*f)+k.rgb*tint*f;}
    gl_FragColor=vec4(c,1.);}`;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
  const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  for (const k of ['img', 'msk', 'cn', 'cf', 't', 'asp', 'hor', 'night', 'near', 'far', 'lead', 'sc', 'of', 'neck']) U[k] = gl.getUniformLocation(P, k);
  ['img', 'msk', 'cn', 'cf'].forEach((k, i) => gl.uniform1i(U[k], i));
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; cv.classList.remove('on'); });
}
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
// through a blob, so WebGL may read the picture even where the page runs in a sandboxed frame
const DIR = document.currentScript ? new URL('.', document.currentScript.src).href : 'home/';
const image = src => fetch(src = DIR + src).then(r => { if (!r.ok) throw r.status; return r.blob(); }).then(b => load(URL.createObjectURL(b))).catch(() => load(src));
function upload(unit, i, alpha) {
  if (T[unit]) gl.deleteTexture(T[unit]);
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, T[unit] = gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!alpha); const f = alpha ? gl.RGBA : gl.RGB;
  gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, i);
  for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
}
const strips = gl && Promise.all([image('clouds-near.webp'), image('clouds-far.webp')]).then(([n, f]) => { upload(2, n, true); upload(3, f, true); });

function show() { // the right picture for this screen and this hour
  const k = pick(); if (k === frame && root.dataset.sky === sky && token) return;
  const my = ++token, name = k + '-' + sky; ready = false; cv.classList.remove('on');
  image(name + '.jpg').then(async i => {
    if (my !== token) return;
    frame = k; root.dataset.sky = sky; size = [i.width, i.height]; if (!still.src.endsWith(name + '.jpg')) still.src = i.src; label(); fit();
    if (!gl) return;
    const m = await image(name + '-mask.png'); await strips; if (my !== token) return;
    upload(0, i); upload(1, m); const s = SET[k];
    gl.uniform2fv(U.neck, s.neck); gl.uniform1f(U.hor, s.hor); gl.uniform1f(U.near, s.near); gl.uniform1f(U.far, s.far); gl.uniform1f(U.lead, s.lead);
    gl.uniform1f(U.asp, i.width / i.height); gl.uniform1f(U.night, sky === 'night' ? 1 : 0); fit(); ready = true; draw(calm ? 20000 : performance.now()); cv.classList.add('on');
  }).catch(() => { });
}
function fit() {
  const d = Math.min(devicePixelRatio || 1, 1.75), pos = (SET[frame] || SET.wide).pos; W = hero.clientWidth; H = hero.clientHeight;
  for (const c of [cv, fc]) { c.width = Math.round(W * d); c.height = Math.round(H * d); } f2.setTransform(d, 0, 0, d, 0, 0);
  const a = W / H, b = size[0] / size[1]; sc = a > b ? [1, b / a] : [a / b, 1]; of = [(1 - sc[0]) * pos[0], (1 - sc[1]) * pos[1]];
  still.style.objectPosition = pos.map(x => x * 100 + '%').join(' ');
  if (gl) { gl.viewport(0, 0, cv.width, cv.height); gl.uniform2fv(U.sc, sc); gl.uniform2fv(U.of, of); }
}
function label() { btn.textContent = sky === 'day' ? 'See it at night' : 'See it by day'; }

// Fireflies: each wanders on its own path, blinks in its own time, and shows in the water below it. They shy from the pointer.
const spot = document.createElement('canvas'); spot.width = spot.height = 64;
{ const c = spot.getContext('2d'), r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,225,1)'); r.addColorStop(.1, 'rgba(255,236,130,.95)'); r.addColorStop(.3, 'rgba(250,210,80,.30)'); r.addColorStop(1, 'rgba(235,190,60,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); }
const flame = document.createElement('canvas'); flame.width = flame.height = 128;
{ const c = flame.getContext('2d'), r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,130,.95)'); r.addColorStop(.12, 'rgba(255,170,70,.5)'); r.addColorStop(.45, 'rgba(255,130,40,.14)'); r.addColorStop(1, 'rgba(255,110,30,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); }
const R = Math.random, flies = Array.from({ length: 84 }, (_, i) => {
  const near = i % 4 === 0, side = i % 2; // most gather along the two banks, some come close to the boat
  return { x: near ? R() : side ? R() * .36 : 1 - R() * .3, y: near ? .52 + R() * .34 : .50 + R() * .15, z: near ? .8 + R() * .9 : .28 + R() * .5, a: R() * 7, b: R() * 7, v: .5 + R() * .9, dx: 0, dy: 0 };
});
let px = -1e4, py = -1e4;
hero.addEventListener('pointermove', e => { const b = hero.getBoundingClientRect(); px = e.clientX - b.left; py = e.clientY - b.top; });
hero.addEventListener('pointerleave', () => { px = py = -1e4; });
function swarm(t) {
  f2.clearRect(0, 0, W, H); if (root.dataset.sky !== 'night') return;
  const hor = (SET[frame] || SET.wide).hor, k = Math.max(9, Math.min(W, H * 1.6) / 54); f2.globalCompositeOperation = 'lighter';
  const L = (SET[frame] || SET.wide).lamp, lr = L[2] / sc[0] * W * (1 + .05 * Math.sin(t * 9) * Math.sin(t * 5.3)), lx = (L[0] - of[0]) / sc[0] * W, ly = (L[1] - of[1]) / sc[1] * H;
  f2.globalAlpha = .5 + .07 * Math.sin(t * 7.1) * Math.sin(t * 3.7); f2.drawImage(flame, lx - lr, ly - lr, lr * 2, lr * 2);
  for (const o of flies) {
    const s = t * o.v, roam = .025 + .045 * o.z;
    const ix = o.x + roam * (Math.sin(s * .37 + o.a) + .5 * Math.sin(s * .83 + o.b) + .22 * Math.sin(s * 2.1 + o.a * 3));
    const iy = o.y + roam * .8 * (Math.sin(s * .41 + o.b) + .45 * Math.sin(s * 1.07 + o.a * 2) + .2 * Math.sin(s * 2.7 + o.b * 2));
    let x = (ix - of[0]) / sc[0] * W, y = (iy - of[1]) / sc[1] * H;
    const ex = x + o.dx - px, ey = y + o.dy - py, e = Math.hypot(ex, ey) || 1, push = Math.max(0, 1 - e / 110) * 7;
    o.dx = (o.dx + ex / e * push) * .965; o.dy = (o.dy + ey / e * push) * .965; x += o.dx; y += o.dy;
    if (x < -40 || x > W + 40) continue;
    const glow = Math.pow(.5 + .5 * Math.sin(s * 1.5 + o.a * 4), 1.7), r = k * o.z * (.75 + .25 * glow);
    f2.globalAlpha = .1 + .9 * glow; f2.drawImage(spot, x - r, y - r, r * 2, r * 2);
    const yr = ((Math.max(iy, hor) + .045 + .08 * o.z) - of[1]) / sc[1] * H; f2.globalAlpha = glow * .2; f2.drawImage(spot, x - r * .35 + Math.sin(t * 3 + o.a) * 1.5, yr, r * .7, r * 2.6);
  }
  f2.globalAlpha = 1;
}
function draw(ms) { const t = ms / 1000; if (gl && ready) { gl.uniform1f(U.t, t); gl.drawArrays(gl.TRIANGLES, 0, 3); } swarm(t); }
function loop(ms) { if (visible) draw(ms); requestAnimationFrame(loop); }

new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; }).observe(hero);
addEventListener('resize', () => { fit(); show(); if (calm) draw(20000); });
btn.addEventListener('click', () => { forced = true; sky = sky === 'day' ? 'night' : 'day'; show(); });
setInterval(() => { if (!forced && byClock() !== sky) { sky = byClock(); show(); } }, 60000); // dusk falls while the page is open
label(); show(); if (!calm) requestAnimationFrame(loop);
}
