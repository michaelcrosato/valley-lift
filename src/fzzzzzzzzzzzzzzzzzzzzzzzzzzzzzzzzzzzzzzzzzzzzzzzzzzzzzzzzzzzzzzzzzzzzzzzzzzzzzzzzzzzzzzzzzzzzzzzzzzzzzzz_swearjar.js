// ---------------------------------------------------------------- the swear jar: an old tin on the shelf. Every bad word costs a coin from your own pocket. Hotheads keep it fed. When it is full, the crew buys a treat for everyone, unless the pilot gets to it first
const JAR_FULL=20,JAR_RAID=5;
function jarLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function jarSwear(m){return m.quirk==='hothead'?.5:m.quirk==='veteran'?.2:.08}
function jarDaily(R){if(!CAR)return 0;const live=jarLive();let n=0;live.forEach((m,i)=>{if((R===undefined?Math.random():R[i%R.length])<jarSwear(m))n++});
  CAR.jar=(CAR.jar||0)+n;if(CAR.jar>=JAR_FULL){CAR.jar-=JAR_FULL;for(const m of live)m.mood=clamp((m.mood||0)+2,0,100);radio('ops','ops.jar_treat',{})}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.jarD===CAR.day)return;if(CAR.jarD!==undefined)jarDaily();CAR.jarD=CAR.day}}
function jarRaid(){if(!CAR)return'none';const c=CAR.jar||0;if(c<JAR_RAID)return'few';CAR.jar=0;money(c,'jar');for(const m of jarLive()){m.mood=clamp((m.mood||0)-1,0,100);m.loy=clamp((m.loy||0)-1,0,100)}
  radio('ops','ops.jar_raid',{});saveCareer&&saveCareer();return''}
function jarHTML(){if(!CAR||!jarLive().length)return'';const c=CAR.jar||0;let h='<div class="stat">'+th('jar.title')+' '+chip(nf(c)+' / '+nf(JAR_FULL)+' '+t('ui.cr'),'#ca7');
  if(c>=JAR_RAID)h+=' '+B(th('jar.raid'),()=>{if(jarRaid())toast(t('jar.err_few'),'bad');renderUI()},{k:'jarr'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+jarHTML()}
