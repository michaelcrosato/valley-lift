// Round 591: a wall plaque for the crew member of the season. Once a plaque is up, every season the crew member who did the most work since the last award (jobs count double, then kills) gets their name on it: a boost to mood and loyalty and a line in their history. Ties go to the more loyal. A greedy crew member who also put in the work but lost is jealous, and a hothead who came second sulks. Three wins and the name is painted on for good.
function cmoLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function cmoScore(m){return(m.jobs||0)*2+(m.kills||0)}
function cmoSnap(){const s={};for(const m of cmoLive())s[m.id]=cmoScore(m);return s}
function cmoHang(){if(!CAR||CAR.cmo)return false;if(!canPay(1)){toast(t('cmo.broke'),'bad');return false}CAR.cr-=1;CAR.cmo={snap:cmoSnap(),last:CAR.day||0,wins:{},n:0};return true}
function cmoDay(){const P=CAR&&CAR.cmo;if(!P||(CAR.day||0)-P.last<15)return'none';P.last=CAR.day||0;
  const L=cmoLive().map(m=>({m,s:cmoScore(m)-(P.snap[m.id]!==undefined?P.snap[m.id]:cmoScore(m))})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s||(b.m.loy||0)-(a.m.loy||0));
  P.snap=cmoSnap();if(!L.length){radio('ops','cmo.nobody',{});return'nobody'}
  const w=L[0].m,up=(m,n,k)=>{m[k]=clamp((m[k]||0)+n,0,100)};up(w,5,'mood');up(w,3,'loy');P.wins[w.id]=(P.wins[w.id]||0)+1;P.n++;P.who=w.id;
  w.hist&&w.hist.push({d:CAR.day,k:'hist.crew_season'});radio('ops',P.wins[w.id]===3?'cmo.legend':'cmo.won',{name:mercName(w)});
  for(const x of L.slice(1))if(x.m.trait==='greedy')up(x.m,-2,'mood');if(L[1]&&L[1].m.quirk==='hothead'){up(L[1].m,-1,'mood');radio('m:'+mercName(L[1].m),'cmo.sulk',{})}
  return P.wins[w.id]===3?'legend':'won'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.cmoD===CAR.day)return;if(CAR.cmoD!==undefined)cmoDay();CAR.cmoD=CAR.day}}
function cmoHTML(){if(!CAR||!cmoLive().length)return'';const P=CAR.cmo;if(!P)return'<div class="stat">'+th('cmo.title')+' '+B(th('cmo.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{cmoHang();renderUI()},{k:'cmobuy'})+'</div>';
  const w=P.who&&crewById(P.who);return'<div class="stat">'+(w?th('cmo.last',{name:mercName(w),count:P.wins[w.id]||1}):th('cmo.empty'))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+cmoHTML()}
