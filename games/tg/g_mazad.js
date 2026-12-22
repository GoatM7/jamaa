/* مزاد الكلمات — زاود عن نفسك أو عن زميلك */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Dt=()=>window.TG_DATA_mazad||{q:[]};
const mate=E=>E.pub.cfg.mode==='mate';
function rot(E,ctx,t,not){const a=ctx.active(t).filter(p=>p.uid!==not);if(!a.length)return null;E.eng.ri=E.eng.ri||{};const k=t+(not?'p':'b');const i=(E.eng.ri[k]||0)%a.length;E.eng.ri[k]=i+1;return a[i].uid}
function start(E,ctx){E.pub.k++;if(E.pub.k>=E.pub.n)return finish(E,ctx);
  const c=ctx.pick(Dt().q,1)[0];if(!c)return finish(E,ctx);E.eng.cat=c.q;
  const t0=E.pub.k%2===0?E.eng.first:1-E.eng.first;
  const bd={0:rot(E,ctx,0),1:rot(E,ctx,1)};
  E.pub.R={no:E.pub.k+1,t0,turn:t0,bd,bid:null,perf:null,count:0,log:[]};E.pub.cat=mate(E)?null:c.q;
  if(mate(E))[0,1].forEach(t=>{if(bd[t])E.priv[bd[t]]={...(E.priv[bd[t]]||{}),cat:c.q}});
  E.pub.phase='bid';ctx.setTimer(+E.pub.cfg.btime||45,'bid')}
function settle(E,ctx){const R=E.pub.R;ctx.clearTimer();if(!R.bid){R.bid={n:1,t:R.turn};}
  const t=R.bid.t;R.perf=mate(E)?(rot(E,ctx,t,R.bd[t])||R.bd[t]):R.bd[t];R.counter=R.bd[1-t];
  E.pub.cat=E.eng.cat;Object.keys(E.priv).forEach(u=>{if(E.priv[u])delete E.priv[u].cat});E.pub.phase='go'}
