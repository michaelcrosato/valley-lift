// Round 706: favours. A faction you treat well starts to owe you. Let a late payer off the hook, or win ground jobs for a faction that already counts you as an ally, and they owe you a favour. Call it in when you need it: a cash advance, a crate of parts and medicine from their stores, or a good word that warms every other faction toward you a little. Each faction holds three at most, and a favour left unused for forty days is quietly forgotten.
const TFA_MAX=3,TFA_FADE=40,TFA_ALLY=.2;
function tfaN(f){return CAR&&CAR.tfa?CAR.tfa[f]||0:0}
function tfaGain(f,why){if(!CAR||!f||!FACS.includes(f))return false;CAR.tfa=CAR.tfa||{};CAR.tfaT=CAR.tfaT||{};if(tfaN(f)>=TFA_MAX)return false;
  CAR.tfa[f]=tfaN(f)+1;CAR.tfaT[f]=CAR.day||0;radio('ldr:'+f,'tfa.gain',{fac:facName(f)});return true}
function tfaUse(f,how){if(!CAR||tfaN(f)<1)return false;
  if(how==='cash')money(300);else if(how==='goods'){storeAdd('parts',3);storeAdd('meds',2)}else if(how==='word'){for(const g of FACS)if(g!==f&&CAR.fac[g])CAR.fac[g].rep=clamp(CAR.fac[g].rep+2,-100,100)}else return false;
  CAR.tfa[f]--;CAR.tfaT[f]=CAR.day||0;radio('ldr:'+f,'tfa.used_'+how,{fac:facName(f)});return how}
function tfaDay(){if(!CAR||!CAR.tfa)return 0;let n=0;for(const f in CAR.tfa)if(CAR.tfa[f]>0&&(CAR.day||0)-((CAR.tfaT||{})[f]||0)>=TFA_FADE){CAR.tfa[f]--;CAR.tfaT[f]=CAR.day||0;n++;radio('ops','tfa.faded',{fac:facName(f)})}return n}
{const d0=tplDo;tplDo=function(id,how){const D=CAR&&CAR.tpl?CAR.tpl.find(x=>x.id===id):null;const r=d0.apply(this,arguments);if(r==='forgive'&&D)tfaGain(D.client,'forgive');return r}}
{const tb0=teamBack;teamBack=function(T){const ms=T.crew.map(crewById).filter(Boolean),h0={};for(const m of ms)h0[m.id]=(m.hist||[]).length;const res=tb0.apply(this,arguments);
  let ok=false;for(const m of ms)for(const e of (m.hist||[]).slice(h0[m.id]))if(e.k==='hist.team_ok')ok=true;
  if(ok&&T.client&&standing(T.client)==='allied'&&Math.random()<TFA_ALLY)tfaGain(T.client,'ally');return res}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tfaD===CAR.day)return;if(CAR.tfaD!==undefined)tfaDay();CAR.tfaD=CAR.day}}
function tfaHTML(){if(!CAR||!CAR.tfa)return'';const L=FACS.filter(f=>tfaN(f)>0);if(!L.length)return'';
  return'<h3>'+th('tfa.title')+'</h3>'+L.map(f=>'<div class="item"><p>'+th('tfa.line',{fac:facName(f),n:tfaN(f)})+'</p><div class="row">'+
    B(th('tfa.cash'),()=>{tfaUse(f,'cash');renderUI()},{k:'tfac'+f})+B(th('tfa.goods'),()=>{tfaUse(f,'goods');renderUI()},{k:'tfag'+f})+B(th('tfa.word'),()=>{tfaUse(f,'word');renderUI()},{k:'tfaw'+f})+'</div></div>').join('')}
{const fx0=TAB.factions;TAB.factions=()=>tfaHTML()+fx0()}
