// ---------------------------------------------------------------- a rival outfit: another crew with a helicopter, chasing the same money
const RV_COS=5;
function ensureRival(){if(!CAR||CAR.rv)return;CAR.rv={co:1+(Math.random()*RV_COS|0),n1:pick(NAMES1),n2:pick(NAMES2),str:55,att:0,war:0,jobs:0,mem:[],gone:0,down:0,deal:0}}
const rvCo=()=>tn(t('rv.co.'+CAR.rv.co));
const rvBoss=()=>tn(CAR.rv.n1)+' '+tn(CAR.rv.n2);
function rvMem(k,v){const R=CAR.rv;R.mem.push({d:CAR.day,k,v:v||{}});if(R.mem.length>6)R.mem.shift()}
const rvLive=()=>G?G.ents.find(e=>e.k==='rh'&&e.hp>0):null;
function startRivalWar(why){const R=CAR.rv;if(!R||R.war||R.gone)return;R.war=1;R.deal=0;R.att=Math.min(R.att,-40);rvMem('rvm.war.'+why);radio('rv','rv.war.'+why);logE('log.rv_war',{co:rvCo()})}
function rivalHit(e){if(!CAR.rv.war)startRivalWar('shot')}
function rivalDown(e){const R=CAR.rv;e.y=groundAt(e.x,e.z);boom(e.x,e.y+2,e.z,3);SFX.boom&&SFX.boom(1.3);e.burn=60;
  R.str=Math.max(0,R.str-28);R.down=CAR.day+2;R.att=Math.max(-100,R.att-30);rvMem('rvm.heli_down');dropLoot(e.x,e.z,{r:Math.max(2,rollRarity(1))});addXP(160);
  CAR.st.rvheli=(CAR.st.rvheli||0)+1;deed('dare',3);logE('log.rv_heli',{co:rvCo()});
  if(R.str<=0){R.gone=1;G.later.push({t:6,fn:()=>{radio('ops','ops.rv_collapsed',{co:rvCo(),name:rvBoss()});addDecision('rvpick',{co:rvCo()},{},['yes','no'])}})}
  else G.later.push({t:4,fn:()=>radio('rv','rv.heli_lost')})}
// the rival's helicopter: flies its own jobs, or comes for you when there's a war on
function spawnRivalHeli(){const R=CAR.rv,h=HL;const p=landSpot(h.x,h.z,rnd(1700,2300));if(!p)return;const hunt=R.war&&Math.random()<.75;
  const ts=SITES.filter(s=>s.type==='town'&&s.pads&&s.pads.length&&dist2(s,h)<3200);const dest=hunt?null:pick(ts.length?ts:SITES.filter(s=>s.pads&&s.pads.length));
  const e={k:'rh',rival:1,x:p.x,z:p.z,y:groundAt(p.x,p.z)+80,vx:0,vz:0,ry:0,rx:0,rz:0,rot:0,hp:520+R.str*3,r:6,mode:hunt?'hunt':'job',dest:dest?{x:dest.pads[0].x,z:dest.pads[0].z}:null,cd:3,burst:0,rof:0,huntT:0,seen:false};
  G.ents.push(e);radio('rv',hunt?'rv.hunt':R.deal>CAR.day?'rv.hello_deal':R.att<-20?'rv.hello_cold':'rv.hello.'+(1+(Math.random()*4|0)))}
