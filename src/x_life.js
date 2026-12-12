// ---------------------------------------------------------------- crew life: fatigue, quirks, scars, partners, leave, and what happens around the fire each night
const QUIRKS=['joker','loner','pious','gambler','romantic','hothead','veteran','cook','storyteller','homesick'];
const SCARS={shaky:{acc:.88},deaf:{acc:.95},hardened:{acc:1.06},limp:{},nightmares:{}};
function ensureLife(m){if(!m)return m;if(!m.quirk)m.quirk=pick(QUIRKS);if(m.fat===undefined)m.fat=0;if(!m.scars)m.scars=[];return m}
const lifeCrew=()=>CAR?CAR.crew.filter(m=>m.st!=='dead').map(ensureLife):[];
// how well someone shoots today: tired is worse, inspired is better, old wounds count
function lifeAcc(m){let k=(1-(m.fat||0)/260)*loyAcc(m);if(m.mood>80)k*=1.08;for(const s of m.scars||[])k*=(SCARS[s]&&SCARS[s].acc)||1;return k}
const tooTired=m=>(m.fat||0)>=85;
// a job done: everyone who went is more tired, a limp makes it worse
function lifeJob(list){for(const m of list){ensureLife(m);m.fat=clamp(m.fat+(m.scars.includes('limp')?24:16),0,100)}}
// rest: anyone not out in the field gets their breath back, faster with better bunks
function lifeRest(dt){if(!CAR)return;const out=new Set((HL?HL.mercs:[]).concat(G.ents.filter(e=>e.k==='merc').map(e=>e.m)));
  const k=(.05+bldLv('bunk')*.02)*dt;for(const m of CAR.crew){if(out.has(m)||!m.fat)continue;m.fat=Math.max(0,m.fat-k*(m.assign==='idle'?1.6:1))}}
// a bad wound can leave a mark
function lifeWound(m){ensureLife(m);if(Math.random()>.35)return;const left=Object.keys(SCARS).filter(s=>!m.scars.includes(s));if(!left.length)return;
  const s=pick(left);m.scars.push(s);m.hist.push({d:CAR.day,k:'hist.scar',v:{scar:t('scar.'+s)}});logE('log.life_scar',{name:mercName(m),scar:t('scar.'+s)})}
// someone close died
function lifeGrief(dead){for(const o of CAR.crew){if(o.partner!==dead.id)continue;o.partner=null;o.mood=clamp(o.mood-45,0,100);o.hist.push({d:CAR.day,k:'hist.lost_partner',v:{name:mercName(dead)}});
  logE('log.life_grief',{name:mercName(o),other:mercName(dead)});ensureLife(o);if(!o.scars.includes('nightmares')&&Math.random()<.5)o.scars.push('nightmares')}}
// the evening: a few pairs spend time together, and what they get up to depends on who they are
function lifeDay(){if(!CAR)return;const crew=lifeCrew(),home=crew.filter(m=>m.st==='ok'||m.st==='hurt');let lines=0;const note=(k,v)=>{if(lines++<3)logE(k,v)};
  for(const m of crew){if(m.st==='leave'&&CAR.day>=(m.leaveUntil||0)){m.st='ok';m.fat=0;m.mood=clamp(m.mood+30,0,100);m.hist.push({d:CAR.day,k:'hist.back_from_leave'});radio('ops','ops.back_from_leave',{name:mercName(m)})}}
  for(const m of home){
    if(m.quirk==='homesick')m.mood=clamp(m.mood-3,0,100);
    if(m.quirk==='loner'&&home.length>5)m.mood=clamp(m.mood-2,0,100);
    if(m.scars.includes('nightmares'))m.mood=clamp(m.mood-3,0,100);
    if(m.fat>70)m.mood=clamp(m.mood-2,0,100);
    if(m.quirk==='pious'&&m.mood<50)m.mood=clamp(m.mood+4,0,100);
    if(m.partner&&home.some(o=>o.id===m.partner))m.mood=clamp(m.mood+3,0,100)}
  const cook=home.find(m=>m.quirk==='cook'&&m.st==='ok');if(cook&&home.length>2){moodAll(2,home);note('log.life_cook',{name:mercName(cook)})}
  const pairs=Math.min(3,home.length>>1);for(let i=0;i<pairs;i++){const a=pick(home),b=pick(home.filter(o=>o!==a));if(b)social(a,b,note)}
  // someone at the end of their rope walks out, and takes something with them
  for(const m of home.slice()){if(m.mood<15&&m.st==='ok'&&!isLoyal(m)&&Math.random()<.35){const took=Math.min(Math.round(CAR.cr*.04/10)*10,900);if(took>0)CAR.cr-=took;
    radio('ops','ops.deserted',{name:mercName(m),cr:nf(took)});logE('log.life_deserted',{name:mercName(m),cr:nf(took)});m.hist.push({d:CAR.day,k:'hist.deserted'});dismiss(m.id)}}}
