// Round 642: the crew's spokesperson. You pick the sergeant, but the crew pick their own voice. On the fifteenth day of every month they quietly settle on whoever they like best (summed over what everyone else thinks of them). The one chosen is chuffed; whoever lost the post is put out. Every tenth day the spokesperson speaks up for the unhappiest crewmate, who feels heard and warms to them. If the crew's voice is not your sergeant, the sergeant feels the snub at each election.
function spkLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function spkOf(){return CAR&&CAR.spkId?spkLive().find(m=>m.id===CAR.spkId)||null:null}
function spkScore(m,ok){let s=0;for(const o of ok)if(o!==m)s+=(o.rel[m.id]||0);return s}
function spkElect(){const ok=spkLive();if(ok.length<3)return null;let best=ok[0];for(const m of ok)if(spkScore(m,ok)>spkScore(best,ok))best=m;
  const old=spkOf();if(old!==best){best.mood=clamp((best.mood||0)+3,0,100);if(old)old.mood=clamp((old.mood||0)-1,0,100);CAR.spkId=best.id;radio('m:'+mercName(best),'spk.new',{})}
  const sg=CAR.ncId?ok.find(m=>m.id===CAR.ncId):null;if(sg&&sg!==best)sg.mood=clamp((sg.mood||0)-1,0,100);return best}
function spkSpeak(){const s=spkOf();if(!s)return null;const ok=spkLive().filter(m=>m!==s);if(!ok.length)return null;const low=ok.slice().sort((a,b)=>(a.mood||0)-(b.mood||0))[0];
  low.mood=clamp((low.mood||0)+1,0,100);low.rel[s.id]=clamp((low.rel[s.id]||0)+2,-100,100);return low}
function spkDay(){if(!CAR)return'none';const d=CAR.day||0;if(d%30===15)return{elect:spkElect()};if(d%10===5)return{spoke:spkSpeak()};return'none'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.spkD===CAR.day)return;if(CAR.spkD!==undefined)spkDay();CAR.spkD=CAR.day}}
function spkHTML(){const s=spkOf();return s?'<div class="stat">'+th('spk.is',{name:mercName(s)})+'</div>':''}
{const cr=TAB.crew;TAB.crew=()=>cr()+spkHTML()}
