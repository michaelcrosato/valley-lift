// ---------------------------------------------------------------- fire orders: tell your crew who to shoot first. Nearest is the default; Leaders first has them pick out officers, radiomen and medics over the riflemen around them. Marksmen always go for leaders when they can
const FO_K=.55,FO_MK=.6;
const foLead=f=>!!(f&&(f.off||f.rad||f.emd));
function foMode(){return CAR&&CAR.focus==='lead'?'lead':'near'}
{const tk=tgtK;tgtK=function(m,f){let k=tk(m,f);if(!foLead(f))return k;if(foMode()==='lead')k*=FO_K;if(m&&m.role==='marksman')k*=FO_MK;return k}}
function foHTML(){if(!CAR||!CAR.crew.length)return'';const md=foMode(),re=()=>renderUI();
  return`<h3>${th('fo.title')}</h3><div class="item"><p class="small dim">${th('fo.note')}</p>`+B(th('fo.near'),()=>{CAR.focus='near';re()},{k:'fonear',cls:md==='near'?'on':''})+B(th('fo.lead'),()=>{CAR.focus='lead';re()},{k:'folead',cls:md==='lead'?'on':''})+`</div>`}
{const cr=TAB.crew;TAB.crew=()=>cr()+foHTML()}
