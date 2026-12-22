/* محرك الجولات المشترك: سؤال ← إجابات (فردي أو فرق) ← كشف ← نقاط */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LBL=['أ','ب','ج','د','هـ','و'];
window.TGROUND=function(D){
  const solo=E=>E.pub.cfg.mode==='solo'||D.soloOnly;
  const each=E=>solo(E)||D.each;               // كل لاعب يرسل بنفسه
  function who(E,ctx){/* من المطلوب منهم الإرسال */
    const subj=E.pub.subj;
    if(solo(E))return ctx.players().filter(p=>p.on&&p.uid!==subj).map(p=>p.uid);
    if(D.each)return ctx.players().filter(p=>p.t>=0&&p.on&&p.uid!==subj).map(p=>p.uid);
    return [0,1].filter(t=>ctx.active(t).some(p=>p.uid!==subj));
  }
  function start(E,ctx,tb){
    let item;
    if(tb){const r=ctx.pick(D.pool(ctx,E),1);item=r[0];E.pub.tb=true}
    else{E.pub.i++;if(E.pub.i>=E.pub.n)return finish(E,ctx);item=E.eng.list[E.pub.i]}
    if(!item)return finish(E,ctx,true);
    const P=D.prep(E,item,ctx);E.eng.sec=P.secret;E.eng.item=item;
    E.pub.q={qid:'q'+(tb?'tb':E.pub.i)+'_'+ctx.now()%100000,...P.pub};
    E.eng.subs={};E.pub.done={};E.pub.wrong={};E.pub.lock={};E.pub.lastWrong=null;E.pub.rev=null;ctx.clearSug();
    if(D.mem){E.pub.phase='mem';E.pub.q.memEnd=ctx.now()+D.mem(E)*1000;ctx.setTimer(D.mem(E),'mem');return}
    if(D.subject){E.pub.phase='subj';E.pub.subj=D.subject(E,ctx);ctx.setTimer(+E.pub.cfg.time?Math.max(20,+E.pub.cfg.time):0,'subj');return}
    openQ(E,ctx)}
  function openQ(E,ctx){E.pub.phase='q';E.pub.q.start=ctx.now();if(D.onOpen)D.onOpen(E,ctx);const t=+E.pub.cfg.time||0;if(t)ctx.setTimer(t,'q');else ctx.clearTimer()}
  function allIn(E,ctx){if(D.isDone)return D.isDone(E,ctx,who(E,ctx));const w=who(E,ctx);return w.length&&w.every(k=>E.eng.subs[k]!=null)}
  function reveal(E,ctx){
    if(E.pub.phase!=='q')return;ctx.clearTimer();
    if(!each(E)){[0,1].forEach(t=>{if(E.eng.subs[t]==null){const v=ctx.topSug(t,E.pub.q.qid,D.kind==='num'?'num':D.kind==='choice'?'choice':'text');if(v!=null){E.eng.subs[t]={v,ts:ctx.now(),auto:1};ctx.log('انتهى الوقت: انرسل أكثر اقتراح عليه 👍 لـ'+ctx.teams()[t].n)}}})}
    E.eng.veto={};E.eng.mg={};const R=D.score(E,E.eng.subs,ctx)||{pts:{}};applyR(E,ctx,R,1);
    const subs={};for(const k in E.eng.subs)subs[k]=E.eng.subs[k].v;
    E.pub.rev={...R,subs,ans:E.eng.sec,mk:D.mkeys?D.mkeys(E,E.eng.subs):null};E.pub.phase='rev'}
  function applyR(E,ctx,R,sg){
    if(solo(E)){E.pub.ps=E.pub.ps||{};for(const u in R.pts)E.pub.ps[u]=(E.pub.ps[u]||0)+sg*R.pts[u]}
    else{const tp={0:0,1:0};
      if(D.each){for(const u in R.pts){const t=ctx.teamOf(u);if(t>=0)tp[t]+=R.pts[u]}}else{for(const k in R.pts)tp[k]+=R.pts[k]}
      if(R.team){tp[0]=R.team[0];tp[1]=R.team[1]}
      [0,1].forEach(t=>E.pub.score[t]=(E.pub.score[t]||0)+sg*tp[t]);R.tp=tp}}
  /* المضيف يلغي جواب غير صحيح بعد الكشف (للألعاب اللي تسمح) */
  /* المضيف يعدّل بعد الكشف: يلغي جواب، أو يدمج جوابين بنفس المعنى، وتنحسب النقاط من جديد */
  function rescore(E,ctx,mut){const P=E.pub;
    const old=D.score(E,E.eng.subs,ctx)||{pts:{}};applyR(E,ctx,old,-1);mut();
    const R=D.score(E,E.eng.subs,ctx)||{pts:{}};applyR(E,ctx,R,1);P.rev={...P.rev,...R,veto:{...(E.eng.veto||{})},mg:{...(E.eng.mg||{})},mk:D.mkeys?D.mkeys(E,E.eng.subs):null}}
  function editable(E,u){const P=E.pub;return P.phase==='rev'&&!P.tb&&D.vetoable&&E.eng.subs&&E.eng.subs[u]!=null}
  function veto(E,ctx,u){if(!editable(E,u))return;rescore(E,ctx,()=>{E.eng.veto=E.eng.veto||{};if(E.eng.veto[u])delete E.eng.veto[u];else E.eng.veto[u]=1})}
  function merge(E,ctx,c,u){if(!editable(E,u)||!D.mkey)return;const P=E.pub,mg=E.eng.mg=E.eng.mg||{};
    const root=k=>{let n=0;while(mg[k]&&n++<50)k=mg[k];return k};const ku=D.mkey(E.eng.subs[u].v);
    if(c==='msel'){P.rev={...P.rev,msel:P.rev.msel===u?null:u};return}
    if(c==='merge'){const a=P.rev.msel;if(!a||a===u||!E.eng.subs[a]){P.rev={...P.rev,msel:null};return}
      const ra=root(D.mkey(E.eng.subs[a].v)),rb=root(ku);P.rev={...P.rev,msel:null};if(ra===rb)return;rescore(E,ctx,()=>{mg[rb]=ra})}
    if(c==='unmerge'){rescore(E,ctx,()=>{if(mg[ku])delete mg[ku];else for(const k in mg)if(root(k)===ku)delete mg[k]})}}
  function finish(E,ctx,afterTb){
    if(solo(E)){const arr=Object.entries(E.pub.ps||{}).sort((a,b)=>b[1]-a[1]);
      if(!afterTb&&arr.length>1&&arr[0][1]===arr[1][1]&&arr[0][1]>0&&!D.noTb){E.pub.phase='tbready';return}
      ctx.end({w:-1,soloWinner:arr[0]&&arr[0][1]>0?ctx.name(arr[0][0]):null,rank:arr.slice(0,20),tie:arr.length>1&&arr[0][1]===arr[1][1]})}
    else{const s=E.pub.score;if(s[0]===s[1]&&!afterTb&&!D.noTb){E.pub.phase='tbready';return}ctx.end({w:s[0]===s[1]?-1:(s[0]>s[1]?0:1)})}}
  const G={
    data:true,
    init(E,cfg,ctx){const n=+cfg.rounds||10;const list=ctx.pick(D.pool(ctx,E),n);E.eng.list=list;E.pub.n=list.length;E.pub.i=-1;E.pub.ps={};E.pub.phase='ready';
      if(!list.length)ctx.log('ما فيه محتوى يناسب اختيارك');else if(list.length<n)ctx.log(`المتاح في اختيارك ${list.length} بس`)},
    ctl(E,c,a,ctx){const P=E.pub;
      if(c==='veto'&&a&&a.u){veto(E,ctx,a.u);return}
      if((c==='msel'||c==='merge'||c==='unmerge')&&a&&a.u){merge(E,ctx,c,a.u);return}
      if(c==='next'){if(P.phase==='rev'&&P.tb)finish(E,ctx,true);else if(P.phase==='ready'||P.phase==='rev')start(E,ctx);else if(P.phase==='tbready')start(E,ctx,true);else if(P.phase==='q')reveal(E,ctx);else if(P.phase==='mem'){ctx.clearTimer();openQ(E,ctx)}else if(P.phase==='subj'){/* تخطي صاحب الدور */P.subjSkip=1;start(E,ctx)}}},
    act(E,u,a,ctx){const P=E.pub;
      if(P.phase==='subj'&&a.k==='subj'&&u===P.subj&&a.qid===P.q.qid){E.eng.sec=D.subjAns?D.subjAns(E,a.v):a.v;openQ(E,ctx);return}
      if(P.phase!=='q'||a.k!=='submit'||a.qid!==P.q.qid)return;if(u===P.subj)return;
      let key;if(each(E)){if(!solo(E)&&ctx.teamOf(u)<0)return;key=u}else{const t=ctx.teamOf(u);if(t<0||u!==P.cap[t])return;key=t}
      if(E.eng.subs[key]!=null)return;const lk=solo(E)?u:'t'+ctx.teamOf(u);if(D.lockWrong){P.lock=P.lock||{};if(P.lock[lk])return}
      const ts=typeof a._ts==='number'?a._ts:ctx.now();if(P.tm&&P.tm.run&&ts>P.tm.end+1000)return;
      const v=D.clean?D.clean(a.v,E):a.v;if(v==null||v==='')return;
      if(D.retry){const ok=D.retry(E,v,ctx);if(!ok){P.wrong=P.wrong||{};P.wrong[key]=(P.wrong[key]||0)+1;P.lastWrong={k:key,v:String(v),at:ctx.now()};if(D.lockWrong){P.lock[lk]=1;if(allIn(E,ctx))reveal(E,ctx)}return}}
      E.eng.subs[key]={v,ts,by:u};P.done[key]=1;if(D.lockWrong&&!solo(E)){P.lock[lk]=1;P.done[lk]=1}if(allIn(E,ctx))reveal(E,ctx)},
    timeout(E,k,ctx){if(k==='mem'&&E.pub.phase==='mem'){openQ(E,ctx);return}if(k==='q')reveal(E,ctx);else if(k==='subj'&&E.pub.phase==='subj'){ctx.log('صاحب الدور ما جاوب، نكمل');start(E,ctx)}},
    onPlayers(E,ctx){if(E.pub.phase==='q'&&allIn(E,ctx))reveal(E,ctx)},
    bar(V){const P=V.pub;if(P.phase==='ready')return P.n?[{c:'next',l:'▶ ابدأ'}]:[];if(P.phase==='rev')return [{c:'next',l:P.tb||P.i+1>=P.n?'🏁 النتيجة':'التالي ◀'}];if(P.phase==='q'||P.phase==='mem')return [{c:'next',l:P.phase==='mem'?'خلص الحفظ':'اكشف الآن'}];if(P.phase==='tbready')return [{c:'next',l:'⚔️ جولة الحسم'}];if(P.phase==='subj')return [{c:'next',l:'تخطَّ الدور'}];return []},
    view(V){const P=V.pub;if(P.phase==='end')return endView(V);
      if(P.phase==='ready'&&!P.n)return `<div class="card" style="text-align:center"><div class="hic">🤷</div><p class="big" style="font-size:24px">ما فيه محتوى يناسب اختياركم</p><p class="hint">${V.isHost?'ارجع للغرفة وغيّر الفئات أو الصعوبة':'ننتظر المضيف يغيّر الإعدادات'}</p></div>`;
      if(P.phase==='ready')return `<div class="card" style="text-align:center"><div class="hic">${window.TG_ART?`<div class="hart">${window.TG_ART}</div>`:(D.icon||'🎯')}</div><p class="big" style="font-size:32px">${P.n===1?'جولة وحدة':P.n===2?'جولتين':P.n+' '+(P.n>10?'جولة':'جولات')}</p><p class="hint">${V.isHost?'اضغط ابدأ من الشريط تحت':'ننتظر المضيف يبدأ'}</p></div>`;
      if(P.phase==='tbready')return `<div class="card" style="text-align:center"><div class="hic">⚔️</div><p class="big" style="font-size:30px">تعادل!</p><p class="hint">جولة حسم وحدة تحدد الفائز</p></div>`;
      const q=P.q;if(!q)return V.wait('لحظات…');
      const head=`<div class="card"><span class="tag">${P.tb?'جولة الحسم':`جولة ${P.i+1} من ${P.n}`}</span>${D.qView(V,q)}</div>`;
      if(P.phase==='subj')return head+D.subjView(V,q);
      if(P.phase==='mem')return head+D.memView(V,q);
      if(P.phase==='rev')return head+D.revView(V,q,P.rev)+tally(V);
      /* q */
      const iAmSubj=P.subj===V.me;if(iAmSubj)return head+`<div class="sentbox">الكل يحاول يتوقع جوابك… 👀</div>`;
      if(V.role!=='player'||(!isSolo(V)&&V.myT<0))return head+progress(V)+(V.role==='org'&&D.secretView?V.secret(D.secretView(V)):'');
      if(eachV(V)&&D.lockWrong){const lk=isSolo(V)?V.me:'t'+V.myT;const mine=P.done&&P.done[V.me];const teamGot=!isSolo(V)&&P.done&&P.done[lk];const lock=P.lock&&P.lock[lk];return head+(mine?`<div class="sentbox">✓ صح! ${isSolo(V)?'ننتظر الباقين':'جبتها لفريقك'}</div>`:teamGot?`<div class="sentbox">✓ فريقك جابها</div>`:lock?`<div class="sentbox" style="background:#ffe3e3">🔒 ${isSolo(V)?'جوابك غلط، تنتظر نهاية الجولة':'فريقكم جاوب غلط، تنتظرون نهاية الجولة'}</div>`:input(V,q))+progress(V)}
      if(eachV(V)){const done=P.done&&P.done[V.me];const wr=P.wrong&&P.wrong[V.me];return head+(wr&&!done?`<p class="hint" style="color:var(--no);font-weight:800">✗ غلط (${wr}) جرّب مرة ثانية</p>`:'')+(done?`<div class="sentbox">✓ أرسلت، ننتظر الباقين</div>`+progress(V):input(V,q))}
      const dn=P.done&&P.done[V.myT];
      if(D.kind==='order')return head+(dn?`<div class="sentbox">✓ أرسل الكابتن ترتيب الفريق</div>`:(V.isCap?input(V,q):`<div class="sug" style="--tc:${V.teams[V.myT].c}">${orderList(q,[],true)}<p class="hint">تناقشوا، والكابتن ${esc(V.name(P.cap[V.myT]))} يرتّب ويرسل</p></div>`))+progress(V);
      return head+`<div data-qid="${q.qid}" data-kind="${D.kind==='num'?'num':D.kind==='choice'?'choice':'text'}">${V.sugPanel({qid:q.qid,kind:D.kind==='num'?'num':D.kind==='choice'?'choice':'text',opts:q.opts,label:i=>LBL[i],done:!!dn})}</div>`+progress(V)}
  };
  const isSolo=V=>V.solo||!!D.soloOnly;
  function eachV(V){return isSolo(V)||!!D.each}
  function progress(V){const P=V.pub,d=Object.keys(P.done||{}).filter(k=>!/^t[01]$/.test(k)).length;const tot=eachV(V)?V.players().filter(p=>p.on&&p.uid!==P.subj&&(isSolo(V)||p.t>=0)).length:2;return `<p class="hint">أرسل ${d} من ${tot}</p>`}
  function tally(V){const P=V.pub;if(isSolo(V)){const arr=Object.entries(P.ps||{}).sort((a,b)=>b[1]-a[1]).slice(0,8);return `<div class="card"><h3 style="margin:0;text-align:center;font-size:18px">الترتيب</h3><div class="rank">${arr.map(([u,s],i,A)=>`<div><span>${rkIcon(A,i)}</span><span>${esc(V.name(u))}</span><b>${s}</b></div>`).join('')}</div></div>`}return ''}
  function endView(V){const r=V.pub.end;if(!isSolo(V))return TG_winTeams(V);
    return `${soloHead(V,r)}<div class="rank">${(r.rank||[]).map(([u,s],i,A)=>`<div><span>${rkIcon(A,i)}</span><span>${esc(V.name(u))}</span><b>${s}</b></div>`).join('')}</div></div>`}
  /* ---- أدوات الإدخال ---- */
  let ord=[];let ordQ=null;
  function orderList(q,sel,ro){return `<div class="ordl">${q.items.map((t,i)=>{const k=sel.indexOf(i);return `<button class="ordi ${k>=0?'on':''}" ${ro?'disabled':`data-ord="${i}"`}><span>${k>=0?k+1:''}</span><b>${esc(t)}</b></button>`}).join('')}</div>`}
  function input(V,q){
    if(D.inputView)return D.inputView(V,q);
    if(D.kind==='choice')return `<div class="chs">${q.opts.map((o,i)=>`<button class="ch" data-pick="${i}"><span>${LBL[i]}</span><b>${esc(o)}</b></button>`).join('')}</div>`;
    if(D.kind==='order'){if(ordQ!==q.qid){ord=[];ordQ=q.qid}return `<p class="hint">${esc(q.how||'اضغط بالترتيب')}</p>${orderList(q,ord)}<div class="row2"><button class="btn s" data-ordx>من جديد</button><button class="btn p" data-ordsend ${ord.length<q.items.length?'disabled':''}>أرسل</button></div>`}
    const num=D.kind==='num';return `<div class="sgrow"><input class="tin" data-k="in-${q.qid}" ${num?'inputmode="decimal"':''} placeholder="${num?'اكتب رقم':'اكتب جوابك'}" autocomplete="off" enterkeyhint="send"><button class="btn p" data-direct>أرسل</button></div>`}
  const digits=s=>String(s).replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/[\u06F0-\u06F9]/g,d=>d.charCodeAt(0)-0x6F0).replace(/[٫,]/g,'.');
  document.addEventListener('click',e=>{const P=TGV.pub;if(!P||!P.q)return;const q=P.q;
    const pk=e.target.closest('[data-pick]');if(pk&&P.phase==='q'){TGV.act({k:'submit',qid:q.qid,v:+pk.dataset.pick});TG.SND.pop();return}
    const sp=e.target.closest('[data-subj]');if(sp&&P.phase==='subj'){TGV.act({k:'subj',qid:q.qid,v:+sp.dataset.subj});TG.SND.ok();sp.closest('.chs').querySelectorAll('button').forEach(b=>b.disabled=true);return}
    const o=e.target.closest('[data-ord]');if(o){const i=+o.dataset.ord;const k=ord.indexOf(i);if(k>=0)ord.splice(k);else ord.push(i);TG.SND.tap();TGV.rerender();return}
    if(e.target.closest('[data-ordx]')){ord=[];TGV.rerender();return}
    if(e.target.closest('[data-ordsend]')){if(ord.length<q.items.length)return;TGV.act({k:'submit',qid:q.qid,v:ord.join(',')});TG.SND.ok();return}
    const d=e.target.closest('[data-direct]');if(d){const inp=d.parentNode.querySelector('input');let v=(inp.value||'').trim();if(!v)return;if(D.kind==='num'){v=TG.num(v);if(isNaN(v)){TG.toast('اكتب رقم صحيح، مثل 1500 أو 2.5');return}}TGV.act({k:'submit',qid:q.qid,v});TG.SND.ok();inp.value='';d.disabled=true}});
  document.getElementById('gamecss').textContent+=`.ordl{display:grid;gap:8px}.ordi{display:grid;grid-template-columns:38px 1fr;align-items:center;gap:10px;min-height:56px;padding:6px 10px;border:var(--ol);border-radius:14px;background:#fff;box-shadow:var(--hs3);text-align:start;font-weight:700}.ordi span{width:34px;height:34px;border-radius:10px;border:2px dashed var(--ink);display:grid;place-items:center;font:800 18px var(--fd)}.ordi.on{background:var(--lime)}.ordi.on span{background:var(--ink);color:#fff;border-style:solid}.ordi:disabled{opacity:1}
.rv{display:grid;gap:8px}.rvi{display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:center;background:#fff;border:2px solid var(--ink);border-radius:12px;padding:8px 10px;font-weight:600}.rvi b{font-family:var(--fd);direction:ltr}.rvi em{font-style:normal;font:800 14px var(--fd);background:var(--lime);border:2px solid var(--ink);border-radius:8px;padding:0 8px;direction:ltr}.rvi em.z{background:#eee}
.ansbox{text-align:center;background:var(--lime);border:var(--ol);border-radius:16px;box-shadow:var(--hs);padding:12px}.ansbox small{display:block;font-weight:700;color:var(--ink);opacity:.7}.ansbox b{font:800 clamp(26px,8vw,40px)/1.2 var(--fd);overflow-wrap:anywhere}`;
  G.util={esc,LBL,solo,orderList};
  TG.register(G);return G};
})();
