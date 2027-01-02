// The test player's keys become real fingers: every key it would press is done on the thumb stick or a chalk button, and a key without one is reported.
(()=>{const real=_t.keys,want={},E=id=>document.querySelector('#tBtns [data-a="'+id+'"]'),on=b=>b&&!b.hidden&&getComputedStyle(b).display!=='none'&&b.getBoundingClientRect().width>0;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),no=window.__noTouch={},miss=k=>{no[k]=(no[k]||0)+1};let down=false,pos=[0,0],held=false;window.__touched={stick:0,hold:0,tap:{}};
const fire=(type,x,y)=>{const z=document.getElementById('tZone'),t=new Touch({identifier:7,target:z,clientX:x,clientY:y}),L=type==='touchend'?[]:[t];z.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:L,targetTouches:L,changedTouches:[t]}))};
const ptr=(b,type)=>{const r=b.getBoundingClientRect();b.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:9,pointerType:'touch',clientX:r.left+r.width/2,clientY:r.top+r.height/2}))};
const stick=(a,m)=>{const r=document.getElementById('tZone').getBoundingClientRect();const c=[r.left+Math.min(110,r.width/2),r.bottom-Math.min(110,r.height/2)];if(!down){fire('touchstart',...c);down=true;__touched.stick++}pos=[c[0]-Math.sin(a)*54*m,c[1]-Math.cos(a)*54*m];fire('touchmove',...pos)};
const flush=()=>{const k=want,f=_t.foot;if(_mi.scn||document.body.classList.contains('cine')){if(down){fire('touchend',...pos);down=false}if(held){held=false}return}
 if(f){const t=(k.a?1:0)-(k.d?1:0);if(k.w||t||k.s){if(window.__aimed||(window._q&&_q.id==="tigervil"&&_q.step===5)){stick(Math.atan2(t,k.w?1:k.s?-1:0.0001),t&&!k.w&&!k.s?.75:1)}else{const yaw=f.yaw+t*.35+(k.s?Math.PI:0);stick(wrap(yaw-f.yaw-_t.yo),k.w||k.s?(k.shift?1.3:1):.3)}}else if(down){fire('touchend',...pos);down=false}}
 else{const x=(k.a?-1:0)+(k.d?1:0),y=(k.w?-1:0)+(k.s?1:0);if(x||y)stick(Math.atan2(-x,-y),1);else if(down){fire('touchend',...pos);down=false}}
 const b=E('bail');if(k.e&&!held){if(on(b)){ptr(b,'pointerdown');held=true;__touched.hold++}else miss('hold')}else if(!k.e&&held){ptr(b,'pointerup');held=false}};
const P=new Proxy(real,{set(o,k,v){if(['w','a','s','d','e','shift'].includes(k)){want[k]=!!v;return true}o[k]=v;return true},get(o,k){return ['w','a','s','d','e','shift'].includes(k)?!!want[k]:o[k]}});
Object.defineProperty(_t,'keys',{value:P,configurable:true});const run=_t.run;let late=0;_t.run=(n,d,ms)=>{flush();const r=run(n,d,ms);if(late&&--late===0)ptr(E('bail'),'pointerup');return r};
const MAP={h:'shout',f:'foot',l:'lamp',shift:'engine',' ':'bail'},send=window.dispatchEvent.bind(window);
window.dispatchEvent=ev=>{if(ev instanceof KeyboardEvent&&/^key/.test(ev.type)){const k=(ev.key||'').toLowerCase(),a=MAP[k],b=a&&E(a);if(!a){miss('key '+k);return send(ev)}if(ev.type==='keydown'){if(on(b)){ptr(b,'pointerdown');__touched.tap[a]=(__touched.tap[a]||0)+1}else miss(a)}else if(b){if(k===' ')late=2;else ptr(b,'pointerup')}return true}return send(ev)};
})();
