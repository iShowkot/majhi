const THREE=await import('three'),n='NAME',V=THREE.Vector3,wait=ms=>new Promise(r=>setTimeout(r,ms));
let R=null;for(let i=0;i<200&&!R;i++){R=castClone(n);if(!R){castReady(n);await wait(150)}}if(!R)return 'MISSING '+n;
for(let i=0;i<20&&!_castLod.get(R.geo0[0]);i++)await wait(100);
const g=R.g;if(g.parent)g.removeFromParent();g.position.set(0,g.position.y,0);
const M=R.meshes.filter(m=>m.isSkinnedMesh).map(m=>({m,G:_castLod.get(m.geometry)||m.geometry}));
const parts=[];for(const {m,G} of M){const S=m.skeleton.bones,si=G.attributes.skinIndex,sw=G.attributes.skinWeight,N=G.attributes.position.count,cls=new Uint8Array(N);
 const kind=S.map(b=>/LeftForeArm|LeftHand/.test(b.name)?1:/RightForeArm|RightHand/.test(b.name)?2:/(Left|Right)(Arm|Shoulder)$/.test(b.name)?3:0);
 for(let i=0;i<N;i++){const w=[0,0,0,0];for(const k of ['X','Y','Z','W'])w[kind[si['get'+k](i)]]+=sw['get'+k](i);const T=w[0]+w[1]+w[2]+w[3]||1;cls[i]=w[1]/T>.6?1:w[2]/T>.6?2:(w[0]/T>.6?0:3)}
 const I=G.index,tris=[];for(let i=0;i<I.count;i+=3){const a=I.getX(i),b=I.getX(i+1),c=I.getX(i+2);if(!cls[a]&&!cls[b]&&!cls[c])tris.push(a,b,c)}parts.push({m,G,N,cls,tris,P:new Float32Array(N*3)})}
const res={};
const measure=()=>{g.updateMatrixWorld(true);M.forEach(({m})=>m.skeleton.update());const v=new V();for(const p of parts){const g0=p.m.geometry;p.m.geometry=p.G;for(let i=0;i<p.N;i++){v.fromBufferAttribute(p.G.attributes.position,i);p.m.applyBoneTransform(i,v);v.applyMatrix4(p.m.matrixWorld);v.toArray(p.P,i*3)}p.m.geometry=g0}
 const out=[];for(const side of [1,2]){let tot=0,ins=0,dep=0;for(const q of parts){const st=Math.max(1,Math.ceil(q.N/9000));for(let i=0;i<q.N;i+=st){if(q.cls[i]!==side)continue;tot++;const x=q.P[i*3],y=q.P[i*3+1],z=q.P[i*3+2];let w=0,near=9;
  for(const p of parts){const P=p.P,T=p.tris;for(let t=0;t<T.length;t+=3){const a=T[t]*3,b=T[t+1]*3,c=T[t+2]*3,ax=P[a]-x,ay=P[a+1]-y,az=P[a+2]-z,bx=P[b]-x,by=P[b+1]-y,bz=P[b+2]-z,cx=P[c]-x,cy=P[c+1]-y,cz=P[c+2]-z,la=Math.sqrt(ax*ax+ay*ay+az*az),lb=Math.sqrt(bx*bx+by*by+bz*bz),lc=Math.sqrt(cx*cx+cy*cy+cz*cz);
   const det=ax*(by*cz-bz*cy)-ay*(bx*cz-bz*cx)+az*(bx*cy-by*cx);w+=2*Math.atan2(det,la*lb*lc+(ax*bx+ay*by+az*bz)*lc+(bx*cx+by*cy+bz*cz)*la+(cx*ax+cy*ay+cz*az)*lb);const d=Math.hypot(ax+bx+cx,ay+by+cy,az+bz+cz)/3;if(d<near)near=d}}
  if(w/12.566>.5){ins++;if(near>dep)dep=near}}}
 out.push([+(ins/Math.max(1,tot)*100).toFixed(0),+(dep*100).toFixed(1)])}return out};
for(const k of ['idle','talk','walking','running']){if(!R.A[k])continue;R.mix.stopAllAction();const a=R.A[k];a.reset().setEffectiveWeight(1).play();a.timeScale=1;R.cur=a;const D=a.getClip().duration;let w=[[0,0],[0,0]];for(let i=0;i<NT;i++){a.time=i/NT*D;if(R.clr)R.clr.last=-1e9;R.mix.update(0);const o=measure();for(const s of [0,1])if(o[s][0]>w[s][0])w[s]=o[s]}res[k]=w}
const i=_castAll.indexOf(R);if(i>=0)_castAll.splice(i,1);
return n+' '+JSON.stringify(res)+' '+parts.map(p=>p.N+'/'+p.tris.length/3);
