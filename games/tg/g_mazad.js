/* مزاد الكلمات — زاود عن نفسك أو عن زميلك */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Dt=()=>window.TG_DATA_mazad||{q:[]};
const mate=E=>E.pub.cfg.mode==='mate';
/* ترتيب عشوائي ثابت لكل فريق، وكل جولة يتغير المزايد واللي يعدّد عنه (أ يزاود عن ب، ب عن ج، ج عن أ…) */
/* ترتيب ثابت لكل فريق (عشوائي من البداية): اللي يزاود ياخذ دوره بالترتيب، واللي طلع يتخطاه الدور، و"خويه" هو اللي بعده بالترتيب من المتصلين */
function pair(E,ctx,t){const act=ctx.active(t);if(!act.length)return [null,null];E.eng.rot=E.eng.rot||{};if(!E.eng.rot['m'+t])E.eng.rot['m'+t]={o:ctx.shuffle(act.map(p=>p.uid)),i:0,c:{}};
  const b=ctx.rot('m'+t,act,0);return [b,mateOf(E,t,act,b)]}
function mateOf(E,t,act,b){const r=E.eng.rot['m'+t],on=act.map(p=>p.uid);const j=r.o.indexOf(b);let m=b;for(let s=1;s<r.o.length;s++){const u=r.o[(j+s)%r.o.length];if(on.includes(u)&&u!==b){m=u;break}}return m}
function start(E,ctx){E.pub.k++;if(E.pub.k>=E.pub.n)return finish(E,ctx);
  const t0=E.pub.k%2===0?E.eng.first:1-E.eng.first;
  const p0=pair(E,ctx,0),p1=pair(E,ctx,1);deal(E,ctx,t0,{0:p0[0],1:p1[0]},mate(E)?{0:p0[1],1:p1[1]}:{0:p0[0],1:p1[0]})}
/* موضوع جديد لنفس المزايدين (بداية الجولة، أو المضيف غيّر الموضوع أو اللاعب) */
function deal(E,ctx,t0,bd,pf){const c=ctx.pick(Dt().q,1)[0];if(!c)return finish(E,ctx);E.eng.cat=c.q;Object.keys(E.priv).forEach(u=>{if(E.priv[u])delete E.priv[u].cat});
  E.pub.R={no:E.pub.k+1,t0,turn:t0,bd,pf,bid:null,perf:null,count:0,log:[],dn:(E.pub.dn=(E.pub.dn||0)+1)};E.pub.cat=mate(E)?null:c.q;
  if(mate(E))[0,1].forEach(t=>{if(bd[t])E.priv[bd[t]]={...(E.priv[bd[t]]||{}),cat:c.q}});
  E.pub.phase='bid';ctx.setTimer(+E.pub.cfg.btime||45,'bid')}
function swapBidder(E,ctx,t){const R=E.pub.R,act=ctx.active(t);const u=ctx.rotSwap('m'+t,act,R.bd[t],0);if(!u)return false;const bd={...R.bd,[t]:u},pf={...R.pf,[t]:mate(E)?mateOf(E,t,act,u):u};deal(E,ctx,R.t0,bd,pf);return true}
function settle(E,ctx){const R=E.pub.R;ctx.clearTimer();if(!R.bid){R.bid={n:1,t:R.turn};}
  const t=R.bid.t;let pf=R.pf[t];const on=ctx.active(t).map(p=>p.uid);
  if(mate(E)&&!on.includes(pf)){pf=on.find(u=>u!==R.bd[t])||R.bd[t]}if(!mate(E))pf=R.bd[t];
  R.perf=pf;R.knows=pf===R.bd[t];R.counter=R.bd[1-t];
  if(!mate(E))E.pub.cat=E.eng.cat;E.pub.phase='go'}
