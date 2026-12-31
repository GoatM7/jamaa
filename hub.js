import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,signInAnonymously,onAuthStateChanged,GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getDatabase,ref,get,set,update,remove,onValue,onDisconnect,serverTimestamp,runTransaction} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';
import {firebaseConfig} from './firebase-config.js?v=1798723734';

const AS=(new URLSearchParams(location.search).get('as')||'').replace(/\W/g,'').slice(0,8);
const app=AS?initializeApp(firebaseConfig,'t_'+AS):initializeApp(firebaseConfig),auth=getAuth(app),db=getDatabase(app);
const $=s=>document.querySelector(s);
const digits=s=>String(s||'').replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/[\u06F0-\u06F9]/g,d=>d.charCodeAt(0)-0x6F0).replace(/\D/g,'');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PCOL=['#4b3fd9','#10bfa4','#ff5f45','#8b5cf6','#f59e0b','#0ea5e9','#e2489f','#16a34a','#ef4444','#6366f1','#14b8a6','#a855f7','#d97706','#0891b2','#be185d','#65a30d'];
const LSK='jamaa_room'+(AS?'_'+AS:'');
const lsGet=()=>{try{return JSON.parse(localStorage.getItem(LSK)||'null')}catch(e){return null}};
const lsSet=v=>{try{localStorage.setItem(LSK,JSON.stringify(v))}catch(e){}};
const GAMES=window.__GAMES||[];

let uid=null,code=null,meta=null,members={},pubV=null,privV=null,offset=0,connected=false;
let unsubs=[],gameSubs=new Set(),actCbs=new Set(),curGame=null,curGs=null,curMode=null;
const R=p=>ref(db,'rooms/'+code+(p?'/'+p:''));
const clean=o=>o==null?null:JSON.parse(JSON.stringify(o));

/* نافذة الباركود واللاعبين لازم تكون برا القائمة، وإلا تطلع ورا اللعبة وما يشوفها المضيف */
{const q=$('#qr');if(q)document.body.appendChild(q)}

/* واجهة */
let tT=null;
function toast(t){const e=$('#toast2');e.textContent=t;e.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>e.classList.remove('on'),2600)}
function confirmBox(title,sub,ok,cb){const c=$('#cf');c.innerHTML=`<div class="box"><h3 style="justify-content:center">${esc(title)}</h3>${sub?`<p>${esc(sub)}</p>`:''}<button class="b1" type="button" data-ok>${esc(ok)}</button><button class="b3" type="button" data-no>إلغاء</button></div>`;c.hidden=false;c.onclick=e=>{if(e.target.closest('[data-ok]')){c.hidden=true;cb()}else if(e.target.closest('[data-no]')||e.target===c)c.hidden=true}}
function pane(id){['s-start','s-lobby'].forEach(p=>$('#'+p).hidden=p!==id);$('.sub').textContent=id==='s-lobby'?'الغرفة جاهزة':'العبوا مع بعض، كل واحد من جواله'}
function setErr(t){$('#err').textContent=t||''}
function busy(b){['#mk','#jn'].forEach(s=>$(s).disabled=b)}

/* حالة الغرفة */
const isHost=()=>!!(meta&&meta.host===uid);
const hostPlays=()=>!meta||meta.hp!==false;
function playerList(){
  return Object.entries(members).filter(([u,m])=>m&&m.name&&m.role!=='screen'&&!(m.was&&members[m.was])&&(hostPlays()||u!==(meta&&meta.host))).sort((a,b)=>(a[1].j||0)-(b[1].j||0)).map(([u,m])=>({uid:u,name:m.name,c:m.c||0,off:m.on===false}));
}
window.__room={
  showQR:()=>showQR(),
  showPlayers:()=>showPlayers(),
  get me(){return uid},
  get code(){return code},
  ns:AS,
  _dbg:()=>({pubV,privV,meta,uid,code,curGame,gs:gameSubs.size}),
  hostPlays,
  players:playerList,
  now:()=>Date.now()+offset,
  toast,
  sendPriv:(u,m)=>set(R('priv/'+u),clean(m)).catch(e=>console.warn('priv',e)),
  clearPrivs:()=>set(R('priv'),null).catch(()=>{}),
  act:o=>set(R('act/'+uid),{...clean(o),_n:Date.now()+Math.random(),_ts:serverTimestamp()}).catch(e=>{console.warn(e);toast('ما وصل اختيارك، تأكد من النت')}),
  setPub:o=>set(R('pub'),o==null?null:clean({...o,_t:Date.now()+offset})).catch(e=>console.warn('pub',e)),
  onPub:f=>{const s={t:'pub',f};gameSubs.add(s);setTimeout(()=>f(pubV),0);return()=>gameSubs.delete(s)},
  onPriv:f=>{const s={t:'priv',f};gameSubs.add(s);setTimeout(()=>{if(privV)f(privV)},0);return()=>gameSubs.delete(s)},
  onPlayers:f=>{const s={t:'pl',f};gameSubs.add(s);return()=>gameSubs.delete(s)},
  onAct:f=>{const s={f,seen:{}};actCbs.add(s);gameSubs.add({t:'act',s});setTimeout(()=>replayActs(s),0);return()=>actCbs.delete(s)},
  backToLobby,
  /* الألعاب الأربع: "غيّر الفرق أو الإعدادات" ترجع لنفس شاشة الإعدادات */
  reopen:id=>{if(!isHost())return;const tr=tourOn();backToLobby().then(()=>{if(!tr)openSettings(gById(id))})},
  setTeams:m=>{const up={};Object.entries(m).forEach(([u,t])=>{if(members[u]&&mt(members[u])!==t)up['members/'+u+'/t']=String(t)});if(Object.keys(up).length)update(R(),up).catch(()=>{})},
  teamName:t=>tInfo(t).n,
  meta:()=>meta||{},
  members:()=>members||{},
  onMeta:f=>{const s={t:'meta',f};gameSubs.add(s);return()=>gameSubs.delete(s)},
  onMembers:f=>{const s={t:'mem',f};gameSubs.add(s);return()=>gameSubs.delete(s)},
  sub:(p,f,oe)=>{if(!code)return()=>{};const u=onValue(R(p),x=>{try{f(x.val())}catch(e){console.error(e)}},e=>{console.warn('sub',p,e&&e.code);try{oe&&oe(e)}catch(_){}});tgSubs.add(u);return()=>{u();tgSubs.delete(u)}},
  put:(p,v)=>{if(!code)return Promise.resolve();return set(R(p),v==null?null:(v&&v['.sv']?v:keepTS(v))).catch(e=>console.warn('put',p,e&&e.code))},
  get:async p=>{try{return (await get(R(p))).val()}catch(e){console.warn('get',p,e&&e.code);return null}},
  TS:serverTimestamp(),
  again:()=>again(),
  report:o=>{if(isHost()){JX.addReport({...o,by:(members[uid]||{}).name||''});return Promise.resolve()}return set(R('members/'+uid+'/rp/'+Math.random().toString(36).slice(2,9)),clean(o))},
  addSession:o=>runTransaction(R('meta/session'),cur=>(cur||[]).concat([{...clean(o),at:Date.now()+offset}]).slice(-60)).catch(e=>console.warn('sess',e))
};
let tgSubs=new Set();
/* يحذف undefined ويحافظ على وقت السيرفر */
function keepTS(v){return JSON.parse(JSON.stringify(v))}
window.__hub={home:()=>{if(isHost())confirmBox('ترجعون للغرفة؟','اللعبة تتسكّر عند الكل','إيه، رجعنا',backToLobby);else toast('المضيف هو اللي يرجّع الكل للغرفة')},games:GAMES};
const emit=(t,v)=>gameSubs.forEach(s=>{if(s.t===t)try{s.f(v)}catch(e){console.error(e)}});
let actsV={};
function replayActs(s){Object.entries(actsV).forEach(([u,a])=>fireAct(s,u,a))}
function fireAct(s,u,a){if(!a||u===uid)return;const k=String(a._n);if(s.seen[u]===k)return;s.seen[u]=k;const o={...a};delete o._n;try{s.f(u,o)}catch(e){console.error(e)}}

/* الدخول */
onValue(ref(db,'.info/serverTimeOffset'),s=>{offset=s.val()||0});
onValue(ref(db,'.info/connected'),s=>{connected=!!s.val();if(connected&&code&&uid&&members[uid])markOnline()});
function markOnline(){const r=R('members/'+uid+'/on');onDisconnect(r).set(false);set(r,true).catch(()=>{})}

/* إنشاء الغرف للمالك بس (حساب قوقل)، والقواعد في Firebase نفسها تمنع غيره. الباقين يدخلون بالكود أو الباركود */
const isOwner=()=>!!(window.top&&window.top.__mockSet)||!!(auth.currentUser&&!auth.currentUser.isAnonymous);
const OWNQ=/[?&#]owner\b/.test(location.search+location.hash);
function ownerUI(){const o=isOwner();const mk=$('#mk'),or=$('#orrow'),ob=$('#ownin');if(mk)mk.hidden=!o;if(or)or.hidden=!o;if(ob)ob.hidden=o||!OWNQ;const ol=$('#ownl');if(ol)ol.hidden=o||OWNQ||scrMode();const sm=$('#homesm');if(sm)sm.textContent=o?'سوّ غرفة وشارك الكود أو الباركود، والباقين يدخلونه من جوالاتهم':'اطلب كود الغرفة أو الباركود من المضيف وادخل من جوالك'}
async function ownerIn(){try{const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});try{await signInWithPopup(auth,p)}catch(e){if(e&&/popup|cancel|block/i.test(e.code||'')&&!/closed-by-user|cancelled/.test(e.code||''))return signInWithRedirect(auth,p);throw e}uid=auth.currentUser.uid;ownerUI();toast('✅ أهلًا، تقدر تسوي غرف الحين')}catch(e){console.error(e);if(!/closed-by-user|cancelled/.test((e&&e.code)||''))setErr('ما ضبط الدخول، جرّب مرة ثانية')}}
try{getRedirectResult(auth).then(r=>{if(r&&r.user){uid=r.user.uid;ownerUI()}}).catch(()=>{})}catch(e){}
async function ensureAuth(){if(auth.authStateReady)await auth.authStateReady();if(auth.currentUser){uid=auth.currentUser.uid;return uid}const c=await signInAnonymously(auth);uid=c.user.uid;return uid}

