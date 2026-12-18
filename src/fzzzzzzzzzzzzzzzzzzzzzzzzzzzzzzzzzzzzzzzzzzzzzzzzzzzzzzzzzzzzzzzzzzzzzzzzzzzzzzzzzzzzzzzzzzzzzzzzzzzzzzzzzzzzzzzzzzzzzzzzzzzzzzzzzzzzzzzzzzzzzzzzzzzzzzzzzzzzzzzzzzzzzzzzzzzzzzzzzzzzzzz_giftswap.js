// Round 606: the midwinter gift swap. Once the crew agree to it, names go in a hat every winter and each crew member gives a present to the one they drew. A cook gives something good to eat, a knitter gives a scarf, a sharp crew member picks something thoughtful, and a greedy one may hand over something cheap. A good present warms the receiver to the giver; a cheap one is remembered.
function gswLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function gswStart(){if(!CAR||CAR.gsw)return false;if(!canPay(1)){toast(t('gsw.broke'),'bad');return false}CAR.cr-=1;CAR.gsw={n:0};return true}
function gswGive(g,to,r){let q;if(g.trait==='greedy'&&r<.5)q='cheap';else if(g.quirk==='cook')q='food';else if(g.hby==='knit'&&!to.scarf)q='scarf';else if(g.trait==='sharp')q='kind';else q='nice';
  const up={cheap:1,food:3,scarf:3,kind:4,nice:2}[q];to.mood=clamp((to.mood||0)+up,0,100);if(q==='scarf')to.scarf=1;
  to.rel[g.id]=clamp((to.rel[g.id]||0)+(q==='cheap'?-2:3),-100,100);return q}
function gswDay(rolls){const G=CAR&&CAR.gsw;if(!G)return'none';const d=CAR.day||0;if(seasonOf(d)!=='winter'||d%SLEN<4)return'none';const y=Math.floor(d/(SLEN*4));if(G.y===y)return'none';
  const ok=gswLive().filter(m=>m.st==='ok');if(ok.length<3)return'none';G.y=y;let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const o=ok.slice();for(let i=o.length-1;i>0;i--){const j=Math.floor(R()*(i+1));const x=o[i];o[i]=o[j];o[j]=x}
  const res=[];for(let i=0;i<o.length;i++)res.push(gswGive(o[i],o[(i+1)%o.length],R()));G.n++;G.last=res;
  const cheap=res.indexOf('cheap');radio('m:'+mercName(o[cheap>=0?(cheap+1)%o.length:0]),cheap>=0?'gsw.cheap':'gsw.held',{});return cheap>=0?'cheap':'held'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.gswD===CAR.day)return;if(CAR.gswD!==undefined)gswDay();CAR.gswD=CAR.day}}
function gswHTML(){if(!CAR||gswLive().length<3)return'';const G=CAR.gsw;
  if(!G)return'<div class="stat">'+th('gsw.title')+' '+B(th('gsw.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{gswStart();renderUI()},{k:'gswbuy'})+'</div>';
  return'<div class="stat">'+th('gsw.have',{count:G.n})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+gswHTML()}
