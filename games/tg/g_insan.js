/* إنسان حيوان جماد — حرف واحد وخانات، والمكرر نص النقاط */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=window.TG_INSAN_F,fn=id=>(F.find(x=>x[0]===id)||[id,id])[1];
const LET='ابتجحخدرزسشصطعفقكلمنهوي'.split(''),HARD='ثذضظغ'.split('');
const solo=E=>E.pub.cfg.mode==='solo';
const who=(E,ctx)=>ctx.players().filter(p=>p.on&&(solo(E)||p.t>=0));
const nz=s=>TG.AR.norm(s).replace(/ /g,'');
const raw=s=>String(s||'').trim().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ى/g,'ي');
function okL(v,l){const r=raw(v);if(r[0]===l)return true;return /^ال./.test(r)&&r[2]===l}
function begin(E,ctx){const P=E.pub;const all=String(P.cfg.lets)==='all'?LET.concat(HARD):LET;let d=(E.eng.deck||[]).filter(x=>x!==P.let);if(!d.length)d=ctx.shuffle(all.filter(x=>x!==P.let));P.let=d.shift();E.eng.deck=d;
  P.f=(P.cfg.f&&P.cfg.f.length>1?P.cfg.f:F.slice(0,5).map(x=>x[0])).slice(0,8);E.eng.dr={};TG.ED.reset(E);P.done={};P.first=null;P.rev=null;P.no=(P.no||0)+1;P.phase='play';ctx.setTimer(+P.cfg.time||0,'play')}
function start(E,ctx){E.pub.k++;if(E.pub.k>=E.pub.n)return finish(E,ctx);begin(E,ctx)}
function settle(E,ctx){if(E.pub.phase!=='play')return;const w=who(E,ctx);TG.ED.settle(E,w.length>0&&w.every(p=>E.pub.done[p.uid]))}
/* لحظة قصيرة نجمع فيها آخر اللي انكتب من كل جوال */
function collect(E,ctx){E.pub.phase='col';ctx.setTimer(2,'col')}
function review(E,ctx){ctx.clearTimer();const P=E.pub,a={};who(E,ctx).forEach(p=>{const d=E.eng.dr[p.uid]||{},o={};P.f.forEach(f=>{const v=String(d[f]||'').trim();if(v&&nz(v))o[f]=v});a[p.uid]=o});for(const u in E.eng.dr)if(!a[u]){const o={};P.f.forEach(f=>{const v=String(E.eng.dr[u][f]||'').trim();if(v&&nz(v))o[f]=v});if(Object.keys(o).length)a[u]=o}
  E.eng.base={ps:{...P.ps},score:{0:P.score[0]||0,1:P.score[1]||0}};E.eng.tm={};for(const u in a)E.eng.tm[u]=ctx.teamOf(u);P.rev={a,v:{},ov:{}};P.phase='rev';score(E,ctx)}
/* النقاط تنحسب من جديد مع كل تصويت أو تصحيح */
function score(E,ctx){const P=E.pub,R=P.rev,st={},pts={};const nv=who(E,ctx).length;
  for(const f of P.f){const g={};for(const u in R.a){const v=R.a[u][f],k=u+'~'+f;if(!v){st[k]='x';continue}const n=Object.keys(R.v[k]||{}).length;let bad=!okL(v,P.let)?'l':n>(nv-1)/2?'v':'';if(R.ov[k]===1)bad='';else if(R.ov[k]===0)bad='h';if(bad){st[k]=bad;continue}(g[nz(v)]=g[nz(v)]||[]).push(k)}
    for(const x in g)g[x].forEach(k=>st[k]=g[x].length>1?5:10)}
  for(const u in R.a)pts[u]=P.f.reduce((s,f)=>s+(typeof st[u+'~'+f]==='number'?st[u+'~'+f]:0),0);
  R.st=st;R.pts=pts;const B=E.eng.base;if(solo(E)){P.ps={...B.ps};for(const u in pts)P.ps[u]=(P.ps[u]||0)+pts[u]}
  else{R.tp=[0,1].map(t=>{const m=Object.keys(R.a).filter(u=>E.eng.tm[u]===t);return Math.round(m.reduce((s,u)=>s+pts[u],0)/Math.max(1,m.length)*10)/10});[0,1].forEach(t=>P.score[t]=Math.round((B.score[t]+R.tp[t])*10)/10)}}
