// Round 639: the valley league. Four towns field football sides, and most of the crew follow one of them (loners can't see the point). Every seventh day there's a match on the wireless. Fans of the winners are on top of the world, fans of the losers mope (a hothead takes it worst), and a joker who backed the winners rubs it in. Points add up over each 60-day season; when the last match of the season is played, the champions' fans get a big lift.
const FAN_T=['mill','cedar','otter','salt'];
function fanLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function fanOf(m){if(m.quirk==='loner')return-1;if(m.fan===undefined){let h=7;for(const ch of String(m.id||''))h=(h*37+ch.charCodeAt(0))%9973;m.fan=h%4}return m.fan}
function fanTown(i){return t('site.'+FAN_T[i])}
function fanMatch(w){const i=w%4;return[i,(i+1+Math.floor(w/4)%3)%4]}
function fanDay(rolls){if(!CAR)return'none';const d=CAR.day||0;if(d%7!==6)return'none';const w=Math.floor(d/7);const [h,a]=fanMatch(w);
  const r=rolls?rolls[0]:Math.random();const P=CAR.fanP=CAR.fanP||[0,0,0,0];const ok=fanLive();let win=-1,lose=-1;
  if(r<.45){win=h;lose=a}else if(r<.75){win=a;lose=h}
  if(win<0){P[h]++;P[a]++}else{P[win]+=3;
    const wf=ok.filter(m=>fanOf(m)===win),lf=ok.filter(m=>fanOf(m)===lose);for(const m of wf)m.mood=clamp((m.mood||0)+2,0,100);
    for(const m of lf)m.mood=clamp((m.mood||0)-(m.quirk==='hothead'?2:1),0,100);const j=wf.find(m=>m.quirk==='joker');if(j)for(const m of lf)m.rel[j.id]=clamp((m.rel[j.id]||0)-1,-100,100);
    if(wf.length)radio('m:'+mercName(wf[0]),'fan.win',{town:fanTown(win)})}
  let champ=-1;if(Math.floor((d+7)/60)>Math.floor(d/60)){champ=0;for(let i=1;i<4;i++)if(P[i]>P[champ])champ=i;
    for(const m of ok)if(fanOf(m)===champ)m.mood=clamp((m.mood||0)+3,0,100);radio('ops','fan.champ',{town:fanTown(champ)});CAR.fanP=[0,0,0,0]}
  return{h,a,win,champ}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.fanD===CAR.day)return;if(CAR.fanD!==undefined)fanDay();CAR.fanD=CAR.day}}
function fanHTML(){if(!CAR)return'';if(!fanLive().some(m=>fanOf(m)>=0))return'';const P=CAR.fanP||[0,0,0,0];
  const rows=[0,1,2,3].sort((x,y)=>P[y]-P[x]).map(i=>th('fan.row',{town:fanTown(i),count:P[i]})).join(' · ');return'<div class="stat">'+th('fan.table')+' '+rows+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+fanHTML()}
