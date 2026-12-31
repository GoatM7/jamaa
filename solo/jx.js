/* جمعة: أدوات مشتركة للنسختين — صور اللاعبين، الوضع الليلي، منصة التتويج، البلاغات */
(function(){
if(window.JX)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const room=()=>{try{return window.__room||(parent!==window&&parent.__room)||null}catch(e){return null}};
/* ================= الشخصيات (24 رسمة) ================= */
const E=(a,b,y,r)=>`<circle cx="${a}" cy="${y}" r="${r||2.8}" fill="#1d1630" stroke="none"/><circle cx="${b}" cy="${y}" r="${r||2.8}" fill="#1d1630" stroke="none"/>`;
const SM=(y,w)=>`<path d="M${32-(w||5)} ${y}q${w||5} ${w||5} ${2*(w||5)} 0" fill="none"/>`;
const AV=[
['ثعلب','<path d="M12 10l12 10h16l12-10v24q0 20-20 20T12 34z" fill="#ff922b"/><path d="M12 38q12-2 20 10 8-12 20-10-3 16-20 16T12 38z" fill="#fff"/>'+E(23,41,31)+'<path d="M28 43h8l-4 5z" fill="#1d1630"/>'],
['قط','<path d="M13 10l11 9h16l11-9v26q0 18-19 18T13 36z" fill="#adb5bd"/><path d="M26 19v6M32 19v7M38 19v6M8 38h9M8 44h9M47 38h9M47 44h9"/>'+E(24,40,34,3.2)+'<path d="M29 41h6l-3 3z" fill="#ff8787"/><path d="M27 46q3 3 5-1 2 4 5 1" fill="none"/>'],
['صقر','<path d="M14 30Q14 10 32 10t18 20q0 24-18 24T14 30z" fill="#a0693a"/><path d="M18 32q2-10 14-8 12-2 14 8 0 18-14 18T18 32z" fill="#fff4e0"/>'+E(25,39,31,3.4)+'<path d="M20 26l9 2M44 26l-9 2"/><path d="M27 36h10q0 9-5 11-5-2-5-11z" fill="#ffc93c"/>'],
['جمل','<path d="M20 14q-7-5-8 2 1 6 7 5M44 14q7-5 8 2-1 6-7 5" fill="#e0a96d"/><path d="M19 24q0-13 13-13t13 13l-2 16q-1 14-11 14T21 40z" fill="#e0a96d"/><path d="M22 14q4-8 10-4 6-4 10 4" fill="#a0693a"/>'+E(25,39,27)+'<path d="M21 41q11-7 22 0-1 13-11 13T21 41z" fill="#f6d5ae"/><path d="M28 43v2M36 43v2"/>'+SM(48,4)],
['ذيب','<path d="M10 8l14 11h16L54 8v24L42 46 32 56 22 46 10 32z" fill="#748ffc"/><path d="M12 33l12 3 8 6 8-6 12-3-10 13-10 10-10-10z" fill="#e7edff"/>'+E(24,40,30)+'<path d="M19 24l8 3M45 24l-8 3"/><path d="M28 45h8l-4 5z" fill="#1d1630"/>'],
['أسد','<circle cx="32" cy="33" r="23" fill="#d9730d"/><path d="M32 6l5 7M32 6l-5 7M8 22l8 3M56 22l-8 3M9 46l8-3M55 46l-8-3"/><circle cx="32" cy="34" r="16" fill="#ffd43b"/>'+E(26,38,31)+'<path d="M28 37h8l-4 4z" fill="#1d1630"/><path d="M26 43q3 3 6-2 3 5 6 2" fill="none"/>'],
['باندا','<circle cx="15" cy="17" r="7" fill="#343a40"/><circle cx="49" cy="17" r="7" fill="#343a40"/><circle cx="32" cy="34" r="21" fill="#fff"/><ellipse cx="23" cy="33" rx="6" ry="7.5" fill="#343a40"/><ellipse cx="41" cy="33" rx="6" ry="7.5" fill="#343a40"/><circle cx="24" cy="32" r="2.4" fill="#fff" stroke="none"/><circle cx="40" cy="32" r="2.4" fill="#fff" stroke="none"/><path d="M29 41h6l-3 3z" fill="#1d1630"/>'+SM(47,4)],
['ضفدع','<circle cx="19" cy="19" r="9" fill="#69db7c"/><circle cx="45" cy="19" r="9" fill="#69db7c"/><path d="M9 38q0-18 23-18t23 18-23 17T9 38z" fill="#69db7c"/><circle cx="19" cy="19" r="4.5" fill="#1d1630"/><circle cx="45" cy="19" r="4.5" fill="#1d1630"/><path d="M18 40q14 11 28 0" fill="none"/><circle cx="15" cy="38" r="2.5" fill="#ff8787" stroke="none"/><circle cx="49" cy="38" r="2.5" fill="#ff8787" stroke="none"/>'],
['بومة','<path d="M12 12l10 5h20l10-5v24q0 19-20 19T12 36z" fill="#9775fa"/><circle cx="23" cy="30" r="9" fill="#fff"/><circle cx="41" cy="30" r="9" fill="#fff"/>'+E(24,40,30,4)+'<path d="M28 37h8l-4 7z" fill="#ffa94d"/><path d="M25 48l3 2 4-2 4 2 3-2" fill="none"/>'],
['أرنب','<path d="M20 26Q12 4 20 4t8 20M44 26Q52 4 44 4t-8 20" fill="#fff"/><path d="M20 20Q17 9 20 9t3 11M44 20Q47 9 44 9t-3 11" fill="#ffc9de" stroke="none"/><circle cx="32" cy="38" r="18" fill="#fff"/>'+E(25,39,36)+'<path d="M29 42h6l-3 3z" fill="#ff8787"/><path d="M29 47h6v5h-6zM32 47v5" fill="#fff"/><circle cx="20" cy="43" r="3" fill="#ffc9de" stroke="none"/><circle cx="44" cy="43" r="3" fill="#ffc9de" stroke="none"/>'],
['بطريق','<path d="M12 36Q12 8 32 8t20 28q0 20-20 20T12 36z" fill="#364fc7"/><path d="M17 40q-1-16 8-16 5 0 7 4 2-4 7-4 9 0 8 16-1 14-15 14T17 40z" fill="#fff"/>'+E(25,39,33)+'<path d="M26 39h12l-6 6z" fill="#ffa94d"/>'],
['أخطبوط','<path d="M12 30Q12 9 32 9t20 21v12q4 2 4 7-4 5-8 0-3 6-8 1-4 6-8 0-4 6-8 0-5 5-8-1-4 5-8 0 0-5 4-7z" fill="#f06595"/>'+E(24,40,29,3.4)+'<circle cx="32" cy="38" r="3.5" fill="#1d1630"/><circle cx="20" cy="36" r="2.6" fill="#ffc9de" stroke="none"/><circle cx="44" cy="36" r="2.6" fill="#ffc9de" stroke="none"/>'],
['روبوت','<path d="M32 14V6"/><circle cx="32" cy="6" r="3" fill="#ff6b6b"/><path d="M8 30v10M56 30v10" stroke-width="5"/><rect x="12" y="14" width="40" height="38" rx="9" fill="#99e9f2"/><rect x="18" y="22" width="28" height="13" rx="6" fill="#1d1630"/><circle cx="26" cy="28.5" r="3" fill="#c6f432" stroke="none"/><circle cx="38" cy="28.5" r="3" fill="#c6f432" stroke="none"/><path d="M23 41h18v5H23zM29 41v5M35 41v5" fill="#fff"/>'],
['شبح','<path d="M12 56V30Q12 8 32 8t20 22v26l-7-5-6 5-7-5-7 5-6-5z" fill="#fff"/>'+E(25,39,28,3.6)+'<ellipse cx="32" cy="39" rx="4.5" ry="5.5" fill="#1d1630"/><circle cx="19" cy="36" r="2.8" fill="#ffc9de" stroke="none"/><circle cx="45" cy="36" r="2.8" fill="#ffc9de" stroke="none"/>'],
['صبّارة','<path d="M20 34q-10 0-10-8t6-1q0 2 4 2M44 30q10 0 10-8t-6-1q0 2-4 2" fill="#51cf66"/><path d="M20 48V20Q20 7 32 7t12 13v28z" fill="#51cf66"/><path d="M15 46h34l-4 11H19z" fill="#e8590c"/>'+E(27,37,24)+SM(30,4)+'<path d="M29 6l3-4 3 4z" fill="#f06595"/><path d="M25 40v3M39 39v3"/>'],
['تمرة','<path d="M32 9q-6-7-14-4M32 9q6-7 14-4" stroke="#2b8a3e" fill="none" stroke-width="4"/><path d="M15 34Q15 10 32 10t17 24-17 22-17-22z" fill="#a8541c"/><path d="M22 20q3-4 7-4" stroke="#ffd8a8" stroke-width="3" fill="none"/>'+E(25,39,32)+SM(39,5)+'<circle cx="20" cy="39" r="2.6" fill="#ff8787" stroke="none"/><circle cx="44" cy="39" r="2.6" fill="#ff8787" stroke="none"/>'],
['دلّة','<path d="M46 26q11-1 10 9t-12 9" fill="none" stroke-width="4"/><path d="M18 28Q7 27 6 18l9 3" fill="#ffc93c"/><path d="M20 22h24l5 26q0 8-17 8t-17-8z" fill="#ffc93c"/><path d="M20 22q1-9 12-9t12 9z" fill="#f59f00"/><circle cx="32" cy="9" r="3.5" fill="#f59f00"/>'+E(26,38,34)+SM(41,5)],
['نجمة','<path d="M32 5l8 16 18 3-13 13 3 18-16-8-16 8 3-18L6 24l18-3z" fill="#ffd43b"/>'+E(26,38,29)+SM(35,5)+'<circle cx="21" cy="34" r="2.6" fill="#ff8787" stroke="none"/><circle cx="43" cy="34" r="2.6" fill="#ff8787" stroke="none"/>'],
['فضائي','<path d="M22 16L16 6M42 16l6-10"/><circle cx="16" cy="6" r="3" fill="#ffd43b"/><circle cx="48" cy="6" r="3" fill="#ffd43b"/><path d="M10 28Q10 12 32 12t22 16q0 14-22 28-22-14-22-28z" fill="#a9e34b"/><ellipse cx="22" cy="30" rx="6" ry="8" fill="#1d1630" transform="rotate(-18 22 30)"/><ellipse cx="42" cy="30" rx="6" ry="8" fill="#1d1630" transform="rotate(18 42 30)"/><circle cx="24" cy="27" r="2" fill="#fff" stroke="none"/><circle cx="44" cy="27" r="2" fill="#fff" stroke="none"/>'+SM(45,4)],
['نينجا','<path d="M50 20l9-6-3 9 4 6-10-2" fill="#ff4d6d"/><circle cx="32" cy="33" r="22" fill="#343a40"/><path d="M10 24q22-7 44 0v4q-22-6-44 0z" fill="#ff4d6d"/><path d="M14 32q18-6 36 0v7q-18 5-36 0z" fill="#ffd8a8"/>'+E(25,39,35.5)],
['دب','<circle cx="16" cy="17" r="7" fill="#c08457"/><circle cx="48" cy="17" r="7" fill="#c08457"/><circle cx="32" cy="34" r="21" fill="#c08457"/><ellipse cx="32" cy="42" rx="10" ry="8" fill="#ffe8cc"/>'+E(24,40,30)+'<ellipse cx="32" cy="39" rx="3.5" ry="2.5" fill="#1d1630"/>'+SM(44,3.5)],
['كتكوت','<path d="M27 12q2-8 5-2 3-6 5 2" fill="#ffd43b"/><circle cx="32" cy="34" r="22" fill="#ffe066"/>'+E(23,41,31,3.2)+'<path d="M25 37h14l-7 8z" fill="#ff922b"/><circle cx="17" cy="38" r="3" fill="#ffa8a8" stroke="none"/><circle cx="47" cy="38" r="3" fill="#ffa8a8" stroke="none"/>'],
['قرش','<path d="M32 4q7 6 6 14H26q-1-8 6-14z" fill="#4dabf7"/><path d="M9 38q1-23 23-23t23 23q-4 17-23 17T9 38z" fill="#4dabf7"/><path d="M14 40h36q-3 13-18 13T14 40z" fill="#fff"/><path d="M18 40l4 5 4-5 4 5 4-5 4 5 4-5 4 5" fill="none"/>'+E(22,42,30,3.2)+'<path d="M16 24l8 2M48 24l-8 2"/>'],
['وحش','<path d="M16 16L11 6l11 6M48 16l5-10-11 6" fill="#ffd43b"/><path d="M11 32Q11 11 32 11t21 21v23l-6-4-5 4-5-4-5 4-5-4-5 4-5-4-6 4z" fill="#20c997"/><circle cx="32" cy="28" r="9" fill="#fff"/><circle cx="32" cy="28" r="4.5" fill="#1d1630"/><path d="M21 42h22q-3 7-11 7t-11-7z" fill="#1d1630"/><path d="M25 42l2.500 3 2.500-3M34 42l2.500 3 2.500-3" fill="#fff" stroke-width="1"/>']
];
const COL=['#4b3fd9','#10bfa4','#ff5f45','#8b5cf6','#f59e0b','#0ea5e9','#e2489f','#16a34a','#ef4444','#c6f432','#ffc9de','#364153'];
const hash=s=>{let x=2166136261;for(const c of String(s)){x^=c.codePointAt(0);x=Math.imul(x,16777619)>>>0}return x>>>3};
const ok=a=>typeof a==='string'&&/^\d+\.\d+$/.test(a)&&+a.split('.')[0]<AV.length&&+a.split('.')[1]<COL.length;
const rnd=()=>Math.floor(Math.random()*AV.length)+'.'+Math.floor(Math.random()*COL.length);
const auto=n=>{const h=hash(n);return h%AV.length+'.'+(h>>>8)%COL.length};
function of(name){const r=room();if(r){try{const m=Object.values(r.members()).find(x=>x&&x.name===name);if(m&&ok(m.a))return m.a}catch(e){}}else{const m=ls.get('jm_avs',{})[name];if(ok(m))return m}return auto(name)}
const svg=(i,x)=>`<svg viewBox="0 0 64 64" aria-hidden="true" ${x||''}><use href="#jx${i}"/></svg>`;
function face(a,cls,st){const [i,c]=a.split('.');return `<span class="jxa ${cls||''}" style="--k:${COL[c]};background:${COL[c]};${st||''}">${svg(i)}</span>`}
const av=(name,cls,st)=>face(of(name),cls,st);
const SPR='<svg id="jxspr" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">'+AV.map((a,i)=>`<symbol id="jx${i}" viewBox="0 0 64 64"><g stroke="#1d1630" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${a[1]}</g></symbol>`).join('')+'</svg>';
/* منتقي الشخصية */
function pick(cur,title,cb){let [i,c]=(ok(cur)?cur:rnd()).split('.').map(Number);const o=document.createElement('div');o.className='jxov';
  const draw=()=>{const st=o.firstChild?o.firstChild.scrollTop:0;o.innerHTML=`<div class="jxbox"><div class="jxbig">${face(i+'.'+c)}</div><h3>${esc(title||'اختر شخصيتك')}</h3><div class="jxgrid">${AV.map((a,k)=>`<button type="button" data-ji="${k}" class="${k===i?'on':''}" aria-label="${a[0]}">${face(k+'.'+c)}</button>`).join('')}</div><div class="jxcols">${COL.map((x,k)=>`<button type="button" data-jc="${k}" class="${k===c?'on':''}" style="background:${x}" aria-label="لون ${k+1}"></button>`).join('')}</div><div class="jxrow"><button type="button" class="jxb" data-jok>تم</button><button type="button" class="jxb alt" data-jr>🎲</button></div></div>`;o.firstChild.scrollTop=st};
  draw();o.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b){if(e.target===o)o.remove();return}if(b.dataset.ji)i=+b.dataset.ji;else if(b.dataset.jc)c=+b.dataset.jc;else if('jr' in b.dataset){[i,c]=rnd().split('.').map(Number)}else{o.remove();cb(i+'.'+c);return}draw()});document.body.appendChild(o)}
