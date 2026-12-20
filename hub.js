import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,signInAnonymously,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getDatabase,ref,get,set,update,remove,onValue,onDisconnect,serverTimestamp,runTransaction} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';
import {firebaseConfig} from './firebase-config.js';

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
  return Object.entries(members).filter(([u,m])=>m&&m.name&&(hostPlays()||u!==(meta&&meta.host))).sort((a,b)=>(a[1].j||0)-(b[1].j||0)).map(([u,m])=>({uid:u,name:m.name,c:m.c||0,off:m.on===false}));
}
window.__room={
  get me(){return uid},
  ns:AS,
  _dbg:()=>({pubV,privV,meta,uid,code,curGame,gs:gameSubs.size}),
  hostPlays,
  players:playerList,
  now:()=>Date.now()+offset,
  toast,
  sendPriv:(u,m)=>set(R('priv/'+u),clean(m)).catch(e=>console.warn('priv',e)),
  clearPrivs:()=>set(R('priv'),null).catch(()=>{}),
  act:o=>set(R('act/'+uid),clean({...o,_n:Date.now()+Math.random()})).catch(e=>{console.warn(e);toast('ما وصل اختيارك، تأكد من النت')}),
  setPub:o=>set(R('pub'),o==null?null:clean({...o,_t:Date.now()+offset})).catch(e=>console.warn('pub',e)),
  onPub:f=>{const s={t:'pub',f};gameSubs.add(s);setTimeout(()=>f(pubV),0);return()=>gameSubs.delete(s)},
  onPriv:f=>{const s={t:'priv',f};gameSubs.add(s);setTimeout(()=>{if(privV)f(privV)},0);return()=>gameSubs.delete(s)},
  onPlayers:f=>{const s={t:'pl',f};gameSubs.add(s);return()=>gameSubs.delete(s)},
  onAct:f=>{const s={f,seen:{}};actCbs.add(s);gameSubs.add({t:'act',s});setTimeout(()=>replayActs(s),0);return()=>actCbs.delete(s)},
  backToLobby
};
window.__hub={home:()=>{if(isHost())confirmBox('ترجعون للغرفة؟','اللعبة تتسكّر عند الكل','إيه، رجعنا',backToLobby);else toast('المضيف هو اللي يرجّع الكل للغرفة')},games:GAMES};
const emit=(t,v)=>gameSubs.forEach(s=>{if(s.t===t)try{s.f(v)}catch(e){console.error(e)}});
let actsV={};
function replayActs(s){Object.entries(actsV).forEach(([u,a])=>fireAct(s,u,a))}
function fireAct(s,u,a){if(!a||u===uid)return;const k=String(a._n);if(s.seen[u]===k)return;s.seen[u]=k;const o={...a};delete o._n;try{s.f(u,o)}catch(e){console.error(e)}}

/* الدخول */
onValue(ref(db,'.info/serverTimeOffset'),s=>{offset=s.val()||0});
onValue(ref(db,'.info/connected'),s=>{connected=!!s.val();if(connected&&code&&uid&&members[uid])markOnline()});
function markOnline(){const r=R('members/'+uid+'/on');onDisconnect(r).set(false);set(r,true).catch(()=>{})}

async function ensureAuth(){if(auth.currentUser){uid=auth.currentUser.uid;return uid}const c=await signInAnonymously(auth);uid=c.user.uid;return uid}

function cleanName(){return ($('#nm').value||'').trim().replace(/\s+/g,' ').slice(0,16)}
async function createRoom(){
  const name=cleanName();if(!name){setErr('اكتب اسمك أول');$('#nm').focus();return}
  setErr('');busy(true);
  try{
    await ensureAuth();
    const prev=lsGet();
    if(prev&&prev.code&&prev.host){try{const pm=(await get(ref(db,'rooms/'+prev.code+'/meta'))).val();if(pm&&pm.host===uid)await remove(ref(db,'rooms/'+prev.code))}catch(e){}}
    let made=null;
    for(let t=0;t<12&&!made;t++){
      const c=String(1000+Math.floor(Math.random()*9000));
      const res=await runTransaction(ref(db,'rooms/'+c+'/meta'),cur=>{if(cur&&cur.ts&&Date.now()+offset-cur.ts<12*3600e3&&cur.host!==uid)return;return {host:uid,hp:true,ts:Date.now()+offset,game:null,gs:0}}).catch(()=>null);
      if(res&&res.committed)made=c;
    }
    if(!made)throw new Error('nocode');
    code=made;
    await update(R(),{members:null,pub:null,priv:null,act:null});
    await set(R('members/'+uid),{name,c:0,j:serverTimestamp(),on:true});
    lsSet({code,name,host:true});enterRoom();
  }catch(e){console.error(e);setErr('ما قدرنا نسوي الغرفة، تأكد من النت وجرّب مرة ثانية')}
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
    if(Object.entries(ms).some(([u,x])=>u!==uid&&x&&x.name===name)){if(!silent)setErr('فيه أحد بنفس الاسم في الغرفة، غيّر اسمك شوي');busy(false);return false}
    code=c;
    if(ms[uid]){await update(R('members/'+uid),{name,on:true})}
    else{const usedC=Object.values(ms).map(x=>x&&x.c);let col=0;while(usedC.includes(col))col++;await set(R('members/'+uid),{name,c:col,j:serverTimestamp(),on:true})}
    lsSet({code,name,host:m.host===uid});enterRoom();busy(false);return true;
  }catch(e){console.error(e);if(!silent)setErr('ما قدرنا ندخل، تأكد من النت والكود');busy(false);return false}
}

