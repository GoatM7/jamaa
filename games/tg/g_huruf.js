/* الحروف المبعثرة — رتّب الحروف وكوّن الكلمة */
(function(){
const Dt=()=>window.TG_DATA_huruf||{q:[]};
const vT=v=>v===1?'نقطة':v===2?'نقطتين':v+' نقاط';
function scramble(w,ctx){const ch=Array.from(w.replace(/ /g,''));let s;for(let i=0;i<12;i++){s=ctx.shuffle(ch);if(s.join('')!==ch.join(''))break}return s}
/* النقاط حسب سرعة الحل: الثلث الأول من الوقت 3، الثاني 2، الأخير 1، وأول واحد يحلها +1 */
const val=(q,ts)=>{const e=(ts-q.start)/1000,T=q.lim||45;return e<=T/3?3:e<=T*2/3?2:1};
const G=TGROUND({cd:true,showTries:true,teamAvg:true,ovrPts:(q,o)=>{const v=val(q,o.ts);return v===1?'نقطة':v===2?'نقطتين':v+' نقاط'},kind:'text',each:true,icon:'🔤',
  pool(ctx){const c=ctx.cfg();let p=Dt().q;if(c.cats&&c.cats.length)p=p.filter(x=>c.cats.includes(x.c));if(c.diff&&c.diff!=='mix')p=p.filter(x=>x.d===({easy:1,mid:2,hard:3})[c.diff]);if(Array.isArray(c.custom))p=p.concat(JX.custHuruf(JX.custNorm(c.custom)));return ctx.unseen(p,1).length?p:Dt().q},
  prep(E,it,ctx){return {pub:{letters:scramble(it.w,ctx),cat:it.cn||'',lim:+E.pub.cfg.time||45,len:Array.from(it.w.replace(/ /g,'')).length},secret:{w:it.w,alt:it.alt||[]}}},
  retry(E,v,ctx){return ctx.AR.check(v,[E.eng.sec.w].concat(E.eng.sec.alt||[]),{keepAl:true,noSpace:true})==='yes'},
  score(E,subs,ctx){const L=Object.entries(subs).sort((a,b)=>a[1].ts-b[1].ts);const pts={},secs={};
    L.forEach(([k,s],i)=>{pts[k]=val(E.pub.q,s.ts)+(i===0?1:0);secs[k]=+Math.max(0,(s.ts-E.pub.q.start)/1000).toFixed(1)});return {pts,secs,order:L.map(x=>x[0])}},
  qView(V,q){return `<p class="hint">${q.cat?V.esc(q.cat)+' • ':''}${q.len} ${q.len>10?"حرف":"حروف"}</p>${V.pub.phase==='q'?`<p class="hv">الحل الحين بـ <b id="hval">${vT(val(q,V.qnow()))}</b> • أول واحد +1</p>`:''}<div class="lt">${q.letters.map(c=>`<span>${V.esc(c)}</span>`).join('')}</div>`},
  secretView(V){const s=V.eng&&V.eng.sec;return s?'الكلمة: '+V.esc(s.w):''},
  revView(V,q,r){return `<div class="ansbox"><small>الكلمة</small><b>${V.esc(r.ans.w)}</b></div><div class="card"><div class="rv">${(r.order||[]).map((k,i)=>`<div class="rvi"><span>${['🥇','🥈','🥉'][i]||i+1} ${V.esc(V.name(k))}${V.solo?'':` <small>${V.teams[Math.max(0,V.players().find(p=>p.uid===k)?.t??0)].sh}</small>`}</span><b>${r.secs&&r.secs[k]!=null?r.secs[k]+' ث':''}</b><em>&lrm;+${r.pts[k]||0}</em></div>`).join('')||'<p class="hint">ما أحد حلها</p>'}</div>${!V.solo&&r.tp?`<p class="hint">متوسط الفريق: ${V.teams[0].sh} &lrm;+${r.tp[0]} • ${V.teams[1].sh} &lrm;+${r.tp[1]}</p>`:''}</div>`}
});
setInterval(()=>{const P=TGV.pub,b=document.getElementById('hval');if(P&&P.phase==='q'&&P.q&&b){const t=vT(val(P.q,TGV.qnow()));if(b.textContent!==t)b.textContent=t}},400);
document.getElementById('gamecss').textContent+=`.hv{margin:0 0 6px;text-align:center;font-weight:700}.hv b{background:var(--lime);border:2px solid var(--ink);border-radius:999px;padding:0 10px;font-family:var(--fd)}.lt{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;direction:rtl}.lt span{width:clamp(44px,12vw,58px);height:clamp(50px,13vw,64px);display:grid;place-items:center;background:var(--sun);border:var(--ol);border-radius:12px;box-shadow:var(--hs3);font:800 clamp(24px,7vw,32px) var(--fd);animation:hop .5s cubic-bezier(.3,1.6,.5,1) backwards}.lt span:nth-child(2n){transform:rotate(-4deg)}.lt span:nth-child(3n){transform:rotate(5deg)}`;
})();
