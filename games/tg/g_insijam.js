/* انسجام الفريق — اكتب نفس جواب ربعك */
(function(){
const Dt=()=>window.TG_DATA_insijam||{q:[]};
const mkey=v=>TG.AR.norm(v).replace(/ /g,'').replace(/ه$/,'');
const root=(mg,k)=>{let n=0;while(mg&&mg[k]&&n++<50)k=mg[k];return k};
const G=TGROUND({teamAvg:true,kind:'text',each:true,icon:'🧠',vetoable:true,mkey,
  /* مفتاح كل جواب بعد الدمج: نعرف منه مين مدموج مع مين */
  mkeys(E,subs){const o={};for(const u in subs)o[u]=root(E.eng.mg,mkey(subs[u].v));return o},
  pool(ctx){return Dt().q},
  prep(E,it){E.eng.tn2=null;return {pub:{text:it.q},secret:null}},
  clean(v){v=String(v||'').trim().slice(0,40);if(!v||!TG.AR.norm(v).replace(/ /g,''))return null;return v},
  score(E,subs,ctx){const AR=TG.AR;const solo=G.util.solo(E);const dif=E.pub.cfg.goal==='differ';const groups={};const vt=E.eng.veto||{};
    for(const u in subs){if(vt[u])continue;const key=(solo||dif?'':ctx.teamOf(u)+'|')+root(E.eng.mg,mkey(subs[u].v));(groups[key]=groups[key]||[]).push(u)}
    const pts={};for(const u in vt)if(subs[u])pts[u]=0;for(const g in groups){const m=groups[g];m.forEach(u=>pts[u]=dif?(m.length>1?0:1):(m.length>1?m.length-1:0))}
    let team=null;if(!solo&&!dif){/* اتفقوا بالفرق: 3 إذا الفريق كله تطابق، 2 إذا أكثر من النص، 1 إذا اثنين أو أكثر */team={0:0,1:0};
      const mem=E.eng.tn2||(E.eng.tn2={0:Math.max(1,ctx.team(0).filter(p=>p.on||subs[p.uid]).length),1:Math.max(1,ctx.team(1).filter(p=>p.on||subs[p.uid]).length)});
      [0,1].forEach(t=>{const sent=Object.keys(subs).filter(u=>ctx.teamOf(u)===t&&!vt[u]);const n=mem[t];let mx=0,best=null;
        for(const g in groups){if(!g.startsWith(t+'|'))continue;if(groups[g].length>mx){mx=groups[g].length;best=groups[g]}}
        const p=mx<2?0:mx===n?3:mx>n/2?2:1;team[t]=p;sent.forEach(u=>pts[u]=0);if(best&&p)best.forEach(u=>pts[u]=p)})}
    const cl=Object.values(groups).filter(m=>m.length>1).sort((a,b)=>b.length-a.length).map(m=>({w:subs[m[0]].v,m}));return team?{pts,cl,team}:{pts,cl}},
  qView(V,q){const dif=V.pub.cfg.goal==='differ';return `<span class="gmode ${dif?'d':''}">${dif?'🙅 اختلفوا':'🤝 اتفقوا'}</span><p class="qt">${V.esc(q.text)}</p><p class="hint">${dif?'اكتب جواب صحيح ما تتوقع أحد غيرك يكتبه… لو تكرر جوابك تاخذ صفر':V.solo?'اكتب أول شي يجي في بالك… النقاط لما تتطابق مع غيرك':'اكتب اللي تتوقع ربعك بيكتبونه!'}</p>`},
  revView(V,q,r){const all=Object.entries(r.subs||{});
    return `<div class="card"><h3 style="margin:0;text-align:center;font-size:18px">${V.pub.cfg.goal==='differ'?'الإجابات المكررة (صفر)':'التطابقات'}</h3><div class="rv">${(r.cl||[]).map(c=>`<div class="rvi" style="background:${V.pub.cfg.goal==='differ'?'#ffe3e3':'var(--lime)'}"><span><b style="font-family:var(--fd);direction:rtl">${V.esc(c.w)}</b><br><small>${c.m.map(u=>V.esc(V.name(u))).join('، ')}</small></span><b></b><em>×${c.m.length}</em></div>`).join('')||`<p class="hint">${V.pub.cfg.goal==='differ'?'ولا جواب تكرر! 👏':'ولا تطابق! 😅'}</p>`}</div></div>
    <div class="card"><div class="rv">${all.map(([u,v])=>{const vt=r.veto&&r.veto[u];const mk=r.mk||{};const own=mkey(v);const mto=mk[u]&&mk[u]!==own?all.find(([w,x])=>mkey(x)===mk[u]):null;const sel=r.msel===u;const H=V.isHost;
      return `<div class="rvi ${vt?'vt':''} ${sel?'msel':''}"><span>${V.av(u)}${V.esc(V.name(u))}${vt?'<br><small>ألغاه المضيف</small>':mto?`<br><small>🔗 مدموج مع "${V.esc(mto[1])}"</small>`:''}</span><b style="font-family:var(--fb);direction:rtl">${V.esc(v)}</b><em class="${r.pts[u]?'':'z'}">+${r.pts[u]||0}</em>${H?`<span class="hbtn">${mto?`<button class="vtb" data-ctl="unmerge" data-x='${JSON.stringify({u})}' title="فك الدمج">✂️</button>`:`<button class="vtb ${sel?'on':''}" data-ctl="${r.msel&&!sel?'merge':'msel'}" data-x='${JSON.stringify({u})}' title="دمج">🔗</button>`}<button class="vtb" data-ctl="veto" data-x='${JSON.stringify({u})}' title="${vt?'رجّع الجواب':'ألغِ الجواب'}">${vt?'↺':'✗'}</button></span>`:''}</div>`}).join('')}</div>${V.isHost?`<p class="hint">${r.msel?'🔗 الحين اضغط 🔗 عند الجواب اللي معناه نفسه (أو اضغطه مرة ثانية للإلغاء)':'جوابين بنفس المعنى؟ اضغط 🔗 عند الأول ثم 🔗 عند الثاني (و✂️ يفك الدمج). جواب ما يناسب الطلب؟ اضغط ✗'}</p>`:''}</div>`}
});
document.getElementById('gamecss').textContent+='.gmode{display:inline-block;margin:6px auto 0;padding:2px 12px;border:2px solid var(--ink);border-radius:99px;background:var(--lime);font:800 14px var(--fd)}.gmode.d{background:#ffd8a8}.rvi:has(.vtb){grid-template-columns:1fr auto auto auto}.hbtn{display:flex;gap:4px}.vtb.on{background:var(--lime)}.rvi.msel{outline:3px dashed var(--ink);outline-offset:-3px}.vtb{width:32px;height:32px;border:2px solid var(--ink);border-radius:9px;background:#fff;font:800 16px var(--fd)}.rvi.vt{opacity:.55;text-decoration:line-through}';
})();
