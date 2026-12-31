/* لمّح باللون — تلميح بكلمة، والباقين يختارون اللون */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const C=20,Rw=10,BW=5,BH=5;/* شبكة 20×10، المنطقة 5×5 */
const col=(x,y)=>`hsl(${Math.round(x*360/C)},${y<5?55+y*9:90-(y-5)*6}%,${Math.round(22+y*6.4)}%)`;
const dist=(a,b)=>Math.max(Math.abs(a%C-b%C),Math.abs(Math.floor(a/C)-Math.floor(b/C)));
const solo=E=>E.pub.cfg.mode==='solo';
/* عائلات الألوان: نوزّع الأدوار عليها بالتساوي (بدون تكرار لين تخلص كلها) عشان ما يتكرر البنفسجي والأحمر */
const FAM=[[19,0],[1,2],[3,4],[5,6,7],[8,9,10],[11,12,13],[14,15],[16,17,18]];
function pickTarget(E,ctx){let d=E.eng.deck||[];if(!d.length){d=ctx.shuffle(FAM.map((_,i)=>i));if(E.eng.lastF!=null&&d[0]===E.eng.lastF&&d.length>1)d.push(d.shift())}
  const f=d.shift();E.eng.deck=d;E.eng.lastF=f;const xs=FAM[f];const x=xs[Math.floor(Math.random()*xs.length)];const y=1+Math.floor(Math.random()*(Rw-2));return y*C+x}
const LCOL=['#e03131','#1971c2','#2f9e44','#f08c00','#9c36b5','#0c8599','#c2255c','#5c940d','#e8590c','#3b5bdb','#862e9c','#087f5b'];
function start(E,ctx){E.pub.k++;if(E.pub.k>=E.pub.n)return finish(E,ctx);
  const pl=ctx.players().filter(p=>p.on&&(solo(E)||p.t>=0));let g=null;
  /* الدور بترتيب ثابت: اللي طلع يتخطاه الدور، وفي "دور لكل لاعب" تنلغي أدواره الباقية */
  if(solo(E)){const pp=E.pub.tb?0:(E.eng.pp||0);/* الحسم: الملمّح من غير المتعادلين إذا فيه */const nt=E.pub.tb?pl.filter(p=>!(E.pub.tbT||[]).includes(p.uid)):[];const u=nt.length?ctx.rot('tb',nt,0):ctx.rot('a',pl,pp);g=pl.find(p=>p.uid===u)||null;if(g&&pp)E.pub.n=E.pub.k+1+ctx.rotLeft('a',pl,pp)}
  else{let t=E.pub.k%2===0?E.eng.first:1-E.eng.first;let u=ctx.rot(t,ctx.active(t),0);if(!u&&ctx.active(1-t).length){t=1-t;u=ctx.rot(t,ctx.active(t),0)}g=pl.find(p=>p.uid===u)||null}
  if(!g){if(!pl.length)ctx.log('ما فيه لاعبين متصلين، نوقف اللعبة');return finish(E,ctx)}
  give(E,ctx,g)}
function give(E,ctx,g){Object.keys(E.priv).forEach(u=>{if(E.priv[u])delete E.priv[u].target});
  const target=pickTarget(E,ctx);E.eng.target=target;
  E.pub.T={g:g.uid,t:g.t,no:E.pub.k+1,clue:null};E.priv[g.uid]={...(E.priv[g.uid]||{}),target};TG.ED.reset(E);E.pub.picks={};E.eng.picks={};E.pub.rev=null;E.pub.phase='clue';ctx.setTimer(60,'clue')}