function setLocal(name,a){const m=ls.get('jm_avs',{});m[name]=a;ls.set('jm_avs',m)}

/* ================= منصة التتويج ================= */
/* rows: [{n,s,t?}] مرتبة، t = أسماء لاعبي الفريق ، c لون الفريق */
const shares=[];
function podium(rows,o){o=o||{};const top=rows.slice(0,3),mx=[1,0,2];const rk=i=>rows.filter(r=>r.s>rows[i].s).length;
  const f=r=>r.t?`<span class="jxteam" style="background:${r.c||'#4b3fd9'}">${r.t.slice(0,4).map(n=>av(n,'xs')).join('')}</span>`:av(r.n);
  return `<div class="jxpod">${mx.filter(i=>top[i]).map(i=>`<div class="jxp r${rk(i)}" style="--d:${[.9,.45,.1][Math.min(2,rk(i))]}s">${rk(i)===0?'<i class="jxcr">👑</i>':''}<div class="jxf">${f(top[i])}</div><b class="jxn">${esc(top[i].n)}</b><div class="jxs"><em>${rk(i)+1}</em><span><bdi dir="ltr">${esc(top[i].l||top[i].s)}</bdi></span></div></div>`).join('')}</div>${o.noShare?'':share(rows,o)}`}
function share(rows,o){return `<button type="button" class="jxsh" data-jxsh="${esc(JSON.stringify({g:o.game||'',i:o.icon||'',r:rows.slice(0,8).map(r=>({n:r.n,s:r.s,l:r.l,c:r.c,t:r.t&&r.t.slice(0,8),a:r.t?null:of(r.n)}))}))}">📤 صورة النتيجة للواتساب</button>`}
const imgOf=a=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><g stroke="#1d1630" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${AV[a][1]}</g></svg>`)});
async function card(d){const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');try{await Promise.race([Promise.all([document.fonts.load('800 60px Changa','جمعة'),document.fonts.load('600 40px "Readex Pro"','جمعة')]),new Promise(r=>setTimeout(r,1500))])}catch(e){}
  const FD='Changa,"Readex Pro",Tahoma,sans-serif',FB='"Readex Pro",Tahoma,sans-serif',INK='#1d1630';
  const rr=(a,b,w,h,r,f,s)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h);if(f){x.fillStyle=f;x.fill()}if(s){x.lineWidth=s;x.strokeStyle=INK;x.stroke()}};
  const tx=(t,a,b,font,col,al,mw)=>{x.font=font;x.fillStyle=col;x.textAlign=al||'center';x.direction='rtl';x.textBaseline='middle';x.fillText(t,a,b,mw)};
  x.fillStyle='#4b3fd9';x.fillRect(0,0,W,H);x.save();x.globalAlpha=.13;x.fillStyle='#fff';for(let i=0;i<16;i++){x.save();x.translate(W/2,560);x.rotate(i*Math.PI/8);x.beginPath();x.moveTo(0,0);x.lineTo(-90,-1400);x.lineTo(90,-1400);x.fill();x.restore()}x.restore();
  const cf=['#ffc93c','#ff4d6d','#c6f432','#3bb8ff','#fff'];for(let i=0;i<70;i++){const px=(i*197)%W,py=(i*131)%470;if(px>270&&px<810&&py<230)continue;x.save();x.translate(px,py);x.rotate(i);x.fillStyle=cf[i%5];x.fillRect(-7,-10,14,20);x.restore()}
  tx('جمعة',W/2,72,'800 82px '+FD,'#fff');tx(d.g||'',W/2,160,'800 56px '+FD,'#ffe066','center',W-120);
  const R=d.r,rk=i=>R.filter(r=>r.s>R[i].s).length,base=900;
  const draw=async(r,cx,cy,sz)=>{const L=r.a?[[r.a,cx,cy,sz]]:(r.t||[]).slice(0,4).map((n,i,A)=>[of(n),cx+(A.length===1?0:(i%2?-1:1)*sz*.27),cy+(A.length<3?0:(i<2?-1:1)*sz*.27),A.length===1?sz:sz*.56]);for(const [a,px,py,s] of L){const [i,k]=a.split('.');x.beginPath();x.arc(px,py,s/2,0,7);x.fillStyle=COL[k];x.fill();x.lineWidth=7;x.strokeStyle=INK;x.stroke();const im=await imgOf(+i);x.drawImage(im,px-s*.4,py-s*.4,s*.8,s*.8)}};
  for(const [i,cx] of [[1,850],[2,230],[0,540]]){const r=R[i];if(!r)continue;const k=Math.min(2,rk(i)),h=[300,225,165][k],sz=[210,170,150][k];rr(cx-145,base-h,290,h,26,['#ffc93c','#dee2e6','#f4a261'][k],8);tx(String(rk(i)+1),cx,base-h+72,'800 96px '+FD,INK);tx(String(r.l||r.s),cx,base-h+138,'800 46px '+FD,INK,'center',260);await draw(r,cx,base-h-sz/2-78,sz);rr(cx-140,base-h-70,280,58,29,'#fff',5);tx(r.n,cx,base-h-39,'600 34px '+FB,INK,'center',250);if(k===0)tx('👑',cx,base-h-sz-108,'80px sans-serif','#000')}
  rr(60,base,W-120,H-base-110,34,'#fff',8);const rest=R.slice(3);if(rest.length){const st=Math.min(84,(H-base-150)/rest.length);for(let j=0;j<rest.length;j++){const r=rest[j],y=base+30+st*j+st/2;tx(String(rk(j+3)+1),W-120,y,'800 44px '+FD,INK);await draw(r,W-200,y,st*.8);tx(r.n,W-265,y,'600 38px '+FB,INK,'right',480);tx(String(r.l||r.s),150,y,'800 44px '+FD,'#4b3fd9','center',160)}const e=base+30+st*rest.length;if(H-110-e>150)tx('🎉 مبروك للفايز 🎉',W/2,(e+H-110)/2,'800 58px '+FD,'#4b3fd9')}
  else{const T=R.filter(r=>r.t);if(T.length)T.slice(0,2).forEach((r,j)=>{const y=base+90+j*130;tx(r.n,W/2,y,'800 44px '+FD,r.c&&/^#/.test(r.c)?r.c:INK);tx(r.t.join('، '),W/2,y+54,'600 34px '+FB,'#6b6280','center',W-220)});else tx('🎉 مبروك 🎉',W/2,base+200,'800 70px '+FD,INK)}
  tx('goatm7.github.io/jamaa',W/2,H-52,'600 34px '+FB,'#fff');return c}
async function doShare(b){let d;try{d=JSON.parse(b.dataset.jxsh)}catch(e){return}if(b.dataset.busy)return;b.dataset.busy=1;const t0=b.textContent;b.textContent='نجهز الصورة…';try{const c=await card(d);const bl=await new Promise(r=>c.toBlob(r,'image/png'));const f=new File([bl],'jamaa.png',{type:'image/png'});window.__jxLast=bl.size;
    let done=false;if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});done=true}catch(e){if(e&&e.name==='AbortError')done=true}}
    if(!done){const u=URL.createObjectURL(bl);const o=document.createElement('div');o.className='jxov';o.innerHTML=`<div class="jxbox"><img src="${u}" alt="صورة النتيجة" style="width:100%;border-radius:14px;display:block"><p class="jxnt">اضغط مطوّل على الصورة وشاركها، أو نزّلها</p><div class="jxrow"><a class="jxb" download="jamaa.png" href="${u}">⬇ نزّل الصورة</a><button type="button" class="jxb alt">إغلاق</button></div></div>`;o.addEventListener('click',e=>{e.stopPropagation();if(e.target===o||e.target.closest('button')){o.remove();URL.revokeObjectURL(u)}});document.body.appendChild(o)}
  }catch(e){console.warn('share',e);b.textContent='ما ضبطت الصورة، جرّب مرة ثانية';delete b.dataset.busy;setTimeout(()=>b.textContent=t0,2200);return}b.textContent=t0;delete b.dataset.busy}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-jxsh]');if(b){e.stopPropagation();e.preventDefault();doShare(b)}},true);

/* ================= الوضع الليلي ================= */
const mq=window.matchMedia?matchMedia('(prefers-color-scheme:dark)'):{matches:false};
const mode=()=>{const m=ls.get('jm_theme','auto');return ['auto','light','dark'].includes(m)?m:'auto'};
const dark=()=>mode()==='dark'||(mode()==='auto'&&mq.matches);
const prs=s=>{let m;if(s==='white')return[255,255,255,1];if(s==='black')return[0,0,0,1];if((m=/^#([0-9a-f]{3,8})$/i.exec(s))){let h=m[1];if(h.length<5)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.substr(i,2),16)).concat(h.length===8?parseInt(h.substr(6,2),16)/255:1)}
  m=s.match(/[\d.]+%?/g);if(!m||m.length<3)return null;const v=m.map((x,i)=>/%/.test(x)?parseFloat(x)/100*(i<3?255:1):+x);return[v[0],v[1],v[2],v[3]==null?1:v[3]]};
const lum=(r,g,b)=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
const hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m;if(!d)return[0,0,l];const s=d/(1-Math.abs(2*l-1));const h=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return[h*60,s,l]};
const out=(h,s,l,a)=>`hsla(${Math.round(h)},${Math.round(s*100)}%,${Math.round(l*100)}%,${+a.toFixed(3)})`;
const memo={};
function mp(tok,role){const key=role+tok;if(memo[key])return memo[key];const c=prs(tok);let r=tok;if(c&&c[3]>0){const [R,G,B,A]=c,Y=lum(R,G,B),[h,s0,l]=hsl(R,G,B);const chr=(Math.max(R,G,B)-Math.min(R,G,B))/255;const lo=chr<.16;
    if(role==='bg'){if(Y>.4)r=lo?out(252,.2,.115+(1-l)*.55,A):out(h,Math.min(.6,s0*.6),.15+(1-l)*.32,A)}
    else if(role==='fg'){if(Y<.4)r=l<.25?out(252,.25,.94,A):lo?out(252,.14,.74,A):out(h,Math.min(.9,s0),.74,A)}
    else if(role==='bd'){if(Y<.12&&lo||l<.2)r=out(252,.16,.46,A);else if(Y>.6&&lo)r=out(252,.14,.32,A)}
    else if(role==='sh'){if(Y>.4)r=out(h,s0*.5,.25,A);else if(l<.3)r=`rgba(0,0,0,${A})`}}
  return memo[key]=r}
const TOK=/url\((?:"[^"]*"|'[^']*'|[^)]*)\)|var\(\s*--([\w-]+)|#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|\bwhite\b|\bblack\b/gi;
let GV={};
const conv=(v,role)=>{const u=role==='fg'&&/^var\(\s*--([\w-]+)[^()]*\)( !important)?$/.exec(v);if(u&&!GV[u[1]])return `color-mix(in srgb,${v.replace(' !important','')} 55%,#fff)`+(u[2]||'');return v.replace(TOK,(m,n)=>{if(/^url/i.test(m))return m;if(n)return GV[n]?`var(--${n}-${role}`:m;if(/^hsl/i.test(m))return m;return mp(m,role)})};
function decls(t){const o=[];let d=0,q='',s=0;for(let i=0;i<=t.length;i++){const c=t[i];if(q){if(c===q)q='';continue}if(c==='"'||c==="'"){q=c;continue}if(c==='(')d++;else if(c===')')d--;else if((c===';'&&!d)||i===t.length){const x=t.slice(s,i),k=x.indexOf(':');if(k>0)o.push([x.slice(0,k).trim(),x.slice(k+1).trim()]);s=i+1}}return o}
const roleOf=p=>/^background/.test(p)&&!/size|position|repeat|clip|origin|attach/.test(p)?'bg':p==='color'||/^(caret-color|-webkit-text-fill)/.test(p)?'fg':/^(border|outline)/.test(p)&&!/radius|spacing|collapse|image|width|style/.test(p)?'bd':/^(box|text)-shadow$/.test(p)?'sh':'';
const isRoot=s=>/^(:root|html|body)(\.[\w-]+|\[[^\]]+\])*$/.test(s.trim());
const pre=s=>s.split(/,(?![^(]*\))/).map(x=>{x=x.trim();if(/^:root/.test(x))return x.replace(/^:root/,':root.jxdk');if(/^html/.test(x))return x.replace(/^html/,'html.jxdk');return 'html.jxdk '+x}).join(',');
const SKIP=/jxdk|jxsh|\.jxs\b|jxa|jxpod|jxcols|\.qrw|\.conf\b|\.scanw|\.zimg|\.lgrid|\.lawn/;
function build(){GV={};const sheets=[...document.styleSheets].filter(s=>{if(s.ownerNode&&s.ownerNode.id==='jxdark')return false;try{return !!s.cssRules}catch(e){return false}});
  const walk=(rs,f)=>{for(const r of rs){if(r.type===1)f(r);else if(r.cssRules&&r.type===4)walk(r.cssRules,f)}};
  const rootV=[];const addV=(n,v)=>{if(/#[0-9a-f]{3,8}\b|rgba?\(|var\(|\bwhite\b|\bblack\b/i.test(v)){GV[n]=1;return true}return false};
  sheets.forEach(s=>walk(s.cssRules,r=>{if(r.selectorText&&r.selectorText.split(',').some(isRoot))decls(r.style.cssText).forEach(([p,v])=>{if(p.startsWith('--')&&addV(p.slice(2),v))rootV.push([r.selectorText,p.slice(2),v])})}));
  const hs=decls(document.documentElement.getAttribute('style')||'').filter(([p,v])=>p.startsWith('--')&&addV(p.slice(2),v)).map(([p,v])=>[p.slice(2),v]);
  let css='html.jxdk{color-scheme:dark}\n';rootV.forEach(([sel,n,v])=>{css+=pre(sel)+'{'+['bg','fg','bd','sh'].map(R=>`--${n}-${R}:${conv(v,R)}`).join(';')+'}\n'});
  if(hs.length)css+='html.jxdk.jxdk.jxdk{'+hs.map(([n,v])=>['bg','fg','bd','sh'].map(R=>`--${n}-${R}:${conv(v,R)}`).join(';')).join(';')+'}\n';
  ['ink','mut'].forEach(n=>{if(GV[n])css+=`html.jxdk{--${n}:var(--${n}-fg)!important}\n`});
  const emit=rs=>{let o='';for(const r of rs){if(r.type===4){const x=emit(r.cssRules);if(x)o+=`@media ${r.conditionText||r.media.mediaText}{${x}}\n`;continue}if(r.type!==1||SKIP.test(r.selectorText))continue;let d='';const clip=/background-clip:[^;]*text/.test(r.style.cssText);for(const [p,v] of decls(r.style.cssText)){let R=roleOf(p);if(!R)continue;if(clip&&R==='bg')R='fg';d+=`${p}:${conv(v,R)};`}if(d)o+=pre(r.selectorText)+'{'+d+'}\n'}return o};
  sheets.forEach(s=>css+=emit(s.cssRules));
  css+=['#fff','#ffffff','#FFF','white','#f8f7fb','#f3f1f8','#fff9db','#fff3bf','#ffe3e3','#fff0f0','#e6fcf5','#ebfbee','#fff5f5'].map(c=>`html.jxdk [style*="background:${c};"],html.jxdk [style$="background:${c}"]{background:${mp(c,'bg')}!important}`).join('\n');
  css+='\n'+['lime','sun','acc2'].map(n=>`html.jxdk [style*="background:var(--${n})"],html.jxdk [style*="background:var(--${n})"] :not(.av):not(button):not(em){color:#1d1630!important}`).join('\n');
  css+='\n'+['ind','ok','bad','no','A','B','acc','red'].map(n=>['[style^="color:var(--'+n+')"]','[style*=";color:var(--'+n+')"]'].map(q=>'html.jxdk '+q).join(',')+`{color:color-mix(in srgb,var(--${n}) 55%,#fff)!important}`).join('\n');
  return css}
let bT=0;
function apply(){const d=dark(),h=document.documentElement;h.classList.toggle('jxdk',d);let s=document.getElementById('jxdark');if(!d){if(s)s.remove();}else{const c=build();if(!s){s=document.createElement('style');s.id='jxdark'}if(s.textContent!==c)s.textContent=c;if(s.parentNode!==document.body&&document.body)document.body.appendChild(s);else if(!s.parentNode)document.head.appendChild(s)}
  const mt=document.querySelector('meta[name=theme-color]');if(mt)mt.content=d?'#17141f':'#ffffff';document.querySelectorAll('[data-jxth]').forEach(b=>{b.textContent={auto:'🌓',light:'☀️',dark:'🌙'}[mode()]})}
const later=()=>{clearTimeout(bT);bT=setTimeout(()=>{if(dark())apply()},20)};
function setMode(m){ls.set('jm_theme',m);const go=w=>{try{w.JX&&w.JX.apply()}catch(e){}for(let i=0;i<w.frames.length;i++)try{go(w.frames[i])}catch(e){}};go(window)}
mq.addEventListener&&mq.addEventListener('change',apply);
window.addEventListener('storage',e=>{if(e.key==='jm_theme')apply()});
function themeBtn(){const b=document.createElement('button');b.type='button';b.className='jxth';b.setAttribute('data-jxth','');b.setAttribute('aria-label','الوضع الليلي');b.onclick=()=>{const n={auto:'dark',dark:'light',light:'auto'}[mode()];setMode(n);tip({auto:'🌓 حسب إعداد جوالك',dark:'🌙 وضع ليلي',light:'☀️ وضع نهاري'}[n])};return b}
function tip(t){document.querySelectorAll('.jxtip').forEach(x=>x.remove());const d=document.createElement('div');d.className='jxtip';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}

/* ================= بلّغ عن سؤال ================= */
const WHY=['الجواب غلط','السؤال مو واضح','المعلومة قديمة','مكرر','سبب ثاني'];
const reports=()=>ls.get('jm_reports',[]);
function addReport(o){const seen=ls.get('jm_rseen',[]);if(seen.includes(o.k))return false;ls.set('jm_rseen',seen.concat(o.k).slice(-600));ls.set('jm_reports',reports().concat(o).slice(-200));try{window.dispatchEvent(new Event('jxrep'))}catch(e){}return true}
function grab(root){const c=root.cloneNode(true);c.querySelectorAll('.top,.sbar,.foot,.rank,.tally,.jxrep,svg,script,style,details,[hidden],.hostbar,.scores,.ovr,.src').forEach(x=>x.remove());c.querySelectorAll('div,p,span,button,b,small,li,h2,h3').forEach(x=>x.append(' '));return c.textContent.replace(/\s+/g,' ').trim().slice(0,260)}
const repBtn=(k)=>`<button type="button" class="jxrep" data-jxrep="${esc(k||'')}">🚩 بلّغ عن السؤال</button>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-jxrep]');if(!b||b.disabled)return;e.stopPropagation();e.preventDefault();const rt=b.closest('.view')||document.getElementById('main')||document.body;const txt=grab(rt);const game=(document.title||'').trim();
  const o=document.createElement('div');o.className='jxov';o.innerHTML=`<div class="jxbox"><h3>🚩 وش المشكلة؟</h3><p class="jxnt">${esc(txt.slice(0,120))}${txt.length>120?'…':''}</p>${WHY.map((w,i)=>`<button type="button" class="jxb alt" data-w="${i}">${w}</button>`).join('')}<button type="button" class="jxb lt" data-x>إلغاء</button></div>`;
  o.addEventListener('click',async ev=>{ev.stopPropagation();const w=ev.target.closest('[data-w]');if(!w){if(ev.target===o||ev.target.closest('[data-x]'))o.remove();return}o.remove();const rep={k:b.dataset.jxrep||game+hash(txt),g:game,q:txt,w:WHY[+w.dataset.w],at:Date.now()};b.disabled=true;const r=room();
    if(r&&r.report){try{await r.report(rep);b.textContent='✓ وصل البلاغ للمضيف'}catch(x){b.disabled=false;b.textContent='🚩 ما وصل، جرّب مرة ثانية'}}else{addReport(rep);b.textContent='✓ انحفظ البلاغ'}});
  document.body.appendChild(o)},true);
function openReports(){const o=document.createElement('div');o.className='jxov';const txt=()=>'بلاغات الأسئلة في جمعة\n\n'+reports().map((r,i)=>`${i+1}. [${r.g}] ${r.w}${r.by?' (من '+r.by+')':''}\n${r.q}`).join('\n\n');
  const draw=()=>{const R=reports();o.innerHTML=`<div class="jxbox"><h3>🚩 البلاغات (${R.length})</h3><div class="jxrl">${R.length?R.slice().reverse().map(r=>`<div><b>${esc(r.g)} · ${esc(r.w)}</b><p>${esc(r.q)}</p>${r.by?`<small>من ${esc(r.by)}</small>`:''}</div>`).join(''):'<p class="jxnt">ما فيه بلاغات</p>'}</div>${R.length?'<button type="button" class="jxb" data-cp>📋 انسخ الكل</button><button type="button" class="jxb lt" data-cl>امسح القائمة</button>':''}<button type="button" class="jxb lt" data-x>إغلاق</button></div>`};draw();
  o.addEventListener('click',async e=>{const b=e.target.closest('button');if(e.target===o||(b&&'x' in b.dataset)){o.remove();return}if(!b)return;if('cp' in b.dataset){const t=txt();try{await navigator.clipboard.writeText(t);b.textContent='✓ انتسخت'}catch(x){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();let k=false;try{k=document.execCommand('copy')}catch(y){}a.remove();b.textContent=k?'✓ انتسخت':'ما ضبط النسخ'}}
    else if(b.dataset.sure){ls.set('jm_reports',[]);window.dispatchEvent(new Event('jxrep'));draw()}else{b.dataset.sure=1;b.textContent='متأكد؟ اضغط مرة ثانية'}});document.body.appendChild(o)}

/* ================= سجل الأبطال وبطولة الجوال الواحد والفلتر ================= */
const RK=[10,7,5];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function toast(t){document.querySelectorAll('.jxtst').forEach(x=>x.remove());const d=document.createElement('div');d.className='jxtst';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2400)}
/* الليلة تبدأ 6 الصبح، عشان اللعب بعد نص الليل ينحسب لنفس السهرة */
const nightOf=t=>{const d=new Date((t||Date.now())-216e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const hall=()=>{const h=ls.get('jm_hall',[]);return Array.isArray(h)?h:[]};
/* w: [الاسم، عدد الفوز] ، c: كم لعبة ، t: أبطال البطولات */
function hallNight(d,f){const H=hall();let n=H.find(x=>x.d===d);if(!n){n={d,w:[],c:0,t:[]};H.push(n);H.sort((a,b)=>a.d<b.d?-1:1)}f(n);ls.set('jm_hall',H.slice(-300))}
function hallAdd(wn,at){hallNight(nightOf(at),n=>{n.c++;[...new Set(wn||[])].forEach(p=>{const x=n.w.find(y=>y[0]===p);x?x[1]++:n.w.push([p,1])})})}
function hallTour(names,at){hallNight(nightOf(at),n=>{n.t=(n.t||[]).concat([names])})}
/* الأونلاين: المضيف ينقل جدول السهرة لسجله، وكل فوز ينحسب مرة وحدة */
function hallSync(list){const ids=ls.get('jm_hall_ids',[]);let ch=false;(list||[]).forEach(x=>{if(!x||!x.at||!(x.wn||[]).length)return;const k=x.g+'_'+x.at;if(ids.includes(k))return;ids.push(k);ch=true;hallAdd(x.wn,x.at)});if(ch)ls.set('jm_hall_ids',ids.slice(-500))}
const tonight=()=>hall().find(x=>x.d===nightOf());
const wins=k=>k===1?'فوز واحد':k===2?'فوزين':k<=10?k+' انتصارات':k+' فوز';
function champHTML(w,lab){const a=(w||[]).slice().sort((x,y)=>y[1]-x[1]);if(!a.length)return '';const top=a[0][1],k=a.filter(x=>x[1]===top);
  return `<div class="champ"><span>👑</span><div><small>${k.length>1?lab[1]:lab[0]}</small><b>${k.map(x=>esc(x[0])).join(' و')}</b></div><em>${wins(top)}</em></div><div class="chl">${a.slice(0,10).map(([n,c])=>`<span>${['🥇','🥈','🥉'][new Set(a.map(x=>x[1]).filter(v=>v>c)).size]||''} ${esc(n)} <b>${c}</b></span>`).join('')}</div>`}
const TK='jm_solo_tour';
const tourGet=()=>{const t=ls.get(TK,null);return t&&Array.isArray(t.L)?t:null};
const tourOn=()=>{const t=tourGet();return !!t&&t.st==='on'};
const byScore=a=>a.some(x=>x[1]>0)?a.map(x=>[x[0],x[1]>0?(RK[a.filter(y=>y[1]>x[1]).length]||2):2]):a.map(x=>[x[0],2]);
/* نتيجة لعبة من الجوال الواحد. o: {g,name, rows:[[اسم،نقاط]] أو teams:[{s,m}] أو coop+all أو win+all} */
function soloResult(o){let p=[],wn=[],tp=null;
  if(o.coop)p=o.all.map(n=>[n,5]);
  else if(o.win){wn=o.win;p=o.all.map(n=>[n,wn.includes(n)?10:2])}
  else if(o.teams){const T=o.teams,mx=Math.max(...T.map(t=>t.s)),W=T.filter(t=>t.s===mx),tie=W.length>1;p=T.flatMap(t=>t.m.map(n=>[n,t.s!==mx?2:tie?7:10]));if(!tie)wn=W[0].m;if(T.length===2&&!o.old)tp=T.map((t,i)=>[i,t.s===mx?10:7])}
  else{p=byScore(o.rows);const mx=Math.max(...o.rows.map(r=>r[1]));if(mx>0)wn=o.rows.filter(r=>r[1]===mx).map(r=>r[0])}
  if(wn.length)hallAdd(wn);
  const t=tourGet();if(t&&t.st==='on'&&t.go===o.g){
    if(t.md==='teams'){if(!tp){const av=[0,1].map(i=>{const m=p.filter(x=>((t.tm||[])[i]||[]).includes(x[0]));return m.length?m.reduce((s,x)=>s+x[1],0)/m.length:0});tp=[[0,av[0]>=av[1]?10:7],[1,av[1]>=av[0]?10:7]]}p=tp}
    if(t.gt)durAdd(o.g,t.gt);t.gt=null;t.H=(t.H||[]).concat([{id:o.g,p}]);t.i=(t.i||0)+1;t.go=null;ls.set(TK,t)}
  try{parent.__hub&&parent.__hub.tour&&parent.__hub.tour()}catch(e){}}
/* قائمة لاعبي البطولة للألعاب الأربع الأصلية (كل وحدة لها قائمتها) */
function tourSeed(g){const t=tourGet();if(!t||t.st!=='on'||t.go!==g||t.sd===t.i)return null;t.sd=t.i;ls.set(TK,t);return {P:t.P||[],tm:t.tm||[[],[]],tn:t.tn||[]}}

/* فلتر الألعاب: m = {id:{solo,teams,coop,max}} والرقم أقل عدد لاعبين لهذا الوضع. o: {key, m, n:()=>العدد أو null إذا يختارونه، root} */
function filter(box,o){const st=Object.assign({on:false,n:4,md:''},ls.get(o.key,{}));
  const fits=x=>{if(!x)return true;const ms=['solo','teams','coop'].filter(k=>x[k]&&(!st.md||st.md===k));if(!ms.length)return false;if(!st.on)return true;const n=o.n?o.n():st.n;return n<=(x.max||99)&&ms.some(k=>n>=x[k])};
  const draw=()=>{const n=o.n?o.n():st.n;box.className='jxflt';
    box.innerHTML=`<div class="jxfr"><button type="button" class="jxfc ${st.on?'on':''}" data-f="on" aria-pressed="${st.on}">👥 ${o.n?`يناسب عددنا (${n})`:'حسب عددنا'}</button>${!o.n&&st.on?`<span class="jxfn"><button type="button" data-f="-" aria-label="أقل">−</button><b>${n}</b><button type="button" data-f="+" aria-label="أكثر">+</button></span>`:''}</div><div class="jxfr">${[['','كل الأوضاع'],['solo','فردي'],['teams','فرق'],['coop','تعاوني']].map(([k,l])=>`<button type="button" class="jxfc ${st.md===k?'on':''}" data-m="${k}" aria-pressed="${st.md===k}">${l}</button>`).join('')}</div><p role="status"></p>`;apply()};
  const apply=()=>{let a=0,s=0;o.cards().forEach(c=>{const y=fits(o.m[c.dataset.id||c.dataset.tg]);c.classList.toggle('jxhid',!y);a++;if(y)s++});const p=box.querySelector('p');p.hidden=s===a;p.textContent=s?`${s} من ${a} لعبة`:'ما فيه لعبة تناسب اختياركم، غيّروا الوضع أو العدد'};
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const f=b.dataset.f;if(f==='on')st.on=!st.on;else if(f)st.n=Math.max(1,Math.min(30,st.n+(f==='+'?1:-1)));else st.md=b.dataset.m;ls.set(o.key,st);draw()});
  draw();return {draw,apply,fits:(id,n)=>{const x=o.m[id];return !x||n<=(x.max||99)&&['solo','teams','coop'].some(k=>x[k]&&n>=x[k])},setN:n=>{st.n=n;ls.set(o.key,st);draw()}}}

/* ================= الفئات الخاصة (تنحفظ على الجهاز، وتطلع في النسختين) ================= */
const custNorm=c=>{const L=Array.isArray(c)?c:c&&Array.isArray(c.L)?c.L:c&&Array.isArray(c.w)?[{id:'custom',n:c.n,w:c.w}]:[];return L.filter(x=>x&&x.id&&Array.isArray(x.w)&&x.w.length>=5).map(x=>({id:String(x.id),n:String(x.n||'فئتنا'),w:x.w.map(String)}))};
const cust=()=>custNorm(ls.get('jm_cust',[]));
/* داخل اللعبة: الأونلاين ياخذها من الغرفة، والجوال الواحد من الجهاز */
function custCats(){try{const R=parent!==window&&parent.__room;if(R)return custNorm((R.meta()||{}).custom)}catch(e){}return cust()}
const custItems=L=>L.flatMap(c=>c.w.map(w=>({id:c.id+'_'+w,c:c.id,cn:c.n,w,d:1,b:[],alt:[]})));
/* كلمات الحروف المبعثرة: كلمة قصيرة تنكتب بحروف بس */
const custHuruf=L=>custItems(L).filter(x=>{const n=Array.from(x.w.replace(/\s/g,'')).length;return n>=3&&n<=12&&/^[\u0621-\u064A\s]+$/.test(x.w)});
function custSheet(cb){const o=document.createElement('div');o.className='jxov jxcu';let ed=null;const put=L=>{ls.set('jm_cust',L);cb&&cb(L)};
  const wc=k=>k+(k<=10?' كلمات':' كلمة');
  const draw=()=>{const L=cust();o.innerHTML=ed?`<div class="jxbox"><h3>⭐ ${ed.id?'عدّل الفئة':'فئة جديدة'}</h3><input class="jxin" data-n maxlength="20" aria-label="اسم الفئة" placeholder="اسم الفئة (مثال: شلة الاستراحة)" value="${esc(ed.n)}"><textarea class="jxin" data-w rows="8" aria-label="الكلمات" placeholder="اكتب الكلمات، كل كلمة في سطر أو بينها فاصلة (5 كلمات على الأقل)">${esc(ed.w.join('\n'))}</textarea><button type="button" class="jxb" data-sv>احفظ الفئة</button><button type="button" class="jxb lt" data-bk>رجوع</button></div>`
    :`<div class="jxbox"><h3>⭐ فئاتكم الخاصة</h3><p class="jxnt">أسماء ربعكم أو مواضيعكم. تنحفظ على هذا الجوال، وتلقونها بين الفئات في إعدادات: برا السالفة، مثّلها، شفرة، الكلمة الممنوعة، كلمة وحدة، والحروف المبعثرة</p><div class="jxrl">${L.map((c,i)=>`<div class="jxcr2"><span><b>⭐ ${esc(c.n)}</b><small>${wc(c.w.length)}</small></span><button type="button" class="jxb alt" data-e="${i}">✏️ عدّل</button><button type="button" class="jxb alt" data-d="${i}" aria-label="احذف ${esc(c.n)}">🗑</button></div>`).join('')||'<p class="jxnt">ما عندكم فئات للحين</p>'}</div>${L.length<10?'<button type="button" class="jxb" data-new>+ فئة جديدة</button>':'<p class="jxnt">وصلتوا الحد: 10 فئات</p>'}<button type="button" class="jxb lt" data-x>إغلاق</button></div>`};draw();
  o.addEventListener('click',e=>{const b=e.target.closest('button');if(!ed&&e.target===o||(b&&'x' in b.dataset)){o.remove();return}if(!b)return;const d=b.dataset,L=cust();
    if('new' in d)ed={n:'',w:[]};else if('e' in d)ed={...L[+d.e]};else if('bk' in d)ed=null;
    else if('d' in d){if(!d.sure){d.sure=1;b.textContent='متأكد؟';return}L.splice(+d.d,1);put(L)}
    else if('sv' in d){const n=o.querySelector('[data-n]').value.trim().slice(0,20)||'فئتنا',raw=[...new Set(o.querySelector('[data-w]').value.split(/[\n,،]+/).map(x=>x.trim().replace(/\s+/g,' ').replace(/[\/|"'<>`\\]/g,'').slice(0,30)).filter(Boolean))],w=raw.slice(0,200);
      if(w.length<5){toast('اكتب 5 كلمات على الأقل');return}const i=ed.id?L.findIndex(c=>c.id===ed.id):-1,c={id:ed.id||'cu'+Date.now().toString(36),n,w};i>=0?L[i]=c:L.push(c);put(L);toast(raw.length>200?'انحفظت أول 200 كلمة ⭐':'انحفظت الفئة ⭐ ('+wc(w.length)+')');ed=null}
    draw()});document.body.appendChild(o)}

