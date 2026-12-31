/* جمعة — نواة ألعاب الفرق (المحرك + العرض المشترك) */
(function(){
'use strict';
const R=(()=>{try{return parent.__room}catch(e){return null}})();
const Q=new URLSearchParams(location.search);
const GID=Q.get('g'),GS=Q.get('gs')||'0';
/* ألعاب فيها أسئلة ينبلغ عنها */const REPG=['kahoot','qadir','rattib','hints','huruf','zoom','daqqiq','top10','feud','tahadi','kithba','mawja','jawib','insijam'];
const REG=(window.TG_REG||[]).find(x=>x.id===GID)||{name:'لعبة',set:[],how:[]};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>o==null?null:JSON.parse(JSON.stringify(o));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fmtN=n=>Number(n).toLocaleString('en-US');
/* Firebase يحذف المصفوفات والكائنات الفاضية والـnull داخل المصفوفات: نرمّزها قبل الكتابة ونفكها بعد القراءة */
const NUL='~nul~';
function enc(v){if(Array.isArray(v))return v.length?v.map(x=>x==null?NUL:enc(x)):{_e:1};if(v&&typeof v==='object'){if(v['.sv'])return v;const k=Object.keys(v).filter(x=>v[x]!==undefined);if(!k.length)return {_o:1};const o={};k.forEach(x=>o[x]=v[x]===null?null:enc(v[x]));return o}return v}
function dec(v){if(v===NUL)return null;if(Array.isArray(v))return v.map(dec);if(v&&typeof v==='object'){const k=Object.keys(v);if(k.length===1&&k[0]==='_e')return [];if(k.length===1&&k[0]==='_o')return {};const o={};k.forEach(x=>o[x]=dec(v[x]));return o}return v}

/* ========== مطابقة الإجابات العربية ========== */
const AR={
  norm(s,keepAl){
    s=String(s??'').trim().toLowerCase();
    s=s.replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/[\u06F0-\u06F9]/g,d=>d.charCodeAt(0)-0x6F0);
    s=s.replace(/[\u064B-\u065F\u0670\u0640]/g,'');            // تشكيل وتطويل
    s=s.replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي');
    s=s.replace(/c\+\+/g,'cpp').replace(/([cf])#/g,'$1sharp').replace(/[\u060C\u061B\u061F\u066A-\u066D\u06D4]/g,' ');
    s=s.replace(/[^\u0600-\u06FFa-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
    if(!keepAl)s=s.split(' ').map(w=>{while(w.length>3&&w.startsWith('ال'))w=w.slice(2);return w}).join(' ');
    return s;
  },
  /* كلمات معروفة (إجابات ثانية في نفس البنك): لو كتب "غينيا" ما نقبلها على إنها غلطة إملائية من "كينيا" */
  W:null,
  lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]},
  /* يرجع: yes | near | no */
  check(input,acc,o){o=o||{};const keepAl=!!o.keepAl,noSp=!!o.noSpace;
    let x=AR.norm(input,keepAl);if(noSp)x=x.replace(/ /g,'');if(!x)return 'no';
    let best=99,bl=1,ba='';AR.d=0;
    for(const a of acc||[]){let y=AR.norm(a,keepAl);if(noSp)y=y.replace(/ /g,'');if(!y)continue;if(x===y)return 'yes';if(/^[\d ]+$/.test(y)||/^[\d ]+$/.test(x))continue;const d=AR.lev(x,y);if(d<best){best=d;bl=y.length;ba=y}}
    /* auto: قبول تلقائي بدون حكم، فالكلمات القصيرة (4 حروف وأقل) لازم تطابق بالضبط عشان ما تنقبل كلمة ثانية مثل نمر/نهر */
    const lim=o.auto?(bl<=4?0:bl<=8?1:2):(bl<=4?1:bl<=8?2:3);
    if(best<=lim&&!(o.auto&&AR.W&&AR.W.has(x)&&!AR.same(x,ba))){AR.d=best;return 'near'}
    /* بدون مسافات: "ابوظبي" = "ابو ظبي" */
    const xs=x.replace(/ /g,'');for(const a of acc||[]){const ys=AR.norm(a,keepAl).replace(/ /g,'');if(ys&&ys===xs)return 'yes'}
    /* الكلمة المميزة من جواب بكلمتين: "نعناع" لـ"نعناع طائفي" (مو الكلمات العامة مثل كرة أو مدينة) */
    if(!noSp&&xs.length>=4&&!AR.GEN.has(x)&&!(AR.W&&AR.W.has(x))){for(const a of acc||[]){const w=AR.norm(a,keepAl).split(' ').filter(Boolean);if(w.length===2&&!w.some(z=>AR.Q.has(z))){const L=w.slice().sort((p,q)=>q.length-p.length)[0];if(!AR.GEN.has(L)&&AR.lev(x,L)<=(L.length>=7?1:0)){AR.d=2.5;return 'near'}}}}
    return 'no';
  }
};
/* كلمتين معروفتين في البنك بس معناهم واحد: تنقبل وحدة بدل الثانية */
AR.SM=[['نعامه','نعام'],['بسكويت','بسكوت'],['فراشه','فراش'],['سلم','سلالم']].map(g=>new Set(g));
AR.same=(a,b)=>AR.SM.some(g=>g.has(a)&&g.has(b));
/* كلمات تميّز بين شيئين (كوريا الجنوبية/الشمالية، غينيا/غينيا بيساو): ما نقبل نص الجواب فيها */
AR.Q=new Set('جنوب شمال شرق غرب ديمقراطيه امريكيه بريطانيه فرنسيه جنوبيه شماليه شرقيه غربيه وسطي وسطى استوائيه بيساو جديده متحده عظمي كبري صغري الصغري الكبري الاولي الثانيه'.split(' ').map(w=>w));
AR.GEN=new Set('كره كرة مدينه جزيره جبل نهر بحر برج قصر مسجد شارع سوق جامعه مطار ملعب حديقه متحف بنك شركه فريق نادي دوله مملكه امير ملك رئيس جهاز لعبه فيلم مسلسل سياره طياره قطار شجره زهره فاكهه عصير قهوه شاي كبير صغير جديد قديم ابيض اسود احمر اخضر ازرق اصفر عربي سعودي'.split(' ').map(w=>AR.norm(w)));
window.TG_AR=AR;
/* كلمات البنك المعروفة (تنبني مرة وحدة) */
AR.setBank=L=>{AR.W=new Set();L.forEach(a=>(a||[]).forEach(v=>AR.W.add(AR.norm(v))))};

/* ========== الأصوات ========== */
const SND={
  ac:null,
  get on(){try{return localStorage.getItem('tg_mute')!=='1'}catch(e){return true}},
  set on(v){try{localStorage.setItem('tg_mute',v?'0':'1')}catch(e){}},
  init(){if(this.ac)return;try{this.ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}},
  tone(f,d,type,v,delay){if(!this.on)return;this.init();const ac=this.ac;if(!ac)return;try{if(ac.state==='suspended')ac.resume();const t=ac.currentTime+(delay||0),o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v||.18,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}},
  tap(){this.tone(620,.06,'triangle',.12)},
  tick(){this.tone(1100,.05,'square',.07)},
  ok(){this.tone(660,.12);this.tone(880,.18,'sine',.18,.1)},
  bad(){this.tone(220,.28,'sawtooth',.14)},
  burn(){this.tone(180,.35,'sawtooth',.2);this.tone(120,.3,'square',.08,.08)},
  win(){[523,659,784,1047].forEach((f,i)=>this.tone(f,.22,'sine',.2,i*.13))},
  pop(){this.tone(900,.05,'triangle',.1)}
};
document.addEventListener('pointerdown',()=>SND.init(),{capture:true,once:true});
const vib=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
function flash(col){const f=document.createElement('div');f.className='tg-flash';f.style.background=col||'#fff';document.body.appendChild(f);setTimeout(()=>f.remove(),450)}

/* ========== قفل التكبير ========== */
['gesturestart','gesturechange','gestureend'].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault(),{passive:false}));
let lastTouch=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-lastTouch<320&&!e.target.closest('input,textarea'))e.preventDefault();lastTouch=n},{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});

/* ========== الغرفة ========== */
const TEAMDEF=[{n:'الفريق الأزرق',c:'#3b5bdb',sh:'●'},{n:'الفريق البرتقالي',c:'#e8590c',sh:'▲'}];
function meta(){return (R&&R.meta())||{}}
function members(){return (R&&R.members())||{}}
const ME=R?R.me:null;
function teamsInfo(){const m=meta().teams||{};return [0,1].map(t=>({n:(m[t]&&m[t].n)||TEAMDEF[t].n,c:TEAMDEF[t].c,sh:TEAMDEF[t].sh}))}
function isHost(){return meta().host===ME}
function hostPlays(){return meta().hp!==false}
function players(){const m=meta(),ms=members();for(const u in ms)if(ms[u]&&ms[u].name)NMC[u]=ms[u].name;return Object.entries(ms).filter(([u,x])=>x&&x.name&&x.role!=='screen'&&(m.hp!==false||u!==m.host)).sort((a,b)=>(a[1].j||0)-(b[1].j||0)).map(([u,x])=>({uid:u,name:x.name,c:x.c||0,t:(x.t==='0'||x.t==='1')?+x.t:-1,on:x.on!==false}))}
function myRole(){const m=meta(),x=members()[ME]||{};if(x.role==='screen')return 'screen';if(m.host===ME&&m.hp===false)return 'org';return 'player'}
function engineUid(){return meta().engine||meta().host}
const IS_ENGINE=()=>engineUid()===ME;

