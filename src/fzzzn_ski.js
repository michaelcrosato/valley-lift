// ---------------------------------------------------------------- heli-skiing: in winter a town's guests pay to be set down on a high summit, ski the open slope, and be picked up at the bottom. Fresh powder pays more and slides more
const SK_RUN=80,SK_BURY=240;
const skOf=()=>CAR&&CAR.sk||null;
function skPeak(s){let best=null,by=-1;for(let i=0;i<220;i++){const a=rnd(0,TAU),d=rnd(1200,3500),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.9||Math.abs(z)>MAPR*.9)continue;const y=terrH(x,z);if(y>by){by=y;best={x,z}}}
  if(!best||by<WATER+120)return null;let low=null,ly=1e9;for(let i=0;i<60;i++){const a=rnd(0,TAU),d=rnd(500,900),x=best.x+Math.cos(a)*d,z=best.z+Math.sin(a)*d;const y=terrH(x,z);if(y>WATER+5&&y<ly){ly=y;low={x,z}}}
  if(!low||by-ly<80)return null;return{top:best,bot:low}}
function skMake(){const towns=SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own)));for(let k=0;k<6;k++){const s=pick(towns);if(!s)return null;const p=skPeak(s);if(!p)continue;
    const pow=Math.random()<.4,n=2+(Math.random()*3|0);return{site:s.id,n,pow,per:Math.round((220+CAR.pilot.lvl*10)*(pow?1.3:1)/10)*10,due:CAR.day+3,top:p.top,bot:p.bot,st:'wait',t:0,back:0,lost:0,bur:null}}return null}
function skTake(){const o=CAR.skOff;if(!o||skOf())return'no';CAR.sk=o;CAR.skOff=null;radio('ops','ops.sk_go',{place:siteName(o.site),count:o.n});skMarks();saveCareer();return'ok'}
function skMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.sk2);const J=skOf();if(!J)return;const s=SITE[J.site];
  const at={wait:[s,'mark.sk_guests'],up:[J.top,'mark.sk_top'],run:[J.bot,'mark.sk_bottom'],pick:[J.bot,'mark.sk_bottom'],home:[s,'mark.sk_home']}[J.st];if(at)G.marks.push({x:at[0].x,z:at[0].z,k:at[1],sk2:1});
  if(J.bur&&!J.bur.dug)G.marks.push({x:J.bur.x,z:J.bur.z,k:'mark.sk_buried',sk2:1})}
function skEnd(why){const J=skOf();if(!J)return 0;CAR.sk=null;if(G)G.ents=G.ents.filter(e=>e.k!=='skier');const s=SITE[J.site];const pay=why==='late'?0:J.back*J.per;if(pay>0)money(pay);
  if(J.back){addXP(10+J.back*6);if(FAC[s.own])addRep(s.own,J.lost?-2:1,true)}else if(FAC[s.own])addRep(s.own,-1,true);CAR.skN=(CAR.skN||0)+J.back;
  radio('pilot',J.lost?'pilot.sk_lost':J.back?'pilot.sk_paid':'pilot.sk_none',{cr:nf(pay),count:J.back});logE('log.sk_done',{place:siteName(J.site),count:J.back,cr:nf(pay)});if(J.lost)logE('log.sk_lost',{count:J.lost});skMarks();saveCareer();return pay}
const skNear=(h,p,r)=>Math.hypot(h.x-p.x,h.z-p.z)<r;
function skDrop(){const J=skOf();J.st='run';J.t=0;const slide=Math.random()<(J.pow?.35:.15)*(wevOn('storm')?1.5:1);J.slideAt=slide?rnd(.35,.7):0;
  G.ents=G.ents.filter(e=>e.k!=='skier');for(let i=0;i<J.n;i++)G.ents.push({k:'skier',i,x:J.top.x,z:J.top.z,y:terrH(J.top.x,J.top.z),ph:rnd(0,TAU),c:pick([[1,.3,.2],[.2,.6,1],[1,.8,.1],[.3,1,.4]])});
  radio('pilot','pilot.sk_dropped');skMarks();saveCareer()}