/* ================= سجل أبطال الجمعات ================= */
const dayN=d=>{const x=new Date(d+'T12:00');return (x.getDay()===5?'الجمعة':x.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',{weekday:'long'}))+' '+x.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',{day:'numeric',month:'long',year:'numeric'})};
function hallSheet(){const o=document.createElement('div');o.className='jxov';
  const draw=()=>{const H=hall().slice().reverse(),T={},K={};H.forEach(n=>{(n.w||[]).forEach(([p,c])=>T[p]=(T[p]||0)+c);const mx=Math.max(0,...(n.w||[]).map(x=>x[1]));(n.w||[]).filter(x=>x[1]===mx).forEach(([p])=>K[p]=(K[p]||0)+1)});
    const all=Object.entries(T).sort((a,b)=>(K[b[0]]||0)-(K[a[0]]||0)||b[1]-a[1]);
    o.innerHTML=`<div class="jxbox"><h3>👑 سجل أبطال الجمعات</h3><p class="jxnt">محفوظ على هذا الجوال بس. كل فوز لحالك أو مع فريقك ينحسب، والليلة تنتهي 6 الصبح</p>${all.length?`<div class="jxht"><div class="h"><span>اللاعب</span><i>ليالي بطل</i><i>كل الفوز</i></div>${all.slice(0,30).map(([p,c])=>`<div><span>${av(p,'jxi')}${esc(p)}</span><i>${K[p]||0}</i><i>${c}</i></div>`).join('')}</div>`:''}<div class="jxrl">${H.map(n=>{const w=(n.w||[]).slice().sort((a,b)=>b[1]-a[1]),k=w.filter(x=>x[1]===w[0][1]);return `<div><b>${esc(dayN(n.d))}</b><p>👑 ${k.map(x=>esc(x[0])).join(' و')} (${wins(k.length?k[0][1]:0)})</p>${(n.t||[]).map(t=>`<small>🏆 بطل البطولة: ${t.map(esc).join(' و')}</small>`).join('')}<small>${n.c===1?'لعبة وحدة':n.c===2?'لعبتين':n.c<=10?n.c+' ألعاب':n.c+' لعبة'}</small><button type="button" class="jxb lt" data-d="${n.d}">احذف هذي الليلة</button></div>`}).join('')||'<p class="jxnt">ما فيه أبطال للحين. أول لعبة تخلصونها بفايز تنكتب هنا</p>'}</div><button type="button" class="jxb lt" data-x>إغلاق</button></div>`};draw();
  o.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===o||(b&&'x' in b.dataset)){o.remove();return}if(!b||!b.dataset.d)return;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='متأكد؟ اضغط مرة ثانية';return}ls.set('jm_hall',hall().filter(n=>n.d!==b.dataset.d));draw()});document.body.appendChild(o)}