/* ========== حالة العرض ========== */
const V={pub:null,team:null,priv:null,sug:null,ready:false};
let G=null;            // وحدة اللعبة
let renderQ=false;
/* ماوس: لو انرسمت الشاشة بين الضغطة ورفعها تضيع الضغطة، فننتظر الرفع */
let mdown=0,mpend=false;document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')mdown=Date.now()},true);
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>{mdown=0;if(mpend){mpend=false;setTimeout(rerender,0)}},true));
function rerender(){if(mdown&&Date.now()-mdown<1500){if(!mpend){mpend=true;setTimeout(()=>{if(mpend){mpend=false;mdown=0;rerender()}},1500)}return}if(renderQ)return;renderQ=true;const go=()=>{if(!renderQ)return;renderQ=false;render()};requestAnimationFrame(go);setTimeout(go,120)}

/* ========== المحرك ========== */
/* تحويل رقم مكتوب بأي صيغة: ١٢٣، 1,000,000، 2,5، 3٫5 */
function parseNum(x){let t=String(x==null?'':x).trim().replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/[\u06F0-\u06F9]/g,d=>d.charCodeAt(0)-0x6F0).replace(/[\s\u066C']/g,'').replace(/\u066B/g,'.').replace(/[−–]/g,'-');
  if(/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t))t=t.replace(/,/g,'');else if(/^-?\d+,\d+$/.test(t))t=t.replace(',','.');
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(t))return NaN;return Number(t)}
const ENG={E:null,last:{},acts:{},sug:{0:{},1:{}},snaps:[],timerI:null,started:false};
/* أسماء اللي طلعوا تبقى معروفة في السجل والترتيب */
const NMC={};
const ctx={
  AR,shuffle,clone,esc,fmtN,
  now:()=>R.now(),
  players,
  teams:teamsInfo,
  team:t=>players().filter(p=>p.t===t),
  active:t=>players().filter(p=>p.t===t&&p.on),
  name:u=>{const n=(members()[u]&&members()[u].name)||'';if(n)NMC[u]=n;return n||NMC[u]||'لاعب طلع'},
  teamOf:u=>{const p=players().find(x=>x.uid===u);return p?p.t:-1},
  cap:t=>{const E=ENG.E;return E&&E.pub.cap?E.pub.cap[t]:null},
  sug:t=>ENG.sug[t]||{},
  cfg:()=>ENG.E.pub.cfg||{},
  setTimer(sec,key){const E=ENG.E;E.pub.hpause=false;delete E.pub.holdAt;delete E.pub.holdQ;if(!sec){E.pub.tm=null;return}E.pub.tm={end:R.now()+sec*1000,dur:sec,key,run:true,left:sec}},
  addTime(sec){const tm=ENG.E.pub.tm;if(!tm)return;if(tm.run)tm.end+=sec*1000;else tm.left+=sec;tm.dur+=sec},
  clearTimer(){ENG.E.pub.tm=null;ENG.E.pub.hpause=false},
  timeLeft(){const tm=ENG.E.pub.tm;if(!tm)return 0;return tm.run?Math.max(0,(tm.end-R.now())/1000):tm.left},
  snap(label){const e=clone(ENG.E);if(e.pub.tm&&e.pub.tm.run)e.pub.tm.left=ctx.timeLeft();ENG.snaps.push({label,E:e});if(ENG.snaps.length>12)ENG.snaps.shift();ENG.E.pub.und=ENG.snaps.length},
  log(txt){const E=ENG.E;/* طلب ما تنفّذ: المضيف يشوف السبب مباشرة بدل السجل */if(/^ما (فيه|بق)/.test(txt)&&isHost())try{tgToast(txt)}catch(e){}E.pub.log=(E.pub.log||[]).concat([{t:txt,at:R.now()}]).slice(-30)},
  /* الإرسال التلقائي: أكثر اقتراح عليه 👍، وفي الأرقام الوسيط */
  topSug(t,qid,kind){const S=ENG.sug[t]||{};const l=Object.values(S).filter(x=>x&&x.q===qid&&x.v!==''&&x.v!=null);if(!l.length)return null;
    if(kind==='num'){const v=l.map(x=>+x.v).filter(n=>!isNaN(n)).sort((a,b)=>a-b);if(!v.length)return null;const m=Math.floor(v.length/2);const md=(v[m-1]+v[m])/2;return v.length%2?v[m]:v.every(Number.isInteger)?Math.round(md):Math.round(md*100)/100}
    l.sort((a,b)=>Object.keys(b.lk||{}).length-Object.keys(a.lk||{}).length||(a.ts||0)-(b.ts||0));return l[0].v},
  clearSug(){ENG.sug={0:{},1:{}};R.put('sug',null)},
  /* اختيار عناصر بدون تكرار (سجل على جهاز المحرك) */
  hist(key){try{return new Set(JSON.parse(localStorage.getItem('tg_hist_'+(key||GID))||'[]'))}catch(e){return new Set()}},
  /* العناصر اللي ما طلعت للحين (وإذا أقل من المطلوب يرجع الكل) */
  unseen(items,n,key){const h=ctx.hist(key),used=new Set(ENG.E.eng.usedIds||[]);const f=items.filter(x=>!h.has(x.id)&&!used.has(x.id));return f.length>=(n||1)?f:f.concat(shuffle(items.filter(x=>h.has(x.id)&&!used.has(x.id))))},
  pick(items,n,key){const h=ctx.hist(key);
    const used=new Set(ENG.E.eng.usedIds||[]);const pool=items.filter(x=>!used.has(x.id));let fresh=shuffle(pool.filter(x=>!h.has(x.id)));
    if(fresh.length<n){/* البنك خلص: نطلّع الباقي اللي ما طلع أول، وبعده نبدأ دورة جديدة */const old=shuffle(pool.filter(x=>h.has(x.id)));items.forEach(x=>h.delete(x.id));fresh=fresh.concat(old)}
    const out=shuffle(fresh.slice(0,n));out.forEach(x=>{h.add(x.id);used.add(x.id)});ENG.E.eng.usedIds=[...used];
    try{localStorage.setItem('tg_hist_'+(key||GID),JSON.stringify([...h].filter(x=>!/^[dg]\d+_/.test(x)).slice(-20000)))}catch(e){}return out},
  /* تدوير الأدوار: ترتيب ثابت ينحفظ من أول اللعبة، اللي يطلع أو ينقطع يتخطاه الدور للي بعده، واللي يرجع ياخذ دوره.
     cap: أقصى عدد أدوار لكل لاعب (0 = بدون حد، يلف) */
  rot(key,pool,cap){const E=ENG.E;E.eng.rot=E.eng.rot||{};const r=E.eng.rot[key]||(E.eng.rot[key]={});r.o=r.o||[];r.c=r.c||{};r.i=r.i||0;
    const on=pool.map(p=>p.uid||p);/* ترتيب الأدوار قرعة في البداية، واللي يدخل بعدين يجي في الآخر */shuffle(on.filter(u=>!r.o.includes(u))).forEach(u=>r.o.push(u));const n=r.o.length;
    for(let s=0;s<n;s++){const j=(r.i+s)%n,u=r.o[j];if(on.includes(u)&&(!cap||(r.c[u]||0)<cap)){r.i=(j+1)%n;r.c[u]=(r.c[u]||0)+1;return u}}return null},
  /* تغيير لاعب: يلعب اللي بعده بداله، واللي تغيّر يبقى دوره محفوظ وياخذه بعده */
  rotSwap(key,pool,cur,cap){const r=(ENG.E.eng.rot||{})[key];if(!r)return null;r.c=r.c||{};const on=pool.map(p=>p.uid||p).filter(u=>u!==cur);const n=r.o.length,j=r.o.indexOf(cur);if(j<0)return null;
    for(const lim of cap?[cap,0]:[0])for(let s=1;s<n;s++){const k=(j+s)%n,u=r.o[k];if(on.includes(u)&&(!lim||(r.c[u]||0)<lim)){r.o[j]=u;r.o[k]=cur;r.c[u]=(r.c[u]||0)+1;r.c[cur]=Math.max(0,(r.c[cur]||0)-1);r.i=(j+1)%n;return u}}return null},
  /* صاحب الدور انقطع قبل ما يلعب: دوره ما ينحسب عليه، ويرجع له إذا دخل */
  rotBack(key,u){const x=((ENG.E.eng.rot||{})[key]||{}).c;if(x&&x[u]>0)x[u]--},
  li:s=>/^ال/.test(s)?'لل'+String(s).slice(2):'لـ'+s,
  rotLeft(key,pool,cap){const r=(ENG.E.eng.rot||{})[key]||{};const c=r.c||{};return pool.map(p=>p.uid||p).reduce((a,u)=>a+Math.max(0,cap-(c[u]||0)),0)},
  /* عدد الأدوار: رقم، أو "دور لكل لاعب" (p1 / p2 / p3) */
  rnd:v=>{const m=/^p(\d)$/.exec(String(v||''));return m?{pp:+m[1]}:{n:+v||0}},
  remain(items){const used=new Set(ENG.E.eng.usedIds||[]);return items.filter(x=>!used.has(x.id)).length},
  /* الحكم: إذا فيه منظم هو الحكم، وإلا كابتن الفريق الخصم */
  judge(req){const E=ENG.E;const org=meta().hp===false;const t=req.team;
    let judgeUid=org?meta().host:(t>=0?E.pub.cap[1-t]:meta().host);if(!judgeUid||!players().some(p=>p.uid===judgeUid&&p.on))judgeUid=meta().host;
    E.pub.judge={id:req.id,team:t,ans:req.ans,by:req.by||null,judge:judgeUid,stage:'judge',txt:req.txt||''};
    E.eng.judgeExp=req.exp||[];if(!org&&judgeUid)E.priv[judgeUid]={...(E.priv[judgeUid]||{}),judge:{id:req.id,exp:req.exp||[]}};
    E.pub.paused=true;if(E.pub.tm&&E.pub.tm.run){E.pub.tm.left=ctx.timeLeft();E.pub.tm.run=false;E.pub.tm.byJudge=true;holdStart(E)}},
  voteStart(id,team,ans,by){const E=ENG.E;E.pub.judge={id,team,ans,by:by||null,judge:null,stage:'vote'};E.pub.vote={id,end:R.now()+10000,y:{},n:{}};
    E.pub.paused=true;if(E.pub.tm&&E.pub.tm.run){E.pub.tm.left=ctx.timeLeft();E.pub.tm.run=false;E.pub.tm.byJudge=true;holdStart(E)}
    setTimeout(()=>{const vt=ENG.E.pub.vote;if(!vt||vt.id!==id)return;const y=Object.keys(vt.y).length,n=Object.keys(vt.n).length;judgeDone(y>=n);flush()},10200)},
  end(res){const E=ENG.E;try{if(res&&Array.isArray(res.rank)){const have=new Set(res.rank.map(x=>x[0]));players().forEach(p=>{if(!have.has(p.uid))res.rank.push([p.uid,0])});res.rank=res.rank.slice(0,40)}}catch(e){}E.pub.phase='end';E.pub.end=res;ctx.clearTimer();try{if(!E.eng.sessionDone){E.eng.sessionDone=1;let wn=[],lab=null;try{const PL=players();const nm=u=>(PL.find(p=>p.uid===u)||{}).name;
        if(res.w===0||res.w===1)wn=PL.filter(p=>p.t===res.w).map(p=>p.name);
        else if(Array.isArray(res.rank)&&res.rank.length&&res.rank[0][1]>0){const top=res.rank[0][1];wn=res.rank.filter(x=>x[1]===top).map(x=>nm(x[0])).filter(Boolean);lab=wn.join(' و')}
        else if(res.soloWinner){wn=[res.soloWinner];lab=res.soloWinner}
        else if(res.w===-1){/* تعادل الفريقين بعد كل جولات الحسم: نكتب أسماء الكل */wn=PL.filter(p=>p.t===0||p.t===1).map(p=>p.name);lab=wn.length?wn.join(' و'):null}}catch(e){}
      R.addSession({g:GID,name:REG.name,w:res.w,solo:lab,wn:wn.slice(0,30)})}}catch(e){}},
  rankAll(ps){const o={...(ps||{})};players().forEach(p=>{if(!(p.uid in o))o[p.uid]=0});return Object.entries(o).sort((a,b)=>b[1]-a[1])},
  flush:()=>flush()
};
/* وقت الإيقاف ما ينحسب من عمر السؤال (التلميحات والتكبير) */
function holdStart(E){if(E.pub.q&&E.pub.q.start&&!E.pub.holdAt){E.pub.holdAt=R.now();E.pub.holdQ=E.pub.q.qid||1}}
function releaseStart(E){if(E.pub.holdAt){if(E.pub.q&&E.pub.q.start&&(E.pub.q.qid||1)===E.pub.holdQ){const d=R.now()-E.pub.holdAt;E.pub.q.start+=d;const G_=E.eng;[...Object.values(G_.subs||{}),...(G_.tries||[]),...Object.values(G_.rej||{})].forEach(x=>{if(x&&typeof x.ts==='number')x.ts+=d})}delete E.pub.holdAt;delete E.pub.holdQ}}
function judgeDone(ok){const E=ENG.E,j=E.pub.judge;if(!j)return;const id=j.id;E.pub.judge=null;E.pub.vote=null;E.pub.paused=false;
  if(j.judge&&E.priv[j.judge])delete E.priv[j.judge].judge;
  if(E.pub.tm&&E.pub.tm.byJudge){delete E.pub.tm.byJudge;if(!E.pub.hpause){E.pub.tm.run=true;E.pub.tm.end=R.now()+E.pub.tm.left*1000;releaseStart(E)}}
  ctx.log(ok?'الحكم: الإجابة مقبولة ✓':'الحكم: الإجابة مرفوضة ✗');G.judged&&G.judged(E,id,ok,ctx)}
