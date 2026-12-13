// ---------------------------------------------------------------- valley news: storms, floods, sickness, refugees and rich convoys
const REDUCED_MOTION=(()=>{try{return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}})();
const WEV={storm:[1,2],flood:[3,4],sick:[4,6],refugees:[3,4],payroll:[1,1]};
const wevs=()=>CAR&&CAR.wev?CAR.wev:[];
const wevOn=(k,site)=>wevs().some(e=>e.k===k&&(!site||e.site===site));
function startWev(k,o){if(!CAR)return null;CAR.wev=CAR.wev||[];if(k!=='refugees'&&wevOn(k))return null;if(CAR.wev.length>=4)return null;
  const d=WEV[k],e=Object.assign({k,id:uid(),days:d[0]+(Math.random()*(d[1]-d[0]+1)|0),day:CAR.day},o||{});CAR.wev.push(e);
  if(wevBegin(e)===false){CAR.wev=CAR.wev.filter(x=>x!==e);return null}return e}
const wevPlace=e=>e.site&&SITE[e.site]?siteName(e.site):'';
function boardAdd(o){if(!o||!G)return;G.offers.unshift(o);if(G.offers.length>boardSize()+2)G.offers.pop()}
function wevBegin(e){
  if(e.k==='storm'){radio('ops','ops.storm_coming');logE('log.wev_storm')}
  else if(e.k==='flood'){const ts=towns().slice().sort((a,b)=>terrH(a.x,a.z)-terrH(b.x,b.z));const s=ts[Math.random()*Math.min(3,ts.length)|0];if(!s)return false;e.site=s.id;
    radio('ops','ops.flood',{place:siteName(s.id)});logE('log.wev_flood',{place:siteName(s.id)});
    let o=null;for(let i=0;i<5&&!o;i++)o=makeOffer('supply',{client:'relief'});if(o){o.dest=place(s.pads[0],()=>siteName(s.id));o.v.place=siteName(s.id);o.reward=Math.round(o.reward*1.7/50)*50;o.urgent=1;o.rep.relief=(o.rep.relief||0)+6;boardAdd(o)}}
  else if(e.k==='sick'){radio('ops','ops.sick');logE('log.wev_sick')}
  else if(e.k==='refugees'){const s=SITE[e.site];if(!s)return false;e.n=6+(Math.random()*10|0);radio('ops','ops.refugees',{place:siteName(s.id),count:e.n});logE('log.wev_refugees',{place:siteName(s.id),count:e.n});
    addDecision('refugees',{place:siteName(s.id),count:e.n},{id:e.id,site:s.id,n:e.n},['yes','no']);
    let o=null;for(let i=0;i<5&&!o;i++)o=makeOffer('extract',{client:'relief'});if(o){const lz=landSpot(s.x,s.z,rnd(220,380));if(lz){o.src=place({x:lz.x,z:lz.z,name:siteName(s.id)},()=>siteName(s.id))}o.v.place=siteName(s.id);o.reward=Math.round(o.reward*1.3/50)*50;o.urgent=1;boardAdd(o)}}
  else if(e.k==='payroll'){const cs=ownSites('corv');if(cs.length<2||!G)return false;const a=pick(cs),b=pick(cs.filter(x=>x!==a));
    const mid={x:(a.x+b.x)/2+rnd(-500,500),z:(a.z+b.z)/2+rnd(-500,500)};const grp=spawnConvoy('corv',[{x:a.x,z:a.z},mid,{x:b.x,z:b.z}],{n:3,armed:2,spd:7,flags:{gold:1,keep:1}});
    for(const x of grp)x.hp*=1.4;e.grp=grp[0].grp;e.from=a.id;e.to=b.id;radio('ops','ops.payroll',{from:siteName(a.id),to:siteName(b.id)});logE('log.wev_payroll')}}
function wevEnd(e,quiet){if(e.k==='payroll'&&e.grp&&G)for(const x of G.ents)if(x.grp===e.grp)x.keep=0;if(!quiet){if(e.k==='storm')radio('ops','ops.storm_over');else if(e.k==='flood')radio('ops','ops.flood_over',{place:wevPlace(e)});else if(e.k==='sick')radio('ops','ops.sick_over')}}
// prices and pay move with the news
function wevPriceK(s,g){let k=1;for(const e of wevs()){if(e.k==='flood'&&(g==='food'||g==='meds'))k*=e.site===s.id?2.2:1.35;if(e.k==='sick'&&g==='meds')k*=s.own==='relief'?2.4:1.8;if(e.k==='storm'&&g==='fuel')k*=1.2}return k}
const wevPayK=()=>wevOn('storm')?1.25:1;
const wevClosed=s=>wevOn('flood',s.id);
// once a day: news runs its course, and the valley may throw up something new
function wevDay(){if(!CAR)return;CAR.wev=CAR.wev||[];for(const e of CAR.wev.slice()){e.days--;
    if(e.k==='sick')for(const m of CAR.crew)if(m.assign==='base'&&m.st==='ok'&&Math.random()<Math.max(.03,.18-bldLv('med')*.05)){m.fat=Math.min(100,(m.fat||0)+40);m.mood=clamp(m.mood-8,0,100);m.hist.push({d:CAR.day,k:'hist.sick'});logE('log.crew_sick',{name:mercName(m)})}
    if(e.days<=0){CAR.wev=CAR.wev.filter(x=>x!==e);wevEnd(e)}}
  refugeesDay();
  {const k=wevRoll();if(k)startWev(k)}}
