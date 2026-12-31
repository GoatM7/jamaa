/* على نفس الموجة — مقياس بين ضدين، والملمّح يعطي تلميح يوصّل ربعه للمكان السري */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const D=()=>window.TG_DATA_mawja||{q:[]};
const solo=E=>E.pub.cfg.mode==='solo';
const pt=d=>d<=4?4:d<=10?3:d<=17?2:0;
const r1=x=>Math.round(x*10)/10;
function start(E,ctx){const P=E.pub;P.k++;if(P.k>=P.n)return finish(E,ctx);const pl=ctx.players().filter(p=>p.on&&(solo(E)||p.t>=0));let g=null;
  if(solo(E)){const pp=P.tb?0:(E.eng.pp||0);const u=ctx.rot('a',pl,pp);g=pl.find(p=>p.uid===u)||null;if(g&&pp)P.n=P.k+1+ctx.rotLeft('a',pl,pp)}
  else{let t=P.k%2===0?E.eng.first:1-E.eng.first;let u=ctx.rot(t,ctx.active(t),0);/* الفريق كله منقطع: الدور للثاني بدل ما تنتهي اللعبة */if(!u&&ctx.active(1-t).length){t=1-t;u=ctx.rot(t,ctx.active(t),0)}g=pl.find(p=>p.uid===u)||null}
  if(!g){ctx.log('ما فيه لاعبين متصلين، نوقف اللعبة');return finish(E,ctx,1)}give(E,ctx,g)}
function give(E,ctx,g){Object.keys(E.priv).forEach(u=>{if(E.priv[u])delete E.priv[u].target});const it=ctx.pick(D().q,1)[0];const tg=5+Math.floor(Math.random()*91);E.eng.target=tg;const P=E.pub;
  P.T={g:g.uid,t:solo(E)?-1:g.t,no:P.k+1,clue:null,l:it.l,r:it.r};E.priv[g.uid]={...(E.priv[g.uid]||{}),target:tg};TG.ED.reset(E);P.picks={};E.eng.picks={};P.rev=null;P.phase='clue';ctx.setTimer(+P.cfg.ctime||60,'clue')}
const gs=(E,ctx)=>ctx.players().filter(p=>p.on&&p.uid!==E.pub.T.g&&(solo(E)||p.t===E.pub.T.t));
function settle(E,ctx){if(E.pub.phase!=='pick')return;const g=gs(E,ctx);TG.ED.settle(E,g.length>0&&g.every(p=>E.eng.picks[p.uid]!=null))}
function toPick(E,ctx,c){E.pub.T.clue=c;E.pub.phase='pick';if(!gs(E,ctx).length){ctx.log('ما فيه أحد متصل يخمّن');return reveal(E,ctx)}ctx.setTimer(+E.pub.cfg.time||40,'pick')}
function reveal(E,ctx){ctx.clearTimer();const P=E.pub,tg=E.eng.target,ps={};for(const u in E.eng.picks)ps[u]=pt(Math.abs(E.eng.picks[u]-tg));
  const v=Object.values(ps),av=v.length?v.reduce((a,b)=>a+b,0)/v.length:0;let gp=0;
  if(solo(E)){gp=Math.round(av);for(const u in ps)P.ps[u]=(P.ps[u]||0)+ps[u];P.ps[P.T.g]=(P.ps[P.T.g]||0)+gp}else{gp=r1(av);P.score[P.T.t]=r1(P.score[P.T.t]+gp)}
  if(E.priv[P.T.g])delete E.priv[P.T.g].target;P.rev={tg,ps,gp,picks:{...E.eng.picks}};P.phase='rev'}
function finish(E,ctx,stop){const P=E.pub;E.eng.tbN=E.eng.tbN||0;
  if(solo(E)){const a=ctx.rankAll(P.ps);if(!stop&&a.length>1&&a[0][1]===a[1][1]&&E.eng.tbN<999){E.eng.tbN++;P.tb=true;P.k=P.n-1;/* دور زيادة لكل لاعب عشان الفرص تتساوى */P.n+=Math.max(1,ctx.players().filter(p=>p.on).length);P.phase='tbready';return}
    return ctx.end({w:-1,soloWinner:a[0]?ctx.name(a[0][0]):null,rank:a,tie:false})}
  const s=P.score;if(!stop&&s[0]===s[1]&&E.eng.tbN<999){E.eng.tbN++;P.tb=true;P.k=P.n-1;P.n+=2;P.phase='tbready';return}ctx.end({w:s[0]===s[1]?-1:s[0]>s[1]?0:1})}
