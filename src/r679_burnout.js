// Round 679: burnout. Mercenaries who fly job after job week after week wear thin. Once a week the camp looks at who flew four or more jobs in the last seven days. Two heavy weeks in a row and someone burns out and their spirits drop hard; a tough crewmate holds out for a third week. A quiet week of one job or less lets them recover. You can pay for a day of rest in town for anyone who is close to the edge or already burnt out.
function brnUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function brnLimit(m){return m.trait==='tough'?3:2}
function brnDay(){if(!CAR)return'none';if((CAR.day||0)%7!==2)return'none';const res={heavy:0,burnt:0,rest:0};
  for(const m of bnkAll()){const j=m.jobs||0,dj=j-(m.brnJ===undefined?j:m.brnJ);m.brnJ=j;
    if(dj>=4){m.brnC=(m.brnC||0)+1;res.heavy++;if(!m.brnO&&m.brnC>=brnLimit(m)){m.brnO=true;brnUp(m,-3);res.burnt++;radio('m:'+mercName(m),'brn.out',{})}}
    else if(dj<=1){if(m.brnO){brnUp(m,3);res.rest++}m.brnC=0;m.brnO=false}}
  return res}
function brnNear(m){return!!m&&(m.brnO||(m.brnC||0)>=brnLimit(m)-1)&&(m.brnC||0)>0}
function brnRest(m){if(!CAR||!brnNear(m))return false;if(!canPay(1)){toast(t('brn.broke'),'bad');return false}CAR.cr-=1;
  if(m.brnO)brnUp(m,3);else brnUp(m,1);m.brnC=0;m.brnO=false;radio('m:'+mercName(m),'brn.rest',{});return true}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.brnD===CAR.day)return;if(CAR.brnD!==undefined)brnDay();CAR.brnD=CAR.day}}
function brnHTML(){if(!CAR)return'';const L=bnkAll().filter(brnNear);if(!L.length)return'';
  return'<div class="stat">'+th('brn.warn',{count:L.length})+' '+L.slice(0,3).map(m=>B(th('brn.give',{name:mercName(m)})+' '+t('ui.cr',{cr:nf(1)}),()=>{brnRest(m);renderUI()},{k:'brn'+m.id})).join(' ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+brnHTML()}
