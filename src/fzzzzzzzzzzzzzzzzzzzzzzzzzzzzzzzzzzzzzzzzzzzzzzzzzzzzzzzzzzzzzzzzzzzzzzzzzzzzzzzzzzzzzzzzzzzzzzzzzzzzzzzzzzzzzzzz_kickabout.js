// Kickabout: the crew against the village lads on the dusty field by the well. Nobody keeps score. Everybody keeps score.
const KCK_GAP=10;
function kckLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function kckOdds(live){let s=0;for(const m of live)s+=(m.trait==='swift'?2:(m.trait==='tough'?1:.5))+((m.age||30)<30?.5:0);return clamp(.25+.05*s,.1,.85)}
function kckMatch(roll,rHurt,pick){if(!CAR)return'none';const live=kckLive();if(live.length<4)return'few';if(CAR.kckDay!==undefined&&(CAR.day||0)-CAR.kckDay<KCK_GAP)return'soon';
  const win=(roll===undefined?Math.random():roll)<kckOdds(live);for(const m of live)m.mood=clamp((m.mood||0)+(win?2:(m.quirk==='hothead'?-1:1)),0,100);
  let hurt=null;if((rHurt===undefined?Math.random():rHurt)<.08){hurt=live[(pick===undefined?Math.random()*live.length:pick)|0]||live[0];hurt.mood=clamp((hurt.mood||0)-2,0,100);radio('m:'+mercName(hurt),'crew.kck_hurt',{})}
  CAR.kckDay=CAR.day||0;CAR.kckW=(CAR.kckW||0)+(win?1:0);CAR.kckL=(CAR.kckL||0)+(win?0:1);radio('ops',win?'ops.kck_win':'ops.kck_loss',{});saveCareer&&saveCareer();return{win,hurt:hurt&&hurt.id}}
function kckHTML(){if(!CAR)return'';const live=kckLive();if(live.length<4)return'';let h='<div class="stat">'+th('kck.title')+' '+chip(t('kck.record',{w:CAR.kckW||0,l:CAR.kckL||0}),'#cb8');
  if(CAR.kckDay===undefined||(CAR.day||0)-CAR.kckDay>=KCK_GAP)h+=' '+B(th('kck.play'),()=>{kckMatch();renderUI()},{k:'kckp'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+kckHTML()}
