// Round 646: catchphrases. Jokers and storytellers each have a saying, and every sixth day crewmates who like them may start using it, which brings them a little closer. Once three people are saying it, it has caught on: its owner is chuffed, but any hothead who isn't saying it is driven up the wall every time they hear it. If one saying gets out of hand you can ask the crew to drop it, which disappoints everyone who used it and its owner most of all.
function cphLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function cphUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function cphUsers(id){return cphLive().filter(m=>m.cph===id)}
function cphDay(rolls){if(!CAR)return'none';const d=CAR.day||0;if(d%6!==3)return'none';const ok=cphLive();if(ok.length<3)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const res={took:[],hit:[]};
  for(const c of ok){if(c.quirk!=='joker'&&c.quirk!=='storyteller')continue;
    for(const m of ok){if(m===c||m.cph||(m.rel[c.id]||0)<20)continue;if(R()>=.5)continue;m.cph=c.id;m.rel[c.id]=clamp((m.rel[c.id]||0)+1,-100,100);c.rel[m.id]=clamp((c.rel[m.id]||0)+1,-100,100);res.took.push(m)}
    const n=ok.filter(m=>m.cph===c.id).length;if(n<3)continue;
    if(!c.cphHit){c.cphHit=1;cphUp(c,2);(c.hist=c.hist||[]).push({d,k:'hist.cph_hit'});radio('ops','cph.hit',{name:mercName(c)});res.hit.push(c)}
    for(const h of ok)if(h!==c&&h.quirk==='hothead'&&h.cph!==c.id){cphUp(h,-1);h.rel[c.id]=clamp((h.rel[c.id]||0)-1,-100,100)}}
  return res}
function cphDrop(id){const us=cphUsers(id);for(const m of us){delete m.cph;cphUp(m,-1)}const c=(CAR&&CAR.crew||[]).find(m=>m.id===id);if(c&&us.length){cphUp(c,-2);delete c.cphHit}return us.length}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.cphD===CAR.day)return;if(CAR.cphD!==undefined)cphDay();CAR.cphD=CAR.day}}
function cphHTML(){if(!CAR)return'';let top=null,tn=1;for(const c of cphLive()){const n=cphUsers(c.id).length;if(n>tn){tn=n;top=c}}if(!top)return'';
  return'<div class="stat">'+th('cph.top',{name:mercName(top),count:tn})+' '+B(th('cph.drop'),()=>{cphDrop(top.id);renderUI()},{k:'cphX'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+cphHTML()}
