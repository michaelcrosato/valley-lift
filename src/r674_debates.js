// Round 674: supper-table debates. Every eighth day the crew pick a silly question and argue it out over supper. Everyone takes a side, and people on the same side grow a little closer. A hothead gets cross with the other side, unless a veteran is there to keep it friendly. The side with the sharper arguments wins and is pleased about it. You can cast the deciding vote yourself, and the side you back likes you for it.
const DBT_TOPICS=6;
function dbtUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function dbtRel(a,b,n){a.rel[b.id]=clamp((a.rel[b.id]||0)+n,-100,100)}
function dbtDay(rolls){if(!CAR)return'none';const d=CAR.day||0;if(d%8!==2)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const L=bnkAll().filter(m=>m.st==='ok');if(L.length<3)return'none';
  const sides=[[],[]];for(const m of L)sides[R()<.5?0:1].push(m);if(!sides[0].length||!sides[1].length)return'none';
  for(const s of sides)for(const a of s)for(const b of s)if(a!==b)dbtRel(a,b,1);
  const calm=L.some(m=>m.quirk==='veteran');if(!calm)for(const [s,o] of [[sides[0],sides[1]],[sides[1],sides[0]]])for(const h of s)if(h.quirk==='hothead')for(const x of o)dbtRel(h,x,-1);
  const score=s=>s.filter(m=>m.trait==='sharp').length*2+s.length;const sa=score(sides[0]),sb=score(sides[1]);const win=sa===sb?(R()<.5?0:1):(sa>sb?0:1);
  for(const m of sides[win])dbtUp(m,1);const topic=Math.floor(R()*DBT_TOPICS)%DBT_TOPICS;
  CAR.dbt={d,topic,a:sides[0].map(m=>m.id),b:sides[1].map(m=>m.id),win,voted:false};CAR.dbtN=(CAR.dbtN||0)+1;
  radio('m:'+mercName(sides[win][0]),'dbt.won',{});return{sides,win,topic}}
function dbtVote(side){const D=CAR&&CAR.dbt;if(!D||D.voted||(CAR.day||0)-D.d>1)return false;D.voted=true;const by=new Map(bnkAll().map(m=>[m.id,m]));
  for(const id of (side===0?D.a:D.b)){const m=by.get(id);if(m)dbtUp(m,2)}return true}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.dbtD===CAR.day)return;if(CAR.dbtD!==undefined)dbtDay();CAR.dbtD=CAR.day}}
function dbtHTML(){const D=CAR&&CAR.dbt;if(!D||(CAR.day||0)-D.d>1)return'';let h=th('dbt.q.'+D.topic);
  if(!D.voted)h+=' '+B(th('dbt.side.'+D.topic+'.0'),()=>{dbtVote(0);renderUI()},{k:'dbtA'})+' '+B(th('dbt.side.'+D.topic+'.1'),()=>{dbtVote(1);renderUI()},{k:'dbtB'});
  return'<div class="stat">'+h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+dbtHTML()}