const scrMode=()=>$('#scrb')&&$('#scrb').getAttribute('aria-pressed')==='true';
function cleanName(){if(scrMode())return '📺 الشاشة';return ($('#nm').value||'').trim().replace(/\s+/g,' ').slice(0,16)}
async function createRoom(){
  const name=cleanName();if(!name){setErr('اكتب اسمك أول');$('#nm').focus();return}
  if(auth.authStateReady)await auth.authStateReady();if(!isOwner()){setErr('إنشاء الغرف للمضيف بس، اطلب منه الكود');ownerUI();return}
  setErr('');busy(true);
  try{
    await ensureAuth();
    const prev=lsGet();
    if(prev&&prev.code&&prev.host){try{const pm=(await get(ref(db,'rooms/'+prev.code+'/meta'))).val();if(pm&&pm.host===uid)await remove(ref(db,'rooms/'+prev.code))}catch(e){}}
    let made=null,lastE=null;
    for(let t=0;t<12&&!made;t++){
      const c=String(1000+Math.floor(Math.random()*9000));
      const res=await runTransaction(ref(db,'rooms/'+c+'/meta'),cur=>{if(cur&&cur.ts&&Date.now()+offset-cur.ts<12*3600e3&&cur.host!==uid)return;return {host:uid,hp:true,ts:Date.now()+offset,game:null,gs:0}}).catch(e=>{lastE=e;return null});
      if(res&&res.committed)made=c;else if(/PERMISSION|permission/.test(String(lastE&&(lastE.code||lastE.message))))break;
    }
    if(!made)throw lastE||new Error('nocode');
    code=made;
    await update(R(),{members:null,pub:null,priv:null,act:null});
    await set(R('members/'+uid),{name,c:0,j:serverTimestamp(),on:true});
    set(ref(db,'idx/'+code),Date.now()+offset).catch(()=>{});sweep();
    lsSet({code,name,host:true});enterRoom();
  }catch(e){console.error(e);if(/PERMISSION|permission/.test(String(e&&(e.code||e.message)))&&$('#ownl'))$('#ownl').hidden=false;setErr(/PERMISSION|permission/.test(String(e&&(e.code||e.message)))?'هذا الحساب ما له صلاحية يسوي غرف. ادخل بحساب صاحب الموقع':'ما قدرنا نسوي الغرفة، تأكد من النت وجرّب مرة ثانية')}
  busy(false);
}
async function joinRoom(c,name,silent){
  c=digits(c);name=name||cleanName();
  if(!silent){if(!name){setErr('اكتب اسمك أول');$('#nm').focus();return false}if(c.length!==4){setErr('الكود 4 أرقام');$('#cd').focus();return false}}
  setErr('');busy(true);
  try{
    await ensureAuth();
    const m=(await get(ref(db,'rooms/'+c+'/meta'))).val();
    if(!m||!m.host){if(!silent)setErr('ما فيه غرفة بهالكود');busy(false);return false}
    const ms=(await get(ref(db,'rooms/'+c+'/members'))).val()||{};
    if(scrMode()){let k=1;while(Object.entries(ms).some(([u,x])=>u!==uid&&x&&x.name===name)){k++;name='📺 الشاشة '+k}}
    const twin=Object.entries(ms).find(([u,x])=>u!==uid&&x&&x.name===name&&x.role!=='screen');
    if(twin&&twin[1].on!==false&&!ms[uid]){if(!silent)setErr('فيه أحد بنفس الاسم داخل الغرفة الحين، غيّر اسمك شوي');busy(false);return false}
    code=c;
    if(twin&&!ms[uid]){/* رجوع من جوال ثاني: ياخذ مكانه ونقاطه */
      const [ou,om]=twin;const mm={name,c:om.c||0,j:om.j||serverTimestamp(),on:true,was:ou};if(om.t!=null)mm.t=om.t;
      await set(R('members/'+uid),mm);
      if(m.host===ou){const up={host:uid,swaps:(m.swaps||[]).concat([[ou,uid]])};if(!m.engine||m.engine===ou)up.engine=uid;await update(R('meta'),up)}
    }
    else if(ms[uid]){await update(R('members/'+uid),{name,on:true})}
    else{const usedC=Object.values(ms).map(x=>x&&x.c);let col=0;while(usedC.includes(col))col++;const mm={name,c:col,j:serverTimestamp(),on:true};if(scrMode())mm.role='screen';await set(R('members/'+uid),mm)}
    lsSet({code,name,host:m.host===uid||(twin&&m.host===twin[0]),scr:scrMode()||undefined});enterRoom();busy(false);return true;
  }catch(e){console.error(e);if(!silent)setErr('ما قدرنا ندخل، تأكد من النت والكود');busy(false);return false}
}

/* شخصية اللاعب: تنحفظ في الجوال وتروح مع اسمه للغرفة */
const AVK='jm_av'+(AS||'');
const myAv=()=>{let a=JX.ls.get(AVK,null);if(!JX.ok(a)){a=JX.rnd();JX.ls.set(AVK,a)}return a};
function drawAv(){const b=$('#avb');if(b)b.innerHTML=JX.face(myAv())}
function changeAv(){JX.pick(myAv(),'شخصيتك في كل الألعاب',a=>{JX.ls.set(AVK,a);drawAv();if(code&&members[uid]&&!isScreen())update(R('members/'+uid),{a}).catch(()=>toast('ما انحفظت، جرّب مرة ثانية'))})}
drawAv();$('#avb')&&$('#avb').addEventListener('click',changeAv);
$('#pl').addEventListener('click',e=>{if(e.target.closest('.pc.me')&&!e.target.closest('button'))changeAv()});
/* البلاغات تتجمع عند المضيف */
function takeReports(){if(!isHost())return;Object.values(members).forEach(m=>{if(m&&m.rp)Object.values(m.rp).forEach(r=>{if(r&&r.k&&r.q)JX.addReport({...r,k:r.k+'|'+m.name,by:m.name})})});drawRep()}
function drawRep(){const b=$('#repb');if(!b)return;const n=JX.reports().length;b.hidden=!isHost()||!n;b.textContent='🚩 بلاغات الأسئلة ('+n+')'}
$('#repb').addEventListener('click',JX.openReports);window.addEventListener('jxrep',drawRep);
{const hd=document.querySelector('#hub .head');if(hd){hd.appendChild(JX.themeBtn());hd.appendChild(JX.sizeBtn());JX.apply()}}
function enterRoom(){
  unsubs.forEach(f=>f());unsubs=[];
  history.replaceState(null,'',location.pathname+'?r='+code+(AS?'&as='+AS:''));
  $('#code').textContent=code;pane('s-lobby');markOnline();keepAwake();
  unsubs.push(onValue(R('meta'),s=>{const m=s.val();const was=meta;meta=m;if(!m){kicked('الغرفة انقفلت');return}onMeta(was)}));
  unsubs.push(onValue(R('members'),s=>{const _pm=members;members=s.val()||{};try{leaveWatch(_pm,members)}catch(e){}if(code&&uid&&!members[uid]&&meta){kicked('طلعت من الغرفة');return}takeReports();handleSwaps();renderLobby();emit('pl',playerList());emit('mem',members);checkHost()}));
  unsubs.push(onValue(R('pub'),s=>{pubV=s.val();emit('pub',pubV)}));
  if(!(lsGet()||{}).scr)update(R('members/'+uid),{a:myAv()}).catch(()=>{});
  unsubs.push(onValue(R('priv/'+uid),s=>{privV=s.val();emit('priv',privV)}));
}
let actUnsub=null;
function watchActs(on){
  if(on&&!actUnsub){actUnsub=onValue(R('act'),s=>{actsV=s.val()||{};actCbs.forEach(cb=>Object.entries(actsV).forEach(([u,a])=>fireAct(cb,u,a)))},()=>{});}
  if(!on&&actUnsub){actUnsub();actUnsub=null;actsV={}}
}
function kicked(t){leaveLocal();toast(t)}
function leaveLocal(){unsubs.forEach(f=>f());unsubs=[];watchActs(false);closeGame();code=null;meta=null;members={};const p=lsGet();if(p)lsSet({name:p.name});history.replaceState(null,'',location.pathname+(AS?'?as='+AS:''));pane('s-start');$('#hostoff').hidden=true}
function leaveRoom(){
  confirmBox(isHost()?'تقفل الغرفة؟':'تطلع من الغرفة؟',isHost()?'الغرفة بتنقفل عند الكل':'تقدر ترجع بنفس الكود',isHost()?'إيه، اقفلها':'إيه، اطلع',async()=>{
    try{if(isHost()){await remove(R());remove(ref(db,'idx/'+code)).catch(()=>{})}else await remove(R('members/'+uid))}catch(e){}
    leaveLocal();
  });
}

function onMeta(was){
  watchActs(isHost());takeReports();
  $('#hostopts').hidden=!isHost();$('#custbox').hidden=!isHost();custMeta();$('#pickbox').hidden=isScreen();$('#waitbox').hidden=isHost();$('#pickbox').classList.toggle('ro',!isHost());$('#picktt').textContent=isHost()?'اختر اللعبة، وتفتح عند الكل':'الألعاب (المضيف يختار، وتفتح عندك لحالها)';
  $('#hp').setAttribute('aria-pressed',String(hostPlays()));
  const p=lsGet();if(p)lsSet({...p,host:isHost()});
  if(isHost())try{JX.hallSync(meta.session)}catch(e){}
  $('#hallb').hidden=!isHost()||!JX.hall().length;
  renderLobby();checkHost();
  emit('meta',meta);
  const g=meta.game||null,gs=meta.gs||0;
  if(g&&(g!==curGame||gs!==curGs||curMode!==(isHost()?'host':'player')))openGame(g,gs);
  else if(!g&&curGame)closeGame();
}
function renderLobby(){
  if(!meta)return;const scrs=Object.entries(members).filter(([u,m])=>m&&m.role==='screen');const pl=Object.entries(members).filter(([u,m])=>m&&m.name&&m.role!=='screen').sort((a,b)=>(a[1].j||0)-(b[1].j||0));
  $('#pn').textContent=`(${pl.length})`+(scrs.length?` + 📺 ${scrs.some(([u,m])=>m.on!==false)?'شاشة عرض متصلة':'شاشة عرض (غير متصلة)'}`:'');
  $('#pl').innerHTML=pl.map(([u,m])=>`<span class="pc ${m.on===false?'off':''} ${u===uid?'me':''}">${JX.ok(m.a)?JX.face(m.a):JX.av(m.name)}${esc(m.name)}${u===uid?' <span aria-hidden="true" style="opacity:.55">✎</span>':''}${u===meta.host?`<span class="cr">المضيف${meta.hp===false?' (يدير بس)':''}</span>`:''}${m.on===false?'<span class="wt">غير متصل</span>':''}${isHost()&&u!==uid&&m.on!==false?`<button class="mh" type="button" data-mkhost="${u}" aria-label="خله المضيف">👑 مضيف</button>`:''}${isHost()&&u!==uid?`<button class="kx" type="button" data-kick="${u}" aria-label="إخراج ${esc(m.name)}">×</button>`:''}</span>`).join('');
  renderTeams();renderTgList();renderFlt();renderSession();renderTour();$('#scrlob').hidden=!isScreen();$('#tgbox').hidden=isScreen();
  $('#waitt').textContent=members[meta.host]?`${members[meta.host].name} يختار اللعبة…`:'المضيف يختار اللعبة…';
}
/* تبديل لاعب رجع من جوال ثاني: المضيف يسجّل التبديل، والمحرك ينقل نقاطه، وبعدها يُحذف الحساب القديم */
const swapBusy=new Set();
function handleSwaps(){
  if(!meta||!isHost())return;
  Object.entries(members).forEach(([u,m])=>{
    if(!m||!m.was)return;const from=m.was;const key=from+'>'+u;if(swapBusy.has(key))return;swapBusy.add(key);
    (async()=>{try{
      const sw=meta.swaps||[];if(members[from]&&!sw.some(x=>x[0]===from&&x[1]===u))await update(R('meta'),{swaps:sw.concat([[from,u]]).slice(-40)});
      await new Promise(r=>setTimeout(r,1800));
      try{const pv=(await get(R('priv/'+from))).val();if(pv!=null){let cur=null;try{cur=(await get(R('priv/'+u))).val()}catch(e){}if(cur==null)await set(R('priv/'+u),pv)}}catch(e){console.warn('priv copy',e)}
      await update(R(),{['members/'+from]:null,['members/'+u+'/was']:null,['act/'+from]:null,['priv/'+from]:null});
      toast(m.name+' رجع للعبة ✓');
    }catch(e){console.warn('swap',e);swapBusy.delete(key)}})();
  });
}
let hoT=null;
function checkHost(){
  clearTimeout(hoT);if(!meta||isHost()){$('#hostoff').hidden=true;return}
  const h=members[meta.host];const off=!h||h.on===false;
  if(!off){$('#hostoff').hidden=true;return}
  hoT=setTimeout(()=>{const h2=members[meta&&meta.host];if(meta&&!isHost()&&(!h2||h2.on===false))$('#hostoff').hidden=false},20000);
}
async function claimHost(){
  try{
    /* إذا اللعبة شغالة على الشاشة، تكمل وينتقل التحكم بس */
    const eng=meta.engine;if(meta.game&&eng&&eng!==meta.host&&members[eng]&&members[eng].on!==false){await update(R('meta'),{host:uid,hp:true});$('#hostoff').hidden=true;toast('صرت المضيف');return}
    await update(R('meta'),{host:uid,hp:true,game:null,engine:null,gs:(meta.gs||0)+1});await update(R(),{pub:null,priv:null,act:null,team:null,sug:null,eng:null});$('#hostoff').hidden=true;toast('صرت المضيف')}
  catch(e){console.error(e);toast('ما قدرنا، يمكن المضيف رجع')}
}

