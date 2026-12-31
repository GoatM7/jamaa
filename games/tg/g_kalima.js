/* كلمة وحدة — كل واحد يكتب تلميح بكلمة، والمكرر ينشطب */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Dt=()=>window.TG_DATA_kalima||{q:[]};
const coop=E=>E.pub.cfg.mode==='coop';
/* التلميح لازم يكون كلمة وحدة فعلًا: بدون مسافة، والتاء المربوطة والألف المقصورة ما تجي إلا آخر الكلمة (عشان ما تنلزق كلمتين) */
function badClue(c){c=String(c||'').trim();if(!c)return 'اكتب تلميح';if(/\s/.test(c))return 'كلمة وحدة بس، بدون مسافة';if(/[ةى](?=[\u0621-\u064A])/.test(c))return 'شكلها كلمتين ملزوقة! كلمة وحدة بس';if(/^[\d\u0660-\u0669]+$/.test(c))return '';if(Array.from(c.replace(/[\u064B-\u065F\u0640]/g,'')).length>13)return 'طويلة مرة، شكلها أكثر من كلمة';if(/[a-z]/i.test(c)&&/[\u0621-\u064A]/.test(c))return 'لا تخلط عربي وإنجليزي';return ''}
window.KBAD=badClue;
function writers(E,ctx){const g=E.pub.turn.g;return ctx.players().filter(p=>p.on&&p.uid!==g&&(coop(E)||p.t===E.pub.turn.t))}
function startTurn(E,ctx){E.pub.k++;if(E.pub.k>=E.pub.n)return finish(E,ctx);
  let t=coop(E)?-1:(E.pub.k%2===0?E.eng.first:1-E.eng.first);
  /* المخمّن بترتيب ثابت: اللي يطلع يتخطاه الدور */
  let g=null;if(coop(E)){const pl=ctx.players().filter(p=>p.on);const pp=E.pub.tb?0:(E.eng.pp||0);g=ctx.rot('a',pl,pp);if(g&&pp)E.pub.n=E.pub.k+1+ctx.rotLeft('a',pl,pp)}
  else{g=ctx.rot(t,ctx.active(t),0);if(!g&&ctx.active(1-t).length){t=1-t;g=ctx.rot(t,ctx.active(t),0)}}
  if(!g)return finish(E,ctx);
  begin(E,ctx,t,g)}
function begin(E,ctx,t,g){
  const c=ctx.cfg();let p=Dt().q;if(c.cats&&c.cats.length)p=p.filter(x=>c.cats.includes(x.c));if(Array.isArray(c.custom))p=p.concat(JX.custItems(JX.custNorm(c.custom)));const w=ctx.pick(ctx.unseen(p,1).length?p:Dt().q,1)[0];if(!w)return finish(E,ctx);E.eng.word=w;
  E.pub.turn={t,g,no:E.pub.k+1,dn:(E.pub.dn=(E.pub.dn||0)+1),wc:String(w.w).trim().split(/\s+/).length};E.pub.phase='clue';E.pub.done={};TG.ED.reset(E);E.eng.clues={};E.pub.clues=null;E.pub.rev=null;
  writers(E,ctx).forEach(p=>E.priv[p.uid]={...(E.priv[p.uid]||{}),word:w.w});if(E.priv[E.pub.turn.g])delete E.priv[E.pub.turn.g].word;
  ctx.setTimer(+E.pub.cfg.time||60,'clue')}
function settle(E,ctx){const w=writers(E,ctx);TG.ED.settle(E,w.length>0&&w.every(p=>E.eng.clues[p.uid]!=null))}
function closeClues(E,ctx){TG.ED.reset(E);const AR=ctx.AR,W=AR.norm(E.eng.word.w).replace(/ /g,'');const groups={};
  for(const u in E.eng.clues){const c=E.eng.clues[u];const k=AR.norm(c).replace(/ /g,'');(groups[k]=groups[k]||[]).push(u)}
  const list=[];for(const k in groups){const us=groups[k];const parts=ctx.AR.norm(E.eng.word.w).split(' ').filter(x=>x.length>2);const bad=(W.length<=2?k===W:k.includes(W))||W.includes(k)&&k.length>2||parts.some(x=>k.includes(x));us.forEach(u=>list.push({u,c:E.eng.clues[u],x:us.length>1?'dup':bad?'bad':''}))}
  E.pub.clues=list;Object.keys(E.priv).forEach(u=>{if(E.priv[u])delete E.priv[u].word});E.pub.phase='guess';ctx.setTimer(+E.pub.cfg.gtime||45,'guess')}
