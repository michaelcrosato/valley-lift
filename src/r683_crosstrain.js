// Round 683: cross-training. You can pair a crewmate with someone who does a different job and have them learn it. It takes two weeks of evenings, quicker for a sharp student, and only counts on days both are fit. A veteran or storyteller enjoys teaching; a hothead teacher loses patience. Once trained, the student has a second job: a backup rifle or gunner makes ground teams a little more likely to succeed, and any second job helps a bit.
const XTR_NEED=14;
function xtrUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function xtrCan(s,tch){return!!s&&!!tch&&s!==tch&&s.st==='ok'&&tch.st==='ok'&&tch.role!==s.role&&tch.role!==s.role2&&!(CAR.xtr&&CAR.xtr.s)}
function xtrStart(s,tch){if(!CAR||!xtrCan(s,tch))return false;CAR.xtr={s:s.id,t:tch.id,p:0,role:tch.role};radio('m:'+mercName(tch),'xtr.start',{name:mercName(s),role:t('role.'+tch.role)});return true}
function xtrPair(){const X=CAR&&CAR.xtr;if(!X||!X.s)return null;const by=new Map(bnkAll().map(m=>[m.id,m]));const s=by.get(X.s),tc=by.get(X.t);if(!s||!tc){CAR.xtr=null;return null}return[s,tc]}
function xtrDay(){if(!CAR)return'none';const p=xtrPair();if(!p)return'none';const [s,tc]=p;if(s.st!=='ok'||tc.st!=='ok')return'paused';const X=CAR.xtr;
  X.p+=s.trait==='sharp'?2:1;if((CAR.day||0)%7===3){if(tc.quirk==='veteran'||tc.quirk==='storyteller')xtrUp(tc,1);else if(tc.quirk==='hothead'){xtrUp(tc,-1);xtrUp(s,-1)}}
  if(X.p<XTR_NEED)return'study';s.role2=X.role;xtrUp(s,3);s.rel[tc.id]=clamp((s.rel[tc.id]||0)+5,-100,100);s.hist=s.hist||[];s.hist.push({d:CAR.day||0,k:'hist.xtr',v:{role:t('role.'+X.role)}});
  radio('m:'+mercName(s),'xtr.done',{role:t('role.'+X.role),name:mercName(tc)});CAR.xtr=null;CAR.xtrN=(CAR.xtrN||0)+1;return'done'}
{const tc0=teamChance;teamChance=function(o,ids){const c=tc0.apply(this,arguments);const ms=(ids||[]).map(crewById).filter(Boolean);if(!ms.length)return c;
  const b=ms.reduce((a,m)=>a+(!m.role2?0:(['rifle','gunner'].includes(m.role2)&&!['rifle','gunner'].includes(m.role)?.04:.02)),0);return b?clamp(c+b,.1,.95):c}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.xtrD===CAR.day)return;if(CAR.xtrD!==undefined)xtrDay();CAR.xtrD=CAR.day}}
function xtrHTML(){if(!CAR)return'';const p=xtrPair();if(p){return'<div class="stat">'+th('xtr.now',{name:mercName(p[0]),role:t('role.'+CAR.xtr.role),n:Math.min(CAR.xtr.p,XTR_NEED),of:XTR_NEED})+'</div>'}
  const L=bnkAll().filter(m=>m.st==='ok');const opts=[];for(const s of L)for(const tc of L)if(xtrCan(s,tc)&&opts.length<3&&!opts.some(o=>o[0]===s))opts.push([s,tc]);if(!opts.length)return'';
  return'<div class="stat">'+th('xtr.title')+' '+opts.map(([s,tc])=>B(th('xtr.go',{name:mercName(s),role:t('role.'+tc.role),tname:mercName(tc)}),()=>{xtrStart(s,tc);renderUI()},{k:'xtr'+s.id})).join(' ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+xtrHTML()}