/* اللعبة */
const stage=$('#stage'),frame=$('#frame'),hub=$('#hub');
function openGame(id,gs){
  const tg=TGR().find(x=>x.id===id);const g=tg?{file:'games/tg/team.html',bg:'#faf8ff'}:GAMES.find(x=>x.id===id);if(!g)return;
  tgSubs.forEach(u=>u());tgSubs=new Set();gameSubs=new Set();actCbs=new Set();
  curGame=id;curGs=gs;curMode=isHost()?'host':'player';
  const tv=!tg&&isScreen();
  frame.src=g.file+(tg?'?g='+id+'&':'?')+'net='+curMode+'&gs='+gs+(tv?'&tv=1':'')+(AS?'&as='+AS:'')+'&v=1798723734';stage.style.background=g.bg;stage.classList.add('on');hub.classList.add('off');tvFit(tv);
}
/* شاشة العرض للألعاب الأربع الأصلية: نفس الصفحة العامة اللي تطلع في كل الجوالات (بدون أي دور أو كلمة سرية)، مكبّرة على قد الشاشة */
let tvT=null;function tvFit(on){clearInterval(tvT);tvT=null;if(!on){JX.frameZ(1);JX.sizeApply();return}let key='',k=1;
  const go=()=>{const kk=(pubV&&pubV.v)+'|'+String(pubV&&pubV.html||'').length;if(kk!==key){key=kk;k=1}const z=Math.max(1,Math.min(innerHeight/780,innerWidth/420));JX.frameZ(z*k,1);
    try{const d=frame.contentDocument,v=[...d.querySelectorAll('.view')].find(x=>x.offsetHeight&&!x.closest('[hidden]'));if(!v)return;let e=v,r=1;while(e&&e!==d.documentElement){if(e.clientHeight)r=Math.max(r,e.scrollHeight/e.clientHeight);e=e.parentElement}if(r>1.02&&k>.55){k=Math.max(.55,k/r);JX.frameZ(z*k,1)}}catch(e){}};go();tvT=setInterval(go,600)}
/* تحديث تلقائي: إذا نزل تحديث جديد يتطبق بنفسه في لحظة آمنة (بين الجولات أو في الغرفة) بدون ما تطلعون */
const JV=window.__JV||'';let upPend=null,upBusy=false;
async function chkUp(){if(!JV||upPend)return;try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});const j=await r.json();if(j&&j.v&&j.v!==JV)upPend=j.v}catch(e){}}
function upSafe(){const a=document.activeElement;if(a&&/INPUT|TEXTAREA/.test(a.tagName)&&a.value)return false;if(!curGame)return true;
  if(!TGR().some(x=>x.id===curGame))return oldSafe(curGame);
  try{const w=frame.contentWindow,P=w.TGV&&w.TGV.pub;if(!P)return true;const fa=w.document.activeElement;if(fa&&/INPUT|TEXTAREA/.test(fa.tagName)&&fa.value)return false;
    return ['ready','rev','board','end','turnEnd','tbready','pick'].includes(P.phase)&&!P.judge&&!P.vote}catch(e){return false}}
/* الألعاب الأربع الأصلية: التحديث يتطبق بين الجولات (لوحة النقاط أو النهاية)، لأن كل شي محفوظ وقتها */
function oldSafe(id){const v=pubV&&pubV.v;
  if(id==='bara')return ['board','win','_idle'].includes(v);
  if(id==='mathalha'||id==='shifra')return ['board','win','_idle'].includes(v);
  if(id==='mafia'){try{const M=frame.contentWindow.__mafia;if(isHost()&&M&&M.S){const g=M.S.g;if(!g||!g.active)return true;return g.phase==='over'||(g.phase==='day'&&!(g.timer&&g.timer.run))}}catch(e){}
    return v==='_idle'||(v==='app'&&!pubV.night&&!(pubV.tm&&pubV.tm.run))}
  return false}
async function applyUp(){if(!upPend||upBusy||!upSafe())return;
  let tries={};try{tries=JSON.parse(sessionStorage.getItem('jm_up')||'{}')}catch(e){}const t=tries[upPend]||{n:0,at:0};
  if(t.n>=2&&Date.now()-t.at<600000)return;/* ما نعيد التحميل أكثر من مرتين لنفس التحديث */
  upBusy=true;
  /* نتأكد إن الصفحة الجديدة وصلت فعلًا (الخوادم أحيانًا تتأخر) قبل ما نعيد التحميل */
  let fresh=false;try{const tx=await (await fetch(location.pathname+location.search,{cache:'reload'})).text();fresh=tx.includes('__JV="'+upPend+'"')}catch(e){}
  if(!fresh){upBusy=false;return}
  tries[upPend]={n:t.n+1,at:Date.now()};try{sessionStorage.setItem('jm_up',JSON.stringify(tries))}catch(e){}
  toast('🔄 نزّلنا تحديث جديد… لحظات');setTimeout(()=>location.reload(),700)}
/* أول ما تفتح الصفحة (أو تحدّثها) نتأكد فورًا: لو المتصفح جاب نسخة قديمة من الذاكرة، نجيب الجديدة على طول */
chkUp().then(applyUp);setInterval(chkUp,30000);setInterval(applyUp,3000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)chkUp()});
function closeGame(){
  tgSubs.forEach(u=>u());tgSubs=new Set();tvFit(false);
  gameSubs=new Set();actCbs=new Set();curGame=null;curGs=null;curMode=null;
  hub.classList.remove('off');stage.classList.remove('on');setTimeout(()=>{if(!curGame)frame.removeAttribute('src')},60);
}
/* 3 أو 4 فرق: التقسيم داخل اللعبة */
const manyT=(g,c)=>+c.nt>2&&isTeamsCfg(g,c);
async function startOld(g,cfg){
  if(!isHost())return;const id=g.id,L=teamPlayers(),n=L.length;
  const bad=n<g.min?`${g.name} تبي ${g.min} لاعبين على الأقل`:g.max&&n>g.max?`الحد ${g.max} لاعب`:g.chk?g.chk(cfg,n):'';if(bad&&!cfg._resume){toast(bad);return}
  const two=isTeamsCfg(g,cfg)&&!manyT(g,cfg);if(two&&!cfg._resume&&[0,1].some(t=>L.filter(p=>p.t===t).length<g.minTeam)){toast(`كل فريق يبي ${g.minTeam} على الأقل`);return}
  cfg={...clean(catFix(g,cfg)),_old:1,_t2:two?1:0};const last={...cfg};delete last._resume;
  try{const tu=tourGo===id?{'meta/tour/gs':(meta.gs||0)+1,'meta/tour/gt':Date.now()}:{};tourGo=null;await update(R(),{pub:null,priv:null,act:null,'meta/cfg':cfg,'meta/last':{id,cfg:last},'meta/game':id,'meta/gs':(meta.gs||0)+1,...tu})}catch(e){console.error(e);toast('ما قدرنا نفتح اللعبة')}
}
async function backToLobby(){if(!isHost())return;try{await update(R(),{pub:null,priv:null,act:null,team:null,sug:null,eng:null,'meta/game':null,'meta/engine':null})}catch(e){}}

/* الفئات الخاصة: محفوظة على جوال المضيف، وتنتقل للغرفة */
let custAt=null;const custOf=()=>JX.custNorm(meta&&meta.custom);
const custPut=()=>update(R('meta'),{custom:JX.cust().length?{by:uid,L:JX.cust()}:null}).catch(()=>toast('ما قدرنا نحفظ'));
function custMeta(){const L=custOf();$('#custsum').textContent=L.length?L.map(c=>c.n).join('، '):'أسماء ربعكم أو مواضيعكم، تنحفظ عندك وتطلع في 6 ألعاب';
  if(!isHost()||custAt===code+uid)return;custAt=code+uid;const M=JX.cust(),c=meta.custom;
  if(c&&Array.isArray(c.w)&&!M.length){JX.ls.set('jm_cust',L);custPut();return}/* فئة قديمة كانت في الغرفة بس */
  if(M.length&&(!L.length||c.by===uid&&JSON.stringify(L)!==JSON.stringify(M)))custPut()}
$('#custbox').addEventListener('click',()=>{if(isHost())JX.custSheet(custPut)});
$('#hallb').addEventListener('click',()=>JX.hallSheet());
/* أحداث */
$('#mk').addEventListener('click',createRoom);$('#ownin')&&$('#ownin').addEventListener('click',ownerIn);$('#ownl')&&$('#ownl').addEventListener('click',ownerIn);ownerUI();(auth.authStateReady?auth.authStateReady():Promise.resolve()).then(ownerUI);onAuthStateChanged(auth,()=>ownerUI());
$('#jn').addEventListener('click',()=>joinRoom($('#cd').value));
$('#cd').addEventListener('input',e=>{e.target.value=digits(e.target.value).slice(0,4);setErr('')});
$('#nm').addEventListener('input',()=>setErr(''));
$('#cd').addEventListener('keydown',e=>{if(e.key==='Enter')joinRoom($('#cd').value)});
$('#nm').addEventListener('keydown',e=>{if(e.key==='Enter'){if(($('#cd').value||'').length===4)joinRoom($('#cd').value);else $('#nm').blur()}});
$('#leave').addEventListener('click',leaveRoom);
$('#hp').addEventListener('click',()=>{if(!isHost())return;update(R('meta'),{hp:!hostPlays()}).catch(()=>{})});
$('#pl').addEventListener('click',e=>{const mh=e.target.closest('[data-mkhost]');if(mh&&isHost()){const u=mh.dataset.mkhost,m=members[u];if(meta.game){toast('ارجعوا للغرفة أول');return}confirmBox(`تخلي ${m?m.name:''} المضيف؟`,'هو اللي يختار الألعاب ويتحكم فيها بعدك','إيه، خله المضيف',()=>update(R('meta'),{host:u,hp:true,engine:null}).then(()=>toast('صار '+(m?m.name:'')+' المضيف')).catch(()=>toast('ما قدرنا ننقل الاستضافة')));return}
  const k=e.target.closest('[data-kick]');if(!k||!isHost())return;const u=k.dataset.kick,m=members[u];confirmBox(`تطلّع ${m?m.name:''}؟`,'يقدر يرجع بنفس الكود','إيه، طلّعه',()=>remove(R('members/'+u)).catch(()=>{}))});
