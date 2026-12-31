// Honey on the glass (Dec 31, for potbreak.js): thick amber that lands on the edges of the view, gathers into heavy drops and runs down, then thins away.
// Its own small canvas under the HUD, drawn only while there is honey; one shape for all of it, so drops that touch flow together. The middle of the view stays clear.
const N = 12, DOTS = 16, rnd = (a, b) => a + Math.random() * (b - a), cl = v => Math.max(0, Math.min(1, v)), ease = u => 1 - Math.pow(1 - cl(u), 3);
const FS = `precision highp float;uniform vec2 R;uniform float A,uB;uniform vec4 P[${N}];uniform vec3 Q[${N}];uniform vec3 D[${DOTS}];
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float sm(float a,float b,float k){float t=max(k-abs(a-b),0.)/k;return min(a,b)-t*t*k*.25;}
float cone(vec2 p,float l,float a,float b){float t=clamp(p.y/max(l,1e-4),0.,1.);return length(p-vec2(0.,l*t))-mix(a,b,t*t);}
float field(vec2 p){float w=n(p*9.)-.5,v=n(p*4.+7.)-.5;vec2 q=p+vec2(w*.022+v*.03,v*.018);float d=9.;
  for(int i=0;i<${N};i++){vec4 s=P[i];if(s.z<=0.)continue;vec2 e=(q-s.xy)*vec2(1.,Q[i].z);d=sm(d,length(e)-s.z,.05);d=sm(d,cone(q-s.xy,s.w,s.z*.42,Q[i].x),.03);d=sm(d,length((q-s.xy-vec2(0.,s.w))*vec2(1.12,.82))-Q[i].y,.024);}
  for(int i=0;i<${DOTS};i++)if(D[i].z>0.)d=sm(d,length(p-D[i].xy)-D[i].z,.012);return d;}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R.y;if(p.x>.4&&p.x<R.x/R.y-.4&&p.y>.2){gl_FragColor=vec4(0.);return;}float d=field(p);if(d>.004||A<=0.){gl_FragColor=vec4(0.);return;}
  float e=.0028;vec2 g=vec2(field(p+vec2(e,0.))-d,field(p+vec2(0.,e))-d)/e;float t=clamp(-d/.034,0.,1.),dome=sqrt(1.-(1.-t)*(1.-t));vec3 N3=normalize(vec3(g*(1.-t)*1.5,.35+dome));
  vec3 L=normalize(vec3(-.45,-.75,.62));float sp=pow(max(dot(reflect(vec3(0.,0.,-1.),N3),L),0.),38.),thru=pow(max(dot(N3.xy,vec2(.4,.8)),0.),1.6)*(1.-t*.5);
  vec3 thin=vec3(.93,.56,.10),deep=vec3(.46,.17,.012),c=mix(thin,deep,smoothstep(.15,1.,dome)*.8);c*=.72+.38*n(p*vec2(16.,5.));c+=vec3(1.,.62,.16)*thru*.75;c*=mix(.42,1.,smoothstep(0.,.16,t));c*=uB;c+=vec3(1.,.93,.78)*sp*(.55+.45*uB);
  float a=smoothstep(.003,-.003,d)*mix(.66,.94,dome)*A;gl_FragColor=vec4(min(c,1.)*a,a);}`;
export function createHoneyGlass() {
  let cv = null, gl = null, U = null, dead = false, S = null, t = 0;
  const P = new Float32Array(N * 4), Q = new Float32Array(N * 3), D = new Float32Array(DOTS * 3);
  function build() { if (cv || dead) return; cv = document.createElement('canvas'); cv.id = 'honeyfx'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;display:none'; const o = document.getElementById('obj'); o.parentNode.insertBefore(cv, o);
    try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) || 'link'); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); U = {}; for (const n of ['R', 'A', 'uB', 'P', 'Q', 'D']) U[n] = gl.getUniformLocation(pr, n);
      cv.addEventListener('webglcontextlost', () => { dead = true; S = null; cv.style.display = 'none'; }); } catch (e) { console.warn('honey on the glass', e.message); dead = true; } }
  // light: how bright the scene is, 0.35 (night) to 1 (noon)
  function go(light) { build(); if (dead) return; const W = innerWidth / innerHeight, side = Math.random() < 0.5 ? 0 : 1; t = 0; S = { light, d: [], dots: [] };
    // two heavy splashes on one side, one on the other, smaller ones round them and along the top; units are the height of the view
    const add = (x, y, r, run, at) => S.d.push({ x, y, r, run, at, sq: rnd(0.8, 1.25), v: rnd(0.55, 0.95) }), X = (sd, v) => sd ? W - v : v;
    add(X(side, rnd(0, 0.03)), rnd(0.24, 0.34), 0.095, rnd(0.2, 0.3), 0.2); add(X(side, rnd(0.05, 0.09)), rnd(0.5, 0.6), 0.06, rnd(0.12, 0.2), 0.27); add(X(1 - side, rnd(-0.01, 0.03)), rnd(0.36, 0.5), 0.08, rnd(0.18, 0.28), 0.25);
    for (let i = 0; i < 5; i++) { const sd = i % 2 ? side : 1 - side; add(X(sd, rnd(0.01, 0.13)), rnd(0.2, 0.68), rnd(0.014, 0.03), rnd(0.05, 0.16), rnd(0.2, 0.4)); }
    for (let i = 0; i < 4; i++) add(W * (i < 2 ? rnd(0.24, 0.32) : rnd(0.7, 0.8)), rnd(-0.03, 0), rnd(0.025, 0.045), rnd(0.03, 0.1), rnd(0.25, 0.4));
    for (let i = 0; i < DOTS; i++) { const q = S.d[i % 3], a = rnd(0, 6.283), l = q.r * rnd(1.25, 2.3); S.dots.push([q.x + Math.cos(a) * l * 1.2, q.y + Math.sin(a) * l, rnd(0.003, 0.0095), q.at + 0.03]); }
    cv.style.display = ''; }
  function tick(dt) { if (!S) return; t += dt; const A = 1 - cl((t - 2.3) / 1.5); if (A <= 0) { S = null; cv.style.display = 'none'; return; }
    const k = Math.min(1, 900 / innerHeight) * (document.body.classList.contains('touch') ? 0.8 : 1), w = Math.round(innerWidth * k), h = Math.round(innerHeight * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    for (let i = 0; i < N; i++) { const q = S.d[i], a = t - q.at, on = a > 0 ? ease(a / 0.1) : 0, thin = 1 - 0.3 * cl(a / 3), l = a > 0 ? q.run * (1 - Math.exp(-Math.max(0, a - 0.12) * q.v)) : 0, hang = cl(l / 0.05); P.set([q.x, q.y, q.r * on * thin, l], i * 4); Q.set([q.r * 0.2 * on + 0.003, (q.r * 0.24 + 0.007) * on * hang, q.sq], i * 3); }
    S.dots.forEach((q, i) => D.set([q[0], q[1], t > q[3] ? q[2] : 0], i * 3));
    gl.uniform2f(U.R, w, h); gl.uniform1f(U.A, A); gl.uniform1f(U.uB, S.light); gl.uniform4fv(U.P, P); gl.uniform3fv(U.Q, Q); gl.uniform3fv(U.D, D); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  return { build, go, tick, clear() { S = null; if (cv) cv.style.display = 'none'; } };
}
