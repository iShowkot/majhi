import {open} from './lib2.mjs';import fs from 'fs';const {p,end}=await open('faces.html');fs.mkdirSync('fc',{recursive:true});const J=fs.existsSync("fc/meta.json")?JSON.parse(fs.readFileSync("fc/meta.json")):{};
for(const f of (process.argv.length>2?process.argv.slice(2).map(x=>x+".b.glb"):fs.readdirSync("cast")).filter(f=>f.endsWith('.b.glb'))){const n=f.slice(0,-6);const r=await p.evaluate(n=>load(n),n);const c=[r.hp[0],r.hp[1]+.10];J[n]={c,half:.17,hp:r.hp};
fs.writeFileSync('fc/'+n+'.jpg',Buffer.from((await p.evaluate(a=>shot(...a),[c[0],c[1],.17,1020])).split(',')[1],'base64'));}
fs.writeFileSync('fc/meta.json',JSON.stringify(J));await end();