function guessers(E,ctx){return ctx.players().filter(p=>p.on&&p.uid!==E.pub.T.g&&(solo(E)||p.t>=0))}
function settle(E,ctx){const g=guessers(E,ctx);TG.ED.settle(E,g.length>0&&g.every(p=>E.eng.picks[p.uid]!=null))}
function reveal(E,ctx){ctx.clearTimer();const tg=E.eng.target,ps={},sc={0:0,1:0};let near=0;
  for(const u in E.eng.picks){const d=dist(+E.eng.picks[u],tg);const p=d===0?3:d===1?2:d===2?1:0;ps[u]=p;if(d<=1)near++;
    if(solo(E)){if(!(E.pub.tb&&E.pub.tbP&&!E.pub.tbP.includes(u)))E.pub.ps[u]=(E.pub.ps[u]||0)+p}else{const t=ctx.teamOf(u);if(t>=0)sc[t]+=p}}
  const gp=Math.min(3,near);if(solo(E)){if(!(E.pub.tb&&E.pub.tbP&&!E.pub.tbP.includes(E.pub.T.g)))E.pub.ps[E.pub.T.g]=(E.pub.ps[E.pub.T.g]||0)+gp}else{/* متوسط نقاط أعضاء كل فريق (عشان الفريق الأكبر ما ياخذ أفضلية) + نقاط الملمّح لفريقه */[0,1].forEach(t=>{const n=Math.max(1,ctx.team(t).filter(p=>p.uid!==E.pub.T.g&&(p.on||E.eng.picks[p.uid]!=null)).length);sc[t]=Math.round(sc[t]/n*10)/10});sc[E.pub.T.t]+=gp;[0,1].forEach(t=>E.pub.score[t]=Math.round((E.pub.score[t]+sc[t])*10)/10)}
  if(E.priv[E.pub.T.g])delete E.priv[E.pub.T.g].target;
  E.pub.rev={tg,ps,gp,picks:{...E.eng.picks}};E.pub.phase='rev'}
function finish(E,ctx){const tbN=E.eng.tbN||0;
  if(solo(E)){const arr=ctx.rankAll(E.pub.ps);if(tbN<999&&arr.length>1&&arr[0][1]===arr[1][1]){E.eng.tbN=tbN+1;E.pub.tb=true;E.pub.tbP=null;E.pub.tbT=arr.filter(x=>x[1]===arr[0][1]).map(x=>x[0]);E.pub.k=E.pub.n-1;E.pub.n+=1;E.pub.phase='tbready';return}
    ctx.end({w:-1,soloWinner:arr[0]?ctx.name(arr[0][0]):null,rank:arr,tie:arr.length>1&&arr[0][1]===arr[1][1]});return}
  const s=E.pub.score;if(s[0]===s[1]&&tbN<999){E.eng.tbN=tbN+1;E.pub.tb=true;E.pub.k=E.pub.n-1;E.pub.n+=2;E.pub.phase='tbready';return}ctx.end({w:s[0]===s[1]?-1:(s[0]>s[1]?0:1)})}