function flush(){if(!ENG.E)return;const E=ENG.E;
  const parts={pub:E.pub,'team/0':E.team[0],'team/1':E.team[1]};
  for(const k in parts){const s=JSON.stringify(parts[k]||null);if(ENG.last[k]!==s){ENG.last[k]=s;R.put(k,parts[k]==null?null:enc(parts[k]))}}
  const pv=E.priv||{};const keys=new Set([...Object.keys(pv),...Object.keys(ENG.last.privK||{})]);ENG.last.privK=ENG.last.privK||{};
  keys.forEach(u=>{const s=JSON.stringify(pv[u]||null);if(ENG.last.privK[u]!==s){ENG.last.privK[u]=s;R.put('priv/'+u,pv[u]?enc(pv[u]):null)}});
  const st=JSON.stringify({gs:GS,E});if(ENG.last.state!==st){ENG.last.state=st;R.put('eng',{gs:GS,E:enc(E)})}
  /* العرض المحلي للمحرك */
  V.pub=clone(E.pub);const myT=ctx.teamOf(ME);V.team=myT>=0?clone(E.team[myT]):null;V.priv=clone(pv[ME]||null);rerender()}
function effectiveCaps(){const E=ENG.E;E.pub.cap=E.pub.cap||{};const mc=meta().cap||{};
  [0,1].forEach(t=>{const act=ctx.active(t);if(!act.length){E.pub.cap[t]=null;return}const cur=E.pub.cap[t];
    if(E.pub.capLock&&E.pub.capLock[t]&&act.some(p=>p.uid===E.pub.capLock[t]))return;
    const want=mc[t];if(want&&act.some(p=>p.uid===want)){E.pub.cap[t]=want;return}
    if(cur&&act.some(p=>p.uid===cur))return;E.pub.cap[t]=act[0].uid})}
/* لاعب رجع من جوال ثاني: نبدّل معرّفه القديم بالجديد في كل حالة اللعبة عشان تبقى نقاطه */
function swapDeep(o,a,b){if(Array.isArray(o)){for(let i=0;i<o.length;i++){if(o[i]===a)o[i]=b;else if(o[i]&&typeof o[i]==='object')swapDeep(o[i],a,b)}return o}
  if(o&&typeof o==='object'){for(const k of Object.keys(o)){let v=o[k];if(v===a)v=b;else if(v&&typeof v==='object')swapDeep(v,a,b);if(k===a){delete o[k];o[b]=v}else o[k]=v}}return o}
function applySwaps(silent){const E=ENG.E;if(!E)return;const sw=meta().swaps||[];E.eng=E.eng||{};const done=new Set(E.eng.swd||[]);let ch=false;
  sw.forEach(([a,b])=>{const k=a+'>'+b;if(done.has(k)||!a||!b)return;done.add(k);const oa=ENG.acts[a];swapDeep(E,a,b);(ENG.snaps||[]).forEach(x=>swapDeep(x,a,b));
    /* آخر فعل للجوال القديم يبقى محسوب إنه انعالج، عشان ما ينعاد ويرجّع اسمه القديم للنتائج */
    E.eng.lastN=E.eng.lastN||{};if(oa){ENG.acts[a]=oa;E.eng.lastN[a]=oa}if(ENG.acts[b])E.eng.lastN[b]=ENG.acts[b];else delete E.eng.lastN[b];ch=true});
  E.eng.swd=[...done].slice(-60);if(ch&&!silent)flush()}
