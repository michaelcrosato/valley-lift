// Round 572: a horseshoe pit. Outside winter, every few days the crew pitch horseshoes in teams of two. Partners always play on the same side and play better for it. Tough and swift crew have a steadier arm, a ringer gets a cheer, and the pilot can pitch a shoe too.
function hshLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function hshBuy(){if(!CAR||CAR.hshPit)return false;if(!canPay(2)){toast(t('hsh.broke'),'bad');return false}CAR.cr-=2;CAR.hshPit=true;return true}
function hshReady(){return!!CAR&&!!CAR.hshPit&&seasonOf()!=='winter'&&hshLive().length>=2&&(CAR.hshLast===undefined||(CAR.day||0)-CAR.hshLast>=4)}
function hshTeams(){const L0=hshLive();const o=(CAR.hshRot||0)%Math.max(1,L0.length);const L=L0.slice(o).concat(L0.slice(0,o));
  if(L.length<4)return[[L[0]],[L[1]]];const used=new Set(),T=[];
  for(const m of L){if(used.has(m))continue;const p=L.find(x=>x!==m&&!used.has(x)&&m.partner!==undefined&&x.id===m.partner);if(p){used.add(m);used.add(p);T.push([m,p])}}
  const rest=L.filter(m=>!used.has(m));for(let i=0;i+1<rest.length;i+=2)T.push([rest[i],rest[i+1]]);return T.slice(0,2)}
function hshPair(T){return T.length===2&&T[0].partner===T[1].id}
function hshGame(roll){if(!hshReady())return'none';CAR.hshLast=CAR.day||0;const T=hshTeams();CAR.hshRot=(CAR.hshRot||0)+1;
  const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};const r0=roll==null?Math.random():roll;let k=0;const sc=[0,0];
  T.forEach((team,ti)=>{for(const m of team){for(let s=0;s<2;s++){const raw=Math.floor(((r0+k*.29)%1)*4);k++;
    sc[ti]+=raw+(m.trait==='tough'||m.trait==='swift'?1:0)+(hshPair(team)?1:0);if(raw===3){up(m,1);CAR.hshRing=(CAR.hshRing||0)+1}}}});
  for(const team of T)for(const m of team)up(m,1);
  if(sc[0]===sc[1])return'tie';const w=sc[0]>sc[1]?T[0]:T[1];for(const m of w)up(m,2);
  if(hshPair(w))for(const m of w)up(m,1);radio('m:'+mercName(w[0]),hshPair(w)?'hsh.pair_win':'hsh.win',{});return'win'}
function hshPilot(roll){if(!CAR||!CAR.hshPit||CAR.hshPD===CAR.day||seasonOf()==='winter')return'none';CAR.hshPD=CAR.day;const r=roll==null?Math.random():roll;
  if(r<.25){CAR.hshPR=(CAR.hshPR||0)+1;for(const m of hshLive())m.mood=clamp((m.mood||0)+1,0,100);radio('pilot','pilot.hsh_ringer',{});return'ringer'}return'miss'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.hshD===CAR.day)return;if(CAR.hshD!==undefined&&hshReady())hshGame();CAR.hshD=CAR.day}}
function hshHTML(){if(!CAR)return'';if(!CAR.hshPit)return'<div class="stat">'+th('hsh.title')+' '+B(th('hsh.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{hshBuy();renderUI()},{k:'hshbuy'})+'</div>';
  if(seasonOf()==='winter')return'<div class="stat">'+th('hsh.snow')+'</div>';
  return'<div class="stat">'+th('hsh.have')+(CAR.hshRing?' '+th('hsh.rings',{count:CAR.hshRing}):'')+(CAR.hshPR?' '+th('hsh.pr',{count:CAR.hshPR}):'')+(CAR.hshPD===CAR.day?'':' '+B(th('hsh.pitch'),()=>{hshPilot();renderUI()},{k:'hshpitch'}))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+hshHTML()}
