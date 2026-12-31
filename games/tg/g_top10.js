/* محرك مشترك لألعاب القوائم: توب 10 وفاميلي فيود
   الفرق: توب 10 = الفريقين بالدور إجابة إجابة، فاميلي فيود = فريق يتحكم باللوحة والثاني يسرق بعد الأخطاء
   الفردي (للعبتين): الكل يكتب بنفس الوقت، ولكل لاعب عدد أخطاء */
window.TGLIST=function(O){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FEUD=O.kind==='feud';
const Dt=()=>window['TG_DATA_'+O.id]||{q:[],cats:[]};
const solo=E=>E.pub.cfg.mode==='solo';
const ERR=E=>Math.max(1,+E.pub.cfg.errs||3);
const K=i=>'i'+i;
function pool(ctx){const c=ctx.cfg();let p=Dt().q;if(c.cats&&c.cats.length){const f=p.filter(x=>c.cats.includes(x.c));if(f.length)p=f}
  if(c.diff&&c.diff!=='mix'){const m={easy:1,mid:2,hard:3}[c.diff];const f=p.filter(x=>x.d===m);if(f.length>=3)p=f}return p}
const pts=(E,i)=>(FEUD?E.eng.it.p[i]:i+1)*(E.pub.L&&E.pub.L.x2?2:1);
/* المطابقة: أول شي التطابق التام في كل العناصر، وبعدها القريب (أخطاء إملائية بسيطة) */
/* لو الكلمة قريبة من عنصرين بنفس الدرجة (مثل "مانشستر") ما نخمّن أيهم */
function match(AR,v,L){let near=-1,nd=99,tie=0;for(let i=0;i<L.length;i++){const r=AR.check(v,L[i],{auto:1});if(r==='yes')return i;if(r==='near'){const d=AR.d||0;if(d<nd){nd=d;near=i;tie=0}else if(d===nd)tie=1}}return tie?-1:near}
function load(E,ctx){const it=ctx.pick(pool(ctx),1)[0]||ctx.pick(Dt().q,1)[0];/* الفئة خلصت: نكمل من الباقي بدل ما تنتهي اللعبة بدري */if(!it)return false;E.eng.it={a:it.a,p:FEUD?it.p:it.a.map((_,i)=>i+1),src:it.src||''};
  const cat=(Dt().cats.find(c=>c.id===it.c)||{});E.pub.L={id:ctx.now()%1e7,tid:0,no:E.pub.k+1,q:it.q,cat:(cat.ic?cat.ic+' ':'')+(cat.n||''),n:it.a.length,f:{},log:[]};if(!E.pub.tb&&[].concat(E.eng.dbl).includes(E.pub.k))E.pub.L.x2=1;
  return true}
function all(E){return E.eng.it.a.map((a,i)=>({a:a[0],p:pts(E,i)}))}

/* ===== الفرق ===== */
function startList(E,ctx){E.pub.k++;if(E.pub.k>=E.pub.n)return finish(E,ctx);
  if(!load(E,ctx)){ctx.log('خلصت القوائم في اختياركم');return finish(E,ctx,true)}
  const L=E.pub.L;const t0=E.pub.k%2===0?E.eng.first:1-E.eng.first;
  L.err={t0:0,t1:0};L.out={t0:0,t1:0};
  if(FEUD){L.ctrl=t0;L.bank=0;L.mode='play'}
  E.pub.phase='play';E.pub.rev=null;
  if(!ctx.active(t0).length){if(FEUD)return toSteal(E,ctx);return turnTo(E,ctx,1-t0)}
  turnTo(E,ctx,t0)}
function turnTo(E,ctx,t){const L=E.pub.L;let u=ctx.rot(t,ctx.active(t),0);
  if(!u){if(FEUD){if(L.mode==='play')return toSteal(E,ctx);return endBoard(E,ctx,false)}const o=1-t;if(!L.out['t'+o]&&ctx.active(o).length)return turnTo(E,ctx,o);return endList(E,ctx)}
  L.turn=t;L.cur=u;L.tid=(L.tid||0)+1;ctx.setTimer(+E.pub.cfg.ttime||20,'ans')}
function addLog(L,o){L.log=(L.log||[]).concat([o]).slice(-60)}
/* الدور بعد كل إجابة (توب 10): ينتقل للفريق الثاني إذا عنده أخطاء باقية، وإلا يكمل نفس الفريق */
function pass10(E,ctx,t){const L=E.pub.L;if(Object.keys(L.f).length>=L.n)return endList(E,ctx);
  const o=1-t;if(!L.out['t'+o]&&ctx.active(o).length)return turnTo(E,ctx,o);if(!L.out['t'+t]&&ctx.active(t).length)return turnTo(E,ctx,t);return endList(E,ctx)}
function teamAns(E,ctx,u,v){const L=E.pub.L,t=L.turn;v=String(v||'').trim().slice(0,40);
  const i=v?match(ctx.AR,v,E.eng.it.a):-1;
  if(i>=0&&L.f[K(i)]){E.priv[u]={...(E.priv[u]||{}),msg:{t:'"'+E.eng.it.a[i][0]+'" انقالت قبل، جرّب غيرها',n:ctx.now()}};return}
  ctx.clearTimer();
  if(FEUD&&L.mode==='steal'){if(i>=0){L.f[K(i)]={t,u,a:E.eng.it.a[i][0],p:pts(E,i)};L.bank+=pts(E,i);addLog(L,{u,t,v,ok:1,i})}else addLog(L,{u,t,v:v||'⏱ خلص الوقت',ok:0,to:v?0:1});return endBoard(E,ctx,i>=0)}
  if(i>=0){L.f[K(i)]={t,u,a:E.eng.it.a[i][0],p:pts(E,i)};addLog(L,{u,t,v,ok:1,i});
    if(FEUD){L.bank+=pts(E,i);if(Object.keys(L.f).length>=L.n)return endBoard(E,ctx,false);return turnTo(E,ctx,t)}
    E.pub.score[t]+=pts(E,i);return pass10(E,ctx,t)}
  addLog(L,{u,t,v:v||'⏱ خلص الوقت',ok:0,to:v?0:1});L.err['t'+t]++;
  if(L.err['t'+t]>=ERR(E))L.out['t'+t]=1;
  if(FEUD){if(L.out['t'+t])return toSteal(E,ctx);return turnTo(E,ctx,t)}
  return pass10(E,ctx,t)}
function toSteal(E,ctx){const L=E.pub.L;L.mode='steal';const o=1-L.ctrl;if(!ctx.active(o).length)return endBoard(E,ctx,false);turnTo(E,ctx,o)}
/* فاميلي فيود: مين ياخذ اللوحة */
function endBoard(E,ctx,stole){const L=E.pub.L;const w=stole?1-L.ctrl:L.ctrl;E.pub.score[w]+=L.bank;L.win=w;L.stole=stole?1:0;endList(E,ctx)}
function endList(E,ctx){ctx.clearTimer();const L=E.pub.L;L.cur=null;E.pub.rev={all:all(E),src:E.eng.it.src};E.pub.phase='rev'}
function finish(E,ctx,noMore){const s=E.pub.score;const tbN=E.eng.tbN||0;
  const odd=FEUD&&tbN%2===1;E.pub.tb2=0;if((s[0]===s[1]||odd)&&tbN<999&&!noMore&&E.pub.n){E.pub.tb2=odd?1:0;E.eng.tbN=tbN+1;E.pub.tb=true;E.pub.k=E.pub.n-1;E.pub.n+=1;E.pub.phase='tbready';return}
  ctx.end({w:s[0]===s[1]?-1:(s[0]>s[1]?0:1)})}

/* ===== الفردي ===== */
function solStart(E,ctx){E.pub.k++;if(E.pub.k>=E.pub.n)return solFinish(E,ctx);
  if(!load(E,ctx)){ctx.log('خلصت القوائم في اختياركم');return solFinish(E,ctx,true)}
  E.eng.ps={};E.pub.prog={};E.pub.rev=null;
  solPlayers(E,ctx).forEach(p=>{E.eng.ps[p.uid]={f:[],e:0,tr:[]};E.pub.prog[p.uid]={n:0,e:0};E.priv[p.uid]={...(E.priv[p.uid]||{}),mine:{f:[],e:0,tr:[]}}});
  E.pub.phase='play';ctx.setTimer(+E.pub.cfg.stime||30,'sol')}
function solPlayers(E,ctx){let pl=ctx.players().filter(p=>p.on);if(E.pub.tb&&E.pub.tbP)pl=pl.filter(p=>E.pub.tbP.includes(p.uid));return pl}
function mineOut(E,u){const s=E.eng.ps[u];return {f:s.f.map(i=>[i,E.eng.it.a[i][0],pts(E,i)]),e:s.e,tr:s.tr.slice(-6),d:s.d||0}}
function solAns(E,ctx,u,v){const s=E.eng.ps[u];if(!s||s.d)return;v=String(v||'').trim().slice(0,40);if(!v)return;
  const i=match(ctx.AR,v,E.eng.it.a);let ok=0;
  if(i>=0&&s.f.includes(i)){E.priv[u]={...(E.priv[u]||{}),mine:mineOut(E,u),msg:{t:'"'+E.eng.it.a[i][0]+'" كتبتها قبل',n:ctx.now()}};return}
  if(i>=0){s.f.push(i);ok=1}else{s.e++;if(s.e>=ERR(E))s.d=1}
  s.tr.push({v,ok,i:i>=0?i:-1});if(s.f.length>=E.eng.it.a.length)s.d=1;
  E.pub.prog[u]={n:s.f.length,e:s.e,d:s.d||0};E.priv[u]={...(E.priv[u]||{}),mine:mineOut(E,u)};
  solCheck(E,ctx)}
function solCheck(E,ctx){const pl=solPlayers(E,ctx);if(pl.length&&pl.every(p=>!E.eng.ps[p.uid]||E.eng.ps[p.uid].d))solReveal(E,ctx)}
function solReveal(E,ctx){if(E.pub.phase!=='play')return;ctx.clearTimer();const gain={},by={},wr={};
  for(const u in E.eng.ps){const s=E.eng.ps[u];gain[u]=s.f.reduce((a,i)=>a+pts(E,i),0);s.f.forEach(i=>{(by[K(i)]=by[K(i)]||[]).push(u)});
    const w=s.tr.filter(x=>!x.ok).map(x=>x.v).slice(0,8);if(w.length)wr[u]=w;
    if(!(E.pub.tb&&E.pub.tbP&&!E.pub.tbP.includes(u)))E.pub.ps[u]=(E.pub.ps[u]||0)+gain[u]}
  Object.keys(E.priv).forEach(u=>{if(E.priv[u]){delete E.priv[u].mine;delete E.priv[u].msg}});
  E.pub.rev={all:all(E),src:E.eng.it.src,gain,by,wr,ov:{}};E.pub.phase='rev'}
function solFinish(E,ctx,noMore){const arr=ctx.rankAll(E.pub.ps);const tbN=E.eng.tbN||0;
  if(!noMore&&tbN<999&&arr.length>1&&arr[0][1]===arr[1][1]){E.eng.tbN=tbN+1;E.pub.tb=true;E.pub.tbP=null;E.pub.tbT=arr.filter(x=>x[1]===arr[0][1]).map(x=>x[0]);E.pub.k=E.pub.n-1;E.pub.n+=1;E.pub.phase='tbready';return}
  ctx.end({w:-1,soloWinner:arr[0]&&arr[0][1]>0?ctx.name(arr[0][0]):null,rank:arr.slice(0,40),tie:arr.length>1&&arr[0][1]===arr[1][1]})}

TG.register({data:true,
  init(E,cfg,ctx){const RR=ctx.rnd(cfg.rounds||5);E.pub.n=RR.n||5;E.pub.k=-1;const d=String(cfg.dbl??'last');const N_=E.pub.n;/* فاميلي فيود بالفرق: كل فريق يتحكم بلوحة دبل وحدة */if(FEUD&&cfg.mode!=='solo'&&N_>1&&d!=='0'){const j=d==='last'?N_-2:2*Math.floor(Math.random()*Math.floor(N_/2));E.eng.dbl=[j,j+1]}else E.eng.dbl=d==='last'?N_-1:d==='rand'?Math.floor(Math.random()*N_):-1;E.pub.ps={};E.eng.first=Math.random()<.5?0:1;E.pub.phase='ready'},
  ctl(E,c,a,ctx){const P=E.pub;
    if(c==='next'){if(['ready','rev','tbready'].includes(P.phase))return solo(E)?solStart(E,ctx):startList(E,ctx);
      if(P.phase==='play'){if(solo(E))return solReveal(E,ctx);if(P.L&&P.L.cur)return teamAns(E,ctx,P.L.cur,'')}}
    /* المضيف يغيّر القائمة: نفس الجولة بقائمة ثانية، ونقاط هالقائمة تنلغي */
    if(c==='newq'&&P.phase==='play'&&P.L){if(!ctx.remain(pool(ctx))){ctx.log('ما بقت قائمة بديلة');return}ctx.clearTimer();if(!solo(E)&&!FEUD)for(const k in P.L.f){const x=P.L.f[k];P.score[x.t]-=x.p}ctx.log('المضيف غيّر '+(FEUD?'اللوحة':'القائمة'));P.k--;return solo(E)?solStart(E,ctx):startList(E,ctx)}
    /* تصحيح المضيف: إجابة انحسبت غلط، يختار لها العنصر الصح */
    if(c==='tovr'&&!solo(E)&&a&&P.L&&['play','rev'].includes(P.phase)){const L=P.L,e=(L.log||[])[+a.j],i=+a.i;if(!e||e.ok||e.ovr||!(i>=0&&i<L.n)||L.f[K(i)])return;ctx.snap('تصحيح المضيف');
      e.ovr=1;e.ok=1;e.i=i;L.f[K(i)]={t:e.t,u:e.u,a:E.eng.it.a[i][0],p:pts(E,i)};const p=pts(E,i);
      if(FEUD&&P.phase==='rev'){/* بعد الكشف: لو كانت إجابة السرقة تنتقل اللوحة كلها للسارق، وإلا تنضاف للي أخذ اللوحة */
        if(e.t!==L.ctrl&&!L.stole){P.score[L.win]-=L.bank;L.bank+=p;L.win=e.t;L.stole=1;P.score[e.t]+=L.bank}else{L.bank+=p;P.score[L.win]+=p}}
      else if(P.phase==='play'){if(!e.to){L.err['t'+e.t]=Math.max(0,L.err['t'+e.t]-1);if(L.err['t'+e.t]<ERR(E))L.out['t'+e.t]=0}if(FEUD)L.bank+=p;else P.score[e.t]+=p;if(Object.keys(L.f).length>=L.n){if(FEUD)return endBoard(E,ctx,false);return endList(E,ctx)}
        /* رجع له خطأ باقي: يكمل لوحته بدل السرقة */if(FEUD&&L.mode==='steal'&&e.t===L.ctrl&&!L.out['t'+e.t]){L.mode='play';turnTo(E,ctx,e.t)}}
      else P.score[e.t]+=p;
      if(P.rev)P.rev.all=all(E);ctx.log('المضيف حسب "'+e.v+'" = '+E.eng.it.a[i][0]);return}
    if(c==='sovr'&&solo(E)&&P.phase==='rev'&&a&&P.rev){const u=String(a.u),i=+a.i,s=E.eng.ps[u],W=(P.rev.wr||{})[u]||[];if(W[+a.w]==null)return;if(!s||!(i>=0&&i<P.rev.all.length)||s.f.includes(i))return;ctx.snap('تصحيح المضيف');
      W.splice(+a.w,1);if(!W.length)delete P.rev.wr[u];s.f.push(i);const p=pts(E,i);P.rev.gain[u]=(P.rev.gain[u]||0)+p;(P.rev.by[K(i)]=P.rev.by[K(i)]||[]).push(u);P.rev.ov[u+'_'+i]=1;
      if(!(P.tb&&P.tbP&&!P.tbP.includes(u)))P.ps[u]=(P.ps[u]||0)+p;ctx.log('المضيف حسب '+ctx.li(ctx.name(u))+': '+P.rev.all[i].a);return}},
  act(E,u,a,ctx){const P=E.pub;if(P.phase!=='play')return;
    if(solo(E)){if(a.k==='ans')solAns(E,ctx,u,a.v);else if(a.k==='fin'&&E.eng.ps[u]){E.eng.ps[u].d=1;P.prog[u]={...(P.prog[u]||{}),d:1};solCheck(E,ctx)}return}
    if(a.k==='ans'&&P.L&&u===P.L.cur)teamAns(E,ctx,u,a.v)},
  timeout(E,k,ctx){const P=E.pub;if(P.phase!=='play')return;if(k==='sol'&&solo(E))solReveal(E,ctx);else if(k==='ans'&&P.L&&P.L.cur){/* انقطع اتصاله وهو عليه الدور: ينتقل الدور بدون خطأ */if(!ctx.players().some(p=>p.uid===P.L.cur&&p.on)&&ctx.players().some(p=>p.t>=0&&p.on)){ctx.log(ctx.name(P.L.cur)+' منقطع، الدور للي بعده');return turnTo(E,ctx,P.L.turn)}teamAns(E,ctx,P.L.cur,'')}},
  /* اللي عليه الدور طلع: الدور ينتقل للي بعده في فريقه بدون ما ينحسب خطأ */
  onDrop(E,ctx){const P=E.pub;if(P.phase!=='play')return false;
    if(solo(E)){const pl=solPlayers(E,ctx);if(pl.length&&pl.every(p=>!E.eng.ps[p.uid]||E.eng.ps[p.uid].d)){solReveal(E,ctx);return true}return false}
    const L=P.L;if(!L||!L.cur||ctx.players().some(p=>p.uid===L.cur&&p.on))return false;ctx.log(ctx.name(L.cur)+' طلع، الدور للي بعده');turnTo(E,ctx,L.turn);return true},
  bar(V){const P=V.pub;if(['ready','rev','tbready'].includes(P.phase))return [{c:'next',l:P.phase==='rev'&&P.k+1>=P.n?'🏁 النتيجة':(P.phase==='ready'?'▶ ابدأ':(FEUD?'▶ اللوحة التالية':'▶ القائمة التالية'))}];
    if(P.phase==='play')return [V.solo?{c:'next',l:'اكشف الحين'}:{c:'next',l:'✗ حسبها خطأ'},{c:'newq',l:FEUD?'⏭ لوحة ثانية':'⏭ قائمة ثانية',cls:''}];return []},
  /* جاء دورك: خانة الكتابة تطلع قدامك على طول */
  after(V){const P=V.pub,L=P&&P.L;if(!L||P.phase!=='play'||V.solo||L.cur!==V.me)return;const k=L.id+'-'+L.tid;if(window._lt===k)return;window._lt=k;const i=document.querySelector('input[data-lai]');if(i){i.scrollIntoView({block:'center'});try{i.focus({preventScroll:true})}catch(e){}V.vib([40,40,40])}},
  view(V){return view(V)}
});

/* ===== العرض ===== */
const cntT=n=>{const w=FEUD?['لوحة وحدة','لوحتين','لوحات','لوحة']:['قائمة وحدة','قائمتين','قوائم','قائمة'];return n===1?w[0]:n===2?w[1]:n+' '+(n<=10?w[2]:w[3])};
const pmark=p=>`<em class="lp">${p}</em>`;
const orgAll=V=>V.role==='org'&&V.eng&&V.eng.it?V.secret(V.eng.it.a.map((a,i)=>`${i+1}. ${esc(a[0])}`).join('<br>'),'كل الإجابات، مرئية لك فقط'):'';
function slots(V,L,rev,mineF){const n=L.n,f=L.f||{};let h='';
  for(let i=0;i<n;i++){const x=f[K(i)];const R=rev&&rev.all?rev.all[i]:null;const mine=mineF&&mineF.find(m=>m[0]===i);
    const tc=x&&x.t>=0&&!V.solo?V.teams[x.t].c:null;const txt=x?x.a:mine?mine[1]:R?R.a:'';const p=FEUD?(x?x.p:mine?mine[2]:R?R.p:''):(i+1)*(L.x2?2:1);
    const by=rev&&rev.by?(rev.by[K(i)]||[]):[];
    h+=`<div class="ls ${txt?'on':''} ${R&&!x&&!(by.length)?'miss':''}" ${tc?`style="--tc:${tc}"`:''}><span class="ln">${i+1}</span><b>${esc(txt)}</b>${x&&!V.solo?`<small>${esc(V.name(x.u))}</small>`:''}${by.length?`<small>${by.map(u=>esc(V.name(u))).join('، ')}</small>`:''}${p!==''?pmark(p):''}</div>`}
  return `<div class="lsl ${FEUD?'fd':''}">${h}</div>`}
function errs(V,L,t){const e=L.err?L.err['t'+t]:0,m=Math.max(1,+V.pub.cfg.errs||3);return `<span class="xs">${Array.from({length:m}).map((_,i)=>`<i class="${i<e?'on':''}">✗</i>`).join('')}</span>`}
function head(V,L){return `<div class="card lhead"><span class="tag">${V.pub.tb?'⚔️ قائمة حسم':`${FEUD?'اللوحة':'القائمة'} ${L.no} من ${V.pub.n}`}${L.cat?' • '+esc(L.cat):''}</span>${L.x2?'<p class="lx2">⭐ دبل: النقاط ×2</p>':''}<p class="lq">${esc(L.q)}</p>${FEUD?'':'<p class="hint">رقم 1 الأسهل بنقطة… ورقم 10 الأصعب بعشر نقاط</p>'}</div>`}
function view(V){const P=V.pub,L=P.L;
  if(P.phase==='end'){const r=P.end;if(r.w===-1&&r.rank)return `${soloHead(V,r,FEUD?'بطل اللوحات':'بطل القوائم')}<div class="rank">${r.rank.map(([u,s],i,A)=>`<div><span>${rkIcon(A,i)}</span><span>${V.av(u)}${esc(V.name(u))}</span><b>${s}</b></div>`).join('')}</div></div>`;return TG_winTeams(V)}
  if(P.phase==='ready'||P.phase==='tbready'){const tb=P.phase==='tbready';return `<div class="card" style="text-align:center"><div class="hic">${tb?'⚔️':(window.TG_ART?`<div class="hart">${window.TG_ART}</div>`:O.icon)}</div><p class="big" style="font-size:30px">${tb?(P.tb2?'لوحة الفريق الثاني':'تعادل!'):cntT(P.n)}</p><p class="hint">${tb?(V.solo&&P.tbT?'تعادل بين '+P.tbT.map(u=>esc(V.name(u))).join(' و')+(FEUD?'. لوحة زيادة':'. قائمة زيادة')+' والكل يلعب، ونكمل لين يتقدم واحد':P.tb2?'عشان كل فريق يتحكم بلوحة في الحسم':FEUD?'لوحة حسم لكل فريق، ونكمل لين يطلع فايز':'جولة حسم، ونكمل لين يطلع فايز'):(V.isHost?'اضغط ابدأ تحت':'ننتظر المضيف')}</p></div>`}
  if(!L)return '';
  if(V.solo)return soloView(V,P,L);
  let h=head(V,L);
  const tm=[0,1].map(t=>`<div class="lt ${L.turn===t&&P.phase==='play'?'cur':''} ${L.out&&L.out['t'+t]?'out':''}" style="--tc:${V.teams[t].c}"><b>${V.teams[t].sh} ${esc(V.teams[t].n)}</b>${FEUD&&L.ctrl!==t&&P.phase==='play'&&L.mode!=='steal'?'<small>ينتظر فرصة السرقة</small>':FEUD&&L.mode==='steal'&&L.turn===t&&P.phase==='play'?'<small>🦹 فرصة وحدة</small>':errs(V,L,t)}</div>`).join('');
  h+=`<div class="ltm">${tm}</div>`;
  if(FEUD)h+=`<div class="bank"><small>${P.phase==='rev'?(L.win!=null?`${L.stole?'🦹 سرقوها! ':''}النقاط راحت ${esc(V.li(V.teams[L.win].n))}`:''):'نقاط اللوحة'}</small><b>${L.bank||0}</b></div>`;
  if(P.phase==='play'){const me=V.me===L.cur;const T=V.teams[L.turn];
    const who=`<div class="lwho" style="--tc:${T.c}">${FEUD&&L.mode==='steal'?'🦹 فرصة سرقة واحدة: ':''}الدور على <b>${V.av(L.cur)}${esc(V.name(L.cur))}</b> <small>${T.sh} ${esc(T.n)}</small></div>`;
    const msg=V.priv.msg&&V.now()-V.priv.msg.n<5000?`<p class="lmsg">${esc(V.priv.msg.t)}</p>`:'';
    const lw=(L.log||[]).slice(-1)[0];h+=who+(lw&&!lw.ok?`<p class="lmsg">✗ ${esc(V.name(lw.u))}: ${esc(lw.v)}</p>`:'')+(me?`<div class="sgrow"><input class="tin" data-lai data-k="la-${L.id}-${L.tid}" placeholder="اكتب إجابتك" autocomplete="off" enterkeyhint="send"><button class="btn p" data-la>جاوب</button></div>${msg}<p class="hint">${FEUD&&L.mode==='steal'?'إجابة وحدة: لو صحت تاخذون كل نقاط اللوحة':'تقدر تتشاور مع فريقك بصوت'}</p>`:`<p class="hint">${V.myT===L.turn?'ساعده بصوت 🗣️':V.role==='player'&&V.myT>=0?'انتظروا… واستعدوا لدوركم':''}</p>`)}
  if(P.phase==='play')h+=orgAll(V);
  h+=slots(V,L,P.phase==='rev'?P.rev:null);
  const lg=(L.log||[]);
  if(lg.length)h+=`<div class="card llog"><p class="hint">الإجابات</p>${lg.map((e,j)=>P.phase==='play'&&j<lg.length-14?'':`<div class="lg ${e.ok?'ok':'no'}"><span>${esc(V.name(e.u))}</span><b>${esc(e.v)}</b><em>${e.ok?(e.ovr?'✓ بتصحيح المضيف':'✓'):'✗'}</em>${V.isHost&&!e.ok&&!e.to&&(P.phase==='rev'||V.role==='org')?`<button class="lfix" data-lfix="${j}">✓ صح؟</button>`:''}</div>${V.isHost&&window._lfix===j&&!e.ok?fixPick(V,L,`data-tovr="${j}"`):''}`).join('')}</div>`;
  if(P.phase==='rev'&&P.rev&&P.rev.src)h+=`<p class="zcred">المصدر: ${esc(P.rev.src)}</p>`;
  return h}
function fixPick(V,L,attr,have){const n=L.n;let b='';for(let i=0;i<n;i++){if(L.f&&L.f[K(i)])continue;if(have&&have.includes(i))continue;const R=V.pub.rev&&V.pub.rev.all?V.pub.rev.all[i]:(V.role==='org'&&V.eng&&V.eng.it?{a:V.eng.it.a[i][0]}:null);b+=`<button class="sc" ${attr} data-i="${i}">${i+1}${R?' • '+esc(R.a):''}</button>`}
  return `<div class="lfixp"><p class="hint">اختر العنصر الصحيح:</p><div class="scs">${b||'<p class="hint">ما فيه عناصر باقية</p>'}</div></div>`}
function soloView(V,P,L){let h=head(V,L);
  if(P.phase==='play'){const m=V.priv.mine;const pl=Object.entries(P.prog||{});
    h+=`<div class="lprog">${pl.map(([u,x])=>`<span class="${x.d?'d':''}">${esc(V.name(u))} <b>${x.n}✓</b>${x.e?` <i>${x.e}✗</i>`:''}</span>`).join('')}</div>`;
    if(m){const msg=V.priv.msg&&V.now()-V.priv.msg.n<5000?`<p class="lmsg">${esc(V.priv.msg.t)}</p>`:'';const last=(m.tr||[]).slice(-1)[0];
      if(m.d)h+=`<div class="sentbox">${m.e>=Math.max(1,+P.cfg.errs||3)?'خلصت أخطاءك':'✓ خلصت'} — ننتظر الباقين</div>`;
      else h+=`<div class="sgrow"><input class="tin" data-lai data-k="la-${L.id}" placeholder="اكتب عنصر من القائمة" autocomplete="off" enterkeyhint="send"><button class="btn p" data-la>أرسل</button></div>${msg}${last?`<p class="lmsg ${last.ok?'g':''}">${last.ok?'✓ صح: ':'✗ مو موجودة: '}${esc(last.v)}</p>`:''}<div class="lmine">${errs(V,{err:{t0:m.e}},0)}<button class="btn s sm" data-lfin>خلصت ✋</button></div>`;
      h+=slots(V,L,null,m.f)}
    else h+=orgAll(V)+`<p class="hint">${V.role==='player'?'دخلت والقائمة شغّالة، تلعب من اللي بعدها':'تتفرج على هالقائمة'}</p>`;return h}
  const R=P.rev;if(!R)return h;
  const g=Object.entries(R.gain||{}).sort((a,b)=>b[1]-a[1]);
  h+=`<div class="card lgr">${g.map(([u,p],i)=>`<div><span>${p>0?rkIcon(g,i):''} ${esc(V.name(u))}</span><small>جاب ${((R.by&&Object.values(R.by).filter(a=>a.includes(u)).length)||0)} من ${L.n} • المجموع ${(P.ps||{})[u]||0}</small><b class="${p?'':'z'}">&lrm;+${p}</b></div>`).join('')||'<p class="hint">ما أحد لعب</p>'}</div>`;
  h+=slots(V,L,R);
  if(V.isHost&&R.wr&&Object.keys(R.wr).length){h+=`<div class="card llog"><p class="hint">إجابات انحسبت غلط (لو وحدة منها صح اضغطها)</p>${Object.entries(R.wr).map(([u,w])=>w.map((v,j)=>{const k=u+'|'+j;const have=Object.entries(R.by||{}).filter(([,a])=>a.includes(u)).map(([x])=>+x.slice(1));return `<div class="lg no"><span>${V.av(u)}${esc(V.name(u))}</span><b>${esc(v)}</b><button class="lfix" data-lfix="${esc(k)}">✓ صح؟</button></div>${window._lfix===k?fixPick(V,{n:L.n,f:{}},`data-sovr="${esc(u)}" data-w="${j}"`,have):''}`}).join('')).join('')}</div>`}
  if(R.src)h+=`<p class="zcred">المصدر: ${esc(R.src)}</p>`;return h}

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-la]');if(b){const i=document.querySelector('input[data-lai]');const v=(i&&i.value||'').trim();if(!v)return;TGV.act({k:'ans',v});TG.SND.tap();i.value='';return}
  if(e.target.closest('[data-lfin]')){TGV.act({k:'fin'});TG.SND.ok();return}
  const f=e.target.closest('[data-lfix]');if(f){const k=f.dataset.lfix;window._lfix=window._lfix===k||window._lfix===+k?null:(/^\d+$/.test(k)?+k:k);TGV.rerender();return}
  const t=e.target.closest('[data-tovr]');if(t){TGV.ctl('tovr',{j:+t.dataset.tovr,i:+t.dataset.i});window._lfix=null;return}
  const s=e.target.closest('[data-sovr]');if(s){TGV.ctl('sovr',{u:s.dataset.sovr,i:+s.dataset.i,w:+s.dataset.w});window._lfix=null;return}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const i=e.target.closest('input[data-lai]');if(!i)return;const b=document.querySelector('[data-la]');if(b)b.click()});
