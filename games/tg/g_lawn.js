/* لمّح باللون — تلميح بكلمة، والباقين يختارون اللون */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const C=20,Rw=10,BW=5,BH=5;/* شبكة 20×10، المنطقة 5×5 */
const col=(x,y)=>`hsl(${Math.round(x*360/C)},${y<5?55+y*9:90-(y-5)*6}%,${Math.round(22+y*6.4)}%)`;
const dist=(a,b)=>Math.max(Math.abs(a%C-b%C),Math.abs(Math.floor(a/C)-Math.floor(b/C)));
const solo=E=>E.pub.cfg.mode==='solo';
function start(E,ctx){E.pub.k++;if(E.pub.k>=E.pub.n)return finish(E,ctx);
  const pl=ctx.players().filter(p=>p.on&&(solo(E)||p.t>=0));let g;
  if(solo(E)){g=pl[E.pub.k%pl.length]}else{const t=E.pub.k%2===0?E.eng.first:1-E.eng.first;const a=ctx.active(t);E.eng.gi=E.eng.gi||{};const i=(E.eng.gi[t]||0)%Math.max(1,a.length);E.eng.gi[t]=i+1;g=a[i]||pl[0]}
  if(!g){ctx.log('ما فيه لاعبين متصلين، نوقف اللعبة');return finish(E,ctx)}
  const target=Math.floor(Math.random()*C*Rw);E.eng.target=target;
  E.pub.T={g:g.uid,t:g.t,no:E.pub.k+1,clue:null};E.priv[g.uid]={...(E.priv[g.uid]||{}),target};E.pub.picks={};E.eng.picks={};E.pub.rev=null;E.pub.phase='clue';ctx.setTimer(60,'clue')}
function guessers(E,ctx){return ctx.players().filter(p=>p.on&&p.uid!==E.pub.T.g&&(solo(E)||p.t>=0))}
function reveal(E,ctx){ctx.clearTimer();const tg=E.eng.target,ps={},sc={0:0,1:0};let near=0;
  for(const u in E.eng.picks){const d=dist(+E.eng.picks[u],tg);const p=d===0?3:d===1?2:d===2?1:0;ps[u]=p;if(d<=1)near++;
    if(solo(E))E.pub.ps[u]=(E.pub.ps[u]||0)+p;else{const t=ctx.teamOf(u);if(t>=0)sc[t]+=p}}
  const gp=Math.min(3,near);if(solo(E))E.pub.ps[E.pub.T.g]=(E.pub.ps[E.pub.T.g]||0)+gp;else{sc[E.pub.T.t]+=gp;[0,1].forEach(t=>E.pub.score[t]+=sc[t])}
  if(E.priv[E.pub.T.g])delete E.priv[E.pub.T.g].target;
  E.pub.rev={tg,ps,gp,picks:{...E.eng.picks}};E.pub.phase='rev'}
function finish(E,ctx){if(solo(E)){const arr=Object.entries(E.pub.ps).sort((a,b)=>b[1]-a[1]);ctx.end({w:-1,soloWinner:arr[0]?ctx.name(arr[0][0]):null,rank:arr,tie:arr.length>1&&arr[0][1]===arr[1][1]});return}
  const s=E.pub.score;ctx.end({w:s[0]===s[1]?-1:(s[0]>s[1]?0:1)})}
