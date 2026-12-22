/* كلمة وحدة — كل واحد يكتب تلميح بكلمة، والمكرر ينشطب */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Dt=()=>window.TG_DATA_kalima||{q:[]};
const coop=E=>E.pub.cfg.mode==='coop';
function writers(E,ctx){const g=E.pub.turn.g;return ctx.players().filter(p=>p.on&&p.uid!==g&&(coop(E)||p.t===E.pub.turn.t))}
function startTurn(E,ctx){E.pub.k++;if(E.pub.k>=E.pub.n)return finish(E,ctx);
  const t=coop(E)?-1:(E.pub.k%2===0?E.eng.first:1-E.eng.first);
  const pool=coop(E)?ctx.players().filter(p=>p.on):ctx.active(t);if(!pool.length){return finish(E,ctx)}
  const key=coop(E)?'a':t;E.eng.gi=E.eng.gi||{};const i=(E.eng.gi[key]||0)%pool.length;E.eng.gi[key]=i+1;
  const w=ctx.pick(pool.length?Dt().q:[],1)[0];if(!w)return finish(E,ctx);E.eng.word=w;
  E.pub.turn={t,g:pool[i].uid,no:E.pub.k+1};E.pub.phase='clue';E.pub.done={};E.eng.clues={};E.pub.clues=null;E.pub.rev=null;
  writers(E,ctx).forEach(p=>E.priv[p.uid]={...(E.priv[p.uid]||{}),word:w.w});if(E.priv[E.pub.turn.g])delete E.priv[E.pub.turn.g].word;
  ctx.setTimer(+E.pub.cfg.time||60,'clue')}
function closeClues(E,ctx){const AR=ctx.AR,W=AR.norm(E.eng.word.w).replace(/ /g,'');const groups={};
  for(const u in E.eng.clues){const c=E.eng.clues[u];const k=AR.norm(c).replace(/ /g,'');(groups[k]=groups[k]||[]).push(u)}
  const list=[];for(const k in groups){const us=groups[k];const bad=k.includes(W)||W.includes(k)&&k.length>2;us.forEach(u=>list.push({u,c:E.eng.clues[u],x:us.length>1?'dup':bad?'bad':''}))}
  E.pub.clues=list;Object.keys(E.priv).forEach(u=>{if(E.priv[u])delete E.priv[u].word});E.pub.phase='guess';ctx.setTimer(+E.pub.cfg.gtime||45,'guess')}
function reveal(E,ctx,guess){ctx.clearTimer();const r=guess==null?'no':ctx.AR.check(guess,[E.eng.word.w],{auto:1});const ok=r!=='no';
  if(ok){if(coop(E))E.pub.coop=(E.pub.coop||0)+1;else E.pub.score[E.pub.turn.t]++}
  E.pub.rev={ok,guess:guess==null?'':String(guess),w:E.eng.word.w,near:r==='near'};E.pub.phase='rev'}
function finish(E,ctx){if(coop(E))return ctx.end({w:-1,coop:E.pub.coop||0,of:E.pub.n});const s=E.pub.score;
  if(s[0]===s[1]&&!E.pub.tb&&E.pub.n){E.pub.tb=true;E.pub.n+=2;E.pub.phase='tbready';return}ctx.end({w:s[0]===s[1]?-1:(s[0]>s[1]?0:1)})}
