// ---------------------------------------------------------------- fish stocking: a town hatchery pays to have young fish flown up the river and let go at quiet stretches far from people. The fish only live so long in the tank, and warm air kills them faster, so fly early or high and don't dawdle. Hover low and slow over the water to let each batch go
const FSH_HOLD=3;
const fshOf=()=>CAR&&CAR.fsh||null;
function fshPts(n){const P=[];for(let k=0;k<500&&P.length<n;k++){const z=rnd(-MAPR*.85,MAPR*.85),x=riverX(z);if(Math.abs(x)>MAPR*.9)continue;
  if(SITES.some(s=>Math.hypot(s.x-x,s.z-z)<(s.ro||200)+600))continue;if(P.some(p=>Math.abs(p.z-z)<700))continue;P.push({x,z,done:0})}return P.length>=n?P:null}
function fshMake(){const T=towns().filter(s=>!(FAC[s.own]&&hostileTo(s.own)));const s=pick(T);if(!s)return null;const P=fshPts(3);if(!P)return null;
  return{site:s.id,pts:P,per:Math.round((220+CAR.pilot.lvl*10)/10)*10,due:CAR.day+2,st:'wait',life:100,hold:0,got:0}}
function fshTake(){const o=CAR.fshOff;if(!o||fshOf())return'no';CAR.fsh=o;CAR.fshOff=null;radio('ops','ops.fsh_go',{place:siteName(o.site),count:o.pts.length});fshMarks();saveCareer();return'ok'}
function fshMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.fsh2);const J=fshOf();if(!J)return;
  if(J.st==='wait'){const s=SITE[J.site];G.marks.push({x:s.x,z:s.z,k:'mark.fsh_hatch',fsh2:1});return}for(const p of J.pts)if(!p.done)G.marks.push({x:p.x,z:p.z,k:'mark.fsh_drop',fsh2:1})}
function fshEnd(){const J=fshOf();if(!J)return 0;CAR.fsh=null;const s=SITE[J.site];const pay=Math.round(J.got*J.per/100/10)*10;if(pay){money(pay);addXP(8+J.pts.filter(p=>p.done).length*4);if(FAC[s.own])addRep(s.own,1,true);addRep('relief',1,true);CAR.fshN=(CAR.fshN||0)+1}
  else if(FAC[s.own])addRep(s.own,-1,true);radio('ops',pay?'ops.fsh_paid':'ops.fsh_none',{cr:nf(pay)});logE('log.fsh_done',{place:siteName(J.site),cr:nf(pay)});fshMarks();saveCareer();return pay}
function fshAction(h){const J=fshOf();if(!J||!G||J.st!=='wait'||!landedOK(h)||!atTown(h,J.site))return null;
  return{k:'act.fsh_load',fn:()=>{if(freeSeats(h)<1){G.prompt={k:'ui.tour_seats',v:{count:1},age:0};return}J.st='fly';J.life=100;radio('pilot','pilot.fsh_load');fshMarks();saveCareer()}}}
function updFish(dt){const J=fshOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.fsh2))fshMarks();if(J.st!=='fly')return;const h=HL;if(!h||!h.alive)return;
  J.life-=(.05+Math.max(0,tempAt(h.y)-12)*.02)*dt;if(J.life<=0){J.life=0;radio('pilot','pilot.fsh_dead');fshEnd();return}
  const agl=h.y-Math.max(WATER,terrH(h.x,h.z)),sp=Math.hypot(h.vx,h.vz);const p=J.pts.find(q=>!q.done&&Math.hypot(q.x-h.x,q.z-h.z)<40);
  if(!p){J.hold=0;if(J.life<40&&!J.warn){J.warn=1;radio('pilot','pilot.fsh_weak')}return}
  if(agl<15&&sp<8&&terrH(h.x,h.z)<WATER){J.hold+=dt;G.prompt={k:'ui.fsh_hold',v:{n:Math.min(99,Math.round(J.hold/FSH_HOLD*100)),life:Math.round(J.life)},age:0};
    if(J.hold>=FSH_HOLD){J.hold=0;p.done=1;J.got+=J.life;for(let i=0;i<24;i++)emit(h.x+rnd(-2,2),WATER+.3,h.z+rnd(-2,2),rnd(-2,2),rnd(1,4),rnd(-2,2),.9,.6,1.6,.8,.9,1,.6,2,-1);
      radio('pilot','pilot.fsh_drop',{n:Math.round(J.life)});fshMarks();if(J.pts.every(q=>q.done))fshEnd();else saveCareer()}}
  else{J.hold=Math.max(0,J.hold-dt);G.prompt={k:'ui.fsh_low',v:{life:Math.round(J.life)},age:0}}}
function fshDay(){const J=fshOf();if(J){if(CAR.day>J.due)fshEnd();return}if(CAR.fshOff&&CAR.day>CAR.fshOff.due)CAR.fshOff=null;
  if(!CAR.fshOff&&CAR.day>2&&seasonOf()!=='winter'&&Math.random()<.15)CAR.fshOff=fshMake()}
function fshHTML(){const J=fshOf(),o=CAR.fshOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('fsh.title')}</b>`+(CAR.fshN?` ${chip(th('fsh.n',{count:CAR.fshN}),'#a9e0f0')}`:'');
  if(J)s+=`<p>${th(J.st==='fly'?'fsh.fly':'fsh.wait',{place:siteName(J.site),n:J.pts.filter(p=>!p.done).length,life:Math.round(J.life)})}</p><p class="small">${th('fsh.how')}</p>`;
  else s+=`<p>${th('fsh.offer',{place:siteName(o.site),count:o.pts.length,cr:nf(o.per)})}</p><p class="small">${th('fsh.how')}</p>`+B(th('fsh.take'),()=>{fshTake();renderUI()},{k:'fsht',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+fshHTML()}
