// ---------------------------------------------------------------- events: the basin does things without asking you
// Decisions wait in CAR.dec until the player answers them in the hub. Each one is plain data, so it survives a save.
const EVR={};
function addDecision(k,v,data,opts){if(!CAR)return;CAR.dec=CAR.dec||[];if(CAR.dec.some(d=>d.k===k&&JSON.stringify(d.data)===JSON.stringify(data)))return;
  CAR.dec.push({id:uid(),k,v:v||{},data:data||{},opts,day:CAR.day});radio('ops','ops.decision',{title:t('ev.'+k+'.title',v)});SFX.radio&&SFX.radio();if(typeof uiRefresh==='function')uiRefresh()}
function decide(id,i){const d=(CAR.dec||[]).find(x=>x.id===id);if(!d)return;CAR.dec=CAR.dec.filter(x=>x!==d);const fn=EVR[d.k];if(fn)fn(d.opts[i],d.data,d);logE('log.decided',{title:t('ev.'+d.k+'.title',d.v),choice:t('ev.'+d.k+'.'+d.opts[i],d.v)});saveCareer()}
const crewById=id=>CAR.crew.find(m=>m.id===id);
// someone asks for more money
EVR.raise=(o,d)=>{const m=crewById(d.m);if(!m)return;if(o==='yes'){m.wage=Math.round(m.wage*1.25/5)*5;m.mood=clamp(m.mood+25,0,100);m.hist.push({d:CAR.day,k:'hist.raise'})}
  else if(o==='no'){m.mood=clamp(m.mood-18,0,100);if(m.mood<15){radio('ops','ops.quit',{name:mercName(m)});dismiss(m.id)}}else{m.hist.push({d:CAR.day,k:'hist.let_go'});dismiss(m.id)}};
// two crew who cannot stand each other
EVR.fight=(o,d)=>{const a=crewById(d.a),b=crewById(d.b);if(!a||!b)return;
  if(o==='a'){b.mood=clamp(b.mood-22,0,100);a.mood=clamp(a.mood+6,0,100);b.hist.push({d:CAR.day,k:'hist.lost_fight',v:{name:mercName(a)}})}
  else if(o==='b'){a.mood=clamp(a.mood-22,0,100);b.mood=clamp(b.mood+6,0,100);a.hist.push({d:CAR.day,k:'hist.lost_fight',v:{name:mercName(b)}})}
  else{bond([a,b],18);moodAll(-6,[a,b]);a.hist.push({d:CAR.day,k:'hist.made_peace',v:{name:mercName(b)}});b.hist.push({d:CAR.day,k:'hist.made_peace',v:{name:mercName(a)}})}};
// a soldier wants to change sides
EVR.defector=(o,d)=>{if(o!=='yes')return;if(CAR.crew.length>=crewCap()){toast(t('ui.crew_full'),'bad');return}const m=d.m;m.hist.push({d:CAR.day,k:'hist.defected',v:{fac:facName(d.f)}});CAR.crew.push(m);addRep(d.f,-8);radio('ops','ops.hired',{name:mercName(m),role:t('role.'+m.role)})};
// a trader with something rare
EVR.trader=(o,d)=>{if(o!=='yes')return;if(!canPay(d.price)){toast(t('ui.need_cr',{cr:nf(d.price)}),'bad');CAR.dec.push({id:uid(),k:'trader',v:d.v0,data:d,opts:['yes','no'],day:CAR.day});return}money(-d.price);gainItem(d.it);toast(t('ui.bought',{item:itemName(d.it)}),'r'+d.it.r)};
// a faction that hates you offers to start over, for a price
EVR.truce=(o,d)=>{if(o!=='yes')return;if(!canPay(d.price)){toast(t('ui.need_cr',{cr:nf(d.price)}),'bad');return}money(-d.price);CAR.fac[d.f].rep=Math.max(CAR.fac[d.f].rep,-15);CAR.seen['st'+d.f]=standing(d.f);radio('fac:'+d.f,'fac.truce')};
// the smugglers offer a cut of a run you never fly
EVR.cut=(o,d)=>{if(o!=='yes')return;money(d.cr);addRep('auth',-7);addRep('salt',4)};
// a town asks you to keep its road open for a monthly fee
EVR.protect=(o,d)=>{if(o!=='yes')return;CAR.prot=CAR.prot||{};CAR.prot[d.s]=1;addRep(d.f,4);radio('fac:'+d.f,'fac.protect_ok',{place:siteName(d.s)})};
// your crew want to throw a party with the base's money
EVR.party=(o,d)=>{if(o!=='yes'){moodAll(-4);return}if(!canPay(d.cr)){toast(t('ui.need_cr',{cr:nf(d.cr)}),'bad');return}money(-d.cr);moodAll(14);bond(CAR.crew,6)};
// a wounded stranger is brought to the gate
EVR.stranger=(o,d)=>{if(o!=='yes'){addRep('relief',-3);return}money(-d.cr);addRep('relief',6);if(Math.random()<.5&&CAR.crew.length<crewCap()){const m=d.m;m.hist.push({d:CAR.day,k:'hist.stranger'});CAR.crew.push(m);radio('ops','ops.stranger_stays',{name:mercName(m)})}else{const it=rollItem(CAR.pilot.lvl+1,{boost:.6});gainItem(it);toast(t('ui.reward_item',{item:itemName(it)}),'r'+it.r)}};
// pick a random event every so often; some are plain news that needs no answer
function rollEvent(){if(!CAR||!G)return;const r=Math.random(),crew=CAR.crew.filter(m=>m.st!=='dead');const hostile=FACS.filter(f=>hostileTo(f)),wary=FACS.filter(f=>standing(f)==='wary'&&f!=='relief');
  const list=[];
  const sad=crew.find(m=>m.mood<38||m.trait==='greedy'&&Math.random()<.4);if(sad)list.push(['raise',3]);
  if(crew.length>1)list.push(['fight',crew.some(a=>Object.values(a.rel).some(v=>v<-25))?4:1.2]);
  list.push(['defector',1.2],['trader',2],['distress',2.2],['cut',.8],['stranger',1],['gift',FACS.some(f=>standing(f)==='allied')?2:0],
    ['raid',hostile.length?3:wary.length?.8:.2],['truce',hostile.length?1.4:0],['protect',1],['party',crew.length>2&&CAR.cr>4000?1:0],['outpost',ownSites('you').length?(CAR.banner?3.2:1.6):0],['patrol',1.6]);lifeEvents(list,crew);
  let tot=list.reduce((a,x)=>a+x[1],0),x=Math.random()*tot,k=list[0][0];for(const[n,w]of list){x-=w;if(x<=0){k=n;break}}runEvent(k)}
