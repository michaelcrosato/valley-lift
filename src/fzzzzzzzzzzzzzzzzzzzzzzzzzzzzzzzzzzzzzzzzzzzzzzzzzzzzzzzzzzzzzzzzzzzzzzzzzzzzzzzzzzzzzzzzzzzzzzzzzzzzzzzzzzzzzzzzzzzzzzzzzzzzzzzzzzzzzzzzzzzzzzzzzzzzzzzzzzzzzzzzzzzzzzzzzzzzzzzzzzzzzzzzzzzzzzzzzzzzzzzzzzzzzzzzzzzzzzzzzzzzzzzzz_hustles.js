// Round 648: side hustles. Greedy crewmates and gamblers run little side businesses from the base (trading spare kit, fixing radios for the locals, selling home brew lemonade). Every fifth day each hustler tries their luck: a good week cheers them up, a bad one gets them down. You can let them keep what they make, take a cut for the base (one credit per good week, which they like less), or ban hustling outright, which they resent. A pious crewmate finds the whole thing a bit grubby and thinks less of whoever's doing well.
function husLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function husUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function husIs(m){return m.trait==='greedy'||m.quirk==='gambler'}
function husSet(r){if(!CAR)return;CAR.husRule=(r==='cut'||r==='ban')?r:undefined}
function husDay(rolls){if(!CAR)return'none';const d=CAR.day||0;if(d%5!==4)return'none';const ok=husLive();const hs=ok.filter(husIs);if(!hs.length)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const rule=CAR.husRule;if(rule==='ban'){for(const h of hs)husUp(h,-1);return'banned'}const res={won:[],lost:[],cut:0};
  for(const h of hs){if(R()<.5){if(rule==='cut'){husUp(h,1);CAR.cr=(CAR.cr||0)+1;res.cut++}else{husUp(h,2);h.husE=(h.husE||0)+2}res.won.push(h)}else{husUp(h,-1);res.lost.push(h)}}
  for(const p of ok)if(p.quirk==='pious')for(const h of res.won)if(h!==p)p.rel[h.id]=clamp((p.rel[h.id]||0)-1,-100,100);
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.husD===CAR.day)return;if(CAR.husD!==undefined)husDay();CAR.husD=CAR.day}}
function husHTML(){if(!CAR)return'';const hs=husLive().filter(husIs);if(!hs.length)return'';const r=CAR.husRule||'keep';let h='<div class="stat">'+th('hus.rule.'+r,{count:hs.length});
  if(r!=='keep')h+=' '+B(th('hus.keep'),()=>{husSet();renderUI()},{k:'husK'});if(r!=='cut')h+=' '+B(th('hus.cut'),()=>{husSet('cut');renderUI()},{k:'husC'});if(r!=='ban')h+=' '+B(th('hus.ban'),()=>{husSet('ban');renderUI()},{k:'husX'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+husHTML()}