TG.register({
  init(E,cfg,ctx){const R=ctx.rnd(cfg.rounds||'p1');E.eng.pp=R.pp||0;if(solo(E)){const pl=ctx.players().filter(p=>p.on).length;E.pub.n=R.pp?pl*R.pp:R.n}else{const per=R.pp?Math.max(ctx.active(0).length,ctx.active(1).length)*R.pp:R.n;E.pub.n=per*2}E.pub.k=-1;E.pub.ps={};E.eng.first=Math.random()<.5?0:1;E.pub.phase='ready'},
  ctl(E,c,a,ctx){const P=E.pub;
    if(P.phase==='clue'&&(c==='newq'||c==='chp')){const pl=ctx.players().filter(p=>p.on&&(solo(E)||p.t>=0));let g=pl.find(p=>p.uid===P.T.g);
      if(c==='chp'){const pp=solo(E)&&!P.tb?(E.eng.pp||0):0;const pool=solo(E)?pl:ctx.active(P.T.t);const kt=solo(E)&&P.tb&&((E.eng.rot||{}).tb||{o:[]}).o.includes(P.T.g);const u=ctx.rotSwap(kt?'tb':solo(E)?'a':P.T.t,kt?pool.filter(p=>!(P.tbT||[]).includes(p.uid)):pool,P.T.g,pp);if(!u){ctx.log('ما فيه لاعب ثاني متصل');return}if(pp)P.n=P.k+1+ctx.rotLeft('a',pl,pp);g=pl.find(p=>p.uid===u);ctx.log('تغيّر الملمّح: '+ctx.name(u))}
      if(!g)return;ctx.clearTimer();give(E,ctx,g);return}
    if(c==='next'){if(P.phase==='ready'||P.phase==='rev'||P.phase==='tbready')start(E,ctx);else if(P.phase==='pick')reveal(E,ctx);else if(P.phase==='clue'){P.T.clue=P.T.clue||'(بدون تلميح)';P.phase='pick';ctx.setTimer(+P.cfg.time||40,'pick')}}},
  act(E,u,a,ctx){const P=E.pub;
    if(P.phase==='clue'&&a.k==='clue'&&u===P.T.g){const c=String(a.v||'').trim().split(/\s+/).slice(0,2).join(' ').slice(0,24);if(!c)return;P.T.clue=c;P.phase='pick';ctx.setTimer(+P.cfg.time||40,'pick')}
    else if(P.phase==='pick'&&a.k==='pick'&&u!==P.T.g&&(E.eng.picks[u]==null||a.ed||P.ed[u]===u)&&guessers(E,ctx).some(p=>p.uid===u)){const c=+a.c;if(!(c>=0&&c<C*Rw))return;E.eng.picks[u]=c;P.picks[u]=1;delete P.ed[u];TG.ED.mine(E,[u],'l'+P.T.no,c,u);settle(E,ctx)}
    else if(P.phase==='pick'&&a.k==='ed'&&E.eng.picks[u]!=null){if(a.on)P.ed[u]=u;else delete P.ed[u];settle(E,ctx)}},
  onPlayers(E,ctx){if(E.pub.phase==='pick')settle(E,ctx)},
  /* اللي عليه الدور طلع: الدور ينتقل مباشرة للي بعده بدون ما تنحسب جولة */
  onDrop(E,ctx){const P=E.pub;const on=u=>ctx.players().some(p=>p.uid===u&&p.on);
    if(P.phase==='clue'&&P.T&&!on(P.T.g)){ctx.log(ctx.name(P.T.g)+' طلع، الدور للي بعده');if(solo(E)&&!P.tb)ctx.rotBack('a',P.T.g);if(E.priv[P.T.g])delete E.priv[P.T.g].target;P.k--;start(E,ctx);return true}
    if(P.phase==='pick'){const g=guessers(E,ctx);if(g.length&&g.every(p=>E.eng.picks[p.uid]!=null)){settle(E,ctx);return true}}return false},
  timeout(E,k,ctx){if(k==='clue'&&E.pub.phase==='clue'){E.pub.T.clue='(انتهى وقت التلميح)';E.pub.phase='pick';ctx.setTimer(+E.pub.cfg.time||40,'pick')}else if((k==='pick'||k==='grace')&&E.pub.phase==='pick')reveal(E,ctx)},
  bar(V){const P=V.pub;if(P.phase==='ready'||P.phase==='rev'||P.phase==='tbready')return [{c:'next',l:P.phase==='rev'&&P.k+1>=P.n?'🏁 النتيجة':P.phase==='ready'?'▶ ابدأ':'▶ التالي'}];if(P.phase==='pick')return [{c:'next',l:'اكشف'}];if(P.phase==='clue')return [{c:'next',l:'بدون تلميح'},{c:'newq',l:'⏭ لون ثاني',cls:''},{c:'chp',l:'🔄 تغيير لاعب',cls:''}];return []},
  view(V){const P=V.pub,T=P.T;
    if(P.phase==='end'){const r=P.end;if(r.w===-1&&r.rank)return `${soloHead(V,r,'أفضل ملمّح بالألوان')}<div class="rank">${r.rank.map(([u,s],i,A)=>`<div><span>${rkIcon(A,i)}</span><span>${V.av(u)}${esc(V.name(u))}</span><b>${s}</b></div>`).join('')}</div></div>`;return TG_winTeams(V)}
    if(P.phase==='tbready')return `<div class="card" style="text-align:center"><div class="hic">⚔️</div><p class="big" style="font-size:30px">تعادل!</p><p class="hint">${V.solo?(P.tbT?'تعادل بين '+P.tbT.map(u=>esc(V.name(u))).join(' و')+'. دور زيادة والكل يلعب':'دور زيادة والكل يلعب'):'دورين زيادة'}، ونكمل لين يطلع فايز</p></div>`;
    if(P.phase==='ready')return `<div class="card" style="text-align:center"><div class="hic">${window.TG_ART?`<div class="hart">${window.TG_ART}</div>`:'🎨'}</div><p class="big" style="font-size:30px">${P.n===1?'دور واحد':P.n===2?'دورين':P.n+(P.n<=10?' أدوار':' دور')}</p>${grid(null,null)}<p class="hint">${V.isHost?'اضغط ابدأ تحت':'ننتظر المضيف'}</p></div>`;
    const head=`<div class="card" style="text-align:center"><span class="tag">الدور ${T.no} من ${P.n}</span><p class="hint">اللي يلمّح: <b>${V.av(T.g)}${esc(V.name(T.g))}</b></p>${T.clue?`<p class="big" style="font-size:38px">"${esc(T.clue)}"</p>`:''}</div>`;
    if(P.phase==='clue'){if(V.me===T.g){const tg=V.priv.target;return head+`<div class="card"><p class="hint">هذا لونك السري، لمّح له بكلمة أو كلمتين (بدون اسم اللون الصريح أحسن)</p><div class="sw" style="background:${tg!=null?col(tg%C,Math.floor(tg/C)):'#ccc'}"></div><div class="sgrow" data-qid="c"><input class="tin" data-lci data-k="lc-${T.no}" maxlength="24" placeholder="تلميحك (كلمة أو كلمتين)" autocomplete="off" enterkeyhint="send"><button class="btn p" data-direct data-lc>أرسل</button></div></div>`+grid(null,tg)}
      return head+V.wait(`${esc(V.name(T.g))} يفكر بتلميح…`,'جهز عيونك 👀')}
    if(P.phase==='pick'){let head2='';const n=Object.keys(P.picks||{}).length;if(V.me===T.g)return head+`<div class="sentbox">ننتظر اختياراتهم (${n})</div>`+V.edNote();
      if(V.role!=='player'||(!V.solo&&V.myT<0))return head+`<p class="hint">اختاروا ${n}</p>`+grid(null,null);
      const my=V.my('l'+T.no),ed=P.picks&&P.picks[V.me]&&P.ed&&P.ed[V.me];
      if(P.picks&&P.picks[V.me]&&!ed)return head+(my?`<div class="lsel"><i style="background:${col(my.v%C,Math.floor(my.v/C))}"></i>اختيارك</div>`:'')+V.sentBox(null,{t:'✓ اخترت'})+V.edNote();
      if(ed&&window._ls==null&&my)window._ls=my.v;if(ed)head2=V.edBar();
      const sel=window._ls;const big=!!window._lbig;return head+head2+`<p class="hint">اضغط اللون اللي تشوفه مناسب، وبعدها أكّد</p><div class="cgw ${big?'big':''}">${grid('pick',null,null,null,sel)}</div><div class="row2"><button class="btn s" data-lbig>${big?'🔍 صغّر الشبكة':'🔍 كبّر الشبكة'}</button><button class="btn p" data-lok ${sel==null?'disabled':''}>${sel==null?'اختر لون':'أكّد اختياري'}</button></div>${sel!=null?`<div class="lsel"><i style="background:${col(sel%C,Math.floor(sel/C))}"></i>اختيارك</div>`:''}`}
    const r=P.rev;const us=Object.keys(r.picks).sort((a,b)=>dist(r.picks[a],r.tg)-dist(r.picks[b],r.tg));const cmap={};us.forEach((u,i)=>cmap[u]=LCOL[i%LCOL.length]);
    const mk={};us.forEach(u=>{(mk[r.picks[u]]=mk[r.picks[u]]||[]).push(u)});
    const dl=d=>d===0?'🎯 بالضبط':d===1?'جنبه':d===2?'بعد خانتين':'بعيد ('+d+' خانات)';
    const my=r.picks[V.me]!=null?r.picks[V.me]:null;const md=my!=null?dist(my,r.tg):null;
    const mine=my!=null?`<div class="lmy ${md<=2?'ok':'no'}"><div class="lsw2"><i style="background:${col(my%C,Math.floor(my/C))}"></i><small>اختيارك</small></div><div class="lmyt"><b>${dl(md)}</b><span>${md<=2?'+'+r.ps[V.me]+' '+(r.ps[V.me]===1?'نقطة':'نقاط'):'ما جاب نقاط'}</span></div><div class="lsw2"><i style="background:${col(r.tg%C,Math.floor(r.tg/C))}"></i><small>اللون السري</small></div></div>`:'';
    return head+mine+focus(r.tg,mk,V,cmap)+`<div class="lleg"><span class="l0">🎯 نفس الخانة = 3</span><span class="l1">الحلقة الأولى = 2</span><span class="l2">الحلقة الثانية = 1</span><span class="l3">أبعد = 0</span></div><details class="lall"><summary>عرض الشبكة كاملة</summary><div class="cgw rev">${grid(null,r.tg,mk,V,null,cmap)}</div></details><div class="card"><div class="rv">${us.map(u=>{const d=dist(r.picks[u],r.tg);return `<div class="rvi lrv"><span><i class="lb" style="--lc:${cmap[u]}">${esc(Array.from(V.name(u))[0]||'')}</i>${esc(V.name(u))}</span><b><i class="lsw" style="background:${col(r.picks[u]%C,Math.floor(r.picks[u]/C))}"></i>${dl(d)}</b><em class="${r.ps[u]?'':'z'}">+${r.ps[u]}</em></div>`}).join('')||'<p class="hint">ما أحد اختار</p>'}<div class="rvi" style="background:var(--lime)"><span>${esc(V.name(T.g))} (الملمّح)<br><small>نقطة عن كل واحد وصل للخانة أو جنبها</small></span><b><i class="lsw" style="background:${col(r.tg%C,Math.floor(r.tg/C))}"></i></b><em>+${r.gp}</em></div></div></div>`}
});
function grid(mode,hl,mk,V,sel,cmap){let h='';for(let y=0;y<Rw;y++)for(let x=0;x<C;x++){const i=y*C+x;
  const m=mk&&mk[i];const tag=m?(m.length===1?`<s style="--lc:${cmap[m[0]]}">${esc(Array.from(V.name(m[0]))[0]||'')}</s>`:`<s class="many" style="--lc:${cmap[m[0]]}">${m.length}</s>`):'';
  h+=`<i style="background:${col(x,y)}" class="${hl===i?'hl':''} ${sel===i?'sel':''}" ${mode==='pick'?`data-lp="${i}"`:''}>${tag}</i>`}
  return `<div class="cg ${mode==='pick'?'pk':''}">${h}</div>`}