function runEvent(k){if(runLife(k))return;const crew=CAR.crew.filter(m=>m.st!=='dead'),hostile=FACS.filter(f=>hostileTo(f)),lvl=CAR.pilot.lvl;
  if(k==='raise'){const m=crew.slice().sort((a,b)=>a.mood-b.mood)[0];if(!m)return;addDecision('raise',{name:mercName(m),cr:nf(Math.round(m.wage*.25))},{m:m.id},['yes','no','fire'])}
  else if(k==='fight'){if(crew.length<2)return;let best=null,bv=99;for(const a of crew)for(const b of crew)if(a!==b&&(a.rel[b.id]||0)<bv){bv=a.rel[b.id]||0;best=[a,b]}const[a,b]=best;
    bond([a,b],-12);addDecision('fight',{a:mercName(a),b:mercName(b)},{a:a.id,b:b.id},['a','b','peace'])}
  else if(k==='defector'){const f=pick(FACS.filter(f=>f!=='relief'));const m=genMerc();m.fee=0;m.wage=Math.round(m.wage*.8/5)*5;addDecision('defector',{fac:facName(f),name:mercName(m),role:t('role.'+m.role)},{f,m},['yes','no'])}
  else if(k==='trader'){const it=rollItem(lvl+2,{r:Math.random()<.25?3:2});const price=Math.round(itemValue(it)*1.6/50)*50;const tw=pick(towns());const v={item:itemName(it),cr:nf(price),place:siteName(tw.id)};addDecision('trader',v,{it,price,v0:v},['yes','no'])}
  else if(k==='truce'){if(!hostile.length)return;const f=pick(hostile);const price=3000+lvl*900;addDecision('truce',{fac:facName(f),cr:nf(price)},{f,price},['yes','no'])}
  else if(k==='cut'){const cr=900+lvl*250;addDecision('cut',{cr:nf(cr)},{cr},['yes','no'])}
  else if(k==='protect'){const tw=pick(towns().filter(s=>s.own!=='you'&&!hostileTo(s.own)));if(!tw)return;addDecision('protect',{place:siteName(tw.id),fac:facName(tw.own)},{s:tw.id,f:tw.own},['yes','no'])}
  else if(k==='party'){const cr=600+crew.length*150;addDecision('party',{cr:nf(cr)},{cr},['yes','no'])}
  else if(k==='stranger'){const m=genMerc();m.fee=0;addDecision('stranger',{cr:nf(400)},{cr:400,m},['yes','no'])}
  else if(k==='gift'){const f=pick(FACS.filter(f=>standing(f)==='allied'));if(!f)return;if(Math.random()<.5){const cr=1500+lvl*400;money(cr);radio('fac:'+f,'fac.gift_cr',{cr:nf(cr)})}
    else{const it=rollItem(lvl+1,{boost:1});if(gainItem(it))radio('fac:'+f,'fac.gift_item',{item:itemName(it)})}}
  else if(k==='distress'){const o=makeOffer('extract',{client:'relief'});if(!o)return;o.reward=Math.round(o.reward*1.3);o.urgent=1;G.offers.unshift(o);if(G.offers.length>boardSize()+2)G.offers.pop();radio('fac:relief','fac.distress',{place:o.v.place})}
  else if(k==='raid')startRaid(hostile.length?pick(hostile):pick(FACS.filter(f=>standing(f)==='wary'&&f!=='relief'))||null);
  else if(k==='outpost'){const s=pick(ownSites('you'));if(!s)return;const pool=FACS.filter(f=>f!=='relief'&&!hasPact(f)&&(rel(f,s.own0)>-.2||CAR.banner&&hostileTo(f)));if(!pool.length)return;outpostAttack(s,pick(pool))}
  else if(k==='patrol'){const f=pick(FACS.filter(f=>f!=='relief'&&ownSites(f).length>1));if(!f)return;const ss=ownSites(f),a=pick(ss),b=pick(ss.filter(x=>x!==a));
    const p=spawnConvoy(f,[{x:a.x,z:a.z},{x:(a.x+b.x)/2+rnd(-300,300),z:(a.z+b.z)/2+rnd(-300,300)},{x:b.x,z:b.z}],{n:2+(Math.random()*2|0),armed:1,spd:8});for(const e of p)e.patrol=1}}
