// Round 595: a shelf of bottles on the back porch. Every third evening, if there is a bottle, the crew sit out together for a round. Everyone who joins feels better and grows a little closer, a storyteller keeps the evening going and lifts it further, and a pious crew member skips it. Drink makes a hothead bolder: one who already dislikes someone may pick a quarrel that turns into a feud.
function prcLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function prcShelf(){if(!CAR||CAR.prc)return false;if(!canPay(1)){toast(t('prc.broke'),'bad');return false}CAR.cr-=1;CAR.prc={b:0,n:0};return true}
function prcStock(){const P=CAR&&CAR.prc;if(!P||P.b>=8)return false;if(!canPay(2)){toast(t('prc.broke'),'bad');return false}CAR.cr-=2;P.b=Math.min(8,P.b+4);return true}
function prcDay(roll){const P=CAR&&CAR.prc;if(!P)return'none';if(P.last!==undefined&&(CAR.day||0)-P.last<3)return'none';
  const G=prcLive().filter(m=>m.st==='ok'&&m.quirk!=='pious');if(G.length<2)return'none';if(P.b<1)return'dry';P.last=CAR.day||0;P.b--;P.n++;
  const tell=G.some(m=>m.quirk==='storyteller');for(const m of G)m.mood=clamp((m.mood||0)+2+(tell?1:0),0,100);bond(G,1);
  const r=roll==null?Math.random():roll;const h=G.find(m=>m.quirk==='hothead');
  if(h&&r<.15&&typeof feudStart==='function'){const v=G.filter(m=>m!==h&&(h.rel[m.id]||0)<-10).sort((a,b)=>(h.rel[a.id]||0)-(h.rel[b.id]||0))[0];
    if(v&&feudStart(h,v)){radio('m:'+mercName(v),'prc.quarrel',{name:mercName(h)});return'quarrel'}}
  radio('ops',tell?'prc.tales':'prc.round',{count:G.length});return'round'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.prcD===CAR.day)return;if(CAR.prcD!==undefined)prcDay();CAR.prcD=CAR.day}}
function prcHTML(){if(!CAR||!prcLive().length)return'';const P=CAR.prc;if(!P)return'<div class="stat">'+th('prc.title')+' '+B(th('prc.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{prcShelf();renderUI()},{k:'prcbuy'})+'</div>';
  let h='<div class="stat">'+th('prc.have',{count:P.b});if(P.b<8)h+=' '+B(th('prc.stock')+' '+t('ui.cr',{cr:nf(2)}),()=>{prcStock();renderUI()},{k:'prcstock'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+prcHTML()}