/* ================= سهرة جاهزة ================= */
/* تقدير الدقائق من الإعدادات الافتراضية: [ثابت، لكل لاعب]. وبعد ما تلعبون يحل محله وقتكم الفعلي على هذا الجهاز */
const EST={bara:[15,0],mathalha:[15,0],shifra:[15,0],mafia:[20,0],tahadi:[25,0],taboo:[3,1.5],kahoot:[8,0],qadir:[8,0],rattib:[9,0],jawib:[1,1],insijam:[8,0],hints:[9,0],huruf:[9,0],taghayar:[7,0],kalima:[1,2],mazad:[2,2],lawn:[1,1.3],adoo:[4,0],zoom:[7,0],daqqiq:[10,0],top10:[12,0],feud:[12,0],insan:[12,0],kithba:[10,0],mawja:[1,1.3]};
function durAdd(id,from){const m=(Date.now()-from)/6e4;if(!(m>=1&&m<=90))return;const d=ls.get('jm_dur',{});d[id]=(d[id]||[]).concat([Math.round(m)]).slice(-5);ls.set('jm_dur',d)}
function est(id,n){const a=(ls.get('jm_dur',{})[id]||[]).slice().sort((x,y)=>x-y);if(a.length)return a[Math.floor(a.length/2)];const e=EST[id]||[10,0];return Math.round(e[0]+e[1]*n)}
const estSum=(L,n)=>L.reduce((s,x)=>s+est(x.id,n),0);
const estTxt=m=>m<60?m+' دقيقة':(h=>(h===1?'ساعة':h===2?'ساعتين':h+' ساعات')+(m%60?' و'+(m%60)+' دقيقة':''))(Math.floor(m/60));
/* ألعاب عشوائية تناسب العدد ونوع البطولة، لين يقرب الوقت المطلوب */
function plan(M,n,md,min){const ok=Object.keys(M).filter(id=>{const x=M[id];if(n>(x.max||99))return false;return md==='teams'?x.teams&&n>=x.teams:(x.solo&&n>=x.solo)||(x.teams&&n>=x.teams)});
  let left=min;const L=[];shuf(ok).forEach(id=>{const e=est(id,n);if(e<=left+(L.length?0:5)){L.push({id});left-=e}});return L}