function finish(E,ctx){const P=E.pub;E.eng.tbN=E.eng.tbN||0;const tie=()=>{E.eng.tbN++;P.tb=true;P.k=P.n-1;P.n++;P.phase='tbready'};
  if(solo(E)){const a=ctx.rankAll(P.ps);if(a.length>1&&a[0][1]===a[1][1]&&E.eng.tbN<999)return tie();return ctx.end({w:-1,soloWinner:a[0]?ctx.name(a[0][0]):null,rank:a,tie:false})}
  const s=P.score;if(s[0]===s[1]&&E.eng.tbN<999)return tie();ctx.end({w:s[0]===s[1]?-1:s[0]>s[1]?0:1})}
TG.register({
  init(E,cfg,ctx){E.pub.n=ctx.rnd(cfg.rounds||5).n||5;E.pub.k=-1;E.pub.ps={};E.pub.phase='ready'},
  ctl(E,c,a,ctx){const P=E.pub;if(c==='newq'&&P.phase==='play'){ctx.log('المضيف غيّر الحرف');ctx.clearTimer();return begin(E,ctx)}
    if(c==='iov'&&P.phase==='rev'&&a&&a.key&&a.key in P.rev.st&&P.rev.st[a.key]!=='x'){P.rev.ov[a.key]=typeof P.rev.st[a.key]==='number'?0:1;return score(E,ctx)}
    if(c==='next'){if(['ready','rev','tbready'].includes(P.phase))start(E,ctx);else if(P.phase==='play'){ctx.clearTimer();collect(E,ctx)}}},
  act(E,u,a,ctx){const P=E.pub;if(!who(E,ctx).some(p=>p.uid===u))return;
    if((P.phase==='play'||P.phase==='col')&&(a.k==='dr'||a.k==='fin')&&a.no===P.no){const o={};P.f.forEach(f=>{const v=String((a.a||{})[f]||'').slice(0,24);if(v.trim())o[f]=v});E.eng.dr[u]=o;E.priv[u]={...(E.priv[u]||{}),dr:{no:P.no,o}};
      if(a.k==='fin'&&P.phase==='play'&&P.f.every(f=>o[f]&&okL(o[f],P.let))&&!P.done[u]){P.done[u]=1;if(!P.first){P.first=u;if(!P.tm||ctx.timeLeft()>10)ctx.setTimer(10,'play')}settle(E,ctx)}return}
    if(P.phase==='rev'&&a.k==='bad'&&a.key in P.rev.st&&P.rev.st[a.key]!=='x'&&!a.key.startsWith(u+'~')){const v=P.rev.v[a.key]=P.rev.v[a.key]||{};if(v[u])delete v[u];else v[u]=1;score(E,ctx)}},
  onPlayers(E,ctx){settle(E,ctx)},onDrop(E,ctx){settle(E,ctx);return true},
  timeout(E,k,ctx){if(E.pub.phase==='play')collect(E,ctx);else if(E.pub.phase==='col')review(E,ctx)},
  bar(V){const P=V.pub;if(['ready','rev','tbready'].includes(P.phase))return [{c:'next',l:P.phase==='rev'?(P.k+1>=P.n?'🏁 النتيجة':'✓ اعتمد والحرف الجاي'):P.phase==='ready'?'▶ ابدأ':'⚔️ جولة الحسم'}];
    if(P.phase==='play')return [{c:'next',l:'وقّف الكتابة'},{c:'newq',l:'⏭ حرف ثاني',cls:''}];return []},
  view(V){const P=V.pub;
    if(P.phase==='end'){const r=P.end;if(r.rank)return `${soloHead(V,r,'ملك الحروف')}${rank(V,r.rank)}</div>`;return TG_winTeams(V)}
    if(P.phase==='ready'||P.phase==='tbready')return `<div class="card" style="text-align:center"><div class="hic">${P.phase==='tbready'?'⚔️':window.TG_ART?`<div class="hart">${window.TG_ART}</div>`:'✍️'}</div><p class="big" style="font-size:30px">${P.phase==='tbready'?'تعادل!':P.n===1?'حرف واحد':P.n===2?'حرفين':P.n+(P.n<=10?' حروف':' حرف')}</p><p class="hint">${P.phase==='tbready'?'حرف زيادة والكل يلعب، ونكمل لين يطلع فايز':V.isHost?'اضغط ابدأ من الشريط تحت':'ننتظر المضيف يبدأ'}</p></div>`;
    const pl=V.role==='player'&&(V.solo||V.myT>=0);const L=P.let==='ه'?'هـ':P.let==='ا'?'أ':P.let;
    const head=`<div class="card inh"><span class="tag">${P.tb?'حرف الحسم':`حرف ${P.k+1} من ${P.n}`}</span><b class="inl">${L}</b></div>`;
    if(P.phase==='col')return head+V.wait('نجمع الأوراق…','')+(pl?`<div hidden>${boxes(V,P)}</div>`:'');
    if(P.phase==='play'){const d=Object.keys(P.done||{}).length,tot=V.players().filter(p=>p.on&&(V.solo||p.t>=0)).length;
      const st=P.first?`<div class="instop">✋ ${esc(V.name(P.first))} خلّص! باقي ثواني</div>`:'';
      if(!pl)return head+st+`<div class="card"><div class="inf">${P.f.map(f=>`<span>${esc(fn(f))}</span>`).join('')}</div></div><p class="hint">خلّص ${d} من ${tot}</p>`;
      return head+st+`<div class="card">${boxes(V,P)}</div>${P.done[V.me]?'<div class="sentbox">✋ سجّلنا إنك خلصت. تقدر تعدّل لين يخلص الوقت</div>':'<button class="btn p" data-infin>✋ خلصت</button>'}<p class="hint">${d?`خلّص ${d} من ${tot}`:'اللي تكتبه ينحفظ لحاله، حتى لو ما ضغطت خلصت'}</p>`}
    const R=P.rev,us=Object.keys(R.a).sort((a,b)=>R.pts[b]-R.pts[a]);const lb={x:'—',l:'مو بالحرف',v:'رفضه الربع',h:'رفضه المضيف'};
    return head+(V.solo?'':`<p class="hint" style="font-weight:800">متوسط الفريق: ${[0,1].map(t=>V.teams[t].sh+' &lrm;+'+R.tp[t]).join(' • ')}</p>`)+`<p class="hint">جواب غلط؟ اضغط 👎، وإذا أكثر من نص الباقين ضغطوها ينلغي${V.isHost?'. والمضيف يقدر يحسم بالضغط على النقاط':''}</p>`
      +P.f.map(f=>`<div class="card inc"><h3>${esc(fn(f))}</h3>${us.filter(u=>R.a[u][f]).map(u=>{const k=u+'~'+f,s=R.st[k],n=Object.keys(R.v[k]||{}).length,my=R.v[k]&&R.v[k][V.me];const p=typeof s==='number';
        return `<div class="inr ${p?s===5?'h':'':'b'}"><span><small>${esc(V.name(u))}</small><b>${esc(R.a[u][f])}</b>${p?s===5?'<i>مكرر</i>':'':`<i>${lb[s]}</i>`}</span>${pl&&u!==V.me?`<button class="inb ${my?'on':''}" data-inbad="${esc(k)}" aria-label="غلط">👎${n?' '+n:''}</button>`:n?`<em>👎 ${n}</em>`:''}${V.isHost?`<button class="inp" data-ctl="iov" data-x='${esc(JSON.stringify({key:k}))}'>${p?s:0}</button>`:`<strong>${p?s:0}</strong>`}</div>`}).join('')||'<p class="hint">ما أحد كتب شي</p>'}</div>`).join('')
      +`<div class="card"><h3 style="margin:0;text-align:center;font-size:18px">${V.solo?'الترتيب':'نقاط الحرف'}</h3>${rank(V,V.solo?Object.entries(P.ps).sort((a,b)=>b[1]-a[1]):us.map(u=>[u,R.pts[u]]),V.solo?R.pts:null)}</div>`}
});
const box=f=>'in-'+TGV.pub.no+'-'+f;
function boxes(V,P){const s=V.priv.dr&&V.priv.dr.no===P.no?V.priv.dr.o:{};const L=P.let;return `<div class="ing">${P.f.map(f=>`<label><span>${esc(fn(f))}</span><input class="tin" data-inp="${f}" data-k="in-${P.no}-${f}" value="${esc(s[f]||'')}" maxlength="24" autocomplete="off" enterkeyhint="next" placeholder="${L==='ه'?'هـ':L}…"></label>`).join('')}</div>`}
function read(){const o={};document.querySelectorAll('[data-inp]').forEach(i=>o[i.dataset.inp]=i.value);return o}
let tm=null,last='';function push(k){const P=TGV.pub;if(!P||!document.querySelector('[data-inp]'))return;const a=read(),s=P.no+JSON.stringify(a);if(!k&&s===last)return;last=s;TGV.act({k:k||'dr',no:P.no,a})}
document.addEventListener('input',e=>{if(!e.target.closest('[data-inp]'))return;clearTimeout(tm);tm=setTimeout(()=>push(),1200)});
document.addEventListener('focusout',e=>{if(e.target.closest&&e.target.closest('[data-inp]')){clearTimeout(tm);tm=setTimeout(()=>push(),150)}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const i=e.target.closest('[data-inp]');if(!i)return;e.preventDefault();const A=[...document.querySelectorAll('[data-inp]')],n=A[A.indexOf(i)+1];n?n.focus():i.blur()});
document.addEventListener('click',e=>{const P=TGV.pub;if(!P)return;
  if(e.target.closest('[data-infin]')){const a=read(),m=P.f.find(f=>!a[f].trim());if(m){TG.toast('باقي خانة '+fn(m));const i=document.querySelector(`[data-inp="${m}"]`);i&&i.focus();return}
    const b=P.f.find(f=>!okL(a[f],P.let));if(b){TG.toast(fn(b)+': لازم يبدأ بحرف '+P.let);return}clearTimeout(tm);push('fin');TG.SND.ok();TGV.vib(40);return}
  const x=e.target.closest('[data-inbad]');if(x){TGV.act({k:'bad',key:x.dataset.inbad});TG.SND.tap()}});
