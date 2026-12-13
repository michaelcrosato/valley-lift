// ---------------------------------------------------------------- glider club tow days: the club hooks a sailplane onto a line behind you, and you climb it at a steady speed up into the thermal and let it go. Rush and the line snaps; dawdle and the glider pilot lets go early. A glider released short of the lift lands out in some farmer's field, and its pilot needs a ride home
const SG_LO=14,SG_HI=35,SG_H=400;
const sgOf=()=>CAR&&CAR.sg||null;
function sgMake(){const T=towns().filter(s=>!(FAC[s.own]&&hostileTo(s.own)));const s=pick(T);if(!s)return null;const f=landSpot(s.x,s.z,rnd(200,400));if(!f)return null;let th=null;
  for(let i=0;i<10&&!th;i++){const p=landSpot(f.x,f.z,rnd(700,1200));if(p)th={x:p.x,z:p.z,r:160}}if(!th)return null;
  return{site:s.id,f:{x:f.x,z:f.z},fy:terrH(f.x,f.z),th,n:2+(Math.random()*3|0),done:0,good:0,tow:0,out:[],carry:0,per:Math.round((80+CAR.pilot.lvl*6)/10)*10,due:CAR.day+1,fT:0,sT:0,earned:0}}
function sgTake(){const o=CAR.sgOff;if(!o||sgOf())return'no';o.due=CAR.day+1;CAR.sg=o;CAR.sgOff=null;radio('ops','ops.sg_go',{place:siteName(o.site)});sgMarks();sgEnts();saveCareer();return'ok'}
function sgMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.sg2);const J=sgOf();if(!J)return;G.marks.push({x:J.f.x,z:J.f.z,k:'mark.sg_club',sg2:1});if(J.done<J.n)G.marks.push({x:J.th.x,z:J.th.z,k:'mark.sg_thermal',sg2:1});J.out.forEach(p=>G.marks.push({x:p.x,z:p.z,k:'mark.sg_out',sg2:1}))}
function sgEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='sgclub'&&e.k!=='sgout');const J=sgOf();if(!J)return;G.ents.push({k:'sgclub',x:J.f.x,z:J.f.z,y:J.fy});J.out.forEach(p=>G.ents.push({k:'sgout',x:p.x,z:p.z,y:terrH(p.x,p.z),ry:p.ry||0}))}
const sgNear=(h,p,r)=>Math.hypot(p.x-h.x,p.z-h.z)<r;
function sgHook(h){const J=sgOf();if(!J||J.tow||J.done>=J.n)return'no';J.tow=1;J.fT=J.sT=0;if(G)G.ents.push({k:'sgglider',x:h.x,y:h.y,z:h.z,ry:0});radio('pilot','pilot.sg_hooked');saveCareer();return'ok'}
function sgLandOut(h){const J=sgOf();const p=landSpot(h.x,h.z,rnd(80,300))||{x:h.x,z:h.z};J.out.push({x:p.x,z:p.z,ry:rnd(0,TAU)})}
function sgUnhook(){if(G)G.ents=G.ents.filter(e=>e.k!=='sgglider')}
function sgFail(h,why){const J=sgOf();if(!J||!J.tow)return;J.tow=0;J.done++;sgUnhook();sgLandOut(h);radio('pilot',why==='snap'?'pilot.sg_snap':'pilot.sg_early');sgMarks();sgEnts();saveCareer()}
function sgRelease(h){const J=sgOf();if(!J||!J.tow)return'no';J.tow=0;J.done++;sgUnhook();const inTh=sgNear(h,J.th,J.th.r);let pay=J.per;
  if(inTh){J.good++;radio('pilot','pilot.sg_good')}else{pay=Math.round(J.per/20)*10;sgLandOut(h);radio('pilot','pilot.sg_low')}money(pay);J.earned+=pay;addXP(3);sgMarks();sgEnts();sgCheck();saveCareer();return inTh?'good':'low'}
function sgPick(h){const J=sgOf();if(!J)return'no';const i=J.out.findIndex(p=>sgNear(h,p,60));if(i<0||freeSeats(h)<1)return'no';J.out.splice(i,1);J.carry++;sgMarks();sgEnts();saveCareer();return'ok'}
function sgDrop(){const J=sgOf();if(!J||!J.carry)return 0;const pay=J.carry*60;money(pay);J.earned+=pay;J.carry=0;radio('ops','ops.sg_back',{cr:nf(pay)});sgCheck();saveCareer();return pay}
function sgCheck(){const J=sgOf();if(J&&J.done>=J.n&&!J.out.length&&!J.carry&&!J.tow)sgEnd()}
function sgEnd(){const J=sgOf();if(!J)return 0;CAR.sg=null;const s=SITE[J.site];let bonus=0;if(J.done>=J.n&&J.good===J.n){bonus=100;money(bonus);if(s&&FAC[s.own])addRep(s.own,1,true)}
  if(J.done)CAR.sgN=(CAR.sgN||0)+1;const tot=J.earned+bonus;radio('ops','ops.sg_paid',{place:siteName(J.site),cr:nf(tot)});logE('log.sg_done',{place:siteName(J.site),cr:nf(tot)});
  if(G)G.ents=G.ents.filter(e=>e.k!=='sgclub'&&e.k!=='sgout'&&e.k!=='sgglider');sgMarks();saveCareer();return tot}
