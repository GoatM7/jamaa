/* دقّق — احفظ الصورة بالتفاصيل… وبعدها 3 أسئلة */
(function(){
const Dt=()=>window.TG_DATA_daqqiq||{items:[],colors:[]};
const SZ={easy:[3,3],mid:[4,3],hard:[4,4]};
const CORN=[['فوق يمين',0,1],['فوق يسار',0,0],['تحت يمين',1,1],['تحت يسار',1,0]];/* الشبكة تنعرض LTR: العمود الأول يسار */
const rnd=n=>Math.floor(Math.random()*n);
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* الخيارات أربع أرقام متتالية ومكان الصح بينها عشوائي (كان دايم ثاني أصغر رقم) */
function numOpts(v,lo,hi){lo=lo??0;let s=v-rnd(4);if(hi!=null)s=Math.min(s,hi-3);s=Math.max(lo,s);return shuf([s,s+1,s+2,s+3])}
/* الرمز ما يجي على خلفية من لونه (هلال أصفر على أصفر ما ينشاف) */
const YEL='🌙⭐☀️🍋🍌🌽💡';function hue(e,C){let c;do{c=rnd(C.length)}while(C[c][0]==='#ffd43b'&&YEL.includes(e));return c}
/* عدد المربعات المليانة يتغير كل صورة (كان ثابت: 10 من 12) */
const FILL={easy:[5,9],mid:[6,12],hard:[8,16]};
function scene(diff){const [c,r]=SZ[diff]||SZ.mid;const n=c*r;const D=Dt();const types=shuf(D.items).slice(0,diff==='easy'?4:diff==='hard'?6:5);
  const [f0,f1]=FILL[diff]||FILL.mid,fill=f0+rnd(f1-f0+1);const cells=Array(n).fill(null);const order=shuf([...Array(n).keys()]).slice(0,fill);
  order.forEach((ci,k)=>{const t=k<types.length?types[k]:types[rnd(types.length)];cells[ci]={e:t[0],n:t[1],c:hue(t[0],D.colors)}});
  return {cols:c,rows:r,cells,pal:D.colors.map(x=>x[0])}}
function questions(sc){const D=Dt();const items=sc.cells.filter(Boolean);const by={};items.forEach(x=>{(by[x.e]=by[x.e]||{n:x.n,k:0,cols:[]}).k++;by[x.e].cols.push(x.c)});
  const present=Object.keys(by);const absent=shuf(D.items.filter(t=>!by[t[0]]));const gens=[];
  gens.push(()=>{const e=present[rnd(present.length)];const v=by[e].k;const o=numOpts(v,1);return {t:`كم مرة ظهر ${e} (${by[e].n})؟`,o:o.map(String),a:o.indexOf(v)}});
  const once=present.filter(e=>by[e].k===1);
  if(once.length)gens.push(()=>{const e=once[rnd(once.length)];const c=by[e].cols[0];const others=shuf([...Array(D.colors.length).keys()].filter(i=>i!==c)).slice(0,3);const o=shuf([c,...others]);return {t:`وش كان لون المربع اللي فيه ${e} (${by[e].n})؟`,o:o.map(i=>D.colors[i][1]),a:o.indexOf(c),sw:o.map(i=>D.colors[i][0])}});
  if(absent.length>=1&&present.length>=3)gens.push(()=>{const ab=absent[0];const pr=shuf(present).slice(0,3).map(e=>[e,by[e].n]);const o=shuf([ab,...pr]);return {t:'أي وحدة من هذي ما كانت في الصورة؟',o:o.map(x=>x[0]+' '+x[1]),a:o.indexOf(ab)}});
  if(absent.length>=3)gens.push(()=>{const e=present[rnd(present.length)];const o=shuf([[e,by[e].n],...absent.slice(1,4)]);return {t:'أي وحدة من هذي كانت موجودة في الصورة؟',o:o.map(x=>x[0]+' '+x[1]),a:o.findIndex(x=>x[0]===e)}});
  gens.push(()=>{const [lab,rr,cc]=CORN[rnd(4)];const row=rr?sc.rows-1:0;const col=cc?sc.cols-1:0;
    const x=sc.cells[row*sc.cols+col];const corr=x?x.e+' '+x.n:'كانت فاضية';const pool=shuf(present.filter(e=>!x||e!==x.e)).map(e=>e+' '+by[e].n);if(x)pool.push('كانت فاضية');const o=shuf([corr,...shuf(pool).slice(0,3)]);return {t:`وش كان في الزاوية ${lab}؟`,o,a:o.indexOf(corr)}});
  gens.push(()=>{const ci=rnd(D.colors.length);const v=items.filter(x=>x.c===ci).length;const o=numOpts(v,0);return {t:`كم مربع لونه ${D.colors[ci][1]}؟`,o:o.map(String),a:o.indexOf(v)}});
  gens.push(()=>{const v=items.length;const n=sc.cells.length,em=Math.random()<.5,w=em?n-v:v;const o=numOpts(w,em?0:1,n);return {t:em?'كم مربع كان فاضي؟':'كم شي كان في الصورة كلها؟',o:o.map(String),a:o.indexOf(w)}});
  /* سؤال ما يكشف جواب سؤال ثاني */let qs;for(let k=0;k<40;k++){qs=shuf(gens).slice(0,3).map(g=>g());if(!leak(qs))break}return qs}
const em=s=>String(s).split(' ')[0];
function leak(qs){return qs.some((q,i)=>{const was=/كانت موجودة/.test(q.t),not=/ما كانت في/.test(q.t);if(!was&&!not)return false;const T=qs.filter((_,j)=>j!==i).map(x=>x.t+' '+x.o.join(' ')).join(' ');return was?T.includes(em(q.o[q.a])):q.o.some(o=>T.includes(em(o)))})}
const sel={};
const G=TGROUND({myTxt:(q,v)=>String(v).split(',').map((x,i)=>q.qs[i].o[x]).join('، '),kind:'choice',each:true,icon:'🔎',
  pool(ctx){const n=+ctx.cfg().rounds||8;const src=ctx.cfg().src||'mix';/* الصور اللي ما طلعت قبل أول، ونسحب من البنك كله */const all=(Dt().ph||[]).map(p=>({id:'p:'+p.i}));if(src==='photo'&&all.length)return all;const ph=shuf(ctx.unseen(all,n+3).slice(0,Math.max(n+3,ctx.unseen(all,1).length)));const a=[];
    for(let i=0;i<n+3;i++){const usePh=ph.length&&(src==='photo'||(src==='mix'&&i%2===0));a.push(usePh?ph.pop():{id:'d'+i+'_'+Math.random().toString(36).slice(2,7)})}return a},
  mem(E){return +E.pub.cfg.mem||10},
  prep(E,it,ctx){if(String(it.id).startsWith('p:')){const P=(Dt().ph||[]).find(x=>x.i===it.id.slice(2));if(P){const qs=shuf(P.q).slice(0,3).map(([t,o])=>{const so=shuf(o);return {t,o:so,a:so.indexOf(o[0])}});E.eng.qs=qs;return {pub:{ph:P.i,cr:P.s,qs:qs.map(q=>({t:q.t,o:q.o}))},secret:{a:qs.map(q=>q.a)}}}}
    const sc=scene(E.pub.cfg.diff||'mid');const qs=questions(sc);E.eng.qs=qs;return {pub:{sc,qs:qs.map(q=>({t:q.t,o:q.o,sw:q.sw}))},secret:{a:qs.map(q=>q.a)}}},
  onOpen(E){E.pub.q.hide=1;E.pub.q.text='3 أسئلة عن الصورة'},
  clean(v){const a=String(v).split(',').map(Number);return a.length===3&&a.every(x=>x>=0&&x<4)?a.join(','):null},
  score(E,subs,ctx){const A=E.eng.sec.a;const pts={},cor={};for(const k in subs){const a=String(subs[k].v).split(',').map(Number);cor[k]=a.map((x,i)=>x===A[i]);pts[k]=cor[k].filter(Boolean).length}
    if(G.util.solo(E))return {pts,cor};
    /* فرق: جواب الفريق في كل سؤال = اختيار الأغلبية؛ الفريق اللي جاوب أسئلة أكثر صح ياخذ نقطة، والتعادل نقطة للكل */
    const tc={0:0,1:0},tv={0:[],1:[]};[0,1].forEach(t=>{const mem=Object.keys(subs).filter(k=>ctx.teamOf(k)===t);if(!mem.length)return;for(let i=0;i<3;i++){const cnt=[0,0,0,0];mem.forEach(k=>{const a=String(subs[k].v).split(',').map(Number);cnt[a[i]]++});const m=Math.max(...cnt);const one=cnt.filter(x=>x===m).length===1,pick=one?cnt.indexOf(m):-1;tv[t][i]=pick;if(pick===A[i])tc[t]++}});
    const team={0:0,1:0};const any=Object.keys(subs).length;if(any){if(tc[0]>tc[1])team[0]=1;else if(tc[1]>tc[0])team[1]=1;else if(tc[0]>0){team[0]=1;team[1]=1}}
    return {pts,cor,team,tc,tv}},
  memView(V,q){return `<p class="hint" style="font-weight:800">دقّق زين! 🔎 احفظ كل شي</p>${q.ph?photo(q):board(q.sc)}`},
  inputView(V,q){const s=sel[q.qid]||(sel[q.qid]=[-1,-1,-1]);
    return `<div class="dq">${q.qs.map((x,i)=>`<div class="dqi"><p><b>${i+1}.</b> ${V.esc(x.t)}</p><div class="dqo">${x.o.map((o,j)=>`<button class="dqb ${s[i]===j?'on':''}" data-dq="${i},${j}">${x.sw?`<i style="background:${x.sw[j]}"></i>`:''}${V.esc(o)}</button>`).join('')}</div></div>`).join('')}</div><button class="btn p" data-dqsend ${s.includes(-1)?'disabled':''} style="width:100%;margin-top:10px">أرسل الأجوبة ✓</button>`},
  watchView(V,q){return `<div class="dq">${q.qs.map((x,i)=>`<div class="dqi"><p><b>${i+1}.</b> ${V.esc(x.t)}</p><div class="dqo">${x.o.map((o,j)=>`<div class="dqb">${x.sw?`<i style="background:${x.sw[j]}"></i>`:''}${V.esc(o)}</div>`).join('')}</div></div>`).join('')}</div>`},
  qView(V,q){return V.pub.phase==='rev'?(q.ph?photo(q):board(q.sc)):''},
  secretView(V){const s=V.eng&&V.eng.sec;const q=V.pub.q;return s&&q?q.qs.map((x,i)=>`${i+1}) ${x.o[s.a[i]]}`).join(' • '):''},
  revView(V,q,r){const A=r.ans.a;const nm=k=>V.esc(V.name(k));
    const my=r.subs&&r.subs[V.me]!=null?String(r.subs[V.me]).split(',').map(Number):null;
    const qrows=q.qs.map((x,i)=>`<div class="dqr"><p><b>${i+1}.</b> ${V.esc(x.t)}</p>${my?(my[i]===A[i]?`<span class="mine ok2">إجابتك ✓ ${V.esc(x.o[my[i]])}</span>`:`<span class="mine no2">إجابتك ✗ ${V.esc(x.o[my[i]])}</span>`):''}<span class="ok">الصح: ${V.esc(x.o[A[i]])}</span>${!V.solo&&r.tv?[0,1].map(t=>r.tv[t][i]!=null?`<small style="color:${V.teams[t].c}">${V.teams[t].sh} ${r.tv[t][i]<0?'✗ تعادل التصويت':(r.tv[t][i]===A[i]?'✓ ':'✗ ')+V.esc(x.o[r.tv[t][i]])}</small>`:'').join(''):''}</div>`).join('');
    const ppl=Object.keys(r.cor||{}).sort((a,b)=>(r.pts[b]||0)-(r.pts[a]||0)).map(k=>`<div class="rvi"><span>${nm(k)}</span><b>${r.cor[k].map(x=>x?'✓':'✗').join(' ')}</b><em class="${r.pts[k]?'':'z'}">${V.solo?'&lrm;+'+(r.pts[k]||0):r.cor[k].filter(Boolean).length+'/3'}</em></div>`).join('');
    const tl=!V.solo&&r.tc?`<p class="hint" style="font-weight:800">${V.teams[0].sh} ${r.tc[0]} من 3 • ${V.teams[1].sh} ${r.tc[1]} من 3 ${r.team&&(r.team[0]||r.team[1])?'— '+(r.team[0]&&r.team[1]?'تعادل: نقطة لكل فريق':'النقطة '+V.esc(V.li(V.teams[r.team[0]?0:1].n))):''}</p>`:'';
    return `<div class="card">${qrows}${tl}</div><div class="card"><div class="rv">${ppl||'<p class="hint">ما أحد جاوب</p>'}</div></div>${q.ph&&q.cr?`<p class="hint" style="font-size:12px;opacity:.7">📷 ${V.esc(q.cr[1])} • ${V.esc(q.cr[0])} • ويكيميديا كومنز</p>`:''}`}
});
function photo(q){return `<div class="dph"><img src="../img/daqqiq/${q.ph}.jpg" alt=""></div>`}
function board(sc){const C=sc.pal||[];return `<div class="dbd" style="grid-template-columns:repeat(${sc.cols},1fr)">${sc.cells.map(x=>x?`<div class="dc" style="background:${C[x.c]||'#fff'}">${x.e}</div>`:'<div class="dc e"></div>').join('')}</div>`}
document.addEventListener('click',e=>{const P=TGV.pub;if(!P||!P.q||P.phase!=='q')return;const q=P.q;
  const b=e.target.closest('[data-dq]');if(b){const [i,j]=b.dataset.dq.split(',').map(Number);const s=sel[q.qid]||(sel[q.qid]=[-1,-1,-1]);s[i]=j;TG.SND.tap();TGV.rerender();return}
  if(e.target.closest('[data-dqsend]')){const s=sel[q.qid];if(!s||s.includes(-1))return;TGV.act({k:'submit',qid:q.qid,v:s.join(','),...TG.edF()});TG.SND.ok()}});
document.getElementById('gamecss').textContent+=`.dbd{display:grid;gap:6px;max-width:420px;margin:8px auto 0;width:100%;direction:ltr}
.dc{aspect-ratio:1;display:grid;place-items:center;border:var(--ol);border-radius:14px;box-shadow:var(--hs3);font-size:clamp(26px,8.5vw,42px);line-height:1}
.dph{max-width:520px;margin:8px auto 0;border:var(--ol);border-radius:16px;overflow:hidden;box-shadow:var(--hs3);background:#fff}.dph img{display:block;width:100%;height:auto}
.dc.e{background:repeating-linear-gradient(45deg,#f1f3f5 0 8px,#fff 8px 16px)!important}
.dq{display:grid;gap:12px}.dqi p,.dqr p{margin:0 0 6px;font-weight:700;line-height:1.5}
.dqo{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.dqb{display:flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:6px 8px;border:2.5px solid var(--ink);border-radius:12px;background:#fff;font-weight:700;font-size:15px;box-shadow:2px 2px 0 var(--ink)}
.dqb i{width:18px;height:18px;border-radius:50%;border:2px solid var(--ink);flex-shrink:0}
.dqb.on{background:var(--gc);color:var(--gct,#fff);transform:translate(1px,1px);box-shadow:1px 1px 0 var(--ink)}
.dqr{padding:8px 0;border-bottom:1px dashed #ced4da}.dqr:last-of-type{border:0}.dqr .ok{display:inline-block;background:#d3f9d8;border:2px solid var(--ink);border-radius:10px;padding:2px 10px;font-weight:800;margin-inline-end:6px}.dqr small{display:inline-block;margin-inline-end:8px;font-weight:700}.dqr .mine{display:inline-block;color:var(--ink);border:2px solid var(--ink);border-radius:10px;padding:2px 10px;font-weight:800;margin:0 0 4px;margin-inline-end:6px}.mine.ok2{background:#d3f9d8}.mine.no2{background:#ffc9c9;text-decoration:none}`;
})();
