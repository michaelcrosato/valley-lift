// Round 592: a table tennis table in the hangar and a ladder on the wall. Each evening one crew member challenges the player just above them on the ladder. Swift hands help most, sharp eyes a little. A win for the challenger swaps their places. The winner is pleased, a hothead who loses is not, and either way the two get to know each other better. Balls get lost or squashed and have to be bought in town.
function ppgOk(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function ppgBuy(){if(!CAR||CAR.ppg)return false;if(!canPay(3)){toast(t('ppg.broke'),'bad');return false}CAR.cr-=3;CAR.ppg={lad:ppgOk().map(m=>m.id),balls:3,n:0};return true}
function ppgBalls(){const P=CAR&&CAR.ppg;if(!P||P.balls>=9)return false;if(!canPay(1)){toast(t('ppg.broke'),'bad');return false}CAR.cr-=1;P.balls=Math.min(9,P.balls+3);return true}
function ppgSync(){const P=CAR.ppg,ok=ppgOk(),ids=new Set(ok.map(m=>m.id));P.lad=P.lad.filter(id=>ids.has(id));for(const m of ok)if(!P.lad.includes(m.id))P.lad.push(m.id);return P.lad}
function ppgSkill(m){return(m.trait==='swift'?.15:0)+(m.trait==='sharp'?.05:0)}
function ppgDay(roll,roll2){const P=CAR&&CAR.ppg;if(!P)return'none';const L=ppgSync();if(L.length<2)return'none';if(P.balls<1)return'noball';
  const r=roll==null?Math.random():roll,r2=roll2==null?Math.random():roll2;const i=Math.min(L.length-2,Math.floor(r2*(L.length-1)));
  const d=crewById(L[i]),c=crewById(L[i+1]);const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  const win=r<.5+ppgSkill(c)-ppgSkill(d);const W=win?c:d,Lo=win?d:c;if(win){L[i]=c.id;L[i+1]=d.id}
  up(W,1);if(Lo.quirk==='hothead'){up(Lo,-2);radio('m:'+mercName(Lo),'ppg.temper',{})}bond([W,Lo],1);P.n++;
  if(win&&i===0)radio('ops','ppg.champ',{name:mercName(c)});if(r2<.1){P.balls--;if(!P.balls)radio('ops','ppg.lost',{})}return win?'upset':'held'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.ppgD===CAR.day)return;if(CAR.ppgD!==undefined)ppgDay();CAR.ppgD=CAR.day}}
function ppgHTML(){if(!CAR||!ppgOk().length)return'';const P=CAR.ppg;if(!P)return'<div class="stat">'+th('ppg.title')+' '+B(th('ppg.buy')+' '+t('ui.cr',{cr:nf(3)}),()=>{ppgBuy();renderUI()},{k:'ppgbuy'})+'</div>';
  const top=P.lad.length&&crewById(P.lad[0]);let h='<div class="stat">'+(top?th('ppg.top',{name:mercName(top)})+' ':'')+th('ppg.have',{count:P.balls});
  if(P.balls<9)h+=' '+B(th('ppg.more')+' '+t('ui.cr',{cr:nf(1)}),()=>{ppgBalls();renderUI()},{k:'ppgballs'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+ppgHTML()}
