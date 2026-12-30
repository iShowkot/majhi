// Late afternoon (Shawon, Dec 23, after Low Sun): the 'late' time of day. Dusk keeps its orange sunset.
// What makes it: a near-white sun instead of an orange one, cool blue shade against it, haze that lies low over the river and only glows
// around the sun, clouds with lit edges and grey bellies, broken sparkle on the water, and a quieter film grade.

export const lateTime = { gold: 1, top: '#4a6f9e', hor: '#cdbfa4', sun: [-0.22, 0.165, -0.97], sunC: '#ffcd8e', sunI: 5.6, hemiS: '#93abce', hemiG: '#75654a', hemiI: 2.8,
  fog: '#929aa2', fn: 60, ff: 420, mist: 0.1, rays: 0.4, flies: 0, exp: 0.97, chop: 0.6, mirror: 0.82, rain: 0 };

// Daylight for the missions of the day (Shawon, Dec 30, after the driving game Strada: "Build it for the daytime missions"). The same haze and grade with a white sun of mid-morning
// that stands to the side of the river, so one bank is lit, the other lies in cool shade, and leaves glow where the light comes through. `sun` is set for each mission in main.js (DAY).
export const dayTime = { gold: 1, top: '#4c80b8', hor: '#d6dcd8', sun: [0.6, 0.55, 0.6], sunC: '#fff0dc', sunI: 5.3, hemiS: '#bac4c8', hemiG: '#857459', hemiI: 2.6,
  fog: '#a3b0ba', fn: 60, ff: 420, mist: 0.08, rays: 0.6, flies: 0, exp: 1.02, chop: 0.8, mirror: 0.75, rain: 0, haze: 0.42, film: 0.5, sparks: 0.4, mud: [0.92, 0.87, 0.7] };

// shared by every material: kept by reference (a Float32Array is not copied when three.js clones a material's uniforms)
const gSun = { value: new Float32Array(4) }, gHaze = { value: new Float32Array(3) }, gCool = { value: new Float32Array(3) }, gMud = { value: new Float32Array(4) }; // gMud: how much of the river's own mud shows, and how strong the sun's sparks are (WebGL)
const HAZE = `
uniform vec4 gSun; uniform vec3 gHaze, gCool; // the sun's direction and how much of the look is on; haze towards the sun; haze everywhere else
vec3 hazeCol(vec3 d){float s=max(dot(d,gSun.xyz),0.);return mix(gCool,gHaze,s*s*s*.6+pow(s,24.)*.4)*(1.+pow(s,60.)*.35);}
float hazeAmt(vec3 rel,float eyeY){float L=length(rel),s=max(dot(rel/max(L,.01),gSun.xyz),0.),y=max(eyeY+rel.y*.5,0.);return (1.-exp(-max(L-6.,0.)*.0032*exp(-y*.07)*(1.+1.1*s*s*s*s)))*gSun.w;}
`;