/* اللي يعدّد يضغط جاهز: عد تنازلي 3، 2، 1 وبعدها يطلع الموضوع ويبدأ الوقت مع بعض */
function goCd(E,ctx){const R=E.pub.R;R.cdEnd=ctx.now()+3000;E.pub.phase='cd';ctx.setTimer(3,'cd')}
function goPerf(E,ctx){E.pub.cat=E.eng.cat;Object.keys(E.priv).forEach(u=>{if(E.priv[u])delete E.priv[u].cat});E.pub.phase='perf';ctx.setTimer(+E.pub.cfg.time||60,'perf')}
function end(E,ctx,ok){ctx.clearTimer();const R=E.pub.R;const t=R.bid.t;E.pub.score[ok?t:1-t]++;R.ok=ok;E.pub.phase='rev'}
function finish(E,ctx){const s=E.pub.score;if(s[0]===s[1]&&(E.eng.tbN||0)<999&&E.pub.n){E.eng.tbN=(E.eng.tbN||0)+1;E.pub.tb=true;E.pub.k=E.pub.n-1;E.pub.n+=2;E.pub.phase='tbready';return}ctx.end({w:s[0]===s[1]?-1:(s[0]>s[1]?0:1)})}
TG.register({data:true,
  init(E,cfg,ctx){const RR=ctx.rnd(cfg.rounds||'p1');E.pub.n=(RR.pp?Math.max(1,Math.max(ctx.active(0).length,ctx.active(1).length))*RR.pp:(RR.n||3))*2;E.pub.k=-1;E.eng.first=Math.random()<.5?0:1;E.pub.phase='ready'},
  ctl(E,c,a,ctx){const P=E.pub;
    if(P.phase==='bid'&&c==='newq'){ctx.log('المضيف غيّر الموضوع');deal(E,ctx,P.R.t0,P.R.bd,P.R.pf);return}
    if(P.phase==='bid'&&c==='chp'){if(swapBidder(E,ctx,P.R.turn))ctx.log('المضيف غيّر المزايد، وموضوع جديد');else ctx.log('ما فيه لاعب ثاني متصل بالفريق');return}
    if(c==='next'){if(['ready','rev','tbready'].includes(P.phase))start(E,ctx);else if(P.phase==='bid')settle(E,ctx);else if(P.phase==='go')goCd(E,ctx);else if(P.phase==='cd'){ctx.clearTimer();goPerf(E,ctx)}else if(P.phase==='perf')end(E,ctx,P.R.count>=P.R.bid.n)}
    if(c==='cnt'&&P.phase==='perf'){if(+a.d>0&&P.R.count+1>=P.R.bid.n)ctx.snap('آخر إجابة');P.R.count=Math.max(0,P.R.count+(+a.d||0));if(P.R.count>=P.R.bid.n)end(E,ctx,true)}},
  act(E,u,a,ctx){const P=E.pub,R=P.R;if(!R)return;
    if(P.phase==='bid'&&R.bd[R.turn]===u){
      if(a.k==='raise'){const n=Math.round(+a.n);const cur=R.bid?R.bid.n:0;if(!(n>cur&&n<=200))return;R.bid={n,t:R.turn};R.log.push({t:R.turn,n});R.turn=1-R.turn;ctx.setTimer(+P.cfg.btime||45,'bid')}
      else if(a.k==='pass'&&R.bid){settle(E,ctx)}}
    else if(P.phase==='go'&&a.k==='start'&&u===R.perf){goCd(E,ctx)}
    else if(P.phase==='perf'&&a.k==='cnt'&&(u===R.counter||(u===R.bd[1-R.bid.t]))){if(+a.d>0&&R.count+1>=R.bid.n)ctx.snap('آخر إجابة');R.count=Math.max(0,R.count+(+a.d>0?1:-1));if(R.count>=R.bid.n)end(E,ctx,true)}},
  /* اللي بيعدّد طلع قبل ما يبدأ: يعدّد بداله واحد متصل من فريقه */
  onDrop(E,ctx){const P=E.pub,R=P.R;
    if(R&&P.phase==='bid'){for(const t of [0,1])if(R.bd[t]&&!ctx.active(t).some(p=>p.uid===R.bd[t])&&ctx.active(t).length){const nm=ctx.name(R.bd[t]);if(swapBidder(E,ctx,t)){ctx.log(nm+' طلع، المزاد للي بعده بموضوع جديد');return true}}return false}
    /* اللي يعد الإجابات انقطع: يعد بداله واحد من فريقه */let ch=false;if(R&&R.bid&&['go','cd','perf'].includes(P.phase)){const oa=ctx.active(1-R.bid.t).map(p=>p.uid);if(oa.length&&!oa.includes(R.counter)){ctx.log(ctx.name(R.counter)+' طلع، يعد بداله '+ctx.name(oa[0]));R.counter=oa[0];ch=true}}
    if(!R||P.phase!=='go'||!R.bid)return ch;const t=R.bid.t;const on=ctx.active(t).map(p=>p.uid);if(on.includes(R.perf)||!on.length)return ch;
    ctx.log(ctx.name(R.perf)+' طلع، يعدّد بداله واحد من فريقه');R.perf=on.includes(R.bd[t])&&mate(E)?(on.find(u=>u!==R.bd[t])||R.bd[t]):(on.includes(R.bd[t])?R.bd[t]:on[0]);R.knows=R.perf===R.bd[t];return true},
  timeout(E,k,ctx){if(k==='cd'&&E.pub.phase==='cd'){goPerf(E,ctx);return}if(k==='bid'&&E.pub.phase==='bid'){const R=E.pub.R;if(!R.bid)R.bid={n:1,t:R.turn};settle(E,ctx)}else if(k==='perf'&&E.pub.phase==='perf')end(E,ctx,E.pub.R.count>=E.pub.R.bid.n)},
  bar(V){const P=V.pub;if(['ready','rev','tbready'].includes(P.phase))return [{c:'next',l:P.phase==='ready'?'▶ ابدأ':P.phase==='rev'&&P.k+1>=P.n?'🏁 النتيجة':'▶ الجولة التالية'}];if(P.phase==='bid')return [{c:'next',l:'ثبّت المزايدة'},{c:'newq',l:'⏭ موضوع ثاني',cls:''},{c:'chp',l:'🔄 تغيير لاعب',cls:''}];if(P.phase==='go')return [{c:'next',l:'▶ ابدأ عنه'}];if(P.phase==='perf')return [{c:'cnt',l:'+1',x:{d:1}},{c:'cnt',l:'−1',x:{d:-1}},{c:'next',l:'إنهاء'}];return []},
  view(V){const P=V.pub,R=P.R,T=V.teams;
    if(P.phase==='end')return TG_winTeams(V);
    if(['ready','tbready'].includes(P.phase))return `<div class="card" style="text-align:center"><div class="hic">${P.phase==='tbready'?'⚔️':'🔨'}</div><p class="big" style="font-size:30px">${P.phase==='tbready'?'تعادل! جولتين حسم':(P.cfg.mode==='mate'?'زاود عن خويك':'زاود عن نفسك')}</p><p class="hint">${V.isHost?'اضغط من الشريط تحت':'ننتظر المضيف'}</p></div>`;
    const cat=P.cat||V.priv.cat;const head=`<div class="card" style="text-align:center"><span class="tag">الجولة ${R.no} من ${P.n}</span>${cat?`<p class="hint">عدّد أكبر عدد من</p><p class="big" style="font-size:clamp(26px,8vw,40px)">${esc(cat)}</p>`:`<p class="big" style="font-size:30px">🤫 الموضوع سري</p><p class="hint">${R&&Object.values(R.pf||{}).includes(V.me)&&!Object.values(R.bd||{}).includes(V.me)?'خويك يزاود عنك، وما تشوف الموضوع لين تبدأ تعدّد':'بس المزايدين يشوفونه'}</p>`}</div>`;
    const bidBox=`<div class="bidb">${[0,1].map(t=>`<div style="--tc:${T[t].c}" class="${R.bid&&R.bid.t===t?'on':''}"><small>${T[t].sh} ${esc(T[t].n)}</small><b>${esc(V.name(R.bd[t]))}</b>${P.cfg.mode==='mate'&&R.pf&&R.pf[t]&&R.pf[t]!==R.bd[t]?`<span class="mfor">يزاود عن ${esc(V.name(R.pf[t]))}</span>`:''}${R.bid&&R.bid.t===t?`<em>${R.bid.n}</em>`:''}</div>`).join('')}</div>`;
    if(P.phase==='bid'){const mine=R.bd[R.turn]===V.me;const cur=R.bid?R.bid.n:0;
      return head+bidBox+(mine?`<div class="card"><p class="hint">${P.cfg.mode==='mate'?`كم تتوقع ${esc(V.name(R.pf[R.turn]))} يقدر يعدّد؟ (هو ما يدري وش الموضوع)`:'كم تقدر تعدّد؟'}</p><div class="bnum"><button class="btn s" data-bd="-1">−</button><b id="bn">${Math.max(cur+1,+(window._bn||0))}</b><button class="btn s" data-bd="1">+</button></div><button class="btn s" data-bd="5">+5</button><div class="row2"><button class="btn p" data-raise>زاود</button>${R.bid?`<button class="btn d" data-pass>خلّه له</button>`:''}</div></div>`:`<p class="hint">دور ${esc(V.name(R.bd[R.turn]))} يزاود…</p>`)}
    const pf=`<p class="hint">اللي يعدّد</p><p class="big" style="font-size:30px">${V.av(R.perf)}${esc(V.name(R.perf))}</p><p class="hint">المطلوب: ${R.bid.n}${P.cfg.mode==='mate'&&!R.knows?` • زاود عنه ${esc(V.name(R.bd[R.bid.t]))}`:''}</p>${P.cfg.mode==='mate'&&R.knows?'<p class="hint">ما فيه أحد ثاني متصل من فريقه، فيعدّد المزايد بنفسه</p>':''}`;
    if(P.phase==='go')return head+`<div class="card" style="text-align:center">${pf}${V.me===R.perf?`<p class="hint">${P.cfg.mode==='mate'?'لما تضغط يبدأ عد تنازلي، وبعده يطلع لك الموضوع ويبدأ الوقت على طول':'لما تضغط يبدأ عد تنازلي وبعده الوقت'}</p><button class="btn p" data-go2>▶ جاهز</button>`:`<p class="hint">ننتظر ${esc(V.name(R.perf))} يضغط جاهز…</p>`}</div>`;
    if(P.phase==='cd')return `<div class="card" style="text-align:center"><p class="hint">المطلوب من ${esc(V.name(R.perf))}: ${R.bid.n}</p><div class="cdn" id="cdn">${Math.max(1,Math.ceil(((R.cdEnd||0)-V.now())/1000))}</div><p class="hint">استعد… الموضوع جاي</p></div>`;
    if(P.phase==='perf'){const cnt=V.me===R.counter;return head+`<div class="card" style="text-align:center">${pf}<p class="cnt">${R.count}<small style="font-size:.4em;color:var(--mut)"> / ${R.bid.n}</small></p>${cnt?`<div class="row2"><button class="btn s" data-cnt="-1">−1 تراجع</button><button class="btn ok" data-cnt="1">+1 صح</button></div><p class="hint">أنت تعد إجاباته الصحيحة</p>`:`<p class="hint">${esc(V.name(R.counter))} يعد الإجابات</p>`}</div>`}
    return head+`<div class="ansbox" style="${R.ok?'':'background:#ffd6d6'}"><small>${R.ok?'نجح! 🎉':'ما وصل 😅'}</small><b>${R.count} / ${R.bid.n}</b><small>${esc(V.name(R.perf))}${P.cfg.mode==='mate'&&!R.knows?' (زاود عنه '+esc(V.name(R.bd[R.bid.t]))+')':''} • نقطة ${esc(V.li(T[R.ok?R.bid.t:1-R.bid.t].n))}</small></div>`}
});
document.addEventListener('click',e=>{const P=TGV.pub;if(!P||!P.R)return;
  const b=e.target.closest('[data-bd]');if(b){const cur=P.R.bid?P.R.bid.n:0;let v=Math.max(cur+1,+(window._bn||0))+(+b.dataset.bd);window._bn=Math.max(cur+1,v);document.getElementById('bn').textContent=window._bn;TG.SND.tap();return}
  if(e.target.closest('[data-raise]')){const cur=P.R.bid?P.R.bid.n:0;const n=Math.max(cur+1,+(window._bn||0));TGV.act({k:'raise',n});window._bn=n+1;TG.SND.ok();return}
  if(e.target.closest('[data-pass]')){TGV.act({k:'pass'});return}
  if(e.target.closest('[data-go2]')){TGV.act({k:'start'});TG.SND.ok();return}
  const c=e.target.closest('[data-cnt]');if(c){TGV.act({k:'cnt',d:+c.dataset.cnt,n:Date.now()});if(+c.dataset.cnt>0){TG.SND.ok();TGV.flash('#0fae7a')}}});