async function startEngine(){
  if(ENG.started)return;ENG.started=true;
  await loadData();
  try{const d=window['TG_DATA_'+GID];if(d&&['hints','zoom','top10','feud'].includes(GID))AR.setBank(GID==='hints'?d.q.map(x=>x.acc):GID==='zoom'?d.q.map(x=>x.a):d.q.flatMap(x=>x.a));else if(d&&GID==='kalima')AR.setBank(d.q.map(x=>x.acc||[x.w]))}catch(e){}
  const saved=dec(await R.get('eng'));
  if(saved&&saved.gs===GS&&saved.E){ENG.E=saved.E;ENG.E.priv=ENG.E.priv||{};ENG.E.team=ENG.E.team||{0:{},1:{}};ENG.E.eng=ENG.E.eng||{}}
  else{const cfg=clone(meta().cfg||{});ENG.E={pub:{cfg,phase:'init',score:{0:0,1:0},cap:{},log:[]},team:{0:{},1:{}},priv:{},eng:{}};
    if(cfg.mode!=='solo'&&!REG.soloOnly)effectiveCaps();R.put('sug',null);G.init(ENG.E,cfg,ctx)}
  ENG.E.pub.engine=ME;ENG.E.pub.und=0;applySwaps(true);
  ENG.acts={...(ENG.E.eng.lastN||{})};
  R.sub('act',v=>{v=v||{};for(const u in v){const a=v[u];if(!a||a._n==null)continue;const k=String(a._n);if(ENG.acts[u]===k)continue;ENG.acts[u]=k;if(ENG.E){ENG.E.eng.lastN=ENG.E.eng.lastN||{};ENG.E.eng.lastN[u]=k}try{handleAct(u,a)}catch(e){console.error(e)}}});
  [0,1].forEach(t=>R.sub('sug/'+t,v=>{ENG.sug[t]=v||{};if(G.onSug&&ENG.E){G.onSug(ENG.E,t,ctx);flush()}}));
  R.onMembers(()=>{if(!ENG.E)return;if(ENG.E.pub.cfg&&ENG.E.pub.cfg.mode!=='solo')effectiveCaps();G.onPlayers&&G.onPlayers(ENG.E,ctx);flush()});
  clearInterval(ENG.timerI);
  ENG.timerI=setInterval(()=>{const E=ENG.E;if(!E)return;
    /* مهلة الاعتراض والتصويت محفوظة في الحالة، فما تضيع لو المحرك أعاد التحميل */
    const j=E.pub.judge;if(j){const nw=R.now();
      if(j.stage==='ruled'&&nw>(j.until||j.at+8000)+300){judgeDone(false);flush();return}
      const vt=E.pub.vote;if(j.stage==='vote'&&vt&&nw>vt.end+400){judgeDone(Object.keys(vt.y).length>=Object.keys(vt.n).length);flush();return}
      if(j.stage==='judge'&&j.judge&&!players().some(p=>p.uid===j.judge&&p.on)&&j.judge!==meta().host){j.judge=meta().host;flush()}}
    if(E.pub.go&&R.now()>=E.pub.go.at){E.pub.go=null;E.eng.noCd=1;/* أول جولة بدون عدّ ثاني */try{G.ctl&&G.ctl(E,'next',{},ctx)}catch(e){console.error(e)}flush();return}
    if(!E.pub.tm||!E.pub.tm.run||E.pub.paused)return;if(R.now()>=E.pub.tm.end){const k=E.pub.tm.key;E.pub.tm=null;try{G.timeout(E,k,ctx)}catch(e){console.error(e)}flush()}},200);
  flush();
}
function handleAct(u,a){const E=ENG.E;if(!E)return;const host=meta().host;
  if(a.k==='ctl'){if(u!==host)return;const c=a.c;
    if(c==='pause'){const tm=E.pub.tm;if(tm&&tm.run){tm.left=ctx.timeLeft();tm.run=false;holdStart(E)}E.pub.hpause=true}
    else if(c==='resume'){const tm=E.pub.tm;if(tm&&!tm.run&&!E.pub.judge){tm.run=true;tm.end=R.now()+tm.left*1000;releaseStart(E)}E.pub.hpause=false}
    else if(c==='undo'){const s=ENG.snaps.pop();if(s){const keepCfg=E.pub.cfg;const uv=(E.pub.uv||0)+1;ENG.E=s.E;ENG.E.pub.cfg=keepCfg;ENG.E.pub.uv=uv;ENG.E.eng=ENG.E.eng||{};ENG.E.eng.lastN={...ENG.acts};ENG.E.pub.und=ENG.snaps.length;const tm=ENG.E.pub.tm;if(tm&&tm.run&&tm.end<R.now()+3000)tm.end=R.now()+Math.max(5,tm.left||0)*1000;ctx.log('تراجع: '+(s.label||''))}}
    else if(c==='adj'){const t=+a.t,d=+a.d;if((t===0||t===1)&&Math.abs(d)<=1000){ctx.snap('تعديل نقاط');E.pub.score[t]=(E.pub.score[t]||0)+d;ctx.log(`تعديل يدوي: ${teamsInfo()[t].n} ${d>0?'+':''}${d}`)}}
    else if(c==='adjp'){if(E.pub.ps&&a.u in E.pub.ps){ctx.snap('تعديل نقاط');E.pub.ps[a.u]+=+a.d;ctx.log(`تعديل يدوي: ${ctx.name(a.u)} ${a.d>0?'+':''}${a.d}`)}}
    else if(c==='jok'||c==='jno'){if(E.pub.judge)judgeDone(c==='jok')}
    /* بداية اللعبة: عدّ تنازلي 5 ثواني عند الكل قبل ما تبدأ فعليًا */
    else if(c==='setgoal'&&(a.v==='agree'||a.v==='differ')&&E.pub.cfg){E.pub.cfg.goal=a.v;ctx.log('المضيف غيّر الهدف إلى '+(a.v==='differ'?'🙅 اختلفوا':'🤝 اتفقوا'))}
    else if(c==='next'&&E.pub.phase==='ready'){if(!E.pub.go)E.pub.go={at:R.now()+(window.top.__mockFast?400:5000)}}
    else G.ctl&&G.ctl(ENG.E,c,a,ctx);
    flush();return}
  if(a.k==='judge'){const j=E.pub.judge;if(!j||j.id!==a.id||u!==j.judge||j.stage!=='judge')return;
    if(a.ok){judgeDone(true)}else{j.stage='ruled';j.ruled=false;j.at=R.now();j.until=R.now()+8000;E.pub.judge=j;
      /* الفريق يقدر يعترض خلال 8 ثواني */setTimeout(()=>{const jj=ENG.E.pub.judge;if(jj&&jj.id===j.id&&jj.stage==='ruled'){judgeDone(false);flush()}},8000)}
    flush();return}
  if(a.k==='object'){const j=E.pub.judge;if(!j||j.id!==a.id||j.stage!=='ruled')return;if(ctx.teamOf(u)!==j.team)return;
    j.stage='vote';E.pub.vote={id:j.id,end:R.now()+10000,y:{},n:{}};flush();
    setTimeout(()=>{const vt=ENG.E.pub.vote;if(!vt||vt.id!==j.id)return;const y=Object.keys(vt.y).length,n=Object.keys(vt.n).length;judgeDone(y>=n);flush()},10200);return}
  if(a.k==='vote'){const vt=E.pub.vote,j=E.pub.judge;if(!vt||vt.id!==a.id||!j)return;if(u===j.by)return;delete vt.y[u];delete vt.n[u];(a.v?vt.y:vt.n)[u]=1;flush();return}
  if(E.pub.holdAt&&typeof a._ts==='number'&&a._ts>E.pub.holdAt)a._ts=E.pub.holdAt;
  G.act(E,u,a,ctx);flush()}
function loadData(){return new Promise(ok=>{if(window['TG_DATA_'+GID]||!G.data){ok();return}const s=document.createElement('script');s.src='data/'+GID+'.js?v=1798728008';s.onload=ok;s.onerror=()=>{console.error('data');ok()};document.head.appendChild(s)})}

/* ---- تعديل الجواب بعد الإرسال: P.ed = من يعدّل الحين، P.gr = مهلة الخمس ثواني قبل الكشف ---- */
const EDX={
  reset(E){E.pub.ed={};E.pub.gr=0;E.eng.g0=null},
  busy(E,ok){const on=new Set(players().filter(p=>p.on).map(p=>p.uid));return Object.entries(E.pub.ed||{}).some(([k,u])=>on.has(u)&&(!ok||ok(k,u)))},
  /* مؤقت المهلة والرجوع: يحافظ على الإيقاف المؤقت وعلى مدة السؤال الأصلية (عشان الدائرة ما ترجع كاملة) */
  tmr(E,sec,key,dur){const P=E.pub,tm=P.tm,off=tm?!tm.run:!!P.hpause,by=tm&&tm.byJudge,hp=P.hpause,ha=P.holdAt,hq=P.holdQ;ctx.setTimer(sec,key);if(!P.tm)return;P.tm.dur=dur||sec;
    if(off){P.tm.run=false;P.tm.left=sec;if(by)P.tm.byJudge=true;P.hpause=hp;if(ha){P.holdAt=ha;P.holdQ=hq}}},
  /* all: الكل أرسل. بدون أحد يعدّل تبدأ المهلة، وإذا أحد ضغط عدّل يرجع الوقت الأصلي */
  settle(E,all,ok){const P=E.pub,busy=EDX.busy(E,ok);
    if(all&&!busy){if(P.gr)return;P.gr=1;const tm=P.tm;if(tm&&ctx.timeLeft()<=5){E.eng.g0=null;return}E.eng.g0=tm?{l:ctx.timeLeft(),k:tm.key,d:tm.dur}:{l:0,k:null};EDX.tmr(E,5,'grace');return}
    if(P.gr){P.gr=0;const g=E.eng.g0;E.eng.g0=null;if(g){const used=Math.max(0,5-ctx.timeLeft());if(g.k&&(g.k!=='grace'||busy))EDX.tmr(E,Math.max(1,g.l-used),g.k,g.d);else ctx.clearTimer()}}
    if(all&&busy&&!P.tm)EDX.tmr(E,30,'grace')},
  mine(E,uids,q,v,by){uids.forEach(u=>{const o=E.priv[u]&&E.priv[u].my;E.priv[u]={...(E.priv[u]||{}),my:{q,v,by,n:((o&&o.n)||0)+1}}})}
};

