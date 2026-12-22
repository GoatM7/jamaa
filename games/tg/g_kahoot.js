/* البرق — فردي أو فريقين */
(function(){
let mineC=null;
const SH=['أ','ب','ج','د'],COL=['#6c2bd9','#c79500','#1098ad','#d6336c'];
const css=`.kq{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.kb{min-height:96px;border-radius:18px;color:#fff;font-weight:700;font-size:17px;display:grid;grid-template-rows:auto 1fr;justify-items:center;align-items:center;padding:8px;border:var(--ol);box-shadow:var(--hs3);text-align:center;overflow-wrap:anywhere;transition:transform .1s,opacity .2s}
.kb i{font-style:normal;font-size:20px;line-height:1;width:36px;height:36px;display:grid;place-items:center;border-radius:10px;background:rgba(255,255,255,.25);border:2px solid rgba(255,255,255,.6);font-weight:800}
.kb:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink)}
.kb.dim{opacity:.28}.kb.right{outline:4px solid var(--ink);outline-offset:2px}
.kb .ct{font:800 14px var(--fd);background:rgba(0,0,0,.25);border-radius:999px;padding:0 8px}
.kres{text-align:center;display:grid;gap:4px;justify-items:center}
.kres .pts{font:800 44px/1 var(--fd);direction:ltr}
.kres.ok .pts{color:var(--ok)}.kres.no .pts{color:var(--no)}
.avg{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.avg div{border:var(--ol);box-shadow:3px 3px 0 var(--tc);background:#fff;border-radius:14px;padding:8px;text-align:center;font-weight:700}
.avg b{display:block;font:800 26px var(--fd);color:var(--tc);direction:ltr}
body[data-role="screen"] .kb{min-height:150px;font-size:28px}`;
document.getElementById('gamecss').textContent=css;

function pool(ctx){const D=window.TG_DATA_kahoot||{q:[]};const c=ctx.cfg();let p=D.q;
  if(c.cats&&c.cats.length)p=p.filter(x=>c.cats.includes(x.c));if(c.diff&&c.diff!=='mix')p=p.filter(x=>x.d===({easy:1,mid:2,hard:3})[c.diff]);return p}
function eligible(E,ctx){return E.pub.cfg.mode==='solo'?ctx.players():ctx.players().filter(p=>p.t>=0)}
function nextQ(E,ctx,tb){
  let item;
  if(tb){const rest=pool(ctx).filter(x=>!(E.eng.usedIds||[]).includes(x.id));item=ctx.pick(rest.length?rest:pool(ctx),1)[0];E.pub.tb=true}
  else{E.pub.i++;if(E.pub.i>=E.pub.n){return finish(E,ctx)}item=E.eng.list[E.pub.i]}
  if(!item){return finish(E,ctx,true)}
  const order=ctx.shuffle([0,1,2,3]);
  E.eng.cur={a:order.indexOf(item.a),id:item.id,src:item.src||''};
  const dur=+E.pub.cfg.time||20;
  E.pub.q={qid:'k'+(E.pub.tb?'tb':E.pub.i),text:item.q,opts:order.map(k=>item.o[k]),start:ctx.now(),dur};
  E.pub.ans={};E.eng.ans={};E.pub.rev=null;E.pub.phase='q';
  ctx.setTimer(dur,'q');
}
function reveal(E,ctx){
  if(E.pub.phase!=='q')return;ctx.clearTimer();
  const a=E.eng.cur.a,dur=E.pub.q.dur*1000,el=eligible(E,ctx);
  const dist=[0,0,0,0],pts={};let fast=null;
  for(const u in E.eng.ans){const r=E.eng.ans[u];dist[r.c]++;if(r.c===a){const p=Math.max(0,Math.round(1000*(1-r.t/(2*dur))));pts[u]=p;if(!fast||r.t<fast.t)fast={u,t:r.t}}else pts[u]=0}
  E.pub.ps=E.pub.ps||{};
  el.forEach(p=>{E.pub.ps[p.uid]=(E.pub.ps[p.uid]||0)+(pts[p.uid]||0)});
  const tavg={};
  if(E.pub.cfg.mode!=='solo'){[0,1].forEach(t=>{const mem=el.filter(p=>p.t===t&&(p.on||E.eng.ans[p.uid]));const s=mem.reduce((x,p)=>x+(pts[p.uid]||0),0);tavg[t]=mem.length?Math.round(s/mem.length):0;E.pub.score[t]=(E.pub.score[t]||0)+tavg[t]})}
  E.pub.rev={a,dist,pts,tavg,fast:fast?{u:fast.u,s:+(fast.t/1000).toFixed(1)}:null,src:E.eng.cur.src};
  E.pub.phase='rev';
  if(E.pub.tb){finish(E,ctx,true)}
}
function finish(E,ctx,afterTb){
  const solo=E.pub.cfg.mode==='solo';
  if(solo){const ps=E.pub.ps||{};const arr=Object.entries(ps).sort((x,y)=>y[1]-x[1]);
    if(!afterTb&&arr.length>1&&arr[0][1]===arr[1][1]&&arr[0][1]>0){E.pub.phase='tbready';return}
    ctx.end({w:-1,soloWinner:arr[0]?ctx.name(arr[0][0]):null,rank:arr.slice(0,20),tie:arr.length>1&&arr[0][1]===arr[1][1]})}
  else{const s=E.pub.score;if(s[0]===s[1]&&!afterTb){E.pub.phase='tbready';return}ctx.end({w:s[0]===s[1]?-1:(s[0]>s[1]?0:1)})}
}
TG.register({
  data:true,
  init(E,cfg,ctx){const n=+cfg.rounds||12;const list=ctx.pick(pool(ctx),n);E.eng.list=list;E.pub.n=list.length;E.pub.i=-1;E.pub.phase='ready';E.pub.ps={};
    if(list.length<n)ctx.log(`الأسئلة المتاحة في اختيارك ${list.length} بس`)},
  ctl(E,c,a,ctx){if(c==='next'){if(E.pub.phase==='ready'||E.pub.phase==='rev')nextQ(E,ctx);else if(E.pub.phase==='tbready')nextQ(E,ctx,true);else if(E.pub.phase==='q')reveal(E,ctx)}},
  act(E,u,a,ctx){
    if(a.k!=='ans'||E.pub.phase!=='q')return;const c=+a.c;if(!(c>=0&&c<4))return;if(E.eng.ans[u])return;
    if(!eligible(E,ctx).some(p=>p.uid===u))return;
    if(a.qid!==E.pub.q.qid)return;const ts=typeof a._ts==='number'?a._ts:ctx.now();const tm=E.pub.tm;if(tm&&tm.run&&ts>tm.end+1000)return;const rem=tm?(tm.run?Math.max(0,(tm.end-ts)/1000):tm.left):Math.max(0,E.pub.q.dur-(ts-E.pub.q.start)/1000);const t=Math.max(0,Math.min(E.pub.q.dur*1000,(E.pub.q.dur-rem)*1000));
    E.eng.ans[u]={c,t};E.pub.ans[u]=1;
    const act=eligible(E,ctx).filter(p=>p.on);if(act.every(p=>E.eng.ans[p.uid]))reveal(E,ctx)},
  timeout(E,k,ctx){if(k==='q')reveal(E,ctx)},
  onPlayers(E,ctx){if(E.pub.phase==='q'){const act=eligible(E,ctx).filter(p=>p.on);if(act.length&&act.every(p=>E.eng.ans[p.uid]))reveal(E,ctx)}},
  bar(V){const ph=V.pub.phase;if(ph==='ready')return [{c:'next',l:'▶ ابدأ'}];if(ph==='rev')return [{c:'next',l:V.pub.i+1>=V.pub.n?'🏁 النتيجة':'التالي ◀'}];if(ph==='tbready')return [{c:'next',l:'⚔️ سؤال الحسم'}];if(ph==='q')return [{c:'next',l:'اكشف الآن'}];return []},
  view(V){
    const P=V.pub,esc=V.esc;const solo=V.solo;const role=V.role;
    const progress=P.n?`<span class="tag">${P.tb?'سؤال الحسم':`سؤال ${Math.max(1,P.i+1)} من ${P.n}`}</span>`:'';
    if(P.phase==='end')return endView(V);
    if(P.phase==='ready')return `<div class="card">${progress}<p class="big">⚡ جاهزين؟</p><p class="hint">${solo?'كل واحد يلعب لحاله':'نقاط الفريق = متوسط نقاط أعضائه'} • ${P.n} سؤال • ${P.cfg.time} ثانية</p>${V.isHost?'':'<p class="hint">ننتظر المضيف يبدأ…</p>'}</div>${board(V)}`;
    if(P.phase==='tbready')return `<div class="card"><p class="big">⚔️ تعادل!</p><p class="hint">سؤال حسم واحد يفصل بينكم</p></div>`;
    const q=P.q;const answered=Object.keys(P.ans||{}).length,tot=V.players().filter(p=>solo||p.t>=0).length;
    const canAns=role==='player'&&(solo||V.myT>=0);
    if(P.phase==='q'){
      const mine=P.ans&&P.ans[V.me];
      const btns=q.opts.map((o,i)=>`<button class="kb" style="background:${COL[i]}" ${canAns&&!mine?`data-k="${i}"`:'disabled'}><i>${SH[i]}</i><span>${esc(o)}</span></button>`).join('');
      const sec=role==='org'&&V.eng&&V.eng.cur?V.secret(`الصح: ${SH[V.eng.cur.a]} ${esc(q.opts[V.eng.cur.a])}`):'';
      return `<div class="card">${progress}<p class="qt">${esc(q.text)}</p></div>${sec}${mine?`<div class="tg-wait"><h3>✓ تم! اخترت ${esc(q.opts[mineC]??'')}</h3><p>بانتظار الباقين (${answered}/${tot})</p></div>`:`<div class="kq">${btns}</div>`}${!canAns?`<p class="hint">جاوب ${answered} من ${tot}</p>`:''}`;
    }
    if(P.phase==='rev'){const r=P.rev;const my=r.pts[V.me];
      const btns=q.opts.map((o,i)=>`<div class="kb ${i===r.a?'right':'dim'}" style="background:${COL[i]}"><i>${SH[i]}</i><span>${esc(o)}</span><span class="ct">${r.dist[i]}</span></div>`).join('');
      const me=canAns?(my==null?`<div class="kres no"><b>ما جاوبت</b><span class="pts">0</span></div>`:`<div class="kres ${my>0?'ok':'no'}"><b>${my>0?'صح! 🎉':'خطأ'}</b><span class="pts">+${V.fmtN(my)}</span></div>`):'';
      const avg=solo?'':`<div class="avg">${[0,1].map(t=>`<div style="--tc:${V.teams[t].c}">${V.teams[t].sh} ${esc(V.teams[t].n)}<b>+${V.fmtN(r.tavg[t]||0)}</b></div>`).join('')}</div>`;
      return `<div class="card">${progress}<p class="qt">${esc(q.text)}</p></div><div class="kq">${btns}</div>${me}${avg}${r.fast?`<p class="hint">⚡ الأسرع: ${esc(V.name(r.fast.u))} (${r.fast.s} ثانية)</p>`:''}${r.src?`<p class="hint">المصدر: ${esc(r.src)}</p>`:''}${solo?board(V):''}`;
    }
    return V.wait('لحظات…');
  },
  after(V){}
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b||b.disabled)return;const P=TGV.pub;if(P.phase!=='q')return;mineC=+b.dataset.k;TGV.act({k:'ans',c:mineC,qid:P.q.qid});TG.SND.pop();TGV.vib(30);document.querySelectorAll('.kb').forEach(x=>x.disabled=true);b.style.outline='4px solid #1d1630'});
function board(V){const P=V.pub;if(!V.solo)return '';const arr=Object.entries(P.ps||{}).sort((a,b)=>b[1]-a[1]).slice(0,8);if(!arr.length)return '';
  return `<div class="card"><b style="text-align:center">الترتيب</b><div class="rank">${arr.map(([u,s],i,A)=>`<div><span>${rkIcon(A,i)}</span><span>${V.esc(V.name(u))}</span><b>${V.fmtN(s)}</b></div>`).join('')}</div></div>`}
function endView(V){const r=V.pub.end;const esc=V.esc;
  if(V.solo){return `${soloHead(V,r,'بطل البرق')}<div class="rank">${(r.rank||[]).map(([u,s],i,A)=>`<div><span>${rkIcon(A,i)}</span><span>${esc(V.name(u))}</span><b>${V.fmtN(s)}</b></div>`).join('')}</div></div>`}
  return TG_winTeams(V)}
})();
