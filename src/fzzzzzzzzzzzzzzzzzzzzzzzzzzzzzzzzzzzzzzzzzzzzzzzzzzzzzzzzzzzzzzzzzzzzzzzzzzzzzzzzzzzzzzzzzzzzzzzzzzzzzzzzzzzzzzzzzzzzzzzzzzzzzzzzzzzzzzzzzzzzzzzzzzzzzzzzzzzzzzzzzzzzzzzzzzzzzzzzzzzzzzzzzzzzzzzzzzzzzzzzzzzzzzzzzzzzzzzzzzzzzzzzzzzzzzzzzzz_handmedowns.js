// Round 658: hand-me-downs. Once a week the most experienced crewmate passes their old kit (a worn jacket, a good knife, a dog-eared map) to the greenest hand on the crew. The newcomer is chuffed and looks up to the giver from then on. A greedy old hand sells it to them instead, which earns a little and costs some goodwill. You can buy fresh kit for the greenest crewmate yourself.
function hmdLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function hmdUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function hmdGreen(){return hmdLive().slice().sort((a,b)=>((a.lvl||1)-(b.lvl||1))||((a.jobs||0)-(b.jobs||0)))[0]||null}
function hmdKit(){if(!CAR)return false;const g=hmdGreen();if(!g)return false;if(!canPay(1)){toast(t('hmd.broke'),'bad');return false}CAR.cr-=1;hmdUp(g,2);return g}
function hmdDay(){if(!CAR)return'none';if((CAR.day||0)%7!==5)return'none';const L=hmdLive();
  const giver=L.slice().sort((a,b)=>((b.lvl||1)-(a.lvl||1))||((b.jobs||0)-(a.jobs||0)))[0];if(!giver||(giver.lvl||1)<3)return'none';
  const to=L.filter(m=>m!==giver&&(m.lvl||1)<=(giver.lvl||1)-2).sort((a,b)=>((a.lvl||1)-(b.lvl||1))||((a.jobs||0)-(b.jobs||0)))[0];if(!to)return'none';
  if(giver.trait==='greedy'){hmdUp(giver,1);to.rel[giver.id]=clamp((to.rel[giver.id]||0)-1,-100,100);return{kind:'sold',giver,to}}
  hmdUp(to,2);hmdUp(giver,1);to.rel[giver.id]=clamp((to.rel[giver.id]||0)+3,-100,100);(to.hist=to.hist||[]).push({d:CAR.day||0,k:'hist.hmd_got',v:{name:mercName(giver)}});CAR.hmdN=(CAR.hmdN||0)+1;
  radio('m:'+mercName(giver),'hmd.give',{name:mercName(to)});return{kind:'gift',giver,to}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.hmdD===CAR.day)return;if(CAR.hmdD!==undefined)hmdDay();CAR.hmdD=CAR.day}}
function hmdHTML(){if(!CAR)return'';const g=hmdGreen();if(!g)return'';return'<div class="stat">'+(CAR.hmdN?th('hmd.n',{count:CAR.hmdN})+' ':'')+B(th('hmd.buy',{name:mercName(g)})+' '+t('ui.cr',{cr:nf(1)}),()=>{hmdKit();renderUI()},{k:'hmdK'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+hmdHTML()}
