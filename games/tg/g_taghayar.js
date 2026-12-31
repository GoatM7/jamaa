/* وش اللي تغيّر — احفظ الشبكة واكتشف التغيير */
(function(){
const Dt=()=>window.TG_DATA_taghayar||{s:[]};
const SZ={easy:[3,3,10],mid:[4,3,8],hard:[4,4,6]};
const G=TGROUND({myTxt:(q,v)=>q.grid[v],cd:true,kind:'choice',each:true,teamAvg:true,icon:'👀',
  pool(ctx){const n=+ctx.cfg().rounds||10;const a=[];for(let i=0;i<n+3;i++)a.push({id:'g'+i+'_'+Math.random().toString(36).slice(2,7)});return a},
  mem(E){return SZ[E.pub.cfg.diff||'mid'][2]},
  prep(E,it,ctx){const [c,r]=SZ[E.pub.cfg.diff||'mid'];const n=c*r;const pool=ctx.shuffle(Dt().s);const A=pool.slice(0,n);const cell=Math.floor(Math.random()*n);const B=A.slice();B[cell]=pool[n];
    E.eng.B=B;return {pub:{grid:A,cols:c},secret:{cell,old:A[cell],nw:pool[n]}}},
  onOpen(E){E.pub.q.grid=E.eng.B},
  score(E,subs,ctx){const a=E.eng.sec.cell;const ok=Object.entries(subs).filter(([k,s])=>+s.v===a).sort((x,y)=>x[1].ts-y[1].ts);const pts={};for(const k in subs)pts[k]=0;ok.forEach(([k],i)=>pts[k]=i===0?3:2);return {pts,ok:ok.map(x=>x[0])}},
  memView(V,q){return `<p class="hint" style="font-weight:800">احفظ الشبكة! 🧠</p>${grid(q,null,V)}`},
  inputView(V,q,my){return `<p class="hint">وش الخانة اللي تغيرت؟ اضغطها</p>${grid(q,'pick',V,my?+my.v:null)}`},
  watchView(V,q){return grid(q,null,V)},
  qView(V,q){return ''},
  secretView(V){const s=V.eng&&V.eng.sec;return s?`الخانة ${s.cell+1}: ${s.old} ← ${s.nw}`:''},
  revView(V,q,r){const nm=k=>/^[01]$/.test(k)?`${V.teams[k].sh} ${V.esc(V.teams[k].n)}`:V.av(k)+V.esc(V.name(k));
    return `<div class="ansbox"><small>تغيّر</small><b>${r.ans.old} ← ${r.ans.nw}</b></div>${grid(q,null,V,r.ans.cell)}<div class="card"><div class="rv">${Object.keys(r.subs||{}).map(k=>`<div class="rvi"><span>${nm(k)}</span><b>${(+r.subs[k])===r.ans.cell?'✓':'✗'}</b><em class="${r.pts[k]?'':'z'}">+${r.pts[k]||0}</em></div>`).join('')||'<p class="hint">ما أحد جاوب</p>'}</div></div>`}
});
function grid(q,mode,V,hl){return `<div class="gr" style="grid-template-columns:repeat(${q.cols},1fr)">${q.grid.map((s,i)=>mode?`<button class="gc2 ${hl===i?'mypk':''}" data-pick="${i}">${s}</button>`:`<div class="gc2 ${hl===i?'hl':''}">${s}</div>`).join('')}</div>`}
document.getElementById('gamecss').textContent+=`.gr{display:grid;gap:8px;max-width:420px;margin:0 auto;width:100%}.gc2{aspect-ratio:1;display:grid;place-items:center;background:#fff;border:var(--ol);border-radius:14px;box-shadow:var(--hs3);font-size:clamp(28px,9vw,44px);line-height:1}.gc2.mypk{outline:4px solid var(--gc);outline-offset:2px}.gc2.hl{background:var(--lime);animation:pulse .5s infinite alternate}button.gc2:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink)}`;
/* منع التصوير والنسخ قدر الإمكان */
document.addEventListener('contextmenu',e=>{if(TGV.pub&&TGV.pub.phase==='mem')e.preventDefault()});
})();
