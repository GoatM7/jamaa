/* انسجام الفريق — اكتب نفس جواب ربعك */
(function(){
const Dt=()=>window.TG_DATA_insijam||{q:[]};
const G=TGROUND({kind:'text',each:true,icon:'🧠',
  pool(ctx){return Dt().q},
  prep(E,it){return {pub:{text:it.q},secret:null}},
  clean(v){v=String(v||'').trim().slice(0,40);return v||null},
  score(E,subs,ctx){const AR=TG.AR;const solo=G.util.solo(E);const groups={};
    for(const u in subs){const key=(solo?'':ctx.teamOf(u)+'|')+AR.norm(subs[u].v).replace(/ /g,'');(groups[key]=groups[key]||[]).push(u)}
    const pts={};for(const g in groups){const m=groups[g];m.forEach(u=>pts[u]=m.length>1?m.length-1:0)}
    const cl=Object.values(groups).filter(m=>m.length>1).sort((a,b)=>b.length-a.length).map(m=>({w:subs[m[0]].v,m}));return {pts,cl}},
  qView(V,q){return `<p class="qt">${V.esc(q.text)}</p><p class="hint">${V.solo?'اكتب أول شي يجي في بالك… النقاط لما تتطابق مع غيرك':'اكتب اللي تتوقع ربعك بيكتبونه!'}</p>`},
  revView(V,q,r){const all=Object.entries(r.subs||{});
    return `<div class="card"><h3 style="margin:0;text-align:center;font-size:18px">التطابقات</h3><div class="rv">${(r.cl||[]).map(c=>`<div class="rvi" style="background:var(--lime)"><span><b style="font-family:var(--fd);direction:rtl">${V.esc(c.w)}</b><br><small>${c.m.map(u=>V.esc(V.name(u))).join('، ')}</small></span><b></b><em>×${c.m.length}</em></div>`).join('')||'<p class="hint">ولا تطابق! 😅</p>'}</div></div>
    <div class="card"><div class="rv">${all.map(([u,v])=>`<div class="rvi"><span>${V.esc(V.name(u))}</span><b style="font-family:var(--fb);direction:rtl">${V.esc(v)}</b><em class="${r.pts[u]?'':'z'}">+${r.pts[u]||0}</em></div>`).join('')}</div></div>`}
});
})();