/* ========== أدوات العرض ========== */
const VIEW={
  me:ME,esc,fmtN,AR,SND,vib,flash,
  get role(){return myRole()},
  get myT(){const p=players().find(x=>x.uid===ME);return p?p.t:-1},
  get teams(){return teamsInfo()},
  get pub(){return V.pub||{}},get team(){return V.team||{}},get priv(){return V.priv||{}},get sugs(){return V.sug||{}},
  get eng(){return IS_ENGINE()&&ENG.E?ENG.E.eng:null},
  get isHost(){return isHost()},get isOrg(){return myRole()==='org'},get isScreen(){return myRole()==='screen'},
  get isCap(){const t=this.myT;return t>=0&&!!(V.pub&&V.pub.cap&&V.pub.cap[t]===ME)},
  get solo(){return !!(REG.soloOnly||(V.pub&&V.pub.cfg&&V.pub.cfg.mode==='solo'))},
  my(q){const m=V.priv&&V.priv.my;return m&&m.q===q?m:null},
  /* صندوق "أرسلت" ومعه زر التعديل */
  sentBox(txt,o){o=o||{};return `<div class="sentbox sentb"><span>${o.t||'✓ أرسلت'}${txt!=null&&txt!==''?`: <b>${esc(txt)}</b>`:''}</span>${o.no?'':`<button class="btn s" data-ed="1">✏️ عدّل</button>`}</div>`},
  edBar(){return `<div class="edbar"><span>جوابك السابق محسوب لين ترسل الجديد</span><button data-ed="0">إلغاء التعديل</button></div>`},
  edNote(){const P=V.pub||{};const w=[...new Set(Object.values(P.ed||{}))].filter(u=>u!==ME);if(w.length)return `<p class="hint">✏️ ${w.map(u=>esc(ctx.name(u))).join('، ')} ${w.length>1?'يعدّلون':'يعدّل'} الجواب…</p>`;return P.gr?'<p class="hint grn">الكل أرسل! ينكشف بعد ثواني</p>':''},
  rerender:()=>rerender(),
  name:u=>ctx.name(u),av:u=>window.JX?JX.av(ctx.name(u),'jxi'):'',players,
  act(o){R.act(o)},
  ctl(c,extra){R.act({k:'ctl',c,...(extra||{})})},
  now:()=>R.now(),li:s=>ctx.li(s),
  /* وقت السؤال: يوقف مع الإيقاف المؤقت والحكم */
  qnow(){return (V.pub&&V.pub.holdAt)||R.now()},
  left(){const tm=V.pub&&V.pub.tm;if(!tm)return null;return tm.run&&!(V.pub.paused)?Math.max(0,(tm.end-R.now())/1000):tm.left},
  teamChip(t,score,big){const T=teamsInfo()[t];return `<span class="tchip ${big?'big':''}" style="--tc:${T.c}"><i>${T.sh}</i>${esc(T.n)}${score!=null?`<b>${fmtN(score)}</b>`:''}</span>`},
  pChip(u,extra){const p=players().find(x=>x.uid===u);if(!p)return '';const T=p.t>=0?teamsInfo()[p.t]:null;return `<span class="pchip" ${T?`style="--tc:${T.c}"`:''}>${window.JX?JX.av(p.name,'jxi'):''}${esc(p.name)}${extra||''}</span>`},
  wait(title,sub){return `<div class="tg-wait"><div class="spin"></div><h3>${title}</h3>${sub?`<p>${sub}</p>`:''}</div>`},
  secret(html,label){return `<div class="secret ${hideSecrets?'hid':''}"><div class="sl">🔒 ${label||'مرئية لك فقط'}</div><div class="sb">${html}</div></div>`},
  /* لوحة الاقتراحات للفريق: kind = text | num | choice ; opts للخيارات */
  sugPanel(o){return sugPanel(o)}
};
window.TGV=VIEW;
function rkIcon(A,i){const k=new Set(A.slice(0,i).map(x=>x[1]).filter(v=>v>A[i][1])).size;return ['🥇','🥈','🥉'][k]||k+1}
function soloHead(V,r,lbl){const rk=r.rank||[];if(!rk.length||!(rk[0][1]>0))return `<div class="win"><div class="cup">🤝</div><p class="big">ما أحد سجّل نقاط</p><p class="hint">تعادل الكل، جربوا مرة ثانية</p>`;
  if(r.tie){const top=rk.filter(x=>x[1]===rk[0][1]).map(x=>V.esc(V.name(x[0])));return `<div class="win"><div class="cup">🤝</div><p class="big">تعادل!</p><p class="hint">${top.length>4?'بين '+top.length+' لاعبين بنفس النقاط':'بين '+(top.length>2?top.slice(0,-1).join('، ')+' و'+top[top.length-1]:top.join(' و'))}</p>`}
  const pod=JX.podium(rk.map(x=>({n:V.name(x[0]),s:x[1],l:V.fmtN?V.fmtN(x[1]):x[1]})),{game:REG.name});
  return `<div class="win"><p class="wl">${lbl||'الفائز'}</p><p class="big wn">${V.esc(r.soloWinner||V.name(rk[0][0]))}</p>${pod}`}
function winTeams(V){const r=V.pub.end,s=V.pub.score;return `<div class="win ${r.w>=0?'tw':''}" ${r.w>=0?`style="--tc:${V.teams[r.w].c}"`:''}>${r.w<0?'<div class="cup">🤝</div>':''}${r.w>=0?'<p class="wl">الفريق الفائز</p>':''}<p class="big ${r.w>=0?'wn':''}">${r.w<0?(!s[0]&&!s[1]?'ما أحد سجّل نقاط':'تعادل!'):V.esc(V.teams[r.w].n)}</p><p class="hint">${r.w<0?(!s[0]&&!s[1]?'تعادل الفريقين، جربوا مرة ثانية':'نفس النقاط'):(r.byBest?'فاز لأنه وصل لرقم أعلى':'فاز باللعبة')}</p>${r.w<0?`<div class="scores">${V.teamChip(0,s[0],1)}${V.teamChip(1,s[1],1)}</div>`:JX.podium([r.w,1-r.w].map((t,i)=>({n:V.teams[t].n,s:i?-1:0,l:V.fmtN?V.fmtN(s[t]||0):s[t]||0,c:V.teams[t].c,t:V.players().filter(p=>p.t===t).map(p=>p.name)})),{game:REG.name})}</div>`}
window.TG_winTeams=winTeams;window.soloHead=soloHead;window.rkIcon=rkIcon;VIEW.winTeams=winTeams;
let hideSecrets=false;

/* ---- لوحة الاقتراح والإرسال ---- */
const sent={};
function sugPanel(o){
  const t=VIEW.myT;if(t<0)return '';const qid=o.qid,kind=o.kind||'text';const S=V.sug||{};
  const list=Object.entries(S).filter(([u,s])=>s&&s.q===qid&&s.v!==''&&s.v!=null).map(([u,s])=>({u,v:s.v,lk:Object.keys(s.lk||{}).length,mine:!!(s.lk&&s.lk[ME]),ts:s.ts||0})).sort((a,b)=>b.lk-a.lk||a.ts-b.ts);
  /* بعد تراجع المضيف يرجع الإرسال متاح */if(sent[qid]&&sent[qid].uv!==(V.pub.uv||0)&&!o.done)delete sent[qid];
  const cap=VIEW.isCap,done=o.done||sent[qid];const T=teamsInfo()[t];
  if(done)return `<div class="sentbox sentb" style="--tc:${T.c}"><span>✓ ${cap?'أرسلت جواب فريقك':'الكابتن أرسل جواب الفريق'}${o.sentTxt?`: <b>${esc(o.sentTxt)}</b>`:''}</span>${cap&&o.edit&&o.done?`<button class="btn s" data-ed="1" data-edq="${esc(qid)}">✏️ عدّل</button>`:''}</div>`;
  let h='';
  if(kind==='choice'){
    const cnt={};list.forEach(s=>{(cnt[s.v]=cnt[s.v]||[]).push(s.u)});const mine=S[ME]&&S[ME].q===qid?String(S[ME].v):null;
    h+=`<div class="chs">${o.opts.map((op,i)=>op==null?'':`<button class="ch ${mine===String(i)?'on':''} ${o.pick===i?'cap':''}" data-sg="${i}"><span>${o.label?o.label(i):''}</span><b>${esc(op)}</b>${cnt[i]?`<em>${cnt[i].map(u=>esc(ctx.name(u))).join('، ')}</em>`:''}</button>`).join('')}</div>`;
    h+=cap?`<p class="hint">${o.pick!=null?'':'اضغط خيار، وبعدها أرسل'}</p><button class="btn p send" data-send ${capPick[qid]==null?'disabled':''}>أرسل${capPick[qid]!=null?' — '+esc(o.opts[capPick[qid]]):''}</button>`:`<p class="hint">اختيارك يطلع لفريقك كاقتراح، والكابتن ${esc(ctx.name(V.pub.cap&&V.pub.cap[t]))} هو اللي يرسل</p>`;
    return `<div class="sug" style="--tc:${T.c}">${h}</div>`;
  }
  const inp=`<div class="sgrow"><input class="tin" data-k="sg-${qid}" ${kind==='num'?'inputmode="decimal"':''} placeholder="${kind==='num'?'اكتب رقم':'اكتب اقتراحك'}" autocomplete="off" enterkeyhint="send"><button class="btn s" data-sgadd>${cap?'اختار':'اقترح'}</button></div>`;
  h+=inp;
  h+=`<div class="sgl">${list.length?list.map(s=>`<div class="sgi ${capPick[qid]===s.v?'cap':''}"><span class="who">${esc(ctx.name(s.u))}</span><b>${esc(kind==='num'?fmtN(s.v):s.v)}</b><button class="lk ${s.mine?'on':''}" data-lk="${s.u}" ${s.u===ME?'disabled':''}>👍 ${s.lk||''}</button>${cap?`<button class="use" data-use="${esc(String(s.v))}">اختار</button>`:''}</div>`).join(''):`<p class="hint">ما فيه اقتراحات للحين</p>`}</div>`;
  if(cap){const v=capPick[qid];h+=`<button class="btn p send" data-send ${v==null||v===''?'disabled':''}>أرسل${v!=null&&v!==''?' — '+esc(kind==='num'?fmtN(v):v):''}</button>`}
  else h+=`<p class="hint">الكابتن ${esc(ctx.name(V.pub.cap&&V.pub.cap[t]))} يختار ويرسل</p>`;
  return `<div class="sug" style="--tc:${T.c}">${h}</div>`;
}
const capPick={};
function sugWrite(qid,v){const t=VIEW.myT;if(t<0)return;R.put(`sug/${t}/${ME}`,{q:qid,v,ts:R.TS})}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-sg],[data-sgadd],[data-lk],[data-use],[data-send]');if(!b||b.disabled)return;
  const box=b.closest('[data-qid]');const qid=box&&box.dataset.qid;const kind=box&&box.dataset.kind;if(!qid)return;SND.tap();
  if(b.dataset.sg!=null){const i=+b.dataset.sg;sugWrite(qid,i);if(VIEW.isCap)capPick[qid]=i;rerender();return}
  if(b.hasAttribute('data-sgadd')){const inp=box.querySelector('input.tin');let v=(inp&&inp.value||'').trim();if(kind==='num'){v=TG.num(v);if(isNaN(v)){TG.toast&&TG.toast('اكتب رقم صحيح');return}}else if(!v)return;
    sugWrite(qid,v);if(VIEW.isCap)capPick[qid]=v;if(inp)inp.value='';keep.delete('sg-'+qid);rerender();return}
  if(b.dataset.lk){const u=b.dataset.lk,t=VIEW.myT;const S=V.sug||{};const on=!!(S[u]&&S[u].lk&&S[u].lk[ME]);R.put(`sug/${t}/${u}/lk/${ME}`,on?null:true);return}
  if(b.dataset.use!=null){let v=b.dataset.use;if(kind==='num')v=Number(v);capPick[qid]=v;rerender();return}
  if(b.hasAttribute('data-send')){const v=capPick[qid];if(v==null||v==='')return;if(sent[qid])return;sent[qid]={v:String(v),uv:V.pub.uv||0};b.disabled=true;VIEW.act({k:'submit',qid,v,...(box.dataset.ed?{ed:1}:{})});SND.ok();rerender();return}
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ed]');if(!b||b.tagName!=='BUTTON'||b.disabled)return;b.disabled=true;SND.tap();if(b.dataset.edq)delete sent[b.dataset.edq];const P=V.pub;VIEW.act({k:'ed',on:+b.dataset.ed,qid:P&&P.q&&P.q.qid||null});setTimeout(()=>{b.disabled=false},1500)});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const i=e.target.closest('input.tin');if(!i)return;const box=i.closest('[data-qid]');const b=box&&box.querySelector('[data-sgadd],[data-direct]');if(b)b.click()});

