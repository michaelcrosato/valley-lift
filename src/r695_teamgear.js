// Round 695: field gear. The ground teams share a store of field gear: radios, packs, rope, night sights. Every job wears it down, risky jobs and failures more so. Worn gear makes ground jobs harder: a little past sixty percent wear, more past eighty-five. A quartermaster, engineer or mechanic at the base patches it a bit each day, or you can pay to replace the worn kit outright.
const TKW_HI=60,TKW_MAX=85;
function tkwAdd(T,ok){if(!CAR)return 0;let w=8;if(hzpRisky(T))w+=4;if(!ok)w+=4;CAR.tkw=clamp((CAR.tkw||0)+w,0,100);return CAR.tkw}
function tkwPen(){const w=(CAR&&CAR.tkw)||0;return w>TKW_MAX?.08:w>TKW_HI?.04:0}
function tkwCost(){return Math.round(((CAR&&CAR.tkw)||0)*4)}
function tkwFix(){if(!CAR||!(CAR.tkw>0))return false;const c=tkwCost();if(!canPay(c))return false;money(-c);CAR.tkw=0;radio('ops','tkw.fixed',{cr:nf(c)});return true}
function tkwDay(){if(!CAR||!(CAR.tkw>0))return 0;let fix=0;for(const m of CAR.crew)if(m.st==='ok'&&!m.away&&['qm','engineer','mechanic'].includes(m.role))fix+=m.role==='qm'?4:3;
  fix=Math.min(8,fix);CAR.tkw=clamp(CAR.tkw-fix,0,100);return fix}
{const tb0=teamBack;teamBack=function(T){const ms=T.crew.map(crewById).filter(Boolean),h0={};for(const m of ms)h0[m.id]=(m.hist||[]).length;const res=tb0.apply(this,arguments);
  let ok=null;for(const m of ms)for(const e of (m.hist||[]).slice(h0[m.id])){if(e.k==='hist.team_ok')ok=true;else if(e.k==='hist.team_fail'&&ok===null)ok=false}
  if(ok!==null){const w0=CAR.tkw||0;tkwAdd(T,ok);if(w0<=TKW_HI&&CAR.tkw>TKW_HI)radio('ops','tkw.worn',{})}return res}}
{const tc0=teamChance;teamChance=function(o,ids){const c=tc0.apply(this,arguments);if(!(ids||[]).length)return c;const p=tkwPen();return p?clamp(c-p,.1,.95):c}}
{const tp0=tpbLines;tpbLines=function(o,ids){const L=tp0.apply(this,arguments);if((ids||[]).length&&tkwPen())L.push(th('tpb.worn',{n:Math.round(CAR.tkw)}));return L}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tkwD===CAR.day)return;if(CAR.tkwD!==undefined)tkwDay();CAR.tkwD=CAR.day}}
function tkwHTML(){if(!CAR||!(CAR.tkw>0))return'';return'<div class="stat">'+th('tkw.line',{n:Math.round(CAR.tkw)})+' '+B(th('tkw.fix',{cr:nf(tkwCost())}),()=>{tkwFix();renderUI()},{k:'tkw',off:!canPay(tkwCost())})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+tkwHTML()}