function rhLeave(e){e.mode='leave';e.land=0;const a=rnd(0,TAU);e.dest={x:clamp(e.x+Math.cos(a)*5000,-MAPR,MAPR),z:clamp(e.z+Math.sin(a)*5000,-MAPR,MAPR)}}
function updRivalHeli(e,dt){const h=HL;e.rot+=dt*30;const gy=Math.max(groundAt(e.x,e.z),WATER);let tx=e.x,tz=e.z,alt=75,sp=44;
  if(e.mode==='hunt'){if(!h||!h.alive||!CAR.rv.war||e.hp<(520+CAR.rv.str*3)*.3){rhLeave(e);radio('rv','rv.break_off')}else{e.huntT+=dt;if(e.huntT>150){rhLeave(e)}
    const dx=h.x-e.x,dz=h.z-e.z,d=Math.hypot(dx,dz)||1,k=d>560?1:d<240?-.7:.12;tx=e.x+dx/d*k*220-dz/d*140;tz=e.z+dz/d*k*220+dx/d*140;alt=Math.max(35,h.y-groundAt(h.x,h.z)+12);sp=54}}
  else if(e.dest){tx=e.dest.x;tz=e.dest.z;if(e.mode==='job'&&Math.hypot(tx-e.x,tz-e.z)<70)e.land=1;if(e.mode==='leave'&&(Math.hypot(tx-e.x,tz-e.z)<120||h&&Math.hypot(h.x-e.x,h.z-e.z)>4200)){e.gone=true;return}}
  if(e.land){e.vx*=1-Math.min(1,dt*2);e.vz*=1-Math.min(1,dt*2);e.y=Math.max(gy,e.y-7*dt);e.rx=lerp(e.rx,0,dt*2);e.rz=lerp(e.rz,0,dt*2);if(e.y<=gy+.05){e.wait=(e.wait||0)+dt;if(e.wait>16){rhLeave(e)}}return}
  const dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz)||1,s=Math.min(sp,d*.6),k=Math.min(1,dt*.9);e.vx+=(dx/d*s-e.vx)*k;e.vz+=(dz/d*s-e.vz)*k;e.x+=e.vx*dt;e.z+=e.vz*dt;
  e.y+=(gy+alt-e.y)*Math.min(1,dt*1.1);if(e.y<gy+3)e.y=gy+3;
  const v=Math.hypot(e.vx,e.vz);let want=v>3?Math.atan2(-e.vx,-e.vz):e.ry;let dd=0;
  if(e.mode==='hunt'&&h){const hd=Math.hypot(h.x-e.x,h.z-e.z);if(hd<900)want=Math.atan2(-(h.x-e.x),-(h.z-e.z));
    dd=angd(want,e.ry);e.ry+=clamp(dd,-1.4*dt,1.4*dt);e.seenT=(e.seenT||0)-dt;if(e.seenT<=0){e.seenT=.5;e.seen=hd<800&&h.alive&&los(e.x,e.y,e.z,h.x,h.y+1,h.z)}
    e.cd-=dt;if(e.seen&&e.cd<=0&&Math.abs(angd(want,e.ry))<.18){e.burst=1.4;e.cd=rnd(3,5)}
    if(e.burst>0){e.burst-=dt;e.rof-=dt;while(e.rof<=0){e.rof+=.09;const t=Math.hypot(h.x-e.x,h.y-e.y,h.z-e.z)/520,sp2=.012;const u=nrm([h.x+h.vx*t-e.x,h.y+h.vy*t-e.y+.5,h.z+h.vz*t-e.z]);
      const fx=-Math.sin(e.ry),fz=-Math.cos(e.ry),mx=e.x+fx*5,my=e.y-.6,mz=e.z+fz*5;G.eshots.push({x:mx,y:my,z:mz,vx:(u[0]+rnd(-sp2,sp2))*520,vy:(u[1]+rnd(-sp2,sp2))*520,vz:(u[2]+rnd(-sp2,sp2))*520,life:2,dmg:2.4,c:[1,.5,.25]});
      emit(mx,my,mz,0,0,0,.05,1.4,.5,3,1.8,.8,0);SFX.gun&&SFX.gun(.5)}}}
  else{dd=angd(want,e.ry);e.ry+=clamp(dd,-1.2*dt,1.2*dt)}
  e.rz=lerp(e.rz,clamp(-dd*1.1,-.45,.45),Math.min(1,dt*2));e.rx=lerp(e.rx,-clamp(v/60,0,1)*.22,Math.min(1,dt*2));
  if(!e.met&&h&&Math.hypot(h.x-e.x,h.z-e.z)<700){e.met=1;if(!CAR.rv.war)radio('rv','rv.pass.'+(1+(Math.random()*3|0)))}}
function updRival(dt){if(!CAR||!G||state!=='play'||!HL||!HL.alive)return;ensureRival();const R=CAR.rv;if(R.gone||R.down>CAR.day||rvLive())return;
  G.rvT=(G.rvT===undefined?260:G.rvT)-dt;if(G.rvT<=0){G.rvT=R.war?rnd(200,320):rnd(320,560);spawnRivalHeli()}}
// once a day the rival works the valley: takes jobs off your board, makes offers, sulks
function rivalDay(){ensureRival();const R=CAR.rv;if(R.gone)return;R.str=clamp(R.str+(nmIs('ace','knight')?1:2),0,100);
  if(G&&G.offers.length>2&&!(R.deal>CAR.day)&&Math.random()<.45+R.str/250){const pool=G.offers.filter(o=>!o.urgent&&!o.fav&&!o.ldr&&!o.war);if(pool.length){const o=pick(pool);G.offers=G.offers.filter(x=>x!==o);R.str=clamp(R.str+3,0,100);R.jobs++;radio('rv','rv.took',{job:offerTitle(o)})}}
  if(R.war){R.warDays=(R.warDays||0)+1;if(R.warDays>=3&&Math.random()<.35+(R.str<35?.3:0)){const cr=Math.round((1500+R.str*40)/50)*50;addDecision('rvpeace',{co:rvCo(),name:rvBoss(),cr:nf(cr)},{cr},['yes','no'])}return}
  const sad=CAR.crew.filter(m=>m.st==='ok'&&m.mood<45&&!isLoyal(m)).sort((a,b)=>a.mood-b.mood)[0];
  if(sad&&Math.random()<.3){addDecision('rvpoach',{co:rvCo(),name:mercName(sad),cr:nf(Math.round(sad.wage*.3))},{m:sad.id},['match','let']);return}
  if(!(R.deal>CAR.day)&&Math.random()<.18)addDecision('rvdeal',{co:rvCo(),name:rvBoss()},{},['yes','no'])}
