// Chores: someone has to sweep the hangar and scrub the pots. How the work is shared changes the mood.
const DUT_MODES=['fair','new','hire'],DUT_HIRE=4;
function dutLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function dutMode(){return(CAR&&DUT_MODES.includes(CAR.dutMode))?CAR.dutMode:'fair'}
function dutWho(){const live=dutLive();if(!live.length)return null;if(dutMode()==='new')return live[live.length-1];return live[(CAR.day||0)%live.length]}
function dutSet(k){if(!CAR||!DUT_MODES.includes(k))return'none';if(dutMode()===k)return'same';CAR.dutMode=k;if(k==='new'){const n=dutWho();if(n&&n.quirk==='hothead')radio('m:'+mercName(n),'crew.dut_new',{})}saveCareer&&saveCareer();return''}
function dutDaily(rG,pick){if(!CAR)return null;const live=dutLive();if(!live.length)return null;let mode=dutMode();
  if(mode==='hire'){if((CAR.cr||0)>=DUT_HIRE){CAR.cr-=DUT_HIRE;CAR.dutHired=(CAR.dutHired||0)+1;let tidy=false;
      if(CAR.dutHired%7===0){tidy=true;for(const m of live)m.mood=clamp((m.mood||0)+1,0,100);radio('ops','ops.dut_tidy',{})}return{mode,who:null,tidy}}mode='fair';CAR.dutHired=0}
  let w=dutWho();if(!w)return null;let d=0,bet=null;
  if(w.quirk==='gambler'&&live.length>1&&(rG===undefined?Math.random():rG)<.3){const o=live.filter(m=>m!==w);const x=o[(pick===undefined?Math.random()*o.length:pick)|0]||o[0];bet=w.id;radio('m:'+mercName(x),'crew.dut_bet',{name:mercName(w)});w=x}
  if(w.quirk==='cook'&&mode==='fair'&&!bet){for(const m of live)if(m!==w)m.mood=clamp((m.mood||0)+1,0,100)}if(w.quirk!=='cook')d=(mode==='new'?(w.quirk==='hothead'?2:1):1);
  if(mode==='new'){const nw=live[live.length-1];if(CAR.dutLast&&CAR.dutLast!==nw.id){const old=live.find(m=>m.id===CAR.dutLast);if(old){old.mood=clamp((old.mood||0)+3,0,100);old.dutN=0;radio('m:'+mercName(old),'crew.dut_free',{name:mercName(nw)})}}
    CAR.dutLast=nw.id;if(!bet){nw.dutN=(nw.dutN||0)+1;if(nw.dutN%5===0)nw.loy=clamp((nw.loy||0)-1,0,100)}}else CAR.dutLast=undefined;
  if(mode==='new'&&live.length>2&&(CAR.day||0)%5===0)for(const m of live)if(m!==w&&m.quirk==='pious')m.mood=clamp((m.mood||0)-1,0,100);
  w.mood=clamp((w.mood||0)-d,0,100);return{mode,who:w.id,d,bet}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.dutD===CAR.day)return;if(CAR.dutD!==undefined)dutDaily();CAR.dutD=CAR.day}}
function dutHTML(){if(!CAR)return'';const live=dutLive();if(live.length<2)return'';const m=dutMode(),w=dutWho();
  let h='<div class="stat">'+th('dut.title')+' '+chip(t('dut.m.'+m),'#bb9')+' '+(m==='hire'?chip(t('dut.hired',{cost:t('ui.cr',{cr:nf(DUT_HIRE)})}),'#9b9'):chip(t('dut.today',{name:mercName(w)}),'#aac'));
  for(const k of DUT_MODES)if(k!==m)h+=' '+B(th('dut.set.'+k,{cost:t('ui.cr',{cr:nf(DUT_HIRE)})}),()=>{dutSet(k);renderUI()},{k:'dut_'+k});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+dutHTML()}