document.getElementById('gamecss').textContent+=`.lhead{text-align:center}.lx2{margin:6px auto 0;width:max-content;background:#ffd43b;border:2px solid var(--ink);border-radius:999px;padding:2px 14px;font:800 15px var(--fd);animation:hop .5s cubic-bezier(.3,1.6,.5,1) backwards}.lq{font:800 clamp(21px,6vw,28px)/1.45 var(--fd);margin:6px 0 2px}
.lsl{display:grid;gap:6px;margin:10px 0}.ls{display:grid;grid-template-columns:34px 1fr auto;align-items:center;gap:8px;background:#fff;border:var(--ol);border-radius:14px;padding:7px 10px;min-height:46px;box-shadow:var(--hs3)}
.ls .ln{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--ink);color:#fff;font:800 15px var(--fd)}
.ls b{font:800 18px/1.3 var(--fd);overflow-wrap:anywhere}.ls small{grid-column:2;color:var(--mut);font-size:12px;font-weight:700;margin-top:-6px}
.ls .lp{grid-row:1;grid-column:3;font-style:normal;font:800 15px var(--fd);background:#ffd43b;color:#141026;border:2px solid var(--ink);border-radius:999px;padding:1px 10px}
.ls.on{background:color-mix(in srgb,var(--tc,#51cf66) 22%,#fff);animation:hop .45s cubic-bezier(.3,1.6,.5,1) backwards}.ls.miss{background:#f1f3f5;opacity:.85}.ls.miss b{color:var(--mut)}
.ltm{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.lt{background:#fff;border:var(--ol);border-radius:14px;padding:8px;text-align:center;border-color:var(--tc)}.lt b{display:block;font:800 15px var(--fd)}.lt small{font-size:12px;color:var(--mut)}
.lt.cur{background:color-mix(in srgb,var(--tc) 18%,#fff);box-shadow:0 0 0 3px var(--tc)}.lt.out{opacity:.55}
.xs{display:flex;gap:4px;justify-content:center;margin-top:4px}.xs i{font-style:normal;width:26px;height:26px;border-radius:8px;border:2px solid var(--ink);display:grid;place-items:center;font-weight:900;color:#ccc;background:#fff}.xs i.on{background:#e03131;color:#fff}
.lwho{text-align:center;font:700 17px var(--fd);margin:6px 0;padding:8px;border-radius:12px;background:color-mix(in srgb,var(--tc) 15%,#fff)}.lwho small{display:block;font-size:13px;color:var(--mut)}
.lmsg{text-align:center;font-weight:700;color:#c92a2a;margin:4px 0}.lmsg.g{color:#2b8a3e}
.bank{display:grid;justify-items:center;background:var(--ink);color:#fff;border-radius:16px;padding:8px;margin:6px 0}.bank small{font-weight:700;opacity:.85}.bank b{font:900 34px var(--fd)}
.lsl.fd .ls{background:#1c3f94;color:#fff}.lsl.fd .ls .ln{background:#ffd43b;color:#141026}.lsl.fd .ls.on{background:color-mix(in srgb,var(--tc,#2f9e44) 70%,#1c3f94)}.lsl.fd .ls small{color:#dbe4ff}.lsl.fd .ls.miss{background:#5c6b8a;opacity:1}.lsl.fd .ls.miss b{color:#e9ecef}
.llog .lg{display:grid;grid-template-columns:auto 1fr auto auto;gap:8px;align-items:center;padding:5px 0;border-bottom:1px dashed #ddd}.llog .lg span{font-size:13px;color:var(--mut);font-weight:700}.llog .lg em{font-style:normal;font-weight:800}.llog .lg.ok em{color:#2b8a3e}.llog .lg.no em{color:#c92a2a}
.lfix{font:700 12px var(--fb);border:2px solid var(--ink);border-radius:999px;background:#fff;padding:3px 9px}.lfixp{padding:6px 0 10px}
.lprog{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}.lprog span{background:#fff;border:2px solid var(--ink);border-radius:999px;padding:2px 10px;font-size:13px;font-weight:700}.lprog span.d{opacity:.55}.lprog i{color:#c92a2a;font-style:normal}
.lgr{display:grid;gap:6px}.lgr>div{display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:center;border-bottom:1px dashed #ddd;padding:4px 0}.lgr span{font-weight:800}.lgr small{color:var(--mut);font-weight:700}.lgr b{font:900 18px var(--fd);color:#2b8a3e}.lgr b.z{color:var(--mut)}
.lmine{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0}`;
};

TGLIST({id:'top10',kind:'top10',icon:'🔟'});