function wevRoll(){return Math.random()<.42?pick(['storm','storm','flood','sick','payroll','payroll']):null}
// refugees who settle at your base: mouths to feed, hands to work, and now and then a recruit
function refugeesDay(){const n=CAR.refs||0;if(!n)return;const eat=Math.ceil(n/4),food=(CAR.store&&CAR.store.food)||0;
  if(food>=eat){storeTake('food',eat);CAR.refMood=clamp((CAR.refMood||60)+3,0,100)}else{if(food)storeTake('food',food);CAR.refMood=clamp((CAR.refMood||60)-12,0,100)}
  const made={};const work=Math.floor(n/5)*(CAR.refMood>30?1:0);for(let i=0;i<work;i++){const g=pick(['food','timber','food','ore']);storeAdd(g,1);made[g]=(made[g]||0)+1}
  if(CAR.refMood<15&&Math.random()<.5){const gone=Math.min(n,2+(Math.random()*4|0));CAR.refs-=gone;logE('log.refs_left',{count:gone})}
  else if(Math.random()<.25&&CAR.cands){const m=genMerc();m.lvl=Math.max(1,m.lvl-1);m.fee=Math.round(m.fee*.3/10)*10;m.wage=Math.round(m.wage*.75/5)*5;m.refugee=1;m.hist.push({d:CAR.day,k:'hist.refugee'});CAR.cands.unshift(m);radio('ops','ops.refugee_recruit',{name:mercName(m)})}
  if(Object.keys(made).length)logE('log.refs_work',{count:n,list:Object.keys(made).map(g=>made[g]+' '+goodName(g)).join(', ')})}
EVR.refugees=(o,d)=>{if(o!=='yes'){addRep('relief',-2);return}deed('mercy',2);CAR.refs=(CAR.refs||0)+d.n;CAR.refMood=CAR.refMood||60;addRep('relief',8);if(CAR.fac.auth)addRep('auth',-2);radio('ops','ops.refugees_in',{count:d.n})};
// a town changing hands sends people running
function wevOnTaken(s,f,old){if(s.type==='town'&&f!=='you'&&Math.random()<.6)startWev('refugees',{site:s.id,f:old})}
// storm weather: thick air and gusts that push the helicopter around
function updWorld(dt){if(!G)return;const storm=wevOn('storm');G.fogK=lerp(G.fogK||0,storm?1:0,Math.min(1,dt*.15));
  if(storm){G.gT=(G.gT||0)-dt;if(G.gT<=0){G.gT=rnd(2,6);const a=rnd(0,TAU),s=rnd(.6,3.8);G.gust=[Math.cos(a)*s,Math.sin(a)*s]}}else G.gust=[0,0];
  const g=G.gust||[0,0],w=G.wind||(G.wind=[0,0]);w[0]=lerp(w[0],g[0],Math.min(1,dt*.8));w[1]=lerp(w[1],g[1],Math.min(1,dt*.8));
  if(storm&&HL&&HL.alive&&HL.kind==='heli'&&!HL.onGround&&Math.random()<dt*.03){G.flash=1;SFX.boom&&SFX.boom(.3)}G.flash=Math.max(0,(G.flash||0)-dt*3);
  // the payroll convoy: robbed or delivered
  for(const e of wevs()){if(e.k!=='payroll'||!e.grp||e.done)continue;const v=G.ents.filter(x=>x.grp===e.grp);if(!v.length)continue;
    if(v.every(x=>x.hp<=0)){e.done=1;const cr=Math.round((3500+CAR.pilot.lvl*600)/50)*50;const x=v[0];dropLoot(x.x,x.z,{r:Math.max(2,rollRarity(.8))});money(cr);addRep('corv',-25);ldrMem('corv','mem.robbed');
      CAR.st.robbed=(CAR.st.robbed||0)+1;radio('ldr:corv','ldr.robbed');logE('log.payroll_robbed',{cr:nf(cr)});deed('ruth',2);deed('greed',2);if(Math.random()<.6)G.later.push({t:30,fn:()=>postBounty('corv',cr,'betray')})}
    else if(v.every(x=>x.hp<=0||x.arrived)){e.done=1;radio('ops','ops.payroll_safe')}}}
function wevHTML(){const L=wevs();if(!L.length)return'';return `<div class="item"><b class="big">${th('m.news')}</b>${L.map(e=>`<p class="small">${th('wev.'+e.k,{place:wevPlace(e),count:e.n||0})} ${th('m.news_days',{count:Math.max(1,e.days)})}</p>`).join('')}</div>`}
