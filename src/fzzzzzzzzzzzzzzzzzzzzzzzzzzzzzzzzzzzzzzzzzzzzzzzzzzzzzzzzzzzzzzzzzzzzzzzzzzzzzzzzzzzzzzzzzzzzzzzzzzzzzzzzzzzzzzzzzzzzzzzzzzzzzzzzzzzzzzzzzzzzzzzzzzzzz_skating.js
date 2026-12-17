// Round 569: skating on the frozen pond. In winter, every few days the crew go out on the ice. Swift crew glide, everyone else wobbles, and someone usually lands on their backside. Late in winter the ice thins. If someone goes through, a tough crewmate pulls them out, but they come back with a chill.
function sktLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function sktReady(){return!!CAR&&seasonOf()==='winter'&&sktLive().length>=2&&(CAR.sktLast===undefined||(CAR.day||0)-CAR.sktLast>=4)}
function sktLate(){return((CAR.day||0)%SLEN)>=SLEN-3}
function sktGo(roll,ice){if(!sktReady())return'none';CAR.sktLast=CAR.day||0;const L=sktLive();const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  for(const m of L)up(m,m.trait==='swift'?3:1);
  if(sktLate()&&(ice==null?Math.random():ice)<.15){const v=L.find(m=>m.trait!=='swift')||L[0];up(v,-3);if(typeof clCatch==='function')clCatch(v);
    const r=L.find(m=>m!==v&&m.trait==='tough');if(r){up(r,2);r.loy=(r.loy||0)+1;radio('m:'+mercName(r),'skt.rescue',{name:mercName(v)});return'rescued'}
    radio('pilot','pilot.skt_through',{name:mercName(v)});return'through'}
  if((roll==null?Math.random():roll)<.2){const f=L.find(m=>m.trait!=='swift');if(f){up(f,-2);radio('m:'+mercName(f),'skt.fall',{});return'fall'}}
  return'glide'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.sktD===CAR.day)return;if(CAR.sktD!==undefined&&sktReady())sktGo();CAR.sktD=CAR.day}}
function sktHTML(){if(!CAR||seasonOf()!=='winter'||sktLive().length<2)return'';return'<div class="stat">'+th(sktLate()?'skt.thin':'skt.title')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+sktHTML()}