$('#list').addEventListener('click',e=>{tourGo=null;const c=e.target.closest('.gc');if(!c)return;if(!isHost()){toast('المضيف بس يختار اللعبة 👑');return}openSettings(gById(c.dataset.id))});
const link=()=>location.origin+location.pathname+'?r='+code;
$('#share').addEventListener('click',async()=>{const t=`تعال العب معنا في جمعة 🎉\nالكود: ${code}`;try{if(navigator.share){await navigator.share({title:'جمعة',text:t,url:link()});return}}catch(e){if(e&&e.name==='AbortError')return}try{await navigator.clipboard.writeText(t+'\n'+link());toast('نسخت الرابط، الصقه للربع')}catch(e){prompt('انسخ الرابط:',link())}});
$('#copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(code);toast('نسخت الكود '+code)}catch(e){toast('الكود: '+code)}});
$('#claim').addEventListener('click',()=>confirmBox('تصير أنت المضيف؟','اللعبة الحالية بتوقف وترجعون للغرفة','إيه، أصير المضيف',claimHost));


/* ================= ألعاب الفرق: الفرق، الإعدادات، الشاشة، جدول السهرة ================= */
const TGR=()=>window.TG_REG||[];
const isScreen=()=>!!(members[uid]&&members[uid].role==='screen');
const TNAMES=['الصقور','النمور','الذيابة','الأبطال','العقول','الصواريخ','الفهود','النجوم','الفرسان','الدهاة','العباقرة','الأسود','البرق','العاصفة','القمم','الشهب','الكواسر','الجبابرة','المحاربين','الأذكياء'];
const TDEF=[{n:'الفريق الأزرق',c:'#3b5bdb',sh:'●'},{n:'الفريق البرتقالي',c:'#e8590c',sh:'▲'}];
const tInfo=t=>({n:(meta&&meta.teams&&meta.teams[t]&&meta.teams[t].n)||TDEF[t].n,c:TDEF[t].c,sh:TDEF[t].sh});
const mt=m=>(m&&(m.t==='0'||m.t==='1'))?+m.t:-1;
function teamPlayers(){return playerList().map(p=>({...p,t:mt(members[p.uid])}))}
/* تنبيه المضيف: لاعب طلع أو انقطع أثناء اللعب، أو رجع */
function leaveWatch(a,b){if(!code||!isHost()||!meta||!meta.game||!a)return;
  for(const u in a){const x=a[u];if(!x||!x.name||x.role==='screen'||u===uid)continue;const y=b[u];
    const wasOn=x.on!==false,isOn=!!y&&y.on!==false;
    if(wasOn&&!isOn)toast('📴 '+x.name+(y?' انقطع اتصاله':' طلع من الغرفة')+' — دوره ينتقل للي بعده');
    else if(!wasOn&&isOn)toast('✅ '+x.name+' رجع للعبة')}}
function screenOn(){return Object.entries(members).find(([u,m])=>m&&m.role==='screen'&&m.on!==false)}

function renderTeams(){
  const box=$('#teams');box.hidden=true;if(sheetMode==='teams'&&!$('#tgset').hidden&&!(document.activeElement&&document.activeElement.classList.contains('tnm')))drawTeamSheet();return;if(!meta){box.hidden=true;return}
  const pl=teamPlayers();box.hidden=pl.length<2&&!isHost();
  const H=isHost(),me=members[uid]||{},myT=mt(me);const scr=isScreen();
  const col=t=>{const T=tInfo(t);const mem=pl.filter(p=>p.t===t);const cap=meta.cap&&meta.cap[t];
    return `<div class="tcol" style="--tc:${T.c}"><div class="th"><i>${T.sh}</i><b>${esc(T.n)}</b>${H?`<button class="ib2" data-tname="${t}" aria-label="اسم عشوائي">🎲</button>`:''}<span>${mem.length}</span></div>
    <div class="tm">${mem.map(p=>`<button class="tp ${p.uid===uid?'me':''} ${p.off?'off':''}" ${H?`data-tp="${p.uid}"`:'disabled'}>${p.uid===cap?'👑 ':''}${esc(p.name)}</button>`).join('')||'<p class="small">فاضي</p>'}</div>
    ${!scr&&me.role!=='screen'&&(hostPlays()||!H)&&myT!==t?`<button class="tj" data-tjoin="${t}">انضم ${T.sh}</button>`:''}</div>`};
  const none=pl.filter(p=>p.t<0);
  $('#tbody').innerHTML=`<div class="tcols">${col(0)}${col(1)}</div>${none.length?`<p class="small">بدون فريق: ${none.map(p=>H?`<button class="tp sm" data-tp="${p.uid}">${esc(p.name)}</button>`:esc(p.name)).join(' ')}</p>`:''}
  ${H?`<div class="trow"><button class="b3 sm" id="tsplit">🎲 قسّم عشوائي</button><button class="sw sm" id="caprot" aria-pressed="${!!meta.caprot}"><span>الكابتن يتغير كل لعبة</span><i></i></button></div><p class="small">اضغط على أي لاعب: تنقله أو تخليه كابتن</p>`:''}`;
}
async function setTeam(u,t){const v=t<0?null:String(t);try{await set(R('members/'+u+'/t'),v)}catch(e){toast('ما قدرنا نغيّر الفريق')}}
async function splitTeams(){const pl=teamPlayers();/* خلط كامل (كل تقسيمة لها نفس الفرصة)، والفريق اللي ياخذ اللاعب الزايد قرعة بعد */const a=pl.map(p=>p.uid);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}const f=Math.random()<.5?0:1;const up={};a.forEach((u,i)=>up['members/'+u+'/t']=String((i+f)%2));up['meta/cap']=null;
  try{await update(R(),up);toast('تقسّمت الفرق 🎲')}catch(e){toast('ما قدرنا نقسّم')}}
function playerSheet(u){const m=members[u];if(!m)return;const t=mt(m);const c=$('#cf');
  c.innerHTML=`<div class="box"><h3 style="justify-content:center">${esc(m.name)}</h3>
  ${[0,1].filter(x=>x!==t).map(x=>`<button class="b3" data-mv="${x}">${t<0?'حطه في':'انقله إلى'} ${tInfo(x).sh} ${esc(tInfo(x).n)}</button>`).join('')}
  ${t>=0?`<button class="b2" data-capm>👑 خله كابتن ${esc(tInfo(t).n)}</button><button class="b3" data-mv="-1">شيله من الفرق</button>`:''}
  <button class="b3" data-no>إلغاء</button></div>`;c.hidden=false;
  c.onclick=async e=>{const mv=e.target.closest('[data-mv]');if(mv){c.hidden=true;await setTeam(u,+mv.dataset.mv);if(meta.cap&&meta.cap[t]===u)update(R('meta/cap'),{[t]:null}).catch(()=>{});return}
    if(e.target.closest('[data-capm]')){c.hidden=true;update(R('meta/cap'),{[t]:u}).catch(()=>{});toast('صار '+m.name+' كابتن');return}
    if(e.target.closest('[data-no]')||e.target===c)c.hidden=true}}


/* تقسيم الفرق داخل كل لعبة: المضيف يسمّي الفريقين، يوزّع اللاعبين، يقسّم عشوائي، ويختار الكابتن */
function capOf(t,mem){const c=meta&&meta.cap&&meta.cap[t];if(c&&mem.some(p=>p.uid===c))return c;const on=mem.filter(p=>!p.off);return (on[0]||mem[0]||{}).uid||null}
function teamSheet(g,cfg){sheetMode='teams';setG=g;setC=cfg;
  const pl=teamPlayers();const cnt=[0,1].map(t=>pl.filter(p=>p.t===t).length);const up={};
  pl.filter(p=>p.t<0).forEach(p=>{const t=cnt[0]<=cnt[1]?0:1;cnt[t]++;up['members/'+p.uid+'/t']=String(t)});
  if(Object.keys(up).length)update(R(),up).catch(()=>{});
  drawTeamSheet()}
function drawTeamSheet(){const g=setG;if(!g||sheetMode!=='teams')return;const o=$('#tgset');const pl=teamPlayers();const useCap=['tahadi','qadir','hints','rattib'].includes(g.id);
  const col=t=>{const T=tInfo(t);const mem=pl.filter(p=>p.t===t);const cap=capOf(t,mem);
    return `<div class="tcol" style="--tc:${T.c}"><div class="th"><i>${T.sh}</i><input class="tnm" data-tn="${t}" value="${esc(T.n)}" maxlength="18" aria-label="اسم الفريق"><button class="ib2" data-tname="${t}" aria-label="اسم عشوائي">🎲</button><span>${mem.length}</span></div>
    <div class="tm">${mem.map(p=>`<div class="tpr"><button class="tp ${p.off?'off':''}" data-mvp="${p.uid}">${esc(p.name)}<small>⇄</small></button>${useCap?`<button class="cpb ${p.uid===cap?'on':''}" data-capp="${p.uid}" data-capt="${t}" aria-label="خله كابتن">👑</button>`:''}</div>`).join('')||'<p class="small">فاضي</p>'}</div></div>`};
  const none=pl.filter(p=>p.t<0);
  o.innerHTML=`<div class="box sbox"><h3>${g.icon} ${esc(g.name)}: الفرق</h3><p class="small">اضغط على أي لاعب ينتقل للفريق الثاني${useCap?'، و👑 تختار كابتن كل فريق (هو اللي يرسل جواب فريقه)':''}. تقدر تغيّر اسم الفريق بالكتابة.</p><div class="tcols">${col(0)}${col(1)}</div>${none.length?`<p class="small">بدون فريق: ${none.map(p=>`<button class="tp sm" data-mvp="${p.uid}">${esc(p.name)}</button>`).join(' ')}</p>`:''}
  <button class="b3" id="tsr">🎲 قسّمهم عشوائي</button><button class="b1" id="tsgo">${g.id==='tour'?'🏆 ابدأ البطولة':'ابدأ اللعبة ▶'}</button><button class="b3 sm" id="tsback">${tourGo?'رجوع':g.id==='tour'?'رجوع لقائمة الألعاب':'رجوع للإعدادات'}</button></div>`;o.hidden=false}
async function teamClick(e){const g=setG,c=setC;
  const mv=e.target.closest('[data-mvp]');if(mv){const u=mv.dataset.mvp;const t=mt(members[u]);await setTeam(u,t===0?1:0);return}
  const cp=e.target.closest('[data-capp]');if(cp){const t=+cp.dataset.capt;update(R('meta/cap'),{[t]:cp.dataset.capp}).catch(()=>{});return}
  const tn=e.target.closest('[data-tname]');if(tn){const t=+tn.dataset.tname;const other=tInfo(1-t).n;let n;do{n=TNAMES[Math.floor(Math.random()*TNAMES.length)]}while(n===other||n===tInfo(t).n);update(R('meta/teams/'+t),{n}).catch(()=>{});return}
  if(e.target.closest('#tsr')){await splitTeams();return}
  if(e.target.closest('#tsback')){if(g.id==='tour'){drawTourSet();return}if(tourGo){tourGo=null;sheetMode='set';$('#tgset').hidden=true;return}openSettings(g);return}
  if(e.target.id==='tgset'){sheetMode='set';$('#tgset').hidden=true;return}
  if(e.target.closest('#tsgo')){const pl=teamPlayers();const cap={};[0,1].forEach(t=>{const mem=pl.filter(p=>p.t===t);const k=capOf(t,mem);if(k)cap[t]=k});
    try{await update(R('meta'),{cap})}catch(err){}sheetMode='set';$('#tgset').hidden=true;if(g.id==='tour'){tourStart();return}startTg(g,c)}}
$('#tgset').addEventListener('change',e=>{const i=e.target.closest('.tnm');if(!i||!isHost())return;const n=i.value.trim().slice(0,18);if(n)update(R('meta/teams/'+(+i.dataset.tn)),{n}).catch(()=>{});else drawTeamSheet()});