const PLANS=[[30,'نص ساعة'],[60,'ساعة'],[90,'ساعة ونص'],[120,'ساعتين']];

/* ================= حجم الخط ================= */
/* اللعبة تنعرض كأن الشاشة أصغر، فيكبر كل شي مع بعض. ما ينزل العرض عن 300 عشان ما يخرب الترتيب */
const SZ=[1,1.12,1.25];const size=()=>{const z=+ls.get('jm_size',1);return SZ.includes(z)?z:1};
function sizeApply(){const h=document.getElementById('hub');if(!h)return;const z=Math.max(1,Math.min(size(),innerWidth/300));document.documentElement.style.setProperty('--jz',z);h.style.zoom=z===1?'':z;
  if(!TVZ)frameZ(z)}
let TVZ=0;
function frameZ(z,tv){const f=document.getElementById('frame');TVZ=tv?1:0;if(f)f.style.cssText=z===1?'':`left:0;right:auto;width:${100/z}%;height:${100/z}%;transform:scale(${z});transform-origin:0 0`}
function sizeBtn(){const b=document.createElement('button');b.type='button';b.className='jxth jxsz';b.textContent='أ+';b.setAttribute('aria-label','حجم الخط');b.onclick=()=>{const z=SZ[(SZ.indexOf(size())+1)%SZ.length];ls.set('jm_size',z);sizeApply();toast(z===1?'الخط: عادي':z<1.2?'الخط: كبير':'الخط: أكبر')};sizeApply();return b}
addEventListener('resize',sizeApply);

