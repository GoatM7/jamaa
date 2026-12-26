/* زووم بالرسم على canvas: يتفادى مشكلة الشاشة السوداء في سفاري (طبقات ضخمة من transform) */
(function(){if(window.__zc)return;window.__zc=1;const cache={};
function img(src){let o=cache[src];if(!o){o=new Image();o.decoding='async';o.src=src;cache[src]=o}return o}
function paint(cv){const im=img(cv.dataset.src);const box=cv.parentElement;if(!box)return;const W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;
  const dpr=Math.min(2,window.devicePixelRatio||1);const cw=Math.round(W*dpr),ch=Math.round(H*dpr);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
  const x=cv.getContext('2d');if(!im.complete||!im.naturalWidth){x.fillStyle='#16262a';x.fillRect(0,0,cw,ch);return}
  const zt=+cv.dataset.zt,z0=+cv.dataset.z0||7;let s=+cv.dataset.s||1;if(zt>0){const e=(Date.now()-(+cv.dataset.st))/1000;s=Math.max(1,z0-(z0-1)*Math.min(1,Math.max(0,e)/zt))}
  const iw=im.naturalWidth,ih=im.naturalHeight,ar=cw/ch;let bw=iw,bh=ih,bx=0,by=0;if(iw/ih>ar){bw=ih*ar;bx=(iw-bw)/2}else{bh=iw/ar;by=(ih-bh)/2}
  const fx=(+cv.dataset.fx||50)/100,fy=(+cv.dataset.fy||50)/100;const w=bw/s,h=bh/s;const sx=bx+fx*bw*(1-1/s),sy=by+fy*bh*(1-1/s);
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(im,sx,sy,w,h,0,0,cw,ch)}
function loop(){document.querySelectorAll('canvas.zc').forEach(cv=>{try{paint(cv)}catch(e){}});requestAnimationFrame(loop)}
requestAnimationFrame(loop);
window.zcHTML=(src,fx,fy,opt)=>`<canvas class="zc" data-src="${src}" data-fx="${(+fx).toFixed(1)}" data-fy="${(+fy).toFixed(1)}" data-zt="${opt.zt||0}" data-z0="${opt.z0||7}" data-s="${opt.s||1}" data-st="${opt.st||0}"></canvas>`;
})();