EVR.rvpoach=(o,d)=>{const m=crewById(d.m),R=CAR.rv;if(!m)return;if(o==='match'){m.wage=Math.round(m.wage*1.3/5)*5;m.mood=clamp(m.mood+15,0,100);m.hist.push({d:CAR.day,k:'hist.stayed'})}
  else{CAR.crew=CAR.crew.filter(x=>x!==m);for(const x of CAR.crew)delete x.rel[m.id];R.str=clamp(R.str+5,0,100);rvMem('rvm.poached',{name:mercName(m)});logE('log.rv_poached',{name:mercName(m),co:rvCo()})}};
EVR.rvdeal=(o,d)=>{const R=CAR.rv;if(o==='yes'){R.deal=CAR.day+5;R.att=clamp(R.att+15,-100,100);rvMem('rvm.deal');radio('rv','rv.deal_yes')}else{R.att=clamp(R.att-5,-100,100)}};
EVR.rvpeace=(o,d)=>{const R=CAR.rv;if(o!=='yes')return;if(!canPay(d.cr)){toast(t('ui.need_cr',{cr:nf(d.cr)}),'bad');return}money(-d.cr);R.war=0;R.warDays=0;R.att=-10;rvMem('rvm.peace');radio('rv','rv.peace');logE('log.rv_peace',{co:rvCo()})};
EVR.rvpick=(o,d)=>{if(o!=='yes')return;for(let i=0;i<2;i++){const m=genMerc();m.fee=0;m.lvl+=1;m.hist.push({d:CAR.day,k:'hist.rival',v:{co:rvCo()}});(CAR.cands=CAR.cands||[]).unshift(m)}
  const it=rollItem(CAR.pilot.lvl+2,{r:3});gainItem(it);radio('ops','ops.rv_pieces',{item:itemName(it)})};
// your own moves against them, from the Factions tab
const sabCost=()=>Math.round((1200+CAR.pilot.lvl*250)/50)*50;
const buyoutCost=()=>Math.round((4000+CAR.rv.str*160)/50)*50;
function rvSabotage(){const R=CAR.rv,cr=sabCost();if(R.gone||!canPay(cr)){toast(t('ui.need_cr',{cr:nf(cr)}),'bad');return}money(-cr);R.str=Math.max(1,R.str-18);R.down=Math.max(R.down,CAR.day+2);
  if(Math.random()<.35){radio('ops','ops.sab_caught',{co:rvCo()});startRivalWar('sabotage')}else radio('ops','ops.sab_ok',{co:rvCo()});logE('log.rv_sab',{co:rvCo()});saveCareer()}
function rvBuyout(){const R=CAR.rv,cr=buyoutCost();if(R.gone||R.str>30||!canPay(cr)){toast(t('ui.need_cr',{cr:nf(cr)}),'bad');return}money(-cr);R.gone=1;R.bought=1;const v=rvLive();if(v)rhLeave(v);
  addVehicle('shrike',true);for(let i=0;i<2;i++){const m=genMerc();m.fee=0;m.hist.push({d:CAR.day,k:'hist.rival',v:{co:rvCo()}});(CAR.cands=CAR.cands||[]).unshift(m)}
  radio('ops','ops.rv_bought',{co:rvCo(),veh:vehName('shrike')});logE('log.rv_bought',{co:rvCo()});saveCareer()}
function rivalHTML(){ensureRival();const R=CAR.rv;const st=R.gone?(R.bought?'m.rv_bought':'m.rv_gone'):R.war?'m.rv_war':R.deal>CAR.day?'m.rv_deal':'m.rv_peace';
  const last=R.mem.slice(-2).reverse();
  return `<div class="item"><div class="tags"><b class="big">${esc(rvCo())}</b>${chip(th(st),R.war?'#ff6a5a':R.gone?'#aab':'#cdd')}</div>
  <p class="small">${th('m.rv_text',{name:rvBoss()})}</p>${R.gone?'':`<div class="stat"><span>${th('m.strength')}</span>${barH(R.str/100,'#c98bff')}</div>`}
  ${last.map(x=>`<p class="small">${th('m.mem_line',{d:x.d,text:t(x.k,x.v)})}</p>`).join('')}
  ${R.gone?'':`<div class="row">${B(th('m.rv_sab',{cr:nf(sabCost())}),()=>{rvSabotage();renderUI()},{k:'rvsab',off:!canPay(sabCost())})}${R.str<=30?B(th('m.rv_buy',{cr:nf(buyoutCost())}),()=>{rvBuyout();renderUI()},{k:'rvbuy',cls:'primary',off:!canPay(buyoutCost())}):''}</div>`}</div>`}
// drawing the rival helicopter
const RHM=new Float32Array(16),RVT=[.42,.4,.44];
function drawRival(e){RHM.set(model(e.x,e.y,e.z,e.ry,e.rx||0,e.rz||0,1));const dead=e.hp<=0;drawMesh(MESH.heliArmed,RHM,dead?DARKT:RVT,Z3,e.fl>0?.6:0);if(!dead)drawMesh(MESH.rotor,M4.mul(RHM,model(0,HUB,0,e.rot,0,0,1)),RVT)}