TG.register({data:true,
  init(E,cfg,ctx){const R=ctx.rnd(cfg.rounds||'p1');E.eng.pp=R.pp||0;const P=E.pub;P.n=solo(E)?(R.pp?ctx.players().filter(p=>p.on).length*R.pp:R.n):(R.pp?Math.max(ctx.active(0).length,ctx.active(1).length)*R.pp:R.n)*2;P.k=-1;P.ps={};E.eng.first=Math.random()<.5?0:1;P.phase='ready'},
  ctl(E,c,a,ctx){const P=E.pub;
    if(P.phase==='clue'&&(c==='newq'||c==='chp')){const pl=ctx.players().filter(p=>p.on&&(solo(E)||p.t>=0));let g=pl.find(p=>p.uid===P.T.g);
      if(c==='chp'){const pp=solo(E)&&!P.tb?(E.eng.pp||0):0,pool=solo(E)?pl:ctx.active(P.T.t),u=ctx.rotSwap(solo(E)?'a':P.T.t,pool,P.T.g,pp);if(!u){ctx.log('ما فيه لاعب ثاني متصل');return}if(pp)P.n=P.k+1+ctx.rotLeft('a',pl,pp);g=pl.find(p=>p.uid===u);ctx.log('تغيّر الملمّح: '+ctx.name(u))}else ctx.log('المضيف غيّر المقياس');
      if(!g)return;ctx.clearTimer();give(E,ctx,g);return}
    if(c==='next'){if(['ready','rev','tbready'].includes(P.phase))start(E,ctx);else if(P.phase==='pick')reveal(E,ctx);else if(P.phase==='clue')toPick(E,ctx,'(بدون تلميح)')}},
  act(E,u,a,ctx){const P=E.pub;
    if(P.phase==='clue'&&a.k==='clue'&&u===P.T.g){const c=String(a.v||'').trim().replace(/\s+/g,' ').slice(0,30);if(c)toPick(E,ctx,c)}
    else if(P.phase==='pick'&&gs(E,ctx).some(p=>p.uid===u)){
      if(a.k==='ed'){if(E.eng.picks[u]==null)return;if(a.on)P.ed[u]=u;else delete P.ed[u];return settle(E,ctx)}
      if(a.k==='pick'&&a.no===P.T.no&&(E.eng.picks[u]==null||a.ed||P.ed[u]===u)){const v=Math.round(+a.v);if(!(v>=0&&v<=100))return;E.eng.picks[u]=v;P.picks[u]=1;delete P.ed[u];TG.ED.mine(E,[u],'m'+P.T.no,v,u);settle(E,ctx)}}},
  onPlayers(E,ctx){settle(E,ctx)},
  onDrop(E,ctx){const P=E.pub;if(P.phase==='clue'&&P.T&&!ctx.players().some(p=>p.uid===P.T.g&&p.on)){ctx.log(ctx.name(P.T.g)+' طلع، الدور للي بعده');if(solo(E)&&!P.tb)ctx.rotBack('a',P.T.g);ctx.clearTimer();P.k--;start(E,ctx);return true}settle(E,ctx);return true},
  timeout(E,k,ctx){if(E.pub.phase==='clue')toPick(E,ctx,'(انتهى وقت التلميح)');else if(E.pub.phase==='pick')reveal(E,ctx)},
  bar(V){const P=V.pub;if(['ready','rev','tbready'].includes(P.phase))return [{c:'next',l:P.phase==='rev'&&P.k+1>=P.n?'🏁 النتيجة':P.phase==='ready'?'▶ ابدأ':'▶ الدور التالي'}];if(P.phase==='pick')return [{c:'next',l:'اكشف الآن'}];if(P.phase==='clue')return [{c:'next',l:'بدون تلميح'},{c:'newq',l:'⏭ مقياس ثاني',cls:''},{c:'chp',l:'🔄 تغيير لاعب',cls:''}];return []},
  view(V){const P=V.pub,T=P.T;
    if(P.phase==='end'){const r=P.end;if(r.rank)return `${soloHead(V,r,'أقوى إرسال')}${rank(V,r.rank)}</div>`;return TG_winTeams(V)}
    if(P.phase==='ready'||P.phase==='tbready')return `<div class="card" style="text-align:center"><div class="hic">${P.phase==='tbready'?'⚔️':window.TG_ART?`<div class="hart">${window.TG_ART}</div>`:'📡'}</div><p class="big" style="font-size:30px">${P.phase==='tbready'?'تعادل!':P.n===1?'دور واحد':P.n===2?'دورين':P.n+(P.n<=10?' أدوار':' دور')}</p><p class="hint">${P.phase==='tbready'?'أدوار زيادة ونكمل لين يطلع فايز':V.isHost?'اضغط ابدأ من الشريط تحت':'ننتظر المضيف يبدأ'}</p></div>`;
    const tg=V.priv.target,H=V.me===T.g,G=V.role==='player'&&!H&&(V.solo||V.myT===T.t);
    const head=`<div class="card" style="text-align:center"><span class="tag">${T.t>=0?V.teams[T.t].sh+' '+esc(V.teams[T.t].n)+' • ':''}الدور ${T.no} من ${P.n}</span><p class="hint">الملمّح: <b>${V.av(T.g)}${esc(V.name(T.g))}</b></p>${T.clue?`<p class="big" style="font-size:32px;overflow-wrap:anywhere">"${esc(T.clue)}"</p>`:''}</div>`;
    if(P.phase==='clue'){if(H)return head+`<div class="card">${dial(T,{tg})}<p class="hint">المؤشر لازم يوقف في المنطقة الملونة. وش الشي اللي مكانه هنا بالضبط؟</p><div class="sgrow" data-qid="c"><input class="tin" data-k="mc-${T.no}" maxlength="30" placeholder="تلميحك (كلمة أو كلمتين)" autocomplete="off" enterkeyhint="send"><button class="btn p" data-direct data-mcl>أرسل</button></div></div>`;
      return head+`<div class="card">${dial(T,{})}</div>`+V.wait(`${esc(V.name(T.g))} يفكر بتلميح…`,'')}
    const n=Object.keys(P.picks||{}).length,tot=V.players().filter(p=>p.on&&p.uid!==T.g&&(V.solo||p.t===T.t)).length;const prog=`<p class="hint">حددوا ${n} من ${tot}</p>${V.edNote()}`;
    if(P.phase==='pick'){if(!G)return head+`<div class="card">${dial(T,H?{tg}:{})}</div><p class="hint">${H?'لا تعلّق ولا تبيّن شي بوجهك 😶':V.solo?'الكل يحدد مكانه':V.role==='player'?'الفريق الثاني يحدد مكانه':esc(V.teams[T.t].n)+' يحدد مكانه'}</p>`+prog;
      const my=V.my('m'+T.no),ed=P.ed&&P.ed[V.me];
      if(P.picks[V.me]&&!ed)return head+`<div class="card">${dial(T,{v:my?my.v:null})}</div>`+V.sentBox(null,{t:'✓ ثبّت مكانك'})+prog;
      if(S.no!==T.no){S.no=T.no;S.v=50}if(ed&&my&&S.n!==my.n){S.n=my.n;S.v=my.v}
      return head+(ed?V.edBar():'')+`<div class="card">${dial(T,{v:S.v,drag:1})}<div class="mwb"><button class="btn s" data-mw="-2" aria-label="يمين">▶</button><button class="btn p" data-mok>ثبّت هنا</button><button class="btn s" data-mw="2" aria-label="يسار">◀</button></div></div><p class="hint">اسحب المؤشر للمكان اللي تتوقعه</p>`+prog}
    const r=P.rev,us=Object.keys(r.picks).sort((a,b)=>r.ps[b]-r.ps[a]||Math.abs(r.picks[a]-r.tg)-Math.abs(r.picks[b]-r.tg));
    return head+`<div class="card">${dial(T,{tg:r.tg,pins:us.map((u,i)=>({v:r.picks[u],c:PC[i%PC.length],n:Array.from(V.name(u))[0]||''}))})}</div><div class="card"><div class="rank">${us.map((u,i)=>`<div><span><i class="mpn" style="background:${PC[i%PC.length]}">${esc(Array.from(V.name(u))[0]||'')}</i></span><span>${V.av(u)}${esc(V.name(u))}</span><b>&lrm;+${r.ps[u]}</b></div>`).join('')||'<p class="hint">ما أحد حدد</p>'}<div style="background:var(--lime);color:#1d1630"><span>📡</span><span>${V.solo?esc(V.name(T.g))+' (الملمّح)':'متوسط الفريق'}</span><b>&lrm;+${r.gp}</b></div></div></div>${V.solo?`<div class="card"><h3 style="margin:0;text-align:center;font-size:18px">الترتيب</h3>${rank(V,Object.entries(P.ps).sort((a,b)=>b[1]-a[1]))}</div>`:''}`}
});
const PC=['#e03131','#1971c2','#2f9e44','#f08c00','#9c36b5','#0c8599','#c2255c','#5c940d','#3b5bdb','#862e9c'];
const S={no:null,v:50,n:null};let drag=false;
const xy=(v,R)=>{const a=Math.max(0,Math.min(100,v))*Math.PI/100;return [150+R*Math.cos(a),150-R*Math.sin(a)]};
const wedge=(a,b,R,f)=>{a=Math.max(0,a);b=Math.min(100,b);const p=xy(a,R),q=xy(b,R);return `<path d="M150 150L${p[0].toFixed(1)} ${p[1].toFixed(1)}A${R} ${R} 0 0 0 ${q[0].toFixed(1)} ${q[1].toFixed(1)}Z" fill="${f}" stroke="var(--ink)" stroke-width="1.5"/>`};
function dial(T,o){let h='';if(o.tg!=null)h+=wedge(o.tg-17,o.tg+17,132,'#ffd43b')+wedge(o.tg-10,o.tg+10,132,'#ff922b')+wedge(o.tg-4,o.tg+4,132,'#f03e3e');
  for(const p of (o.pins||[]).slice().reverse()){const a=xy(p.v,128),b=xy(p.v,143);h+=`<path d="M150 150L${a[0].toFixed(1)} ${a[1].toFixed(1)}" stroke="${p.c}" stroke-width="3.5"/><circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="10" fill="${p.c}" stroke="var(--ink)" stroke-width="2"/><text x="${b[0].toFixed(1)}" y="${(b[1]+4).toFixed(1)}" font-size="11" font-weight="800" text-anchor="middle" fill="#fff">${esc(p.n)}</text>`}
  if(o.v!=null){const a=xy(o.v,122);h+=`<path id="mndl" d="M150 150L${a[0].toFixed(1)} ${a[1].toFixed(1)}" stroke="var(--gc)" stroke-width="7" stroke-linecap="round"/>`}
  return `<div class="mwd"><svg viewBox="-6 -6 312 172" class="${o.drag?'dr':''}" ${o.drag?'data-mdial':''}><path d="M10 150A140 140 0 0 1 290 150Z" fill="#fff" stroke="var(--ink)" stroke-width="4"/>${[10,20,30,40,50,60,70,80,90].map(v=>{const a=xy(v,137),b=xy(v,128);return `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="var(--ink)" stroke-width="2" opacity=".35"/>`}).join('')}${h}<circle cx="150" cy="150" r="13" fill="var(--ink)"/></svg><div class="mwl"><b>${esc(T.l)}</b><i>↔</i><b>${esc(T.r)}</b></div></div>`}