TG.register({
  init(E,cfg,ctx){const pl=ctx.players().length;E.pub.n=(+cfg.rounds||2)*(solo(E)?pl:2);E.pub.k=-1;E.pub.ps={};E.eng.first=Math.random()<.5?0:1;E.pub.phase='ready'},
  ctl(E,c,a,ctx){const P=E.pub;if(c==='next'){if(P.phase==='ready'||P.phase==='rev')start(E,ctx);else if(P.phase==='pick')reveal(E,ctx);else if(P.phase==='clue'){P.T.clue=P.T.clue||'(بدون تلميح)';P.phase='pick';ctx.setTimer(+P.cfg.time||40,'pick')}}},
  act(E,u,a,ctx){const P=E.pub;
    if(P.phase==='clue'&&a.k==='clue'&&u===P.T.g){const c=String(a.v||'').trim().split(/\s+/).slice(0,2).join(' ').slice(0,24);if(!c)return;P.T.clue=c;P.phase='pick';ctx.setTimer(+P.cfg.time||40,'pick')}
    else if(P.phase==='pick'&&a.k==='pick'&&u!==P.T.g&&E.eng.picks[u]==null&&guessers(E,ctx).some(p=>p.uid===u)){const c=+a.c;if(!(c>=0&&c<C*Rw))return;E.eng.picks[u]=c;P.picks[u]=1;if(guessers(E,ctx).every(p=>E.eng.picks[p.uid]!=null))reveal(E,ctx)}},
  timeout(E,k,ctx){if(k==='clue'&&E.pub.phase==='clue'){E.pub.T.clue='(انتهى وقت التلميح)';E.pub.phase='pick';ctx.setTimer(+E.pub.cfg.time||40,'pick')}else if(k==='pick'&&E.pub.phase==='pick')reveal(E,ctx)},
  bar(V){const P=V.pub;if(P.phase==='ready'||P.phase==='rev')return [{c:'next',l:P.phase==='rev'&&P.k+1>=P.n?'🏁 النتيجة':'▶ التالي'}];if(P.phase==='pick')return [{c:'next',l:'اكشف'}];if(P.phase==='clue')return [{c:'next',l:'تخطَّ التلميح'}];return []},
  view(V){const P=V.pub,T=P.T;
    if(P.phase==='end'){const r=P.end;if(r.w===-1&&r.rank)return `${soloHead(V,r,'أفضل ملمّح بالألوان')}<div class="rank">${r.rank.map(([u,s],i,A)=>`<div><span>${rkIcon(A,i)}</span><span>${esc(V.name(u))}</span><b>${s}</b></div>`).join('')}</div></div>`;return TG_winTeams(V)}
    if(P.phase==='ready')return `<div class="card" style="text-align:center"><div class="hic">${window.TG_ART?`<div class="hart">${window.TG_ART}</div>`:'🎨'}</div><p class="big" style="font-size:30px">${P.n} أدوار</p>${grid(null,null)}<p class="hint">${V.isHost?'اضغط ابدأ تحت':'ننتظر المضيف'}</p></div>`;
    const head=`<div class="card" style="text-align:center"><span class="tag">الدور ${T.no} من ${P.n}</span><p class="hint">اللي يلمّح: <b>${esc(V.name(T.g))}</b></p>${T.clue?`<p class="big" style="font-size:38px">"${esc(T.clue)}"</p>`:''}</div>`;
    if(P.phase==='clue'){if(V.me===T.g){const tg=V.priv.target;return head+`<div class="card"><p class="hint">هذا لونك السري، لمّح له بكلمة أو كلمتين (بدون اسم اللون الصريح أحسن)</p><div class="sw" style="background:${tg!=null?col(tg%C,Math.floor(tg/C)):'#ccc'}"></div><div class="sgrow"><input class="tin" data-k="lc" placeholder="تلميحك" autocomplete="off"><button class="btn p" data-lc>أرسل</button></div></div>`+grid(null,tg)}
      return head+V.wait(`${esc(V.name(T.g))} يفكر بتلميح…`,'جهز عيونك 👀')}
    if(P.phase==='pick'){const n=Object.keys(P.picks||{}).length;if(V.me===T.g)return head+`<div class="sentbox">ينتظرون اختياراتهم (${n})</div>`;
      if(V.role!=='player'||(!V.solo&&V.myT<0))return head+`<p class="hint">اختاروا ${n}</p>`+grid(null,null);
      if(P.picks&&P.picks[V.me])return head+`<div class="sentbox">✓ اخترت</div>`;
      const z=window._lz;return head+(z==null?`<p class="hint">1) اضغط المنطقة القريبة من اللون</p>`+grid('zone',null):`<p class="hint">2) اختر الخانة بالضبط</p>`+zoom(z)+`<button class="btn s" data-zb>رجوع للشبكة</button>`)}
    const r=P.rev;const mk={};for(const u in r.picks){(mk[r.picks[u]]=mk[r.picks[u]]||[]).push(u)}
    return head+grid(null,r.tg,mk,V)+`<div class="card"><div class="rv">${Object.keys(r.picks).map(u=>`<div class="rvi"><span>${esc(V.name(u))}</span><b>${dist(r.picks[u],r.tg)===0?'🎯':dist(r.picks[u],r.tg)+' خانة'}</b><em class="${r.ps[u]?'':'z'}">+${r.ps[u]}</em></div>`).join('')}<div class="rvi" style="background:var(--lime)"><span>${esc(V.name(T.g))} (الملمّح)</span><b></b><em>+${r.gp}</em></div></div></div>`}
});
function grid(mode,hl,mk,V){let h='';for(let y=0;y<Rw;y++)for(let x=0;x<C;x++){const i=y*C+x;const z=Math.floor(y/BH)*(C/BW)+Math.floor(x/BW);
  h+=`<i style="background:${col(x,y)}" class="${hl===i?'hl':''}" ${mode==='zone'?`data-z="${z}"`:''}>${mk&&mk[i]?`<s>${mk[i].length}</s>`:''}</i>`}
  return `<div class="cg ${mode==='zone'?'zn':''}">${h}</div>`}
