// node d.mjs PORT step x z psi [extraJSON] : opens the game and answers POST /ev (js body, async function), /shot?f=, /run
import {open,quest} from './lib.mjs';import http from 'http';
const [,,port,step,x,z,psi,ex='{}',w='960',h='540',query='']=process.argv,t0=Date.now();
const G=await open(+port,step==="menu"?null:quest(process.env.MIS||"harmad",+step,{bad:0,...JSON.parse(ex)}),{time:process.env.TIME||'night',x:+x,z:+z,psi:+psi},{w:+w,h:+h,query});
console.log('READY',((Date.now()-t0)/1000).toFixed(0)+'s');
http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',async()=>{try{const u=new URL(q.url,'http://x');if(u.pathname==='/shot'){await G.shot(u.searchParams.get('f'));r.end('ok')}else{const v=await G.pg.evaluate('(async()=>{'+b+'})()');r.end(typeof v==='string'?v:JSON.stringify(v))}}catch(e){r.end('ERR '+e.message.slice(0,900))}})}).listen(+port+1000);