function end(E,ctx,ok){ctx.clearTimer();const R=E.pub.R;const t=R.bid.t;E.pub.score[ok?t:1-t]++;R.ok=ok;E.pub.phase='rev'}
function finish(E,ctx){const s=E.pub.score;if(s[0]===s[1]&&(E.eng.tbN||0)<10&&E.pub.n){E.eng.tbN=(E.eng.tbN||0)+1;E.pub.tb=true;E.pub.n+=2;E.pub.phase='tbready';return}ctx.end({w:s[0]===s[1]?-1:(s[0]>s[1]?0:1)})}
TG.register({data:true,
  init(E,cfg){E.pub.n=(+cfg.rounds||3)*2;E.pub.k=-1;E.eng.first=Math.random()<.5?0:1;E.pub.phase='ready'},
  ctl(E,c,a,ctx){const P=E.pub;if(c==='next'){if(['ready','rev','tbready'].includes(P.phase))start(E,ctx);else if(P.phase==='bid')settle(E,ctx);else if(P.phase==='perf')end(E,ctx,P.R.count>=P.R.bid.n)}
    if(c==='cnt'&&P.phase==='perf'){P.R.count=Math.max(0,P.R.count+(+a.d||0));if(P.R.count>=P.R.bid.n)end(E,ctx,true)}},
  act(E,u,a,ctx){const P=E.pub,R=P.R;if(!R)return;
    if(P.phase==='bid'&&R.bd[R.turn]===u){
      if(a.k==='raise'){const n=Math.round(+a.n);const cur=R.bid?R.bid.n:0;if(!(n>cur&&n<=200))return;R.bid={n,t:R.turn};R.log.push({t:R.turn,n});R.turn=1-R.turn;ctx.setTimer(+P.cfg.btime||45,'bid')}
      else if(a.k==='pass'&&R.bid){settle(E,ctx)}}
    else if(P.phase==='go'&&a.k==='start'&&(u===R.perf||u===R.counter)){P.phase='perf';ctx.setTimer(+P.cfg.time||60,'perf')}
    else if(P.phase==='perf'&&a.k==='cnt'&&(u===R.counter||(u===R.bd[1-R.bid.t]))){R.count=Math.max(0,R.count+(+a.d>0?1:-1));if(R.count>=R.bid.n)end(E,ctx,true)}},
  timeout(E,k,ctx){if(k==='bid'&&E.pub.phase==='bid'){const R=E.pub.R;if(!R.bid)R.bid={n:1,t:R.turn};settle(E,ctx)}else if(k==='perf'&&E.pub.phase==='perf')end(E,ctx,E.pub.R.count>=E.pub.R.bid.n)},
  bar(V){const P=V.pub;if(['ready','rev','tbready'].includes(P.phase))return [{c:'next',l:'▶ الجولة التالية'}];if(P.phase==='bid')return [{c:'next',l:'ثبّت المزايدة'}];if(P.phase==='perf')return [{c:'cnt',l:'+1',x:{d:1}},{c:'cnt',l:'−1',x:{d:-1}},{c:'next',l:'إنهاء'}];return []},
  view(V){const P=V.pub,R=P.R,T=V.teams;
    if(P.phase==='end')return TG_winTeams(V);
    if(['ready','tbready'].includes(P.phase))return `<div class="card" style="text-align:center"><div class="hic">${P.phase==='tbready'?'⚔️':'🔨'}</div><p class="big" style="font-size:30px">${P.phase==='tbready'?'تعادل! جولتين حسم':(P.cfg.mode==='mate'?'زاود عن زميلك':'زاود عن نفسك')}</p><p class="hint">${V.isHost?'اضغط من الشريط تحت':'ننتظر المضيف'}</p></div>`;
    const cat=P.cat||V.priv.cat;const head=`<div class="card" style="text-align:center"><span class="tag">الجولة ${R.no} من ${P.n}</span>${cat?`<p class="hint">عدّد أكبر عدد من</p><p class="big" style="font-size:clamp(26px,8vw,40px)">${esc(cat)}</p>`:`<p class="big" style="font-size:30px">🤫 الموضوع سري</p><p class="hint">بس المزايدين يشوفونه</p>`}</div>`;
    const bidBox=`<div class="bidb">${[0,1].map(t=>`<div style="--tc:${T[t].c}" class="${R.bid&&R.bid.t===t?'on':''}"><small>${T[t].sh} ${esc(T[t].n)}</small><b>${esc(V.name(R.bd[t]))}</b>${R.bid&&R.bid.t===t?`<em>${R.bid.n}</em>`:''}</div>`).join('')}</div>`;
    if(P.phase==='bid'){const mine=R.bd[R.turn]===V.me;const cur=R.bid?R.bid.n:0;
      return head+bidBox+(mine?`<div class="card"><p class="hint">${P.cfg.mode==='mate'?'كم تتوقع زميلك يقدر يعدّد؟':'كم تقدر تعدّد؟'}</p><div class="bnum"><button class="btn s" data-bd="-1">−</button><b id="bn">${Math.max(cur+1,+(window._bn||0))}</b><button class="btn s" data-bd="1">+</button></div><div class="row2"><button class="btn p" data-raise>زاود</button>${R.bid?`<button class="btn d" data-pass>خلّه له</button>`:''}</div></div>`:`<p class="hint">دور ${esc(V.name(R.bd[R.turn]))} يزاود…</p>`)}
    const pf=`<p class="hint">اللي يعدّد</p><p class="big" style="font-size:30px">${esc(V.name(R.perf))}</p><p class="hint">المطلوب: ${R.bid.n}</p>`;
    if(P.phase==='go')return head+`<div class="card" style="text-align:center">${pf}${V.me===R.perf||V.me===R.counter?`<button class="btn p" data-go2>▶ ابدأ العد</button>`:'<p class="hint">ننتظر البداية…</p>'}</div>`;
    if(P.phase==='perf'){const cnt=V.me===R.counter;return head+`<div class="card" style="text-align:center">${pf}<p class="cnt">${R.count}<small style="font-size:.4em;color:var(--mut)"> / ${R.bid.n}</small></p>${cnt?`<div class="row2"><button class="btn s" data-cnt="-1">−1 تراجع</button><button class="btn ok" data-cnt="1">+1 صح</button></div><p class="hint">أنت تعد إجاباته الصحيحة</p>`:`<p class="hint">${esc(V.name(R.counter))} يعد الإجابات</p>`}</div>`}
    return head+`<div class="ansbox" style="${R.ok?'':'background:#ffd6d6'}"><small>${R.ok?'نجح! 🎉':'ما وصل 😅'}</small><b>${R.count} / ${R.bid.n}</b><small>نقطة لـ${esc(T[R.ok?R.bid.t:1-R.bid.t].n)}</small></div>`}
});
document.addEventListener('click',e=>{const P=TGV.pub;if(!P||!P.R)return;
  const b=e.target.closest('[data-bd]');if(b){const cur=P.R.bid?P.R.bid.n:0;let v=Math.max(cur+1,+(window._bn||0))+(+b.dataset.bd);window._bn=Math.max(cur+1,v);document.getElementById('bn').textContent=window._bn;TG.SND.tap();return}
  if(e.target.closest('[data-raise]')){const cur=P.R.bid?P.R.bid.n:0;const n=Math.max(cur+1,+(window._bn||0));TGV.act({k:'raise',n});window._bn=n+1;TG.SND.ok();return}
  if(e.target.closest('[data-pass]')){TGV.act({k:'pass'});return}
  if(e.target.closest('[data-go2]')){TGV.act({k:'start'});TG.SND.ok();return}
  const c=e.target.closest('[data-cnt]');if(c){TGV.act({k:'cnt',d:+c.dataset.cnt,n:Date.now()});if(+c.dataset.cnt>0){TG.SND.ok();TGV.flash('#0fae7a')}}});
document.getElementById('gamecss').textContent=`.bidb{display:grid;grid-template-columns:1fr 1fr;gap:10px}.bidb div{background:#fff;border:var(--ol);border-radius:14px;box-shadow:3px 3px 0 var(--tc);padding:10px;text-align:center;display:grid}.bidb div.on{background:color-mix(in srgb,var(--tc) 15%,#fff)}.bidb small{color:var(--tc);font-weight:800}.bidb em{font:800 34px var(--fd);font-style:normal;color:var(--tc)}.bnum{display:grid;grid-template-columns:70px 1fr 70px;gap:10px;align-items:center}.bnum b{font:800 52px var(--fd);text-align:center}`;
})();