/* نافذة مكبّرة حول اللون السري: الحلقات توضح كم نقطة لكل مسافة، وفيها اختيارات اللاعبين القريبة */
function focus(tg,mk,V,cmap){const tx=tg%C,ty=Math.floor(tg/C);const x0=Math.max(0,Math.min(C-7,tx-3)),y0=Math.max(0,Math.min(Rw-7,ty-3));let h='';
  for(let y=y0;y<y0+7;y++)for(let x=x0;x<x0+7;x++){const i=y*C+x;const d=Math.max(Math.abs(x-tx),Math.abs(y-ty));const m=(mk&&mk[i])||[];
    h+=`<i style="background:${col(x,y)}" class="r${Math.min(d,3)}">${d===0?'<em>🎯</em>':''}<span class="pins">${m.map(u=>`<s class="${u===V.me?'me':''}" style="--lc:${cmap[u]}">${u===V.me?'أنت':esc(Array.from(V.name(u))[0]||'')}</s>`).join('')}</span></i>`}
  const out=Object.keys(mk||{}).filter(i=>{const x=i%C,y=Math.floor(i/C);return x<x0||x>=x0+7||y<y0||y>=y0+7}).reduce((a,i)=>a+mk[i].length,0);
  return `<div class="lfoc">${h}</div>${out?`<p class="hint" style="text-align:center;margin:4px 0">و${out} ${out===1?'اختيار':'اختيارات'} أبعد من هالمنطقة (تحت في القائمة)</p>`:''}`}
