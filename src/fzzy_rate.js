// ---------------------------------------------------------------- pilot ratings: your logbook counts night hours, mountain landings and time flown with the hood down; earn the hours, pass a checkride with an examiner, and clients pay a rated pilot more
const RATES={night:{need:1200,fee:300,k:'rtn'},mtn:{need:6,fee:300,k:'rtm'},inst:{need:900,fee:400,k:'rti'}},CK_LIM=900,MTN_H=110;
const lbOf=()=>CAR?(CAR.lb=CAR.lb||{air:0,night:0,mtn:0,inst:0}):{air:0,night:0,mtn:0,inst:0};
const hasRate=r=>!!(CAR&&CAR.rt&&CAR.rt[r]);
const rateProg=r=>{const L=lbOf();return r==='night'?L.night:r==='mtn'?L.mtn:L.inst};
const rateReady=r=>!hasRate(r)&&rateProg(r)>=RATES[r].need;
function ckMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ck);const C=CAR&&CAR.ck;if(!C)return;const p=C.pts.find(q=>!q.done);if(p)G.marks.push({x:p.x,z:p.z,k:C.r==='mtn'?'mark.ck_land':'mark.ck_gate',ck:1});else{const s=SITE[C.site];G.marks.push({x:s.x,z:s.z,k:'mark.ck_home',ck:1})}}
function ckPts(r,s){const pts=[];let tries=0;while(pts.length<3&&tries++<600){const a=rnd(0,TAU),d=r==='mtn'?rnd(500,3200):rnd(500,1100),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
    const y=terrH(x,z);if(r==='mtn'){if(y<MTN_H||(typeof sprFlat==='function'&&sprFlat(x,z)>.45))continue}else if(y<=WATER)continue;if(pts.some(p=>Math.hypot(p.x-x,p.z-z)<350))continue;pts.push({x:+x.toFixed(1),z:+z.toFixed(1),done:0})}return pts.length===3?pts:null}
function ckBook(r){if(!rateReady(r)||CAR.ck)return'no';if(!canPay(RATES[r].fee))return'cash';const h=HL,hx0=h&&h.alive?h.x:0,hz0=h&&h.alive?h.z:0;
  const T=SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))).sort((a,b)=>Math.hypot(a.x-hx0,a.z-hz0)-Math.hypot(b.x-hx0,b.z-hz0));let s=null,pts=null;
  for(const x of T){pts=ckPts(r,x);if(pts){s=x;break}}if(!s)return'no';money(-RATES[r].fee);CAR.ck={r,site:s.id,pts,t:0};radio('ops','ops.ck_book',{place:siteName(s.id),what:t('rt.'+r)});ckMarks();saveCareer();return'ok'}
function ckEnd(ok){const C=CAR.ck;if(!C)return;CAR.ck=null;ckMarks();if(ok){CAR.rt=CAR.rt||{};CAR.rt[C.r]=CAR.day;addXP(120);radio('ops','ops.ck_pass',{what:t('rt.'+C.r)});logE('log.ck_pass',{what:t('rt.'+C.r)})}
  else{radio('ops','ops.ck_fail',{what:t('rt.'+C.r)});logE('log.ck_fail',{what:t('rt.'+C.r)})}saveCareer()}