function startRaid(f){if(!f)return;const b=SITE.base;const from=ownSites(f).sort((a,c)=>dist2(a,b)-dist2(c,b))[0];if(!from)return;
  const n=2+Math.min(3,CAR.pilot.lvl/3|0);const c=spawnConvoy(f,[{x:from.x,z:from.z},{x:(from.x+b.x)/2+rnd(-200,200),z:(from.z+b.z)/2+rnd(-200,200)},{x:b.x+rnd(-40,40),z:b.z+rnd(-40,40)}],{n,armed:Math.ceil(n/2),spd:9,flags:{raid:1}});
  G.raid={f,grp:c[0].grp,t:0};radio('ops','ops.raid',{fac:facName(f),place:siteName(from.id)});SFX.alarm&&SFX.alarm()}
function outpostAttack(s,f){const a0=rnd(0,TAU);for(let i=0;i<7;i++){const a=a0+rnd(-.6,.6),d=rnd(160,260),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(terrH(x,z)<WATER+1)continue;const e=infantry(x,z,'e',null);e.fac=f;e.raid=0;e.grp='op'+s.id;e.siege=s.id;G.ents.push(e)}
  G.prov['op'+s.id]=900;G.siege={s:s.id,f,t:240};twDefend(s);radio('ops','ops.outpost_attack',{place:siteName(s.id),fac:facName(f)})}
function updEvents(dt){if(!CAR)return;CAR.evT=(CAR.evT===undefined?140:CAR.evT)-dt;if(CAR.evT<=0){CAR.evT=rnd(150,260);rollEvent()}
  // a raid: the base guns and you against trucks heading for the gate
  const r=G.raid;if(r){r.t+=dt;const live=G.ents.filter(e=>e.grp===r.grp&&e.hp>0);roomsGuard(dt,live);
    if(!live.length){G.raid=null;radio('ops','ops.raid_beaten');addXP(150);moodAll(5);logE('log.raid_beaten',{fac:facName(r.f)})}
    else if(live.some(e=>e.arrived)){G.raid=null;const loss=Math.round(CAR.cr*.12);money(-loss);for(const m of CAR.crew)if(m.assign==='base'&&Math.random()<.4){m.st='hurt';m.hp=Math.min(m.hp,40)}
      for(const e of live)e.gone=true;radio('ops','ops.raid_lost',{cr:nf(loss)});logE('log.raid_lost',{fac:facName(r.f),cr:nf(loss)});moodAll(-8)}}
  // an outpost under siege: clear the attackers or lose it
  const sg=G.siege;if(sg){sg.t-=dt;const live=G.ents.filter(e=>e.siege===sg.s&&e.hp>0);const s=SITE[sg.s];
    for(const e of live){const dx=s.x-e.x,dz=s.z-e.z,d=Math.hypot(dx,dz);if(d>40){e.x+=dx/d*dt*1.6;e.z+=dz/d*dt*1.6;e.y=terrH(e.x,e.z);e.run=true;e.ph=(e.ph||0)+dt*8}}
    if(!live.length){G.siege=null;radio('ops','ops.outpost_held',{place:siteName(sg.s)});addXP(120);addRep(s.own0,2)}
    else if(sg.t<=0){G.siege=null;for(const e of live)e.gone=true;setOwner(s,sg.f);radio('ops','ops.outpost_lost',{place:siteName(sg.s),fac:facName(sg.f)})}}}
// what your outposts and protection deals pay each day
function dailyIncome(){let n=0;for(const s of ownSites('you'))n+=Math.round((s.type==='camp'?450:700)*twK(s)*bannerIncK());for(const id in CAR.prot||{}){const s=SITE[id];if(s&&s.own!=='you'&&!hostileTo(s.own))n+=250;else delete CAR.prot[id]}
  if(n){money(n);radio('ops','ops.income',{cr:nf(n)})}}
