// Round 641: pet peeves. Everyone has a habit (whistling, humming, cracking knuckles or chewing loudly) and something that drives them up the wall, which is always someone else's habit. Every fourth day each crewmate stuck with someone who has their pet peeve thinks a little less of them, though a veteran or a pious crewmate lets it go. Two crewmates annoyed by the same thing grumble together and grow closer. You can post one house rule against a habit: nobody is annoyed by it any more, but those who have the habit find holding it in a strain.
const PVP_H=['whistle','hum','knuckle','chew'];
function pvpLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function pvpOf(m){if(m.pvH===undefined){let h=11;for(const ch of String(m.id||''))h=(h*41+ch.charCodeAt(0))%9973;m.pvH=h%4;let p=Math.floor(h/4)%4;if(p===m.pvH)p=(p+1)%4;m.pvP=p}return m}
function pvpSet(i){if(!CAR)return;CAR.pvR=(i===undefined||i===null||i<0)?undefined:i}
function pvpDay(){if(!CAR)return'none';if((CAR.day||0)%4!==2)return'none';const ok=pvpLive().map(pvpOf);if(ok.length<2)return'none';const R=CAR.pvR;const irked=[];
  if(R!==undefined)for(const m of ok)if(m.pvH===R)m.mood=clamp((m.mood||0)-1,0,100);
  for(const m of ok){if(m.pvP===R)continue;const an=ok.find(x=>x!==m&&x.pvH===m.pvP);if(!an)continue;irked.push(m);
    if(m.quirk==='veteran'||m.quirk==='pious')continue;m.rel[an.id]=clamp((m.rel[an.id]||0)-1,-100,100)}
  for(let i=0;i<irked.length;i++)for(let j=i+1;j<irked.length;j++)if(irked[i].pvP===irked[j].pvP)bond([irked[i],irked[j]],1);
  return{irked}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.pvpD===CAR.day)return;if(CAR.pvpD!==undefined)pvpDay();CAR.pvpD=CAR.day}}
function pvpHTML(){if(!CAR)return'';const ok=pvpLive().map(pvpOf);if(ok.length<2)return'';const cnt=[0,0,0,0];for(const m of ok)if(ok.some(x=>x!==m&&x.pvH===m.pvP))cnt[m.pvP]++;
  let top=0;for(let i=1;i<4;i++)if(cnt[i]>cnt[top])top=i;let h='<div class="stat">';
  if(CAR.pvR!==undefined)h+=th('pvp.rule',{habit:t('pvp.h.'+PVP_H[CAR.pvR])})+' '+B(th('pvp.lift'),()=>{pvpSet(-1);renderUI()},{k:'pvpL'});
  else if(cnt[top])h+=th('pvp.worst',{habit:t('pvp.h.'+PVP_H[top]),count:cnt[top]})+' '+B(th('pvp.ban'),()=>{pvpSet(top);renderUI()},{k:'pvpB'});
  else return'';return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+pvpHTML()}