function social(a,b,note){const q=[a.quirk,b.quirk],A=mercName(a),Bn=mercName(b);
  if(q.includes('hothead')&&Math.random()<.45){bond([a,b],-10);moodAll(-3,[a,b]);note('log.life_argue',{a:A,b:Bn})}
  else if(q.includes('gambler')&&Math.random()<.6){const w=Math.random()<.5?a:b,l=w===a?b:a;w.mood=clamp(w.mood+5,0,100);l.mood=clamp(l.mood-5,0,100);bond([a,b],Math.random()<.5?3:-4);note('log.life_cards',{a:mercName(w),b:mercName(l)})}
  else if(q.includes('joker')){bond([a,b],7);moodAll(3,[a,b]);note('log.life_joke',{a:q[0]==='joker'?A:Bn,b:q[0]==='joker'?Bn:A})}
  else if(q.includes('storyteller')){bond([a,b],6);note('log.life_story',{a:q[0]==='storyteller'?A:Bn,b:q[0]==='storyteller'?Bn:A})}
  else if(q.includes('veteran')&&(a.lvl<3||b.lvl<3)){const y=a.lvl<b.lvl?a:b;mercXP(y,30);bond([a,b],5);note('log.life_teach',{a:mercName(y===a?b:a),b:mercName(y)})}
  else if(q.includes('loner')){bond([a,b],1);note('log.life_quiet',{a:A,b:Bn})}
  else{bond([a,b],4);note('log.life_talk',{a:A,b:Bn})}
  if((q.includes('romantic')||Math.random()<.15)&&!a.partner&&!b.partner&&(a.rel[b.id]||0)>55&&(b.rel[a.id]||0)>55&&Math.random()<.35)
    addDecision('partners',{a:A,b:Bn},{a:a.id,b:b.id},['yes','no'])}
// requests the crew bring to you
EVR.leave=(o,d)=>{const m=crewById(d.m);if(!m)return;if(o==='yes'){m.st='leave';m.leaveUntil=CAR.day+1;m.hist.push({d:CAR.day,k:'hist.leave'});if(HL)HL.mercs=HL.mercs.filter(x=>x!==m)}
  else{m.mood=clamp(m.mood-15,0,100);m.hist.push({d:CAR.day,k:'hist.leave_denied'})}};
EVR.relative=(o,d)=>{const m=crewById(d.m);if(!m)return;if(o!=='yes'){m.mood=clamp(m.mood-6,0,100);return}if(CAR.crew.length>=crewCap()){toast(t('ui.crew_full'),'bad');return}
  const r=ensureLife(d.r);r.rel[m.id]=60;m.rel[r.id]=60;r.hist.push({d:CAR.day,k:'hist.family',v:{name:mercName(m)}});CAR.crew.push(r);m.mood=clamp(m.mood+12,0,100);radio('ops','ops.hired',{name:mercName(r),role:t('role.'+r.role)})};
EVR.partners=(o,d)=>{const a=crewById(d.a),b=crewById(d.b);if(!a||!b)return;if(o==='yes'){a.partner=b.id;b.partner=a.id;moodAll(12,[a,b]);a.hist.push({d:CAR.day,k:'hist.partners',v:{name:mercName(b)}});b.hist.push({d:CAR.day,k:'hist.partners',v:{name:mercName(a)}})}
  else{moodAll(-10,[a,b]);bond([a,b],-5)}};
function lifeEvents(list,crew){crew=crew.map(ensureLife).filter(m=>m.st==='ok');
  if(crew.some(m=>m.quirk==='homesick'&&m.mood<45||m.fat>75))list.push(['leave',2.5]);if(crew.length&&CAR.crew.length<crewCap())list.push(['relative',.9])}
function runLife(k){const crew=lifeCrew().filter(m=>m.st==='ok');
  if(k==='leave'){const m=crew.find(m=>m.quirk==='homesick'&&m.mood<45)||crew.slice().sort((a,b)=>b.fat-a.fat)[0];if(!m)return true;addDecision('leave',{name:mercName(m)},{m:m.id},['yes','no']);return true}
  if(k==='relative'){const m=pick(crew);if(!m)return true;const r=genMerc();r.n2=m.n2;r.fee=0;r.wage=Math.round(r.wage*.85/5)*5;addDecision('relative',{name:mercName(m),other:mercName(r),role:t('role.'+r.role)},{m:m.id,r},['yes','no']);return true}
  return false}
