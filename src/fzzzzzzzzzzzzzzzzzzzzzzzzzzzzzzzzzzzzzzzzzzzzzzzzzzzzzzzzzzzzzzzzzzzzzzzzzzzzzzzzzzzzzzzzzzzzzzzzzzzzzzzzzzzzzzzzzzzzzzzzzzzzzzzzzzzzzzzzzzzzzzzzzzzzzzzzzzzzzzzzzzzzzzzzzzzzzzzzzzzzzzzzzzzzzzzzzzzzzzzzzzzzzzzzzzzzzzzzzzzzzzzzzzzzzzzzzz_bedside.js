// Round 657: bedside visits. Every other day the crew look in on anyone laid up hurt. Each friend who drops by lifts the patient's spirits (up to three visitors count) and the two grow closer; a romantic brings flowers too. A patient nobody visits feels forgotten, unless they're a loner who'd rather be left alone. You can send a get-well basket to the lowest patient.
function bsvAll(){return(CAR&&CAR.crew||[])}
function bsvUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function bsvLow(){return bsvAll().filter(m=>m.st==='hurt').sort((a,b)=>(a.mood||0)-(b.mood||0))[0]||null}
function bsvGift(){if(!CAR)return false;const p=bsvLow();if(!p)return false;if(!canPay(1)){toast(t('bsv.broke'),'bad');return false}CAR.cr-=1;bsvUp(p,3);return p}
function bsvDay(){if(!CAR)return'none';if((CAR.day||0)%2!==0)return'none';const ok=bsvAll().filter(m=>m.st==='ok');const res=[];
  for(const p of bsvAll()){if(p.st!=='hurt')continue;const vs=ok.filter(v=>(v.rel[p.id]||0)>=20).sort((a,b)=>(b.rel[p.id]||0)-(a.rel[p.id]||0)).slice(0,3);
    if(!vs.length){if(p.quirk!=='loner')bsvUp(p,-1);res.push({p,vs});continue}
    for(const v of vs){bsvUp(p,v.quirk==='romantic'?2:1);v.rel[p.id]=clamp((v.rel[p.id]||0)+1,-100,100);p.rel[v.id]=clamp((p.rel[v.id]||0)+2,-100,100)}res.push({p,vs})}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.bsvD===CAR.day)return;if(CAR.bsvD!==undefined)bsvDay();CAR.bsvD=CAR.day}}
function bsvHTML(){if(!CAR)return'';const p=bsvLow();if(!p)return'';return'<div class="stat">'+th('bsv.low',{name:mercName(p)})+' '+B(th('bsv.send')+' '+t('ui.cr',{cr:nf(1)}),()=>{bsvGift();renderUI()},{k:'bsvG'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+bsvHTML()}
