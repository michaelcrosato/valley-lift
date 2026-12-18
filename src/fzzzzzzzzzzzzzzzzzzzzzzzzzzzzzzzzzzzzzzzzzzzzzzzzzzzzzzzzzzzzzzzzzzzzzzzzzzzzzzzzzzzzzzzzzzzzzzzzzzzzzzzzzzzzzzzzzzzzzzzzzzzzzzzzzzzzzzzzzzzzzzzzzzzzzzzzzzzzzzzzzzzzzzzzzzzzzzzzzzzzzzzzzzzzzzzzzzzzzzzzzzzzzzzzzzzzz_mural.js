// Round 636: the mess hall mural. Buy paint and the crew start covering the long mess wall, a panel at a time. Every third day one of the crew's artists (a romantic, a storyteller or a pious crewmate) paints a panel, and the painter enjoys it. A joker paints something silly instead: most of the crew laugh, a hothead doesn't. At twelve panels the mural is finished: everyone gets a lift, each painter remembers it, and from then on every tenth day the painters feel a quiet pride walking past it.
const MRL_DONE=12;
function mrlLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function mrlBuy(){if(!CAR||CAR.mrl)return false;if(!canPay(2)){toast(t('mrl.broke'),'bad');return false}CAR.cr-=2;CAR.mrl={n:0,by:[]};return true}
function mrlDay(rolls){if(!CAR||!CAR.mrl)return'none';const M=CAR.mrl,d=CAR.day||0,ok=mrlLive();
  if(M.n>=MRL_DONE){if(d%10)return'none';let n=0;for(const m of ok)if(M.by.includes(m.id)){m.mood=clamp((m.mood||0)+1,0,100);n++}return{pride:n}}
  if(d%3)return'none';const art=ok.filter(m=>m.quirk==='romantic'||m.quirk==='storyteller'||m.quirk==='pious'||m.quirk==='joker');if(!art.length)return'quiet';
  const r=rolls?rolls[0]:Math.random();const p=art[Math.min(art.length-1,Math.floor(r*art.length))];M.n++;if(!M.by.includes(p.id))M.by.push(p.id);
  let kind='panel';if(p.quirk==='joker'){kind='silly';for(const m of ok)if(m!==p)m.mood=clamp((m.mood||0)+(m.quirk==='hothead'?-1:1),0,100)}
  p.mood=clamp((p.mood||0)+1,0,100);
  if(M.n>=MRL_DONE){for(const m of ok)m.mood=clamp((m.mood||0)+2,0,100);for(const m of ok)if(M.by.includes(m.id))(m.hist=m.hist||[]).push({d,k:'hist.mrl_done'});radio('m:'+mercName(p),'mrl.done',{});kind='done'}
  return{p,kind,n:M.n}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.mrlD===CAR.day)return;if(CAR.mrlD!==undefined)mrlDay();CAR.mrlD=CAR.day}}
function mrlHTML(){if(!CAR)return'';if(!CAR.mrl)return'<div class="stat">'+th('mrl.pitch')+' '+B(th('mrl.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{mrlBuy();renderUI()},{k:'mrlB'})+'</div>';
  return'<div class="stat">'+(CAR.mrl.n>=MRL_DONE?th('mrl.finished'):th('mrl.prog',{count:CAR.mrl.n}))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+mrlHTML()}
