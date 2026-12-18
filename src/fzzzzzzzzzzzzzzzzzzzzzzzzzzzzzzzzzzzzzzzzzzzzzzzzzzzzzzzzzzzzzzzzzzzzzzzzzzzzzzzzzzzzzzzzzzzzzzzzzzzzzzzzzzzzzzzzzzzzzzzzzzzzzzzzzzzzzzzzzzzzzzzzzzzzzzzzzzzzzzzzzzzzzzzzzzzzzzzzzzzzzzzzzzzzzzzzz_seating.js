// Round 616: the seating plan. Once a week the crew eat together at one long table, and you choose how they sit. Seating friends together is easy and pleasant. Mixing it up puts people who don't get on side by side: most of the time they warm to each other a bit, a pious soul or a storyteller at the pair makes that likelier, and a hothead may start a row instead.
function sitLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function sitRel(a,b){return((a.rel&&a.rel[b.id]||0)+(b.rel&&b.rel[a.id]||0))/2}
function sitAdd(a,b,n){a.rel[b.id]=clamp((a.rel[b.id]||0)+n,-100,100);b.rel[a.id]=clamp((b.rel[a.id]||0)+n,-100,100)}
function sitSet(v){if(!CAR||!['friends','mix'].includes(v))return false;CAR.sitP=v;return true}
function sitPairs(list,mix){const left=list.slice(),out=[];while(left.length>1){const a=left.shift();let bi=0;
    for(let i=1;i<left.length;i++){const r=sitRel(a,left[i]),rb=sitRel(a,left[bi]);if(mix?r<rb:r>rb)bi=i}out.push([a,left.splice(bi,1)[0]])}return out}
function sitDay(rolls){if(!CAR)return'none';const d=CAR.day||0;if(d%7!==5||CAR.sitLast===d)return'none';const ok=sitLive();if(ok.length<4)return'none';
  CAR.sitLast=d;const mix=(CAR.sitP||'friends')==='mix';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const res={warm:0,row:0,easy:0};
  for(const [a,b] of sitPairs(ok,mix)){const r=sitRel(a,b);
    if(!mix){a.mood=clamp((a.mood||0)+1,0,100);b.mood=clamp((b.mood||0)+1,0,100);sitAdd(a,b,1);res.easy++;continue}
    if(r>=0){sitAdd(a,b,2);res.easy++;continue}
    const x=R(),hot=a.quirk==='hothead'||b.quirk==='hothead',calm=[a,b].some(m=>m.quirk==='pious'||m.quirk==='storyteller');
    if(hot&&x<.3){sitAdd(a,b,-3);a.mood=clamp((a.mood||0)-1,0,100);b.mood=clamp((b.mood||0)-1,0,100);res.row++;radio('m:'+mercName(a.quirk==='hothead'?a:b),'sit.row',{})}
    else if(x<(calm?.8:.6)){sitAdd(a,b,4);a.mood=clamp((a.mood||0)+1,0,100);b.mood=clamp((b.mood||0)+1,0,100);res.warm++;if(r<=-20)radio('m:'+mercName(a),'sit.thaw',{})}}
  CAR.sitN=(CAR.sitN||0)+1;return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.sitD===CAR.day)return;if(CAR.sitD!==undefined)sitDay();CAR.sitD=CAR.day}}
function sitHTML(){if(!CAR||sitLive().length<4)return'';const v=CAR.sitP||'friends',o=v==='mix'?'friends':'mix';
  return'<div class="stat">'+th('sit.now_'+v)+' '+B(th('sit.set_'+o),()=>{sitSet(o);renderUI()},{k:'sit'+o})+(CAR.sitN?' '+th('sit.held',{count:CAR.sitN}):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+sitHTML()}
