// Round 622: the spring clear-out. On the third day of every spring the whole crew turn out the bunkhouse. The tidy-minded (the pious and the cooks) enjoy it most, most people don't mind, and loners just get on with it. A greedy merc may refuse to throw anything away, which annoys everyone else. Something always turns up behind the bunks: sometimes a few forgotten credits, sometimes an old photo that the longest-serving merc remembers fondly.
function sclLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function sclDay(rolls){if(!CAR)return'none';const d=CAR.day||0;if(d%(SLEN*4)!==2||CAR.sclLast===d)return'none';const ok=sclLive();if(ok.length<2)return'none';
  CAR.sclLast=d;let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};const hoard=[];
  for(const m of ok){if(m.trait==='greedy'&&R()<.5){hoard.push(m);continue}up(m,m.quirk==='pious'||m.quirk==='cook'?2:m.quirk==='loner'?0:1)}
  for(const h of hoard)for(const m of ok)if(m!==h)m.rel[h.id]=clamp((m.rel[h.id]||0)-1,-100,100);
  if(hoard.length)radio('m:'+mercName(ok.find(m=>!hoard.includes(m))||ok[0]),'scl.hoard',{});
  const f=R();let found='none';
  if(f<.3){const n=Math.floor(f*10)+1;CAR.cr+=n;found='cr';CAR.sclCr=(CAR.sclCr||0)+n}
  else if(f<.5){const old=ok.slice().sort((a,b)=>(b.quirk==='veteran')-(a.quirk==='veteran')||(b.jobs||0)-(a.jobs||0))[0];up(old,2);found='photo';radio('m:'+mercName(old),'scl.photo',{})}
  CAR.sclN=(CAR.sclN||0)+1;return{found,hoard:hoard.length}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.sclD===CAR.day)return;if(CAR.sclD!==undefined)sclDay();CAR.sclD=CAR.day}}
function sclHTML(){if(!CAR||sclLive().length<2||seasonOf()!=='spring')return'';const d=(CAR.day||0)%(SLEN*4);
  if(d<2)return'<div class="stat">'+th('scl.soon',{count:2-d})+'</div>';if(d===2&&CAR.sclLast===CAR.day)return'<div class="stat">'+th('scl.done')+'</div>';return''}
{const cr=TAB.crew;TAB.crew=()=>cr()+sclHTML()}
