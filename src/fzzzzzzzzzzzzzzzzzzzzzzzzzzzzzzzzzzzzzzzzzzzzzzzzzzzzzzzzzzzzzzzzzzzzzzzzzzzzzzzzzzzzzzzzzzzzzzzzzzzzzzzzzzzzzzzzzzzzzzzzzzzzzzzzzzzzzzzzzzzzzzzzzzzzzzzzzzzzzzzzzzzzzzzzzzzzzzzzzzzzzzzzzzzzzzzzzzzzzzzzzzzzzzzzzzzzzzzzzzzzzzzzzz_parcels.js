// Round 649: care parcels from home. Every tenth day the post may bring a parcel for some of the crew, likelier for the homesick, who light up the most. Whoever gets one shares the biscuits with their best friend, unless they're greedy. A homesick crewmate who hasn't had a parcel in a month feels forgotten. You can send a parcel of valley treats to the homesick crewmate who's waited longest.
function pkgLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function pkgUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function pkgWait(){const d=CAR&&CAR.day||0;return pkgLive().filter(m=>m.quirk==='homesick').sort((a,b)=>(a.pkgL===undefined?d:a.pkgL)-(b.pkgL===undefined?d:b.pkgL))[0]||null}
function pkgSend(){if(!CAR)return false;const m=pkgWait();if(!m)return false;if(!canPay(1)){toast(t('pkg.broke'),'bad');return false}CAR.cr-=1;m.pkgL=CAR.day||0;pkgUp(m,3);return m}
function pkgDay(rolls){if(!CAR)return'none';const d=CAR.day||0;const ok=pkgLive();for(const m of ok)if(m.pkgL===undefined)m.pkgL=d;if(d%10!==7)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const res={got:[],missed:[]};
  for(const m of ok){const hs=m.quirk==='homesick';if(R()<(hs?.5:.3)){m.pkgL=d;pkgUp(m,hs?3:2);res.got.push(m);if(m.trait==='greedy')continue;
      let f=null,fv=19;for(const o of ok)if(o!==m&&(m.rel[o.id]||0)>fv){fv=m.rel[o.id];f=o}if(f){pkgUp(f,1);f.rel[m.id]=clamp((f.rel[m.id]||0)+2,-100,100)}}
    else if(hs&&d-m.pkgL>=30){pkgUp(m,-2);res.missed.push(m);radio('m:'+mercName(m),'pkg.none',{})}}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.pkgD===CAR.day)return;if(CAR.pkgD!==undefined)pkgDay();CAR.pkgD=CAR.day}}
function pkgHTML(){if(!CAR)return'';const m=pkgWait();if(!m)return'';const n=Math.max(0,(CAR.day||0)-(m.pkgL===undefined?(CAR.day||0):m.pkgL));
  return'<div class="stat">'+th('pkg.wait',{name:mercName(m),count:n})+' '+B(th('pkg.send')+' '+t('ui.cr',{cr:nf(1)}),()=>{pkgSend();renderUI()},{k:'pkgS'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+pkgHTML()}
