/* جاوب عنه — توقّع جواب صاحب الدور */
(function(){
const Dt=()=>window.TG_DATA_jawib||{q:[]};
const G=TGROUND({kind:'choice',each:true,teamAvg:true,icon:'🪞',
  pool(ctx){return Dt().q},
  subject(E,ctx){let pl=ctx.players().filter(p=>p.on&&(G.util.solo(E)||p.t>=0));if(!pl.length)return null;
    /* جولة الحسم: صاحب الدور من غير المتعادلين (عشان المتعادلين كلهم يتوقعون) */
    if(E.pub.tb&&G.util.solo(E)&&E.pub.tbP){const o=pl.filter(p=>!E.pub.tbP.includes(p.uid));if(o.length)pl=o}
    /* صاحب الدور بترتيب ثابت: اللي يطلع يتخطاه الدور، وفي "دور لكل لاعب" كل واحد ياخذ نصيبه بس */
    if(E.pub.tb&&!G.util.solo(E)){if(E.eng.tbT0==null)E.eng.tbT0=Math.round(Math.random());let t=(E.eng.tbN||1)%2===1?E.eng.tbT0:1-E.eng.tbT0;let u=ctx.rot(t,pl.filter(p=>p.t===t),0);if(!u){t=1-t;u=ctx.rot(t,pl.filter(p=>p.t===t),0)}return u}
    if(E.pub.tb){const o=pl.filter(p=>!(E.pub.tbP||[]).includes(p.uid));return ctx.rot('tb',o.length?o:pl,0)}
    if(G.util.solo(E)){const pp=E.eng.pp||0;const u=ctx.rot('a',pl,pp);if(u&&pp)E.pub.n=E.pub.i+1+ctx.rotLeft('a',pl,pp);return u}
    let t=(E.eng.sT=(E.eng.sT==null?Math.round(Math.random()):1-E.eng.sT));let u=ctx.rot(t,pl.filter(p=>p.t===t),0);if(!u){t=1-t;u=ctx.rot(t,pl.filter(p=>p.t===t),0)}return u},
  swapSubj(E,ctx,cur){const so=G.util.solo(E),pl=ctx.players().filter(p=>p.on&&(so||p.t>=0));const pp=E.eng.pp||0;
    if(E.pub.tb&&so)return ctx.rotSwap('tb',pl,cur,0);
    if(so){const u=ctx.rotSwap('a',pl,cur,pp);if(u&&pp)E.pub.n=E.pub.i+1+ctx.rotLeft('a',pl,pp);return u}
    const t=ctx.teamOf(cur);return t<0?null:ctx.rotSwap(t,pl.filter(p=>p.t===t),cur,0)},
  prep(E,it,ctx){const o=ctx.shuffle(it.o.slice());return {pub:{text:it.q,opts:o},secret:null}},
  score(E,subs,ctx){const a=E.eng.sec;const pts={};let hits=0;for(const k in subs){const ok=+subs[k].v===a;pts[k]=ok?1:0;if(ok)hits++}
    /* في الحسم ياخذ نسبة اللي عرفوه (0 إلى 1) عشان فرصته تساوي فرصة اللي يتوقعون */if(G.util.solo(E)&&E.pub.subj)pts[E.pub.subj]=(pts[E.pub.subj]||0)+(E.pub.tb?Math.round(hits/Math.max(1,Object.keys(subs).length)*10)/10:hits);return {pts,hits}},
  qView(V,q){const s=V.pub.subj;return `<p class="hint">صاحب الدور</p><p class="big" style="font-size:30px">${V.av(s)}${V.esc(V.name(s))}</p><p class="qt">${V.esc(q.text)}</p>`},
  subjView(V,q){if(V.pub.subj===V.me)return `<div class="card"><p class="hint">اختر جوابك بصدق، والباقين بيحاولون يتوقعونه 🤫</p><div class="chs">${q.opts.map((o,i)=>`<button class="ch" data-subj="${i}"><span>${G.util.LBL[i]}</span><b>${V.esc(o)}</b></button>`).join('')}</div></div>`;
    return V.wait(`${V.esc(V.name(V.pub.subj))} يختار جوابه…`,'استعد تتوقع وش بيختار')},
  revView(V,q,r){const a=r.ans;const by={};Object.entries(r.subs||{}).forEach(([u,v])=>{(by[v]=by[v]||[]).push(u)});
    return `<div class="ansbox"><small>جواب ${V.esc(V.name(V.pub.subj))}</small><b>${a==null?'—':V.esc(q.opts[a])}</b></div><div class="card"><div class="rv">${q.opts.map((o,i)=>`<div class="rvi" style="${i===a?'background:var(--lime)':''}"><span>${V.esc(o)}</span><b style="font-family:var(--fb);font-size:13px;direction:rtl">${(by[i]||[]).map(u=>V.esc(V.name(u))).join('، ')||'—'}</b><em class="${i===a?'':'z'}">${(by[i]||[]).length}</em></div>`).join('')}</div><p class="hint">${r.hits?`${r.hits} توقعوا صح`:'ولا أحد توقعها!'}</p></div>`}
});
})();
