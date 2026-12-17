// Round 563: a time capsule. The crew each put something in a tin box and bury it behind the hangar, to dig up a year later. On the day it comes up, the ones still here find their own notes and laugh at themselves. The things left by crew who died are passed round in quiet, and everyone feels it.
function tcpLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function tcpYear(){return SLEN*4}
function tcpBury(){if(!CAR||CAR.tcp||tcpLive().length<3)return false;if(!canPay(1)){toast(t('tcp.broke'),'bad');return false}CAR.cr-=1;
  const L=tcpLive();CAR.tcp={d:CAR.day||0,ids:L.map(m=>m.id)};for(const m of L)m.mood=clamp((m.mood||0)+1,0,100);radio('pilot','pilot.tcp_bury',{});return true}
function tcpDue(){return!!CAR&&!!CAR.tcp&&(CAR.day||0)-CAR.tcp.d>=tcpYear()}
function tcpOpen(){if(!tcpDue())return null;const c=CAR.tcp;delete CAR.tcp;const L=tcpLive();const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  let here=0,lost=0;lost=(c.lost||[]).length;for(const id of c.ids){const m=L.find(x=>x.id===id);if(m){here++;up(m,3);m.loy=(m.loy||0)+1}}
  for(const m of L){if(!c.ids.includes(m.id))up(m,1);up(m,lost)}CAR.tcpN=(CAR.tcpN||0)+1;
  radio('pilot',lost?'pilot.tcp_open_lost':'pilot.tcp_open',{count:here});return{here,lost}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tcpD===CAR.day)return;if(CAR.tcpD!==undefined&&tcpDue())tcpOpen();CAR.tcpD=CAR.day}}
function tcpHTML(){if(!CAR)return'';if(CAR.tcp)return'<div class="stat">'+th('tcp.wait',{days:nf(Math.max(0,tcpYear()-((CAR.day||0)-CAR.tcp.d)))})+'</div>';
  if(tcpLive().length<3)return'';return'<div class="stat">'+th('tcp.title')+' '+B(th('tcp.bury')+' '+t('ui.cr',{cr:nf(1)}),()=>{tcpBury();renderUI()},{k:'tcpbury'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+tcpHTML()}
{const md=mercDies;mercDies=function(m,why){const r=md.apply(this,arguments);if(CAR&&CAR.tcp&&m&&CAR.tcp.ids.includes(m.id)){CAR.tcp.lost=CAR.tcp.lost||[];if(!CAR.tcp.lost.includes(m.id))CAR.tcp.lost.push(m.id)}return r}}