function reveal(E,ctx,guess){ctx.clearTimer();const r=guess==null?'no':ctx.AR.check(guess,E.eng.word.acc||[E.eng.word.w],{auto:1});const ok=r!=='no';
  if(ok){if(coop(E))E.pub.coop=(E.pub.coop||0)+1;else E.pub.score[E.pub.turn.t]++}
  E.pub.rev={ok,guess:guess==null?'':String(guess),w:E.eng.word.w,near:r==='near'};E.pub.phase='rev'}
function finish(E,ctx){if(coop(E))return ctx.end({w:-1,coop:E.pub.coop||0,of:E.pub.n});const s=E.pub.score;
  if(s[0]===s[1]&&(E.eng.tbN||0)<999&&E.pub.n){E.eng.tbN=(E.eng.tbN||0)+1;E.pub.tb=true;E.pub.k=E.pub.n-1;E.pub.n+=2;E.pub.phase='tbready';return}ctx.end({w:s[0]===s[1]?-1:(s[0]>s[1]?0:1)})}
TG.register({data:true,
  init(E,cfg,ctx){const R=ctx.rnd(cfg.rounds||'p1');E.eng.pp=coop(E)?(R.pp||0):0;const r=R.pp?(coop(E)?ctx.players().filter(p=>p.on).length:Math.max(ctx.active(0).length,ctx.active(1).length))*R.pp:R.n;E.pub.n=coop(E)?r:r*2;E.pub.k=-1;E.eng.first=Math.random()<.5?0:1;E.pub.phase='ready'},
  ctl(E,c,a,ctx){const P=E.pub;
    if((c==='newq'||c==='chp')&&['clue','guess'].includes(P.phase)){const T=P.turn;let g=T.g;if(c==='chp'){const pool=coop(E)?ctx.players().filter(p=>p.on):ctx.active(T.t);const pp=coop(E)&&!P.tb?(E.eng.pp||0):0;g=ctx.rotSwap(coop(E)?'a':T.t,pool,T.g,pp);if(!g){ctx.log('ما فيه لاعب ثاني متصل');return}if(pp)P.n=P.k+1+ctx.rotLeft('a',pool,pp);ctx.log('تغيّر المخمّن: '+ctx.name(g))}else ctx.log('المضيف غيّر الكلمة');
      ctx.clearTimer();begin(E,ctx,T.t,g);return}
    if(c==='kovr'&&P.phase==='rev'&&P.rev&&P.rev.guess){const ok=!P.rev.ok;ctx.snap('تصحيح المضيف');if(coop(E))E.pub.coop=(E.pub.coop||0)+(ok?1:-1);else E.pub.score[P.turn.t]+=(ok?1:-1);P.rev={...P.rev,ok,ovr:1};ctx.log(ok?'المضيف قبل الإجابة':'المضيف رفض الإجابة');return}
    if(c==='next'){if(P.phase==='ready'||P.phase==='rev'||P.phase==='tbready')startTurn(E,ctx);else if(P.phase==='clue')closeClues(E,ctx);else if(P.phase==='guess')reveal(E,ctx,null)}},
  act(E,u,a,ctx){const P=E.pub;
    if(P.phase==='clue'&&a.k==='clue'&&u!==P.turn.g&&writers(E,ctx).some(p=>p.uid===u)&&(E.eng.clues[u]==null||a.ed||P.ed[u]===u)){let c=String(a.v||'').trim().slice(0,24);if(!c||badClue(c))return;E.eng.clues[u]=c;P.done[u]=1;delete P.ed[u];TG.ED.mine(E,[u],'k'+P.turn.no,c,u);settle(E,ctx)}
    else if(P.phase==='clue'&&a.k==='ed'&&E.eng.clues[u]!=null){if(a.on)P.ed[u]=u;else delete P.ed[u];settle(E,ctx)}
    else if(P.phase==='guess'&&a.k==='guess'&&u===P.turn.g)reveal(E,ctx,String(a.v||'').slice(0,40))},
  /* المخمّن طلع: الدور ينتقل للي بعده بدون ما تنحسب جولة */
  /* لاعب دخل وقت كتابة التلميحات: يشوف الكلمة ويكتب معهم */
  onPlayers(E,ctx){if(E.pub.phase!=='clue'||!E.eng.word)return;writers(E,ctx).forEach(p=>{if(!(E.priv[p.uid]&&E.priv[p.uid].word))E.priv[p.uid]={...(E.priv[p.uid]||{}),word:E.eng.word.w}});settle(E,ctx)},
  onDrop(E,ctx){const P=E.pub;if(!P.turn||!['clue','guess'].includes(P.phase))return false;
    if(!ctx.players().some(p=>p.uid===P.turn.g&&p.on)){ctx.log(ctx.name(P.turn.g)+' طلع، الدور للي بعده');if(coop(E)&&!P.tb)ctx.rotBack('a',P.turn.g);ctx.clearTimer();P.k--;startTurn(E,ctx);return true}
    if(P.phase==='clue'){const w=writers(E,ctx);if(w.length&&w.every(p=>E.eng.clues[p.uid]!=null)){settle(E,ctx);return true}}return false},
  timeout(E,k,ctx){if((k==='clue'||k==='grace')&&E.pub.phase==='clue')closeClues(E,ctx);else if(k==='guess'&&E.pub.phase==='guess')reveal(E,ctx,null)},
  bar(V){const P=V.pub;if(['ready','rev','tbready'].includes(P.phase))return [{c:'next',l:P.phase==='rev'&&P.k+1>=P.n?'🏁 النتيجة':P.phase==='ready'?'▶ ابدأ':'▶ الدور التالي'}];if(P.phase==='clue')return [{c:'next',l:'أغلق التلميحات'},{c:'newq',l:'⏭ كلمة ثانية',cls:''},{c:'chp',l:'🔄 تغيير لاعب',cls:''}];if(P.phase==='guess')return [{c:'next',l:'انتهى وقته'},{c:'newq',l:'⏭ كلمة ثانية',cls:''}];return []},
  view(V){const P=V.pub,T=P.turn;
    if(P.phase==='end'){const r=P.end;if(r.coop!=null)return `<div class="win"><div class="cup">🤝</div><p class="big">${r.coop} من ${r.of}</p><p class="hint">${r.coop===r.of?'كاملة! فريق خرافي':'عدد الكلمات اللي خمنتوها مع بعض'}</p></div>`;return TG_winTeams(V)}
    if(P.phase==='ready'||P.phase==='tbready')return `<div class="card" style="text-align:center"><div class="hic">${P.phase==='tbready'?'⚔️':'☝️'}</div><p class="big" style="font-size:30px">${P.phase==='tbready'?'تعادل! دور حسم لكل فريق':'جاهزين؟'}</p><p class="hint">${V.isHost?'اضغط من الشريط تحت':'ننتظر المضيف'}</p></div>`;
    const head=`<div class="card" style="text-align:center"><span class="tag">${T.t>=0?V.teams[T.t].sh+' '+esc(V.teams[T.t].n)+' • ':''}الدور ${T.no} من ${P.n}</span><p class="hint">اللي يخمّن</p><p class="big" style="font-size:32px">${V.av(T.g)}${esc(V.name(T.g))}</p></div>`;
    const amG=V.me===T.g;const amW=!amG&&V.role==='player'&&(P.cfg.mode==='coop'||V.myT===T.t);
    if(P.phase==='clue'){const d=Object.keys(P.done||{}).length;
      if(amG)return head+`<div class="tg-wait"><div class="spin"></div><h3>ربعك يكتبون لك تلميحات…</h3><p>${d} كتبوا للحين</p></div>`+`<div class="wsh">${Array.from({length:T.wc||1}).map(()=>'<i></i>').join('')}<small>${(T.wc||1)===1?'الجواب كلمة وحدة':(T.wc===2?'الجواب كلمتين':'الجواب '+T.wc+' كلمات')}</small></div>`;
      if(amW){const w=V.priv.word;const my=V.my('k'+T.no),ed=P.done&&P.done[V.me]&&P.ed&&P.ed[V.me];if(P.done&&P.done[V.me]&&!ed)return head+`<div class="card" style="text-align:center"><p class="hint">الكلمة السرية</p><p class="big" style="font-size:32px">${esc(w||'…')}</p></div>`+V.sentBox(my&&my.v,{t:'✓ تلميحك'})+`<p class="hint">${d} كتبوا</p>`+V.edNote();
        return head+`<div class="card" style="text-align:center"><p class="hint">الكلمة السرية</p><p class="big" style="font-size:40px">${esc(w||'…')}</p></div>${ed?V.edBar():''}<div class="sgrow"><input class="tin" data-k="${ed&&my?'clue-'+T.no+'-'+my.n:'clue-'+T.dn}" data-cl ${ed&&my?`value="${esc(my.v)}"`:''} placeholder="تلميح بكلمة وحدة" autocomplete="off" enterkeyhint="send"><button class="btn p" data-clue>أرسل</button></div><p class="hint">⚠️ لو أحد كتب نفس تلميحك ينشطب الاثنين</p>`}
      return head+(V.role==='org'&&V.eng&&V.eng.word?V.secret('الكلمة: '+esc(V.eng.word.w)):'')+`<p class="hint">${T.t<0?'يكتبون التلميحات':esc(V.teams[T.t].n)+' يكتب تلميحاته'}… (${d})</p>`}
    const cl=`<div class="clz">${(P.clues||[]).map(c=>`<div class="cz ${c.x?'x':''}"><b>${esc(c.c)}</b><small>${esc(V.name(c.u))}${c.x==='dup'?' • مكرر':c.x==='bad'?' • ممنوع':''}</small></div>`).join('')||'<p class="hint">ما فيه تلميحات</p>'}</div>`;
    const vis=amG||V.role==='screen'?`<div class="clz">${(P.clues||[]).filter(c=>!c.x).map(c=>`<div class="cz"><b>${esc(c.c)}</b></div>`).join('')||'<p class="hint">كل التلميحات انشطبت! 😅</p>'}</div>`:cl;
    const shape=`<div class="wsh">${Array.from({length:T.wc||1}).map(()=>'<i></i>').join('')}<small>${(T.wc||1)===1?'الجواب كلمة وحدة':(T.wc===2?'الجواب كلمتين':'الجواب '+T.wc+' كلمات')}</small></div>`;
    if(P.phase==='guess'){if(amG)return head+shape+vis+`<div class="sgrow"><input class="tin" data-gs data-k="g-${T.dn}" placeholder="وش الكلمة؟" autocomplete="off" enterkeyhint="send"><button class="btn p" data-guess>جاوب</button></div><p class="hint">محاولة وحدة بس</p>`;
      return head+shape+(V.role==='screen'?vis:cl)+`<p class="hint">ننتظر ${esc(V.name(T.g))} يخمّن… لا تساعدونه 🤐</p>`}
    const r=P.rev;return head+`<div class="kres2 ${r.ok?'ok':'no'}"><div class="kg"><small>${esc(V.name(T.g))} قال</small><b>${r.guess?esc(r.guess):'…ما جاوب'}</b></div><div class="kv">${r.ok?'✓':'✗'}</div><div class="kw"><small>الكلمة</small><b>${esc(r.w)}</b></div></div>${r.ok?'<p class="big" style="text-align:center;font-size:24px;margin:0">صح! 🎉</p>':''}${V.isHost&&r.guess?`<button class="btn s" data-ctl="kovr">${r.ok?'✗ حسبناها صح بالغلط؟ خلّها غلط':'✓ إجابته صحيحة؟ احسبها صح'}</button>`:''}`+cl}
});
document.addEventListener('click',e=>{const P=TGV.pub;
  const c=e.target.closest('[data-clue]');if(c){const i=document.querySelector('input[data-cl]');const v=(i.value||'').trim();if(!v)return;const why=badClue(v);if(why){TG.toast(why);TG.SND.bad();return}TGV.act({k:'clue',v,...(TGV.pub.ed&&TGV.pub.ed[TGV.me]?{ed:1}:{})});TG.SND.ok();i.value='';c.disabled=true;return}
  const g=e.target.closest('[data-guess]');if(g){const i=document.querySelector('input[data-gs]');const v=(i.value||'').trim();if(!v)return;TGV.act({k:'guess',v});TG.SND.ok();g.disabled=true}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const i=e.target.closest('input[data-cl],input[data-gs]');if(!i)return;const b=document.querySelector(i.dataset.cl!=null?'[data-clue]':'[data-guess]');if(b)b.click()});