function enterRoom(){
  unsubs.forEach(f=>f());unsubs=[];
  history.replaceState(null,'',location.pathname+'?r='+code+(AS?'&as='+AS:''));
  $('#code').textContent=code;pane('s-lobby');markOnline();keepAwake();
  unsubs.push(onValue(R('meta'),s=>{const m=s.val();const was=meta;meta=m;if(!m){kicked('الغرفة انقفلت');return}onMeta(was)}));
  unsubs.push(onValue(R('members'),s=>{members=s.val()||{};if(code&&uid&&!members[uid]&&meta){kicked('طلعت من الغرفة');return}renderLobby();emit('pl',playerList());checkHost()}));
  unsubs.push(onValue(R('pub'),s=>{pubV=s.val();emit('pub',pubV)}));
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
    try{if(isHost())await remove(R());else await remove(R('members/'+uid))}catch(e){}
    leaveLocal();
  });
}

function onMeta(was){
  watchActs(isHost());
  $('#hostopts').hidden=!isHost();$('#pickbox').hidden=!isHost();$('#waitbox').hidden=isHost();
  $('#hp').setAttribute('aria-pressed',String(hostPlays()));
  const p=lsGet();if(p)lsSet({...p,host:isHost()});
  renderLobby();checkHost();
  const g=meta.game||null,gs=meta.gs||0;
  if(g&&(g!==curGame||gs!==curGs||curMode!==(isHost()?'host':'player')))openGame(g,gs);
  else if(!g&&curGame)closeGame();
}
function renderLobby(){
  if(!meta)return;const pl=Object.entries(members).filter(([u,m])=>m&&m.name).sort((a,b)=>(a[1].j||0)-(b[1].j||0));
  $('#pn').textContent=`(${pl.length})`;
  $('#pl').innerHTML=pl.map(([u,m])=>`<span class="pc ${m.on===false?'off':''} ${u===uid?'me':''}"><span class="av" style="--k:${PCOL[(m.c||0)%PCOL.length]}">${esc(m.name.charAt(0))}</span>${esc(m.name)}${u===meta.host?`<span class="cr">المضيف${meta.hp===false?' (يدير بس)':''}</span>`:''}${m.on===false?'<span class="wt">غير متصل</span>':''}${isHost()&&u!==uid?`<button class="kx" type="button" data-kick="${u}" aria-label="إخراج ${esc(m.name)}">×</button>`:''}</span>`).join('');
  $('#waitt').textContent=members[meta.host]?`${members[meta.host].name} يختار اللعبة…`:'المضيف يختار اللعبة…';
}
let hoT=null;
function checkHost(){
  clearTimeout(hoT);if(!meta||isHost()){$('#hostoff').hidden=true;return}
  const h=members[meta.host];const off=!h||h.on===false;
  if(!off){$('#hostoff').hidden=true;return}
  hoT=setTimeout(()=>{const h2=members[meta&&meta.host];if(meta&&!isHost()&&(!h2||h2.on===false))$('#hostoff').hidden=false},20000);
}
async function claimHost(){
  try{await update(R('meta'),{host:uid,game:null,gs:(meta.gs||0)+1});await set(R('pub'),null);await set(R('priv'),null);await set(R('act'),null);$('#hostoff').hidden=true;toast('صرت المضيف')}
  catch(e){console.error(e);toast('ما قدرنا، يمكن المضيف رجع')}
}

