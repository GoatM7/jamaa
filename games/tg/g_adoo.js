/* عدّوا للعشرين — كل واحد يقول رقم، ولو تكلم اثنين مع بعض نرجع للصفر */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const team=E=>E.pub.cfg.mode==='teams';
function arena(E,ctx){return ctx.players().filter(p=>p.on&&(!team(E)||p.t===E.pub.cur))}
function start(E,ctx){if(team(E)){E.pub.tr=(E.pub.tr||0)+1;if(E.pub.tr>2*(+E.pub.cfg.rounds||1))return finish(E,ctx);E.pub.cur=(E.pub.tr-1)%2===0?E.eng.first:1-E.eng.first}
  E.pub.n=0;E.pub.last=null;E.pub.best=E.pub.best||0;E.pub.tries=(E.pub.tries||0);E.pub.bump=null;E.pub.phase='play';E.eng.lastTs=0;ctx.setTimer(+E.pub.cfg.time||120,'play')}
function finish(E,ctx){if(team(E)){const s=E.pub.score,b=E.pub.tbest||{};let w=s[0]===s[1]?((b[0]||0)===(b[1]||0)?-1:((b[0]||0)>(b[1]||0)?0:1)):(s[0]>s[1]?0:1);if(s[0]===s[1]&&w>=0)E.pub.score[w]+=0;ctx.end({w,byBest:s[0]===s[1]})}else ctx.end({w:-1,coop:E.pub.won?1:0,best:E.pub.best,tries:E.pub.tries})}
TG.register({
  init(E,cfg){E.pub.goal=+cfg.goal||20;E.eng.first=Math.random()<.5?0:1;E.pub.phase='ready';E.pub.tries=0},
  ctl(E,c,a,ctx){if(c==='next'){const P=E.pub;if(P.phase==='rev'&&(team(E)?(P.tr||0)>=2*(+P.cfg.rounds||1):P.won))return finish(E,ctx);if(P.phase==='ready'||P.phase==='rev')start(E,ctx);else if(P.phase==='play'){P.phase='rev';ctx.clearTimer()}}},
  act(E,u,a,ctx){const P=E.pub;if(P.phase!=='play'||a.k!=='say')return;if(!arena(E,ctx).some(p=>p.uid===u))return;
    const ts=typeof a._ts==='number'?a._ts:ctx.now();const win=+P.cfg.win||700;
    if(P.last&&P.last.u===u&&ts-P.last.ts<win)return;
    if(P.n>0&&ts-E.eng.lastTs<win&&P.last&&P.last.u!==u){/* تصادم */P.bump={a:P.last.u,b:u,n:P.n,at:ctx.now()};P.tries++;P.n=0;P.last=null;E.eng.lastTs=0;ctx.log(`تصادم عند ${P.bump.n}: ${ctx.name(P.bump.a)} و${ctx.name(u)}`);return}
    if(P.last&&P.last.u===u){/* نفس الشخص مرتين متتالية = خطأ */P.bump={a:u,b:u,n:P.n,at:ctx.now(),self:1};P.tries++;P.n=0;P.last=null;E.eng.lastTs=0;return}
    P.n++;P.last={u,ts};E.eng.lastTs=ts;P.best=Math.max(P.best||0,P.n);if(team(E))P.tbest={...(P.tbest||{}),[P.cur]:Math.max((P.tbest||{})[P.cur]||0,P.n)};
    if(P.n>=P.goal){ctx.clearTimer();if(team(E)){P.score[P.cur]+=1}else P.won=true;P.phase='rev';P.done1=true}},
  timeout(E,k,ctx){if(k==='play'&&E.pub.phase==='play'){const P=E.pub;if(team(E)){P.score[P.cur]+=0}P.phase='rev'}},
  bar(V){const P=V.pub;if(P.phase==='ready'||P.phase==='rev'){const tm=P.cfg.mode==='teams';const done=tm?(P.tr||0)>=2*(+P.cfg.rounds||1):P.won;return [{c:'next',l:done?'🏁 النتيجة':(tm?'▶ دور الفريق التالي':'▶ نعيد المحاولة')}]}if(P.phase==='play')return [{c:'next',l:'⏹ أنهِ المحاولة'}];return []},
  view(V){const P=V.pub;const tm=P.cfg.mode==='teams';
    if(P.phase==='end'){const r=P.end;if(!tm)return `<div class="win"><div class="cup">${r.coop?'🎉':'😅'}</div><p class="big">${r.coop?'وصلتوا '+P.goal+'!':'أفضل رقم: '+r.best}</p><p class="hint">عدد التصادمات: ${r.tries}</p></div>`;return TG_winTeams(V)}
    if(P.phase==='ready')return `<div class="card" style="text-align:center"><div class="hic">${window.TG_ART?`<div class="hart">${window.TG_ART}</div>`:'🔢'}</div><p class="big" style="font-size:30px">عدّوا إلى ${P.goal}</p><p class="hint">كل واحد يضغط ويقول الرقم اللي بعده بصوت. لو ضغط اثنين مع بعض… نرجع للصفر!</p><p class="hint">${V.isHost?'اضغط ابدأ تحت':'ننتظر المضيف'}</p></div>`;
    const bump=P.bump&&V.now()-P.bump.at<2500;
    const playing=tm?V.myT===P.cur:true;
    if(P.phase==='rev')return `<div class="card" style="text-align:center"><p class="big">${P.n>=P.goal?'🎉 وصلتوا!':'انتهى الوقت ⏱'}</p><p class="hint">${tm?`${V.teams[P.cur].sh} ${esc(V.teams[P.cur].n)} • أعلى رقم: ${(P.tbest||{})[P.cur]||0}`:'أعلى رقم: '+(P.best||0)}</p></div>`;
    return `${tm?`<div class="card" style="text-align:center"><span class="tag" style="background:${V.teams[P.cur].c}">${V.teams[P.cur].sh} دور ${esc(V.teams[P.cur].n)}</span></div>`:''}
      <div class="card" style="text-align:center;${bump?'background:#ffd6d6':''}"><p class="cnt" id="cntn">${bump?'💥':P.n}</p><p class="hint">${bump?(P.bump.self?`${esc(V.name(P.bump.a))} ضغط مرتين ورا بعض! من جديد`:`تصادم! ${esc(V.name(P.bump.a))} و${esc(V.name(P.bump.b))}`):P.last?'آخر واحد: '+esc(V.name(P.last.u)):'ابدأوا من 1'} • الهدف ${P.goal}</p></div>
      ${playing&&V.role==='player'?`<button class="btn p bigb" data-say ${P.last&&P.last.u===V.me?'disabled':''}>${P.last&&P.last.u===V.me?'استنى غيرك':'أقول '+(P.n+1)}</button>`:'<p class="hint">تفرّج 👀</p>'}`}
});
let lastN=-1,lastB=0;setInterval(()=>{const P=TGV.pub;if(!P||P.phase!=='play')return;if(P.n!==lastN){if(P.n>0){TG.SND.pop();try{if(P.cfg.speak&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(String(P.n));u.lang='ar-SA';speechSynthesis.cancel();speechSynthesis.speak(u)}}catch(e){}}lastN=P.n}
  if(P.bump&&P.bump.at!==lastB){lastB=P.bump.at;TG.SND.bad();TGV.flash('#ef3b3b');TGV.vib([80,40,80])}},120);
document.addEventListener('click',e=>{if(e.target.closest('[data-say]')){TGV.act({k:'say'});TGV.vib(20)}});
document.getElementById('gamecss').textContent=`.bigb{min-height:110px!important;font-size:30px!important}`;
})();
