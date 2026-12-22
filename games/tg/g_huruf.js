/* الحروف المبعثرة — رتّب الحروف وكوّن الكلمة */
(function(){
const Dt=()=>window.TG_DATA_huruf||{q:[]};
function scramble(w,ctx){const ch=Array.from(w.replace(/ /g,''));let s;for(let i=0;i<12;i++){s=ctx.shuffle(ch);if(s.join('')!==ch.join(''))break}return s}
const G=TGROUND({cd:true,showTries:true,kind:'text',each:true,icon:'🔤',
  pool(ctx){const c=ctx.cfg();let p=Dt().q;if(c.cats&&c.cats.length)p=p.filter(x=>c.cats.includes(x.c));if(c.diff&&c.diff!=='mix')p=p.filter(x=>x.d===({easy:1,mid:2,hard:3})[c.diff]);return p},
  prep(E,it,ctx){return {pub:{letters:scramble(it.w,ctx),cat:it.cn||'',len:Array.from(it.w.replace(/ /g,'')).length},secret:{w:it.w}}},
  retry(E,v,ctx){return ctx.AR.check(v,[E.eng.sec.w],{keepAl:true,noSpace:true})==='yes'},
  score(E,subs,ctx){const L=Object.entries(subs).sort((a,b)=>a[1].ts-b[1].ts);const pts={};const solo=G.util.solo(E);
    if(solo){L.forEach(([k],i)=>pts[k]=i===0?3:i===1?2:1);return {pts,order:L.map(x=>x[0])}}
    const team={0:0,1:0};if(L.length){const t=ctx.teamOf(L[0][0]);if(t>=0)team[t]=1}L.forEach(([k])=>pts[k]=0);return {pts,team,order:L.map(x=>x[0])}},
  qView(V,q){return `<p class="hint">${q.cat?V.esc(q.cat)+' • ':''}${q.len} ${q.len>10?"حرف":"حروف"}</p><div class="lt">${q.letters.map(c=>`<span>${V.esc(c)}</span>`).join('')}</div>`},
  secretView(V){const s=V.eng&&V.eng.sec;return s?'الكلمة: '+V.esc(s.w):''},
  revView(V,q,r){return `<div class="ansbox"><small>الكلمة</small><b>${V.esc(r.ans.w)}</b></div><div class="card"><div class="rv">${(r.order||[]).map((k,i)=>`<div class="rvi"><span>${['🥇','🥈','🥉'][i]||i+1} ${V.esc(V.name(k))}${V.solo?'':` <small>${V.teams[Math.max(0,V.players().find(p=>p.uid===k)?.t??0)].sh}</small>`}</span><b></b><em class="${r.pts[k]||(r.team&&i===0)?'':'z'}">${V.solo?'+'+(r.pts[k]||0):(i===0?'نقطة للفريق':'')}</em></div>`).join('')||'<p class="hint">ما أحد حلها</p>'}</div></div>`}
});
document.getElementById('gamecss').textContent+=`.lt{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;direction:rtl}.lt span{width:clamp(44px,12vw,58px);height:clamp(50px,13vw,64px);display:grid;place-items:center;background:var(--sun);border:var(--ol);border-radius:12px;box-shadow:var(--hs3);font:800 clamp(24px,7vw,32px) var(--fd);animation:hop .5s cubic-bezier(.3,1.6,.5,1) backwards}.lt span:nth-child(2n){transform:rotate(-4deg)}.lt span:nth-child(3n){transform:rotate(5deg)}`;
})();
