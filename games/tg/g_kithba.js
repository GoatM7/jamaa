/* كذبة مقنعة — كل واحد يكتب جواب كذاب، وبعدها الكل يدوّر الجواب الصحيح */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const D=()=>window.TG_DATA_kithba||{q:[]};
const solo=E=>E.pub.cfg.mode==='solo';
const key=s=>TG.AR.norm(s).replace(/ /g,'');
const who=(E,ctx)=>ctx.players().filter(p=>p.on&&(solo(E)||p.t>=0));
function start(E,ctx){E.pub.k++;if(E.pub.k>=E.pub.n)return finish(E,ctx);begin(E,ctx)}
function begin(E,ctx){const it=ctx.pick(D().q,1)[0];if(!it)return ctx.end({w:-1});
  E.eng.it=it;E.eng.lies={};E.eng.picks={};E.eng.opts=null;TG.ED.reset(E);const P=E.pub;P.done={};P.pk={};P.rev=null;P.opts=null;P.q={qid:'k'+P.k+'_'+ctx.now()%100000,text:it.q};
  for(const u in E.priv)if(E.priv[u]){delete E.priv[u].own;delete E.priv[u].warn}
  P.phase='write';ctx.setTimer(+P.cfg.time||0,'write')}
function settle(E,ctx){const w=who(E,ctx);if(E.pub.phase==='write')TG.ED.settle(E,w.length>0&&w.every(p=>E.eng.lies[p.uid]!=null));
  else if(E.pub.phase==='pick')TG.ED.settle(E,w.length>0&&w.every(p=>E.eng.picks[p.uid]!=null))}
/* نقفل الكتابة: الأجوبة المتشابهة تصير خيار واحد، وإذا الخيارات قليلة نكمّل من كذبات جاهزة */
function toPick(E,ctx){ctx.clearTimer();TG.ED.reset(E);const it=E.eng.it,m={};
  for(const u in E.eng.lies){const v=E.eng.lies[u],k=key(v);(m[k]=m[k]||{t:v,by:[]}).by.push(u)}
  const L=Object.values(m);for(const f of ctx.shuffle(it.f)){if(L.length>=4)break;if(!m[key(f)])L.push({t:f,by:[]})}
  L.push({t:it.a[0],by:[],ok:1});const O=ctx.shuffle(L);E.eng.opts=O;E.pub.opts=O.map(o=>o.t);
  O.forEach((o,i)=>o.by.forEach(u=>E.priv[u]={...(E.priv[u]||{}),own:i}));
  E.pub.done={};E.pub.phase='pick';ctx.setTimer(+E.pub.cfg.ptime||30,'pick')}
function reveal(E,ctx){ctx.clearTimer();const P=E.pub,O=E.eng.opts,pts={},by=O.map(()=>[]);
  who(E,ctx).forEach(p=>pts[p.uid]=0);
  for(const u in E.eng.picks){const i=E.eng.picks[u];by[i].push(u);if(O[i].ok)pts[u]=(pts[u]||0)+2;
    else O[i].by.forEach(a=>{if(solo(E)||ctx.teamOf(a)!==ctx.teamOf(u))pts[a]=(pts[a]||0)+1})}
  let tp=null;if(solo(E)){for(const u in pts)P.ps[u]=(P.ps[u]||0)+pts[u]}
  else{tp=[0,1].map(t=>{const m=ctx.team(t).filter(p=>p.on||E.eng.picks[p.uid]!=null||E.eng.lies[p.uid]!=null);return Math.round(m.reduce((s,p)=>s+(pts[p.uid]||0),0)/Math.max(1,m.length)*10)/10});tp.forEach((v,t)=>P.score[t]=Math.round((P.score[t]+v)*10)/10)}
  P.rev={o:O.map((o,i)=>({t:o.t,by:o.by,ok:o.ok?1:0,p:by[i]})),pts,tp,src:E.eng.it.src};P.phase='rev'}
function finish(E,ctx){E.eng.tbN=E.eng.tbN||0;const P=E.pub;
  if(solo(E)){const a=ctx.rankAll(P.ps);if(a.length>1&&a[0][1]===a[1][1]&&E.eng.tbN<999){E.eng.tbN++;P.tb=true;P.tbT=a.filter(x=>x[1]===a[0][1]).map(x=>x[0]);P.k=P.n-1;P.n++;P.phase='tbready';return}
    return ctx.end({w:-1,soloWinner:a[0]?ctx.name(a[0][0]):null,rank:a,tie:false})}
  const s=P.score;if(s[0]===s[1]&&E.eng.tbN<999){E.eng.tbN++;P.tb=true;P.k=P.n-1;P.n++;P.phase='tbready';return}ctx.end({w:s[0]===s[1]?-1:s[0]>s[1]?0:1})}
