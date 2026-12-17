// Night watch: someone sits up by the hangar door with a flask and a flashlight. Loners don't mind it. Everyone else yawns all day. Leave the door unwatched and the odd thing walks off.
const NWT_THEFT=.12,NWT_LOSS=6;
function nwtLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function nwtWho(){return CAR&&CAR.nwt!==undefined?nwtLive().find(m=>m.id===CAR.nwt)||null:null}
function nwtSet(id){if(!CAR)return'none';if(id===null){delete CAR.nwt;return''}const m=nwtLive().find(x=>x.id===id);if(!m)return'none';CAR.nwt=id;return''}
function nwtFair(){const L=nwtLive();if(!L.length)return null;const m=L.slice().sort((a,b)=>(a.nwN||0)-(b.nwN||0)||String(a.id).localeCompare(String(b.id)))[0];CAR.nwt=m.id;return m.id}
function nwtNight(roll){if(!CAR||!nwtLive().length)return'';if(CAR.nwtAuto===undefined){CAR.nwtAuto=true;if(!nwtWho())nwtFair()}const w=nwtWho();
  if(!w){delete CAR.nwt;if((roll===undefined?Math.random():roll)<NWT_THEFT){const n=Math.min(NWT_LOSS,CAR.cr||0);CAR.cr=(CAR.cr||0)-n;CAR.nwtLost=(CAR.nwtLost||0)+n;radio('pilot','pilot.nwt_theft',{cr:t('ui.cr',{cr:nf(n)})});return'theft'}return''}
  w.nwN=(w.nwN||0)+1;const v=w.quirk==='loner'?1:(w.quirk==='veteran'?0:-1);if(v)w.mood=clamp((w.mood||0)+v,0,100);if(CAR.nwtAuto)nwtFair();return'watched'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.nwtD===CAR.day)return;if(CAR.nwtD!==undefined)nwtNight();CAR.nwtD=CAR.day}}
function nwtHTML(){if(!CAR||!nwtLive().length)return'';const w=nwtWho();
  return'<div class="stat">'+th('nwt.title')+' '+(w?th('nwt.on',{name:mercName(w)}):th('nwt.none'))+' '+B(th('nwt.fair'),()=>{nwtFair();renderUI()},{k:'nwtf'})+' '+B(th(CAR.nwtAuto?'nwt.auto_on':'nwt.auto_off'),()=>{CAR.nwtAuto=!CAR.nwtAuto;if(CAR.nwtAuto&&!nwtWho())nwtFair();renderUI()},{k:'nwta'})+(w?' '+B(th('nwt.off'),()=>{nwtSet(null);CAR.nwtAuto=false;renderUI()},{k:'nwto'}):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+nwtHTML()}
// Round 524: prowlers. Even with someone on the door, now and then someone tries the latch. A sharp or tough watcher catches them and gets the cash back; a hothead chases them into the dark; anyone else nods off.
const NWT_PROWL=.12,NWT_DOZE=3;
function nwtProwl(w,roll){if(!w||(roll===undefined?Math.random():roll)>=NWT_PROWL)return'';
  if(w.trait==='sharp'||w.trait==='tough'||w.trait==='swift'||w.quirk==='veteran'){const back=Math.min(NWT_LOSS,CAR.nwtLost||0);CAR.cr=(CAR.cr||0)+back;CAR.nwtLost=(CAR.nwtLost||0)-back;w.mood=clamp((w.mood||0)+2,0,100);w.loy=clamp((w.loy||0)+1,0,100);w.nwtCaught=(w.nwtCaught||0)+1;radio('m:'+mercName(w),'crew.nwt_caught',{cr:t('ui.cr',{cr:nf(back)})});return'caught'}
  if(w.quirk==='hothead'){w.mood=clamp((w.mood||0)-1,0,100);radio('m:'+mercName(w),'crew.nwt_chase',{});return'chase'}
  const n=Math.min(NWT_DOZE,CAR.cr||0);CAR.cr=(CAR.cr||0)-n;CAR.nwtLost=(CAR.nwtLost||0)+n;radio('m:'+mercName(w),'crew.nwt_doze',{});return'doze'}
{const on=nwtNight;nwtNight=function(roll,roll2){const w=CAR?nwtWho():null;const r=on(roll);CAR&&(CAR.nwtLastProwl=r==='watched'&&w?nwtProwl(w,roll2):'');return r}}