/* قائمة ألعاب الفرق */
function tgLock(g){const pl=teamPlayers();if(pl.length<(g.min||2))return `يبي ${g.min||2} لاعبين على الأقل`;return ''}
function modeBadge(g){if(g.solo&&g.teamsOk===false)return 'فردي';return g.solo?'فردي أو فرق':'فريقين'}
function renderTgList(){const el=$('#tglist');if(!el)return;
  el.innerHTML=TGR().map((g,i)=>{const C=(window.TG_CARDS||{})[g.id];const art=window.TG_ARTS&&TG_ARTS[g.id];
    /* نفس تصميم بطاقات الألعاب الأربع الأصلية */
    if(C&&art)return `<button class="gc ${C.t}" data-tg="${g.id}" style="animation-delay:${Math.min(i,8)*.06}s">${g.duo?'<i class="duob">2 في 1</i>':''}<div class="tx"><h2>${esc(g.name)}</h2><p>${esc(g.desc)}</p>${g.duo?`<div class="duo">${g.duo.map(([i,t])=>`<span>${i} ${esc(t)}</span>`).join('<b>أو</b>')}</div>`:''}<div class="chips">${[C.chips[0],(g.min||2)===1?'لاعب وأكثر':(g.min||2)+' لاعبين وأكثر'].map(c=>`<span>${esc(c)}</span>`).join('')}</div></div><div class="art">${art}</div></button>`;
    return `<button class="tgc" data-tg="${g.id}" style="--gc:${g.col};animation-delay:${.05+i*.05}s"><span class="ic">${g.icon}</span><span class="tx"><b>${esc(g.name)}</b><small>${esc(g.desc)}</small><span class="bd"><em>${modeBadge(g)}</em><em>${esc(g.players||'')}</em></span></span></button>`}).join('');
  const last=meta&&meta.last;const ag=$('#again');const lg=last&&(TGR().find(x=>x.id===last.id)||GAMES.find(x=>x.id===last.id));
  ag.hidden=!lg||!isHost();if(lg)ag.textContent='↻ أعد آخر لعبة: '+lg.name;}

/* فلتر الألعاب للمضيف: الوضع، واللي يناسب عدد اللاعبين الموجودين */
let FLT=null;
function gameMin(){const M={bara:{solo:3,max:12},mafia:{solo:4,max:16},mathalha:{solo:3,teams:4,max:30},shifra:{teams:4,max:20}};
  TGR().forEach(g=>{const m=(g.set||[]).find(s=>s.k==='mode'),ks=(m?m.opts.map(o=>o[0]):[]).filter(k=>['solo','teams','coop'].includes(k));const o={max:+((String(g.players||'').match(/إلى (\d+)/)||[])[1]||99)};
    (ks.length?ks:[g.solo?'solo':'teams']).forEach(k=>o[k]=k==='teams'?Math.max(g.min||2,(g.minTeam||1)*2):(g.min||2));M[g.id]=o});return M}
function renderFlt(){const el=$('#flt');if(!el)return;const cards=()=>[...document.querySelectorAll('#list .gc,#tglist [data-tg]')];
  if(!isHost()){el.hidden=true;cards().forEach(c=>c.classList.remove('jxhid'));return}
  el.hidden=false;if(FLT){FLT.draw();return}FLT=JX.filter(el,{key:'jm_flt_on',m:gameMin(),n:()=>Math.max(1,teamPlayers().filter(p=>!p.off).length),cards})}

/* الإعدادات */
const CFGK=id=>'jm_cfg_'+id;
function defCfg(g){const c={};(g.set||[]).forEach(s=>{if(s.t==='cats')c[s.k]=[];else c[s.k]=s.d});return c}
function loadCfg(g){let c=defCfg(g);try{const s=JSON.parse(localStorage.getItem(CFGK(g.id))||'null');if(s){c={...c,...s};/* لمّح باللون: الرقم القديم كان "كم مرة لكل واحد" */if(g.id==='lawn'&&!s._r2&&/^[123]$/.test(String(s.rounds)))c.rounds='p'+s.rounds}}catch(e){}c._r2=1;return catFix(g,c)}
function saveCfg(g,c){if(tourIx!=null)return;try{localStorage.setItem(CFGK(g.id),JSON.stringify(c))}catch(e){}}
let setG=null,setC=null,sheetMode='set';
const CUG=['taboo','kalima','huruf','bara','mathalha','shifra'];
function catsOf(g){const d=window['TG_CATS_'+(g.id==='kalima'?'huruf':g.id)]||[];if(!CUG.includes(g.id))return d;return custOf().filter(c=>g.id!=='huruf'||JX.custHuruf([c]).length>=5).filter(c=>g.id!=='shifra'||c.w.filter(x=>x.split(/\s+/).length<=2).length>=5).map(c=>({id:c.id,n:c.n,ic:'⭐'})).concat(d)}
/* فئة خاصة انحذفت ما تبقى مختارة */
function catFix(g,c){if(CUG.includes(g.id)&&Array.isArray(c.cats)&&c.cats.length){const k=catsOf(g).map(x=>x.id);c={...c,cats:c.cats.filter(x=>k.includes(x))}}return c}
const hidS=(s,g,c)=>!!(s.only&&(s.only==='teams')!==isTeamsCfg(g,c)||s.when&&String(c[s.when[0]])!==String(s.when[1]));
function cfgSummary(g,c){return (g.set||[]).map(s=>{const v=c[s.k];if(hidS(s,g,c))return '';
  if(s.t==='time')return v?`⏱ ${v} ث`:'⏱ بدون وقت';
  if(s.t==='diff')return ({mix:'منوّع',easy:'سهل',mid:'متوسط',hard:'صعب'})[v]||'منوّع';
  if(s.t==='cats')return v&&v.length?(v.length===1?'فئة وحدة':v.length===2?'فئتين':v.length+(v.length<=10?' فئات':' فئة')):'كل الفئات';
  if(s.t==='pick'){const o=(s.opts||[]).find(o=>String(o[0])===String(v));return o?o[1]:''}
  if(s.t==='multi')return (s.opts||[]).filter(o=>(v||[]).includes(o[0])).map(o=>o[1]).join('، ');
  if(s.t==='num')return `${numLbl(s,c)}: ${/^p\d$/.test(String(v))?(v==='p1'?'دور لكل لاعب':'×'+String(v).slice(1)+' لكل لاعب'):v}`;return ''}).filter(Boolean).join(' • ')}
/* عدد الجولات: اسمه حسب الوضع، وكم يطلع "دور لكل لاعب"، والأرقام اللي تخرب عدالة الأدوار */
const isTeamsCfg=(g,c)=>!(c.mode==='solo'||c.mode==='coop'||(g.solo&&!(g.set||[]).some(s=>s.k==='mode')));
function numLbl(s,c){return (c.mode==='teams'&&s.nT)?s.nT:s.n}
function onPl(){return teamPlayers().filter(p=>!p.off)}
function ppTurns(s,c,m){const g=setG||{};const pl=onPl();if(!isTeamsCfg(g,c))return Math.max(1,pl.length)*m;const mx=pl.some(p=>p.t===0||p.t===1)?Math.max(1,...[0,1].map(t=>pl.filter(p=>p.t===t).length)):Math.max(1,Math.ceil(pl.length/2));return s.turn&&!s.nT?mx*2*m:mx*m}
function numBad(s,c){const v=c[s.k];if(/^p\d$/.test(String(v)))return '';if(s.evenT&&isTeamsCfg(setG||{},c)&&(+v)%2)return 'اختر عدد زوجي عشان الفريقين يبدون نفس العدد من المرات';if(!s.turn)return '';const g=setG||{};const n=+v,P=onPl().length;
  if(!isTeamsCfg(g,c)){if(P>1&&n%P)return `عددكم ${P}: اختر ${P} أو ${P*2} أو ${P*3} (أو "دور لكل لاعب") عشان كل واحد ياخذ نفس عدد الأدوار`}
  else if(!s.nT&&n%2)return 'اختر عدد زوجي عشان الفريقين ياخذون نفس عدد الأدوار';return ''}
function numNote(s,c){const v=c[s.k];const bad=numBad(s,c);if(bad)return `<p class="nnote bad">⚠️ ${esc(bad)}</p>`;
  if(/^p\d$/.test(String(v))){const g=setG||{};const perTeam=isTeamsCfg(g,c)&&!(s.turn&&!s.nT);const t=ppTurns(s,c,+String(v).slice(1));return `<p class="nnote">يعني ${t===1?'دور واحد':t===2?'دورين':t<=10?t+' أدوار':t+' دور'}${perTeam?' لكل فريق':''}، وكل لاعب ياخذ دوره (يتحدث لو دخل أو طلع أحد)</p>`}return ''}
/* لعبة من الأربع محفوظة ما خلصت، من نفس الغرفة */
function savedOld(g){try{const s=JSON.parse(localStorage.getItem(g.save)||'null');return !!(s&&s._room===code&&s.g&&s.g.active&&s.g.phase!=='over')}catch(e){return false}}
function openSettings(g){tourGo=null;sheetMode='set';setG=g;setC=loadCfg(g);drawSettings()}
function drawSettings(){const g=setG,c=setC,o=$('#tgset');
  const row=(s,inner)=>`<div class="srow"><p class="fl">${esc(s.n||({time:'وقت الجواب',diff:'الصعوبة',cats:'الفئات'})[s.t]||'')}</p>${inner}</div>`;
  const chip=(k,v,l,on)=>`<button class="sc ${on?'on':''}" data-sk="${k}" data-sv='${esc(JSON.stringify(v))}'>${esc(l)}</button>`;
  const body=(g.set||[]).map(s=>{const v=c[s.k];if(hidS(s,g,c))return '';
    if(s.t==='time'){const opts=s.opts.slice();const cust=v&&!opts.includes(+v);return row(s,`<div class="scs">${opts.map(x=>chip(s.k,x,x+' ث',+v===x)).join('')}${s.none?chip(s.k,0,'بدون وقت',!v):''}<button class="sc ${cust?'on':''}" data-cust="${s.k}">${cust?v+' ث ✎':'مخصص ✎'}</button></div>`)}
    if(s.t==='diff')return row(s,`<div class="scs">${[['mix','منوّع'],['easy','سهل'],['mid','متوسط'],['hard','صعب']].map(([x,l])=>chip(s.k,x,l,v===x)).join('')}</div>`);
    if(s.t==='multi')return row(s,`<div class="scs cats2">${s.opts.map(([x,l])=>`<button class="sc ${(v||[]).includes(x)?'on':''}" data-mul="${s.k}" data-id="${x}">${esc(l)}</button>`).join('')}</div>`);
    if(s.t==='pick')return row(s,`<div class="scs">${s.opts.map(([x,l])=>chip(s.k,x,l,String(v)===String(x))).join('')}</div>`);
    if(s.t==='num'){const isP=/^p\d$/.test(String(v));const nv=isP?ppTurns(s,c,+String(v).slice(1)):+v;
      return `<div class="srow"><p class="fl">${esc(numLbl(s,c))}</p><div class="scs">${s.pp?[['p1','🔁 دور لكل لاعب'],['p2','🔁 دورين لكل لاعب']].map(([x,l])=>chip(s.k,x,l,v===x)).join(''):''}${s.opts.map(x=>chip(s.k,x,String(x),!isP&&+v===x)).join('')}</div>
      <div class="ncnt"><span>✏️ عدد ثاني</span><button type="button" data-nc="-1" data-k="${s.k}" aria-label="أقل">−</button><b data-ncv="${s.k}">${nv}</b><button type="button" data-nc="1" data-k="${s.k}" aria-label="أكثر">+</button></div>${numNote(s,c)}</div>`}
    if(s.t==='cats'){const cs=catsOf(g);if(!cs.length)return '';const sel=new Set(v||[]);return row(s,`<div class="scs cats2"><button class="sc ${!sel.size?'on':''}" data-callall="${s.k}">الكل</button>${cs.map(x=>`<button class="sc ${sel.has(x.id)?'on':''}" data-cat="${s.k}" data-id="${x.id}">${x.ic?x.ic+' ':''}${esc(x.n)}</button>`).join('')}</div>`)}
    return ''}).join('');
  o.innerHTML=`<div class="box sbox"><h3>${g.icon} ${esc(g.name)}</h3><p class="small">${esc(cfgSummary(g,c))}</p>${body}
  ${g.old&&tourIx==null&&savedOld(g)?'<button class="b2" id="tgres">↩ كمّل اللعبة المحفوظة</button>':''}<button class="b1" id="tggo">${tourIx!=null?'✓ احفظ للبطولة':'ابدأ اللعبة ▶'}</button><div class="trow"><button class="b3 sm" id="tgdef">رجّع الافتراضي</button><button class="b3 sm" id="tgx">إلغاء</button></div></div>`;o.hidden=false}