/* ========== الرسم ========== */
const keep=new Map();
function render(){
  const app=$('#app');if(!app||!G)return;
  /* حفظ النصوص المكتوبة والتركيز */
  $$('#app input[data-k]').forEach(i=>keep.set(i.dataset.k,i.value));const fk=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.k;const sel=fk?[document.activeElement.selectionStart,document.activeElement.selectionEnd]:null;
  const sc=$('#main')?$('#main').scrollTop:0;
  const P=V.pub;
  document.body.dataset.role=myRole();
  let body;
  if(!P||!P.phase){body=VIEW.wait('جاري التجهيز…','لحظات وتبدأ اللعبة')}
  else{try{body=G.view(VIEW)}catch(e){console.error(e);body=VIEW.wait('صار خلل بسيط…','نحاول نكمل')}}
  const jb=judgeBlock();
  const top=topBar(P||{});
  const bar=hostBar(P||{});
  const ak=P?(P.phase||'')+'|'+((P.q&&P.q.qid)||'')+'|'+((P.turn&&P.turn.no)||'')+(P.i||''):'';const anim=ak!==render._ak;render._ak=ak;if(P&&P.phase==='end'){if(!render._end)render._end=Date.now()}else render._end=0;const paused=!!(P&&P.hpause&&P.tm&&P.phase!=='end');
  app.innerHTML=`${myRole()==='org'?'<div class="orgband">لوحة المنظم — أنت الحكم وتشوف كل شي</div>':''}${top}<main id="main" class="main ${anim?'anim':''} ${paused?'hp':''}">${paused?`<div class="hpz"><b>⏸</b><h3>المضيف وقّف اللعبة</h3><p>${isHost()?'اضغط «▶ كمّل» من الشريط تحت':'لحظات ونكمل من نفس المكان'}</p></div>`:''}${jb}${body}${P&&P.phase==='rev'&&myRole()!=='screen'&&REPG.includes(GID)?JX.repBtn(GID+(P.i||0)+((P.q&&P.q.qid)||'')):''}</main>${bar}`;
  $$('#app input[data-k]').forEach(i=>{if(keep.has(i.dataset.k))i.value=keep.get(i.dataset.k)});
  if(fk){const i=$(`#app input[data-k="${fk}"]`);if(i){i.focus({preventScroll:true});try{i.setSelectionRange(sel[0],sel[1])}catch(e){}}}
  if($('#main')&&!anim)$('#main').scrollTop=sc;
  {/* شريط المضيف ما يغطي آخر المحتوى مهما كان ارتفاعه */const hb=$('.hostbar'),mn=$('#main');if(hb&&mn)mn.style.paddingBottom=(hb.offsetHeight+30)+'px'}
  G.after&&G.after(VIEW);
  tickTimer();
  try{fxAfter(P)}catch(e){}
}
/* لمسات اللعب: إعلان الجولة الجديدة، وقفزة النقاط */
const FX={i:null,sc:null,ps:null};
function fxBanner(t,sub){let b=document.getElementById('fxb');if(!b){b=document.createElement('div');b.id='fxb';document.body.appendChild(b)}
  b.innerHTML=`<div class="fxin"><span class="fxi">${REG.icon||'🎮'}</span><b>${t}</b>${sub?`<small>${sub}</small>`:''}</div>`;b.className='';void b.offsetWidth;b.className='on';clearTimeout(fxBanner.t);fxBanner.t=setTimeout(()=>{b.className=''},1250)}
function fxPop(el,txt,good){if(!el)return;const r=el.getBoundingClientRect();const d=document.createElement('div');d.className='fxpop '+(good?'g':'b');d.textContent=txt;d.style.left=(r.left+r.width/2)+'px';d.style.top=(r.top+r.height/2)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1300);el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}
function fxAfter(P){if(!P||!P.phase)return;if(P.phase==='cd'){if(P.i!=null)FX.i=P.i;return}
  const live=P.phase!=='init'&&P.phase!=='end';
  if(P.i!=null&&P.n&&live&&P.i!==FX.i&&P.phase!=='rev'&&(FX.i!==null||P.i===0)){fxBanner((GID==='kahoot'?'سؤال ':'جولة ')+(P.i+1),'من '+P.n);try{navigator.vibrate&&navigator.vibrate(25)}catch(e){}}
  if(P.i!=null)FX.i=P.i;
  const sc=P.score||{};if(FX.sc){[0,1].forEach(t=>{const d=(+sc[t]||0)-(+FX.sc[t]||0);if(d&&live){const ch=document.querySelectorAll('.tgtop .tchip')[t];fxPop(ch,(d>0?'+':'')+d,d>0)}})}
  FX.sc={0:+sc[0]||0,1:+sc[1]||0}}
