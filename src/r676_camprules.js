// Round 676: camp rules. You can post up to two standing rules for the camp. Each one suits some kinds of crew and grates on others, and once a week everyone feels it. Swapping rules around within a week of the last change has the whole crew rolling their eyes.
const CRL={quiet:{like:['loner','homesick'],hate:['joker','hothead']},share:{like:['cook','pious'],hateT:['greedy']},nobets:{like:['pious'],hate:['gambler']},
  boots:{like:['pious','cook','veteran'],hate:['joker','gambler','hothead']},music:{like:['storyteller','joker','romantic'],hate:['loner']}};
const CRL_KEYS=Object.keys(CRL),CRL_MAX=2;
function crlUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function crlOn(k){return!!(CAR&&(CAR.crl||[]).includes(k))}
function crlToggle(k){if(!CAR||!CRL[k])return false;const L=CAR.crl=CAR.crl||[];const on=L.includes(k);if(!on&&L.length>=CRL_MAX){toast(t('crl.full'),'bad');return false}
  const d=CAR.day||0;if(CAR.crlT!==undefined&&d-CAR.crlT<7)for(const m of bnkAll())crlUp(m,-1);CAR.crlT=d;
  if(on)L.splice(L.indexOf(k),1);else L.push(k);return true}
function crlFeel(m,k){const R0=CRL[k];if((R0.like||[]).includes(m.quirk))return 1;if((R0.hate||[]).includes(m.quirk)||(R0.hateT||[]).includes(m.trait))return(k==='nobets'?-2:-1);return 0}
function crlDay(){if(!CAR)return'none';if((CAR.day||0)%7!==4)return'none';const L=CAR.crl||[];if(!L.length)return'none';const res={up:0,down:0};
  for(const m of bnkAll())for(const k of L){const v=crlFeel(m,k);if(v){crlUp(m,v);if(v>0)res.up++;else res.down++}}return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.crlD===CAR.day)return;if(CAR.crlD!==undefined)crlDay();CAR.crlD=CAR.day}}
function crlHTML(){if(!CAR||bnkAll().length<2)return'';return'<div class="stat">'+th('crl.title')+' '+CRL_KEYS.map(k=>B((crlOn(k)?'✓ ':'')+th('crl.'+k),()=>{crlToggle(k);renderUI()},{k:'crl_'+k})).join(' ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+crlHTML()}