function rank(V,a){return `<div class="rank">${a.slice(0,20).map(([u,s],i,A)=>`<div><span>${rkIcon(A,i)}</span><span>${V.av(u)}${esc(V.name(u))}</span><b>${s}</b></div>`).join('')}</div>`}
function setV(v){S.v=Math.max(0,Math.min(100,Math.round(v)));const n=document.getElementById('mndl');if(n){const a=xy(S.v,122);n.setAttribute('d',`M150 150L${a[0].toFixed(1)} ${a[1].toFixed(1)}`)}}
function fromEv(e){const s=document.querySelector('[data-mdial]');if(!s)return;const r=s.getBoundingClientRect(),k=312/r.width,x=(e.clientX-r.left)*k-6-150,y=150-((e.clientY-r.top)*k-6);setV(Math.atan2(Math.max(0,y),x)*100/Math.PI)}
document.addEventListener('pointerdown',e=>{if(e.target.closest('[data-mdial]')){drag=true;e.preventDefault();fromEv(e)}});
document.addEventListener('pointermove',e=>{if(drag)fromEv(e)});['pointerup','pointercancel'].forEach(x=>document.addEventListener(x,()=>{drag=false}));
document.addEventListener('click',e=>{const P=TGV.pub;if(!P||!P.T)return;
  const c=e.target.closest('[data-mcl]');if(c){const v=c.parentNode.querySelector('input').value.trim();if(!v)return;TGV.act({k:'clue',v});TG.SND.ok();c.disabled=true;return}
  const m=e.target.closest('[data-mw]');if(m){setV(S.v+ +m.dataset.mw);TG.SND.tap();return}
  if(e.target.closest('[data-mok]')){TGV.act({k:'pick',no:P.T.no,v:S.v,...(P.ed&&P.ed[TGV.me]?{ed:1}:{})});TG.SND.ok();TGV.vib(25)}});
document.getElementById('gamecss').textContent+=`.mwd{direction:ltr;max-width:460px;margin:0 auto;width:100%}.mwd svg{display:block;width:100%;height:auto}.mwd svg.dr{touch-action:none;cursor:grab}.mwl{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:center;direction:rtl;margin-top:6px;text-align:center}.mwl b{font:800 clamp(15px,4.4vw,20px)/1.25 var(--fd);border:2px solid var(--ink);border-radius:12px;padding:6px;background:#fff;overflow-wrap:anywhere}.mwl i{font-style:normal}.mwb{display:grid;grid-template-columns:64px 1fr 64px;gap:8px;direction:rtl}.mwb .btn{min-width:0}.mpn{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;border:2px solid var(--ink);color:#fff;font:800 13px var(--fd)}`;
})();
