// Round 611: the carpenter's bench. Every four days a crew member with a knack for wood (a carver first, then a tough one, then whoever is in the best mood) turns three logs from the woodpile into a piece of furniture for the common room: chairs until everyone has a seat, then a long table, then shelves. A clumsy carpenter sometimes ruins the wood. Once there is a seat for everyone and a table to sit at, the common room feels like home.
const CPN_ORDER=['chair','table','shelf'];
function cpnLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function cpnBuy(){if(!CAR||CAR.cpn)return false;if(!canPay(3)){toast(t('cpn.broke'),'bad');return false}CAR.cr-=3;CAR.cpn={chair:0,table:0,shelf:0,spoil:0};return true}
function cpnMaker(){const ok=cpnLive().filter(m=>m.st==='ok');return ok.find(m=>m.hby==='carve')||ok.find(m=>m.trait==='tough')||ok.slice().sort((a,b)=>(b.mood||0)-(a.mood||0))[0]||null}
function cpnNext(){const P=CAR.cpn;if(P.chair<cpnLive().length)return'chair';if(!P.table)return'table';if(P.shelf<3)return'shelf';return null}
function cpnCozy(){const P=CAR&&CAR.cpn;return!!P&&P.chair>=cpnLive().length&&P.table>0}
function cpnDay(roll){const P=CAR&&CAR.cpn;if(!P)return'none';const d=CAR.day||0;
  if(cpnCozy()&&(P.cz===undefined||d-P.cz>=3)){P.cz=d;for(const m of cpnLive())if(m.st!=='leave')m.mood=clamp((m.mood||0)+1,0,100)}
  if(P.last!==undefined&&d-P.last<4)return'none';const k=cpnNext();if(!k)return'none';const s=cpnMaker();if(!s)return'none';
  if((CAR.wdp||0)<3){P.last=d;radio('m:'+mercName(s),'cpn.nowood',{});return'nowood'}P.last=d;CAR.wdp-=3;
  const r=roll==null?Math.random():roll;if(s.hby!=='carve'&&r<.15){P.spoil++;radio('m:'+mercName(s),'cpn.spoil',{});return'spoil'}
  P[k]++;s.mood=clamp((s.mood||0)+2,0,100);radio('m:'+mercName(s),'cpn.made_'+k,{});return k}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.cpnD===CAR.day)return;if(CAR.cpnD!==undefined)cpnDay();CAR.cpnD=CAR.day}}
function cpnHTML(){if(!CAR||!cpnLive().length)return'';const P=CAR.cpn;
  if(!P)return'<div class="stat">'+th('cpn.title')+' '+B(th('cpn.buy')+' '+t('ui.cr',{cr:nf(3)}),()=>{cpnBuy();renderUI()},{k:'cpnbuy'})+'</div>';
  return'<div class="stat">'+th('cpn.chairs',{count:P.chair})+' '+th('cpn.shelves',{count:P.shelf})+' '+(P.table?th('cpn.table'):'')+' '+(cpnCozy()?th('cpn.cozy'):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+cpnHTML()}
