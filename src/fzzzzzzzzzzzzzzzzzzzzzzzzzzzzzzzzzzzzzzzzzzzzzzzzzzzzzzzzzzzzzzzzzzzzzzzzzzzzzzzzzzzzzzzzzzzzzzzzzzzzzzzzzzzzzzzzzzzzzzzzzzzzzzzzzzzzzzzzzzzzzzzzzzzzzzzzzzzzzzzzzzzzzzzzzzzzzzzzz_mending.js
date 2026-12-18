// Round 600: the mending basket. Flight suits and work clothes wear thin with every job. Once a basket and thread are bought, a crew member with a needle (a knitter first, then a pious or a cook crew member) patches up the two most ragged crewmates every three days. Anyone left in rags grumbles each day, a romantic most of all, while a veteran has stopped caring how they look.
function mndLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function mndKit(){if(!CAR||CAR.mnd)return false;if(!canPay(1)){toast(t('mnd.broke'),'bad');return false}CAR.cr-=1;CAR.mnd={th:5,n:0};return true}
function mndThread(){const M=CAR&&CAR.mnd;if(!M||M.th>=10)return false;if(!canPay(1)){toast(t('mnd.broke'),'bad');return false}CAR.cr-=1;M.th=Math.min(10,M.th+5);return true}
function mndMender(){const ok=mndLive().filter(m=>m.st==='ok');return ok.find(m=>m.hby==='knit')||ok.find(m=>m.quirk==='pious')||ok.find(m=>m.quirk==='cook')||ok.slice().sort((a,b)=>(b.mood||0)-(a.mood||0))[0]||null}
function mndWear(){let g=0;for(const m of mndLive()){const j=m.jobs||0;if(m.mndJ===undefined){m.mndJ=j;continue}const d=Math.min(2,Math.max(0,j-m.mndJ));m.mndJ=j;if(d){m.rag=Math.min(10,(m.rag||0)+d);g+=d}}return g}
function mndGrumble(){let n=0;for(const m of mndLive()){if((m.rag||0)<8||m.quirk==='veteran'||m.st==='leave')continue;m.mood=clamp((m.mood||0)-(m.quirk==='romantic'?2:1),0,100);n++}return n}
function mndDay(){const M=CAR&&CAR.mnd;if(!M)return'none';if(M.last!==undefined&&(CAR.day||0)-M.last<3)return'none';
  const want=mndLive().filter(m=>(m.rag||0)>=3).sort((a,b)=>(b.rag||0)-(a.rag||0));if(!want.length)return'none';const s=mndMender();if(!s)return'none';M.last=CAR.day||0;
  if(M.th<=0){radio('m:'+mercName(s),'mnd.out',{});return'out'}let n=0;
  for(const p of want.slice(0,2)){if(M.th<=0)break;M.th--;M.n++;n++;p.rag=Math.max(0,(p.rag||0)-6);if(p!==s){p.mood=clamp((p.mood||0)+1,0,100);bond([s,p],2)}}
  radio('m:'+mercName(s),'mnd.done',{count:n});return'mended'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.mndD===CAR.day)return;if(CAR.mndD!==undefined){mndWear();mndGrumble();mndDay()}CAR.mndD=CAR.day}}
function mndHTML(){if(!CAR||!mndLive().length)return'';const M=CAR.mnd,rg=mndLive().filter(m=>(m.rag||0)>=8).length;
  if(!M)return'<div class="stat">'+th('mnd.title')+' '+B(th('mnd.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{mndKit();renderUI()},{k:'mndbuy'})+'</div>';
  let h='<div class="stat">'+th('mnd.have',{count:M.n})+' '+th('mnd.thread',{count:M.th});if(rg)h+=' '+th('mnd.rags',{count:rg});
  if(M.th<10)h+=' '+B(th('mnd.more')+' '+t('ui.cr',{cr:nf(1)}),()=>{mndThread();renderUI()},{k:'mndth'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+mndHTML()}
