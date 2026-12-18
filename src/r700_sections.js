// Round 700: sections. When the same three or four crew pull off three ground jobs together, they become a named section, like Granite Section or Kestrel Section. Send that whole section out together again and they work as one, which helps the odds. The section shows on the crew page with its tally of jobs. If one of them dies or leaves, the section is gone.
const TSQ_NEED=3,TSQ_EDGE=.04,TSQ_WORDS=10;
function tsqKey(ids){return ids.slice().sort().join('|')}
function tsqIds(key){return key.split('|').map(Number)}
function tsqAlive(key){return tsqIds(key).every(id=>{const m=crewById(id);return m&&m.st!=='dead'})}
function tsqClean(){if(!CAR||!CAR.tsq)return 0;let n=0;for(const k in CAR.tsq)if(!tsqAlive(k)){if(CAR.tsq[k].name!==undefined)radio('ops','tsq.gone',{name:tsqName(CAR.tsq[k])});delete CAR.tsq[k];n++}return n}
function tsqName(S){return th('tsq.name',{w:th('tsq.w'+(S.name||0))})}
function tsqFormed(){if(!CAR||!CAR.tsq)return[];const L=[];for(const k in CAR.tsq){const S=CAR.tsq[k];if(S.name!==undefined&&tsqAlive(k))L.push([k,S])}return L}
function tsqGain(ms){if(!CAR)return null;const live=ms.filter(m=>m&&m.st!=='dead');if(live.length<3||live.length>4)return null;CAR.tsq=CAR.tsq||{};const k=tsqKey(live.map(m=>String(m.id)));
  const S=CAR.tsq[k]=CAR.tsq[k]||{n:0};S.n++;if(S.n===TSQ_NEED&&S.name===undefined){const used=new Set(tsqFormed().map(([,x])=>x.name));let w=0;while(used.has(w)&&w<TSQ_WORDS-1)w++;S.name=w;
    for(const m of live){m.mood=clamp((m.mood||0)+3,0,100);m.hist=m.hist||[];m.hist.push({d:CAR.day||0,k:'hist.tsq',v:{name:tsqName(S)}})}radio('m:'+mercName(live[0]),'tsq.formed',{name:tsqName(S)});return S}return null}
function tsqEdge(ids){const have=new Set((ids||[]).map(String));for(const [k] of tsqFormed())if(k.split('|').every(id=>have.has(id)))return TSQ_EDGE;return 0}
function tsqOf(ids){const have=new Set((ids||[]).map(String));for(const [k,S] of tsqFormed())if(k.split('|').every(id=>have.has(id)))return S;return null}
{const tb0=teamBack;teamBack=function(T){const ms=T.crew.map(crewById).filter(Boolean),h0={};for(const m of ms)h0[m.id]=(m.hist||[]).length;const res=tb0.apply(this,arguments);
  let ok=false;for(const m of ms)for(const e of (m.hist||[]).slice(h0[m.id]))if(e.k==='hist.team_ok')ok=true;if(ok)tsqGain(T.crew.map(crewById).filter(Boolean));tsqClean();return res}}
{const tc0=teamChance;teamChance=function(o,ids){const c=tc0.apply(this,arguments);if(!CAR||(ids||[]).length<3)return c;const e=tsqEdge(ids);return e?clamp(c+e,.1,.95):c}}
{const tp0=tpbLines;tpbLines=function(o,ids){const L=tp0.apply(this,arguments);if(CAR&&(ids||[]).length>=3){const S=tsqOf(ids);if(S)L.push(th('tpb.tsq',{name:tsqName(S)}))}return L}}
function tsqHTML(){if(!CAR)return'';tsqClean();const L=tsqFormed();if(!L.length)return'';return'<div class="stat">'+th('tsq.title')+' '+L.map(([k,S])=>th('tsq.line',{name:tsqName(S),names:tsqIds(k).map(crewById).filter(Boolean).map(mercName).join(', '),n:S.n})).join(' · ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+tsqHTML()}
