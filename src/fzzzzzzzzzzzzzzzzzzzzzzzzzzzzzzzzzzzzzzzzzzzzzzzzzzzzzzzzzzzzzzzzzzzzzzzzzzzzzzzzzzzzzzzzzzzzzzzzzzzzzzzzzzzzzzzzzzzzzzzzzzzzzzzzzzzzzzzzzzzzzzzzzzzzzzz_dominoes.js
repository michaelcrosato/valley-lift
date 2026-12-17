// Round 571: dominoes in the evening. Buy a set of tiles and every few nights up to four crew sit down to a game. Sharp and veteran crew count tiles well. A season-long win table crowns a champion when the season turns. A hothead who loses badly may tip the table over, and the pilot can sit in for a game.
function dmnLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function dmnBuy(){if(!CAR||CAR.dmnSet)return false;if(!canPay(3)){toast(t('dmn.broke'),'bad');return false}CAR.cr-=3;CAR.dmnSet=true;CAR.dmnW={};CAR.dmnSea=Math.floor((CAR.day||0)/SLEN);return true}
function dmnSkill(m){return(m.trait==='sharp'?1:0)+(m.quirk==='veteran'?1:0)}
function dmnReady(){return!!CAR&&!!CAR.dmnSet&&dmnLive().length>=2&&(CAR.dmnLast===undefined||(CAR.day||0)-CAR.dmnLast>=3)}
function dmnPlayers(){const L=dmnLive();if(L.length<=4)return L;const o=(CAR.dmnRot||0)%L.length;const P=[];for(let i=0;i<4;i++)P.push(L[(o+i)%L.length]);return P}
function dmnGame(roll,flip){if(!dmnReady())return'none';CAR.dmnLast=CAR.day||0;const P=dmnPlayers();CAR.dmnRot=(CAR.dmnRot||0)+1;
  const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};const r0=roll==null?Math.random():roll;
  let best=null,bn=-1;P.forEach((m,i)=>{const n=Math.floor(((r0+i*.37)%1)*6)+dmnSkill(m);if(n>bn){bn=n;best=m}});
  const hot=P.find(m=>m!==best&&m.quirk==='hothead');const f=flip==null?Math.random():flip;
  if(hot&&f<.1){for(const m of P)up(m,-1);up(hot,-1);radio('m:'+mercName(hot),'dmn.flip',{});return'flipped'}
  for(const m of P)up(m,1);up(best,2);CAR.dmnW=CAR.dmnW||{};CAR.dmnW[best.id]=(CAR.dmnW[best.id]||0)+1;radio('m:'+mercName(best),'dmn.win',{});return'game'}
function dmnLead(){const W=CAR&&CAR.dmnW||{};let best=null,bn=0;for(const m of dmnLive()){const n=W[m.id]||0;if(n>bn){bn=n;best=m}}return best?{m:best,n:bn}:null}
function dmnCrown(){if(!CAR||!CAR.dmnSet)return null;const s=Math.floor((CAR.day||0)/SLEN);if(CAR.dmnSea===undefined){CAR.dmnSea=s;return null}if(s===CAR.dmnSea)return null;CAR.dmnSea=s;
  const L=dmnLead();CAR.dmnW={};if(!L)return null;L.m.mood=clamp((L.m.mood||0)+3,0,100);L.m.loy=(L.m.loy||0)+1;radio('m:'+mercName(L.m),'dmn.champ',{count:L.n});return L.m}
function dmnPilot(roll){if(!CAR||!CAR.dmnSet||CAR.dmnPD===CAR.day)return'none';const L=dmnLive();if(!L.length)return'none';CAR.dmnPD=CAR.day;
  const o=L[(CAR.dmnRot||0)%L.length];const r=roll==null?Math.random():roll;
  if(r<.35){CAR.dmnPW=(CAR.dmnPW||0)+1;for(const m of L)if(m.quirk==='joker'&&m!==o)m.mood=clamp((m.mood||0)+1,0,100);radio('pilot','pilot.dmn_win',{});return'won'}
  o.mood=clamp((o.mood||0)+2,0,100);radio('m:'+mercName(o),'dmn.beat_pilot',{});return'lost'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.dmnD===CAR.day)return;if(CAR.dmnD!==undefined){dmnCrown();if(dmnReady())dmnGame()}CAR.dmnD=CAR.day}}
function dmnHTML(){if(!CAR)return'';if(!CAR.dmnSet)return'<div class="stat">'+th('dmn.title')+' '+B(th('dmn.buy')+' '+t('ui.cr',{cr:nf(3)}),()=>{dmnBuy();renderUI()},{k:'dmnbuy'})+'</div>';
  const L=dmnLead();return'<div class="stat">'+th('dmn.have')+(L?' '+th('dmn.lead',{name:mercName(L.m),count:L.n}):'')+(CAR.dmnPW?' '+th('dmn.pw',{count:CAR.dmnPW}):'')+(CAR.dmnPD===CAR.day||!dmnLive().length?'':' '+B(th('dmn.play'),()=>{dmnPilot();renderUI()},{k:'dmnplay'}))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+dmnHTML()}