function updRate(dt){if(!G||!CAR||state!=='play')return;const h=HL;if(!h||!h.alive||h.kind!=='heli'){if(CAR.ck&&h&&!h.alive)ckEnd(false);return}const L=lbOf(),C=CAR.ck;
  if(!h.onGround){L.air+=dt;if(nightK()>.5)L.night+=dt;if(wevOn('storm')||(C&&C.r==='inst'))L.inst+=dt;G.rtAir=(G.rtAir||0)+dt}
  else{if(G.rtAir>4&&terrH(h.x,h.z)>=MTN_H&&!SITES.some(s=>Math.hypot(s.x-h.x,s.z-h.z)<(s.ro||200)))L.mtn++;G.rtAir=0}
  for(const r in RATES)if(rateReady(r)&&!(CAR.rtTold||{})[r]){CAR.rtTold=CAR.rtTold||{};CAR.rtTold[r]=1;radio('ops','ops.ck_ready',{what:t('rt.'+r)})}
  if(!C)return;if(!G.marks||!G.marks.some(k=>k.ck))ckMarks();C.t+=dt;if(C.t>CK_LIM){ckEnd(false);return}const p=C.pts.find(q=>!q.done);
  if(p){const d=Math.hypot(p.x-h.x,p.z-h.z),agl=h.y-terrH(h.x,h.z);
    if(C.r==='mtn'){if(d<25&&landedOK(h)){p.done=1;radio('pilot','pilot.ck_point',{n:C.pts.filter(q=>q.done).length});ckMarks()}}
    else if(d<70&&!h.onGround){if(C.r==='night'&&nightK()<.5){G.prompt={k:'ui.ck_dark',age:0}}else if(agl>150){G.prompt={k:'ui.ck_low',age:0}}else{p.done=1;radio('pilot','pilot.ck_point',{n:C.pts.filter(q=>q.done).length});ckMarks()}}}
  else if(atTown(h,C.site))ckEnd(true)}
{const dh=drawHUD;drawHUD=function(dt){const r=dh.apply(this,arguments);try{const C=CAR&&CAR.ck;if(state==='play'&&C){const left=Math.max(0,Math.ceil(CK_LIM-C.t));
  if(C.r==='inst'&&HL&&!HL.onGround){hx.fillStyle='rgba(18,20,24,.82)';hx.fillRect(0,0,CW,CHh*.62);txt(t('hud.ck_hood'),CW/2,CHh*.3,14,'#cfd8e0','center');G.ckHood=1}
  txt(t('hud.ck',{what:t('rt.'+C.r),n:C.pts.filter(q=>q.done).length,m:C.pts.length,t:Math.floor(left/60)+':'+String(left%60).padStart(2,'0')}),CW/2,CHh*(PORT?.34:.26)+18,11,HY,'center')}}catch(e){G.ckErr=String(e)}return r}}
{const c=complete;complete=function(m){const was=m&&m.stage;if(m&&was!=='done'&&HL){let k=1;if(hasRate('night')&&nightK()>.5)k+=.15;if(hasRate('mtn')&&terrH(HL.x,HL.z)>=MTN_H)k+=.1;if(hasRate('inst')&&wevOn('storm'))k+=.15;
  if(k>1){m.reward=Math.round(m.reward*k);G.rtBonus=k}}return c.apply(this,arguments)}}
function rateHTML(){const L=lbOf();let s=`<div class="item"><b>${th('rt.title')}</b><p class="small">${th('rt.log',{a:Math.round(L.air/60),b:Math.round(L.night/60),c:L.mtn,d:Math.round(L.inst/60)})}</p>`;const C=CAR.ck;
  if(C)s+=`<p>${th('rt.on',{what:th('rt.'+C.r),place:siteName(C.site)})}</p><p class="small">${th('rt.how_'+C.r)}</p>`;
  for(const r in RATES){const R=RATES[r],has=hasRate(r),pr=rateProg(r),need=R.need,shown=r==='mtn'?`${Math.min(pr,need)}/${need}`:`${Math.min(Math.round(pr/60),need/60)}/${need/60}`;
    s+=`<p>${has?chip(th('rt.has'),'#b7f0b7'):chip(shown,'#cfd8e0')} <b>${th('rt.'+r)}</b> <span class="small">${th('rt.perk_'+r)}</span></p>`;
    if(!has&&!C&&pr>=need)s+=B(th('rt.book',{cr:nf(R.fee)}),()=>{const k=ckBook(r);if(k==='cash')toast(t('sky.cash'));renderUI()},{k:R.k,off:!canPay(R.fee)})}return s+'</div>'}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+rateHTML()}
