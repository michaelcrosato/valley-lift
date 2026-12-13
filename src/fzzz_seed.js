// ---------------------------------------------------------------- cloud seeding: in a heatwave, farmers pay you to fly flares through the building clouds; seed enough of them and the rain comes, the heat breaks and the fires die down
const SEEDK={k:'seedk',cr:1500},SEED_LOAD=150,SEED_N=3;
const seedOf=()=>CAR&&CAR.seed||null;
function seedMake(){const s=pick(SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))));if(!s)return null;const cells=[];
  for(let i=0;i<40&&cells.length<5;i++){const a=rnd(0,TAU),d=rnd(500,1800),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;if(cells.some(c=>Math.hypot(c.x-x,c.z-z)<400))continue;
    cells.push({x:+x.toFixed(1),z:+z.toFixed(1),y:Math.round(Math.max(terrH(x,z),WATER)+rnd(260,420)),done:0})}if(cells.length<SEED_N)return null;
  return{site:s.id,cells,pay:Math.round((800+CAR.pilot.lvl*50)/50)*50,day:CAR.day}}
function seedMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.seed);const S=seedOf();if(!S||!S.on)return;for(const c of S.cells)if(!c.done)G.marks.push({x:c.x,z:c.z,k:'mark.seed',seed:1})}
function seedTake(){const S=seedOf();if(!S||S.on)return'no';S.on=1;CAR.seedFl=CAR.seedFl||0;radio('ops','ops.seed_go',{place:siteName(S.site),count:SEED_N});seedMarks();saveCareer();return'ok'}
const seedN=S=>S.cells.filter(c=>c.done).length;
function seedDay(){const S=seedOf(),w=CAR.tmp?CAR.tmp.w:0;
  if(CAR.rain&&CAR.day<=CAR.rain.until){if(CAR.tmp)CAR.tmp.w=0;CAR.tmp&&(CAR.tmp.d=Math.min(CAR.tmp.d,-2))}else if(CAR.rain)CAR.rain=null;
  if(S){if(S.on&&seedN(S)>=SEED_N){CAR.seed=null;seedMarks();CAR.rain={site:S.site,until:CAR.day+2};if(CAR.tmp){CAR.tmp.w=0;CAR.tmp.d=-3}if(typeof moodAll==='function')moodAll(2);
      money(S.pay);addXP(70);const o=SITE[S.site].own;if(FAC[o])addRep(o,3,true);CAR.seedN=(CAR.seedN||0)+1;radio('ops','ops.seed_rain',{place:siteName(S.site),cr:nf(S.pay)});logE('log.seed_rain',{place:siteName(S.site),cr:nf(S.pay)})}
    else if(CAR.day>S.day+1){CAR.seed=null;seedMarks();if(S.on)logE('log.seed_dry')}saveCareer();return}
  if(w>0&&!CAR.rain&&Math.random()<.55){CAR.seed=seedMake();if(CAR.seed)radio('ops','ops.seed_offer',{place:siteName(CAR.seed.site)})}}
function updSeed(dt){const S=seedOf();if(!S||!G||state!=='play')return;const h=HL,E=CAM.eye;G.seedT=(G.seedT||0)-dt;
  if(G.seedT<=0){G.seedT=.25;for(const c of S.cells){if(c.done||Math.hypot(c.x-E[0],c.z-E[2])>3000)continue;for(let i=0;i<3;i++)emit(c.x+rnd(-60,60),c.y+rnd(-20,40),c.z+rnd(-60,60),rnd(-1,1),rnd(0,1.5),rnd(-1,1),14,40,90,.93,.93,.95,.55,10,-.01)}}
  if(!S.on){return}if(!G.marks||!G.marks.some(k=>k.seed))seedMarks();if(!h||!h.alive||h.kind!=='heli'||h.onGround)return;
  for(const c of S.cells){if(c.done)continue;const d=Math.hypot(c.x-h.x,c.z-h.z),dy=Math.abs(h.y-c.y);if(d<900&&d>80)G.prompt={k:'ui.seed_alt',v:{n:Math.round(c.y)},age:0};if(d>80||dy>60)continue;
    if(!(h.g&&h.g.seedk)){G.prompt={k:'ui.seed_kit',age:0};continue}if(!(CAR.seedFl>0)){G.prompt={k:'ui.seed_empty',age:0};continue}
    CAR.seedFl--;c.done=1;for(let i=0;i<20;i++)emit(h.x,h.y-1,h.z,rnd(-4,4),rnd(-6,-1),rnd(-4,4),.6,.4,1.2,1,.85,.4,1,3,.3);radio('pilot','pilot.seed_hit',{n:seedN(S),m:SEED_N});seedMarks();
    if(seedN(S)>=SEED_N)radio('ops','ops.seed_enough');saveCareer()}}
function seedAction(h){const S=seedOf();if(!S||!S.on||!G||!(h.g&&h.g.seedk)||!atTown(h,S.site)||(CAR.seedFl||0)>=SEED_N)return null;
  return{k:'act.seed_load',v:{cr:nf(SEED_LOAD)},fn:()=>{if(!canPay(SEED_LOAD))return toast(t('sky.cash'));money(-SEED_LOAD);CAR.seedFl=SEED_N;radio('pilot','pilot.seed_loaded');saveCareer()}}}
{const f=seasonFireK;seasonFireK=function(){return f()*(CAR&&CAR.rain?.2:1)}}
{const f=midPrice;midPrice=function(s,g){let k=f(s,g);const r=CAR&&CAR.rain;if(r&&s&&s.id===r.site&&g==='food')k*=.9;return k}}
function seedHTML(){const S=seedOf();if(!S&&!CAR.rain)return'';let s=`<div class="item"><b>${th('seed.title')}</b>`+(CAR.seedN?` ${chip(th('seed.count',{count:CAR.seedN}),'#bfe0ff')}`:'');
  if(CAR.rain)s+=`<p>${th('seed.raining',{place:siteName(CAR.rain.site)})}</p>`;
  if(S){if(S.on)s+=`<p>${th('seed.on',{place:siteName(S.site),n:seedN(S),m:SEED_N,cr:nf(S.pay)})}</p><p class="small">${th('seed.how',{count:CAR.seedFl||0})}</p>`;
    else{s+=`<p>${th('seed.offer',{place:siteName(S.site),cr:nf(S.pay)})}</p>`;const g=activeVeh();if(!(g&&g.seedk))s+=`<p class="warn small">${th('seed.need')}</p>`;s+=B(th('seed.take'),()=>{seedTake();renderUI()},{k:'seedt',cls:'primary'})}}return s+'</div>'}
function seedGarHTML(){const g=activeVeh();if(!g||!VEH[g.v]||VEH[g.v].kind!=='heli')return'';let s=`<div class="item"><b>${th('seed.gear')}</b>`;
  s+=g.seedk?`<p class="small">${th('seed.has')}</p>`:`<p class="small">${th('seed.what')}</p>`+B(th('seed.buy',{cr:nf(SEEDK.cr)}),()=>{if(!canPay(SEEDK.cr))return toast(t('sky.cash'));money(-SEEDK.cr);g.seedk=1;logE('log.seed_buy');saveCareer();renderUI()},{k:SEEDK.k,off:!canPay(SEEDK.cr)});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+seedHTML()}
{const gg=TAB.garage;TAB.garage=()=>gg()+seedGarHTML()}
