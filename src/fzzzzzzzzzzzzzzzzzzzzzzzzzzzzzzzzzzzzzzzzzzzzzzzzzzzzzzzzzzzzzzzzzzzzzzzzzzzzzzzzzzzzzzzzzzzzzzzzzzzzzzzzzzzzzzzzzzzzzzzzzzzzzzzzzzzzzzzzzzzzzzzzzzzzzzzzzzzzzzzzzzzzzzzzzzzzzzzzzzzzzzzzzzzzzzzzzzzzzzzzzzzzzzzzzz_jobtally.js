// Round 633: the weekly job tally. Chalk the crew's job counts on the hangar wall and every seventh day there's a winner. Whoever flew the most jobs that week gets bragging rights (a gambler or hothead loves winning even more). Whoever flew the fewest, among those who flew at all this week, takes it hard if they're a gambler or hothead, and a veteran in the crew takes them aside with a few tips. Loners don't care about the wall either way. Rub it off and nobody competes.
function jbdLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function jbdSet(on){if(!CAR)return;CAR.jbd=!!on;for(const m of jbdLive())m.jbdS=m.jobs||0}
function jbdWeek(m){return(m.jobs||0)-(m.jbdS===undefined?(m.jobs||0):m.jbdS)}
function jbdDay(){if(!CAR||!CAR.jbd)return'none';if((CAR.day||0)%7)return'none';const ok=jbdLive().filter(m=>m.quirk!=='loner');let res='quiet';
  if(ok.length>=2){const s=ok.slice().sort((a,b)=>jbdWeek(b)-jbdWeek(a));const top=s[0],low=s[s.length-1];
    if(jbdWeek(top)>jbdWeek(low)){const keen=m=>m.quirk==='gambler'||m.quirk==='hothead';top.mood=clamp((top.mood||0)+(keen(top)?3:2),0,100);top.jbdW=(top.jbdW||0)+1;
      if(keen(low))low.mood=clamp((low.mood||0)-1,0,100);const vet=jbdLive().find(m=>m.quirk==='veteran'&&m!==low);
      if(vet){low.mood=clamp((low.mood||0)+1,0,100);low.rel[vet.id]=clamp((low.rel[vet.id]||0)+2,-100,100)}
      radio('m:'+mercName(top),'jbd.win',{count:jbdWeek(top)});res={top,low,vet}}}
  for(const m of jbdLive())m.jbdS=m.jobs||0;return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.jbdD===CAR.day)return;if(CAR.jbdD!==undefined)jbdDay();CAR.jbdD=CAR.day}}
function jbdHTML(){if(!CAR)return'';const ok=jbdLive();if(ok.length<2)return'';
  return'<div class="stat">'+th(CAR.jbd?'jbd.on':'jbd.off')+' '+B(th(CAR.jbd?'jbd.wipe':'jbd.chalk'),()=>{jbdSet(!CAR.jbd);renderUI()},{k:'jbdT'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+jbdHTML()}