document.getElementById('gamecss').textContent=`.wsh{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:4px 0 10px}.wsh i{width:64px;height:30px;border:2.5px dashed var(--ink);border-radius:10px;background:#fff}.wsh small{width:100%;text-align:center;font-weight:700;color:var(--mut)}
.kres2{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center}.kres2>div{background:#fff;border:var(--ol);border-radius:16px;box-shadow:var(--hs3);padding:10px;text-align:center;animation:hop .5s cubic-bezier(.3,1.6,.5,1) backwards}.kres2 small{display:block;color:var(--mut);font-weight:700;font-size:12px}.kres2 b{font:800 clamp(20px,6vw,28px)/1.2 var(--fd);overflow-wrap:anywhere}.kres2 .kv{width:48px;height:48px;border-radius:50%;padding:0;display:grid;place-items:center;font:800 26px var(--fd);color:#fff;animation-delay:.25s}.kres2.ok .kv{background:var(--ok)}.kres2.no .kv{background:var(--no)}.kres2.ok .kw{background:var(--lime)}.kres2 .kw{animation-delay:.4s}
.clz{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}.cz{display:grid;justify-items:center;background:#fff;border:var(--ol);border-radius:14px;box-shadow:var(--hs3);padding:8px 14px;min-width:90px;animation:hop .45s cubic-bezier(.3,1.6,.5,1) backwards}.cz b{font:800 clamp(22px,6.5vw,30px) var(--fd)}.cz small{color:var(--mut);font-size:12px}.cz.x{background:#eee;opacity:.6}.cz.x b{text-decoration:line-through}`;
})();