TG.register({data:true,
  init(E,cfg,ctx){E.pub.n=ctx.rnd(cfg.rounds||7).n||7;E.pub.k=-1;E.pub.ps={};E.pub.phase='ready'},
  ctl(E,c,a,ctx){const P=E.pub;if(c==='newq'&&P.phase==='write'){ctx.clearTimer();ctx.log('المضيف غيّر السؤال');return begin(E,ctx)}
    if(c==='next'){if(['ready','rev','tbready'].includes(P.phase))start(E,ctx);else if(P.phase==='write')toPick(E,ctx);else if(P.phase==='pick')reveal(E,ctx)}},
  act(E,u,a,ctx){const P=E.pub;if(!P.q||a.qid!==P.q.qid||!who(E,ctx).some(p=>p.uid===u))return;const S=P.phase==='write'?E.eng.lies:P.phase==='pick'?E.eng.picks:null;if(!S)return;
    if(a.k==='ed'){if(S[u]==null)return;if(a.on)P.ed[u]=u;else delete P.ed[u];return settle(E,ctx)}
    if(S[u]!=null&&!(a.ed||P.ed[u]===u))return;
    if(P.phase==='write'&&a.k==='lie'){const v=String(a.v||'').trim().replace(/\s+/g,' ').slice(0,40);if(!key(v))return;
      if(ctx.AR.check(v,E.eng.it.a,{auto:1})!=='no'){E.priv[u]={...(E.priv[u]||{}),warn:{q:P.q.qid,n:((E.priv[u]&&E.priv[u].warn||{}).n||0)+1}};return}
      S[u]=v;if(E.priv[u])delete E.priv[u].warn;TG.ED.mine(E,[u],P.q.qid,v,u)}
    else if(P.phase==='pick'&&a.k==='pk'){const i=+a.i,o=E.eng.opts[i];if(!o||o.by.includes(u))return;S[u]=i;TG.ED.mine(E,[u],P.q.qid+'p',i,u)}
    else return;
    P.done[u]=1;delete P.ed[u];settle(E,ctx)},
  onPlayers(E,ctx){settle(E,ctx)},onDrop(E,ctx){settle(E,ctx);return true},
  timeout(E,k,ctx){if(E.pub.phase==='write')toPick(E,ctx);else if(E.pub.phase==='pick')reveal(E,ctx)},
  bar(V){const P=V.pub;if(['ready','rev','tbready'].includes(P.phase))return [{c:'next',l:P.phase==='rev'?(P.k+1>=P.n?'🏁 النتيجة':'التالي ◀'):P.phase==='ready'?'▶ ابدأ':'⚔️ جولة الحسم'}];
    if(P.phase==='write')return [{c:'next',l:'اقفل الكتابة'},{c:'newq',l:'⏭ سؤال ثاني',cls:''}];if(P.phase==='pick')return [{c:'next',l:'اكشف الآن'}];return []},
  view(V){const P=V.pub;
    if(P.phase==='end'){const r=P.end;if(r.rank)return `${soloHead(V,r,'أمهر كذاب')}${rank(V,r.rank)}</div>`;return TG_winTeams(V)}
    if(P.phase==='ready'||P.phase==='tbready')return `<div class="card" style="text-align:center"><div class="hic">${P.phase==='tbready'?'⚔️':window.TG_ART?`<div class="hart">${window.TG_ART}</div>`:'🤥'}</div><p class="big" style="font-size:30px">${P.phase==='tbready'?'تعادل!':P.n===1?'جولة وحدة':P.n===2?'جولتين':P.n+(P.n<=10?' جولات':' جولة')}</p><p class="hint">${P.phase==='tbready'?'جولة زيادة والكل يلعب، ونكمل لين يطلع فايز':V.isHost?'اضغط ابدأ من الشريط تحت':'ننتظر المضيف يبدأ'}</p></div>`;
    const q=P.q,pl=V.role==='player'&&(V.solo||V.myT>=0);
    const head=`<div class="card"><span class="tag">${P.tb?'جولة الحسم':`جولة ${P.k+1} من ${P.n}`}</span><p class="qt">${esc(q.text)}</p></div>`;
    const tot=V.players().filter(p=>p.on&&(V.solo||p.t>=0)).length,dn=Object.keys(P.done||{}).length;
    const prog=`<p class="hint">${P.phase==='pick'?'اختاروا':'كتبوا'} ${dn} من ${tot}</p>${V.edNote()}`;const ed=P.ed&&P.ed[V.me]===V.me;
    if(P.phase==='write'){if(!pl)return head+(V.role==='org'&&V.eng&&V.eng.it?V.secret('الجواب: '+esc(V.eng.it.a[0])):'')+prog;const my=V.my(q.qid);
      if(P.done[V.me]&&!ed)return head+V.sentBox(my&&my.v,{t:'🤥 كذبتك'})+prog;
      const w=V.priv.warn&&V.priv.warn.q===q.qid;
      return head+(ed?V.edBar():'')+(w?`<div class="kwarn">😅 هذا هو الجواب الصحيح! اكتب كذبة غيره، وخله سر عندك</div>`:'')+`<div class="sgrow" data-qid="${q.qid}"><input class="tin" data-k="${ed&&my?'l'+my.n:'l'}-${q.qid}" ${ed&&my?`value="${esc(my.v)}"`:''} maxlength="40" placeholder="اكتب كذبة تنصدّق" autocomplete="off" enterkeyhint="send"><button class="btn p" data-direct data-lie>أرسل</button></div><p class="hint">خلها قصيرة وتشبه الجواب الحقيقي. كل ${V.solo?'واحد':'خصم'} يصدّقها يعطيك نقطة</p>`+prog}
    if(P.phase==='pick'){if(!pl)return head+`<div class="chs">${P.opts.map((o,i)=>`<div class="ch"><span>${i+1}</span><b>${esc(o)}</b></div>`).join('')}</div>`+prog;const my=V.my(q.qid+'p');
      if(P.done[V.me]&&!ed)return head+V.sentBox(my?P.opts[my.v]:'',{t:'✓ اخترت'})+prog;
      return head+(ed?V.edBar():'')+`<p class="hint">أي واحد هو الجواب الصحيح؟</p><div class="chs">${P.opts.map((o,i)=>`<button class="ch ${my&&my.v===i?'on':''}" ${V.priv.own===i?'disabled':`data-kpk="${i}"`}><span>${i+1}</span><b>${esc(o)}</b>${V.priv.own===i?'<em>كذبتك 🤫</em>':''}</button>`).join('')}</div>`+prog}
    const r=P.rev,ls=r.o.filter(o=>!o.ok&&(o.p.length||o.by.length)).sort((a,b)=>a.p.length-b.p.length),tr=r.o.find(o=>o.ok);const nm=a=>a.map(u=>esc(V.name(u))).join('، ');
    return head+`<div class="ansbox2"><small>الجواب الصحيح</small><b>${esc(tr.t)}</b><small>${tr.p.length?'عرفه: '+nm(tr.p):'ما أحد عرفه! 😱'}</small></div>
    <div class="klies">${ls.reverse().map(o=>`<div class="klie ${o.p.length?'hit':''}"><b>${esc(o.t)}</b><small>${o.by.length?'🤥 '+nm(o.by):'🤖 كذبة جاهزة'}</small>${o.p.length?`<em>صدّقها: ${nm(o.p)}</em>`:'<em class="z">ما أحد صدّقها</em>'}</div>`).join('')}</div>
    ${V.solo?`<div class="card">${rank(V,Object.entries(P.ps).sort((a,b)=>b[1]-a[1]),r.pts)}</div>`:`<p class="hint" style="font-weight:800">متوسط الفريق: ${[0,1].map(t=>V.teams[t].sh+' &lrm;+'+r.tp[t]).join(' • ')}</p>`}
    <p class="zcred">المصدر: ${esc(r.src)}</p>`}
});
function rank(V,a,p){return `<div class="rank">${a.slice(0,40).map(([u,s],i,A)=>`<div><span>${rkIcon(A,i)}</span><span>${V.av(u)}${esc(V.name(u))}${p&&p[u]?` <small>&lrm;+${p[u]}</small>`:''}</span><b>${s}</b></div>`).join('')}</div>`}
const ef=()=>TGV.pub.ed&&TGV.pub.ed[TGV.me]?{ed:1}:{};
document.addEventListener('click',e=>{const P=TGV.pub;if(!P||!P.q)return;
  const l=e.target.closest('[data-lie]');if(l){const i=l.parentNode.querySelector('input'),v=i.value.trim();if(!v)return;TGV.act({k:'lie',qid:P.q.qid,v,...ef()});TG.SND.pop();return}
  const k=e.target.closest('[data-kpk]');if(k){TGV.act({k:'pk',qid:P.q.qid,i:+k.dataset.kpk,...ef()});TG.SND.pop();TGV.vib(25)}});
document.getElementById('gamecss').textContent+=`.kwarn{background:#fff3bf;border:var(--ol);border-radius:14px;padding:10px 12px;font-weight:800;text-align:center}.ch:disabled{opacity:.55}
.ansbox2{text-align:center;background:var(--lime);color:#1d1630;border:var(--ol);border-radius:16px;box-shadow:var(--hs);padding:12px;display:grid;gap:2px}.ansbox2 b{font:800 clamp(24px,7.5vw,38px)/1.25 var(--fd);overflow-wrap:anywhere}.ansbox2 small{font-weight:700}
.klies{display:grid;gap:8px}.klie{background:#fff;border:2px dashed var(--ink);border-radius:14px;padding:8px 12px;display:grid;gap:2px;opacity:.75}.klie.hit{border-style:solid;box-shadow:var(--hs3);opacity:1;background:#fff0f3}.klie b{font:800 18px var(--fd);overflow-wrap:anywhere}.klie small{font-weight:700;color:var(--mut)}.klie em{font-style:normal;font-weight:800;color:var(--no);font-size:14px}.klie em.z{color:var(--mut);font-weight:600}.zcred{font-size:11px;color:var(--mut);text-align:center;margin:8px 0 0}`;
})();
