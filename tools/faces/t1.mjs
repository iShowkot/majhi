import {open} from './lib2.mjs';import fs from 'fs';const {p,end}=await open('f2.html');const n=process.argv[2]||'majhi',a=+(process.argv[3]||0),d=+(process.argv[4]||.95);console.log(JSON.stringify(await p.evaluate(n=>load(n),n)));
const L=[{},{aa:1},{e:1},{i:1},{o:1},{u:1},{press:1},{blink:1},{blink:.5},{browUp:1},{worry:1},{frown:1},{smile:1},{sad:1},{smile:.8,aa:.6,browUp:.6},{worry:1,sad:.7,o:.5}];
fs.writeFileSync(`t1_${n}.jpg`,Buffer.from((await p.evaluate(([L,a,d])=>sheet(L,480,4,{a,d,lab:L.map(o=>Object.keys(o).join('+')||'rest')}),[L,a,d])).split(',')[1],'base64'));await end();
