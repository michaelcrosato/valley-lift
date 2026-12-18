// Round 710: crew shares. Decide how much of every ground job's pay goes straight to the people who did it: nothing, a tenth or a fifth. A share costs you money every time a team comes home paid, but the team's spirits rise with it, the greedy ones most of all. Change your mind and the crew notice: cutting a share sours everyone a little.
const TPS_LV=[0,.1,.2];
function tpsLv(){return CAR&&CAR.tps?CAR.tps:0}
function tpsSet(n){if(!CAR||!(n>=0&&n<TPS_LV.length))return false;const was=tpsLv();if(n===was)return false;CAR.tps=n;
  if(n<was)for(const m of CAR.crew)if(m.st!=='dead')m.mood=clamp((m.mood||0)-2*(was-n),0,100);radio('ops',n>was?'tps.up':'tps.down',{pct:Math.round(TPS_LV[n]*100)});return n}
function tpsPay(ms,gain){const n=tpsLv();if(!n||!(gain>0)||!ms.length)return 0;const cut=Math.round(gain*TPS_LV[n]);CAR.cr-=cut;
  for(const m of ms)if(m.st!=='dead'){m.mood=clamp((m.mood||0)+n*2*(m.trait==='greedy'?2:1),0,100);m.tpsGot=(m.tpsGot||0)+Math.round(cut/ms.length)}return cut}
{const tb0=teamBack;teamBack=function(T){const ms=T.crew.map(crewById).filter(Boolean);const c0=CAR?CAR.cr:0;const res=tb0.apply(this,arguments);if(CAR)tpsPay(ms,CAR.cr-c0);return res}}
function tpsHTML(){if(!CAR)return'';const n=tpsLv();return'<p class="small">'+th('tps.now',{pct:Math.round(TPS_LV[n]*100)})+' '+
  TPS_LV.map((v,i)=>B(th('tps.pick',{pct:Math.round(v*100)}),()=>{tpsSet(i);renderUI()},{k:'tps'+i,off:i===n})).join(' ')+'</p>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+tpsHTML()}
