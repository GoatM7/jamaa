/* تحداني — فريقين */
(function(){
const css=`.cats{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}
.cat{min-height:64px;border-radius:14px;border:var(--ol);box-shadow:var(--hs3);background:#fff;font-weight:700;font-size:15px;padding:8px;display:grid;place-items:center;text-align:center;gap:2px;overflow-wrap:anywhere}
.cat i{font-style:normal;font-size:22px}
.cat.t0,.cat.t1{color:#fff;border-color:transparent}.cat.t0{background:var(--c0)}.cat.t1{background:var(--c1)}
.cat:disabled{opacity:1}
.brd{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.bc{border:var(--ol);border-radius:16px;overflow:hidden;background:#fff;box-shadow:var(--hs)}
.bc h4{margin:0;background:var(--ind);color:#fff;font-size:14px;text-align:center;padding:6px 4px;min-height:44px;display:grid;place-items:center;overflow-wrap:anywhere}
.bc .vs{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:8px}
.cell{min-height:48px;border-radius:12px;background:var(--sun);font:800 18px var(--fd);direction:ltr;border:2px solid var(--ink)}
.cell.u{background:#f1f3f5;color:#adb5bd;border-color:#dee2e6;text-decoration:line-through;font-size:14px}
.cell.u.t0{background:color-mix(in srgb,var(--c0) 18%,#fff);color:var(--c0);text-decoration:none}
.cell.u.t1{background:color-mix(in srgb,var(--c1) 18%,#fff);color:var(--c1);text-decoration:none}
.helps{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.helps button{min-height:44px;border-radius:12px;border:var(--ol);box-shadow:var(--hs3);background:#fff;font-weight:700;padding:0 12px}
.helps button:disabled{opacity:.35;text-decoration:line-through}
.ans{font:800 clamp(26px,8vw,40px)/1.25 var(--fd);text-align:center;color:var(--ok);overflow-wrap:anywhere}
.qmeta{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.qmeta span{font-weight:800;border-radius:999px;padding:2px 12px;background:#f3f1f8;font-size:14px}
.qmeta .dbl{background:var(--pink);color:#fff}`;
document.getElementById('gamecss').textContent=css;
const D=()=>window.TG_DATA_tahadi||{cats:[],q:[]};
const VALS=[200,200,400,400,600,600];
function diffOk(ctx,v){const d=ctx.cfg().diff;if(!d||d==='mix')return true;return ({easy:200,mid:400,hard:600})[d]===v||true}
function catAvail(E,ctx){const used=new Set(E.eng.usedIds||[]);const out=[];
  for(const c of D().cats){const qs=D().q.filter(q=>q.c===c.id&&!used.has(q.id));const ok=[200,400,600].every(v=>qs.filter(q=>q.v===v).length>=2);if(ok)out.push(c)}return out}
function buildBoard(E,ctx){
  E.eng.board=[];E.pub.board=E.pub.pick.chosen.map((ch,ci)=>{const c=D().cats.find(x=>x.id===ch.id);
    const row=[];[200,400,600].forEach(v=>{const items=ctx.pick(D().q.filter(q=>q.c===ch.id&&q.v===v),2,'tahadi');items.forEach(it=>row.push(it))});
    E.eng.board[ci]=row;return {id:ch.id,n:c.n,ic:c.ic||'',t:ch.t,cells:row.map(q=>({v:q.v,u:0}))}});
  E.pub.phase='board';E.pub.turn=E.pub.first;E.pub.pick=null}
function askQ(E,ctx,stealing){
  const c=E.pub.cell,q=E.eng.board[c.ci][c.ri];const t=stealing?1-E.pub.turn:E.pub.turn;
  const qid='q'+c.ci+'_'+c.ri+(stealing?'s':'')+'_'+(E.pub.nq||0);
  if(!stealing&&q.t==='mc'){const ord=ctx.shuffle([0,1,2,3]);E.eng.ord=ord;E.eng.curA=ord.indexOf(q.a)}
  const sopts=q.t==='mc'?E.eng.ord.map(k=>q.o[k]):null;
  E.pub.q={qid,t,steal:!!stealing,type:q.t,text:q.q,opts:sopts,hid:stealing?(E.pub.q&&E.pub.q.hid)||[]:[],v:q.v,dbl:!stealing&&!!c.dbl,sub:null};
  E.eng.cur=q;E.pub.phase='q';
  const sec=stealing?+(E.pub.cfg.steal||20):(+E.pub.cfg.time||0);if(sec)ctx.setTimer(sec,stealing?'steal':'q');else ctx.clearTimer()}
function grade(E,ctx,v,by){
  const q=E.eng.cur,Q=E.pub.q;Q.sub={v:String(v),by:by||null};
  let r;if(q.t==='mc'){r=(+v===E.eng.curA)?'yes':'no'}else r=ctx.AR.check(v,q.acc);
  if(r==='near'){ctx.judge({id:Q.qid,team:Q.t,ans:String(v),by,exp:q.acc});E.eng.judgeFrom=Q.t;return}
  result(E,ctx,r==='yes')}
function display(q){return q.t==='mc'?q.o[q.a]:q.acc[0]}
function result(E,ctx,ok){
  if(!ok||E.pub.tbq)ctx.clearTimer();const Q=E.pub.q,q=E.eng.cur,c=E.pub.cell;
  if(E.pub.tbq){return tbResult(E,ctx)}
  if(ok){{const keep=Q.sub;Q.sub=null;ctx.snap('إجابة صحيحة');Q.sub=keep;ctx.clearTimer()}const pts=Q.steal?q.v/2:q.v*(Q.dbl?2:1);E.pub.score[Q.t]+=pts;E.pub.rev={ok:Q.t,pts,ans:display(q),steal:Q.steal,sub:Q.sub&&Q.sub.v};E.pub.phase='rev';markCell(E,Q.t);return}
  if(!Q.steal){
    /* إذا حكم الخصم بنفسه وشاف الجواب، ما يسرق */
    const judgedByOpp=E.eng.judgedByOpp;E.eng.judgedByOpp=false;
    if(!judgedByOpp){ctx.clearSug();E.pub.lastWrong=Q.sub&&Q.sub.v!=='—'?(Q.type==='mc'?(Q.opts[+Q.sub.v]||''):Q.sub.v):null;askQ(E,ctx,true);return}}
  E.pub.rev={ok:-1,pts:0,ans:display(q),steal:Q.steal,sub:Q.sub&&Q.sub.v};E.pub.phase='rev';markCell(E,-1)}
function markCell(E,t){const c=E.pub.cell;E.pub.board[c.ci].cells[c.ri].u=1;E.pub.board[c.ci].cells[c.ri].w=t}
function nextTurn(E,ctx){E.pub.cell=null;E.pub.q=null;E.pub.rev=null;ctx.clearSug();
  const left=E.pub.board.some(b=>b.cells.some(x=>!x.u));
  if(!left){const s=E.pub.score;if(s[0]===s[1])return startTb(E,ctx);return ctx.end({w:s[0]>s[1]?0:1})}
  E.pub.turn=1-E.pub.turn;E.pub.phase='board'}
/* سؤال الحسم: خيارات، الفريقين مع بعض، الأسرع الصح يفوز */
function startTb(E,ctx){const used=new Set(E.eng.usedIds||[]);let pool=D().q.filter(q=>q.t==='mc'&&q.v===600&&!used.has(q.id));if(!pool.length)pool=D().q.filter(q=>q.t==='mc');
  const q=ctx.pick(pool,1,'tahadi')[0];if(!q)return ctx.end({w:-1});E.eng.cur=q;E.pub.tbq=true;const ord=ctx.shuffle([0,1,2,3]);E.eng.ord=ord;E.eng.curA=ord.indexOf(q.a);
  E.pub.q={qid:'tb'+((E.eng.tbQ=(E.eng.tbQ||0)+1)),t:-1,both:true,type:'mc',text:q.q,opts:ord.map(k=>q.o[k]),hid:[],v:0,subs:{}};TG.ED.reset(E);E.eng.tbs={};E.pub.phase='q';ctx.setTimer(+E.pub.cfg.time||30,'tb')}
function tbResult(E,ctx){const q=E.eng.cur,S=E.eng.tbs||{};const ok=[0,1].filter(t=>S[t]&&+S[t].v===E.eng.curA).sort((a,b)=>S[a].ts-S[b].ts);
  E.pub.rev={ok:ok.length?ok[0]:-1,pts:0,ans:display(q),tb:true};E.pub.phase='rev';E.pub.tbDone=true}
TG.register({
  data:true,
  init(E,cfg,ctx){const per=cfg.board==='short'?2:3;E.pub.first=Math.random()<.5?0:1;E.pub.helps={0:{dbl:1,del:1,call:1},1:{dbl:1,del:1,call:1}};
    E.pub.pick={turn:E.pub.first,chosen:[],per,avail:catAvail(E,ctx).map(c=>({id:c.id,n:c.n,ic:c.ic||''}))};E.pub.phase='pick'},
  ctl(E,c,a,ctx){
    /* المضيف يغيّر السؤال: نفس الفئة ونفس القيمة */
    if(c==='newq'&&E.pub.phase==='q'&&E.pub.q&&!E.pub.q.sub&&!E.pub.judge){const Q=E.pub.q;if(Q.both){ctx.clearTimer();return startTb(E,ctx)}if(Q.steal)return;const c0=E.pub.cell,old=E.eng.board[c0.ci][c0.ri];const it=ctx.pick(D().q.filter(q=>q.c===old.c&&q.v===old.v),1,'tahadi')[0];if(!it){ctx.log('ما بقى سؤال بديل بهالفئة');return}
      E.eng.board[c0.ci][c0.ri]=it;if((Q.hid||[]).length)E.pub.helps[Q.t].del=1;ctx.clearSug();E.pub.nq=(E.pub.nq||0)+1;ctx.log('المضيف غيّر السؤال');askQ(E,ctx,false);return}
    if(c==='randcat'&&E.pub.phase==='pick'){const P=E.pub.pick;const free=P.avail.filter(x=>!P.chosen.some(y=>y.id===x.id));const f=ctx.shuffle(free)[0];if(f)this.act(E,E.pub.cap[P.turn],{k:'cat',id:f.id},ctx)}
    else if(c==='next'&&E.pub.phase==='rev'){if(E.pub.tbDone){const r=E.pub.rev;if(r.ok>=0){E.pub.score[r.ok]+=1;return ctx.end({w:r.ok})}E.eng.tbN=(E.eng.tbN||0)+1;if(E.eng.tbN<999){E.pub.tbDone=false;return startTb(E,ctx)}return ctx.end({w:-1})}nextTurn(E,ctx)}
    else if(c==='reveal'&&E.pub.phase==='pre'){askQ(E,ctx,false)}
    /* المضيف يصحح: إجابة الفريق الأول (وقت السرقة) أو إجابة السارق (بعد الكشف) كانت صحيحة */
    else if(c==='tok'&&E.pub.phase==='q'&&E.pub.q&&E.pub.q.steal&&!E.pub.q.sub&&E.pub.lastWrong&&!E.pub.tbq){const Q=E.pub.q;ctx.snap('تصحيح المضيف');Q.t=1-Q.t;Q.steal=false;Q.dbl=!!(E.pub.cell&&E.pub.cell.dbl);Q.sub={v:E.pub.lastWrong,by:null};E.pub.lastWrong=null;ctx.log('المضيف قبل إجابة '+ctx.teams()[Q.t].n);result(E,ctx,true)}
    else if(c==='tok'&&E.pub.phase==='rev'&&E.pub.rev&&E.pub.rev.ok<0&&E.pub.rev.sub&&!E.pub.rev.tb&&E.pub.q){const Q=E.pub.q,q=E.eng.cur;ctx.snap('تصحيح المضيف');const pts=Q.steal?q.v/2:q.v*(Q.dbl?2:1);E.pub.score[Q.t]+=pts;E.pub.rev={...E.pub.rev,ok:Q.t,pts,ovr:1};markCell(E,Q.t);ctx.log('المضيف قبل إجابة '+ctx.teams()[Q.t].n)}
    else if(c==='randcell'&&E.pub.phase==='board'){const f=[];E.pub.board.forEach((b,ci)=>b.cells.forEach((x,ri)=>{if(!x.u)f.push([ci,ri])}));const z=ctx.shuffle(f)[0];if(z){const x=E.pub.board[z[0]].cells[z[1]];E.pub.cell={ci:z[0],ri:z[1],v:x.v,dbl:false};E.pub.phase='pre';ctx.setTimer(12,'pre');ctx.log('المضيف اختار سؤال عشوائي')}}
    else if(c==='skipq'&&E.pub.phase==='q'){if(E.pub.judge){const j=E.pub.judge;if(window.parent.__room.meta().hp!==false&&!E.pub.q.steal)E.eng.judgedByOpp=true;if(j.judge&&E.priv[j.judge])delete E.priv[j.judge].judge;E.pub.judge=null;E.pub.vote=null;E.pub.paused=false;if(E.pub.tm)delete E.pub.tm.byJudge}result(E,ctx,false)}
  },
  act(E,u,a,ctx){const P=E.pub;const myT=ctx.teamOf(u);
    if(P.phase==='pick'&&a.k==='cat'){const pk=P.pick;if(u!==P.cap[pk.turn])return;if(!pk.avail.some(x=>x.id===a.id)||pk.chosen.some(x=>x.id===a.id))return;
      pk.chosen.push({id:a.id,t:pk.turn});ctx.log(`${ctx.teams()[pk.turn].n} اختار فئة`);
      if(pk.chosen.length>=pk.per*2)return buildBoard(E,ctx);pk.turn=1-pk.turn;return}
    if(P.phase==='board'&&a.k==='cell'){if(u!==P.cap[P.turn])return;const b=P.board[+a.ci];if(!b)return;const cl=b.cells[+a.ri];if(!cl||cl.u)return;
      P.cell={ci:+a.ci,ri:+a.ri,v:cl.v,dbl:false};P.phase='pre';ctx.setTimer(12,'pre');return}
    if(P.phase==='pre'){if(u!==P.cap[P.turn])return;
      if(a.k==='help'&&a.h==='dbl'&&P.helps[P.turn].dbl){P.helps[P.turn].dbl=0;P.cell.dbl=true;ctx.log(`${ctx.teams()[P.turn].n} استخدم الدبل`);return}
      if(a.k==='reveal'){askQ(E,ctx,false);return}return}
    if(P.phase==='q'){const Q=P.q;
      if(Q.both&&(a.k==='submit'||a.k==='ed')){if(myT<0||u!==P.cap[myT]||a.qid!==Q.qid)return;const old=E.eng.tbs[myT];
        if(a.k==='ed'){if(!old)return;if(a.on)P.ed[myT]=u;else delete P.ed[myT]}
        else{if(old&&!(a.ed||P.ed[myT]===u))return;E.eng.tbs[myT]={v:a.v,ts:old&&String(old.v)===String(a.v)?old.ts:typeof a._ts==='number'?a._ts:ctx.now()};Q.subs[myT]=1;delete P.ed[myT];TG.ED.mine(E,ctx.team(myT).map(p=>p.uid),Q.qid,a.v,u)}
        TG.ED.settle(E,!!(E.eng.tbs[0]&&E.eng.tbs[1]),(k,w)=>P.cap[k]===w);return}
      if(myT!==Q.t||u!==P.cap[Q.t])return;
      if(a.k==='help'&&!Q.steal){const h=P.helps[Q.t];
        if(a.h==='del'&&h.del&&Q.type==='mc'){h.del=0;const wrong=[0,1,2,3].filter(i=>i!==E.eng.curA);Q.hid=ctx.shuffle(wrong).slice(0,2);ctx.log('حذف خيارين')}
        if(a.h==='call'&&h.call&&E.pub.tm){h.call=0;ctx.addTime(30);ctx.log('اتصال بصديق: +30 ثانية')}return}
      if(a.k==='submit'&&a.qid===Q.qid&&!Q.sub){if(P.judge)return;grade(E,ctx,a.v,u)}
    }
  },
  judged(E,id,ok,ctx){const Q=E.pub.q;if(!Q||Q.qid!==id)return;
    /* الحكم كان كابتن الخصم (مضيف لاعب)؟ يعني شاف الجواب */
    const hp=window.parent.__room.meta().hp!==false;if(hp&&!ok&&!Q.steal)E.eng.judgedByOpp=true;
    result(E,ctx,ok)},
  timeout(E,k,ctx){const P=E.pub;
    if(k==='pre'&&P.phase==='pre')return askQ(E,ctx,false);
    if((k==='tb'||k==='grace')&&P.phase==='q'&&P.q.both)return tbResult(E,ctx);
    if((k==='q'||k==='steal')&&P.phase==='q'){const Q=P.q;if(Q.sub)return;const v=ctx.topSug(Q.t,Q.qid,Q.type==='mc'?'choice':'text');
      if(v==null){Q.sub={v:'—',by:null};return result(E,ctx,false)}ctx.log('انتهى الوقت: انرسل أكثر اقتراح عليه 👍');grade(E,ctx,v,null)}},
  bar(V){const P=V.pub;
    if(P.phase==='pick')return [{c:'randcat',l:'🎲 فئة عشوائية'}];
    if(P.phase==='board')return [{c:'randcell',l:'🎲 سؤال عشوائي',cls:''}];
    if(P.phase==='pre')return [{c:'reveal',l:'اكشف السؤال'}];
    if(P.phase==='rev')return [{c:'next',l:P.tbDone?(P.rev&&P.rev.ok>=0?'🏁 النتيجة':'⚔️ سؤال حسم ثاني'):'التالي ◀'}];
    if(P.phase==='q'){const nq={c:'newq',l:'⏭ سؤال ثاني',cls:''};return P.q.both?[nq]:P.q.steal?[{c:'skipq',l:'اعتبرها غلط',cls:''}]:[{c:'skipq',l:'اعتبرها غلط',cls:''}].concat(P.judge||P.q.sub?[]:[nq])}return []},
  view(V){const P=V.pub,esc=V.esc,T=V.teams;const role=V.role;const st=`--c0:${T[0].c};--c1:${T[1].c}`;
    if(P.phase==='end')return TG_winTeams(V);
    if(P.phase==='pick'){const pk=P.pick;const myTurn=V.isCap&&V.myT===pk.turn;
      return `<div class="card"><span class="tag" style="background:${T[pk.turn].c}">${T[pk.turn].sh} دور ${esc(T[pk.turn].n)} يختار فئة</span><p class="hint">${myTurn?'اختر فئة لفريقك':`الكابتن ${esc(V.name(P.cap[pk.turn]))} يختار`} • ${pk.chosen.length} من ${pk.per*2}</p></div>
      <div class="cats" style="${st}">${pk.avail.map(c=>{const ch=pk.chosen.find(x=>x.id===c.id);return `<button class="cat ${ch?'t'+ch.t:''}" ${myTurn&&!ch?`data-cat="${c.id}"`:'disabled'}><i>${c.ic||'❔'}</i>${esc(c.n)}</button>`}).join('')}</div>`}
    const board=()=>`<div class="brd" style="${st}">${P.board.map((b,ci)=>`<div class="bc"><h4>${b.ic||''} ${esc(b.n)}</h4><div class="vs">${b.cells.map((c,ri)=>`<button class="cell ${c.u?'u':''} ${c.u&&c.w>=0?'t'+c.w:''}" ${!c.u&&P.phase==='board'&&V.isCap&&V.myT===P.turn?`data-cell="${ci},${ri}"`:'disabled'}>${c.u?(c.w>=0?T[c.w].sh:'✗'):c.v}</button>`).join('')}</div></div>`).join('')}</div>`;
    const helps=t=>{const h=P.helps[t];return `<div class="helps"><button ${h.dbl?'':'disabled'}>⚡ دبل</button><button ${h.del?'':'disabled'}>✂️ حذف خيارين</button><button ${h.call?'':'disabled'}>📞 اتصال بصديق</button></div>`};
    if(P.phase==='board'){const mine=V.isCap&&V.myT===P.turn;return `<div class="card"><span class="tag" style="background:${T[P.turn].c}">${T[P.turn].sh} دور ${esc(T[P.turn].n)}</span><p class="hint">${mine?'اختر فئة وقيمة':`الكابتن ${esc(V.name(P.cap[P.turn]))} يختار`}</p></div>${board()}`}
    if(P.phase==='pre'){const c=P.cell,b=P.board[c.ci];const mine=V.isCap&&V.myT===P.turn;const h=P.helps[P.turn];
      return `<div class="card" style="--gc:${T[P.turn].c}"><span class="tag">${esc(b.n)}</span><p class="big">${c.v}${c.dbl?' ×2':''}</p>${mine?`<p class="hint">تبي تستخدم الدبل قبل ما يطلع السؤال؟</p><button class="btn y" data-help="dbl" ${h.dbl&&!c.dbl?'':'disabled'}>⚡ دبل (مرة وحدة باللعبة)</button><button class="btn p" data-reveal>اكشف السؤال</button>`:`<p class="hint">${c.dbl?'⚡ استخدموا الدبل!':'الكابتن يقرر الدبل…'}</p>`}</div>`}
    if(P.phase==='q'){const Q=P.q;const b=P.cell?P.board[P.cell.ci]:null;
      const meta=`<div class="qmeta">${b?`<span>${esc(b.n)}</span>`:''}<span>${Q.both?'سؤال الحسم ⚔️':Q.steal?`سرقة: ${Q.v/2}`:Q.v}</span>${Q.dbl?'<span class="dbl">×2 دبل</span>':''}</div>`;
      const opts=Q.opts?Q.opts.map((o,i)=>Q.hid&&Q.hid.includes(i)?null:o):null;
      const qcard=`<div class="card" style="--gc:${Q.t>=0?T[Q.t].c:'#4b3fd9'}">${meta}<p class="qt">${esc(Q.text)}</p>${Q.steal&&P.lastWrong?`<p class="hint">جواب ${esc(T[1-Q.t].n)}: "${esc(P.lastWrong)}" ✗</p>${V.isHost&&Q.type!=='mc'&&!Q.sub?`<button class="btn s" data-ctl="tok" style="width:100%">✓ جوابهم صحيح؟ احسبه ${esc(V.li(T[1-Q.t].n))}</button>`:''}`:''}</div>`;
      const sec=role==='org'&&V.eng&&V.eng.cur?V.secret('الجواب: '+esc(V.eng.cur.t==='mc'?V.eng.cur.o[V.eng.cur.a]:V.eng.cur.acc.join(' / '))):'';
      const label=i=>['أ','ب','ج','د'][i];
      if(Q.both){if(role==='player'&&V.myT>=0){const ced=V.isCap&&P.ed&&P.ed[V.myT]===V.me,my=V.my(Q.qid);return qcard+`${ced?V.edBar():''}<div data-qid="${Q.qid}" ${ced?'data-ed="1"':''} data-kind="choice">${V.sugPanel({edit:1,sentTxt:my?opts[my.v]:'',qid:Q.qid,kind:'choice',opts,label,done:Q.subs&&Q.subs[V.myT]&&!ced})}</div>`+V.edNote()}
        return qcard+sec+(opts?`<div class="chs">${opts.map((o,i)=>`<div class="ch"><span>${label(i)}</span><b>${esc(o)}</b></div>`).join('')}</div>`:'')}
      if(V.myT===Q.t&&role==='player'){const h=P.helps[Q.t];
        const hb=V.isCap&&!Q.steal?`<div class="helps"><button data-help="del" ${h.del&&Q.type==='mc'&&!(Q.hid||[]).length?'':'disabled'}>✂️ حذف خيارين</button><button data-help="call" ${h.call&&P.tm?'':'disabled'}>📞 اتصال بصديق +30</button></div>`:'';
        return qcard+hb+`<div data-qid="${Q.qid}" data-kind="${Q.type==='mc'?'choice':'text'}">${V.sugPanel({qid:Q.qid,kind:Q.type==='mc'?'choice':'text',opts,label,done:!!Q.sub,sentTxt:Q.sub?(Q.type==='mc'?(Q.opts[+Q.sub.v]||''):Q.sub.v):''})}</div>`}
      const other=Q.t>=0?T[Q.t]:null;
      return qcard+sec+(opts?`<div class="chs">${opts.map((o,i)=>o==null?'':`<div class="ch"><span>${label(i)}</span><b>${esc(o)}</b></div>`).join('')}</div>`:'')+`<p class="hint">${Q.steal?`فرصة ${esc(other.n)} يسرقون السؤال!`:`${esc(other.n)} يتشاورون… ${role==='player'?'استعدوا للسرقة لو غلطوا 👀':''}`}</p>`}
    if(P.phase==='rev'){const r=P.rev;const Q=P.q||{};
      const head=r.ok>=0?`<p class="big" style="color:${T[r.ok].c}">${T[r.ok].sh} ${r.tb?'فاز '+esc(T[r.ok].n):`<span dir="ltr">+${r.pts}</span>`}</p><p class="hint">${r.tb?'جاوب صح أول':r.steal?`${esc(T[r.ok].n)} سرق السؤال!`:'إجابة صحيحة'}</p>`:`<p class="big" style="color:var(--no)">✗</p><p class="hint">${r.tb?'ما أحد جاوب صح… تعادل':'ما أحد جاب الجواب'}</p>`;
      return `<div class="card"><p class="qt">${esc(Q.text||'')}</p><p class="hint">الجواب:</p><p class="ans">${esc(r.ans)}</p>${r.sub&&r.sub!=='—'&&r.ok<0?`<p class="hint">جوابكم: "${esc(Q.type==='mc'?(Q.opts[+r.sub]||r.sub):r.sub)}"</p>${V.isHost&&Q.type!=='mc'&&!r.tb?`<button class="btn s" data-ctl="tok" style="width:100%">✓ جوابهم صحيح؟ احسبه لهم</button>`:''}`:''}${r.ovr?'<p class="hint">✓ صححها المضيف</p>':''}</div><div class="card">${head}</div>`}
    return V.wait('لحظات…');
  }
});
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-cat]');if(c){TGV.act({k:'cat',id:c.dataset.cat});TG.SND.tap();c.disabled=true;return}
  const ce=e.target.closest('[data-cell]');if(ce){const [ci,ri]=ce.dataset.cell.split(',');TGV.act({k:'cell',ci:+ci,ri:+ri});TG.SND.pop();ce.disabled=true;return}
  const h=e.target.closest('[data-help]');if(h){TGV.act({k:'help',h:h.dataset.help});TG.SND.ok();h.disabled=true;return}
  if(e.target.closest('[data-reveal]')){TGV.act({k:'reveal'});TG.SND.tap();return}
});
})();
