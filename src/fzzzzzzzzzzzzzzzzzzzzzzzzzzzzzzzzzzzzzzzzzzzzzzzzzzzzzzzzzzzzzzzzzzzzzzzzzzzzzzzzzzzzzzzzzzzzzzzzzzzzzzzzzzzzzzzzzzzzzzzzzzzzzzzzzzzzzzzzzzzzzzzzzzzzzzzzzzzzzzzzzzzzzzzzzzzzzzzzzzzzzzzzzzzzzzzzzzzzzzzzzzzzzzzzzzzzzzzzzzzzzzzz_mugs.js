// Round 647: mugs in the mess. A crewmate's own mug (thrown on the pottery wheel, or bought) matters more than it should. Every fourth day anyone without a mug borrows one, and they always seem to pick the owner they get on with worst, who minds unless they're pious or a cook. A clumsy hothead or joker sometimes knocks someone's mug off the shelf and smashes it: the owner is upset and blames them, though a veteran shrugs it off. You can buy a box of plain tin mugs for anyone without one.
function mugLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function mugUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function mugNeed(){return mugLive().filter(m=>!m.mug)}
function mugBuy(){if(!CAR)return false;const need=mugNeed();if(!need.length)return false;if(!canPay(1)){toast(t('mug.broke'),'bad');return false}CAR.cr-=1;for(const m of need){m.mug=1;mugUp(m,1)}return need.length}
function mugDay(rolls){if(!CAR)return'none';const d=CAR.day||0;if(d%4!==1)return'none';const ok=mugLive();if(ok.length<2)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const res={borrow:[],broke:[]};
  for(const b of ok){if(b.mug)continue;const own=ok.filter(o=>o!==b&&o.mug).sort((x,y)=>(b.rel[x.id]||0)-(b.rel[y.id]||0))[0];if(!own)continue;
    if(own.quirk!=='pious'&&own.quirk!=='cook')own.rel[b.id]=clamp((own.rel[b.id]||0)-1,-100,100);res.borrow.push([b,own])}
  for(const c of ok){if(c.quirk!=='hothead'&&c.quirk!=='joker')continue;if(R()>=.25)continue;const v=ok.find(o=>o!==c&&o.mug)||(c.mug?c:null);if(!v)continue;
    v.mug=0;if(v!==c){mugUp(v,-2);if(v.quirk!=='veteran')v.rel[c.id]=clamp((v.rel[c.id]||0)-2,-100,100);radio('m:'+mercName(v),'mug.smash',{name:mercName(c)})}else mugUp(c,-1);res.broke.push([c,v])}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.mugD===CAR.day)return;if(CAR.mugD!==undefined)mugDay();CAR.mugD=CAR.day}}
function mugHTML(){if(!CAR)return'';const ok=mugLive();if(ok.length<2)return'';const n=mugNeed().length;if(!n||n===ok.length)return'';
  return'<div class="stat">'+th('mug.need',{count:n})+' '+B(th('mug.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{mugBuy();renderUI()},{k:'mugB'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+mugHTML()}
