// Round 678: morale officer. You can name one crewmate as the camp's morale officer. Every few days they look after whoever is lowest: a joker, storyteller, romantic or cook is a natural at it, anyone else does their honest best, and a loner finds the job a drain. The person they help warms to them. Anyone else who has been on the crew longer may feel passed over when you first pick someone.
const MRO_GOOD=['joker','storyteller','romantic','cook'];
function mroUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function mroWho(){if(!CAR||!CAR.mro)return null;const m=bnkAll().find(x=>x.id===CAR.mro);if(!m||m.st!=='ok'){if(!m)CAR.mro=null;return null}return m}
function mroPick(m){if(!CAR||!m||m.st!=='ok'||CAR.mro===m.id)return false;CAR.mro=m.id;mroUp(m,2);
  for(const o of bnkAll())if(o!==m&&(o.jobs||0)>(m.jobs||0)&&o.trait!=='cheap'){mroUp(o,-1);o.rel[m.id]=clamp((o.rel[m.id]||0)-1,-100,100)}
  radio('m:'+mercName(m),'mro.named',{});return true}
function mroDay(){if(!CAR)return'none';if((CAR.day||0)%3!==2)return'none';const o=mroWho();if(!o)return'none';
  const low=bnkAll().filter(m=>m!==o).sort((a,b)=>(a.mood||0)-(b.mood||0))[0];if(!low||(low.mood||0)>=60)return'idle';
  const good=MRO_GOOD.includes(o.quirk);mroUp(low,good?3:1);low.rel[o.id]=clamp((low.rel[o.id]||0)+1,-100,100);if(o.quirk==='loner')mroUp(o,-1);
  CAR.mroN=(CAR.mroN||0)+1;return good?'good':'ok'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.mroD===CAR.day)return;if(CAR.mroD!==undefined)mroDay();CAR.mroD=CAR.day}}
function mroHTML(){if(!CAR)return'';const L=bnkAll().filter(m=>m.st==='ok');if(L.length<2)return'';const o=mroWho();
  let h=o?th('mro.now',{name:mercName(o)}):th('mro.none');h+=' '+L.filter(m=>m!==o).slice(0,4).map(m=>B(th('mro.pick',{name:mercName(m)}),()=>{mroPick(m);renderUI()},{k:'mro'+m.id})).join(' ');
  return'<div class="stat">'+h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+mroHTML()}