function sgAction(h){const J=sgOf();if(!J||!h||h.kind!=='heli')return null;
  if(h.onGround&&landedOK(h)){if(sgNear(h,J.f,60)){if(J.carry)return{k:'act.sg_drop',v:{count:J.carry},fn:()=>sgDrop()};if(!J.tow&&J.done<J.n)return{k:'act.sg_hook',fn:()=>sgHook(h)};return null}
    if(J.out.some(p=>sgNear(h,p,60))){if(freeSeats(h)<1){G.prompt={k:'ui.tour_seats',age:0};return null}return{k:'act.sg_pick',fn:()=>sgPick(h)}}return null}
  if(J.tow&&h.y-J.fy>=SG_H)return{k:'act.sg_release',fn:()=>sgRelease(h)};return null}
function updGlide(dt){const J=sgOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.sg2))sgMarks();if(!G.ents.some(e=>e.k==='sgclub'))sgEnts();if(!J.tow)return;const h=HL;if(!h||!h.alive||h.kind!=='heli')return;
  if(h.onGround){J.tow=0;sgUnhook();return}const sp=Math.hypot(h.vx,h.vz),agl=h.y-terrH(h.x,h.z);
  const g=G.ents.find(e=>e.k==='sgglider');if(g){const k=sp>1?1/sp:0;g.x=h.x-(h.vx*k)*40;g.z=h.z-(h.vz*k)*40;g.y=Math.max(terrH(g.x,g.z)+1,h.y-10);g.ry=Math.atan2(h.vx,h.vz)}else G.ents.push({k:'sgglider',x:h.x,y:h.y,z:h.z,ry:0});
  if(sp>SG_HI){J.fT+=dt;G.prompt={k:'ui.sg_speed',v:{lo:SG_LO,hi:SG_HI},age:0};if(J.fT>1.5)sgFail(h,'snap')}else if(sp<SG_LO&&agl>20){J.sT+=dt;G.prompt={k:'ui.sg_speed',v:{lo:SG_LO,hi:SG_HI},age:0};if(J.sT>3)sgFail(h,'early')}else J.fT=J.sT=0}
function sgDay(){const J=sgOf();if(J){if(CAR.day>=J.due)sgEnd();return}if(CAR.sgOff&&CAR.day>CAR.sgOff.due)CAR.sgOff=null;const se=seasonOf();
  if(!CAR.sgOff&&CAR.day>2&&(se==='spring'||se==='summer')&&!wevOn('storm')&&Math.random()<.1)CAR.sgOff=sgMake()}
function sgHTML(){const J=sgOf(),o=CAR.sgOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('sg.title')}</b>`+(CAR.sgN?` ${chip(th('sg.n',{count:CAR.sgN}),'#f6e27a')}`:'');const how=`<p class="small">${th('sg.how',{lo:SG_LO,hi:SG_HI,m:SG_H})}</p>`;
  if(J)s+=`<p>${th('sg.on',{place:siteName(J.site),count:J.n-J.done})}</p>`+(J.out.length+J.carry?`<p>${th('sg.out',{count:J.out.length+J.carry})}</p>`:'')+how;
  else s+=`<p>${th('sg.offer',{place:siteName(o.site),count:o.n,cr:nf(o.per)})}</p>`+how+B(th('sg.take'),()=>{sgTake();renderUI()},{k:'sgtk',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+sgHTML()}
{const fs=freeSeats;freeSeats=function(h){return fs(h)-((CAR&&CAR.sg&&CAR.sg.carry)||0)}}
function sgDrawGlider(x,y,z,ry,rl){const c=[.95,.95,.92];drawMesh(MESH.crate,model(x,y,z,ry,0,rl||0,.7,.7,7),c);drawMesh(MESH.crate,model(x,y+.3,z+.6,ry,0,rl||0,15,.12,1),c);drawMesh(MESH.crate,model(x,y+.9,z-3.2,ry,0,0,.15,1.6,.8),c)}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='sgglider')return sgDrawGlider(e.x,e.y,e.z,e.ry,0);if(e.k==='sgout')return sgDrawGlider(e.x,e.y+.4,e.z,e.ry,.12);
  if(e.k!=='sgclub')return d2(e,s);drawMesh(MESH.crate,model(e.x,e.y,e.z-14,0,0,0,10,4,8),[.55,.6,.68]);drawMesh(MESH.pole,model(e.x+12,e.y,e.z,0,0,0,1,1,1),[.8,.8,.8]);
  drawMesh(MESH.crate,model(e.x+12,e.y+6,e.z+1.2,0,0,0,.3,.8,2.2),[1,.55,.15]);sgDrawGlider(e.x-6,e.y+.4,e.z+6,.4,.1)}}