function topBar(P){
  const solo=REG.soloOnly||(P.cfg&&(P.cfg.mode==='solo'||P.cfg.mode==='coop'));const sc=P.score||{0:0,1:0};
  const scores=solo?'':`<div class="scores">${VIEW.teamChip(0,sc[0])}${VIEW.teamChip(1,sc[1])}</div>`;
  const tm=P.tm?`<div class="tmr" id="tmr"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="tb"/><circle cx="22" cy="22" r="19" class="tf" id="tmrc"/></svg><b id="tmrt">–</b></div>`:'';
  const myT=VIEW.myT;const me=myT>=0&&!solo?`<span class="mine" style="--tc:${teamsInfo()[myT].c}">${teamsInfo()[myT].sh} ${VIEW.isCap&&['tahadi','qadir','hints','rattib'].includes(GID)?'كابتن':''}</span>`:'';
  return `<header class="tgtop"><div class="tl"><button class="ib" data-how aria-label="طريقة اللعب">؟</button><button class="ib" data-mute aria-label="الصوت">${SND.on?'🔊':'🔇'}</button></div><div class="tc"><h1>${REG.icon||''} ${esc(REG.name)}</h1>${me}</div>${tm}</header>${scores}`;
}
function hostBar(P){
  const role=myRole();if(!isHost()||role==='screen')return '';
  const extra=(G.bar?G.bar(VIEW):[])||[];const paused=P.hpause;
  const btn=(c,l,cls,x)=>`<button class="hb ${cls||''}" data-ctl="${c}" ${x?`data-x='${esc(JSON.stringify(x))}'`:''}>${l}</button>`;
  if(P.phase==='end'&&meta().tour&&meta().tour.st==='on')return `<nav class="hostbar"><button class="hb go" data-lobby>🏆 ترتيب البطولة</button></nav>`;
  if(P.phase==='end')return `<nav class="hostbar"><button class="hb go" data-again>↻ نعيدها</button><button class="hb" data-lobby>🏠 الغرفة</button></nav>`;
  return `<nav class="hostbar">${extra.map(x=>btn(x.c,x.l,x.cls??'go',x.x)).join('')}${P.tm?btn(paused?'resume':'pause',paused?'▶ كمّل':'⏸'):''}${P.und?btn('undo','↶ تراجع'):''}${btn('menu','⚙')}</nav>`;
}
function judgeBlock(){
  const P=V.pub||{},j=P.judge;if(!j)return '';const T=teamsInfo()[j.team]||{c:'#888',n:''};
  const amJudge=j.judge===ME;const vt=P.vote;
  if(j.stage==='vote'&&vt){const left=Math.max(0,Math.ceil((vt.end-R.now())/1000));const voted=vt.y[ME]?'y':vt.n[ME]?'n':'';const canVote=ME!==j.by&&myRole()!=='screen';
    return `<div class="judge"><h3>${GID==='taboo'?'تصويت على الاعتراض':'تصويت على الإجابة'} (${left})</h3><p>${GID==='taboo'?esc(j.ans):`"${esc(j.ans)}"`} — ${esc(T.n)}</p><p class="hint">${GID==='taboo'?'نلغي الحرق؟ الأغلبية تحكم، ولو تعادلوا ينلغي':'نقبلها؟ الأغلبية تحكم، ولو تعادلوا تنقبل'}</p>${canVote?`<div class="row2"><button class="btn ok ${voted==='y'?'on':''}" data-vote="1">${GID==='taboo'?'نلغيه':'نقبلها'} ✓ (${Object.keys(vt.y).length})</button><button class="btn no ${voted==='n'?'on':''}" data-vote="0">${GID==='taboo'?'يبقى':'نرفضها'} ✗ (${Object.keys(vt.n).length})</button></div>`:''}</div>`}
  if(j.stage==='ruled'){const mine=VIEW.myT===j.team;return `<div class="judge"><h3>الحكم رفض الإجابة</h3><p>"${esc(j.ans)}"</p>${mine&&myRole()!=='screen'?`<button class="btn s" data-object>نعترض! نبي تصويت</button>`:'<p class="hint">ننتظر لو فيه اعتراض…</p>'}</div>`}
  if(amJudge){const exp=(V.priv&&V.priv.judge&&V.priv.judge.exp)||(IS_ENGINE()&&ENG.E&&ENG.E.eng.judgeExp)||[];
    return `<div class="judge me"><h3>⚖️ أنت الحكم</h3><p>إجابة ${esc(T.n)}: <b>"${esc(j.ans)}"</b></p>${exp.length?VIEW.secret('الجواب المعتمد: '+exp.slice(0,4).map(esc).join(' / ')):''}<p class="hint">قريبة من الجواب الصحيح، تقبلها؟</p><div class="row2"><button class="btn ok" data-jd="1">أقبلها ✓</button><button class="btn no" data-jd="0">أرفضها ✗</button></div></div>`}
  const hostOv=meta().host===ME&&myRole()!=='screen';
  return `<div class="judge"><div class="spin"></div><h3>بانتظار الحكم…</h3><p>إجابة ${esc(T.n)}: "${esc(j.ans)}"</p><p class="hint">الحكم: ${esc(ctx.name(j.judge))}</p>${hostOv?`<p class="hint">تأخر الحكم؟ تقدر تحسمها أنت كمضيف:</p><div class="row2"><button class="btn ok" data-ctl="jok">أقبلها ✓</button><button class="btn no" data-ctl="jno">أرفضها ✗</button></div>`:''}</div>`;
}
/* آخر لحظة: اللي كاتب جواب وما ضغط أرسل، ينرسل عنه بدل ما يضيع */
let autoT=null;setInterval(()=>{const P=V.pub;if(!P||!P.tm||!P.tm.run||P.paused||P.hpause||myRole()!=='player')return;const l=VIEW.left();if(l>.8||l<=0||autoT===P.tm.end)return;autoT=P.tm.end;
  if($('.edbar'))return;const i=[...$$('#main input.tin')].find(x=>x.value.trim()&&x.offsetParent);const row=i&&i.closest('.sgrow');const b=row&&row.querySelector('button');if(b&&!b.disabled)b.click()},150);
let tI=null,lastBeep=-1;
function tickTimer(){clearInterval(tI);const up=()=>{const P=V.pub;const b=$('#tmrt'),c=$('#tmrc');if(!P||!P.tm||!b){return}const l=VIEW.left();const n=Math.ceil(l);b.textContent=n>=60?`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`:String(n);
  if(c){c.style.strokeDashoffset=String(119.4*(1-l/(P.tm.dur||1)))}const low=l<=5&&l>0;$('#tmr').classList.toggle('low',low);if(low&&n!==lastBeep&&P.tm.run&&!P.paused){lastBeep=n;SND.tick()}
  const jv=P.vote;if(jv){const h=$('.judge h3');if(h)h.textContent=`${GID==='taboo'?'تصويت على الاعتراض':'تصويت على الإجابة'} (${Math.max(0,Math.ceil((jv.end-R.now())/1000))})`}};up();tI=setInterval(up,200)}

/* ========== ضغطات عامة ========== */
let tapN=0;const endFresh=()=>render._end&&Date.now()-render._end<1200;
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-ctl]');if(c){SND.tap();const v=c.dataset.ctl;if(v==='menu'){openMenu();return}
    /* ضغطتين ورا بعض على زر التقدّم: الثانية ما تنحسب على الشاشة الجديدة */if(v==='next'){const n=Date.now();if(n-(tapN||0)<700)return;tapN=n}VIEW.ctl(v,c.dataset.x?JSON.parse(c.dataset.x):null);return}
  if(e.target.closest('[data-how]')){showHow(true);return}
  if(e.target.closest('[data-mute]')){SND.on=!SND.on;rerender();return}
  const jd=e.target.closest('[data-jd]');if(jd){const j=V.pub&&V.pub.judge;if(!j)return;VIEW.act({k:'judge',id:j.id,ok:jd.dataset.jd==='1'});jd.disabled=true;return}
  if(e.target.closest('[data-object]')){const j=V.pub&&V.pub.judge;if(j)VIEW.act({k:'object',id:j.id});return}
  const vt=e.target.closest('[data-vote]');if(vt){const j=V.pub&&V.pub.judge;if(j)VIEW.act({k:'vote',id:j.id,v:vt.dataset.vote==='1'?1:0});return}
  if(e.target.closest('[data-hidesec]')){hideSecrets=!hideSecrets;rerender();return}
  if(e.target.closest('[data-howok]')){showHow(false);return}
  {const ht=e.target.closest('[data-howtab]');if(ht){howTab=ht.dataset.howtab;showHow(true);TG.SND.tap();return}}
  if(e.target.closest('[data-menux]')){$('#menu').hidden=true;return}
  const ad=e.target.closest('[data-adj]');if(ad){const [t,d]=ad.dataset.adj.split(',');VIEW.ctl('adj',{t:+t,d:+d});SND.tap();return}
  if(e.target.closest('.hostbar [data-again],.hostbar [data-lobby]')&&endFresh())return;
  if(e.target.closest('[data-again]')){R.again&&R.again();return}
  if(e.target.closest('[data-lobby]')){R.backToLobby();return}
  {const sg=e.target.closest('[data-setgoal]');if(sg){TGV.ctl('setgoal',{v:sg.dataset.setgoal});$('#menu').hidden=true;return}}
  if(e.target.closest('[data-roomqr]')){try{R.showQR()}catch(_){}return}
  if(e.target.closest('[data-roompl]')){try{R.showPlayers()}catch(_){}return}{const q=e.target.closest('[data-quit]');if(q){if(q.dataset.armed){R.backToLobby()}else{q.dataset.armed='1';q.textContent='متأكد؟ اضغط مرة ثانية للإنهاء';setTimeout(()=>{if(q.isConnected){delete q.dataset.armed;q.textContent='إنهاء اللعبة والرجوع للغرفة';}},4000)}return}}
  if(e.target.closest('[data-orgjd]')){VIEW.ctl(e.target.closest('[data-orgjd]').dataset.orgjd);return}
});
/* خطوة التعديل اليدوي تناسب نقاط اللعبة */
const STEP=({tahadi:100,kahoot:100,feud:5})[GID]||1;
function openMenu(){const m=$('#menu');const P=V.pub||{};const solo=REG.soloOnly||(P.cfg&&P.cfg.mode==='solo');
  m.innerHTML=`<div class="sheet"><h3>تحكم المضيف</h3>${solo?'':`<p class="hint">تعديل النقاط يدويًا (ينحفظ في السجل)</p>${[0,1].map(t=>`<div class="adjr">${VIEW.teamChip(t,(P.score||{})[t])}<button class="ib" data-adj="${t},-${STEP}">−${STEP}</button><button class="ib" data-adj="${t},${STEP}">+${STEP}</button></div>`).join('')}`}
  ${(REG.set||[]).some(x=>x.k==='goal'&&(x.opts||[]).some(o=>o[0]==='agree'))?`<p class="hint">الهدف (يتغير عند الكل مباشرة)</p><div class="row2">${[['agree','🤝 اتفقوا'],['differ','🙅 اختلفوا']].map(([k,l])=>`<button class="btn ${(P.cfg&&P.cfg.goal||'agree')===k?'p':'s'}" data-setgoal="${k}">${l}</button>`).join('')}</div>`:''}<details><summary>السجل</summary><ol class="log">${(P.log||[]).slice().reverse().map(l=>`<li>${esc(l.t)}</li>`).join('')||'<li>فاضي</li>'}</ol></details>
  <button class="btn s" data-roomqr>📱 باركود الغرفة لدخول لاعب جديد</button><button class="btn s" data-roompl>👥 اللاعبين (استبعاد لاعب)</button><button class="btn no" data-quit>إنهاء اللعبة والرجوع للغرفة</button><button class="btn s" data-menux>إغلاق</button></div>`;m.hidden=false}
