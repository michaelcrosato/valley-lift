// Round 655: time heals. Every tenth day old grievances between crewmates soften a little on their own. A pious crewmate lets go fastest. A hothead never forgets: their grudges stay exactly where they were until something actually mends them. Good feelings don't fade this way, only bad ones.
function grdLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function grdHeld(){const ok=grdLive();return ok.filter(m=>ok.some(o=>o!==m&&(m.rel[o.id]||0)<0))}
function grdDay(){if(!CAR)return'none';if((CAR.day||0)%10!==9)return'none';const ok=grdLive();let n=0;
  for(const m of ok){if(m.quirk==='hothead')continue;const st=m.quirk==='pious'?3:1;for(const o of ok){if(o===m)continue;const v=m.rel[o.id]||0;if(v<0){m.rel[o.id]=Math.min(0,v+st);n++}}}
  return{softened:n}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.grdD===CAR.day)return;if(CAR.grdD!==undefined)grdDay();CAR.grdD=CAR.day}}
function grdHTML(){if(!CAR)return'';const h=grdHeld();if(!h.length)return'';const hot=h.filter(m=>m.quirk==='hothead').length;
  return'<div class="stat">'+th('grd.n',{count:h.length})+(hot?' '+th('grd.hot',{count:hot}):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+grdHTML()}