/* آخر ثانية: كل جوال يرسل اللي انكتب عنده */
let sent=null,colN=null;setInterval(()=>{const P=TGV.pub;if(!P)return;if(P.phase==='play'){const l=TGV.left();if(l!=null&&l<1&&sent!==P.no+'|'+Math.round(l*0)){sent=P.no+'|0';push()}else if(l==null||l>2)sent=null}else if(P.phase==='col'&&colN!==P.no){colN=P.no;push()}},200);
function rank(V,a,p){return `<div class="rank">${a.slice(0,30).map(([u,s],i,A)=>`<div><span>${rkIcon(A,i)}</span><span>${V.av(u)}${esc(V.name(u))}${p&&p[u]?` <small>&lrm;+${p[u]}</small>`:''}</span><b>${s}</b></div>`).join('')}</div>`}
document.getElementById('gamecss').textContent+=`.inh{text-align:center;justify-items:center}.inl{font:800 86px/1.15 var(--fd);color:var(--gc)}.ing{display:grid;gap:9px}.ing label{display:grid;grid-template-columns:74px 1fr;gap:8px;align-items:center;font-weight:800}.instop{background:#ff6b6b;color:#fff;border:var(--ol);border-radius:14px;padding:10px;text-align:center;font:800 18px var(--fd)}.inf{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.inf span{border:2px solid var(--ink);border-radius:999px;padding:4px 14px;font-weight:800}
.inc{gap:7px}.inc h3{margin:0;font-size:18px}.inr{display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:center;border:2px solid var(--ink);border-radius:12px;padding:5px 9px;background:#ebfbee;color:#1d1630}.inr.h{background:#fff9db}.inr.b{background:#ffe3e3}.inr small{display:block;color:#5b5570;font-weight:600;line-height:1.2}.inr b{font-size:17px;overflow-wrap:anywhere}.inr.b b{text-decoration:line-through}.inr i{font-style:normal;font-size:12px;font-weight:700;margin-inline-start:6px;opacity:.75}.inr em{font-style:normal;font-size:13px}.inb,.inp{min-width:44px;min-height:40px;border:2px solid var(--ink);border-radius:10px;background:#fff;color:#1d1630;font:800 15px var(--fd)}.inb.on{background:#ffa8a8}.inp{background:var(--lime)}.inr strong{font:800 18px var(--fd);min-width:32px;text-align:center}`;
})();