$('#tgset').addEventListener('click',e=>{if(sheetMode==='tour'){tourClick(e);return}if(sheetMode==='teams'){teamClick(e);return}const g=setG,c=setC;if(!g)return;
  const k=e.target.closest('[data-sk]');if(k){c[k.dataset.sk]=JSON.parse(k.dataset.sv);saveCfg(g,c);drawSettings();return}
  const nc=e.target.closest('[data-nc]');if(nc){const s=(g.set||[]).find(x=>x.k===nc.dataset.k);if(!s)return;const v=c[s.k];let cur=/^p\d$/.test(String(v))?ppTurns(s,c,+String(v).slice(1)):+v||s.d;const st=s.step||1;let n=cur+(+nc.dataset.nc)*st;n=Math.max(s.min||1,Math.min(s.max||50,n));c[s.k]=n;saveCfg(g,c);drawSettings();return}
  const nv=e.target.closest('[data-ncv]');if(nv){const s=(g.set||[]).find(x=>x.k===nv.dataset.ncv);if(!s)return;const n=parseInt(digits(prompt(`كم؟ (${s.min||1} إلى ${s.max||50})`)||''),10);if(n>=(s.min||1)&&n<=(s.max||50)){c[s.k]=n;saveCfg(g,c);drawSettings()}else if(!isNaN(n))toast(`العدد لازم بين ${s.min||1} و${s.max||50}`);return}
  const cu=e.target.closest('[data-cust]');if(cu){const n=parseInt(digits(prompt('كم ثانية؟ (5 إلى 600)')||''),10);if(n>=5&&n<=600){c[cu.dataset.cust]=n;saveCfg(g,c);drawSettings()}return}
  const mu=e.target.closest('[data-mul]');if(mu){const s=g.set.find(x=>x.k===mu.dataset.mul);let a=(c[s.k]||[]).slice();if(a.includes(mu.dataset.id)){if(a.length<=(s.min??1)){toast('أقل شي '+(s.min||1)+' خانات'.replace('2 خانات','خانتين'));return}a=a.filter(x=>x!==mu.dataset.id)}else{if(a.length>=(s.max||99)){toast('الحد '+s.max+' خانات');return}a.push(mu.dataset.id)}c[s.k]=s.opts.map(o=>o[0]).filter(x=>a.includes(x));saveCfg(g,c);drawSettings();return}
  const ca=e.target.closest('[data-cat]');if(ca){const a=new Set(c[ca.dataset.cat]||[]);a.has(ca.dataset.id)?a.delete(ca.dataset.id):a.add(ca.dataset.id);c[ca.dataset.cat]=[...a];saveCfg(g,c);drawSettings();return}
  const al=e.target.closest('[data-callall]');if(al){c[al.dataset.callall]=[];saveCfg(g,c);drawSettings();return}
  if(e.target.closest('#tgdef')){setC=defCfg(g);saveCfg(g,setC);drawSettings();toast('رجعت الإعدادات الافتراضية');return}
  if((e.target.closest('#tgx')||e.target.id==='tgset')&&tourIx!=null){tourIx=null;drawTourSet();return}
  if(e.target.closest('#tgx')||e.target.id==='tgset'){$('#tgset').hidden=true;return}
  if(e.target.closest('#tgres')){$('#tgset').hidden=true;startOld(g,{...c,_resume:1});return}
  if(e.target.closest('#tggo')){const bad=(g.set||[]).filter(x=>x.t==='num').map(x=>numBad(x,c)).find(Boolean)||(g.chk?g.chk(c,teamPlayers().length):'');if(bad){toast(bad);return}if(tourIx!=null){tourD.L[tourIx].c={...clean(c),_t:tourD.md};tourIx=null;tourSave();drawTourSet();return}const solo=c.mode==='solo'||c.mode==='coop'||(g.solo&&!(g.set||[]).some(s=>s.k==='mode'));if(solo||manyT(g,c)){const lk=tgLock(g);if(g.old&&lk){toast(lk);return}$('#tgset').hidden=true;startTg(g,c)}else{const lk=tgLock(g);if(lk){toast(lk);return}teamSheet(g,c)}}});

/* بدء لعبة فرق */
async function startTg(g,cfg){if(!isHost())return;if(g.old)return startOld(g,cfg);
  const lk=tgLock(g);if(lk){toast(lk);return}
  const solo=cfg.mode==='solo'||cfg.mode==='coop'||(g.solo&&!(g.set||[]).some(s=>s.k==='mode'));
  const up={};
  if(!solo){let pl=teamPlayers();const cnt=[0,1].map(t=>pl.filter(p=>p.t===t).length);
    pl.filter(p=>p.t<0).forEach(p=>{const t=cnt[0]<=cnt[1]?0:1;cnt[t]++;up['members/'+p.uid+'/t']=String(t)});
    if(Object.keys(up).length)toast('حطينا اللي بدون فريق في الفريق الأقل');
    const need=g.minTeam||1;if(cnt[0]<need||cnt[1]<need){toast(`كل فريق يبي ${need} على الأقل`);return}
    if(false){const cap={};[0,1].forEach(t=>{const mem=teamPlayers().map(p=>({...p,t:up['members/'+p.uid+'/t']!=null?+up['members/'+p.uid+'/t']:p.t})).filter(p=>p.t===t&&!p.off);if(!mem.length)return;const cur=meta.cap&&meta.cap[t];const i=mem.findIndex(p=>p.uid===cur);cap[t]=mem[(i+1)%mem.length].uid});up['meta/cap']=cap}}
  const scr=screenOn();const engine=hostPlays()?(scr?scr[0]:uid):uid;
  cfg=catFix(g,cfg);delete cfg.custom;if(CUG.includes(g.id)){const L=custOf().filter(c=>(cfg.cats||[]).includes(c.id));if(L.length)cfg={...cfg,custom:L}}
  Object.assign(up,{pub:null,priv:null,act:null,team:null,sug:null,eng:null,'meta/game':g.id,'meta/gs':(meta.gs||0)+1,'meta/cfg':clean(cfg),'meta/engine':engine,'meta/last':{id:g.id,cfg:clean(cfg)}});if(tourGo===g.id){up['meta/tour/gs']=(meta.gs||0)+1;up['meta/tour/gt']=Date.now()}tourGo=null;
  try{await update(R(),up)}catch(e){console.error(e);toast('ما قدرنا نفتح اللعبة')}}
function again(){tourGo=null;const l=meta&&meta.last;if(!l)return;const g=TGR().find(x=>x.id===l.id);if(g){startTg(g,{...defCfg(g),...(l.cfg||{})});return}const o=gById(l.id);if(!o)return;const c={...defCfg(o),...(l.cfg||{})};if(isTeamsCfg(o,c)&&!manyT(o,c))teamSheet(o,c);else startOld(o,c)}

/* ================= بطولة السهرة ================= */
let tourGo=null,tourIx=null,tourD=null,tourEdit=false;
const TKEY='jm_tour';const allG=()=>GAMES.map(g=>({icon:'🎮',...((window.OLD_REG||[]).find(x=>x.id===g.id)||{}),id:g.id,name:g.name,old:1})).concat(TGR());
const gById=id=>allG().find(g=>g.id===id);
const tourOn=()=>!!(meta&&meta.tour&&meta.tour.st==='on');
function tourSave(){try{localStorage.setItem(TKEY,JSON.stringify(tourD))}catch(e){}}
function tourLoad(){try{const d=JSON.parse(localStorage.getItem(TKEY)||'null');if(d&&Array.isArray(d.L)){d.L=d.L.filter(x=>gById(x.id));return d}}catch(e){}return {md:'solo',L:[]}}
/* وضع اللعبة يتبع نوع البطولة */
function tourCfg(g,md,c){c=clean(c||loadCfg(g));if(md==='teams'&&+c.nt>2)c.nt=2;const m=(g.set||[]).find(s=>s.k==='mode');if(m&&c._t!==md){const has=x=>m.opts.some(o=>o[0]===x);if(md==='teams'&&has('teams'))c.mode='teams';else if(md==='solo'&&has('solo'))c.mode='solo'}return c}
function openTour(edit){if(!isHost())return;tourEdit=!!edit;const t=meta.tour;tourD=edit&&t?{md:t.md,L:(t.L||[]).slice(t.i||0).map(x=>({...x}))}:tourLoad();drawTourSet()}
function drawTourSet(){sheetMode='tour';tourIx=null;const o=$('#tgset'),D=tourD,st=o.querySelector('.box')?o.querySelector('.box').scrollTop:0;
  o.innerHTML=`<div class="box sbox"><h3>🏆 ${tourEdit?'عدّل الألعاب الباقية':'بطولة السهرة'}</h3>
  ${tourEdit?'':`<div class="srow"><p class="fl">نوع البطولة</p><div class="scs">${[['solo','👤 أفراد'],['teams','👥 فريقين ثابتين']].map(([k,l])=>`<button class="sc ${D.md===k?'on':''}" data-tmd="${k}">${l}</button>`).join('')}</div><p class="nnote">${D.md==='solo'?'كل واحد نقاطه له. وإذا اللعبة فريقين، كل لاعبي الفريق الفايز ياخذون نقاط المركز الأول':'تقسمون الفرق مرة وحدة، وتبقى نفسها لآخر البطولة'}</p></div>`}
  ${tourEdit?'':`<div class="srow"><p class="fl">⚡ سهرة جاهزة: كم عندكم وقت؟</p><div class="scs">${JX.PLANS.map(([m,l])=>`<button class="sc" data-tpl="${m}">${l}</button>`).join('')}</div><p class="nnote">نختار ألعاب تناسب عددكم الحين (${onPl().length})، وتقدر تعدّلها</p></div>`}
  <div class="srow"><p class="fl">الألعاب بالترتيب (${D.L.length})</p><div class="tpl">${D.L.map((x,i)=>{const g=gById(x.id);return `<div class="tpi"><i>${i+1}</i><b>${g.icon} ${esc(g.name)}<small>${esc(cfgSummary(g,tourCfg(g,D.md,x.c)))}</small></b><button data-tcf="${i}" aria-label="إعدادات">⚙</button><button data-tup="${i}" ${i?'':'disabled'} aria-label="قدّمها">▲</button><button data-tdn="${i}" ${i<D.L.length-1?'':'disabled'} aria-label="أخّرها">▼</button><button data-trm="${i}" aria-label="احذفها">✕</button></div>`}).join('')||'<p class="nnote">اضغط على الألعاب تحت عشان تضيفها، بأي عدد تبيه</p>'}</div>${D.L.length?`<p class="nnote">⏱ حوالي ${JX.estTxt(JX.estSum(D.L,Math.max(2,onPl().length)))} (تقديري، ويتغير حسب إعداداتكم)</p>`:''}</div>
  <div class="srow"><p class="fl">أضف لعبة</p><div class="scs">${allG().map(g=>`<button class="sc" data-tad="${g.id}">${g.icon} ${esc(g.name)}</button>`).join('')}</div><button class="b3 sm" data-trnd>🎲 ضف لعبة عشوائية</button></div>
  <p class="nnote">النقاط بعد كل لعبة حسب المركز: الأول 10، الثاني 7، الثالث 5، والباقي 2</p>
  <button class="b1" data-tgo ${D.L.length?'':'disabled'}>${tourEdit?'✓ احفظ':D.md==='teams'?'التالي: قسّم الفرق':'🏆 ابدأ البطولة'}</button><button class="b3 sm" data-tx>إلغاء</button></div>`;o.hidden=false;o.querySelector('.box').scrollTop=st}
