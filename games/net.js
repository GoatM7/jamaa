/* جمعة أونلاين — طبقة الربط داخل كل لعبة (تشتغل فقط لما اللعبة مفتوحة من غرفة) */
let N_ns='';
window.NET=(function(){
  let R=null;
  try{R=parent!==window&&parent.__room?parent.__room:null}catch(e){R=null}
  const q=new URLSearchParams(location.search);
  if(!R||!q.get('net'))return null;
  const mode=q.get('net')==='host'?'host':'player';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const PCOL=['#4b3fd9','#10bfa4','#ff5f45','#8b5cf6','#f59e0b','#0ea5e9','#e2489f','#16a34a','#ef4444','#6366f1','#14b8a6','#a855f7','#d97706','#0891b2','#be185d','#65a30d'];
  const N={R,mode,ns:()=>N_ns,host:mode==='host',player:mode==='player',tv:q.get('tv')==='1',me:R.me,esc,PCOL,privOn:false,_ap:[],_pv:[],_pb:[]};
  document.documentElement.classList.add('net',mode==='host'?'net-host':'net-player');
  /* جوال اللاعب ما يحفظ حالة اللعبة (عشان ما يخرّب لعبته المحفوظة على جواله) */
  if(mode==='player'){window.addEventListener('storage',e=>e.stopImmediatePropagation(),true);const si=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(this===window.localStorage&&!/^jm_/.test(k))return;return si.call(this,k,v)}}
  N_ns=R.ns||'';
  N.hostPlays=()=>!!R.hostPlays();
  N.players=()=>R.players();
  N.byUid=u=>R.players().find(p=>p.uid===u)||null;
  N.byName=n=>R.players().find(p=>p.name===n)||null;
  N.now=()=>R.now();
  /* اختيارات سريعة لعدد الجولات (تنضاف جنب العداد في إعدادات الألعاب الأصلية) */
  N.endChips=(opts,cur,pp)=>{if(!document.getElementById('endchcss')){const st=document.createElement('style');st.id='endchcss';st.textContent='.row:has(.endch){flex-wrap:wrap}.endch{flex-basis:100%;order:5;display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.endch button{font:inherit;font-weight:700;font-size:14px;padding:6px 12px;border-radius:999px;border:2px solid #141026;background:#fff;color:#141026;cursor:pointer}.endch button.on{background:#141026;color:#fff}';document.head.appendChild(st)}
    return '<div class="endch">'+(pp?`<button type="button" data-a="endSet" data-v="${pp}" class="${+cur===pp?'on':''}">🔁 دور لكل لاعب (${pp})</button>`:'')+opts.map(v=>`<button type="button" data-a="endSet" data-v="${v}" class="${+cur===v?'on':''}">${v}</button>`).join('')+'</div>'};
  /* سجل الجمعة في الغرفة: الفايزين (كلهم لو تعادلوا) */
  N.addSession=o=>{try{if(N.host&&R&&R.addSession)R.addSession(o)}catch(e){}};
  N.toast=t=>{try{R.toast(t)}catch(e){}};
  let ridC=0;N.rid=()=>Date.now().toString(36)+'-'+(ridC++);

  /* رسائل خاصة */
  N.deliver=(uid,msg)=>{if(!uid)return;if(uid===N.me){const m=JSON.parse(JSON.stringify(msg));setTimeout(()=>N._priv(m),0)}else R.sendPriv(uid,msg)};
  N.clearPrivs=()=>{R.clearPrivs();if(N.host)setTimeout(()=>N._priv(null),0)};
  N.clearPriv=uid=>{if(uid===N.me)setTimeout(()=>N._priv(null),0);else R.sendPriv(uid,null)};
  let lastPriv,hasPriv=false,lastPubV,hasPub=false;
  N.onPriv=f=>{N._pv.push(f);if(hasPriv&&!N.host)setTimeout(()=>f(lastPriv),0)};
  N._priv=m=>N._pv.forEach(f=>{try{f(m)}catch(e){console.error(e)}});
  if(N.player)R.onPriv(m=>{hasPriv=true;lastPriv=m;N._priv(m)});
  /* أفعال اللاعبين */
  N.act=o=>{if(N.host){const c=JSON.parse(JSON.stringify(o));setTimeout(()=>N._act(N.me,c),0)}else R.act(o)};
  N.onAct=f=>N._ap.push(f);
  N._act=(u,o)=>N._ap.forEach(f=>{try{f(u,o)}catch(e){console.error(e)}});
  if(N.host)R.onAct((u,o)=>{if(u===N.me)return;N._act(u,o)});
  /* الحالة العامة */
  let lastPub='';
  N.pub=o=>{if(!N.host)return;const s=JSON.stringify(o||null);if(s===lastPub)return;lastPub=s;R.setPub(o||null)};
  N.onPub=f=>{N._pb.push(f);if(hasPub)setTimeout(()=>f(lastPubV),0)};
  if(N.player)R.onPub(p=>{hasPub=true;lastPubV=p;N._pb.forEach(f=>{try{f(p)}catch(e){console.error(e)}})});
  N.onPlayers=f=>R.onPlayers(f);
  /* الألعاب الأربع تبدأ من شاشة الإعدادات المشتركة في الغرفة: نطبّق الإعدادات مرة وحدة لكل فتحة لعبة (تحديث الصفحة ما يعيدها) */
  N.cfg=()=>{const m=R.meta&&R.meta();return m&&m.cfg&&m.cfg._old?m.cfg:null};
  N.auto=(S,save,run)=>{if(!N.host)return;const c=N.cfg(),gs=q.get('gs')+'@'+(R.code||'');if(!c||S._gs===gs)return;S._gs=gs;const live=S.g&&S.g.active&&S._room===R.code;S._room=R.code||null;save();if(c._resume&&live)return;run(c)};
  N.reopen=()=>{const id=location.pathname.split('/').pop().replace('.html','');R.reopen?R.reopen(id):parent.__hub.home()};

  /* ستايل مشترك */
  const st=document.createElement('style');
  st.textContent=`
  .net-player [data-mirror] [data-a],.net-player [data-mirror] .hubb{display:none!important}
  .net-player [data-mirror] [data-a].nkeep{display:revert!important}
  .net-player .hubb{display:none!important}
  .nw{display:grid;gap:14px;align-content:center;justify-items:center;text-align:center;min-height:100%;padding:10px 0}
  /* الأزرار اللي تحت شاشة الانتظار لازم تبان بدون نزول */
  .nw:not(:last-child){min-height:calc(100% - 84px)}.nwx{display:flex;flex-wrap:wrap;gap:6px 20px;justify-content:center}
  .net-player [data-a="skipW"],.net-player [data-mirror] .whoq{display:none!important}
  .nw h2{margin:0;font-size:clamp(24px,4.2vh,32px);line-height:1.3}
  .nw p{margin:0;opacity:.75;font-size:16px;line-height:1.6}
  .nw-list{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:520px}
  .nw-c{display:inline-flex;align-items:center;gap:6px;padding:6px 12px 6px 8px;border-radius:999px;background:rgba(127,127,127,.12);font-weight:700;font-size:15px;transition:.25s}
  .nw-c i{width:24px;height:24px;border-radius:8px;display:grid;place-items:center;color:#fff;font-style:normal;font-size:13px;background:var(--k)}
  .nw-c.ok{background:rgba(16,191,164,.18);box-shadow:inset 0 0 0 2px rgba(16,191,164,.55)}
  .nw-c.ok::after{content:"✓";color:#0e9f88;font-weight:900}
  .nw-c.off{opacity:.45}
  .nw-spin{width:54px;height:54px;border-radius:50%;border:5px solid rgba(127,127,127,.2);border-top-color:currentColor;animation:nwspin 1s linear infinite}
  @keyframes nwspin{to{transform:rotate(360deg)}}
  .nw-force{font:inherit;font-weight:700;font-size:15px;color:inherit;opacity:.7;background:none;border:0;text-decoration:underline;cursor:pointer;padding:10px;min-height:44px}
  #netw{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:24px;background:var(--netbg,#fff);color:var(--netfg,#1d1630);font-family:inherit}
  #netw[hidden]{display:none}
  #netpk{position:fixed;z-index:58;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 78px);left:10px;font:inherit;font-weight:800;font-size:11px;border:2px solid #fff;border-radius:18px;width:54px;height:54px;padding:0;background:#1d1630;color:#fff;box-shadow:0 8px 22px -6px rgba(0,0,0,.55);cursor:pointer;display:grid;place-items:center;align-content:center;gap:1px;line-height:1.1}
  #netpk[hidden]{display:none}
  #netpm{position:fixed;inset:0;z-index:70;background:rgba(10,8,20,.72);display:grid;place-items:center;padding:20px;backdrop-filter:blur(6px)}
  #netpm[hidden]{display:none}
  #netpm .pmb{background:#fff;color:#1d1630;border-radius:24px;padding:22px 20px;width:min(440px,100%);display:grid;gap:12px;text-align:center;max-height:86vh;overflow:auto}
  #netpm .pmw{font-size:clamp(30px,9vw,46px);font-weight:800;line-height:1.25}
  #netpm .pmx{font:inherit;font-weight:800;font-size:17px;border:0;border-radius:14px;min-height:50px;background:#1d1630;color:#fff;cursor:pointer}
  .nbadge{position:fixed;top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:57;font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px;background:rgba(29,22,48,.82);color:#fff;pointer-events:none;letter-spacing:.3px}
  `;
  document.head.appendChild(st);

  /* شاشة انتظار */
  N.waitHTML=o=>{
    const list=(o.list||[]).map(p=>`<span class="nw-c ${p.done?'ok':''} ${p.off?'off':''}">${window.JX?JX.av(p.name,'jxi'):''}${esc(p.name)}</span>`).join('');
    return `<div class="nw">${o.spin===false?'':'<div class="nw-spin"></div>'}<h2>${o.title||'ننتظر الباقين…'}</h2>${o.sub?`<p>${o.sub}</p>`:''}${list?`<div class="nw-list">${list}</div>`:''}${o.extra||''}${o.force?`<button class="nw-force" data-a="netForce">${o.forceT||'كمّل بدون اللي ما خلصوا'}</button>`:''}</div>`};

  /* غطاء انتظار للاعبين */
  const W=document.createElement('div');W.id='netw';W.hidden=true;document.body.appendChild(W);
  N.cover=(html)=>{if(html==null){W.hidden=true;return}W.innerHTML=html;W.hidden=false};

  /* شارة صغيرة */
  const B=document.createElement('div');B.className='nbadge';B.hidden=true;document.body.appendChild(B);
  N.badge=t=>{B.textContent=t||'';B.hidden=!t};

  /* زر "كلمتك / دورك" */
  const PK=document.createElement('button');PK.id='netpk';PK.hidden=true;PK.type='button';document.body.appendChild(PK);
  const PM=document.createElement('div');PM.id='netpm';PM.hidden=true;document.body.appendChild(PM);
  let pkHTML='',pkAuto=null;
  N.setPeek=(label,html)=>{pkHTML=html||'';PK.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><span>'+esc(label||'')+'</span>';PK.hidden=!label;if(!label)PM.hidden=true};
  N.openPeek=()=>{if(!pkHTML)return;PM.innerHTML=`<div class="pmb">${pkHTML}<button class="pmx" type="button" data-npx>إخفاء</button></div>`;PM.hidden=false;clearTimeout(pkAuto);pkAuto=setTimeout(()=>{PM.hidden=true},6000)};
  PK.addEventListener('click',e=>{e.stopPropagation();N.openPeek()});
  PM.addEventListener('click',e=>{e.stopPropagation();if(e.target===PM||e.target.closest('[data-npx]')){PM.hidden=true;clearTimeout(pkAuto)}});

  /* اعتراض الضغطات */
  N.handlers={};N.pass=[];
  document.addEventListener('click',e=>{
    if(e.target.closest('#netpk,#netpm'))return;
    const a=e.target.closest('[data-a]');if(!a)return;const k=a.dataset.a;
    if(k==='netForce'&&N.host){e.stopImmediatePropagation();e.preventDefault();N.onForce&&N.onForce();return}
    const active=N.player||N.privOn;
    if(!active)return;
    if(N.handlers[k]&&!a.disabled&&(N.player||a.closest('[data-npriv]'))){e.stopImmediatePropagation();e.preventDefault();N.handlers[k](a,e);return}
    if(N.player&&!N.pass.includes(k)){e.stopImmediatePropagation();e.preventDefault()}
  },true);

  /* مؤقت محلي للاعبين: spec={end,run,left,dur,sel,ring,circ,fmt,low} */
  let tmI=null,tmS=null;
  N.timer=spec=>{tmS=spec;clearInterval(tmI);if(!spec)return;const up=()=>{const s=tmS;if(!s)return;const left=s.run?Math.max(0,(s.end-N.now())/1000):Math.max(0,s.left||0);const el=document.querySelector(s.sel);if(!el)return;const n=Math.ceil(left);el.textContent=s.fmt==='mm:ss'?`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`:s.fmt==='s'?n+'s':String(n);if(s.ring){const r=document.querySelector(s.ring);if(r&&s.dur)r.style.strokeDashoffset=String((s.circ||326.7)*(1-left/s.dur))}if(s.fast!=null){const q=document.querySelector('#t-fast');if(q&&!q.hidden){const k=Math.ceil(left-s.fast),sv=q.querySelector('svg');q.className='catp '+(k>0?'on':'off');q.textContent=k>0?' نقطة سرعة: '+k:' راحت نقطة السرعة';if(sv)q.prepend(sv)}}if(s.lowCls){const lc=document.querySelector(s.lowCls.sel);if(lc)lc.classList.toggle(s.lowCls.c,left<=s.lowCls.at&&left>0)}};up();tmI=setInterval(up,250)};
  N.srvEnd=localEnd=>localEnd+(N.now()-Date.now());


  /* باركود الغرفة داخل قائمة اللعبة (للمضيف) */
  if(N.host&&R.showQR){
    const addQR=()=>{document.querySelectorAll('[data-a="quit"]').forEach(q=>{const box=q.parentElement;if(!box||box.querySelector('[data-nqr]'))return;const b=document.createElement('button');b.type='button';b.setAttribute('data-nqr','');b.className=q.classList.contains('mi')?'mi':'btn s';b.innerHTML=(q.classList.contains('mi')?'<span style="font-size:20px">📱</span>':'📱 ')+'باركود دخول لاعب جديد';box.insertBefore(b,q);if(R.showPlayers){const k=document.createElement('button');k.type='button';k.setAttribute('data-npl','');k.className=b.className;k.innerHTML=(q.classList.contains('mi')?'<span style="font-size:20px">👥</span>':'👥 ')+'اللاعبين (استبعاد لاعب)';box.insertBefore(k,q)}})};
    new MutationObserver(addQR).observe(document.body,{childList:true,subtree:true});addQR();
    document.addEventListener('click',e=>{if(e.target.closest('[data-nqr]')){e.stopImmediatePropagation();e.preventDefault();try{R.showQR()}catch(x){}}},true);document.addEventListener('click',e=>{if(e.target.closest('[data-npl]')){e.stopImmediatePropagation();e.preventDefault();try{R.showPlayers()}catch(x){}}},true);
  }

  /* لاعب رجع من جوال ثاني: المضيف يبدّل معرّفه في حالة اللعبة (S) عشان تبقى نقاطه */
  if(N.host){
    const swd=new Set(((R.meta()||{}).swaps||[]).map(x=>x[0]+'>'+x[1]));
    const sd=(o,a,b)=>{if(Array.isArray(o)){for(let i=0;i<o.length;i++){if(o[i]===a)o[i]=b;else if(o[i]&&typeof o[i]==='object')sd(o[i],a,b)}return}if(o&&typeof o==='object'){for(const k of Object.keys(o)){let v=o[k];if(v===a)v=b;else if(v&&typeof v==='object')sd(v,a,b);if(k===a){delete o[k];o[b]=v}else o[k]=v}}};
    R.onMeta(m=>{(m&&m.swaps||[]).forEach(([a,b])=>{const k=a+'>'+b;if(swd.has(k))return;swd.add(k);try{const st=window.__S?window.__S():null;if(st)sd(st,a,b)}catch(e){console.warn('swap',e)}})});
  }
  N.leave=()=>{try{R.backToLobby()}catch(e){}};
  return N;
})();
