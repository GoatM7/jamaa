/* محرك الجولات المشترك: سؤال ← إجابات (فردي أو فرق) ← كشف ← نقاط */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LBL=['أ','ب','ج','د','هـ','و'];
window.TGROUND=function(D){
  const solo=E=>E.pub.cfg.mode==='solo'||D.soloOnly;
  const each=E=>solo(E)||D.each;               // كل لاعب يرسل بنفسه
  function who(E,ctx){/* من المطلوب منهم الإرسال */
    const subj=E.pub.subj;
    if(solo(E))return ctx.players().filter(p=>p.on&&p.uid!==subj&&(!E.pub.tb||!E.pub.tbP||E.pub.tbP.includes(p.uid))).map(p=>p.uid);
    if(D.each)return ctx.players().filter(p=>p.t>=0&&p.on&&p.uid!==subj).map(p=>p.uid);
    return [0,1].filter(t=>ctx.active(t).some(p=>p.uid!==subj));
  }
  function start(E,ctx,tb){
    let item;
    if(tb){const r=ctx.pick(D.pool(ctx,E),1);item=r[0];E.pub.tb=true}
    else{E.pub.i++;if(E.pub.i>=E.pub.n)return finish(E,ctx);item=E.eng.list[E.pub.i]||(D.subject?ctx.pick(D.pool(ctx,E),1)[0]:null)}
    if(!item)return finish(E,ctx,true);
    begin(E,ctx,item,tb)}
  /* المضيف يغيّر السؤال: نفس الجولة بسؤال ثاني */
  function skipQ(E,ctx){const P=E.pub;if(!['cd','mem','subj','q'].includes(P.phase))return;const it=ctx.pick(D.pool(ctx,E),1)[0];if(!it){ctx.log('ما بقى سؤال بديل');return}
    ctx.clearTimer();ctx.log('المضيف غيّر السؤال');if(D.subject&&P.phase!=='cd')E.eng.keepS=P.subj;begin(E,ctx,it,!!P.tb)}
  /* المضيف يغيّر صاحب الدور */
  function chPlayer(E,ctx){const P=E.pub;if(P.phase!=='subj'||!D.swapSubj)return;const u=D.swapSubj(E,ctx,P.subj);if(!u){ctx.log('ما فيه لاعب ثاني متصل');return}ctx.log('تغيّر اللاعب: '+ctx.name(u));P.subj=u}
  function begin(E,ctx,item,tb){
    const P=D.prep(E,item,ctx);E.eng.sec=P.secret;E.eng.item=item;
    E.pub.q={qid:'q'+(tb?'tb':E.pub.i)+'_'+ctx.now()%100000,...P.pub};if(!tb&&E.eng.gold===E.pub.i)E.pub.q.gold=1;
    TG.ED.reset(E);E.eng.subs={};E.pub.done={};E.pub.wrong={};E.pub.lock={};E.pub.lastWrong=null;E.pub.rev=null;ctx.clearSug();
    E.eng.tries=[];E.eng.force={};E.eng.rej={};E.eng.tn=null;
    const f0=E.eng.noCd;delete E.eng.noCd;if((D.cd||E.pub.q.gold)&&!E.pub.q.cdDone&&!f0){E.pub.phase='cd';E.pub.q.cdEnd=ctx.now()+3000;ctx.setTimer(3,'cd');return}
    afterCd(E,ctx)}
  function afterCd(E,ctx){E.pub.q.cdDone=1;
    if(D.mem){E.pub.phase='mem';E.pub.q.memEnd=ctx.now()+D.mem(E)*1000;ctx.setTimer(D.mem(E),'mem');return}
    if(D.subject){let su=E.eng.keepS;delete E.eng.keepS;if(!su||!ctx.players().some(p=>p.uid===su&&p.on))su=D.subject(E,ctx);if(su==null){if(E.pub.tb)return finish(E,ctx,true);E.pub.n=E.pub.i;return finish(E,ctx)}E.pub.phase='subj';E.pub.subj=su;ctx.setTimer(+E.pub.cfg.time?Math.max(20,+E.pub.cfg.time):0,'subj');return}
    openQ(E,ctx)}
  function openQ(E,ctx){E.pub.phase='q';E.pub.q.start=ctx.now();if(D.onOpen)D.onOpen(E,ctx);const t=D.qtime?D.qtime(E):(+E.pub.cfg.time||0);if(t)ctx.setTimer(t,'q');else ctx.clearTimer()}
  function allIn(E,ctx){if(D.isDone)return D.isDone(E,ctx,who(E,ctx));const w=who(E,ctx);return w.length&&w.every(k=>E.eng.subs[k]!=null)}
  /* عدد أعضاء الفريق في المتوسط: المتصلين، ومعهم اللي أرسل وانقطع */
  const cntT=(E,ctx,t)=>Math.max(1,ctx.team(t).filter(p=>p.uid!==E.pub.subj&&(p.on||E.eng.subs[p.uid]!=null)).length);
  /* الكل أرسل: مهلة 5 ثواني للتعديل ثم الكشف (الحروف المبعثرة تنكشف على طول لأن الجواب صح) */
  const okEd=E=>(k,u)=>!/^[01]$/.test(k)||D.any||E.pub.cap[k]===u;
  function settle(E,ctx){if(E.pub.phase!=='q')return;const all=!!allIn(E,ctx);if(D.retry){if(all)reveal(E,ctx);return}TG.ED.settle(E,all,okEd(E))}
  function reveal(E,ctx){
    if(E.pub.phase!=='q')return;
    if(!each(E)){[0,1].forEach(t=>{if(E.eng.subs[t]==null){const v=ctx.topSug(t,E.pub.q.qid,D.kind==='num'?'num':D.kind==='choice'?'choice':'text');if(v!=null){E.eng.subs[t]={v,ts:ctx.now(),auto:1};ctx.log((ctx.timeLeft()>0?'انكشف الجواب':'انتهى الوقت')+': انرسل أكثر اقتراح عليه 👍 '+ctx.li(ctx.teams()[t].n))}}})}
    ctx.clearTimer();E.eng.veto={};E.eng.mg={};const R=D.score(E,E.eng.subs,ctx)||{pts:{}};applyR(E,ctx,R,1);
    const subs={};for(const k in E.eng.subs)subs[k]=E.eng.subs[k].v;
    E.pub.rev={...R,...dbl(E,R),subs,ans:E.eng.sec,mk:D.mkeys?D.mkeys(E,E.eng.subs):null,ver:verdicts(E,R)};E.pub.phase='rev';stat(E,R)}
  /* سؤال الذهب: النقاط المعروضة دبل مثل اللي تنضاف */
  function dbl(E,R){if(!(E.pub.q&&E.pub.q.gold))return {};const p={};for(const k in R.pts||{})p[k]=R.pts[k]*2;return {pts:p,...(R.tp?{tp:{0:R.tp[0]*2,1:R.tp[1]*2}}:{})}}
  function applyR(E,ctx,R,sg){if(E.pub.q&&E.pub.q.gold)sg*=2;
    if(solo(E)){E.pub.ps=E.pub.ps||{};const tbP=E.pub.tb&&E.pub.tbP;for(const u in R.pts){if(tbP&&!tbP.includes(u))continue;E.pub.ps[u]=Math.round(((E.pub.ps[u]||0)+sg*R.pts[u])*10)/10}}
    else{const tp={0:0,1:0};
      if(D.each){for(const u in R.pts){const t=ctx.teamOf(u);if(t>=0)tp[t]+=R.pts[u]}
        /* الفرق غير متساوية العدد: نقاط الفريق = متوسط أعضائه (عشان الفريق الأكبر ما ياخذ أفضلية) */
        if(D.teamAvg&&!R.team){const n=E.eng.tn||(E.eng.tn={0:cntT(E,ctx,0),1:cntT(E,ctx,1)});[0,1].forEach(t=>tp[t]=Math.round(tp[t]/n[t]*10)/10)}}
      else{for(const k in R.pts)tp[k]+=R.pts[k]}
      if(R.team){tp[0]=R.team[0];tp[1]=R.team[1]}
      [0,1].forEach(t=>E.pub.score[t]=Math.round(((E.pub.score[t]||0)+sg*tp[t])*10)/10);R.tp=tp}}
  /* المضيف يلغي جواب غير صحيح بعد الكشف (للألعاب اللي تسمح) */
  /* المضيف يعدّل بعد الكشف: يلغي جواب، أو يدمج جوابين بنفس المعنى، وتنحسب النقاط من جديد */
  function rescore(E,ctx,mut){const P=E.pub;
    const old=D.score(E,E.eng.subs,ctx)||{pts:{}};applyR(E,ctx,old,-1);mut();
    const R=D.score(E,E.eng.subs,ctx)||{pts:{}};applyR(E,ctx,R,1);const subs={};for(const k in E.eng.subs)subs[k]=E.eng.subs[k].v;P.rev={...P.rev,...R,...dbl(E,R),subs,veto:{...(E.eng.veto||{})},mg:{...(E.eng.mg||{})},mk:D.mkeys?D.mkeys(E,E.eng.subs):null,ver:verdicts(E,R)}}
  function editable(E,u){const P=E.pub;return P.phase==='rev'&&D.vetoable&&E.eng.subs&&E.eng.subs[u]!=null}
  function veto(E,ctx,u){if(!editable(E,u))return;rescore(E,ctx,()=>{E.eng.veto=E.eng.veto||{};if(E.eng.veto[u])delete E.eng.veto[u];else E.eng.veto[u]=1})}
  function merge(E,ctx,c,u){if(!editable(E,u)||!D.mkey)return;const P=E.pub,mg=E.eng.mg=E.eng.mg||{};
    const root=k=>{let n=0;while(mg[k]&&n++<50)k=mg[k];return k};const ku=D.mkey(E.eng.subs[u].v);
    if(c==='msel'){P.rev={...P.rev,msel:P.rev.msel===u?null:u};return}
    if(c==='merge'){const a=P.rev.msel;if(!a||a===u||!E.eng.subs[a]){P.rev={...P.rev,msel:null};return}
      const ra=root(D.mkey(E.eng.subs[a].v)),rb=root(ku);P.rev={...P.rev,msel:null};if(ra===rb)return;rescore(E,ctx,()=>{mg[rb]=ra})}
    if(c==='unmerge'){rescore(E,ctx,()=>{if(mg[ku])delete mg[ku];else for(const k in mg)if(root(k)===ku)delete mg[k]})}}
  /* قائمة الإجابات وحكمها، عشان المضيف يقدر يصحح (الألعاب اللي تنكتب فيها إجابات) */
  const canOvr=()=>D.kind==='text'&&!D.vetoable&&D.override!==false;
  function verdicts(E,R){if(!canOvr())return null;const out=[];const subs=E.eng.subs||{};
    for(const k in subs){const x=subs[k];let ok=D.retry?true:(R.res&&R.res[k]?!!R.res[k].ok:(R.pts&&R.pts[k]>0));out.push({k,v:String(x.v),ts:x.ts,ok})}
    if(D.retry){const seen={};(E.eng.tries||[]).slice().reverse().forEach(t=>{if(subs[t.k]!=null||seen[t.k])return;seen[t.k]=1;out.push({k:t.k,v:String(t.v),ts:t.ts,ok:false})})}
    for(const k in (E.eng.rej||{}))if(subs[k]==null&&!out.some(o=>o.k===k))out.push({k,v:String(E.eng.rej[k].v),ts:E.eng.rej[k].ts,ok:false});
    const st=E.pub.q&&E.pub.q.start||0;out.forEach(o=>{o.s=st&&o.ts?Math.max(0,Math.round((o.ts-st)/100)/10):null});
    return out.sort((a,b)=>(a.ts||0)-(b.ts||0)).slice(0,40)}
  function override(E,ctx,k,ok){const P=E.pub;if(P.phase!=='rev'||!canOvr())return;
    if(D.retry){const subs=E.eng.subs;E.eng.rej=E.eng.rej||{};
      if(ok&&subs[k]==null){const t=E.eng.rej[k]||(E.eng.tries||[]).filter(x=>x.k===k).pop();if(!t)return;rescore(E,ctx,()=>{subs[k]={v:t.v,ts:t.ts,by:t.by||t.u||k,ovr:1};delete E.eng.rej[k]});ctx.log('المضيف قبل إجابة: '+t.v)}
      else if(!ok&&subs[k]!=null){rescore(E,ctx,()=>{E.eng.rej[k]=subs[k];delete subs[k]});ctx.log('المضيف رفض إجابة')}}
    else{if(E.eng.subs[k]==null)return;rescore(E,ctx,()=>{E.eng.force=E.eng.force||{};E.eng.force[k]=ok?1:0});ctx.log(ok?'المضيف قبل إجابة':'المضيف رفض إجابة')}}
  /* إحصائيات آخر اللعبة */
  function stat(E,R){if(E.pub.tb)return;const S=E.eng.st=E.eng.st||{};const st=E.pub.q&&E.pub.q.start||0;
    for(const k in (R.pts||{})){const x=S[k]=S[k]||{ok:0,fast:null};const sub=E.eng.subs[k];if(R.pts[k]>0){x.ok++;if(sub&&st&&sub.ts>=st){const t=(sub.ts-st)/1000;if(x.fast==null||t<x.fast)x.fast=+t.toFixed(1)}}}
    if(canOvr()){const w=(E.eng.tries||[]).concat(Object.entries(E.eng.subs||{}).filter(([k])=>!(R.pts&&R.pts[k]>0)).map(([k,x])=>({k,v:x.v})));if(w.length){const f=w[Math.floor(Math.random()*w.length)];if(String(f.v).length<=30)E.eng.funny=(E.eng.funny||[]).concat([{k:f.k,v:String(f.v)}]).slice(-10)}}}
  function mkStats(E,ctx){const S=E.eng.st||{};const ks=Object.keys(S);if(!ks.length)return null;const out=[];
    const nm=k=>/^[01]$/.test(k)?ctx.teams()[k].n:ctx.name(k);
    const best=ks.slice().sort((a,b)=>S[b].ok-S[a].ok)[0];if(S[best].ok>0)out.push(['🎯','أكثر واحد صح',nm(best),S[best].ok+' من '+E.pub.n]);
    const f=ks.filter(k=>S[k].fast!=null).sort((a,b)=>S[a].fast-S[b].fast)[0];if(f)out.push(['⚡','أسرع إجابة صح',nm(f),S[f].fast+' ث']);
    const fn=E.eng.funny||[];if(fn.length){const x=fn[Math.floor(Math.random()*fn.length)];out.push(['😂','إجابة ما تنسى',nm(x.k),'"'+x.v+'"'])}
    return out.length?out:null}
  function finish(E,ctx,afterTb){
    const tbN=E.eng.tbN||0;const canTb=!afterTb&&!D.noTb&&tbN<999;
    if(solo(E)){const arr=ctx.rankAll(E.pub.ps);
      if(canTb&&arr.length>1&&arr[0][1]===arr[1][1]){E.eng.tbN=tbN+1;E.pub.tbP=null;E.pub.tbT=arr.filter(x=>x[1]===arr[0][1]).map(x=>x[0]);E.pub.tbN=tbN+1;E.pub.phase='tbready';return}
      E.pub.stats=mkStats(E,ctx);
      ctx.end({w:-1,soloWinner:arr[0]&&arr[0][1]>0?ctx.name(arr[0][0]):null,rank:arr.slice(0,40),tie:arr.length>1&&arr[0][1]===arr[1][1]})}
    else{const s=E.pub.score,odd=!!D.subject&&tbN%2===1&&!afterTb;E.pub.tb2=0;if((s[0]===s[1]||odd)&&canTb){E.pub.tb2=odd?1:0;E.eng.tbN=tbN+1;E.pub.tbN=tbN+1;E.pub.phase='tbready';return}E.pub.stats=mkStats(E,ctx);ctx.end({w:s[0]===s[1]?-1:(s[0]>s[1]?0:1)})}}
  const G={
    data:true,
    /* لاعب طلع: صاحب الدور ينتقل للي بعده، ولو الباقين كلهم جاوبوا نكشف */
    onDrop(E,ctx){const P=E.pub;
      if(P.phase==='subj'&&D.subject&&P.subj&&!ctx.players().some(p=>p.uid===P.subj&&p.on)){ctx.log(ctx.name(P.subj)+' طلع، الدور للي بعده');if(solo(E)&&!P.tb)ctx.rotBack('a',P.subj);const su=D.subject(E,ctx);if(su==null){if(!P.tb)P.n=P.i;finish(E,ctx,!!P.tb);return true}P.subj=su;return true}
      if(P.phase==='q'&&allIn(E,ctx)){settle(E,ctx);return true}return false},
    init(E,cfg,ctx){const RR=ctx.rnd(cfg.rounds||10);let n=RR.n||10;if(RR.pp&&D.subject){const so=solo(E);const on=ctx.players().filter(p=>p.on&&(so||p.t>=0));n=(so?on.length:2*Math.max(ctx.active(0).length,ctx.active(1).length))*RR.pp;E.eng.pp=so?RR.pp:0}const list=ctx.pick(D.pool(ctx,E),n);E.eng.list=list;E.pub.n=list.length;E.pub.i=-1;E.pub.ps={};E.pub.phase='ready';if(String(cfg.gold)!=='0'&&list.length>=5)E.eng.gold=1+Math.floor(Math.random()*(list.length-1));
      if(!list.length)ctx.log('ما فيه محتوى يناسب اختيارك');else if(list.length<n)ctx.log(`المتاح في اختيارك ${list.length} بس`)},
    ctl(E,c,a,ctx){const P=E.pub;
      if(c==='veto'&&a&&a.u){veto(E,ctx,a.u);return}
      if((c==='msel'||c==='merge'||c==='unmerge')&&a&&a.u){merge(E,ctx,c,a.u);return}
      if(c==='ovr'&&a&&a.kk!=null){override(E,ctx,String(a.kk),!!a.ok);return}
      if(c==='newq'){skipQ(E,ctx);return}if(c==='chp'){chPlayer(E,ctx);return}
      if(c==='next'){if(P.phase==='cd'){ctx.clearTimer();afterCd(E,ctx);return}if(P.phase==='rev'&&P.tb)finish(E,ctx,false);else if(P.phase==='ready'||P.phase==='rev')start(E,ctx);else if(P.phase==='tbready')start(E,ctx,true);else if(P.phase==='q')reveal(E,ctx);else if(P.phase==='mem'){ctx.clearTimer();openQ(E,ctx)}else if(P.phase==='subj'){/* تخطي صاحب الدور */start(E,ctx)}}},
    act(E,u,a,ctx){const P=E.pub;
      if(P.phase==='subj'&&a.k==='subj'&&u===P.subj&&a.qid===P.q.qid){E.eng.sec=D.subjAns?D.subjAns(E,a.v):a.v;TG.ED.mine(E,[u],P.q.qid,a.v,u);openQ(E,ctx);return}
      /* صاحب الدور غيّر جوابه قبل الكشف */
      if(P.phase==='q'&&u===P.subj&&a.qid===P.q.qid){if(a.k==='ed'){if(a.on)P.ed.subj=u;else delete P.ed.subj;settle(E,ctx)}else if(a.k==='subj'){E.eng.sec=D.subjAns?D.subjAns(E,a.v):a.v;TG.ED.mine(E,[u],P.q.qid,a.v,u);delete P.ed.subj;settle(E,ctx)}return}
      if(P.phase!=='q'||!['submit','ed'].includes(a.k)||a.qid!==P.q.qid)return;if(u===P.subj)return;
      if(P.tb&&solo(E)&&P.tbP&&!P.tbP.includes(u))return;
      let key;if(each(E)){if(!solo(E)&&ctx.teamOf(u)<0)return;key=u}else{const t=ctx.teamOf(u);if(t<0||(!D.any&&u!==P.cap[t]))return;key=t}
      const old=E.eng.subs[key];
      if(a.k==='ed'){if(D.retry||old==null)return;const w=P.ed[key];if(a.on){if(w&&w!==u&&ctx.players().some(p=>p.uid===w&&p.on))return;P.ed[key]=u}else if(w===u)delete P.ed[key];settle(E,ctx);return}
      if(old!=null&&(D.retry||!(a.ed||P.ed[key]===u)))return;const lk=solo(E)?u:'t'+ctx.teamOf(u);if(D.lockWrong){P.lock=P.lock||{};if(P.lock[lk])return}
      const ts=typeof a._ts==='number'?a._ts:ctx.now();if(P.tm&&P.tm.run&&ts>P.tm.end+1000)return;
      const v=D.clean?D.clean(a.v,E):a.v;if(v==null||v==='')return;
      if(D.retry){const ok=D.retry(E,v,ctx);if(!ok){E.eng.tries=(E.eng.tries||[]).concat([{k:key,u,v:String(v).slice(0,60),ts}]).slice(-80);P.wrong=P.wrong||{};P.wrong[key]=(P.wrong[key]||0)+1;P.lastWrong={k:key,v:String(v),at:ctx.now()};if(D.lockWrong){P.lock[lk]=1;if(allIn(E,ctx))reveal(E,ctx)}return}}
      /* وقت الجواب = وقت آخر تعديل، ولو أعاد نفس الجواب يبقى وقته الأول */E.eng.subs[key]={v,ts:old!=null&&String(old.v)===String(v)?old.ts:ts,by:u};P.done[key]=1;delete P.ed[key];
      if(!D.retry)TG.ED.mine(E,each(E)?[u]:ctx.team(key).map(p=>p.uid),P.q.qid,v,u);if(D.lockWrong&&!solo(E)){P.lock[lk]=1;P.done[lk]=1}settle(E,ctx)},
    timeout(E,k,ctx){if(k==='cd'&&E.pub.phase==='cd'){afterCd(E,ctx);return}if(k==='mem'&&E.pub.phase==='mem'){openQ(E,ctx);return}if(k==='q'||k==='grace')reveal(E,ctx);else if(k==='subj'&&E.pub.phase==='subj'){ctx.log('صاحب الدور ما جاوب، نكمل');start(E,ctx)}},
    onPlayers(E,ctx){settle(E,ctx)},
    bar(V){const P=V.pub;if(P.phase==='ready')return P.n?[{c:'next',l:'▶ ابدأ'}]:[];if(P.phase==='rev')return [{c:'next',l:P.tb||P.i+1>=P.n?'🏁 النتيجة':'التالي ◀'}];if(P.phase==='q'||P.phase==='mem')return [{c:'next',l:P.phase==='mem'?'خلص الحفظ':'اكشف الآن'},{c:'newq',l:'⏭ سؤال ثاني',cls:''}];if(P.phase==='tbready')return [{c:'next',l:'⚔️ جولة الحسم'}];if(P.phase==='subj')return [{c:'chp',l:'🔄 تغيير لاعب',cls:''},{c:'newq',l:'⏭ سؤال ثاني',cls:''}];return []},
    view(V){const P=V.pub;if(P.phase==='end')return endView(V);
      if(P.phase==='ready'&&!P.n)return `<div class="card" style="text-align:center"><div class="hic">🤷</div><p class="big" style="font-size:24px">ما فيه محتوى يناسب اختياركم</p><p class="hint">${V.isHost?'ارجع للغرفة وغيّر الفئات أو الصعوبة':'ننتظر المضيف يغيّر الإعدادات'}</p></div>`;
      if(P.phase==='ready')return `<div class="card" style="text-align:center"><div class="hic">${window.TG_ART?`<div class="hart">${window.TG_ART}</div>`:(D.icon||'🎯')}</div><p class="big" style="font-size:32px">${P.n===1?'جولة وحدة':P.n===2?'جولتين':P.n+' '+(P.n>10?'جولة':'جولات')}</p><p class="hint">${V.isHost?'اضغط ابدأ من الشريط تحت':'ننتظر المضيف يبدأ'}</p></div>`;
      if(P.phase==='tbready'){const nms=(P.tbT||[]).map(u=>esc(V.name(u)));return `<div class="card" style="text-align:center"><div class="hic">⚔️</div><p class="big" style="font-size:30px">${P.tb2?'دور الفريق الثاني':'تعادل!'}</p><p class="hint">${P.tb2?'عشان الفريقين ياخذون نفس الفرصة في الحسم':nms.length?(P.ps&&!Object.values(P.ps).some(x=>x)?'ما أحد سجّل نقاط للحين. تعادل بين ':'تعادل بين ')+(nms.length>2?nms.slice(0,-1).join('، ')+' و'+nms[nms.length-1]:nms.join(' و'))+'. جولة زيادة والكل يلعب':'جولة حسم بين الفريقين'}${(P.tbN||1)>1?' (مرة '+P.tbN+')':''}، ونكمل لين يطلع فايز</p></div>`}
      const q=P.q;if(!q)return V.wait('لحظات…');
      if(P.phase==='cd')return cdView(V,q);
      const head=`<div class="card"><span class="tag">${P.tb?'جولة الحسم':`جولة ${P.i+1} من ${P.n}`}</span>${q.gold?'<span class="tag gold">⭐ سؤال الذهب: النقاط دبل</span>':''}${D.qView(V,q)}</div>`;
      if(P.phase==='subj')return head+D.subjView(V,q);
      if(P.phase==='mem')return head+D.memView(V,q);
      if(P.phase==='rev')return head+D.revView(V,q,P.rev)+ovrView(V,P.rev)+tally(V);
      /* q */
      if(P.tb&&isSolo(V)&&P.tbP&&!P.tbP.includes(V.me)&&P.subj!==V.me)return head+`<div class="sentbox">⚔️ جولة الحسم بين ${P.tbP.map(u=>esc(V.name(u))).join(' و')}، تابع معهم 👀</div>`;
      const iAmSubj=P.subj===V.me;if(iAmSubj){const my=V.my(q.qid);return head+(P.ed&&P.ed.subj===V.me?V.edBar()+D.subjView(V,q):V.sentBox(my&&q.opts?q.opts[my.v]:null,{t:'جوابك',no:!my})+'<p class="hint">الكل يحاول يتوقع جوابك… 👀</p>')+progress(V)}
      if(V.role!=='player'||(!isSolo(V)&&V.myT<0))return head+watch(V,q)+progress(V)+(V.role==='org'&&D.secretView?V.secret(D.secretView(V)):'');
      if(eachV(V)&&D.lockWrong){const lk=isSolo(V)?V.me:'t'+V.myT;const mine=P.done&&P.done[V.me];const teamGot=!isSolo(V)&&P.done&&P.done[lk];const lock=P.lock&&P.lock[lk];return head+(mine?`<div class="sentbox">✓ صح! ${isSolo(V)?'ننتظر الباقين':'جبتها لفريقك'}</div>`:teamGot?`<div class="sentbox">✓ فريقك جابها</div>`:lock?`<div class="sentbox" style="background:#ffe3e3">🔒 ${isSolo(V)?'جوابك غلط، تنتظر نهاية الجولة':'فريقكم جاوب غلط، تنتظرون نهاية الجولة'}</div>`:input(V,q))+progress(V)}
      if(eachV(V)){const done=P.done&&P.done[V.me];const wr=P.wrong&&P.wrong[V.me];return head+(wr&&!done?`<p class="hint" style="color:var(--no);font-weight:800">✗ غلط (${wr}) جرّب مرة ثانية</p>`:'')+(done?(!D.retry&&P.ed&&P.ed[V.me]===V.me?V.edBar()+input(V,q,1):V.sentBox(myTxt(V,q),{no:!!D.retry}))+progress(V):input(V,q))}
      if(D.any){const t=V.myT,my=V.my(q.qid),d2=P.done&&P.done[t];return head+(d2?(P.ed&&P.ed[t]===V.me?V.edBar()+input(V,q,1):V.sentBox(myTxt(V,q),{t:'✓ جواب فريقك'+(my&&my.by!==V.me?' ('+esc(V.name(my.by))+')':''),no:!!(P.ed&&P.ed[t])})):input(V,q)+'<p class="hint">جواب واحد للفريق، وأي واحد منكم يقدر يرسله أو يعدّله</p>')+progress(V)}
      const ced=V.isCap&&P.ed&&P.ed[V.myT]===V.me;const dn=P.done&&P.done[V.myT]&&!ced;
      if(D.kind==='order')return head+(dn?V.sentBox(myTxt(V,q),{t:'✓ ترتيب فريقك',no:!V.isCap}):(V.isCap?(ced?V.edBar():'')+input(V,q,ced):`<div class="sug" style="--tc:${V.teams[V.myT].c}">${orderList(q,[],true)}<p class="hint">تناقشوا، والكابتن ${esc(V.name(P.cap[V.myT]))} يرتّب ويرسل</p></div>`))+progress(V);
      return head+`${ced?V.edBar():''}<div data-qid="${q.qid}" ${ced?'data-ed="1"':''} data-kind="${D.kind==='num'?'num':D.kind==='choice'?'choice':'text'}">${V.sugPanel({edit:1,sentTxt:myTxt(V,q),qid:q.qid,kind:D.kind==='num'?'num':D.kind==='choice'?'choice':'text',opts:q.opts,label:i=>LBL[i],done:!!dn})}</div>`+progress(V)}
  };
  const isSolo=V=>V.solo||!!D.soloOnly;
  /* الشاشة والمنظم والمتفرج: يشوفون السؤال كامل بدون أزرار */
  function watch(V,q){if(D.watchView)return D.watchView(V,q);if(D.kind==='choice'&&q.opts)return `<div class="chs">${q.opts.map((o,i)=>`<div class="ch"><span>${LBL[i]}</span><b>${esc(o)}</b></div>`).join('')}</div>`;if(D.kind==='order'&&q.items)return orderList(q,[],true);return ''}
  function eachV(V){return isSolo(V)||!!D.each}
  function progress(V){const P=V.pub,d=Object.keys(P.done||{}).filter(k=>!/^t[01]$/.test(k)).length;const tot=eachV(V)?V.players().filter(p=>p.on&&p.uid!==P.subj&&(isSolo(V)||p.t>=0)).length:2;return `<p class="hint">أرسل ${d} من ${tot}</p>${D.retry?'':V.edNote()}`}
  /* نص جوابي المرسل */
  function myTxt(V,q){const m=V.my(q.qid);if(!m)return '';if(D.myTxt)return D.myTxt(q,m.v);if(D.kind==='choice')return q.opts?q.opts[m.v]:'';if(D.kind==='order')return String(m.v).split(',').map(i=>q.items[i]).join(' ← ');return D.kind==='num'?V.fmtN(m.v):String(m.v)}
  function tally(V){const P=V.pub;if(isSolo(V)){const al=Object.entries(P.ps||{}).sort((a,b)=>b[1]-a[1]);const arr=al.slice(0,8);return `<div class="card"><h3 style="margin:0;text-align:center;font-size:18px">الترتيب</h3><div class="rank">${arr.map(([u,s],i,A)=>`<div><span>${rkIcon(A,i)}</span><span>${V.av(u)}${esc(V.name(u))}</span><b>${s}</b></div>`).join('')}${(()=>{const j=al.findIndex(x=>x[0]===V.me);return j<8?'':`<div><span>${rkIcon(al,j)}</span><span>${V.av(V.me)}${esc(V.name(V.me))}</span><b>${al[j][1]}</b></div>`})()}</div></div>`}return ''}
  function endView(V){const r=V.pub.end;if(!isSolo(V))return TG_winTeams(V)+statsView(V);
    return `${soloHead(V,r)}<div class="rank">${(r.rank||[]).map(([u,s],i,A)=>`<div><span>${rkIcon(A,i)}</span><span>${V.av(u)}${esc(V.name(u))}</span><b>${s}</b></div>`).join('')}</div></div>${statsView(V)}`}
  function cdView(V,q){const left=Math.max(1,Math.ceil(((q.cdEnd||0)-V.now())/1000));return `<div class="cdw ${q.gold?'gold':''}">${q.gold?'<p class="cdg">⭐ سؤال الذهب ⭐<small>النقاط دبل</small></p>':''}<p class="hint">${V.pub.tb?'جولة الحسم':`جولة ${V.pub.i+1} من ${V.pub.n}`}</p><div class="cdn" id="cdn">${left}</div><p class="hint">استعدوا…</p></div>`}
  function ovrView(V,r){const L=r&&r.ver;if(!L||!L.length)return '';const H=V.isHost;if(!H&&!D.showTries)return '';
    const nm=k=>/^[01]$/.test(k)?`${V.teams[k].sh} ${esc(V.teams[k].n)}`:V.av(k)+esc(V.name(k));
    return `<div class="card ovr"><h3>${H?'⚖️ تصحيح المضيف':'إجابات الكل'}</h3>${H?'<p class="hint">إجابة صحيحة وانحسبت غلط (أو العكس)؟ غيّرها، والنقاط تنحسب من جديد حسب وقت إجابته</p>':''}<div class="ovl">${L.map(o=>`<div class="ovi ${o.ok?'ok':'no'}"><span>${nm(o.k)}${o.s!=null?`<small>بعد <bdi>${o.s}</bdi> ث${D.ovrPts?' • لو صح: '+D.ovrPts(V.pub.q,o)+(V.pub.q.gold?' ×2':''):''}</small>`:''}</span><b>"${esc(o.v)}"</b>${H?`<button class="ovb" data-ctl="ovr" data-x='${esc(JSON.stringify({kk:o.k,ok:o.ok?0:1}))}'>${o.ok?'✓ صح':'✗ غلط'}<small>${o.ok?'خلّها غلط':'خلّها صح'}</small></button>`:`<i>${o.ok?'✓':'✗'}</i>`}</div>`).join('')}</div></div>`}
  function statsView(V){const st=V.pub.stats;if(!st||!st.length)return '';return `<div class="card stx"><h3>📊 لقطات اللعبة</h3>${st.map(([ic,t,n,v])=>`<div class="sti"><span>${ic}</span><div><small>${esc(t)}</small><b>${esc(n)}</b></div><em>${esc(v)}</em></div>`).join('')}</div>`}
  /* ---- أدوات الإدخال ---- */
  let ord=[];let ordQ=null;
  function orderList(q,sel,ro){return `<div class="ordl">${q.items.map((t,i)=>{const k=sel.indexOf(i);return `<button class="ordi ${k>=0?'on':''}" ${ro?'disabled':`data-ord="${i}"`}><span>${k>=0?k+1:''}</span><b>${esc(t)}</b></button>`}).join('')}</div>`}
  function input(V,q,ed){const my=ed?V.my(q.qid):null;
    if(D.inputView)return D.inputView(V,q,my);
    if(D.kind==='choice')return `<div class="chs">${q.opts.map((o,i)=>`<button class="ch ${my&&+my.v===i?'on':''}" data-pick="${i}"><span>${LBL[i]}</span><b>${esc(o)}</b></button>`).join('')}</div>`;
    if(D.kind==='order'){if(ordQ!==q.qid){ord=[];ordQ=q.qid}return `<p class="hint">${esc(q.how||'اضغط بالترتيب')}</p>${orderList(q,ord)}<div class="row2"><button class="btn s" data-ordx>من جديد</button><button class="btn p" data-ordsend ${ord.length<q.items.length?'disabled':''}>أرسل</button></div>`}
    const num=D.kind==='num';return `<div class="sgrow" data-qid="${q.qid}"><input class="tin" data-k="${my?'ed'+my.n:'in'}-${q.qid}" ${my?`value="${esc(my.v)}"`:''} ${num?'inputmode="decimal"':''} placeholder="${num?'اكتب رقم':'اكتب جوابك'}" autocomplete="off" enterkeyhint="send"><button class="btn p" data-direct>أرسل</button></div>`}
  /* الإرسال من شاشة التعديل يحمل علامة، عشان ما يضيع لو تأخرت الشبكة */
  const edF=()=>Object.values(TGV.pub.ed||{}).includes(TGV.me)?{ed:1}:{};
  TG.edF=edF;const digits=s=>String(s).replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/[\u06F0-\u06F9]/g,d=>d.charCodeAt(0)-0x6F0).replace(/[٫,]/g,'.');
  document.addEventListener('click',e=>{const P=TGV.pub;if(!P||!P.q)return;const q=P.q;
    const pk=e.target.closest('[data-pick]');if(pk&&P.phase==='q'){TGV.act({k:'submit',qid:q.qid,v:+pk.dataset.pick,...edF()});TG.SND.pop();return}
    const sp=e.target.closest('[data-subj]');if(sp&&(P.phase==='subj'||P.phase==='q')){TGV.act({k:'subj',qid:q.qid,v:+sp.dataset.subj});TG.SND.ok();sp.closest('.chs').querySelectorAll('button').forEach(b=>b.disabled=true);return}
    const o=e.target.closest('[data-ord]');if(o){const i=+o.dataset.ord;const k=ord.indexOf(i);if(k>=0)ord.splice(k);else ord.push(i);TG.SND.tap();TGV.rerender();return}
    if(e.target.closest('[data-ordx]')){ord=[];TGV.rerender();return}
    if(e.target.closest('[data-ordsend]')){if(ord.length<q.items.length)return;TGV.act({k:'submit',qid:q.qid,v:ord.join(','),...edF()});TG.SND.ok();return}
    const d=e.target.closest('[data-direct]');if(d){const inp=d.parentNode.querySelector('input');let v=(inp.value||'').trim();if(!v)return;if(D.kind==='num'){v=TG.num(v);if(isNaN(v)){TG.toast('اكتب رقم صحيح، مثل 1500 أو 2.5');return}}else if(D.kind==='text'&&!TG.AR.norm(v)){TG.toast('اكتب جواب بالحروف');return}TGV.act({k:'submit',qid:q.qid,v,...edF()});TG.SND.ok();inp.value='';d.disabled=true}});
  document.getElementById('gamecss').textContent+=`.ordl{display:grid;gap:8px}.ordi{display:grid;grid-template-columns:38px 1fr;align-items:center;gap:10px;min-height:56px;padding:6px 10px;border:var(--ol);border-radius:14px;background:#fff;box-shadow:var(--hs3);text-align:start;font-weight:700}.ordi span{width:34px;height:34px;border-radius:10px;border:2px dashed var(--ink);display:grid;place-items:center;font:800 18px var(--fd)}.ordi.on{background:var(--lime)}.ordi.on span{background:var(--ink);color:#fff;border-style:solid}.ordi:disabled{opacity:1}
.rv{display:grid;gap:8px}.rvi{display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:center;background:#fff;border:2px solid var(--ink);border-radius:12px;padding:8px 10px;font-weight:600}.rvi b{font-family:var(--fd);direction:ltr}.rvi em{font-style:normal;font:800 14px var(--fd);background:var(--lime);border:2px solid var(--ink);border-radius:8px;padding:0 8px;direction:ltr}.rvi em.z{background:#eee}
.cdw{text-align:center;display:grid;gap:6px;justify-items:center;padding:20px 0}.cdn{font:800 clamp(110px,40vw,170px)/1 var(--fd);color:var(--gc,#6c2bd9);-webkit-text-stroke:3px var(--ink);text-shadow:6px 6px 0 var(--ink);animation:cdp 1s ease-out infinite}@keyframes cdp{0%{transform:scale(1.35);opacity:0}25%{transform:scale(1);opacity:1}85%{opacity:1}100%{transform:scale(.8);opacity:.2}}.cdg{font:800 26px var(--fd);background:linear-gradient(135deg,#ffd43b,#fab005);border:var(--ol);border-radius:16px;padding:8px 18px;box-shadow:var(--hs3);animation:rise .5s}.cdg small{display:block;font-size:15px}.tag.gold{background:#ffd43b;color:#1d1630;margin-inline-start:6px}
.ovr h3{margin:0 0 4px;text-align:center;font-size:18px}.ovl{display:grid;gap:7px}.ovi{display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;border:2px solid var(--ink);border-radius:12px;padding:7px 9px;background:#fff}.ovi.ok{background:#ebfbee}.ovi.no{background:#fff5f5}.ovi span{font-weight:700;font-size:14px}.ovi span small{display:block;color:var(--mut);font-weight:600;font-size:12px}.ovi b{font-weight:700;overflow-wrap:anywhere}.ovi i{font-style:normal;font:800 18px var(--fd)}.ovb{border:2px solid var(--ink);border-radius:10px;padding:3px 8px;font:800 14px var(--fd);background:#fff;display:grid;line-height:1.1}.ovb small{font:600 11px var(--fb,inherit);color:var(--mut)}.ovi.ok .ovb{color:var(--ok)}.ovi.no .ovb{color:var(--no)}
.stx h3{margin:0;text-align:center;font-size:18px}.sti{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;border-top:2px dashed #e3def0;padding-top:8px}.sti>span{font-size:26px}.sti small{display:block;color:var(--mut);font-weight:600}.sti b{font:800 18px var(--fd)}.sti em{font-style:normal;font:800 15px var(--fd);background:var(--lime);border:2px solid var(--ink);border-radius:10px;padding:2px 9px;max-width:42vw;overflow-wrap:anywhere}
.ansbox{text-align:center;background:var(--lime);border:var(--ol);border-radius:16px;box-shadow:var(--hs);padding:12px}.ansbox small{display:block;font-weight:700;color:var(--ink);opacity:.7}.ansbox b{font:800 clamp(26px,8vw,40px)/1.2 var(--fd);overflow-wrap:anywhere}`;
  /* الترتيب اللي ما انرسل: ينرسل آخر لحظة مثل نسخة الجوال الواحد */
  let oT=null;if(D.kind==='order')setInterval(()=>{const P=TGV.pub;if(!P||P.phase!=='q'||!P.tm||!P.tm.run||P.hpause||!P.q||ordQ!==P.q.qid||!ord.length)return;const l=TGV.left();if(l>.8||l<=0||oT===P.tm.end)return;if(TGV.role!=='player'||(P.done&&P.done[TGV.solo?TGV.me:TGV.myT])||(!TGV.solo&&!TGV.isCap))return;oT=P.tm.end;TGV.act({k:'submit',qid:P.q.qid,v:ord.join(',')})},150);
  setInterval(()=>{const P=TGV.pub;if(!P||P.phase!=='cd'||!P.q)return;const el=document.getElementById('cdn');if(!el)return;const n=String(Math.max(1,Math.ceil(((P.q.cdEnd||0)-TGV.now())/1000)));if(el.textContent!==n){el.textContent=n;TG.SND.tick();TGV.vib(20)}},100);
  G.util={esc,LBL,solo,orderList};
  TG.register(G);return G};
})();