/* كل مزاد جديد يبدأ عداده من 1 */
let bnR=null;setInterval(()=>{const P=TGV.pub;const k=P&&P.R?P.R.dn:null;if(k!==bnR){bnR=k;window._bn=0;const b=document.getElementById('bn');if(b)TGV.rerender()}},150);
setInterval(()=>{const P=TGV.pub;if(!P||P.phase!=='cd'||!P.R)return;const el=document.getElementById('cdn');if(!el)return;const n=String(Math.max(1,Math.ceil(((P.R.cdEnd||0)-TGV.now())/1000)));if(el.textContent!==n){el.textContent=n;TG.SND.tick();TGV.vib(20)}},100);
document.getElementById('gamecss').textContent=`.cnt{font:800 clamp(60px,20vw,96px)/1.05 var(--fd);margin:2px 0}.mfor{font-size:12.5px;font-weight:700;color:var(--mut)}.cdn{font:800 clamp(100px,36vw,160px)/1 var(--fd);color:var(--gc);-webkit-text-stroke:3px var(--ink);text-shadow:6px 6px 0 var(--ink);animation:cdp 1s ease-out infinite}@keyframes cdp{0%{transform:scale(1.35);opacity:0}25%{transform:scale(1);opacity:1}100%{transform:scale(.8);opacity:.2}}.bidb{display:grid;grid-template-columns:1fr 1fr;gap:10px}.bidb div{background:#fff;border:var(--ol);border-radius:14px;box-shadow:3px 3px 0 var(--tc);padding:10px;text-align:center;display:grid}.bidb div.on{background:color-mix(in srgb,var(--tc) 15%,#fff)}.bidb small{color:var(--tc);font-weight:800}.bidb em{font:800 34px var(--fd);font-style:normal;color:var(--tc)}.bnum{display:grid;grid-template-columns:70px 1fr 70px;gap:10px;align-items:center}.bnum b{font:800 52px var(--fd);text-align:center}`;
})();
