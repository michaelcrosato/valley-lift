// Round 687: job knacks. Crew get better at the kinds of ground job they keep pulling off. Every three successes on one kind of job raise their knack for it, up to three steps. Each step makes any team they are on a little more likely to succeed at that kind of job, so it pays to send the same hands back to the work they know.
const KNK_STEP=3,KNK_MAX=3,KNK_BONUS=.02;
function knkLv(m,type){return Math.min(KNK_MAX,Math.floor(((m.knk||{})[type]||0)/KNK_STEP))}
function knkGain(ms,type){const ups=[];for(const m of ms){if(m.st==='dead')continue;m.knk=m.knk||{};const l0=knkLv(m,type);m.knk[type]=(m.knk[type]||0)+1;const l1=knkLv(m,type);
  if(l1>l0){m.hist=m.hist||[];m.hist.push({d:CAR.day||0,k:'hist.knk',v:{job:t('jobt.'+type),n:l1}});radio('m:'+mercName(m),'knk.up',{job:t('jobt.'+type)});ups.push(m)}}return ups}
{const tb0=teamBack;teamBack=function(T){const ms=T.crew.map(crewById).filter(Boolean),h0={};for(const m of ms)h0[m.id]=(m.hist||[]).length;const res=tb0.apply(this,arguments);
  let ok=false;for(const m of ms)for(const e of (m.hist||[]).slice(h0[m.id]))if(e.k==='hist.team_ok')ok=true;
  if(ok)knkGain(T.crew.map(crewById).filter(Boolean),T.type);return res}}
{const tc0=teamChance;teamChance=function(o,ids){const c=tc0.apply(this,arguments);const ms=(ids||[]).map(crewById).filter(Boolean);if(!ms.length||!o)return c;
  const b=ms.reduce((a,m)=>a+knkLv(m,o.type)*KNK_BONUS,0);return b?clamp(c+b,.1,.95):c}}
function knkBest(m){let best=null,lv=0;for(const k in (m.knk||{})){const l=knkLv(m,k);if(l>lv){lv=l;best=k}}return best?{type:best,lv}:null}
function knkHTML(){if(!CAR)return'';const L=CAR.crew.map(m=>[m,knkBest(m)]).filter(x=>x[1]&&x[0].st!=='dead');if(!L.length)return'';
  return'<div class="stat">'+th('knk.title')+' '+L.map(([m,b])=>th('knk.line',{name:mercName(m),job:t('jobt.'+b.type),n:b.lv})).join(' · ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+knkHTML()}
