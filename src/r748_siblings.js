// Round 748: family back home. Some of your crew have a brother or sister still living in the town they come from. Now and then word comes that the family is short of something: a few crates of food, medicine, timber or fuel. Land in that town with the goods in your hold within six days and hand them over, and your crewmate won't forget it. Let the days run out and they will be hurt that you didn't make the trip.
const TSB_P=2,TSB_OF=5,TSB_GAP=12,TSB_DUE=6,TSB_JOY=10,TSB_HURT=-6,TSB_ASK=.1,TSB_G=['food','meds','timber','fuel'];
function tsbHash(k){let h=0;k=String(k);for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))|0;return Math.abs(h)}
function tsbHas(m){return!!(m&&m.id!==undefined&&tsbHash(m.id)%TSB_OF<TSB_P)}
function tsbName(m){return NAMES1[tsbHash('s'+m.id)%NAMES1.length]}
function tsbBy(id){return(CAR&&CAR.crew||[]).find(m=>String(m.id)===String(id))||null}
function tsbOf(mid){return CAR&&CAR.tsb&&CAR.tsb[mid]||null}
function tsbAsk(m){if(!CAR||!tsbHas(m)||tsbOf(m.id)||m.st==='dead')return null;const home=thtOf(m);if(!home)return null;const d=CAR.day||0,h=tsbHash(m.id+':'+d);
  const r={g:TSB_G[h%TSB_G.length],n:3+(h>>3)%3,due:d+TSB_DUE,sid:home};CAR.tsb=CAR.tsb||{};CAR.tsb[m.id]=r;CAR.tsbL=CAR.tsbL||{};CAR.tsbL[m.id]=d;
  radio('ops','tsb.ask',{name:mercName(m),sib:tsbName(m),n:r.n,good:goodName(r.g),place:siteName(home),days:TSB_DUE});return r}
function tsbHand(mid){const r=tsbOf(mid),m=tsbBy(mid);if(!r||!m||(holdOf()[r.g]||0)<r.n)return false;addHold(r.g,-r.n);delete CAR.tsb[mid];m.mood=clamp(m.mood+TSB_JOY,0,100);
  const s=SITE[r.sid];if(s&&s.own&&FAC[s.own])addRep(s.own,1);radio('ops','tsb.done',{name:mercName(m),sib:tsbName(m),place:siteName(r.sid)});return true}
function tsbAt(sid){return!!(HL&&SITE[sid]&&atTown(HL,sid))}
function tsbGive(mid){const r=tsbOf(mid);return!!(r&&tsbAt(r.sid)&&tsbHand(mid))}
function tsbDay(){if(!CAR)return 0;const d=CAR.day||0;let n=0;
  for(const mid in CAR.tsb||{}){const r=CAR.tsb[mid],m=tsbBy(mid);if(!m||m.st==='dead'){delete CAR.tsb[mid];continue}
    if(d>r.due){delete CAR.tsb[mid];m.mood=clamp(m.mood+TSB_HURT,0,100);radio('ops','tsb.miss',{name:mercName(m),sib:tsbName(m)})}}
  for(const m of CAR.crew||[]){if(!tsbHas(m)||tsbOf(m.id)||m.st==='dead')continue;const L=CAR.tsbL&&CAR.tsbL[m.id];if(L!==undefined&&d-L<TSB_GAP)continue;if(Math.random()<TSB_ASK&&tsbAsk(m))n++}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tsbD===CAR.day)return;if(CAR.tsbD!==undefined)tsbDay();CAR.tsbD=CAR.day}}
function tsbHTML(){if(!CAR)return'';const fam=(CAR.crew||[]).filter(m=>tsbHas(m)&&m.st!=='dead');if(!fam.length)return'';
  let h='<h3>'+th('tsb.title')+'</h3><div class="item"><p class="small">'+th('tsb.line')+'</p>';const d=CAR.day||0;
  for(const m of fam){const r=tsbOf(m.id),home=thtOf(m);
    if(!r){h+='<p class="small">'+th('tsb.quiet',{name:mercName(m),sib:tsbName(m),place:home?siteName(home):'?'})+'</p>';continue}
    h+='<p>'+th('tsb.need',{name:mercName(m),sib:tsbName(m),n:r.n,good:goodName(r.g),place:siteName(r.sid),days:Math.max(0,r.due-d)})+'</p>';
    if(tsbAt(r.sid))h+=B(th('tsb.give',{sib:tsbName(m)}),()=>{tsbGive(m.id);renderUI()},{k:'tsb_'+m.id,off:(holdOf()[r.g]||0)<r.n})}
  return h+'</div>'}
{const cr0=TAB.crew;TAB.crew=()=>cr0()+tsbHTML()}