function zoom(z){const zx=(z%(C/BW))*BW,zy=Math.floor(z/(C/BW))*BH;let h='';for(let y=zy;y<zy+BH;y++)for(let x=zx;x<zx+BW;x++){const i=y*C+x;h+=`<button style="background:${col(x,y)}" data-lp="${i}"></button>`}return `<div class="zg">${h}</div>`}
document.addEventListener('click',e=>{const P=TGV.pub;if(!P)return;
  const z=e.target.closest('[data-z]');if(z){window._lz=+z.dataset.z;TGV.rerender();TG.SND.tap();return}
  if(e.target.closest('[data-zb]')){window._lz=null;TGV.rerender();return}
  const p=e.target.closest('[data-lp]');if(p){TGV.act({k:'pick',c:+p.dataset.lp});window._lz=null;TG.SND.ok();return}
  const c=e.target.closest('[data-lc]');if(c){const i=document.querySelector('input[data-k="lc"]');const v=(i.value||'').trim();if(!v)return;TGV.act({k:'clue',v});c.disabled=true;TG.SND.ok()}});
let lastK=null;setInterval(()=>{const P=TGV.pub;const k=P&&P.T&&P.T.no;if(k!==lastK){lastK=k;window._lz=null}},300);
document.getElementById('gamecss').textContent=`.cg{display:grid;grid-template-columns:repeat(${C},1fr);gap:2px;border:var(--ol);border-radius:12px;overflow:hidden;box-shadow:var(--hs);background:var(--ink);padding:2px}.cg i{aspect-ratio:1;display:grid;place-items:center;position:relative}.cg i.hl{outline:3px solid #fff;outline-offset:-3px;box-shadow:0 0 0 2px var(--ink) inset;z-index:1}.cg i s{text-decoration:none;font:800 10px var(--fd);background:#fff;border-radius:50%;width:15px;height:15px;display:grid;place-items:center;border:1.5px solid var(--ink)}.cg.zn i{cursor:pointer}.zg{display:grid;grid-template-columns:repeat(${BW},1fr);gap:6px}.zg button{aspect-ratio:1;border:var(--ol);border-radius:12px;box-shadow:var(--hs3)}.zg button:active{transform:translate(2px,2px)}.sw{height:90px;border:var(--ol);border-radius:14px;box-shadow:var(--hs3)}`;
})();
