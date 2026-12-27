/* رتّبها — رتب العناصر حسب المطلوب */
(function(){
const Dt=()=>window.TG_DATA_rattib||{q:[]};
const G=TGROUND({cd:true,kind:'order',icon:'🔢',
  pool(ctx){const c=ctx.cfg();let p=Dt().q;if(c.cats&&c.cats.length)p=p.filter(x=>c.cats.includes(x.c));if(c.diff&&c.diff!=='mix')p=p.filter(x=>x.d===({easy:1,mid:2,hard:3})[c.diff]);return p},
  prep(E,it,ctx){const sh=ctx.shuffle(it.it.map((x,i)=>i));const items=sh.map(i=>it.it[i][0]);const vals=sh.map(i=>it.it[i][1]);
    const right=sh.map((x,i)=>i).sort((a,b)=>it.asc?vals[a]-vals[b]:vals[b]-vals[a]);
    return {pub:{text:it.q,items,how:'اضغط العناصر بالترتيب: '+(it.h||'')},secret:{order:right,vals,lbl:it.vl||'',src:it.src||''}}},
  clean(v){const a=String(v).split(',').map(Number);return a.every(n=>n>=0&&n<4)&&new Set(a).size===a.length?a.join(','):null},
  score(E,subs){const R=E.eng.sec.order;const pts={},det={};for(const k in subs){const a=String(subs[k].v).split(',').map(Number);let c=0;a.forEach((x,i)=>{if(R[i]===x)c++});det[k]=c;pts[k]=c+(c===R.length?2:0)}return {pts,det}},
  qView(V,q){return `<p class="qt">${V.esc(q.text)}</p>`},
  secretView(V){const s=V.eng&&V.eng.sec;return s?'الترتيب: '+s.order.map(i=>V.esc(V.pub.q.items[i])).join(' ← '):''},
  revView(V,q,r){const nm=k=>/^[01]$/.test(k)?`${V.teams[k].sh} ${V.esc(V.teams[k].n)}`:V.av(k)+V.esc(V.name(k));const fv=v=>Math.abs(v)>=10000?Number(v).toLocaleString('en-US'):String(v);
    return `<div class="card"><h3 style="margin:0;text-align:center;font-size:18px">الترتيب الصحيح</h3><div class="ordl">${r.ans.order.map((i,n)=>`<div class="ordi on"><span>${n+1}</span><b>${V.esc(q.items[i])} <small style="color:var(--mut);font-weight:600">(${fv(r.ans.vals[i])}${r.ans.lbl?' '+V.esc(r.ans.lbl):''})</small></b></div>`).join('')}</div></div>
    <div class="card"><div class="rv">${Object.keys(r.det||{}).map(k=>`<div class="rvi"><span>${nm(k)}</span><b>${r.det[k]}/4</b><em class="${r.pts[k]?'':'z'}">+${r.pts[k]}</em></div>`).join('')||'<p class="hint">ما أحد أرسل</p>'}</div>${r.ans.src?`<p class="hint">المصدر: ${V.esc(r.ans.src)}</p>`:''}</div>`}
});
})();
