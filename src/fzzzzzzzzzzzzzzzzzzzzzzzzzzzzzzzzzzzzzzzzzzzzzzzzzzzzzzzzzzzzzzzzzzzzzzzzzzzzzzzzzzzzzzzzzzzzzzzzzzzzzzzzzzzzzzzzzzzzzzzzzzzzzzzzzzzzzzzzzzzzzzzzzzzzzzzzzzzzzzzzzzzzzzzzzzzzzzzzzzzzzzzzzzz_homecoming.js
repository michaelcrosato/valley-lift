// Round 610: homecomings. When a crew member comes back from leave, the crew notice. Friends are glad to see them, and a storyteller coming home keeps everyone up late with stories. Anyone they quarrelled with is less pleased. A cook coming home brings back food for everyone.
function rtnLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function rtnWelcome(m){const others=rtnLive().filter(x=>x!==m&&x.st!=='leave');let glad=0,cold=0;
  for(const o of others){const r=o.rel[m.id]||0;if(r>=20){o.mood=clamp((o.mood||0)+2,0,100);glad++}else if(r<=-20){o.mood=clamp((o.mood||0)-1,0,100);cold++}}
  if(m.quirk==='storyteller'){for(const o of others)o.mood=clamp((o.mood||0)+1,0,100);bond([m,...others],1)}
  if(m.quirk==='cook')for(const o of others)o.mood=clamp((o.mood||0)+1,0,100);
  CAR.rtnN=(CAR.rtnN||0)+1;radio('m:'+mercName(m),m.quirk==='storyteller'?'rtn.stories':glad?'rtn.glad':'rtn.quiet',{count:glad});return{glad,cold}}
function rtnDay(){if(!CAR)return 0;let n=0;for(const m of rtnLive()){const was=m.rtnSt;m.rtnSt=m.st;if(was==='leave'&&m.st==='ok'){rtnWelcome(m);n++}}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.rtnD===CAR.day)return;rtnDay();CAR.rtnD=CAR.day}}
