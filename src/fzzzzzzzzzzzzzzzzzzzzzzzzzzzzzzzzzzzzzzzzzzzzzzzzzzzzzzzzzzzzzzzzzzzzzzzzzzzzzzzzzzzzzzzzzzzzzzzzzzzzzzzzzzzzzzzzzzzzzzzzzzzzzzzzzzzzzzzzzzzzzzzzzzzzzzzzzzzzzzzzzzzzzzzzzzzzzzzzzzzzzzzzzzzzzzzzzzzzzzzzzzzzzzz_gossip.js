// Round 630: gossip. A joker or storyteller in the crew can't keep quiet for long. Every third day one of them may whisper about a crewmate they don't much like (or anyone, if they like everyone) to a third. The listener thinks a little less of the target, unless they're close friends with the target, in which case they think less of the gossip instead. Sometimes the target hears about it. You can post a rule against gossip: it cuts how often it happens, but the gossip sulks a little when they have to hold it in.
function gspLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function gspSet(on){if(!CAR)return;CAR.gspBan=!!on}
function gspAdj(a,b,n){a.rel[b.id]=clamp((a.rel[b.id]||0)+n,-100,100)}
function gspDay(rolls){if(!CAR)return'none';if((CAR.day||0)%3)return'none';const ok=gspLive();if(ok.length<3)return'none';
  let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const g=ok.find(m=>m.quirk==='joker'||m.quirk==='storyteller');if(!g)return'none';
  const r=R();if(r>=(CAR.gspBan?.25:.5)){if(CAR.gspBan&&r<.5){g.mood=clamp((g.mood||0)-1,0,100);return'hushed'}return'quiet'}
  const others=ok.filter(m=>m!==g);const dis=others.filter(m=>(g.rel[m.id]||0)<10);const pool=dis.length?dis:others;
  const tgt=pool[Math.min(pool.length-1,Math.floor(R()*pool.length))];const ls=others.filter(m=>m!==tgt);const l=ls[Math.min(ls.length-1,Math.floor(R()*ls.length))];
  let out;if((l.rel[tgt.id]||0)>=30){gspAdj(l,g,-2);out='defended'}else{gspAdj(l,tgt,-2);out='spread'}
  CAR.gspN=(CAR.gspN||0)+1;let caught=false;
  if(R()<.2){caught=true;gspAdj(tgt,g,-4);if(tgt.quirk==='hothead'){tgt.mood=clamp((tgt.mood||0)-1,0,100);radio('m:'+mercName(tgt),'gsp.caught',{name:mercName(g)})}}
  return{out,g,tgt,l,caught}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.gspD===CAR.day)return;if(CAR.gspD!==undefined)gspDay();CAR.gspD=CAR.day}}
function gspHTML(){if(!CAR)return'';const g=gspLive().find(m=>m.quirk==='joker'||m.quirk==='storyteller');if(!g&&!CAR.gspBan)return'';
  return'<div class="stat">'+th(CAR.gspBan?'gsp.on':'gsp.off')+' '+B(th(CAR.gspBan?'gsp.lift':'gsp.post'),()=>{gspSet(!CAR.gspBan);renderUI()},{k:'gspT'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+gspHTML()}
