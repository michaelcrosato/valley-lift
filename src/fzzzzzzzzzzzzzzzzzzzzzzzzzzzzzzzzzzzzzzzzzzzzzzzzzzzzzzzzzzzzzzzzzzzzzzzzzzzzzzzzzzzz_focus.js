// ---------------------------------------------------------------- fire orders: tell your crew who to shoot first. Nearest is the default; Leaders first has them pick out officers, radiomen and medics over the riflemen around them. Marksmen always go for leaders when they can
const FO_K=.55,FO_MK=.6;
const foLead=f=>!!(f&&(f.off||f.rad||f.emd));
function foMode(){return CAR&&CAR.focus==='lead'?'lead':'near'}
{const tk=tgtK;tgtK=function(m,f){let k=tk(m,f);if(!foLead(f))return k;if(foMode()==='lead')k*=FO_K;if(m&&m.role==='marksman')k*=FO_MK;return k}}
function foHTML(){if(!CAR||!CAR.crew.length)return'';const md=foMode(),re=()=>renderUI();
  return`<h3>${th('fo.title')}</h3><div class="item"><p class="small dim">${th('fo.note')}</p>`+B(th('fo.near'),()=>{CAR.focus='near';re()},{k:'fonear',cls:md==='near'?'on':''})+B(th('fo.lead'),()=>{CAR.focus='lead';re()},{k:'folead',cls:md==='lead'?'on':''})+`</div>`}
{const cr=TAB.crew;TAB.crew=()=>cr()+foHTML()}
// hold fire: your people keep their heads down and let you pick the moment. They shoot back the moment a camp is awake: someone there is down or pinned, has spotted the helicopter, or has fired on your crew
function foLoud(f){if(!f)return true;if(f.seen||f.vic||f.k!=='inf')return true;if(!f.site)return true;G.foL=G.foL||{};const c=G.foL[f.site];if(c&&G.t-c.t<.5)return c.v;
  const v=G.ents.some(o=>o.site===f.site&&(o.k==='inf'||o.k==='aa')&&(o.hp<=0||(o.sup||0)>=SUP_PIN||o.seen||o.vic));G.foL[f.site]={t:G.t,v};return v}
{const tk=tgtK;tgtK=function(m,f){if(CAR&&CAR.focus==='hold'&&!foLoud(f))return 1e9;return tk(m,f)}}
{const fm=foMode;foMode=function(){return CAR&&CAR.focus==='hold'?'hold':fm()}}
{const fh=foHTML;foHTML=function(){const h=fh();if(!h)return h;const re=()=>renderUI();return h.replace(/<\/div>$/,B(th('fo.hold'),()=>{CAR.focus='hold';re()},{k:'fohold',cls:foMode()==='hold'?'on':''})+`<p class="small dim">${th('fo.hold_d')}</p></div>`)}}