const CSS=`.jxa:not(.av){width:34px;height:34px;border-radius:50%;border:2px solid #1d1630}.jxa{display:inline-grid;place-items:center;overflow:hidden;flex:none;vertical-align:middle;line-height:0}.jxa svg{width:82%;height:82%;display:block}.jxa.xs{width:26px;height:26px}.av.jxa{border:2px solid #1d1630!important}.jxa.jxi{width:26px;height:26px;margin-inline-end:6px}
.jxov{position:fixed;inset:0;z-index:99999;background:rgba(20,14,40,.6);display:grid;place-items:center;padding:14px;direction:rtl}.jxbox{width:min(420px,100%);max-height:calc(100dvh - 28px);overflow:auto;background:#fff;color:#1d1630;border:3px solid #1d1630;border-radius:22px;padding:16px;display:grid;gap:10px;text-align:center;font-family:"Readex Pro",system-ui,sans-serif;box-sizing:border-box}.jxbox h3{margin:0;font:800 21px/1.4 Changa,"Readex Pro",sans-serif}.jxbig .jxa{width:92px;height:92px;border-width:3px}
.jxhm{margin:0 auto;width:max-content;font-weight:800;background:#1d1630;color:#fff;border-radius:999px;padding:3px 14px}.jxhow ol{margin:0;padding:0;list-style:none;display:grid;gap:8px;text-align:start;counter-reset:j}.jxhow li{counter-increment:j;display:grid;grid-template-columns:30px 1fr;gap:2px 10px;background:#f3f1f8;border-radius:14px;padding:9px 11px}.jxhow li::before{content:counter(j);grid-row:span 2;width:28px;height:28px;border-radius:50%;background:#ffc93c;color:#1d1630;display:grid;place-items:center;font-weight:800}.jxhow li span{font-size:14.5px;line-height:1.65;color:#4a4450}.jxhow .jxbox{padding-bottom:0}.jxhow .jxb{position:sticky;bottom:14px;margin-bottom:14px}.jxhow .jxbox::after{content:'';position:sticky;bottom:0;height:14px;margin-top:-28px;background:inherit}
.jxgrid{display:grid;grid-template-columns:repeat(6,1fr);gap:7px}.jxgrid button{border-radius:50%;padding:2px;border:3px solid transparent;background:none;cursor:pointer;line-height:0}.jxgrid .jxa{width:100%;height:auto;aspect-ratio:1}.jxgrid .on{border-color:#ff4d6d}.jxcols{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.jxcols button{width:34px;height:34px;border-radius:50%;border:3px solid #1d1630;cursor:pointer}.jxcols .on{outline:3px solid #ff4d6d;outline-offset:2px}
.jxrow{display:flex;gap:8px}.jxrow .jxb:first-child{flex:1}.jxb{font:700 16px "Readex Pro",sans-serif;min-height:46px;padding:8px 16px;border-radius:14px;border:2.5px solid #1d1630;background:#ff4d6d;color:#fff;cursor:pointer;text-decoration:none;display:grid;place-items:center}.jxb.alt{background:#fff;color:#1d1630}.jxb.lt{border-color:transparent;background:none;color:#6b6280}.jxnt{margin:0;font-size:14px;line-height:1.6;color:#6b6280}
.jxrl{display:grid;gap:8px;text-align:start;max-height:46vh;overflow:auto}.jxrl div{background:#f3f1f8;border-radius:12px;padding:8px 12px}.jxrl p{margin:2px 0;font-size:14px;line-height:1.6}.jxrl small{color:#6b6280}
.jxpod{display:flex;align-items:flex-end;justify-content:center;gap:8px;width:100%;max-width:440px;margin:4px auto 0;padding-top:34px}.jxp{flex:1 1 0;min-width:0;max-width:140px;display:grid;justify-items:center;gap:4px;position:relative}.jxf{animation:jxdrop .6s calc(var(--d) + .25s) cubic-bezier(.3,1.5,.5,1) both}.jxf .jxa{width:58px;height:58px;border-width:3px}.jxp.r0 .jxf .jxa{width:78px;height:78px}.jxteam{display:flex;flex-wrap:wrap;gap:2px;justify-content:center;align-content:center;width:74px;min-height:60px;padding:5px;border-radius:18px;border:3px solid #1d1630;box-sizing:border-box}.jxteam .jxa,.jxp.r0 .jxteam .jxa{width:27px;height:27px;border-width:2px}
.jxn{font:700 14.5px/1.3 "Readex Pro",sans-serif;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.jxs{width:100%;border:3px solid #1d1630;border-bottom:0;border-radius:14px 14px 0 0;color:#1d1630;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:4px;box-sizing:border-box;transform-origin:bottom;animation:jxrise .5s var(--d) cubic-bezier(.3,1.3,.5,1) both;background:#f4a261;height:62px;line-height:1.1}.r0 .jxs{height:118px;background:#ffc93c}.r1 .jxs{height:88px;background:#dee2e6}.jxs em{font:800 30px/1.1 Changa,sans-serif;font-style:normal}.jxs span{font:800 16px/1.2 Changa,sans-serif}.jxcr{position:absolute;top:-34px;font-style:normal;font-size:32px;line-height:1;animation:jxcr 2s 1.6s ease-in-out infinite}
@keyframes jxrise{from{transform:scaleY(0)}}@keyframes jxdrop{from{opacity:0;transform:translateY(-46px) scale(.5)}}@keyframes jxcr{50%{transform:translateY(-6px) rotate(6deg)}}@media (prefers-reduced-motion:reduce){.jxpod *{animation:none!important}}
.jxtst{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;background:#1d1630;color:#fff;font:600 15px/1.5 "Readex Pro",sans-serif;padding:12px 18px;border-radius:14px;max-width:88vw;text-align:center;box-shadow:0 0 0 2px #fff;pointer-events:none}.jxth.jxsz{inset-inline-start:52px;font:800 17px "Changa",sans-serif;color:#1d1630}.jxin{width:100%;box-sizing:border-box;font:600 16px/1.7 "Readex Pro",sans-serif;border:2.5px solid #1d1630;border-radius:14px;padding:10px 14px;background:#fff;color:#1d1630}.jxcr2{display:flex;align-items:center;gap:6px;text-align:start}.jxcr2 span{flex:1;min-width:0;display:grid}.jxcr2 .jxb{padding:4px 10px;min-height:42px;font-size:14px}.jxht{display:grid;gap:5px}.jxht div{display:grid;grid-template-columns:1fr 62px 62px;gap:6px;align-items:center;background:#f3f1f8;border-radius:12px;padding:6px 10px;font-weight:700;text-align:start}.jxht .h{background:none;padding-block:0;font-size:12.5px;color:#6b6280}.jxht i{font-style:normal;text-align:center}.jxht span{display:flex;align-items:center;gap:6px;min-width:0}.jxov{overflow:auto}.jxrl small{display:block}#hub~.jxov .jxbox,#hub~* .jxbox{zoom:var(--jz,1);max-height:calc((100dvh - 28px)/var(--jz,1))}.sbox{max-height:calc((100dvh - 24px)/var(--jz,1))!important}.jxhid{display:none!important}.jxflt{display:grid;gap:8px;margin:0 0 14px;position:relative;z-index:1}.jxfr{display:flex;flex-wrap:wrap;gap:7px;align-items:center;justify-content:center}.jxfc{font:700 14.5px "Readex Pro",sans-serif;min-height:44px;padding:0 14px;border-radius:999px;border:2.5px solid #1d1630;background:#fff;color:#1d1630;cursor:pointer}.jxfc.on{background:#4b3fd9;color:#fff}.jxfn{display:inline-flex;align-items:center;gap:8px;font:800 20px "Changa",sans-serif}.jxfn b{min-width:26px;text-align:center}.jxfn button{width:44px;height:44px;border-radius:14px;border:2.5px solid #1d1630;background:#fff;color:#1d1630;font:800 20px/1 "Readex Pro",sans-serif;cursor:pointer}.jxflt p{margin:0;text-align:center;font:600 13.5px "Readex Pro",sans-serif;color:#6b6280}
.jxsh{font:700 15.5px "Readex Pro",sans-serif;min-height:46px;padding:8px 16px;margin:12px auto 0;border-radius:14px;border:2.5px solid #1d1630;background:#25d366;color:#08210f;cursor:pointer;display:block;position:relative;z-index:2}
.jxrep{display:block;margin:10px auto 0;font:600 13.5px "Readex Pro",sans-serif;color:#6b6280;background:none;border:0;min-height:40px;padding:4px 14px;cursor:pointer}.jxrep:disabled{color:#2b8a3e}
.jxth{position:absolute;top:0;inset-inline-start:0;z-index:5;width:44px;height:44px;border-radius:14px;border:2.5px solid #1d1630;background:#fff;font-size:20px;line-height:1;cursor:pointer;padding:0;display:grid;place-items:center}
.jxtip{position:fixed;inset-inline:0;bottom:80px;margin:auto;width:max-content;z-index:99999;background:#1d1630;color:#fff;border-radius:999px;padding:9px 18px;font:600 15px "Readex Pro",sans-serif}
html.jxdk .jxs,html.jxdk .jxsh{color:#1d1630!important}html.jxdk .r0 .jxs{background:#ffc93c!important}html.jxdk .r1 .jxs{background:#dee2e6!important}html.jxdk .r2 .jxs{background:#f4a261!important}html.jxdk .jxsh{background:#25d366!important}`;
function boot(){if(!document.getElementById('jxcss')){const s=document.createElement('style');s.id='jxcss';s.textContent=CSS;document.head.appendChild(s)}apply();
  const bd=()=>{if(!document.getElementById('jxspr'))document.body.insertAdjacentHTML('afterbegin',SPR);apply();new MutationObserver(m=>{if(m.some(x=>{const t=x.target;if(t===document.documentElement)return x.attributeName==='style';const el=t.nodeType===3?t.parentNode:t;if(el&&el.id==='jxdark')return false;return el&&(el.tagName==='STYLE'||[...x.addedNodes].some(n=>n.tagName==='STYLE'&&n.id!=='jxdark'||n.tagName==='LINK'))}))later()}).observe(document.documentElement,{subtree:false,attributes:true,attributeFilter:['style']});
    const mo=new MutationObserver(m=>{if(m.some(x=>[...x.addedNodes].some(n=>(n.tagName==='STYLE'&&n.id!=='jxdark')||(n.nodeType===3&&x.target.tagName==='STYLE'&&x.target.id!=='jxdark'))))later()});mo.observe(document.head,{childList:true,subtree:true});mo.observe(document.body,{childList:true});document.querySelectorAll('style').forEach(s=>s.id!=='jxdark'&&mo.observe(s,{childList:true}))};
  document.body?bd():document.addEventListener('DOMContentLoaded',bd)}