/* اللعبة */
const stage=$('#stage'),frame=$('#frame'),hub=$('#hub');
function openGame(id,gs){
  const g=GAMES.find(x=>x.id===id);if(!g)return;
  gameSubs=new Set();actCbs=new Set();
  curGame=id;curGs=gs;curMode=isHost()?'host':'player';
  frame.src=g.file+'?net='+curMode+'&gs='+gs;stage.style.background=g.bg;stage.classList.add('on');hub.classList.add('off');
}
function closeGame(){
  gameSubs=new Set();actCbs=new Set();curGame=null;curGs=null;curMode=null;
  hub.classList.remove('off');stage.classList.remove('on');setTimeout(()=>{if(!curGame)frame.removeAttribute('src')},60);
}
async function startGame(id){
  if(!isHost())return;
  const g=GAMES.find(x=>x.id===id);
  const n=playerList().length;
  try{await update(R(),{pub:null,priv:null,act:null,'meta/game':id,'meta/gs':(meta.gs||0)+1})}catch(e){console.error(e);toast('ما قدرنا نفتح اللعبة')}
}
async function backToLobby(){if(!isHost())return;try{await update(R(),{pub:null,priv:null,act:null,'meta/game':null})}catch(e){}}

/* أحداث */
$('#mk').addEventListener('click',createRoom);
$('#jn').addEventListener('click',()=>joinRoom($('#cd').value));
$('#cd').addEventListener('input',e=>{e.target.value=digits(e.target.value).slice(0,4);setErr('')});
$('#nm').addEventListener('input',()=>setErr(''));
$('#cd').addEventListener('keydown',e=>{if(e.key==='Enter')joinRoom($('#cd').value)});
$('#nm').addEventListener('keydown',e=>{if(e.key==='Enter'){if(($('#cd').value||'').length===4)joinRoom($('#cd').value);else $('#nm').blur()}});
$('#leave').addEventListener('click',leaveRoom);
$('#hp').addEventListener('click',()=>{if(!isHost())return;update(R('meta'),{hp:!hostPlays()}).catch(()=>{})});
$('#pl').addEventListener('click',e=>{const k=e.target.closest('[data-kick]');if(!k||!isHost())return;const u=k.dataset.kick,m=members[u];confirmBox(`تطلّع ${m?m.name:''}؟`,'يقدر يرجع بنفس الكود','إيه، طلّعه',()=>remove(R('members/'+u)).catch(()=>{}))});
$('#list').addEventListener('click',e=>{const c=e.target.closest('.gc');if(!c)return;startGame(c.dataset.id)});
const link=()=>location.origin+location.pathname+'?r='+code;
$('#share').addEventListener('click',async()=>{const t=`تعال العب معنا في جمعة 🎉\nالكود: ${code}`;try{if(navigator.share){await navigator.share({title:'جمعة',text:t,url:link()});return}}catch(e){if(e&&e.name==='AbortError')return}try{await navigator.clipboard.writeText(t+'\n'+link());toast('نسخت الرابط، الصقه للربع')}catch(e){prompt('انسخ الرابط:',link())}});
$('#copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(code);toast('نسخت الكود '+code)}catch(e){toast('الكود: '+code)}});
$('#claim').addEventListener('click',()=>confirmBox('تصير أنت المضيف؟','اللعبة الحالية بتوقف وترجعون للغرفة','إيه، أصير المضيف',claimHost));

/* إبقاء الشاشة شغّالة داخل الغرفة */
let wl=null;
async function keepAwake(){try{if(!code||!('wakeLock' in navigator)||document.visibilityState!=='visible'||wl)return;wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}catch(e){wl=null}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){keepAwake();if(code&&uid&&members[uid])markOnline()}});
document.addEventListener('click',keepAwake,{passive:true});

/* بداية */
(async()=>{
  const qp=new URLSearchParams(location.search),rc=(qp.get('r')||'').replace(/\D/g,'').slice(0,4);
  const p=lsGet();if(p&&p.name)$('#nm').value=p.name;
  if(rc){$('#cd').value=rc;const jh=$('#joinhint');jh.hidden=false;jh.textContent='تدخل غرفة '+rc+' — اكتب اسمك واضغط دخول'}
  await new Promise(ok=>{const u=onAuthStateChanged(auth,x=>{u();ok(x)})});
  if(auth.currentUser)uid=auth.currentUser.uid;
  const target=rc||(p&&p.code);
  if(uid&&p&&p.name&&target&&(!rc||rc===p.code)){const ok=await joinRoom(target,p.name,true);if(ok){$('#boot').hidden=true;return}}
  pane('s-start');$('#boot').hidden=true;
  if(rc)setTimeout(()=>$('#nm').focus(),200);
})();
