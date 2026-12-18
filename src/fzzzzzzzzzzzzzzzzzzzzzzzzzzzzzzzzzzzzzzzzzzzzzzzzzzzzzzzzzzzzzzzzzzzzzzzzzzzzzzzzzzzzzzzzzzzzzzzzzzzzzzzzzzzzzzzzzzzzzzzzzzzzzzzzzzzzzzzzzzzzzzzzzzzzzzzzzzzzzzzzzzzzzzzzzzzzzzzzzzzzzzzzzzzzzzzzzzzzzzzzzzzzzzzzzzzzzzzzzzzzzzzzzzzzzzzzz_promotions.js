// Round 656: promotion parties. When a crewmate goes up a level the mess notices. Their friends are glad for them. A greedy crewmate still a level below is jealous. Unless the one promoted is greedy themselves, they stand everyone a round of tea, and the crew think a bit better of them for it.
function lvpLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function lvpUp(m){if(!CAR||!m)return'none';const ok=lvpLive().filter(o=>o!==m);const res={pals:[],sour:[]};
  for(const o of ok){if((o.rel[m.id]||0)>=30){o.mood=clamp((o.mood||0)+1,0,100);o.rel[m.id]=clamp((o.rel[m.id]||0)+1,-100,100);res.pals.push(o)}
    if(o.trait==='greedy'&&(o.lvl||1)<(m.lvl||1)){o.mood=clamp((o.mood||0)-1,0,100);o.rel[m.id]=clamp((o.rel[m.id]||0)-1,-100,100);res.sour.push(o)}}
  if(m.trait!=='greedy'){for(const o of ok)o.rel[m.id]=clamp((o.rel[m.id]||0)+1,-100,100);res.tea=true}
  CAR.lvpN=(CAR.lvpN||0)+1;return res}
{const mx=mercXP;mercXP=function(m,n){const l=m&&m.lvl;const r=mx.apply(this,arguments);if(m&&CAR&&m.lvl>l)lvpUp(m);return r}}
function lvpHTML(){if(!CAR||!CAR.lvpN)return'';return'<div class="stat">'+th('lvp.n',{count:CAR.lvpN})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+lvpHTML()}
