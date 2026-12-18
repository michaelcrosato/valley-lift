// Round 614: heart-to-heart talks. When a crew member is really low, they look for the crewmate they trust most and talk it through, at most once every three days. A pious, storytelling or romantic listener helps most. A hothead listener may turn it into an argument, and a loner listener finds it heavy going. A good talk draws the two of them closer.
function cfdLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead'&&m.st!=='leave')}
function cfdDay(roll){if(!CAR)return'none';const d=CAR.day||0;const live=cfdLive();
  const seek=live.filter(m=>(m.mood||0)<35&&(m.cfdT===undefined||d-m.cfdT>=3)).sort((a,b)=>(a.mood||0)-(b.mood||0))[0];if(!seek)return'none';
  const ls=live.filter(m=>m!==seek&&m.st==='ok').sort((a,b)=>(seek.rel[b.id]||0)-(seek.rel[a.id]||0))[0];if(!ls)return'none';seek.cfdT=d;
  const r=roll==null?Math.random():roll;
  if(ls.quirk==='hothead'&&r<.3){seek.mood=clamp((seek.mood||0)-2,0,100);ls.mood=clamp((ls.mood||0)-2,0,100);seek.rel[ls.id]=clamp((seek.rel[ls.id]||0)-3,-100,100);ls.rel[seek.id]=clamp((ls.rel[seek.id]||0)-3,-100,100);
    radio('m:'+mercName(seek),'cfd.argued',{name:mercName(ls)});return'argued'}
  const good=ls.quirk==='pious'||ls.quirk==='storyteller'||ls.quirk==='romantic';seek.mood=clamp((seek.mood||0)+(good?4:2),0,100);bond([seek,ls],3);
  if(ls.quirk==='loner')ls.mood=clamp((ls.mood||0)-1,0,100);CAR.cfdN=(CAR.cfdN||0)+1;
  radio('m:'+mercName(seek),good?'cfd.helped':'cfd.talked',{name:mercName(ls)});return good?'helped':'talked'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.cfdD===CAR.day)return;if(CAR.cfdD!==undefined)cfdDay();CAR.cfdD=CAR.day}}