/* زووم — صورة تبدأ مقرّبة جداً وتبتعد… أول واحد يعرفها */
(function(){
const Dt=()=>window.TG_DATA_zoom||{q:[],cats:[]};
const IMG='../img/zoom/';
const ZMAX=7;
function el(V){const q=V.pub.q;if(!q||!q.start)return 0;return Math.max(0,(V.now()-q.start)/1000)}
const G=TGROUND({cd:true,showTries:true,ovrPts:(q,o)=>o.s<=(q.dur||20)/2?'نقطتين':'نقطة',kind:'text',each:true,lockWrong:true,icon:'🔍',noTb:false,
  pool(ctx){const c=ctx.cfg();/* رقم الصورة هو المعرّف: بدونه جولة التعادل ما كانت تلقى صورة، والصور تتكرر */let p=Dt().q.map(x=>({...x,id:x.i}));if(c.cats&&c.cats.length)p=p.filter(x=>c.cats.includes(x.c));return p},
  prep(E,it,ctx){const fx=25+Math.random()*50,fy=25+Math.random()*50;const cat=(Dt().cats.find(c=>c.id===it.c)||{}).n||'';
    return {pub:{img:it.i,fx:+fx.toFixed(1),fy:+fy.toFixed(1),cat,dur:+E.pub.cfg.time||20},secret:{a:it.a,s:it.s,img:it.i}}},
  retry(E,v,ctx){return ctx.AR.check(v,E.eng.sec.a,{auto:1})!=='no'},
  isDone(E,ctx,w){const P=E.pub;if(G.util.solo(E))return w.length&&w.every(u=>(P.lock&&P.lock[u])||E.eng.subs[u]!=null);
    if(P.done&&(P.done.t0||P.done.t1))return true;/* أول فريق يجيبها ينهي الجولة */
    return [0,1].every(t=>!ctx.active(t).length||(P.lock&&P.lock['t'+t]))},
  score(E,subs,ctx){const half=(E.pub.q.dur||20)/2;const st=E.pub.q.start;const L=Object.entries(subs).sort((a,b)=>a[1].ts-b[1].ts);const pts={};
    L.forEach(([k,s])=>{pts[k]=((s.ts-st)/1000)<=half?2:1});
    if(G.util.solo(E))return {pts,order:L.map(x=>x[0]),secs:Object.fromEntries(L.map(([k,s])=>[k,+((s.ts-st)/1000).toFixed(1)]))};
    const team={0:0,1:0};if(L.length){const t=ctx.teamOf(L[0][0]);if(t>=0)team[t]=pts[L[0][0]]}
    return {pts,team,order:L.slice(0,1).map(x=>x[0]),secs:Object.fromEntries(L.slice(0,1).map(([k,s])=>[k,+((s.ts-st)/1000).toFixed(1)]))}},
  qView(V,q){const P=V.pub;const live=P.phase==='q';const d=q.dur||20;const zt=d*0.85;const e=live?el(V):zt;
    const sc=live?Math.max(1,ZMAX-(ZMAX-1)*Math.min(1,e/zt)):1;
    return `<p class="hint">${q.cat?V.esc(q.cat)+' • ':''}وش هذا؟ اكتب جوابك</p><div class="zw">${zcHTML(IMG+q.img+'.jpg',q.fx,q.fy,live?{zt,z0:ZMAX,st:Date.now()-e*1000}:{s:1})}${live?`<i class="zbar" style="animation-duration:${d}s;animation-delay:${(-e).toFixed(2)}s"></i><b class="z2">${e<d/2?'نقطتين ⚡':'نقطة'} • ${Math.floor(e)} ث</b>`:''}</div>`},
  secretView(V){const s=V.eng&&V.eng.sec;return s?'الجواب: '+V.esc(s.a[0]):''},
  revView(V,q,r){const s=r.ans.s||[];
    const rows=(r.order||[]).map((k,i)=>`<div class="rvi"><span>${V.solo?(['🥇','🥈','🥉'][i]||i+1)+' ':''}${V.esc(V.name(k))}${V.solo?'':` <small>${V.teams[Math.max(0,V.players().find(p=>p.uid===k)?.t??0)].sh}</small>`}</span><b>${r.secs&&r.secs[k]!=null?r.secs[k]+' ث':''}</b><em>&lrm;+${r.pts[k]||0}</em></div>`).join('');
    return `<div class="ansbox"><small>الصورة</small><b>${V.esc(r.ans.a[0])}</b></div><div class="card"><div class="rv">${rows||'<p class="hint">ما أحد عرفها</p>'}</div><p class="zcred">📷 ${V.esc(s[1]||'')} • ${V.esc(s[0]||'')} • ويكيميديا كومنز</p></div>`}
});
/* تحديث نص النقاط أثناء الجولة */
setInterval(()=>{try{if(TGV.pub&&TGV.pub.phase==='q'){const b=document.querySelector('.zw .z2');const q=TGV.pub.q;if(b&&q){const e=(TGV.now()-q.start)/1000;b.textContent=(e<(q.dur||20)/2?'نقطتين ⚡':'نقطة')+' • '+Math.floor(e)+' ث'}}}catch(e){}},500);
document.getElementById('gamecss').textContent+=`.zw{position:relative;width:100%;max-width:440px;aspect-ratio:4/3;margin:8px auto 0;border:var(--ol);border-radius:18px;overflow:hidden;background:#111;box-shadow:var(--hs)}
.zw canvas.zc{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
@keyframes zmo{from{transform:scale(var(--z0,7))}to{transform:scale(1)}}
.zw .zbar{position:absolute;left:0;bottom:0;height:7px;width:100%;background:var(--gc);transform-origin:right;animation-name:zbar;animation-timing-function:linear;animation-fill-mode:forwards}
@keyframes zbar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.zw .z2{position:absolute;top:8px;inset-inline-start:8px;background:#fff;border:2px solid var(--ink);border-radius:999px;padding:2px 10px;font:800 14px var(--fd)}
.zcred{font-size:11px;color:var(--mut);text-align:center;margin:8px 0 0;line-height:1.5;overflow-wrap:anywhere}`;
})();