function skAction(h){const J=skOf();if(!J||!G)return null;
  if(J.st==='wait'){if(!atTown(h,J.site))return null;return{k:'act.sk_board',fn:()=>{if(freeSeats(h)<J.n){G.prompt={k:'ui.tour_seats',v:{count:J.n},age:0};return}J.st='up';radio('pilot','pilot.sk_aboard',{count:J.n});skMarks();saveCareer()}}}
  if(J.st==='up'){if(!landedOK(h)||!skNear(h,J.top,90))return null;return{k:'act.sk_drop',fn:skDrop}}
  if(J.bur&&!J.bur.dug&&landedOK(h)&&skNear(h,J.bur,30))return{k:'act.sk_dig',fn:()=>{J.bur.dug=1;radio('pilot','pilot.sk_dug');skMarks();saveCareer()}};
  if(J.st==='pick'&&landedOK(h)&&skNear(h,J.bot,80)){const wait=J.bur&&!J.bur.dug?0:1;if(!wait)return null;return{k:'act.sk_pick',fn:()=>{if(freeSeats(h)<J.n-J.lost){G.prompt={k:'ui.tour_seats',v:{count:J.n-J.lost},age:0};return}J.back=J.n-J.lost;J.st='home';G.ents=G.ents.filter(e=>e.k!=='skier');radio('pilot','pilot.sk_picked');skMarks();saveCareer()}}}
  if(J.st==='home'&&atTown(h,J.site))return{k:'act.sk_home',fn:()=>skEnd('done')};
  return null}
function updSki(dt){const J=skOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.sk2))skMarks();
  if(J.bur&&!J.bur.dug){J.bur.t-=dt;if(J.bur.t<=0){J.bur.dug=1;J.lost++;radio('ops','ops.sk_gone');skMarks()}}
  if(J.st!=='run'&&J.st!=='pick')return;if(J.st==='run'){J.t+=dt;const f=Math.min(1,J.t/SK_RUN);
    if(J.slideAt&&f>=J.slideAt&&!J.bur){const x=lerp(J.top.x,J.bot.x,f)+rnd(-40,40),z=lerp(J.top.z,J.bot.z,f)+rnd(-40,40);J.bur={x,z,t:SK_BURY,dug:0};radio('ops','ops.sk_slide',{s:SK_BURY});skMarks()}
    if(f>=1){J.st='pick';radio('pilot','pilot.sk_down');skMarks()}}
  const f=J.st==='pick'?1:Math.min(1,J.t/SK_RUN),dx=J.bot.x-J.top.x,dz=J.bot.z-J.top.z,L=Math.hypot(dx,dz)||1,px=-dz/L,pz=dx/L;
  for(const e of G.ents){if(e.k!=='skier')continue;if(J.bur&&!J.bur.dug&&e.i===0&&f>=J.slideAt){e.x=J.bur.x;e.z=J.bur.z;e.y=terrH(e.x,e.z)-.8;continue}
    const w=f<1?Math.sin(J.t*1.4+e.ph)*25:(e.i-J.n/2)*4;e.x=lerp(J.top.x,J.bot.x,f)+px*w;e.z=lerp(J.top.z,J.bot.z,f)+pz*w;e.y=terrH(e.x,e.z);e.ry=Math.atan2(dx,dz)+(f<1?Math.cos(J.t*1.4+e.ph)*.5:0)}
  const h=HL;if(h&&h.alive&&J.st==='pick'&&!h.onGround&&skNear(h,J.bot,300))G.prompt={k:'ui.sk_land',age:0}}
function skDay(){const J=skOf();if(J){if(CAR.day>J.due)skEnd(J.back?'done':'late');return}if(CAR.skOff&&CAR.day>CAR.skOff.due)CAR.skOff=null;
  if(!CAR.skOff&&CAR.day>2&&seasonOf()==='winter'&&Math.random()<.3)CAR.skOff=skMake()}
function skHTML(){const J=skOf(),o=CAR.skOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('sk.title')}</b>`+(CAR.skN?` ${chip(th('sk.n',{count:CAR.skN}),'#d9f0ff')}`:'');
  if(J)s+=`<p>${th('sk.st_'+J.st,{place:siteName(J.site),count:J.n,cr:nf(J.per)})}</p>`+(J.pow?`<p class="small">${th('sk.powder')}</p>`:'');
  else s+=`<p>${th('sk.offer',{place:siteName(o.site),count:o.n,cr:nf(o.per)})}</p>`+(o.pow?`<p class="small">${th('sk.powder')}</p>`:'')+B(th('sk.take'),()=>{skTake();renderUI()},{k:'skt',cls:'primary'});
  return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+skHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='skier')return d2(e,s);drawMesh(MESH.crate,model(e.x,e.y,e.z,e.ry||0,0,0,.45,1.5,.35),e.c);
  drawMesh(MESH.crate,model(e.x,e.y,e.z,e.ry||0,0,0,.25,.05,1.8),[.9,.9,.95])}}
