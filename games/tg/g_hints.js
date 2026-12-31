/* التلميحات — كل ما تأخرت قلّت نقاطك */
(function(){
const Dt=()=>window.TG_DATA_hints||{q:[]};
const step=E=>+E.pub.cfg.hstep||Math.max(4,(+E.pub.cfg.time||50)/5);
const shownAt=(q,now)=>Math.min(5,1+Math.floor(Math.max(0,now-q.start)/(q.step*1000)));
const G=TGROUND({cd:true,ovrPts:(q,o)=>(6-shownAt(q,o.ts))+' نقاط',kind:'text',icon:'💡',qtime:E=>Math.round(step(E)*6),
  pool(ctx){const c=ctx.cfg();let p=Dt().q;if(c.cats&&c.cats.length)p=p.filter(x=>c.cats.includes(x.c));return p},
  prep(E,it){return {pub:{h:it.h,step:step(E),cat:it.cn||''},secret:{acc:it.acc}}},
  onOpen(E){E.pub.q.step=step(E)},
  score(E,subs,ctx){const pts={},res={};for(const k in subs){const s=subs[k];const r=ctx.AR.check(s.v,E.eng.sec.acc,{auto:1});const n=shownAt(E.pub.q,s.ts);const ok=(E.eng.force&&k in E.eng.force)?!!E.eng.force[k]:r!=='no';pts[k]=ok?6-n:0;res[k]={v:s.v,ok,n,near:r==='near'}}return {pts,res}},
  qView(V,q){if(!q.start)return `<p class="qt">جاهزين؟</p>`;const n=V.pub.phase==='rev'?5:shownAt(q,V.qnow());
    const el=Math.max(0,(V.qnow()-q.start)/1000),st=q.step||10,nx=n<5?Math.max(0,Math.ceil(st*n-el)):0;
    return `<p class="hint">${q.cat?V.esc(q.cat)+' • ':''}${V.pub.phase==='rev'?'كل التلميحات':`التلميح ${n} من 5 • النقاط الحين: <b>${6-n}</b>${n<5?` • التلميح الجاي بعد <b id="hnx">${nx}</b> ث`:' • آخر تلميح'}`}</p>${V.pub.phase==='q'&&n<5?`<div class="hbar"><i style="animation-duration:${st}s;animation-delay:-${(el-st*(n-1)).toFixed(2)}s"></i></div>`:''}<div class="hl">${q.h.map((h,i)=>`<div class="hi ${i<n?'on':''}"><span>${i+1}</span><b>${i<n?V.esc(h):'؟'}</b></div>`).join('')}</div>`},
  secretView(V){const s=V.eng&&V.eng.sec;return s?'الجواب: '+V.esc(s.acc[0]):''},
  revView(V,q,r){const nm=k=>/^[01]$/.test(k)?`${V.teams[k].sh} ${V.esc(V.teams[k].n)}`:V.av(k)+V.esc(V.name(k));
    return `<div class="ansbox"><small>الجواب</small><b>${V.esc(r.ans.acc[0])}</b></div><div class="card"><div class="rv">${Object.entries(r.res||{}).map(([k,x])=>`<div class="rvi"><span>${nm(k)}<br><small style="color:var(--mut)">"${V.esc(x.v)}" • بعد ${x.n} تلميح</small></span><b>${x.ok?'✓':'✗'}</b><em class="${r.pts[k]?'':'z'}">+${r.pts[k]||0}</em></div>`).join('')||'<p class="hint">ما أحد جاوب</p>'}</div></div>`}
});
document.getElementById('gamecss').textContent+=`.hbar{height:8px;border-radius:99px;background:#ece9f6;overflow:hidden;margin:-2px 0 8px;border:1.5px solid var(--ink)}.hbar i{display:block;height:100%;background:var(--gc);transform-origin:right;animation:hbr linear forwards}@keyframes hbr{from{transform:scaleX(1)}to{transform:scaleX(0)}}.hl{display:grid;gap:8px}.hi{display:grid;grid-template-columns:34px 1fr;gap:10px;align-items:center;border:2px dashed #b9b4cc;border-radius:12px;padding:8px 10px;color:#9a96aa}.hi span{width:30px;height:30px;border-radius:8px;background:#ece9f6;display:grid;place-items:center;font:800 15px var(--fd)}.hi.on{border:var(--ol);border-style:solid;background:#fff;color:var(--ink);box-shadow:var(--hs3);animation:rise .4s}.hi.on span{background:var(--gc);color:#fff}`;
setInterval(()=>{const P=TGV.pub;if(P&&P.phase==='q'&&P.q&&P.q.start){const n=shownAt(P.q,TGV.qnow());const h=document.getElementById('hnx');if(h&&n<5){const v=String(Math.max(0,Math.ceil((P.q.step||10)*n-(TGV.qnow()-P.q.start)/1000)));if(h.textContent!==v)h.textContent=v}if(n!==G._n){G._n=n;TGV.rerender();if(n>1)TG.SND.pop()}}},400);
})();