function tourClick(e){const D=tourD,b=e.target.closest('button');if(e.target.id==='tgset'||b&&b.hasAttribute('data-tx')){sheetMode='set';$('#tgset').hidden=true;return}if(!b||b.disabled)return;const d=b.dataset;
  const mv=(i,k)=>{const x=D.L[i];D.L[i]=D.L[i+k];D.L[i+k]=x};
  if(d.tmd)D.md=d.tmd;else if(d.tad){if(D.L.length>=40)return toast('الحد 40 لعبة');D.L.push({id:d.tad});toast('انضافت '+gById(d.tad).name+' ✓')}
  else if(d.tpl!=null){const n=onPl().length,L=JX.plan(gameMin(),n,D.md,+d.tpl);if(!L.length)return toast(n<2?'يبي لاعبين على الأقل في الغرفة':'ما لقينا ألعاب تناسب عددكم ونوع البطولة');D.L=L;toast('رتبنا لكم السهرة ⚡')}
  else if(d.trnd!=null){const n=teamPlayers().filter(p=>!p.off).length;const c=allG().filter(g=>!D.L.some(x=>x.id===g.id)&&(g.old?n>=4:n>=(g.min||2)));const g=(c.length?c:allG())[Math.floor(Math.random()*(c.length||allG().length))];D.L.push({id:g.id})}
  else if(d.trm!=null)D.L.splice(+d.trm,1);else if(d.tup!=null)mv(+d.tup,-1);else if(d.tdn!=null)mv(+d.tdn,1);
  else if(d.tcf!=null){const i=+d.tcf,g=gById(D.L[i].id);const c=tourCfg(g,D.md,D.L[i].c);openSettings(g);tourIx=i;setC={...loadCfg(g),...c};drawSettings();return}
  else if(d.tgo!=null){if(!D.L.length)return;if(tourEdit){const t=meta.tour;update(R('meta/tour'),{L:(t.L||[]).slice(0,t.i||0).concat(clean(D.L))}).catch(()=>toast('ما ضبط، جرّب مرة ثانية'));sheetMode='set';$('#tgset').hidden=true;return}
    tourSave();if(D.md==='teams'){if(teamPlayers().length<2){toast('يبي لاعبين على الأقل');return}teamSheet({id:'tour',icon:'🏆',name:'بطولة السهرة'},null);return}
    sheetMode='set';$('#tgset').hidden=true;tourStart();return}
  else return;if(!tourEdit)tourSave();drawTourSet()}
function tourStart(){update(R('meta'),{tour:{st:'on',md:tourD.md,L:clean(tourD.L),i:0,H:null,gs:null,at:Date.now()}}).then(()=>{toast('بدت البطولة 🏆');window.scrollTo(0,0);const l=$('#s-lobby');l&&l.scrollIntoView&&l.scrollIntoView()}).catch(()=>toast('ما قدرنا نبدأ البطولة'))}
function tourPlay(){const t=meta.tour,x=(t.L||[])[t.i||0];if(!x)return;const g=gById(x.id);
  const lk=tgLock(g);if(lk){toast(g.name+': '+lk+'، تخطّها أو غيّرها');return}const c=tourCfg(g,t.md,x.c);setG=g;(g.set||[]).forEach(s=>{if(s.t==='num'&&numBad(s,c))c[s.k]=s.d});if(g.chk&&g.chk(c,teamPlayers().length)){c.imps=1;c.mafia=1;if(g.chk(c,teamPlayers().length))c.roles=[];toast('عدّلنا الإعدادات على عددكم')}tourGo=g.id;
  if(isTeamsCfg(g,c)&&t.md!=='teams'&&!manyT(g,c)){teamSheet(g,c)}else startTg(g,c)}
/* المجموع: [الاسم/الفريق، النقاط، نقاط آخر لعبة] */
function tourSum(t){const m={};if(t.md==='teams')[0,1].forEach(k=>m[k]=[k,0,0]);const H=t.H||[];H.forEach((h,i)=>(h.p||[]).forEach(([n,v])=>{const o=m[n]=m[n]||[n,0,0];o[1]+=v;if(i===H.length-1)o[2]=v}));
  if(t.md!=='teams')teamPlayers().forEach(p=>{if(!m[p.name])m[p.name]=[p.name,0,0]});return Object.values(m).sort((a,b)=>b[1]-a[1])}
const RK=[10,7,5];const rkOf=(A,i)=>A.filter(x=>x[1]>A[i][1]).length;
/* نتيجة اللعبة ← نقاط المركز لكل لاعب */
function tourPts(){const w=frame.contentWindow,pl=teamPlayers();const nm=u=>(members[u]||{}).name;let out=null;const byWin=(win,all)=>all.map(n=>[n,win.includes(n)?10:2]);
  const byScore=a=>{a=a.filter(x=>x[0]);if(!a.some(x=>x[1]>0))return a.map(x=>[x[0],2]);return a.map(x=>[x[0],x[1]>0?(RK[a.filter(y=>y[1]>x[1]).length]||2):2])};
  if(TGR().some(g=>g.id===curGame)){const P=w.TGV&&w.TGV.pub;if(!P||P.phase!=='end'||!P.end)return null;const r=P.end;
    if(r.coop!=null||(P.cfg&&P.cfg.mode==='coop'))out=pl.map(p=>[p.name,5]);else if(r.rank&&r.w!==0&&r.w!==1)out=byScore(r.rank.map(([u,s])=>[nm(u),s]));else out=pl.filter(p=>p.t>=0).map(p=>[p.name,r.both?10:r.w===-1?7:p.t===r.w?10:2])}
  else{const S=w.__S&&w.__S();if(!S)return null;
    if(curGame==='bara'){if(!pubV||pubV.v!=='win')return null;out=byScore(S.players.map(p=>[p.name,p.score]))}
    else if(curGame==='mafia'){const g=S.g;if(!g||g.phase!=='over')return null;const M=p=>p.role==='mafia'||p.role==='god',ok=p=>g.winner==='j'?p.role==='jok':g.winner==='m'?M(p):!M(p)&&p.role!=='jok';out=byWin(g.ps.filter(ok).map(p=>p.name),g.ps.map(p=>p.name))}
    else{if(!pubV||pubV.v!=='win')return null;const mx=Math.max(...S.teams.map(t=>t.score));out=S.pool.filter(p=>p.t>=0).map(p=>[p.n,S.teams[p.t].score===mx?10:2])}}
  if(!out||!out.length)return null;
  if(meta.tour.md==='teams'){const av=[0,1].map(t=>{const m=out.filter(([n])=>pl.some(p=>p.name===n&&p.t===t));return m.length?m.reduce((s,x)=>s+x[1],0)/m.length:0});return [[0,av[0]>=av[1]?10:7],[1,av[1]>=av[0]?10:7]]}
  return out}
let tourBusy=null;
setInterval(()=>{if(!tourOn()||!isHost()||!curGame||meta.tour.gs!==curGs||tourBusy===curGs)return;let p=null;try{p=tourPts()}catch(e){console.warn('tour',e);return}if(!p)return;tourBusy=curGs;const t=meta.tour;if(t.gt)JX.durAdd(curGame,t.gt);
  update(R('meta/tour'),{H:(t.H||[]).concat([{id:curGame,p}]),i:(t.i||0)+1,gs:null}).then(()=>toast('🏆 انحسبت نقاط البطولة')).catch(()=>{tourBusy=null})},700);
function renderTour(){const el=$('#tour'),b=$('#tourb');if(!el)return;const t=meta&&meta.tour,H=isHost();b.hidden=!H||!!t||isScreen();el.hidden=!t;if(!t)return;
  const L=t.L||[],i=t.i||0,S=tourSum(t),nmO=k=>t.md==='teams'?`<span style="color:${tInfo(+k).c}">${tInfo(+k).sh} ${esc(tInfo(+k).n)}</span>`:JX.av(k)+esc(k);const over=i>=L.length,top=S.filter(x=>x[1]===S[0][1]),played=(t.H||[]).length;
  const rows=`<div class="trr">${S.slice(0,30).map((x,j)=>{const r=rkOf(S,j);return `<div class="${played&&!r?'a':''}"><i>${played?['🥇','🥈','🥉'][r]||r+1:'•'}</i><span>${nmO(x[0])}</span><small>${x[2]&&!(t.st==='done')?'&lrm;+'+x[2]:''}</small><b>${x[1]}</b></div>`}).join('')}</div>`;
  if(t.st==='done'){el.innerHTML=`<div class="trk"><span>🏆</span><small>${top.length>1?'أبطال السهرة':'بطل السهرة'}</small><b>${played?top.map(x=>t.md==='teams'?nmO(x[0]):esc(x[0])).join(' و'):'ما انلعبت ألعاب'}</b></div>${played?JX.podium(S.map(x=>({s:x[1],...(t.md==='teams'?{n:tInfo(x[0]).n,c:tInfo(x[0]).c,t:teamPlayers().filter(p=>p.t===x[0]).map(p=>p.name)}:{n:x[0]})})),{game:'🏆 بطولة السهرة'}):''}${rows}${H?`<button class="b3 sm" data-tact="new">🏆 بطولة جديدة</button><button class="b3 sm" data-tact="hide">إخفاء</button>`:''}`;return}
  const nx=!over&&gById(L[i].id);const tie=over&&top.length>1&&played;
  el.innerHTML=`<div class="trh"><h3>🏆 بطولة السهرة</h3><em>${over?'خلصت الألعاب':`لعبة ${i+1} من ${L.length}`}</em></div>${rows}<ol class="trl">${L.map((x,j)=>`<li class="${j<i?'d':j===i?'n':''}">${gById(x.id).icon} ${esc(gById(x.id).name)}</li>`).join('')}</ol>
  ${H?(over?(tie?`<p class="small">تعادل على المركز الأول! لعبة زيادة والكل يلعب، ونكمل لين يتقدم واحد</p><button class="b1" data-tact="tie">⚔️ لعبة حسم</button>`:`<button class="b1" data-tact="end">🏁 توّج البطل</button>`):`<button class="b1" data-tact="play">▶ ابدأ ${esc(nx.name)}</button>`)+`<div class="trow">${over?'':'<button class="b3 sm" data-tact="skip">⏭ تخطَّها</button>'}<button class="b3 sm" data-tact="edit">✏️ ${over?'أضف ألعاب':'عدّل الألعاب'}</button></div>${over&&!tie?'':'<button class="lnk" data-tact="stop">أنهِ البطولة الحين</button>'}`:`<p class="small">${over?'ننتظر المضيف يتوّج البطل':'اللعبة الجاية: '+esc(nx.name)}</p>`}`}
