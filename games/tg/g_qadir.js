/* قدّرها — الأقرب للرقم الصحيح */
(function(){
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2,useGrouping:Math.abs(n)>=10000});
const Dt=()=>window.TG_DATA_qadir||{q:[]};
/* "كم سنة…" مدة مو تاريخ: تنحسب بالنسبة */const isYear=(a,u,q)=>!/^كم/.test(String(q||'').trim())&&Number.isInteger(a)&&a>0&&a<=2100&&(/^(سنة|عام|السنة|هجرية|هـ)$/.test(String(u||'').trim())||/^في أي (عام|سنة)/.test(String(q||'').trim()));
const YT=[[0,5],[2,4],[5,3],[10,2],[25,1]],PT=[[0,5],[5,4],[15,3],[30,2],[50,1]],MT=[[0,5],[1,4],[3,3],[7,2],[15,1]];
function tier(d,a,yr,mt){if(d===0)return 5;if(yr){for(const [m,p] of YT)if(d<=m)return p;return 0}
  const r=d/Math.max(Math.abs(a),1)*100;for(const [m,p] of (mt?MT:PT))if(m&&r<=m)return p;return 0}
const legend=(yr,mt)=>mt?'حساب ذهني: بالضبط 5 · فرق 1% أربع · 3% ثلاث · 7% نقطتين · 15% نقطة':yr?'بالضبط 5 · فرق سنتين 4 · 5 سنين 3 · 10 سنين 2 · 25 سنة 1':'بالضبط 5 · فرق 5% 4 · 15% 3 · 30% 2 · 50% 1 · أبعد 0';
const G=TGROUND({kind:'num',myTxt:(q,v)=>fmt(v),icon:'🎯',
  pool(ctx){const c=ctx.cfg();let p=Dt().q;if(c.cats&&c.cats.length)p=p.filter(x=>c.cats.includes(x.c));else p=p.filter(x=>x.c!=='qmath');if(c.diff&&c.diff!=='mix')p=p.filter(x=>x.d===({easy:1,mid:2,hard:3})[c.diff]);return p},
  prep(E,it){return {pub:{text:it.q,unit:it.u||''},secret:{a:it.a,u:it.u||'',src:it.src||'',q:it.q,c:it.c}}},
  /* نقاط حسب القرب: السنوات بالفرق بالسنين، وباقي الأرقام بنسبة الخطأ */
  score(E,subs,ctx){const a=+E.eng.sec.a;const yr=isYear(a,E.eng.sec.u,E.eng.sec.q);const mt=E.eng.sec.c==='qmath';
    const L=Object.entries(subs).map(([k,s])=>{const v=+s.v,d=Math.abs(v-a);return {k,v,d,ts:s.ts,p:tier(d,a,yr,mt),pc:yr?null:Math.round(d/Math.max(Math.abs(a),1)*1000)/10}}).sort((x,y)=>x.d-y.d||x.ts-y.ts);
    const pts={};L.forEach(x=>pts[x.k]=x.p);
    /* الأقرب ياخذ نقطة زيادة (إذا كان ضمن المدى ومحد تعادل معه) */
    if(L.length>1&&L[0].p>0&&L[0].d<L[1].d){pts[L[0].k]+=1;L[0].best=1}
    return {pts,yr,mt,list:L.map(x=>({k:x.k,v:x.v,d:x.d,pc:x.pc,best:x.best||0}))}},
  qView(V,q){return `<p class="qt">${V.esc(q.text)}</p>${q.unit?`<p class="hint">الوحدة: <b>${V.esc(String(q.unit).replace(/(ًا|اً)$/,''))}</b></p>`:''}`},
  secretView(V){const s=V.eng&&V.eng.sec;return s?'الجواب: '+fmt(s.a)+' '+V.esc(s.u):''},
  revView(V,q,r){const nm=k=>/^[01]$/.test(k)?`${V.teams[k].sh} ${V.esc(V.teams[k].n)}`:V.av(k)+V.esc(V.name(k));
    const df=x=>x.d===0?'':r.yr?`فرق ${fmt(x.d)} ${x.d===1?'سنة':x.d===2?'سنتين':x.d<=10?'سنين':'سنة'}`:`فرق ${x.pc}%`;
    return `<div class="ansbox"><small>الجواب الصحيح</small><b dir="ltr">${fmt(r.ans.a)}</b><small>${V.esc(r.ans.u)}</small></div><div class="card"><div class="rv">${(r.list||[]).map(x=>`<div class="rvi"><span>${nm(x.k)}${x.best?' 👑':''}<br><small>${df(x)}</small></span><b>${fmt(x.v)}</b><em class="${r.pts[x.k]?'':'z'}">${x.d===0?'🎯 ':''}+${r.pts[x.k]||0}</em></div>`).join('')||'<p class="hint">ما أحد جاوب</p>'}</div><p class="hint">${legend(r.yr,r.mt)} · 👑 الأقرب +1</p>${r.ans.src?`<p class="hint">المصدر: ${V.esc(r.ans.src)}</p>`:''}</div>`}
});
})();