function zoom(z){const zx=(z%(C/BW))*BW,zy=Math.floor(z/(C/BW))*BH;let h='';for(let y=zy;y<zy+BH;y++)for(let x=zx;x<zx+BW;x++){const i=y*C+x;h+=`<button style="background:${col(x,y)}" data-lp="${i}"></button>`}return `<div class="zg">${h}</div>`}
document.addEventListener('click',e=>{const P=TGV.pub;if(!P)return;
  const p=e.target.closest('[data-lp]');if(p){window._ls=+p.dataset.lp;TG.SND.tap();TGV.rerender();return}
  if(e.target.closest('[data-lbig]')){window._lbig=!window._lbig;TGV.rerender();return}
  const ok=e.target.closest('[data-lok]');if(ok&&window._ls!=null){TGV.act({k:'pick',c:window._ls,...(TGV.pub.ed&&TGV.pub.ed[TGV.me]?{ed:1}:{})});window._ls=null;TG.SND.ok();ok.disabled=true;return}
  const c=e.target.closest('[data-lc]');if(c){const i=document.querySelector('input[data-k="lc"]');const v=(i.value||'').trim();if(!v)return;TGV.act({k:'clue',v});c.disabled=true;TG.SND.ok()}});
let lastK=null;setInterval(()=>{const P=TGV.pub;const k=P&&P.T&&P.T.no;if(k!==lastK){lastK=k;window._ls=null}},300);
document.getElementById('gamecss').textContent=`.lfoc{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;border:var(--ol);border-radius:14px;padding:3px;background:var(--ink);box-shadow:var(--hs);margin:8px 0}
.lfoc i{aspect-ratio:1;border-radius:6px;position:relative;display:grid;place-items:center}
.lfoc i.r0{outline:4px solid #fff;outline-offset:-4px;box-shadow:0 0 0 3px var(--ink) inset;z-index:2}.lfoc i.r0 em{font-style:normal;font-size:20px;filter:drop-shadow(0 1px 1px #000)}
.lfoc i.r1{box-shadow:inset 0 0 0 3px #fff}.lfoc i.r2{outline:2px dashed rgba(255,255,255,.9);outline-offset:-4px}.lfoc i.r3{filter:saturate(.35) brightness(.5)}
.lfoc .pins{position:absolute;inset:2px;display:flex;flex-wrap:wrap;align-content:flex-end;justify-content:center;gap:1px}
.lfoc s{text-decoration:none;font:800 10px/1 var(--fd);background:var(--lc,#fff);color:#fff;border-radius:999px;min-width:17px;height:17px;padding:0 3px;display:grid;place-items:center;border:1.5px solid #fff;box-shadow:0 0 0 1.5px var(--ink)}
.lfoc s.me{font-size:10px;min-width:28px;height:19px;background:#141026;border-color:#ffd43b;box-shadow:0 0 0 2px #ffd43b;z-index:3}
.lleg{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:2px 0 8px}.lleg span{font:700 12px var(--fb);padding:3px 9px;border-radius:999px;border:2px solid var(--ink);background:#fff}.lleg .l0{background:#ffd43b}.lleg .l1{background:#fff;box-shadow:inset 0 0 0 3px #adb5bd}.lleg .l2{background:#fff;border-style:dashed}.lleg .l3{background:#495057;color:#fff}
.lmy{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;background:#fff;border:var(--ol);border-radius:16px;padding:10px;margin:8px 0;box-shadow:var(--hs3)}.lmy.ok{background:#ebfbee}.lmy.no{background:#fff5f5}
.lmy .lsw2{display:grid;justify-items:center;gap:3px}.lmy .lsw2 i{width:44px;height:44px;border-radius:12px;border:3px solid var(--ink)}.lmy .lsw2 small{font-size:11px;font-weight:700;color:var(--mut)}
.lmyt{text-align:center}.lmyt b{display:block;font:800 18px var(--fd)}.lmyt span{font-weight:800;color:#2b8a3e}.lmy.no .lmyt span{color:#c92a2a}
.lall{margin:4px 0 8px}.lall summary{cursor:pointer;font-weight:700;color:var(--mut);text-align:center;padding:4px}
.cg{display:grid;grid-template-columns:repeat(${C},1fr);gap:2px;border:var(--ol);border-radius:12px;overflow:hidden;box-shadow:var(--hs);background:var(--ink);padding:2px}.cg i{aspect-ratio:1;display:grid;place-items:center;position:relative}.cg i.hl{outline:3px solid #fff;outline-offset:-3px;box-shadow:0 0 0 2px var(--ink) inset;z-index:1}.cg i s{text-decoration:none;font:800 10px/1 var(--fd);background:var(--lc,#fff);color:#fff;border-radius:50%;width:17px;height:17px;display:grid;place-items:center;border:1.5px solid #fff;box-shadow:0 0 0 1.5px var(--ink);z-index:2}.cg.pk i{cursor:pointer}.cg i.sel{outline:3px solid #fff;outline-offset:-3px;box-shadow:0 0 0 3px var(--ink);z-index:3;transform:scale(1.25);border-radius:3px}.cgw{border-radius:12px}.cgw.big{overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:4px}.rv{display:grid;gap:8px}.rvi{display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:center;background:#fff;border:2px solid var(--ink);border-radius:12px;padding:8px 10px;font-weight:600}.rvi em{font-style:normal;font:800 14px var(--fd);background:var(--lime);border:2px solid var(--ink);border-radius:8px;padding:0 8px;direction:ltr}.rvi em.z{background:#eee}.rvi small{color:var(--mut);font-weight:600;font-size:12px}.cgw.big .cg{width:200%}.cgw.rev .cg i.hl{outline:3px solid #fff;box-shadow:0 0 0 3px var(--ink);z-index:3}.lsel{display:flex;align-items:center;justify-content:center;gap:8px;font-weight:700}.lsel i{width:34px;height:34px;border:var(--ol);border-radius:10px}.lrv span{display:flex;align-items:center;gap:6px}.lb{font-style:normal;width:24px;height:24px;border-radius:50%;background:var(--lc);color:#fff;display:inline-grid;place-items:center;font:800 13px var(--fd)}.lsw{display:inline-block;width:20px;height:20px;border:2px solid var(--ink);border-radius:6px;vertical-align:middle;margin-inline-end:6px}.lrv b{font-family:inherit;direction:rtl;font-size:13.5px;display:flex;align-items:center}.zg{display:grid;grid-template-columns:repeat(${BW},1fr);gap:6px}.zg button{aspect-ratio:1;border:var(--ol);border-radius:12px;box-shadow:var(--hs3)}.zg button:active{transform:translate(2px,2px)}.sw{height:90px;border:var(--ol);border-radius:14px;box-shadow:var(--hs3)}`;
})();