function tourEnd(){const t=meta.tour;update(R('meta/tour'),{st:'done'}).then(()=>{if(!(t.H||[]).length)return;const S=tourSum(t),W=S.filter(x=>x[1]===S[0][1]);JX.hallTour(W.flatMap(x=>t.md==='teams'?teamPlayers().filter(p=>p.t===+x[0]).map(p=>p.name):[x[0]]))}).catch(()=>toast('ما ضبط، جرّب مرة ثانية'))}
$('#tourb').addEventListener('click',()=>openTour(false));
$('#tour').addEventListener('click',e=>{const b=e.target.closest('[data-tact]');if(!b||!isHost())return;const t=meta.tour,a=b.dataset.tact,up=o=>update(R('meta/tour'),o).catch(()=>toast('ما ضبط، جرّب مرة ثانية'));
  if(a==='play')tourPlay();else if(a==='skip')confirmBox('تتخطون '+gById(t.L[t.i||0].id).name+'؟','ما تنحسب عليها نقاط','إيه، نتخطاها',()=>{const L=t.L.slice();L.splice(t.i||0,1);up({L:L.length?L:null})});
  else if(a==='edit')openTour(true);else if(a==='end')tourEnd();
  else if(a==='tie'){const g=gById('kahoot');up({L:(t.L||[]).concat([{id:'kahoot',c:{...defCfg(g),mode:t.md,rounds:5}}])}).then(()=>setTimeout(tourPlay,250))}
  else if(a==='stop')confirmBox('تنهون البطولة الحين؟','ينتوّج صاحب أعلى نقاط للحين','إيه، أنهها',tourEnd);
  else if(a==='new'){update(R('meta'),{tour:null}).then(()=>openTour(false))}else if(a==='hide')update(R('meta'),{tour:null})});

/* جدول السهرة */
/* بطل الجمعة: كل فوز (لحاله أو مع فريقه) ينحسب للاعب */
function champ(s){const c={};s.forEach(x=>(x.wn||[]).forEach(n=>c[n]=(c[n]||0)+1));const a=Object.entries(c).sort((x,y)=>y[1]-x[1]);if(!a.length)return '';const top=a[0][1];const kings=a.filter(x=>x[1]===top).map(x=>x[0]);
  return `<div class="champ"><span>👑</span><div><small>${kings.length>1?'أبطال الجمعة للحين':'بطل الجمعة للحين'}</small><b>${kings.map(esc).join(' و')}</b></div><em>${top===1?'فوز واحد':top===2?'فوزين':top<=10?top+' انتصارات':top+' فوز'}</em></div><div class="chl">${a.slice(0,10).map(([n,k])=>`<span>${['🥇','🥈','🥉'][new Set(a.map(x=>x[1]).filter(v=>v>k)).size]||''} ${esc(n)} <b>${k}</b></span>`).join('')}</div>`}
function renderSession(){const el=$('#sess');const s=(meta&&meta.session)||[];el.hidden=!s.length||tourOn();if(el.hidden)return;
  const w=[0,0];s.forEach(x=>{if(x.w===0||x.w===1)w[x.w]++});
  $('#sessb').innerHTML=`<div class="tcols">${[0,1].map(t=>`<div class="tsc" style="--tc:${tInfo(t).c}"><i>${tInfo(t).sh}</i>${esc(tInfo(t).n)}<b>${w[t]}</b></div>`).join('')}</div>
  ${champ(s)}<ol class="sl">${s.slice().reverse().slice(0,12).map(x=>`<li><span>${esc(x.name)}</span><b>${x.solo?'🏅 '+esc(x.solo):x.w===0||x.w===1?`<span style="color:${tInfo(x.w).c}">${tInfo(x.w).sh} ${esc(tInfo(x.w).n)}</span>`:(x.wn&&x.wn.length?'🏅 '+esc(x.wn.join(' و')):'—')}</b></li>`).join('')}</ol>`}

/* QR */
/* المضيف يستبعد لاعب من داخل اللعبة (بدون الرجوع للغرفة) */
function showPlayers(){if(!isHost())return;const o=$('#qr');const draw=()=>{const pl=Object.entries(members||{}).filter(([u,m])=>m&&m.name&&u!==uid&&m.role!=='screen');
  o.innerHTML=`<div class="box"><h3 style="justify-content:center">👥 اللاعبين</h3><p style="text-align:center;margin:0 0 8px">اللي تستبعده يطلع من اللعبة ومن الغرفة، ويقدر يرجع بالكود</p><div class="kpl">${pl.length?pl.map(([u,m])=>`<div class="kpr"><span class="${m.on===false?'off':''}">${esc(m.name)}${m.on===false?' <small>(منقطع)</small>':''}</span><button type="button" class="b3" data-kx="${u}">🚪 استبعد</button></div>`).join(''):'<p style="text-align:center">ما فيه لاعبين غيرك</p>'}</div><button class="b3" data-no>إغلاق</button></div>`};
  draw();o.hidden=false;o.onclick=e=>{const k=e.target.closest('[data-kx]');if(k){const u=k.dataset.kx,m=members[u];if(k.dataset.arm){remove(R('members/'+u)).then(()=>{toast('طلع '+(m?m.name:''));setTimeout(draw,300)}).catch(()=>toast('ما ضبط، جرّب مرة ثانية'))}else{k.dataset.arm='1';k.textContent='متأكد؟ اضغط مرة ثانية'}return}
    if(e.target.closest('[data-no]')||e.target===o)o.hidden=true}}
function showQR(){const o=$('#qr');let svg='';try{const q=qrcode(0,'M');q.addData(link());q.make();svg=q.createSvgTag({cellSize:6,margin:2,scalable:true})}catch(e){svg='<p>ما قدرنا نسوي الرمز</p>'}
  o.innerHTML=`<div class="box" style="text-align:center"><h3 style="justify-content:center">امسح وادخل الغرفة</h3><div class="qrw">${svg}</div><b class="qcode">${code}</b><button class="b3" data-no>إغلاق</button></div>`;o.hidden=false;o.onclick=e=>{if(e.target.closest('[data-no]')||e.target===o)o.hidden=true}}

/* تنظيف الغرف الأقدم من 24 ساعة (عبر الفهرس) */
async function sweep(){try{const ix=(await get(ref(db,'idx'))).val()||{};const lim=Date.now()+offset-24*3600e3;
  for(const [c,ts] of Object.entries(ix)){if(typeof ts==='number'&&ts<lim){try{await remove(ref(db,'rooms/'+c))}catch(e){}try{await remove(ref(db,'idx/'+c))}catch(e){}}}}catch(e){console.warn('sweep',e&&e.code)}}

/* أحداث */
$('#teams').addEventListener('click',e=>{
  const j=e.target.closest('[data-tjoin]');if(j){setTeam(uid,+j.dataset.tjoin);return}
  const p=e.target.closest('[data-tp]');if(p&&isHost()){playerSheet(p.dataset.tp);return}
  if(e.target.closest('#tsplit')){splitTeams();return}
  if(e.target.closest('#caprot')){update(R('meta'),{caprot:!meta.caprot}).catch(()=>{});return}
  const tn=e.target.closest('[data-tname]');if(tn){const t=+tn.dataset.tname;const other=tInfo(1-t).n;let n;do{n=TNAMES[Math.floor(Math.random()*TNAMES.length)]}while(n===other||n===tInfo(t).n);update(R('meta/teams/'+t),{n}).catch(()=>{})}
});
$('#tglist').addEventListener('click',e=>{const c=e.target.closest('[data-tg]');if(!c)return;if(!isHost()){toast('المضيف بس يختار اللعبة 👑');return}const g=TGR().find(x=>x.id===c.dataset.tg);const lk=tgLock(g);if(lk){toast(lk);return}openSettings(g)});
$('#again').addEventListener('click',again);
$('#qrb').addEventListener('click',showQR);
/* مسح باركود الغرفة */
let scanStream=null,scanT=0;
function stopScan(){try{clearTimeout(scanT);if(scanStream)scanStream.getTracks().forEach(t=>t.stop())}catch(e){}scanStream=null}
function gotScan(txt){let c='';try{const u=new URL(txt);c=(u.searchParams.get('r')||'')}catch(e){c=txt}c=String(c).replace(/\D/g,'').slice(0,4);if(c.length!==4)return false;
  stopScan();$('#qr').hidden=true;$('#cd').value=c;const jh=$('#joinhint');jh.hidden=false;jh.textContent='تدخل غرفة '+c+' — اكتب اسمك واضغط دخول';
  const nm=$('#nm').value.trim();if(nm)joinRoom(c);else{$('#nm').focus();toast('اكتب اسمك واضغط دخول')}return true}
async function openScan(){const o=$('#qr');
  const how=`<ol class="scanhow"><li>افتح كاميرا جوالك العادية</li><li>وجّهها على الباركود اللي في جوال المضيف (زر QR في الغرفة)</li><li>اضغط الرابط اللي يطلع لك، ويفتح لك الغرفة والكود جاهز</li></ol>`;
  if(!('BarcodeDetector' in window)||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
    o.innerHTML=`<div class="box"><h3 style="justify-content:center">ادخل بالباركود</h3>${how}<button class="b3" data-no>تمام</button></div>`;o.hidden=false;o.onclick=e=>{if(e.target.closest('[data-no]')||e.target===o)o.hidden=true};return}
  o.innerHTML=`<div class="box" style="text-align:center"><h3 style="justify-content:center">وجّه الكاميرا على باركود الغرفة</h3><div class="scanw"><video playsinline muted></video><i></i></div><p class="small" id="scanmsg">الباركود يطلع عند المضيف من زر QR</p><button class="b3" data-no>إلغاء</button></div>`;
  o.hidden=false;o.onclick=e=>{if(e.target.closest('[data-no]')||e.target===o){stopScan();o.hidden=true}};
  try{scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});const v=o.querySelector('video');v.srcObject=scanStream;await v.play();
    const det=new BarcodeDetector({formats:['qr_code']});
    const loop=async()=>{if(!scanStream)return;try{const r=await det.detect(v);for(const x of r){if(gotScan(x.rawValue))return}}catch(e){}scanT=setTimeout(loop,250)};loop()}
  catch(e){stopScan();o.innerHTML=`<div class="box"><h3 style="justify-content:center">ما قدرنا نفتح الكاميرا</h3>${how}<button class="b3" data-no>تمام</button></div>`;o.onclick=ev=>{if(ev.target.closest('[data-no]')||ev.target===o)o.hidden=true}}}
$('#scan').addEventListener('click',openScan);
$('#scrb').addEventListener('click',()=>{const on=$('#scrb').getAttribute('aria-pressed')!=='true';$('#scrb').setAttribute('aria-pressed',String(on));$('#nmrow').hidden=on;if(on){$('#mk').hidden=true;$('#orrow').hidden=true;$('#ownl')&&($('#ownl').hidden=true);$('#cd').focus()}else ownerUI()});

/* إبقاء الشاشة شغّالة داخل الغرفة */
let wl=null;
async function keepAwake(){try{if(!code||!('wakeLock' in navigator)||document.visibilityState!=='visible'||wl)return;wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}catch(e){wl=null}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){keepAwake();if(code&&uid&&members[uid])markOnline()}});
document.addEventListener('click',keepAwake,{passive:true});

/* بداية */
(async()=>{
  const qp=new URLSearchParams(location.search),rc=(qp.get('r')||'').replace(/\D/g,'').slice(0,4);
  const p=lsGet();if(p&&p.name&&!p.scr)$('#nm').value=p.name;if(p&&p.scr&&(!rc||rc===p.code))$('#scrb').setAttribute('aria-pressed','true');
  if(rc){$('#cd').value=rc;const jh=$('#joinhint');jh.hidden=false;jh.textContent='تدخل غرفة '+rc+' — اكتب اسمك واضغط دخول'}
  await new Promise(ok=>{const u=onAuthStateChanged(auth,x=>{u();ok(x)})});
  if(auth.currentUser)uid=auth.currentUser.uid;
  const target=rc||(p&&p.code);
  if(uid&&p&&p.name&&target&&(!rc||rc===p.code)){const ok=await joinRoom(target,p.name,true);if(ok){$('#boot').hidden=true;return}}
  pane('s-start');$('#boot').hidden=true;
  if(rc)setTimeout(()=>$('#nm').focus(),200);
})();
