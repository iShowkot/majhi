import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';import http from 'http';import fs from 'fs';import path from 'path';
const T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.txt':'text/plain','.mp3':'audio/mpeg','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
export async function open(port,mission,tile,{w=960,h=540,root=process.env.ROOT||'/home/user/majhi',query=''}={}){
 http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(root,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}
  if(u==='/src/main.js'){d=d.toString().replace('  renderer.setAnimationLoop(loop);',`  window._t={B,keys,camera,scene,boat,get foot(){return foot},ashore:stepAshore,bankD,OX,OZ,set yo(v){yawOff=v},run(n,draw,ms=33){for(let i=0;i<n;i++){stepDt=ms/1000;noDraw=!(draw&&i===n-1);step()}}};`);}
  if(u==='/src/quests.js')d=d.toString().replace(/(function update\(dt, B, spd, env, res\) \{ const q = S\.q;)/,'$1 window._q = q;');
  if(u==='/src/mission.js')d=d.toString().replace('  function skip() {','  window._mi={get scn(){return scn},get moor(){return moor},castLive,castWant,skipShot(){if(scn)scn.t=1e3},get cam(){return camOut}};\n  function skip() {');
  r.writeHead(200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(port);
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const cx=await b.newContext({viewport:{width:w,height:h},...(query.includes('touch')?{hasTouch:true,isMobile:true}:{})}),pg=await cx.newPage();pg.on('pageerror',e=>console.log('PAGEERROR',e.message,(e.stack||'').split('\n').slice(1,3).join(' ')));pg.on('console',m=>{if((m.type()==='warning'||m.type()==='error')&&!/GPU stall|GL Driver/.test(m.text()))console.log(m.text())});
 await pg.addInitScript(([m,t])=>{localStorage.setItem('majhi-q2','2');localStorage.setItem('majhi-v2',JSON.stringify({time:t.time,sound:false,music:false}));if(!sessionStorage._d){sessionStorage._d=1;if(m)sessionStorage.setItem('majhi-mission',JSON.stringify(m));sessionStorage.setItem('majhi-tile',JSON.stringify(t))}},[mission,{ox:0,oz:0,x:0,z:0,psi:0,vx:0,vz:0,t:0,snd:false,auto:false,time:'noon',...tile}]);
 await pg.route(/cdn\.jsdelivr\.net\/npm\/three@[^/]+\/(.*)$/,async rt=>{const m=rt.request().url().match(/three@[^/]+\/(.*)$/);try{await rt.fulfill({body:fs.readFileSync('/tmp/st/node_modules/three/'+m[1]),contentType:'text/javascript'})}catch(e){await rt.abort()}});
 await pg.goto('http://localhost:'+port+'/'+query,{timeout:0,waitUntil:'commit'});await pg.waitForFunction(()=>window._t&&window.makeWalker&&window._mi,null,{timeout:500000,polling:500});
 return {b,pg,ev:(f,a)=>pg.evaluate(f,a),run:(n,d,ms)=>pg.evaluate(([n,d,ms])=>_t.run(n,d,ms),[n,d,ms]),shot:async f=>{await pg.screenshot({path:f,type:'jpeg',quality:85,timeout:300000})}};
}
export const quest=(id,step=0,x={})=>({stage:'quest',pots:0,cracked:0,t:0,q:{id,step,t:9,tg:0,pay:1000,hurt:0,seen:0,...x}});