/* شرح اللعبة أول ما تنفتح (الألعاب الأربع الأصلية) */
function howOpen(o){const go=()=>{const gs=new URLSearchParams(location.search).get('gs'),k='jm_how_'+o.id+'_'+gs;try{if(gs){if(sessionStorage.getItem(k))return}}catch(e){}
  const d=document.createElement('div');d.className='jxov jxhow';d.innerHTML=`<div class="jxbox"><h3>طريقة اللعب: ${esc(o.n)}</h3><p class="jxhm">${esc(o.m)}</p><ol>${o.s.map(x=>`<li><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join('')}</ol><button type="button" class="jxb">فهمنا 👍</button></div>`;
  d.addEventListener('click',e=>{e.stopPropagation();if(e.target===d||e.target.closest('button')){d.remove();try{if(gs)sessionStorage.setItem(k,'1')}catch(x){}}});document.body.appendChild(d);/* على شاشة العرض ما فيه أحد يضغط */if(/[?&]tv=1/.test(location.search)){d.querySelector('button').hidden=true;setTimeout(()=>d.remove(),20000)}};document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go()}
window.JX={custNorm,cust,custCats,custItems,custHuruf,custSheet,hallSheet,durAdd,est,estSum,estTxt,plan,PLANS,sizeBtn,sizeApply,frameZ,toast,shuf,howOpen,AV,COL,av,face,of,ok,rnd,auto,pick,setLocal,ls,podium,share,card,apply,setMode,mode,dark,themeBtn,tip,repBtn,addReport,reports,openReports,grab,hall,hallAdd,hallTour,hallSync,tonight,champHTML,nightOf,tourGet,tourOn,soloResult,tourSeed,filter,RK};
boot();
})();
