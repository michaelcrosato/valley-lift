// Round 686: contract terms. Every crewmate signs for sixty days at a time. When a term runs out, a happy or loyal one simply signs again. A middling one asks for about a tenth more pay; an unhappy one wants a quarter more or will go. You can sign or release them. Leave the question for five days and the unhappy walk out, while the rest stay on at the old wage but resent being ignored.
const CTR_TERM=60,CTR_WAIT=5;
function ctrUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function ctrSeed(m){let h=0;for(const ch of String(m.id))h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h)%30}
function ctrAskFor(m){const loyal=(m.loy===undefined?40:m.loy)>=60;if((m.mood||0)>=60||loyal)return m.wage;const f=(m.mood||0)<35?1.25:1.1;return Math.round(m.wage*f/5)*5}
function ctrDay(){if(!CAR)return null;const d=CAR.day||0,out={renew:0,ask:0,walk:0,stay:0};
  for(const m of CAR.crew.slice()){if(m.st!=='ok'&&m.st!=='hurt')continue;if(m.ctrEnd===undefined){m.ctrEnd=d+CTR_TERM+ctrSeed(m);continue}
    const A=m.ctrAsk;if(A){if(d-A.d>=CTR_WAIT){if(A.low){m.hist.push({d,k:'hist.ctr_walk'});radio('m:'+mercName(m),'ctr.walk',{});dismiss(m.id);out.walk++}
      else{ctrUp(m,-3);delete m.ctrAsk;m.ctrEnd=d+CTR_TERM;radio('m:'+mercName(m),'ctr.stay',{});out.stay++}}continue}
    if(d<m.ctrEnd)continue;const w=ctrAskFor(m);
    if(w<=m.wage){m.ctrEnd=d+CTR_TERM;ctrUp(m,1);m.hist.push({d,k:'hist.ctr_renew'});out.renew++}
    else{m.ctrAsk={w,d,low:(m.mood||0)<35};radio('m:'+mercName(m),m.ctrAsk.low?'ctr.ask_low':'ctr.ask',{cr:nf(w)});out.ask++}}
  return out}
function ctrSign(m){if(!CAR||!m||!m.ctrAsk)return false;m.wage=m.ctrAsk.w;delete m.ctrAsk;m.ctrEnd=(CAR.day||0)+CTR_TERM;ctrUp(m,2);m.hist.push({d:CAR.day||0,k:'hist.ctr_sign',v:{cr:nf(m.wage)}});radio('m:'+mercName(m),'ctr.signed',{});return true}
function ctrRelease(m){if(!CAR||!m||!m.ctrAsk)return false;delete m.ctrAsk;for(const o of CAR.crew)if(o!==m&&(o.rel[m.id]||0)>=40)ctrUp(o,-1);m.hist.push({d:CAR.day||0,k:'hist.ctr_released'});radio('m:'+mercName(m),'ctr.released',{});dismiss(m.id);return true}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.ctrD===CAR.day)return;if(CAR.ctrD!==undefined)ctrDay();CAR.ctrD=CAR.day}}
function ctrHTML(){if(!CAR)return'';const L=CAR.crew.filter(m=>m.ctrAsk);if(!L.length)return'';
  return'<div class="stat">'+L.map(m=>th('ctr.line',{name:mercName(m),cr:nf(m.ctrAsk.w),old:nf(m.wage)})+' '+B(th('ctr.sign'),()=>{ctrSign(m);renderUI()},{k:'ctrs'+m.id})+' '+B(th('ctr.release'),()=>{ctrRelease(m);renderUI()},{k:'ctrr'+m.id})).join('<br>')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>ctrHTML()+cr()}