export function goldenFog(THREE) {
  const C = THREE.ShaderChunk;
  for (const k in THREE.ShaderLib) { const u = THREE.ShaderLib[k].uniforms; if (u && u.fogColor) Object.assign(u, { gSun, gHaze, gCool }); }
  C.fog_pars_vertex = C.fog_pars_vertex.replace('varying float vFogDepth;', 'varying float vFogDepth;\n\tvarying vec3 vFogW;');
  C.fog_vertex = C.fog_vertex.replace('vFogDepth = - mvPosition.z;', 'vFogDepth = - mvPosition.z;\n\tvFogW = (vec4(mvPosition.xyz, 0.) * viewMatrix).xyz;');
  C.fog_pars_fragment = C.fog_pars_fragment.replace('varying float vFogDepth;', 'varying float vFogDepth;\n\tvarying vec3 vFogW;' + HAZE);
  C.fog_fragment = C.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', `
	if (gSun.w > 0.) { fogFactor = 1. - (1. - fogFactor) * (1. - hazeAmt(vFogW, cameraPosition.y)); gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeCol(normalize(vFogW)), fogFactor); }
	else gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );`);
}

const swap = (s, a, b) => { if (!s.includes(a)) { console.warn('golden: shader changed near', a.slice(0, 40)); return s; } return s.replace(a, () => b); };

export function goldenSky(m) { Object.assign(m.uniforms, { gSun, gHaze, gCool }); let f = m.fragmentShader;
  f = swap(f, 'void main(){', HAZE + 'void main(){');
  f = swap(f, 'vec3 c=mix(hor,top,pow(smoothstep(0.,.6,y),.7));', `if(gSun.w>0.){ // it returns before the usual sky, so no cloud is worked out twice
    vec3 S=gSun.xyz;float s2=s*s,up=max(y,0.);
    vec3 c=mix(hor,top,pow(smoothstep(0.,.55,y),.55));
    c=mix(c,gHaze,pow(s,6.)*.7);
    vec2 q=d.xz/(up+.14)*.85+vec2(time*.004,0.);float big=fbm(q*.55+3.),dn=fbm(q*1.6+vec2(0.,big*1.5))*.62+big*.5;
    vec2 to=normalize(S.xz)*.16/(up+.14)*.6;float lit=clamp((dn-(noise((q+to)*1.6+vec2(0.,big*1.5))*.31+noise((q+to)*3.25)*.16+.155+big*.5))*5.+.42,0.,1.); // thinner towards the sun = a lit edge
    float cov=smoothstep(.5,.66,dn)*smoothstep(.0,.1,y);
    vec3 belly=mix(top*.62+hor*.16,gHaze*.36+top*.1,s2*s2*.7),edge=mix(hor*1.25,gHaze*1.9,s2*s2);
    c=mix(c,mix(belly,edge,lit*lit),cov*.9);
    c=mix(hazeCol(d),c,smoothstep(-.02,.16,y));
    c+=sunC*(pow(s,3200.)*30.+pow(s,420.)*.9+pow(s,40.)*.1)*(1.-cov*.45);gl_FragColor=vec4(c,0.);return;
  }
  vec3 c=mix(hor,top,pow(smoothstep(0.,.6,y),.7));`); m.fragmentShader = f; m.needsUpdate = true; }

export function goldenWater(sh) { Object.assign(sh.uniforms, { gSun, gHaze, gCool, gMud }); let f = sh.fragmentShader;
  f = swap(f, 'void main(){vec2 p=vW.xz;', HAZE + 'uniform vec4 gMud;void main(){vec2 p=vW.xz;');
  // the sun on the river: a path of separate sparks, finer further away, instead of one smooth white patch
  f = swap(f, 'vec3 c=mix(base,refl,fr)+sunC*sp;', `if(gSun.w>0.){base*=gMud.xyz;vec3 r2=reflect(-v,normalize(vec3(n.x*1.5,1.,n.z*1.5)));float g=max(dot(normalize(vec3(r2.x,abs(r2.y),r2.z)),gSun.xyz),0.);
    vec2 w=p*vec2(2.1,2.6);float k1=noise(w+vec2(time*1.1,-time*.8)),k2=noise(w*2.7-vec2(time*1.7,time*1.2)),sk=smoothstep(.86,1.18,k1*.75+k2*.62)*smoothstep(5.,26.,wd);{float k3=noise(p*vec2(17.,21.)+vec2(time*2.1,-time*1.6));sk+=smoothstep(.93,1.2,k1*.45+k3*.8)*.55*(1.-smoothstep(10.,30.,wd));} // close by the sparks are small
    float az=max(dot(normalize(vec2(-v.x,-v.z)),normalize(gSun.xz)),0.),path=pow(az,90.)*smoothstep(.55,.05,v.y);
    sp=(pow(g,420.)*5.+pow(g,40.)*.1+path*(sk*7.+.1))*gMud.w;}
  vec3 c=mix(base,refl,fr)+sunC*sp;`);
  f = swap(f, 'gl_FragColor=vec4(mix(c,fogC,f),max(al,f));', `if(gSun.w>0.){vec3 rel=vW-cameraPosition;f=1.-(1.-f)*(1.-hazeAmt(rel,cameraPosition.y));gl_FragColor=vec4(mix(c,hazeCol(normalize(rel)),f),max(al,f));}else gl_FragColor=vec4(mix(c,fogC,f),max(al,f));`);
  sh.fragmentShader = f; }

export function goldenGrade(G) { G.uniforms.gold = { value: 0 }; let f = G.fragmentShader;
  f = swap(f, 'uniform float time,toe;', 'uniform float time,toe,gold;');
  f = swap(f, 'float v=smoothstep(1.05,.3,r*1.25);', `if(gold>0.){l=dot(c,vec3(.299,.587,.114));vec3 q=c-.018;q=mix(q,q*q*(3.-2.*q),.34);l=dot(q,vec3(.299,.587,.114));q=mix(vec3(l),q,.94);q+=mix(vec3(-.012,.0,.02),vec3(.018,.008,-.016),smoothstep(.12,.7,l));c=mix(c,q,gold);}
  float v=smoothstep(1.05,.3,r*1.25);`);
  G.fragmentShader = f; }

// called by applyTime with the look that is now on
export function goldenSet(THREE, t, sunDir, grade) { const k = t.gold || 0; gSun.value.set([sunDir.x, sunDir.y, sunDir.z, t.haze ?? k]); // haze: less of it on a clear day
  const a = new THREE.Color(t.sunC), b = new THREE.Color(t.fog); gHaze.value.set([a.r * .78, a.g * .73, a.b * .78]); gCool.value.set([b.r, b.g, b.b]); gMud.value.set(t.mud || [.62, .62, .62]); gMud.value[3] = t.sparks ?? 1; if (grade) grade.uniforms.gold.value = k * (t.film ?? 1); }
export const goldenU = { gSun, gHaze, gCool };
