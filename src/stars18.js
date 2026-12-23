// Mission 18: a sky one can steer by. The Plough and the pole star stand in the sky and, once more, in the river.
// The two pictures are drawn apart: the sky's can be turned round by the mission (stA.y), the river's is always the true one.
// Real places: declination and right ascension of the seven stars, seen from 22 degrees north at about two on a December night.
const RAD = Math.PI / 180, LAT = 24 * RAD, LST = 122; // the pole star stands 24 degrees high, a little above the trees
const PLOUGH = [[206.9, 49.3, 1], [201, 54.9, 0.95], [193.5, 56, 1.1], [183.9, 57, 0.72], [178.5, 53.7, 0.92], [165.5, 56.4, 0.95], [165.9, 61.75, 1.15]];
// x east, y up, z south, as in the game
const dirOf = (ra, de) => { const H = (LST - ra) * RAD, d = de * RAD, e = -Math.cos(d) * Math.sin(H), n = Math.sin(d) * Math.cos(LAT) - Math.cos(d) * Math.cos(H) * Math.sin(LAT), u = Math.sin(d) * Math.sin(LAT) + Math.cos(d) * Math.cos(H) * Math.cos(LAT); return [e, u, -n]; };
export const POLE = [0, Math.sin(LAT), -Math.cos(LAT)];
export function makeStars(THREE) {
  const V = a => new THREE.Vector3(...a), D = [...PLOUGH.map(([r, d]) => V(dirOf(r, d))), V(POLE)], C = D.reduce((s, d) => s.add(d), new THREE.Vector3()).normalize(), Ux = new THREE.Vector3().crossVectors(C, V([0, 1, 0])).normalize(), Vy = new THREE.Vector3().crossVectors(Ux, C);
  const S = D.map((d, i) => V([d.dot(Ux) / d.dot(C), d.dot(Vy) / d.dot(C), i < 7 ? PLOUGH[i][2] : 1.7]));
  return () => ({ stT: { value: 0 }, stA: { value: new THREE.Vector4(0, 0, 0, 0) }, stS: { value: S }, stC: { value: C }, stU: { value: Ux }, stV: { value: Vy } }); // stA: strength, turned by (radians, eastward), the thin lines between the stars, how clear the sky is. stT: how much lower the false sky hangs, so that its pole star is in the picture while he rows
}
const GL = `
uniform vec4 stA; uniform float stT; uniform vec3 stS[8],stC,stU,stV;
float stSeg(vec2 p,vec2 a,vec2 b){vec2 q=b-a;float h=clamp(dot(p-a,q)/dot(q,q),.09,.91);return length(p-a-q*h);}
vec3 stars18(vec3 d,float turn,float lines,float soft){float ca=cos(turn),sa=sin(turn);d=vec3(d.x*ca+d.z*sa,d.y,d.z*ca-d.x*sa);float w=dot(d,stC);vec3 o=vec3(0.);
  if(w>.45){vec2 p=vec2(dot(d,stU),dot(d,stV))/w;float k=1./soft;for(int i=0;i<8;i++){vec2 q=p-stS[i].xy;float r2=dot(q,q)*k*k,m=stS[i].z;o+=vec3(.86,.92,1.)*m*(exp(-r2*90000.)*2.6+exp(-r2*9000.)*.34+(i==7?exp(-r2*900.)*.13:0.));}
    if(lines>0.){float l=9.;for(int i=0;i<6;i++)l=min(l,stSeg(p,stS[i].xy,stS[i+1].xy));l=min(l,stSeg(p,stS[6].xy,stS[3].xy));o+=vec3(.62,.76,1.)*lines*.34*smoothstep(.0036*soft,.0006,l);
      vec2 a=stS[6].xy,q=stS[7].xy-a;float h=dot(p-a,q)/dot(q,q),dl=length(p-a-q*clamp(h,.06,.94));o+=vec3(.62,.76,1.)*lines*.3*smoothstep(.004*soft,.0012,dl)*step(.42,fract(h*13.));}}
  return o;}`;
const swap = (s, a, b) => { if (!s.includes(a)) { console.warn('stars18: shader changed near', a.slice(0, 40)); return s; } return s.replace(a, () => b); };
export function starSky(m, U) { Object.assign(m.uniforms, U); let f = m.fragmentShader;
  f = swap(f, 'void main(){', GL + '\nvoid main(){');
  f = swap(f, 'float cm=smoothstep(.42,.72,cl)*smoothstep(.015,.22,y);', 'float cm=smoothstep(.42,.72,cl)*smoothstep(.015,.22,y)*(1.-.9*stA.w);');
  f = swap(f, 'vec2 sp=vec2(atan(d.z,d.x)*95.,', 'vec2 sp=vec2((atan(d.z,d.x)-stA.y)*95.,'); f = swap(f, 'step(.93,sh)', 'step(.93-.1*stA.x,sh)');
  f = swap(f, 'c=mix(c,mc*2.2,disc*(1.-cm*.75));', 'if(stA.x>0.)c+=stars18(stT>0.?vec3(d.x,0.,d.z)/max(1e-4,length(d.xz))*cos(asin(clamp(d.y,-1.,1.))+stT)+vec3(0.,sin(asin(clamp(d.y,-1.,1.))+stT),0.):d,stA.y,stA.z,1.)*stA.x*(1.-cm)*smoothstep(.03,.12,y);\n    c=mix(c,mc*2.2,disc*(1.-cm*.75));');
  m.fragmentShader = f; }
// in the river: worked out from the ripple under each pixel, so a stroke of the oar breaks the picture and stillness mends it. Trees that stand in the mirror hide the stars behind them
export function starWater(sh, U) { Object.assign(sh.uniforms, U); let f = sh.fragmentShader; f = swap(f, 'void main(){', GL + '\nvoid main(){');
  f = swap(f, 'float foam=smoothstep(.55,1.,abs(wake))*.25;', `if(stA.x>0.){vec3 r3=reflect(-v,n);float open=1.-smoothstep(.12,.6,texture2DProj(tDiffuse,rp).a);c+=(stars18(r3,0.,stA.z*.55,1.12)*1.05)*stA.x*mix(.5,1.,open)*smoothstep(.05,.16,r3.y);
    vec2 sp=vec2(atan(r3.z,r3.x)*70.,asin(clamp(r3.y,-1.,1.))*70.),si=floor(sp);float sr=hash(si+5.);c+=vec3(.7,.8,1.)*step(.9,sr)*smoothstep(.2,.03,length(fract(sp)-.5))*(sr-.86)*4.*stA.x*stA.w*open*smoothstep(.1,.35,r3.y);}
  float foam=smoothstep(.55,1.,abs(wake))*.25;`);
  sh.fragmentShader = f; }
