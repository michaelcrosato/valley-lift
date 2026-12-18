// Round 753: pardons. A faction you have badly crossed will not stay angry forever if there is money in it. Now and then a faction that hates you sends word that it would let bygones be bygones, for a price. Pay within five days and its anger drops back to mere distrust. Its enemies see you buying your way back into its good books and think a little less of you.
const TPD_AT=-40,TPD_TO=-10,TPD_BASE=1500,TPD_PER=20,TPD_DAYS=5,TPD_GAP=20,TPD_P=.1,TPD_FOE=-2;
function tpdOf(f){return CAR&&CAR.tpd&&CAR.tpd[f]||null}
function tpdAngry(f){const F=CAR&&CAR.fac&&CAR.fac[f];return!!(F&&FAC[f]&&F.rep<=TPD_AT)}
function tpdFee(f){const F=CAR&&CAR.fac&&CAR.fac[f];return F?TPD_BASE+TPD_PER*Math.round(Math.abs(Math.min(0,F.rep))):0}
function tpdOffer(f){if(!CAR||!tpdAngry(f)||tpdOf(f))return null;const L=CAR.tpdL&&CAR.tpdL[f];if(L!==undefined&&(CAR.day||0)-L<TPD_GAP)return null;
  const r={fee:tpdFee(f),until:(CAR.day||0)+TPD_DAYS};CAR.tpd=CAR.tpd||{};CAR.tpd[f]=r;CAR.tpdL=CAR.tpdL||{};CAR.tpdL[f]=CAR.day||0;
  radio('ops','tpd.offer',{fac:facName(f),cr:nf(r.fee),days:TPD_DAYS});return r}
function tpdTake(f){const r=tpdOf(f);if(!r||!canPay(r.fee))return false;money(-r.fee);delete CAR.tpd[f];CAR.fac[f].rep=TPD_TO;
  for(const g of FACS)if(g!==f&&CAR.fac[g]&&rel(g,f)<=-.4)CAR.fac[g].rep=clamp(CAR.fac[g].rep+TPD_FOE,-100,100);radio('ops','tpd.done',{fac:facName(f)});return true}
function tpdDay(roll){if(!CAR)return 0;const d=CAR.day||0;let n=0;for(const f in CAR.tpd||{}){if(d>CAR.tpd[f].until||!tpdAngry(f)){delete CAR.tpd[f];if(tpdAngry(f))radio('ops','tpd.lapsed',{fac:facName(f)})}}
  for(const f of FACS)if(tpdAngry(f)&&!tpdOf(f)&&(roll===undefined?Math.random():roll)<TPD_P&&tpdOffer(f))n++;return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tpdD===CAR.day)return;if(CAR.tpdD!==undefined)tpdDay();CAR.tpdD=CAR.day}}
function tpdHTML(){if(!CAR)return'';const fs=FACS.filter(f=>tpdOf(f));if(!fs.length)return'';const d=CAR.day||0;
  let h='<h3>'+th('tpd.title')+'</h3><div class="item"><p class="small">'+th('tpd.line')+'</p>';
  for(const f of fs){const r=tpdOf(f);h+='<p>'+th('tpd.row',{fac:facName(f),cr:nf(r.fee),days:Math.max(0,r.until-d)})+'</p>'+B(th('tpd.pay',{cr:nf(r.fee)}),()=>{tpdTake(f);renderUI()},{k:'tpd_'+f,off:!canPay(r.fee)})}
  return h+'</div>'}
{const fa0=TAB.factions;TAB.factions=()=>fa0()+tpdHTML()}
