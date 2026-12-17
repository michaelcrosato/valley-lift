// Foraging: on a quiet day you can send someone into the woods with a basket. Berries are safe. Mushrooms are a feast if the picker knows them and a bad night if not. Sometimes the walk is the whole reward.
const FGR_GAP=3,FGR_BAD=.3;
function fgrLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function fgrWise(m){return m.trait==='sharp'||m.quirk==='cook'||m.quirk==='veteran'}
function fgrReady(){return!!CAR&&!CAR.fgr&&(CAR.day||0)-(CAR.fgrLast??-FGR_GAP)>=FGR_GAP}
function fgrSend(m){if(!fgrReady())return'busy';if(!m||m.st==='dead')return'none';CAR.fgr={id:m.id,d:CAR.day||0};CAR.fgrLast=CAR.day||0;return''}
function fgrBack(roll,roll2){const p=CAR&&CAR.fgr;if(!p||(CAR.day||0)<=p.d)return'';delete CAR.fgr;const m=fgrLive().find(x=>x.id===p.id);if(!m)return'';
  const r=roll===undefined?Math.random():roll,L=fgrLive(),up=(x,n)=>{x.mood=clamp((x.mood||0)+n,0,100)};let out;
  if(r<(m.trait==='swift'?.5:.4)){for(const x of L)up(x,1);out='berries'}
  else if(r<.75){const bad=!fgrWise(m)&&(roll2===undefined?Math.random():roll2)<FGR_BAD;if(bad){for(const x of L)up(x,-1);up(m,-1);out='sick'}else{for(const x of L)up(x,2);out='feast'}}
  else{up(m,m.quirk==='loner'?2:1);out='walk'}
  CAR.fgrLog=CAR.fgrLog||{};CAR.fgrLog[out]=(CAR.fgrLog[out]||0)+1;radio('m:'+mercName(m),'fgr.'+out,{});return out}
function fgrDaily(roll,roll2){return fgrBack(roll,roll2)}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.fgrD===CAR.day)return;if(CAR.fgrD!==undefined)fgrDaily();CAR.fgrD=CAR.day}}
function fgrHTML(){if(!CAR)return'';const L=fgrLive();if(!L.length)return'';const p=CAR.fgr;let s='<div class="stat">'+th('fgr.title')+' ';
  if(p){const m=L.find(x=>x.id===p.id);return m?s+th('fgr.out',{name:mercName(m)})+'</div>':''}
  if(!fgrReady())return'';const pick=L.slice().sort((a,b)=>(fgrWise(b)-fgrWise(a))||((b.trait==='swift')-(a.trait==='swift')))[0];
  return s+B(th('fgr.send',{name:mercName(pick)}),()=>{fgrSend(pick);renderUI()},{k:'fgrgo'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+fgrHTML()}
