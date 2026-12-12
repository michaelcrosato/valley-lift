// ---------------------------------------------------------------- what each hired hand wants out of this life, and how loyal they are to you
const GOALS=['revenge','fame','money','home','drill','kills'];
const LOYAL=70;
// pick a goal that fits the person: the homesick want home, hotheads want a score settled, the greedy want money
function newGoal(m){const w={revenge:1,fame:1,money:1,home:1,drill:1,kills:1};
  if(m.quirk==='homesick')w.home+=3;if(m.quirk==='hothead')w.revenge+=2;if(m.quirk==='gambler')w.money+=2;if(m.quirk==='veteran')w.drill-=.8;if(m.lvl<3)w.drill+=1.5;if(m.role==='gunner'||m.role==='rifle')w.kills+=1;
  let s=0;for(const k in w)s+=Math.max(0,w[k]);let r=Math.random()*s,k='fame';for(const q of GOALS){r-=Math.max(0,w[q]);if(r<=0){k=q;break}}
  const g={k,n:0};
  if(k==='revenge'){g.f=pick(FACS);g.need=3}
  else if(k==='fame'){g.need=6;g.from=m.jobs}
  else if(k==='money'){g.need=Math.round(m.wage*12/50)*50}
  else if(k==='home'){g.site=m.home||(m.home=pick(SITES.filter(s=>s.type==='town')).id);g.need=1}
  else if(k==='drill')g.need=3;
  else{g.need=15;g.from=m.kills}
  m.goal=g;return g}
function ensureGoal(m){if(!m||m.st==='dead')return m;if(m.loy===undefined)m.loy=40;if(!m.goal&&!(m.gw>CAR.day))newGoal(m);return m}
// how far along they are, as a number the card can show
function goalProg(m){const g=m.goal;if(!g)return 0;if(g.k==='fame')return Math.max(0,m.jobs-g.from);if(g.k==='kills')return Math.max(0,m.kills-g.from);return g.n}
function goalLine(m){const g=m.goal;if(!g)return t('goal.none');const v={n:goalProg(m),need:g.need};
  if(g.k==='revenge')v.fac=facName(g.f);if(g.k==='money'){v.cr=nf(g.need);v.have=nf(g.n)}if(g.k==='home')v.site=siteName(g.site);return t('goal.'+g.k,v)}
function goalDone(m){const g=m.goal;if(!g)return;m.loy=clamp(m.loy+35,0,100);m.mood=clamp(m.mood+20,0,100);
  const v={fac:g.f?facName(g.f):'',site:g.site?siteName(g.site):''};m.hist.push({d:CAR.day,k:'hist.goal.'+g.k,v});
  radio('m:'+mercName(m),'mg.'+g.k,v);logE('log.goal_done',{name:mercName(m)});m.goal=null;m.gw=CAR.day+2;saveCareer()}
function goalCheck(m){const g=m.goal;if(g&&g.k!=='money'&&goalProg(m)>=g.need)goalDone(m)}
// a job finished: settle scores, count the work, and notice who you worked for
function goalsJob(job,sq){for(const m of sq){ensureGoal(m);const g=m.goal;
    if(g&&g.k==='revenge'&&job.rep&&job.rep[g.f]<0)g.n++;
    if(g&&g.k==='revenge'&&job.client===g.f){m.loy=clamp(m.loy-8,0,100);m.mood=clamp(m.mood-6,0,100);logE('log.goal_sour',{name:mercName(m),fac:facName(g.f)})}
    else m.loy=clamp(m.loy+1,0,100);
    goalCheck(m)}}
// every day: pay goes into the savings goal, the drill post counts, loyalty drifts with mood
function goalsDay(){if(!CAR)return;for(const m of CAR.crew){if(m.st==='dead')continue;ensureGoal(m);const g=m.goal;
    if(m.mood>65)m.loy=clamp(m.loy+1,0,100);else if(m.mood<30)m.loy=clamp(m.loy-2,0,100);
    if(!g)continue;
    if(g.k==='drill'&&m.assign==='base'&&m.st==='ok'&&postOf(m)==='drill'){g.n++;goalCheck(m)}
    if(g.k==='money'&&m.st!=='leave'){g.n+=m.wage;if(g.n>=g.need&&!g.asked){g.asked=1;addDecision('goalcash',{name:mercName(m),cr:nf(m.wage*2)},{m:m.id},['bonus','farewell'])}}
    if(g.k==='kills'||g.k==='fame')goalCheck(m)}}
EVR.goalcash=(o,d)=>{const m=crewById(d.m);if(!m||!m.goal)return;
  if(o==='bonus'){if(!canPay(m.wage*2)){toast(t('ui.need_cr',{cr:nf(m.wage*2)}),'bad');m.goal.asked=0;return}money(-m.wage*2);goalDone(m)}
  else{const it=rollItem(CAR.pilot.lvl+1,{boost:.4}),best=FACS.slice().sort((a,b)=>rep(b)-rep(a))[0];gainItem(it);addRep(best,6);
    radio('m:'+mercName(m),'mg.farewell',{item:itemName(it),fac:facName(best)});logE('log.goal_farewell',{name:mercName(m),item:itemName(it),fac:facName(best)});dismiss(m.id)}};
// carrying someone home: land in their town with them aboard
function updGoals(dt){if(!CAR||!HL||!HL.mercs.length||!landedOK(HL))return;G.goalT=(G.goalT||0)-dt;if(G.goalT>0)return;G.goalT=1;
  for(const m of HL.mercs.slice()){const g=ensureGoal(m).goal;if(!g||g.k!=='home')continue;const s=SITE[g.site];if(s&&Math.hypot(HL.x-s.x,HL.z-s.z)<s.ro+40){g.n=1;goalDone(m)}}}
const isLoyal=m=>(m.loy||0)>=LOYAL;
const loyAcc=m=>1+((m.loy===undefined?40:m.loy)-40)/600;
function goalHTML(m){ensureGoal(m);const lc=m.loy>=LOYAL?'#9effb0':m.loy<25?'#ff6a5a':'#ffd35a';
  return `<div class="stat"><span>${th('m.loyalty')}</span>${barH(m.loy/100,lc)}</div><p class="small"><b>${esc(goalLine(m))}</b></p>`}
