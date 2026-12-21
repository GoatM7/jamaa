/* قدّرها — الأقرب للرقم الصحيح */
(function(){
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const Dt=()=>window.TG_DATA_qadir||{q:[]};
const G=TGROUND({kind:'num',icon:'🎯',
  pool(ctx){const c=ctx.cfg();let p=Dt().q;if(c.cats&&c.cats.length)p=p.filter(x=>c.cats.includes(x.c));if(c.diff&&c.diff!=='mix')p=p.filter(x=>x.d===({easy:1,mid:2,hard:3})[c.diff]);return p},
  prep(E,it){return {pub:{text:it.q,unit:it.u||''},secret:{a:it.a,u:it.u||'',src:it.src||''}}},
  score(E,subs,ctx){const a=E.eng.sec.a;const L=Object.entries(subs).map(([k,s])=>({k,v:+s.v,d:Math.abs(+s.v-a),ts:s.ts})).sort((x,y)=>x.d-y.d||x.ts-y.ts);const pts={};
    if(G.util.solo(E)){const P=[3,2,1];let rank=0,last=null;L.forEach((x,i)=>{if(last!==null&&x.d!==last)rank=i;last=x.d;pts[x.k]=(P[rank]||0)+(x.d===0?2:0)})}
    else{if(L.length){const best=L[0].d;L.forEach(x=>{if(x.d===best)pts[x.k]=x.d===0?2:1})}}
    return {pts,list:L.map(x=>({k:x.k,v:x.v,d:x.d}))}},
  qView(V,q){return `<p class="qt">${V.esc(q.text)}</p>${q.unit?`<p class="hint">الجواب بالـ${V.esc(q.unit)}</p>`:''}`},
  secretView(V){const s=V.eng&&V.eng.sec;return s?'الجواب: '+fmt(s.a)+' '+V.esc(s.u):''},
  revView(V,q,r){const nm=k=>/^[01]$/.test(k)?`${V.teams[k].sh} ${V.esc(V.teams[k].n)}`:V.esc(V.name(k));
    return `<div class="ansbox"><small>الجواب الصحيح</small><b dir="ltr">${fmt(r.ans.a)}</b><small>${V.esc(r.ans.u)}</small></div><div class="card"><div class="rv">${(r.list||[]).map(x=>`<div class="rvi"><span>${nm(x.k)}</span><b>${fmt(x.v)}</b><em class="${r.pts[x.k]?'':'z'}">${x.d===0?'🎯 بالضبط':'+'+(r.pts[x.k]||0)}</em></div>`).join('')||'<p class="hint">ما أحد جاوب</p>'}</div>${r.ans.src?`<p class="hint">المصدر: ${V.esc(r.ans.src)}</p>`:''}</div>`}
});
})();
