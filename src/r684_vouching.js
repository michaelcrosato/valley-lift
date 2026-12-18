// Round 684: vouching. Now and then a contented crewmate puts forward someone they know from before. The candidate joins the hiring list at half the signing fee and already likes them. Hire the friend and the one who vouched is pleased; let the offer lapse and they feel brushed off. For four weeks after, they answer for the new hire: proud when the recruit flies jobs, worried when the recruit is hurt, and stung if you let the recruit go.
const VCH_WAIT=10,VCH_WATCH=28;
function vchUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function vchFind(id){return CAR&&CAR.crew.find(m=>m.id===id)}
function vchDay(rolls){if(!CAR)return null;let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const d=CAR.day||0,out={offer:0,lapse:0,proud:0,worry:0,settled:0};
  CAR.vch=CAR.vch||[];const O=CAR.vchO;
  if(O){const by=vchFind(O.by),c=(CAR.cands||[]).find(m=>m.id===O.id);if(!by){CAR.vchO=null;if(c)delete c.vchBy}
    else if(!c||d-O.d>=VCH_WAIT){if(c)CAR.cands=CAR.cands.filter(m=>m!==c);vchUp(by,-1);radio('m:'+mercName(by),'vch.gone',{name:O.name});CAR.vchO=null;out.lapse=1}}
  if(d%7===1){CAR.vch=CAR.vch.filter(V=>{const by=vchFind(V.by),r=vchFind(V.rec);if(!by||!r)return false;
    if(r.st==='hurt'){vchUp(by,-1);out.worry++}else if((r.jobs||0)-V.j0>=2){vchUp(by,1);V.j0=r.jobs||0;out.proud++;radio('m:'+mercName(by),'vch.proud',{name:mercName(r)})}
    if(d-V.d>=VCH_WATCH){vchUp(by,1);by.rel[r.id]=clamp((by.rel[r.id]||0)+2,-100,100);r.rel[by.id]=clamp((r.rel[by.id]||0)+2,-100,100);out.settled++;return false}return true})}
  if(d%9===7&&!CAR.vchO&&CAR.cands){const ok=CAR.crew.filter(m=>m.st==='ok'&&(m.mood||0)>=60);if(ok.length&&R()<.5){const by=ok[Math.floor(R()*ok.length)%ok.length];
    const c=genMerc();c.fee=Math.round(c.fee/2);c.vchBy=by.id;c.rel[by.id]=40;by.rel[c.id]=40;c.hist.push({d,k:'hist.vch_known',v:{name:mercName(by)}});
    CAR.cands.unshift(c);CAR.vchO={id:c.id,by:by.id,d,name:mercName(c)};radio('m:'+mercName(by),'vch.offer',{name:mercName(c)});out.offer=1}}
  return out}
{const h0=hire;hire=function(id){const c=CAR&&(CAR.cands||[]).find(m=>m.id===id);const r=h0.apply(this,arguments);if(r===''&&c&&c.vchBy){const by=vchFind(c.vchBy);
  if(by){vchUp(by,3);by.rel[c.id]=clamp((by.rel[c.id]||0)+2,-100,100);CAR.vch=CAR.vch||[];CAR.vch.push({by:by.id,rec:c.id,d:CAR.day||0,j0:c.jobs||0});radio('m:'+mercName(by),'vch.hired',{name:mercName(c)})}
  delete c.vchBy;CAR.vchO=null}return r}}
{const d0=dismiss;dismiss=function(id){if(CAR&&CAR.vch){for(const V of CAR.vch)if(V.rec===id){const by=vchFind(V.by),r=vchFind(id);if(by&&r){vchUp(by,-4);by.hist=by.hist||[];by.hist.push({d:CAR.day||0,k:'hist.vch_let',v:{name:mercName(r)}});radio('m:'+mercName(by),'vch.let',{name:mercName(r)})}}
  CAR.vch=CAR.vch.filter(V=>V.rec!==id&&V.by!==id)}return d0.apply(this,arguments)}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.vchD===CAR.day)return;if(CAR.vchD!==undefined)vchDay();CAR.vchD=CAR.day}}
function vchHTML(){if(!CAR)return'';const parts=[];const O=CAR.vchO;if(O){const by=vchFind(O.by);if(by)parts.push(th('vch.open',{name:mercName(by),rec:O.name,n:Math.max(0,VCH_WAIT-((CAR.day||0)-O.d))}))}
  for(const V of CAR.vch||[]){const by=vchFind(V.by),r=vchFind(V.rec);if(by&&r)parts.push(th('vch.line',{name:mercName(by),rec:mercName(r)}))}
  return parts.length?'<div class="stat">'+parts.join(' · ')+'</div>':''}
{const cr=TAB.crew;TAB.crew=()=>cr()+vchHTML()}
