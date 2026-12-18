// Round 671: things going missing. Every sixth day, if someone greedy or a gambler is on the crew, a crewmate's belongings may vanish. The one who lost it blames whoever they like least, who may not be the one who took it. Look into it and the truth comes out: the real culprit hands it back, and anyone wrongly suspected gets an apology. Leave it a week and the matter goes cold, and someone wrongly suspected holds a grudge.
function lsfUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function lsfRel(a,b,n){a.rel[b.id]=clamp((a.rel[b.id]||0)+n,-100,100)}
function lsfCase(){const c=CAR&&CAR.lsf;if(!c)return null;const by=new Map(bnkAll().map(m=>[m.id,m]));const x={by:by.get(c.by),from:by.get(c.from),sus:by.get(c.sus),d:c.d};if(!x.by||!x.from||!x.sus){CAR.lsf=null;return null}return x}
function lsfLook(){const c=lsfCase();if(!c)return null;const right=c.sus===c.by;
  lsfUp(c.from,2);lsfRel(c.from,c.by,-3);lsfUp(c.by,-2);
  if(!right){lsfRel(c.from,c.sus,4);lsfRel(c.sus,c.from,1)}
  CAR.lsf=null;CAR.lsfN=(CAR.lsfN||0)+1;radio('ops','lsf.found',{a:mercName(c.from),b:mercName(c.by)});return right?'right':'wrong'}
function lsfDay(rolls){if(!CAR)return'none';const d=CAR.day||0;let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const c=lsfCase();if(c){if(d-c.d<7)return'open';if(c.sus!==c.by){lsfUp(c.sus,-2);lsfRel(c.sus,c.from,-3);c.sus.hist=c.sus.hist||[];c.sus.hist.push({d,k:'hist.lsf_blamed',v:{name:mercName(c.from)}})}
    CAR.lsf=null;radio('m:'+mercName(c.from),'lsf.cold',{});return'cold'}
  if(d%6!==4)return'none';const L=bnkAll();if(L.length<3)return'none';const takers=L.filter(m=>m.trait==='greedy'||m.quirk==='gambler');if(!takers.length||R()>=.4)return'none';
  const by=takers[Math.floor(R()*takers.length)%takers.length];const vs=L.filter(m=>m!==by);const from=vs[Math.floor(R()*vs.length)%vs.length];
  const sus=L.filter(m=>m!==from).sort((x,y)=>(from.rel[x.id]||0)-(from.rel[y.id]||0))[0];
  CAR.lsf={by:by.id,from:from.id,sus:sus.id,d};lsfUp(from,-2);lsfRel(from,sus,-3);radio('m:'+mercName(from),'lsf.gone',{name:mercName(sus)});return'start'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.lsfD===CAR.day)return;if(CAR.lsfD!==undefined)lsfDay();CAR.lsfD=CAR.day}}
function lsfHTML(){const c=lsfCase();if(!c)return'';return'<div class="stat">'+th('lsf.open',{a:mercName(c.from),b:mercName(c.sus)})+' '+B(th('lsf.look'),()=>{lsfLook();renderUI()},{k:'lsfB'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+lsfHTML()}
