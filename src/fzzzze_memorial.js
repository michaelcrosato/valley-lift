// ---------------------------------------------------------------- memorial flights: a family books the helicopter to scatter a loved one's ashes over a high place that mattered to them. No hurry and no thrills: they remember how gently you flew. Every hard jolt, steep drop or scrape near the ground costs their comfort, and the fee follows it
const LF_HOLD=20,LF_R=80,LF_TIP=85;
const lfOf=()=>CAR&&CAR.lf||null;
const lfAboard=J=>J&&(J.st==='out'||J.st==='back');
function lfMake(){const T=towns().filter(s=>!(FAC[s.own]&&hostileTo(s.own)));const s=pick(T);if(!s)return null;let best=null,bh=-1e9;
  for(let i=0;i<40;i++){const a=rnd(0,TAU),d=rnd(800,2200),x=clamp(s.x+Math.cos(a)*d,-MAPR+300,MAPR-300),z=clamp(s.z+Math.sin(a)*d,-MAPR+300,MAPR-300),y=terrH(x,z);if(y<=WATER+2)continue;if(y>bh){bh=y;best={x,z}}}
  if(!best)return null;return{site:s.id,px:best.x,pz:best.z,st:'pick',ht:0,cf:100,per:Math.round((500+CAR.pilot.lvl*30)/10)*10,due:CAR.day+1}}
function lfTake(){const o=CAR.lfOff;if(!o||lfOf())return'no';o.due=CAR.day+1;CAR.lf=o;CAR.lfOff=null;radio('ops','ops.lf_go',{place:siteName(o.site)});lfMarks();saveCareer();return'ok'}
function lfMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.lf2);const J=lfOf();if(!J)return;const s=SITE[J.site];
  if(J.st==='out')G.marks.push({x:J.px,z:J.pz,k:'mark.lf_place',lf2:1});else if(s)G.marks.push({x:s.x,z:s.z,k:J.st==='pick'?'mark.lf_family':'mark.lf_home',lf2:1})}
{const fs=freeSeats;freeSeats=function(h){return fs(h)-(lfAboard(CAR&&CAR.lf)?2:0)}}
function lfEnd(ok){const J=lfOf();if(!J)return 0;CAR.lf=null;const s=SITE[J.site];let pay=0;
  if(ok){const cf=Math.round(J.cf);pay=Math.round(J.per*cf/100/10)*10+(cf>=LF_TIP?150:0);money(pay);addXP(8);if(s&&FAC[s.own])addRep(s.own,cf>=LF_TIP?2:cf>=50?1:0,true);if(cf>=LF_TIP)deed('mercy');CAR.lfN=(CAR.lfN||0)+1;
    radio('ops',cf>=LF_TIP?'ops.lf_thanks':cf>=50?'ops.lf_paid':'ops.lf_shaken',{cr:nf(pay),n:cf});logE('log.lf_done',{place:siteName(J.site),cr:nf(pay),n:cf})}
  else{if(s&&FAC[s.own])addRep(s.own,-1,true);radio('ops','ops.lf_missed',{place:siteName(J.site)})}if(G)G.lfV=null;lfMarks();saveCareer();return pay}
function lfAction(h){const J=lfOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h)||!atTown(h,J.site))return null;
  if(J.st==='pick')return{k:'act.lf_board',fn:()=>{if(freeSeats(h)<2){G.prompt={k:'ui.tour_seats',age:0};return}J.st='out';J.cf=100;G.lfV=null;radio('pilot','pilot.lf_board');lfMarks();saveCareer()}};
  if(J.st==='back')return{k:'act.lf_off',v:{n:Math.round(J.cf)},fn:()=>lfEnd(true)};return null}
function updLf(dt){const J=lfOf();if(!J||!G||state!=='play'||dt<=0)return;if(!G.marks.some(k=>k.lf2))lfMarks();const h=HL;if(!h||!h.alive||!lfAboard(J))return;
  const P=G.lfV;G.lfV={vx:h.vx,vy:h.vy,vz:h.vz,hull:h.hull};if(!P||h.onGround)return;
  const dv=Math.hypot(h.vx-P.vx,h.vy-P.vy,h.vz-P.vz)/dt,agl=h.y-terrH(h.x,h.z);let lose=0;
  if(dv>6)lose+=(dv-6)*dt*1.5;if(h.vy<-12)lose+=dt*3;if(agl<12)lose+=dt*4;if(h.hull<P.hull-.5)lose+=10;
  if(lose>0){const was=J.cf;J.cf=clamp(J.cf-lose,0,100);if(was>=60&&J.cf<60)radio('pilot','pilot.lf_uneasy')}
  if(J.st!=='out')return;const d=Math.hypot(h.x-J.px,h.z-J.pz),sp=Math.hypot(h.vx,h.vz);
  if(d<LF_R&&sp<6&&agl>=20&&agl<=150){if(J.ht===0)radio('pilot','pilot.lf_door');J.ht+=dt;G.prompt={k:'ui.lf_hold',v:{n:Math.min(99,Math.round(J.ht/LF_HOLD*100))},age:0};
    if(Math.random()<dt*4)emit(h.x+rnd(-1,1),h.y-1,h.z+rnd(-1,1),rnd(-1,1),-1,rnd(-1,1),.5,.6,1.6,.8,.8,.78,.5,3,.1);
    if(J.ht>=LF_HOLD){J.st='back';radio('pilot','pilot.lf_done');lfMarks();saveCareer()}}
  else if(d<LF_R*2)G.prompt={k:'ui.lf_gentle',age:0}}
function lfDay(){const J=lfOf();if(J){if(CAR.day>J.due)lfEnd(false);return}if(CAR.lfOff&&CAR.day>CAR.lfOff.due)CAR.lfOff=null;if(!CAR.lfOff&&CAR.day>2&&Math.random()<.06)CAR.lfOff=lfMake()}
function lfHTML(){const J=lfOf(),o=CAR.lfOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('lf.title')}</b>`+(CAR.lfN?` ${chip(th('lf.n',{count:CAR.lfN}),'#e8e0f0')}`:'');
  if(J)s+=`<p>${th('lf.st_'+J.st,{place:siteName(J.site)})}</p>`+(lfAboard(J)?`<p>${th('lf.cf',{n:Math.round(J.cf)})}</p>`+barH(J.cf/100,J.cf>=LF_TIP?'#9fe0a0':J.cf>=50?'#ffd27a':'#ff8a7a'):'')+`<p class="small">${th('lf.how',{s:LF_HOLD})}</p>`;
  else s+=`<p>${th('lf.offer',{place:siteName(o.site),cr:nf(o.per)})}</p><p class="small">${th('lf.how',{s:LF_HOLD})}</p>`+B(th('lf.take'),()=>{lfTake();renderUI()},{k:'lft',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+lfHTML()}
