// Round 752: call-ups. A faction that is losing its war calls up the men and women of the towns it holds, and that can mean your crew. When a crewmate's hometown belongs to a faction in trouble, a call-up notice may arrive for them. You have three days. Pay the release fee and they stay with you, or let them go and serve for twelve days: the faction will think better of you, and they'll come back harder and more experienced, if a little worn. Do nothing and they go anyway.
const TCS_STR=35,TCS_P=.15,TCS_DAYS=3,TCS_SERVE=12,TCS_GAP=20,TCS_REP=3,TCS_XP=10,TCS_WORN=-4;
function tcsBy(id){return(CAR&&CAR.crew||[]).find(m=>String(m.id)===String(id))||null}
function tcsOf(mid){return CAR&&CAR.tcs&&CAR.tcs[mid]||null}
function tcsFee(m){return 400+50*Math.max(1,m&&m.lvl||1)}
function tcsLosing(f){return!!(f&&FAC[f]&&CAR&&CAR.fac&&CAR.fac[f]&&CAR.fac[f].str<TCS_STR)}
function tcsFac(m){const h=thtOf(m),s=h&&SITE[h];return s&&tcsLosing(s.own)?s.own:null}
function tcsOK(m){return!!(m&&m.st==='ok'&&!m.away&&!tcsOf(m.id)&&!(m.tcsL!==undefined&&(CAR.day||0)-m.tcsL<TCS_GAP))}
function tcsNotice(m){if(!CAR||!tcsOK(m))return null;const f=tcsFac(m);if(!f)return null;const r={f,due:(CAR.day||0)+TCS_DAYS};CAR.tcs=CAR.tcs||{};CAR.tcs[m.id]=r;m.tcsL=CAR.day||0;
  radio('ops','tcs.notice',{name:mercName(m),fac:facName(f),place:siteName(thtOf(m)),days:TCS_DAYS});return r}
function tcsBuy(mid){const r=tcsOf(mid),m=tcsBy(mid);if(!r||!m||!canPay(tcsFee(m)))return false;money(-tcsFee(m));delete CAR.tcs[mid];radio('ops','tcs.bought',{name:mercName(m)});return true}
function tcsGo(mid,willing){const r=tcsOf(mid),m=tcsBy(mid);if(!r||!m)return false;delete CAR.tcs[mid];m.away='tcs';m.tcsB=(CAR.day||0)+TCS_SERVE;
  if(HL&&HL.mercs)HL.mercs=HL.mercs.filter(x=>x!==m);if(willing)addRep(r.f,TCS_REP);radio('ops','tcs.gone',{name:mercName(m),fac:facName(r.f),days:TCS_SERVE});return true}
function tcsBack(m){m.away=0;delete m.tcsB;m.mood=clamp((m.mood||0)+TCS_WORN,0,100);if(typeof mercXP==='function')mercXP(m,TCS_XP);m.hist=m.hist||[];m.hist.push({d:CAR.day||0,k:'hist.tcs'});radio('ops','tcs.back',{name:mercName(m)})}
function tcsDay(roll){if(!CAR)return 0;const d=CAR.day||0;let n=0;
  for(const mid in CAR.tcs||{}){const r=CAR.tcs[mid];if(!tcsBy(mid)){delete CAR.tcs[mid];continue}if(d>=r.due)tcsGo(mid,false)}
  for(const m of CAR.crew||[]){if(m.away==='tcs'&&d>=(m.tcsB||0)){tcsBack(m);continue}if(tcsOK(m)&&tcsFac(m)&&(roll===undefined?Math.random():roll)<TCS_P&&tcsNotice(m))n++}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tcsD===CAR.day)return;if(CAR.tcsD!==undefined)tcsDay();CAR.tcsD=CAR.day}}
function tcsHTML(){if(!CAR)return'';const d=CAR.day||0,on=(CAR.crew||[]).filter(m=>tcsOf(m.id)||m.away==='tcs');if(!on.length)return'';
  let h='<h3>'+th('tcs.title')+'</h3><div class="item"><p class="small">'+th('tcs.line')+'</p>';
  for(const m of on){if(m.away==='tcs'){h+='<p class="small">'+th('tcs.serving',{name:mercName(m),days:Math.max(0,(m.tcsB||0)-d)})+'</p>';continue}
    const r=tcsOf(m.id);h+='<p>'+th('tcs.row',{name:mercName(m),fac:facName(r.f),days:Math.max(0,r.due-d)})+'</p>';
    h+=B(th('tcs.buy',{cr:nf(tcsFee(m))}),()=>{tcsBuy(m.id);renderUI()},{k:'tcsb_'+m.id,off:!canPay(tcsFee(m))})+B(th('tcs.let'),()=>{tcsGo(m.id,true);renderUI()},{k:'tcsg_'+m.id})}
  return h+'</div>'}
{const cr0=TAB.crew;TAB.crew=()=>cr0()+tcsHTML()}