TG.register({data:true,
  init(E,cfg,ctx){const r=+cfg.rounds||5;E.pub.n=coop(E)?r:r*2;E.pub.k=-1;E.eng.first=Math.random()<.5?0:1;E.pub.phase='ready'},
  ctl(E,c,a,ctx){const P=E.pub;if(c==='next'){if(P.phase==='ready'||P.phase==='rev'||P.phase==='tbready')startTurn(E,ctx);else if(P.phase==='clue')closeClues(E,ctx);else if(P.phase==='guess')reveal(E,ctx,null)}},
  act(E,u,a,ctx){const P=E.pub;
    if(P.phase==='clue'&&a.k==='clue'&&u!==P.turn.g&&writers(E,ctx).some(p=>p.uid===u)&&E.eng.clues[u]==null){let c=String(a.v||'').trim().split(/\s+/)[0].slice(0,24);if(!c)return;E.eng.clues[u]=c;P.done[u]=1;if(writers(E,ctx).every(p=>E.eng.clues[p.uid]!=null))closeClues(E,ctx)}
    else if(P.phase==='guess'&&a.k==='guess'&&u===P.turn.g)reveal(E,ctx,String(a.v||'').slice(0,40))},
  timeout(E,k,ctx){if(k==='clue'&&E.pub.phase==='clue')closeClues(E,ctx);else if(k==='guess'&&E.pub.phase==='guess')reveal(E,ctx,null)},
  bar(V){const P=V.pub;if(['ready','rev','tbready'].includes(P.phase))return [{c:'next',l:P.phase==='rev'&&P.k+1>=P.n?'🏁 النتيجة':'▶ الدور التالي'}];if(P.phase==='clue')return [{c:'next',l:'أغلق التلميحات'}];if(P.phase==='guess')return [{c:'next',l:'انتهى وقته'}];return []},
  view(V){const P=V.pub,T=P.turn;
    if(P.phase==='end'){const r=P.end;if(r.coop!=null)return `<div class="win"><div class="cup">🤝</div><p class="big">${r.coop} من ${r.of}</p><p class="hint">${r.coop===r.of?'كاملة! فريق خرافي':'عدد الكلمات اللي خمنتوها مع بعض'}</p></div>`;return TG_winTeams(V)}
    if(P.phase==='ready'||P.phase==='tbready')return `<div class="card" style="text-align:center"><div class="hic">${P.phase==='tbready'?'⚔️':'☝️'}</div><p class="big" style="font-size:30px">${P.phase==='tbready'?'تعادل! دور حسم لكل فريق':'جاهزين؟'}</p><p class="hint">${V.isHost?'اضغط من الشريط تحت':'ننتظر المضيف'}</p></div>`;
    const head=`<div class="card" style="text-align:center"><span class="tag">${T.t>=0?V.teams[T.t].sh+' '+esc(V.teams[T.t].n)+' • ':''}الدور ${T.no} من ${P.n}</span><p class="hint">اللي يخمّن</p><p class="big" style="font-size:32px">${esc(V.name(T.g))}</p></div>`;
    const amG=V.me===T.g;const amW=!amG&&V.role==='player'&&(P.cfg.mode==='coop'||V.myT===T.t);
    if(P.phase==='clue'){const d=Object.keys(P.done||{}).length;
      if(amG)return head+`<div class="tg-wait"><div class="spin"></div><h3>ربعك يكتبون لك تلميحات…</h3><p>${d} كتبوا للحين</p></div>`;
      if(amW){const w=V.priv.word;if(P.done&&P.done[V.me])return head+`<div class="sentbox">✓ أرسلت تلميحك</div><p class="hint">${d} كتبوا</p>`;
        return head+`<div class="card" style="text-align:center"><p class="hint">الكلمة السرية</p><p class="big" style="font-size:40px">${esc(w||'…')}</p></div><div class="sgrow"><input class="tin" data-k="clue" placeholder="تلميح بكلمة وحدة" autocomplete="off" enterkeyhint="send"><button class="btn p" data-clue>أرسل</button></div><p class="hint">⚠️ لو أحد كتب نفس تلميحك ينشطب الاثنين</p>`}
      return head+(V.role==='org'&&V.eng&&V.eng.word?V.secret('الكلمة: '+esc(V.eng.word.w)):'')+`<p class="hint">الفريق الثاني يكتب تلميحاته… (${d})</p>`}
    const cl=`<div class="clz">${(P.clues||[]).map(c=>`<div class="cz ${c.x?'x':''}"><b>${esc(c.c)}</b><small>${esc(V.name(c.u))}${c.x==='dup'?' • مكرر':c.x==='bad'?' • ممنوع':''}</small></div>`).join('')||'<p class="hint">ما فيه تلميحات</p>'}</div>`;
    const vis=amG?`<div class="clz">${(P.clues||[]).filter(c=>!c.x).map(c=>`<div class="cz"><b>${esc(c.c)}</b></div>`).join('')||'<p class="hint">كل التلميحات انشطبت! 😅</p>'}</div>`:cl;
    if(P.phase==='guess'){if(amG)return head+vis+`<div class="sgrow"><input class="tin" data-k="g" placeholder="وش الكلمة؟" autocomplete="off" enterkeyhint="send"><button class="btn p" data-guess>جاوب</button></div><p class="hint">محاولة وحدة بس</p>`;
      return head+cl+`<p class="hint">ننتظر ${esc(V.name(T.g))} يخمّن… لا تساعدونه 🤐</p>`}
    const r=P.rev;return head+`<div class="ansbox" style="${r.ok?'':'background:#ffd6d6'}"><small>${r.ok?'صح! 🎉':'غلط'}</small><b>${esc(r.w)}</b><small>${r.guess?'جوابه: "'+esc(r.guess)+'"':'ما جاوب'}</small></div>`+cl}
});
document.addEventListener('click',e=>{const P=TGV.pub;
  const c=e.target.closest('[data-clue]');if(c){const i=document.querySelector('input[data-k="clue"]');const v=(i.value||'').trim();if(!v)return;TGV.act({k:'clue',v});TG.SND.ok();i.value='';c.disabled=true;return}
  const g=e.target.closest('[data-guess]');if(g){const i=document.querySelector('input[data-k="g"]');const v=(i.value||'').trim();if(!v)return;TGV.act({k:'guess',v});TG.SND.ok();g.disabled=true}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const i=e.target.closest('input[data-k="clue"],input[data-k="g"]');if(!i)return;const b=document.querySelector(i.dataset.k==='clue'?'[data-clue]':'[data-guess]');if(b)b.click()});
document.getElementById('gamecss').textContent=`.clz{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}.cz{display:grid;justify-items:center;background:#fff;border:var(--ol);border-radius:14px;box-shadow:var(--hs3);padding:8px 14px;min-width:90px;animation:hop .45s cubic-bezier(.3,1.6,.5,1) backwards}.cz b{font:800 22px var(--fd)}.cz small{color:var(--mut);font-size:12px}.cz.x{background:#eee;opacity:.6}.cz.x b{text-decoration:line-through}`;
})();
