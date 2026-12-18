// Round 667: clutter in the shared rooms. The tidy-minded (pious crew, cooks and veterans) can't stand a messy roommate (a joker, gambler or hothead who leaves kit everywhere). Every third day a tidy crewmate sharing with a messy one grumbles and thinks less of them. A messy roommate who likes them a lot makes an effort and it doesn't come up. Two tidy roommates keep a room so neat it lifts them both. Storage chests for the rooms put a stop to the mess.
const CLT_TIDY=['pious','cook','veteran'],CLT_MESSY=['joker','gambler','hothead'];
function cltUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function cltChests(){if(!CAR||CAR.cltC)return false;if(!canPay(1)){toast(t('clt.broke'),'bad');return false}CAR.cr-=1;CAR.cltC=true;return true}
function cltDay(){if(!CAR)return'none';if((CAR.day||0)%3!==0)return'none';const res=[];const seen=new Set();
  for(const a of bnkAll()){const b=bnkMate(a);if(!b||seen.has(a)||seen.has(b))continue;seen.add(a);seen.add(b);
    const ta=CLT_TIDY.includes(a.quirk),tb=CLT_TIDY.includes(b.quirk),ma=CLT_MESSY.includes(a.quirk),mb=CLT_MESSY.includes(b.quirk);
    if(ta&&tb){cltUp(a,1);cltUp(b,1);res.push({kind:'neat',a,b});continue}
    for(const [t0,m0] of [[a,b],[b,a]]){if(!(CLT_TIDY.includes(t0.quirk)&&CLT_MESSY.includes(m0.quirk)))continue;
      if(CAR.cltC||(m0.rel[t0.id]||0)>=50){res.push({kind:'fine',tidy:t0,messy:m0});continue}
      cltUp(t0,-1);t0.rel[m0.id]=clamp((t0.rel[m0.id]||0)-1,-100,100);res.push({kind:'mess',tidy:t0,messy:m0})}}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.cltD===CAR.day)return;if(CAR.cltD!==undefined)cltDay();CAR.cltD=CAR.day}}
function cltHTML(){if(!CAR||CAR.cltC)return'';const bad=bnkAll().some(a=>{const b=bnkMate(a);return b&&CLT_TIDY.includes(a.quirk)&&CLT_MESSY.includes(b.quirk)});if(!bad)return'';
  return'<div class="stat">'+th('clt.mess')+' '+B(th('clt.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{cltChests();renderUI()},{k:'cltB'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+cltHTML()}
