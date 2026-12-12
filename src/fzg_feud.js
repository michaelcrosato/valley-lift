// ---------------------------------------------------------------- feuds: two of your people who can't stand each other, and it gets worse until you deal with it
const feuds=()=>CAR.feuds||(CAR.feuds=[]);
const feudLive=m=>m&&m.st!=='dead'&&m.st!=='leave'&&!m.away;
function feudOf(m){return feuds().find(f=>f.a===m.id||f.b===m.id)}
function feudStart(a,b){if(feudOf(a)||feudOf(b)||feuds().length>=2)return null;const F={a:a.id,b:b.id,day:CAR.day,lvl:1,apart:0};feuds().push(F);
  a.hist.push({d:CAR.day,k:'hist.feud',v:{name:mercName(b)}});b.hist.push({d:CAR.day,k:'hist.feud',v:{name:mercName(a)}});logE('log.feud_start',{a:mercName(a),b:mercName(b)});return F}
function feudEnd(F,k,v){CAR.feuds=feuds().filter(x=>x!==F);if(k)logE('log.feud_'+k,v||{})}
function feudDay(){const L=CAR.crew.filter(feudLive);
  for(const a of L)for(const b of L)if(a.id<b.id&&(a.rel[b.id]||0)<=-30&&(b.rel[a.id]||0)<=-30&&Math.random()<.5)feudStart(a,b);
  for(const F of feuds().slice()){const a=crewById(F.a),b=crewById(F.b);if(!feudLive(a)||!feudLive(b)){feudEnd(F);continue}
    const A=mercName(a),Bn=mercName(b);
    if(F.apart&&a.assign!==b.assign){if(CAR.day%3===0&&--F.lvl<=0){bond([a,b],25);feudEnd(F,'cooled',{a:A,b:Bn})}continue}
    if(Math.random()>.35)continue;bond([a,b],-6);
    if(F.lvl===1){a.mood=clamp(a.mood-3,0,100);b.mood=clamp(b.mood-3,0,100);moodAll(-1);logE('log.feud_words',{a:A,b:Bn})}
    else if(F.lvl===2){const x=Math.random()<.5?a:b,y=x===a?b:a;y.mood=clamp(y.mood-8,0,100);if(Math.random()<.5)storeTake('parts',1);logE('log.feud_sabotage',{a:mercName(x),b:mercName(y)})}
    else{const x=Math.random()<.5?a:b,y=x===a?b:a;if(y.st==='ok'){y.st='hurt';y.hp=Math.min(y.hp,45);y.hurtT=0}moodAll(-2);logE('log.feud_fight',{a:mercName(x),b:mercName(y)});
      addDecision('feud',{a:A,b:Bn},{a:a.id,b:b.id},['talk','apart','fight','fire_a','fire_b'])}
    F.lvl=Math.min(3,F.lvl+1)}}
function feudTalk(F){const a=crewById(F.a),b=crewById(F.b);if(!a||!b)return'';F.talked=CAR.day;const ch=.35+(CAR.pilot.lvl>=10?.15:0)+(CAR.pet?.1:0)-(a.quirk==='hothead'||b.quirk==='hothead'?.15:0);
  if(Math.random()<ch){a.rel[b.id]=b.rel[a.id]=0;feudEnd(F,'talked',{a:mercName(a),b:mercName(b)});deed('mercy',1);return'ok'}F.lvl=Math.min(3,F.lvl+1);logE('log.feud_talk_fail',{a:mercName(a),b:mercName(b)});return'no'}
function feudApart(F){const a=crewById(F.a),b=crewById(F.b);if(!a||!b)return;F.apart=1;if(a.assign===b.assign){const y=a.lvl<b.lvl?a:b;y.assign=y.assign==='base'?'squad':'base';if(HL)HL.mercs=(HL.mercs||[]).filter(x=>x!==y||y.assign==='squad')}
  logE('log.feud_apart',{a:mercName(a),b:mercName(b)})}
EVR.feud=(o,d)=>{const F=feuds().find(x=>x.a===d.a&&x.b===d.b);const a=crewById(d.a),b=crewById(d.b);if(!F||!a||!b)return;
  if(o==='talk')feudTalk(F);else if(o==='apart')feudApart(F);
  else if(o==='fight'){const aw=Math.random()<.5+(a.lvl-b.lvl)*.05,w=aw?a:b,l=aw?b:a;l.st='hurt';l.hp=Math.min(l.hp,35);l.hurtT=0;w.mood=clamp(w.mood+6,0,100);a.rel[b.id]=b.rel[a.id]=-5;deed('ruth',1);feudEnd(F,'fought',{a:mercName(w),b:mercName(l)})}
  else{const go=o==='fire_a'?a:b,st=go===a?b:a;feudEnd(F);st.mood=clamp(st.mood+8,0,100);moodAll(-2);dismiss(go.id)}};
function feudHTML(){const L=feuds();if(!L.length)return'';let h=`<h3>${th('feud.title')}</h3>`;
  L.forEach((F,i)=>{const a=crewById(F.a),b=crewById(F.b);if(!a||!b)return;h+=`<div class="item"><p>${th('feud.line',{a:mercName(a),b:mercName(b)})} ${chip(th('feud.lvl.'+F.lvl),F.lvl>=3?'#ff7a6a':F.lvl===2?'#ffd35a':'#9cf')}</p>`;
    if(F.apart)h+=`<p class="small">${th('feud.apart_note')}</p>`;
    h+=`<div class="row">${B(th('feud.talk'),()=>{feudTalk(F);renderUI()},{k:'fdt'+i,off:F.talked===CAR.day})}${F.apart?'':B(th('feud.apart'),()=>{feudApart(F);renderUI()},{k:'fda'+i})}</div></div>`});
  return h}
{const cr=TAB.crew;TAB.crew=()=>feudHTML()+cr()}
