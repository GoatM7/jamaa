/* انسجام الفريق — اكتب نفس جواب ربعك */
(function(){
const Dt=()=>window.TG_DATA_insijam||{q:[]};
const G=TGROUND({kind:'text',each:true,icon:'🧠',vetoable:true,
  pool(ctx){return Dt().q},
  prep(E,it){return {pub:{text:it.q},secret:null}},
  clean(v){v=String(v||'').trim().slice(0,40);if(!v||!TG.AR.norm(v).replace(/ /g,''))return null;return v},
  score(E,subs,ctx){const AR=TG.AR;const solo=G.util.solo(E);const dif=E.pub.cfg.goal==='differ';const groups={};const vt=E.eng.veto||{};
    for(const u in subs){if(vt[u])continue;const key=(solo||dif?'':ctx.teamOf(u)+'|')+AR.norm(subs[u].v).replace(/ /g,'').replace(/ه$/,'');(groups[key]=groups[key]||[]).push(u)}
    const pts={};for(const u in vt)if(subs[u])pts[u]=0;for(const g in groups){const m=groups[g];m.forEach(u=>pts[u]=dif?(m.length>1?0:1):(m.length>1?m.length-1:0))}
    let team=null;if(!solo&&!dif){/* اتفقوا بالفرق: 3 إذا الفريق كله تطابق، 2 إذا أكثر من النص، 1 إذا اثنين أو أكثر */team={0:0,1:0};
      [0,1].forEach(t=>{const sent=Object.keys(subs).filter(u=>ctx.teamOf(u)===t&&!vt[u]);const n=sent.length;let mx=0,best=null;
        for(const g in groups){if(!g.startsWith(t+'|'))continue;if(groups[g].length>mx){mx=groups[g].length;best=groups[g]}}
        const p=mx<2?0:mx===n?3:mx>n/2?2:1;team[t]=p;sent.forEach(u=>pts[u]=0);if(best&&p)best.forEach(u=>pts[u]=p)})}
    const cl=Object.values(groups).filter(m=>m.length>1).sort((a,b)=>b.length-a.length).map(m=>({w:subs[m[0]].v,m}));return team?{pts,cl,team}:{pts,cl}},
  qView(V,q){const dif=V.pub.cfg.goal==='differ';return `<span class="gmode ${dif?'d':''}">${dif?'🙅 اختلفوا':'🤝 اتفقوا'}</span><p class="qt">${V.esc(q.text)}</p><p class="hint">${dif?'اكتب جواب صحيح ما تتوقع أحد غيرك يكتبه… لو تكرر جوابك تاخذ صفر':V.solo?'اكتب أول شي يجي في بالك… النقاط لما تتطابق مع غيرك':'اكتب اللي تتوقع ربعك بيكتبونه!'}</p>`},
  revView(V,q,r){const all=Object.entries(r.subs||{});
    return `<div class="card"><h3 style="margin:0;text-align:center;font-size:18px">${V.pub.cfg.goal==='differ'?'الإجابات المكررة (صفر)':'التطابقات'}</h3><div class="rv">${(r.cl||[]).map(c=>`<div class="rvi" style="background:${V.pub.cfg.goal==='differ'?'#ffe3e3':'var(--lime)'}"><span><b style="font-family:var(--fd);direction:rtl">${V.esc(c.w)}</b><br><small>${c.m.map(u=>V.esc(V.name(u))).join('، ')}</small></span><b></b><em>×${c.m.length}</em></div>`).join('')||`<p class="hint">${V.pub.cfg.goal==='differ'?'ولا جواب تكرر! 👏':'ولا تطابق! 😅'}</p>`}</div></div>
    <div class="card"><div class="rv">${all.map(([u,v])=>{const vt=r.veto&&r.veto[u];return `<div class="rvi ${vt?'vt':''}"><span>${V.esc(V.name(u))}${vt?'<br><small>ألغاه المضيف</small>':''}</span><b style="font-family:var(--fb);direction:rtl">${V.esc(v)}</b><em class="${r.pts[u]?'':'z'}">+${r.pts[u]||0}</em>${V.isHost&&!V.pub.tb?`<button class="vtb" data-ctl="veto" data-x='${JSON.stringify({u})}' title="${vt?'رجّع الجواب':'ألغِ الجواب'}">${vt?'↺':'✗'}</button>`:''}</div>`}).join('')}</div>${V.isHost&&!V.pub.tb?'<p class="hint">جواب ما يناسب الطلب؟ اضغط ✗ عنده يلغيه وتنحسب النقاط من جديد</p>':''}</div>`}
});
document.getElementById('gamecss').textContent+='.gmode{display:inline-block;margin:6px auto 0;padding:2px 12px;border:2px solid var(--ink);border-radius:99px;background:var(--lime);font:800 14px var(--fd)}.gmode.d{background:#ffd8a8}.rvi:has(.vtb){grid-template-columns:1fr auto auto auto}.vtb{width:32px;height:32px;border:2px solid var(--ink);border-radius:9px;background:#fff;font:800 16px var(--fd)}.rvi.vt{opacity:.55;text-decoration:line-through}';
})();
