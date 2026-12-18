// Round 590: a secondhand film projector and a box of reels. Once a week the crew hang a sheet in the hangar for a film night. The reel shown is whichever the crew would enjoy most: a joker wants comedy, a romantic wants a love story, a hothead wants a war film that a veteran would rather not sit through. A reel watched too often wears thin. Loners only come out for westerns. The bulb can blow and needs replacing.
const MOV_G=['comedy','romance','war','western','horror'];
const MOV_L={comedy:{joker:2,storyteller:1},romance:{romantic:2,homesick:1,hothead:-1},war:{hothead:2,veteran:-2},western:{storyteller:2,loner:1},horror:{gambler:1,joker:1,pious:-1}};
function movLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function movBuy(){if(!CAR||CAR.mov)return false;if(!canPay(3)){toast(t('mov.broke'),'bad');return false}CAR.cr-=3;CAR.mov={reels:[],bulb:1,n:0};return true}
function movReel(roll){if(!CAR||!CAR.mov||CAR.mov.reels.length>=10)return null;if(!canPay(1)){toast(t('mov.broke'),'bad');return null}CAR.cr-=1;
  const r=roll==null?Math.random():roll;const g=MOV_G[Math.min(4,Math.floor(r*5))];CAR.mov.reels.push({g,seen:0});return g}
function movBulb(){if(!CAR||!CAR.mov||CAR.mov.bulb)return false;if(!canPay(1)){toast(t('mov.broke'),'bad');return false}CAR.cr-=1;CAR.mov.bulb=1;return true}
function movCrowd(g){return movLive().filter(m=>m.st==='ok'&&(m.quirk!=='loner'||g==='western'))}
function movLike(m,R){return 1+((MOV_L[R.g]||{})[m.quirk]||0)-Math.floor(R.seen/3)}
function movPick(){const M=CAR&&CAR.mov;if(!M||!M.reels.length)return null;let best=null,bs=-1e9;
  for(const R of M.reels){const s=movCrowd(R.g).reduce((a,m)=>a+movLike(m,R),0);if(s>bs){bs=s;best=R}}return best}
function movNight(roll){const M=CAR&&CAR.mov;if(!M||!movLive().length)return'none';if(M.last!==undefined&&(CAR.day||0)-M.last<7)return'none';
  if(!M.reels.length)return'noreel';if(!M.bulb)return'nobulb';const R=movPick();const C=movCrowd(R.g);if(!C.length)return'none';M.last=CAR.day||0;
  for(const m of C)m.mood=clamp((m.mood||0)+movLike(m,R),0,100);R.seen++;M.n++;
  const v=C.find(m=>(MOV_L[R.g]||{})[m.quirk]<0);radio('ops','mov.night_'+R.g,{count:C.length});if(v)radio('m:'+mercName(v),'mov.groan',{});
  const r=roll==null?Math.random():roll;if(r<.1){M.bulb=0;radio('ops','mov.bulb',{})}return R.g}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.movD===CAR.day)return;if(CAR.movD!==undefined)movNight();CAR.movD=CAR.day}}
function movHTML(){if(!CAR||!movLive().length)return'';const M=CAR.mov;if(!M)return'<div class="stat">'+th('mov.title')+' '+B(th('mov.buy')+' '+t('ui.cr',{cr:nf(3)}),()=>{movBuy();renderUI()},{k:'movbuy'})+'</div>';
  let h='<div class="stat">'+th('mov.have',{count:M.reels.length});if(M.reels.length<10)h+=' '+B(th('mov.reel')+' '+t('ui.cr',{cr:nf(1)}),()=>{const g=movReel();if(g)toast(t('mov.got_'+g),'good');renderUI()},{k:'movreel'});
  if(!M.bulb)h+=' '+th('mov.dark')+' '+B(th('mov.newbulb')+' '+t('ui.cr',{cr:nf(1)}),()=>{movBulb();renderUI()},{k:'movbulb'});
  if(M.n)h+=' '+th('mov.count',{count:M.n});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+movHTML()}