let howTab=null,howMode=null,needHow=false;
/* العد التنازلي لبداية اللعبة: يقفل الشرح والقائمة عند الكل ويعرض 3-2-1 */
function goCount(at){const h=$('#how');if(h&&!h.hidden)showHow(false);const m=$('#menu');if(m)m.hidden=true;document.querySelectorAll('.tgsheet,.sheetov').forEach(x=>x.hidden=true);
  let o=document.getElementById('gocd');if(!o){o=document.createElement('div');o.id='gocd';document.body.appendChild(o)}o.hidden=false;let last=null;
  const tick=()=>{const left=(at-R.now())/1000;if(left<=-0.6){o.hidden=true;return}const n=left>0?Math.ceil(left):0;if(n!==last){last=n;o.innerHTML=`<div class="gocard"><small>${esc(REG.name)}</small><b class="${n?'':'go'}">${n||'يلا!'}</b><span>${n?'استعدوا…':''}</span></div>`;try{n?SND.tap():SND.ok()}catch(e){}vib(n?40:120)}requestAnimationFrame(tick)};tick()}
function showHow(on){const h=$('#how');if(!on){h.hidden=true;try{sessionStorage.setItem('tg_how_'+GID+'_'+GS,'1')}catch(e){}return}
  /* شرح لكل وضع: كل واحد لحاله / فريقين / الكل فريق واحد */
  const ms=(REG.set||[]).find(x=>x.k==='mode');const X={solo:REG.howS,teams:REG.howT,coop:REG.howC,...(REG.howM||{})};const LB={solo:'👤 كل واحد لحاله',teams:'👥 فريقين',coop:'🤝 الكل فريق واحد'};if(REG.howM&&ms)ms.opts.forEach(o=>{if(!LB[o[0]])LB[o[0]]=o[1]});
  const modes=ms?ms.opts.map(o=>o[0]).filter(k=>X[k]&&X[k].length):[];const pm=VIEW.pub&&VIEW.pub.cfg&&VIEW.pub.cfg.mode;
  let cur=howTab&&modes.includes(howTab)?howTab:(modes.includes(pm)?pm:(ms&&modes.includes(ms.d)?ms.d:modes[0]));
  const tabs=modes.length>1&&!modes.includes(pm)?`<div class="htabs">${modes.map(k=>`<button class="htab ${k===cur?'on':''}" data-howtab="${k}">${LB[k]}${k===pm?'<small>وضعكم الحين</small>':''}</button>`).join('')}</div>`:'';
  const gl=VIEW.pub&&VIEW.pub.cfg&&VIEW.pub.cfg.goal;const gfix=x=>gl&&/^قبل اللعبة تختارون الهدف/.test(x)?'🎯 الهدف بهاللعبة: '+(gl==='differ'?'🙅 اختلفوا (تبي ينفرد جوابك)':'🤝 اتفقوا (تبون تتطابق إجاباتكم)')+'، والمضيف يقدر يغيّره من القائمة':x;const gx=x=>!gl||!/^(🤝 اتفقوا|🙅 اختلفوا)/.test(x)||(gl==='differ'?/^🙅/.test(x):/^🤝/.test(x));
  const CF=(VIEW.pub&&VIEW.pub.cfg)||{};const kx=x=>!(String(CF.gold)==='0'&&/سؤال الذهب/.test(x))&&!(String(CF.dbl)==='0'&&/الجولة الدبل/.test(x));const ex=((cur&&X[cur])||[]).filter(gx).filter(kx);
  h.innerHTML=`<div class="sheet"><div class="hic">${window.TG_ART?`<div class="hart">${window.TG_ART}</div>`:(REG.icon||'')}</div><h3>طريقة اللعب: ${esc(REG.name)}</h3>${cur?`<p class="howm">${LB[cur]}</p>`:''}${tabs}<ol>${(REG.how||[]).filter(gx).filter(kx).flatMap((x,i)=>i?[x]:[x,...ex.filter(y=>!/تعادل/.test(y))]).concat(ex.filter(x=>/تعادل/.test(x))).map(gfix).map(x=>`<li>${esc(x)}</li>`).join('')}</ol><button class="btn p" data-howok>فهمنا 👍</button></div>`;h.hidden=false}

/* ========== التشغيل ========== */
function confetti(){try{const C=['#ff4d6d','#ffd43b','#51cf66','#339af0','#cc5de8','#ff922b'];const box=document.createElement('div');box.className='cfx';
  for(let i=0;i<70;i++){const d=document.createElement('i');d.style.cssText=`left:${Math.random()*100}%;background:${C[i%C.length]};animation-delay:${Math.random()*.6}s;animation-duration:${2+Math.random()*1.6}s;transform:rotate(${Math.random()*360}deg);width:${6+Math.random()*7}px;height:${8+Math.random()*10}px`;box.appendChild(d)}
  document.body.appendChild(box);setTimeout(()=>box.remove(),4200)}catch(e){}}
function tgToast(m){let t=document.getElementById('tgtoast');if(!t){t=document.createElement('div');t.id='tgtoast';t.style.cssText='pointer-events:none;position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:99;background:#1d1a22;color:#fff;font-weight:700;padding:10px 18px;border-radius:12px;max-width:86vw;text-align:center;transition:opacity .2s';document.body.appendChild(t)}t.textContent=m;t.style.opacity=1;clearTimeout(t._h);t._h=setTimeout(()=>t.style.opacity=0,2200)}
window.TG={ED:EDX,
  register(g){G=g;boot()},
  ctx,VIEW,AR,SND,num:parseNum,toast:tgToast
};
let booted=false;
function boot(){if(booted||!R)return;booted=true;
  document.documentElement.classList.add('tg');
  /* صفحة الشرح تنتظر إعدادات اللعبة عشان تفتح على الوضع اللي اختاره المضيف مباشرة */
  try{needHow=!sessionStorage.getItem('tg_how_'+GID+'_'+GS)}catch(e){needHow=true}if(needHow)setTimeout(()=>{if(needHow){needHow=false;showHow(true)}},2500);
  R.sub('pub',v=>{v=dec(v);const was=V.pub;V.pub=v;if(needHow&&v&&v.cfg){needHow=false;if(!v.go&&['ready','pick',undefined].includes(v.phase))showHow(true);else try{sessionStorage.setItem('tg_how_'+GID+'_'+GS,'1')}catch(e){}}if(v&&v.go&&!(was&&was.go))goCount(v.go.at);if(was&&was.cfg&&v&&v.cfg&&v.cfg.goal&&was.cfg.goal&&v.cfg.goal!==was.cfg.goal){howTab=null;showHow(true);tgToast(v.cfg.goal==='differ'?'الهدف صار: 🙅 اختلفوا':'الهدف صار: 🤝 اتفقوا')}if(v&&v.phase==='end'&&(!was||was.phase!=='end')){SND.win();vib(200);if(was)confetti()}try{const hw=document.getElementById('how');if(hw&&!hw.hidden&&howTab==null&&v&&v.cfg&&v.cfg.mode&&v.cfg.mode!==howMode){howMode=v.cfg.mode;showHow(true)}}catch(e){}rerender()});
  const sp=(force)=>{const t=VIEW.myT;if(sp.t===t&&!force)return;if(sp.u1)sp.u1();if(sp.u2)sp.u2();if(sp.t!==t)sp.n=0;sp.t=t;const retry=()=>{if(sp.t===t&&(sp.n=(sp.n||0)+1)<=5)setTimeout(()=>{if(sp.t===t)sp(true)},1200*sp.n)};if(t>=0){sp.u1=R.sub('team/'+t,v=>{V.team=dec(v);rerender()},retry);sp.u2=R.sub('sug/'+t,v=>{V.sug=v||{};rerender()},retry)}else{V.team=null;V.sug=null}};
  sp();R.onMembers(()=>{sp();rerender();/* لاعب طلع أو انقطع: بعد 8 ثواني (عشان قفلة الشاشة السريعة) نشوف هل دوره لازم ينتقل */if(IS_ENGINE()&&G.onDrop)setTimeout(()=>{const E=ENG.E;if(!E||!E.pub||E.pub.phase==='end')return;try{if(G.onDrop(E,ctx))flush()}catch(e){console.error(e)}},8000)});
  R.sub('priv/'+ME,v=>{V.priv=dec(v);rerender()});
  R.onMeta(()=>{if(IS_ENGINE()&&!ENG.started)startEngine();else if(IS_ENGINE()&&ENG.E)applySwaps();rerender()});
  if(IS_ENGINE())startEngine();
  rerender();
}
})();
