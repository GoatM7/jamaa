/* الكلمة الممنوعة — فريقين */
(function(){
const css=`.tcard{border:var(--ol);border-radius:18px;overflow:hidden;box-shadow:var(--hs);background:#fff}
.tcard .tw{background:var(--pink);color:#fff;text-align:center;padding:16px 10px;font:800 clamp(30px,9vw,44px)/1.25 var(--fd);overflow-wrap:anywhere}
.tcard ul{list-style:none;margin:0;padding:10px 14px;display:grid;gap:6px}
.tcard li{display:flex;align-items:center;gap:8px;font-weight:700;font-size:18px;padding:6px 10px;border-radius:12px;background:#fff0f2;overflow-wrap:anywhere}
.tcard li::before{content:"🚫";font-size:14px}
.tstat{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.tstat span{background:#f3f1f8;border-radius:999px;padding:4px 12px;font-weight:700;font-size:14px}
.tstat .ls{background:#fff0f2;color:var(--no)}
.burn{background:#ff6b00;color:#fff;font-size:24px;min-height:72px}
.ev{background:#fff4e6;border:var(--ol);box-shadow:var(--hs3);border-radius:14px;padding:8px 12px;text-align:center;font-weight:600}
.guessbig{font:800 clamp(40px,12vw,64px)/1.1 var(--fd);text-align:center;color:var(--tc)}
.wl{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.wl span{border-radius:999px;padding:3px 10px;font-weight:700;font-size:14px}
.wl .k{background:#e6fcf5;color:#087f5b}.wl .x{background:#ffe3e3;color:#c92a2a;text-decoration:line-through}.wl .s{background:#f1f3f5;color:#495057}
.bsheet{display:grid;gap:8px}
.tcard{flex-shrink:0}@media(max-height:700px){.tcard .tw{padding:8px 10px}.tcard ul{grid-template-columns:1fr 1fr;padding:8px 10px}.tcard li{font-size:15px;padding:4px 8px}}`;
document.getElementById('gamecss').textContent=css;
const D=()=>window.TG_DATA_taboo||{c:[]};
function pool(ctx){const c=ctx.cfg();let p=D().c;if(c.cats&&c.cats.length)p=p.filter(x=>c.cats.includes(x.c));if(c.diff&&c.diff!=='mix')p=p.filter(x=>x.d===({easy:1,mid:2,hard:3})[c.diff]);if(Array.isArray(c.custom))p=p.concat(JX.custItems(JX.custNorm(c.custom)));/* خلصت كلمات الفئة؟ نكمل من الباقي بدل ما يوقف الدور */return ctx.unseen(p,1).length?p:D().c}
function draw(E,ctx){const it=ctx.pick(pool(ctx),1)[0];if(!it){return null}return {id:it.id,w:it.w,b:it.b}}
function show(E,ctx){const T=E.pub.turn;const c=E.eng.cur;const opp=1-T.t;
  Object.keys(E.priv).forEach(u=>{if(E.priv[u])delete E.priv[u].card});
  E.team[opp]={card:c?{w:c.w,b:c.b}:null};E.team[T.t]={};
  if(T.exp)E.priv[T.exp]={...(E.priv[T.exp]||{}),card:c?{w:c.w,b:c.b}:null};
  T.cardN=(T.cardN||0)+1;T.cid=c?c.id:null}
function losses(E){const T=E.pub.turn;return T.burned+E.eng.skipped.length+(T.cycling&&E.eng.cur?1:0)}
function advance(E,ctx){const T=E.pub.turn,lim=+E.pub.cfg.loss||3;
  if(!T.limitHit&&losses(E)>=lim)T.limitHit=true;
  if(!T.limitHit){E.eng.cur=draw(E,ctx);if(!E.eng.cur){T.limitHit=true}}
  if(T.limitHit){if(!E.eng.skipped.length){E.eng.cur=null;return endTurn(E,ctx,'وصلتوا حد الخسائر وخلصت المتخطاة')}E.eng.cur=E.eng.skipped.shift();T.cycling=true}
  T.skippedN=E.eng.skipped.length+(T.cycling&&E.eng.cur?1:0);show(E,ctx)}
function startTurn(E,ctx){
  const seq=E.eng.seq,k=E.pub.k;const t=seq[k];
  const mem=ctx.active(t);if(!mem.length){E.pub.k++;return nextTurn(E,ctx)}
  /* الشارح بترتيب ثابت داخل الفريق: اللي يطلع يتخطاه الدور */
  const ex=ctx.rot(t,mem,0)||mem[0].uid;
  E.pub.turn={t,exp:ex,no:Math.floor(k/2)+1,correct:0,burned:0,skippedN:0,limitHit:false,cycling:false,words:[]};
  E.eng.skipped=[];E.eng.cur=null;E.pub.phase='ready';E.pub.ev=null;E.pub.burnObj=null;E.team={0:{},1:{}};
  Object.keys(E.priv).forEach(u=>{if(E.priv[u])delete E.priv[u].card})}
function endTurn(E,ctx,why){const T=E.pub.turn;ctx.clearTimer();
  if(E.eng.cur&&!T.limitHit){/* البطاقة اللي في النص ترجع للبنك */E.eng.usedIds=(E.eng.usedIds||[]).filter(x=>x!==E.eng.cur.id)}
  else if(E.eng.cur){T.words.push({w:E.eng.cur.w,s:'s'})}
  E.eng.skipped.forEach(c=>T.words.push({w:c.w,s:'s'}));
  E.eng.cur=null;E.eng.skipped=[];E.team={0:{},1:{}};Object.keys(E.priv).forEach(u=>{if(E.priv[u])delete E.priv[u].card});
  E.pub.phase='turnEnd';E.pub.why=why||'';if(E.pub.burnObj&&ctx.now()>E.pub.burnObj.until)E.pub.burnObj=null}
function nextTurn(E,ctx){
  if(E.pub.k>=E.eng.seq.length){const s=E.pub.score;
    if(s[0]===s[1]&&(E.eng.tbN||0)<999){E.eng.tbN=(E.eng.tbN||0)+1;E.pub.tb=true;E.eng.seq=E.eng.seq.concat([E.eng.seq.length%2?1:0,E.eng.seq.length%2?0:1]);}
    else{ctx.end({w:s[0]===s[1]?-1:(s[0]>s[1]?0:1)});return}}
  startTurn(E,ctx)}
TG.register({
  data:true,
  init(E,cfg,ctx){const RR=ctx.rnd(cfg.rounds||'p1');const r=RR.pp?Math.max(1,Math.max(ctx.active(0).length,ctx.active(1).length))*RR.pp:(RR.n||3);E.eng.seq=[];for(let i=0;i<r;i++)E.eng.seq.push(0,1);E.eng.exIdx={0:0,1:0};E.pub.k=0;E.pub.total=r;
    if(Math.random()<.5)E.eng.seq=E.eng.seq.map(t=>1-t);startTurn(E,ctx)},
  ctl(E,c,a,ctx){
    if(c==='go'&&E.pub.phase==='ready'){E.pub.phase='play';ctx.setTimer(+E.pub.cfg.time||60,'turn');advance(E,ctx)}
    else if(c==='next'&&E.pub.phase==='turnEnd'&&!E.pub.judge){E.pub.k++;nextTurn(E,ctx)}
    else if(c==='skipExp'&&E.pub.phase==='ready'){const T=E.pub.turn;const mem=ctx.active(T.t);const u=ctx.rotSwap(T.t,mem,T.exp,0);if(u){T.exp=u;ctx.log('تغيّر الشارح: '+ctx.name(u))}else ctx.log('ما فيه لاعب ثاني متصل بالفريق')}
  },
  act(E,u,a,ctx){const T=E.pub.turn;if(!T)return;
    if(a.k==='go'&&E.pub.phase==='ready'&&u===T.exp){this.ctl(E,'go',a,ctx);return}
    if(a.k==='tobj'&&E.pub.burnObj&&!E.pub.judge&&['play','turnEnd'].includes(E.pub.phase)&&ctx.teamOf(u)===T.t&&a.id===E.pub.burnObj.id&&ctx.now()<=E.pub.burnObj.until){const bo=E.pub.burnObj;E.pub.burnObj=null;ctx.voteStart(bo.id,T.t,`"${bo.w}" ما احترقت`,bo.by);return}
    if(E.pub.phase!=='play'||!E.eng.cur||E.pub.judge)return;
    const cur=E.eng.cur;
    if(a.k==='ok'&&u===T.exp){ctx.snap('صح: '+cur.w);T.correct++;E.pub.score[T.t]++;T.words.push({w:cur.w,s:'k'});E.pub.ev={k:'ok',w:cur.w,at:ctx.now()};advance(E,ctx)}
    else if(a.k==='skip'&&u===T.exp){if(T.cycling){ctx.snap('تخطي');E.eng.skipped.push(cur);E.eng.cur=E.eng.skipped.shift();T.skippedN=E.eng.skipped.length+1;show(E,ctx);return}
      ctx.snap('تخطي: '+cur.w);E.eng.skipped.push(cur);E.pub.ev={k:'skip',at:ctx.now()};advance(E,ctx)}
    else if(a.k==='burn'&&ctx.teamOf(u)===1-T.t&&a.cid===cur.id){
      ctx.snap('احترقت: '+cur.w);const why=a.why==='w'?'الكلمة نفسها أو جزء منها':a.why==='s'?'إشارة أو تمثيل':(cur.b[+a.why]||'كلمة ممنوعة');
      T.burned++;E.pub.score[1-T.t]++;T.words.push({w:cur.w,s:'x'});
      E.pub.ev={k:'burn',by:u,why,w:cur.w,at:ctx.now()};
      const org=window.parent.__room.meta().hp===false;
      if(!org)E.pub.burnObj={id:'b'+ctx.now(),by:u,w:cur.w,until:ctx.now()+8000};
      ctx.log(`احترقت "${cur.w}" — ضغطها ${ctx.name(u)} (${why})`);
      if(T.cycling){/* المحروقة من المتخطاة تروح نهائيًا */}
      if(T.limitHit&&T.cycling){E.eng.cur=null}
      advance(E,ctx);
      if(E.pub.phase==='play'&&T.limitHit&&T.burned>=(+E.pub.cfg.loss||3)&&!E.eng.skipped.length){endTurn(E,ctx,'كل الخسائر محروقة')}}
  },
  judged(E,id,ok,ctx){/* ok = قبلوا الاعتراض: نلغي الحرق */
    if(!ok)return;const T=E.pub.turn;const i=T.words.map(x=>x.s).lastIndexOf('x');if(i<0)return;
    T.words[i].s='k';T.burned--;E.pub.score[1-T.t]--;T.correct++;E.pub.score[T.t]++;
    /* نقصت الخسائر عن الحد: يرجع ياخذ كلمات جديدة */const lim=+E.pub.cfg.loss||3;if(E.pub.phase==='play'&&T.limitHit&&losses(E)<lim){if(T.cycling&&E.eng.cur)E.eng.skipped.unshift(E.eng.cur);T.cycling=false;T.limitHit=false;E.eng.cur=null;advance(E,ctx)}
    ctx.log('الاعتراض مقبول: الحرق انلغى والكلمة انحسبت صح')},
  /* الشارح طلع: قبل البداية يتغير للي بعده في فريقه، وأثناء الشرح ينتهي دوره */
  onDrop(E,ctx){const T=E.pub.turn;if(!T||ctx.players().some(p=>p.uid===T.exp&&p.on))return false;
    if(E.pub.phase==='ready'){const mem=ctx.active(T.t);if(!mem.length)return false;ctx.log(ctx.name(T.exp)+' طلع، الشرح للي بعده');T.exp=ctx.rot(T.t,mem,0)||mem[0].uid;return true}
    if(E.pub.phase==='play'){endTurn(E,ctx,'الشارح طلع من الغرفة');return true}return false},
  timeout(E,k,ctx){if(k==='turn'&&E.pub.phase==='play')endTurn(E,ctx,'خلص الوقت')},
  bar(V){const P=V.pub;if(P.phase==='ready')return [{c:'go',l:'▶ ابدأ الدور'},{c:'skipExp',l:'🔄 تغيير لاعب',cls:''}];if(P.phase==='turnEnd')return P.judge?[]:[{c:'next',l:'الدور اللي بعده ◀'}];return []},
  view(V){const P=V.pub,esc=V.esc,T=P.turn;if(P.phase==='end')return TG_winTeams(V);if(!T)return V.wait('لحظات…');
    const TT=V.teams[T.t],OT=V.teams[1-T.t];const lim=+P.cfg.loss||3;const role=V.role;
    const head=`<div class="card" style="--gc:${TT.c}"><span class="tag" style="background:${TT.c}">${P.tb?'دور الحسم':`الدور ${T.no} من ${P.total}`} • ${esc(TT.n)}</span><p class="qt">الشارح: ${esc(V.name(T.exp))}</p></div>`;
    const stat=`<div class="tstat"><span>✓ ${T.correct}</span><span class="ls">خسائر: ${T.burned+T.skippedN}/${lim}</span><span>🔥 ${T.burned}</span><span>⏭ ${T.skippedN}</span></div>`;
    const ev=P.ev&&V.now()-P.ev.at<6000?(P.ev.k==='burn'?`<div class="ev">🔥 ${esc(V.name(P.ev.by))} ضغط احترقت — ${esc(P.ev.why)}${V.myT===T.t?'':''}</div>`:P.ev.k==='ok'?`<div class="ev" style="background:#e6fcf5;border-color:#63e6be">✓ صح!</div>`:''):'';
    const obj=P.burnObj&&V.now()<=P.burnObj.until&&V.myT===T.t&&role==='player'&&V.me!==T.exp?`<button class="btn y" data-obj="${P.burnObj.id}">نعترض على الحرق ✋</button>`:'';
    if(P.phase==='ready'){
      if(V.me===T.exp)return head+`<div class="card"><p class="big">🎤 أنت الشارح!</p><p class="hint">لا تقول الكلمة أو جزء منها، ولا الكلمات الممنوعة، ولا تأشّر</p><button class="btn p" data-go style="--gc:${TT.c}">جاهز، ابدأ</button></div>`;
      return head+V.wait(`ننتظر ${esc(V.name(T.exp))} يبدأ`,V.myT===T.t?'استعدوا تخمّنون!':V.myT===1-T.t?'استعدوا تراقبون الممنوعات 👀':'');
    }
    if(P.phase==='turnEnd'){const w=T.words||[];
      return head+`<div class="card"><p class="big" style="font-size:30px">انتهى الدور</p><p class="hint">${esc(P.why||'')}</p>${stat}${obj}<div class="wl">${w.map(x=>`<span class="${x.s}">${esc(x.w)}</span>`).join('')||'<span class="s">ما فيه كلمات</span>'}</div>${V.isHost?'':'<p class="hint">ننتظر المضيف…</p>'}</div>`}
    /* play */
    const card=(c,extra)=>c?`<div class="tcard"><div class="tw">${esc(c.w)}</div>${c.b&&c.b.length?`<ul>${c.b.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="hint" style="margin:8px 0 0">⭐ من فئتكم الخاصة: بدون ممنوعات، بس لا تقول الكلمة نفسها</p>'}</div>${extra||''}`:V.wait('…');
    if(V.me===T.exp){const c=V.priv.card;return stat+ev+(T.cycling?'<p class="hint">🔁 وصلتوا حد الخسائر: تدور على المتخطاة بس</p>':'')+card(c)+`<div class="row2"><button class="btn ok" data-tb="ok">صح ✔</button><button class="btn s" data-tb="skip">تخطّي ⏭</button></div>`}
    if(role==='org'){const c=V.eng&&V.eng.cur;return stat+ev+V.secret(card(c&&{w:c.w,b:c.b}),'البطاقة — مرئية لك فقط')}
    if(V.myT===1-T.t){const c=V.team.card;return stat+ev+`<p class="hint">راقبوا ${esc(V.name(T.exp))}! أي كلمة ممنوعة = احترقت</p>`+card(c)+(c?`<button class="btn burn" data-burn>احترقت 🔥</button>`:'')}
    if(V.myT===T.t)return stat+ev+obj+`<div class="card" style="--tc:${TT.c}"><p class="guessbig">خمّنوا! 🗣️</p><p class="hint">${esc(V.name(T.exp))} يشرح لكم، قولوا الكلمة بصوت</p></div>`;
    return stat+ev+`<div class="card"><p class="guessbig" style="--tc:${TT.c}">${esc(TT.n)} يلعب</p></div>`;
  }
});
document.addEventListener('click',e=>{
  const P=TGV.pub;
  if(e.target.closest('[data-go]')){TGV.act({k:'go'});TG.SND.ok();return}
  const tb=e.target.closest('[data-tb]');if(tb){TGV.act({k:tb.dataset.tb});if(tb.dataset.tb==='ok'){TG.SND.ok();TGV.flash('#12b886')}else TG.SND.tap();TGV.vib(25);tb.disabled=true;setTimeout(()=>tb.disabled=false,350);return}
  if(e.target.closest('[data-burn]')){const c=TGV.team.card;if(!c)return;const m=document.getElementById('menu');
    m.innerHTML=`<div class="sheet"><h3>🔥 وش اللي قاله؟</h3><div class="bsheet">${c.b.map((x,i)=>`<button class="btn s" data-why="${i}">${TGV.esc(x)}</button>`).join('')}<button class="btn s" data-why="w">الكلمة نفسها أو جزء منها</button><button class="btn s" data-why="s">إشارة أو تمثيل</button><button class="btn" data-menux>إلغاء</button></div></div>`;m.hidden=false;m.dataset.cid=String(curId());return}
  const wy=e.target.closest('[data-why]');if(wy){const m=document.getElementById('menu');m.hidden=true;if(m.dataset.cid!==String(curId())||TGV.pub.phase!=='play'){TG.toast('راحت البطاقة، ما انحسبت');return}TGV.act({k:'burn',why:wy.dataset.why,cid:curId()});TG.SND.burn();TGV.flash('#ff6b00');TGV.vib([60,40,60]);return}
  const ob=e.target.closest('[data-obj]');if(ob){TGV.act({k:'tobj',id:ob.dataset.obj});ob.disabled=true;return}
});
function curId(){/* رقم البطاقة الحالية: نطابقه بالكلمة عند المحرك */const P=TGV.pub;return P.turn?P.turn.cid:null}
})();
