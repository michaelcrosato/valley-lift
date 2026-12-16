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
// the first volley: crew who held their fire until a camp woke up get the drop on it. For a few seconds after the camp stirs, everyone holding fire nearby shoots half again as straight
const FO_AMB=4,FO_AMB_K=1.5,FO_AMB_R=320;
{const fl=foLoud;foLoud=function(f){const was=f&&f.site&&G.foL&&G.foL[f.site]?G.foL[f.site].v:false;const v=fl(f);if(v&&!was&&f&&f.site&&f.k==='inf'&&CAR&&CAR.focus==='hold'){G.foW=G.foW||{};if(!G.foW[f.site]){G.foW[f.site]=G.t;
  if(CAR.foAD!==CAR.day){CAR.foAD=CAR.day;radio('pilot','pilot.ambush')}}}return v}}
function foAmb(m){if(!G||!CAR||CAR.focus!=='hold'||!G.foW||!m)return false;const e=G.ents.find(o=>o.k==='merc'&&o.m===m&&!o.down);if(!e)return false;
  for(const id in G.foW){const s=SITE[id];if(G.t-G.foW[id]<FO_AMB&&s&&Math.hypot(s.x-e.x,s.z-e.z)<FO_AMB_R)return true}return false}
{const la=lifeAcc;lifeAcc=function(m){const k=la(m);return foAmb(m)?k*FO_AMB_K:k}}
// the standing order shows in the cabin panel while any of your people are on the ground, so you always know whether they'll shoot
function foOut(){return!!(G&&G.ents.some(o=>o.k==='merc'&&!o.gone&&o.hp>0))}
{const hf=hudFo;hudFo=function(){const r=hf();if(r||!CAR||!foOut())return r;const m=foMode();return m==='near'?'':t('hud.fo_'+m)}}
