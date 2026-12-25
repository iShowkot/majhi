import {open} from './lib2.mjs';import fs from 'fs';const {p,end}=await open('f2.html');const D=(await import('/tmp/w/facedata.js?'+Math.random())).default,o={};const names=Object.keys(D);
for(const n of names){const r=await p.evaluate(n=>load(n),n);o[n]=r.k;if(r.fail)console.log('FAIL',n)}fs.writeFileSync('fc/kr.json',JSON.stringify(o));await end();console.log(names.length)
