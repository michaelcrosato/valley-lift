// ---------------------------------------------------------------- cargo plane down: a freighter has come down in the hills. There are survivors, and there is cargo worth a lot of money, and a salvage crew is already on its way to strip the wreck. Seats are few. Who and what you fly out first is up to you
const pcOf=()=>CAR&&CAR.pc||null;
const PC_RIVAL=240,PC_LIFE=420;
function pcMake(){let p=null;for(let i=0;i<20&&!p;i++){const q=landSpot(0,0,rnd(2200,4200));if(q&&!SITES.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<900))p=q}if(!p)return null;
  const n=2+(Math.random()<.5?1:0);return{x:p.x,z:p.z,n,left:n,hurt:0,crates:3,cAboard:0,t:0,hp:100,gone:0,lost:0,per:Math.round((120+CAR.pilot.lvl*8)/10)*10,cv:Math.round((260+CAR.pilot.lvl*15)/10)*10}}
function pcStart(){if(pcOf())return null;const J=pcMake();if(!J)return null;CAR.pc=J;radio('ops','ops.pc_call',{count:J.n});pcMarks();if(G)G.pcSp=0;saveCareer();return J}
function pcMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.pc2);const J=pcOf();if(J&&(J.left||(J.crates&&!J.gone)))G.marks.push({x:J.x,z:J.z,k:'mark.pc',pc2:1})}
function pcSpawn(){if(!G)return;G.pcSp=1;G.ents=G.ents.filter(e=>e.k!=='pcwreck');const J=pcOf();if(J)G.ents.push({k:'pcwreck',x:J.x,z:J.z,y:terrH(J.x,J.z),n:J.left,c:J.gone?0:J.crates,rival:J.t>=PC_RIVAL})}
function pcPeople(h){const J=pcOf();if(!J||!J.left)return'no';const n=Math.min(J.left,h?Math.max(0,freeSeats(h)):J.left);if(n<1)return'seats';J.left-=n;J.hurt+=n;radio('pilot','pilot.pc_people',{count:n,left:J.left});pcSpawn();pcMarks();saveCareer();return'ok'}
function pcCargo(h){const J=pcOf();if(!J||!J.crates||J.gone)return'no';if(h&&freeSeats(h)<1)return'seats';J.crates--;J.cAboard++;radio('pilot','pilot.pc_cargo',{count:J.crates});pcSpawn();pcMarks();saveCareer();return'ok'}
function pcHand(){const J=pcOf();if(!J||!(J.hurt||J.cAboard))return 0;let cr=0;if(J.hurt){const c=Math.round(J.per*J.hurt*(.5+J.hp/200));cr+=c;addRep('relief',2,true);deed('mercy');radio('ops','ops.pc_people_safe',{count:J.hurt,cr:nf(c)});logE('log.pc_people',{count:J.hurt})}
  if(J.cAboard){const c=J.cv*J.cAboard;cr+=c;addRep('salt',-1,true);radio('ops','ops.pc_cargo_sold',{count:J.cAboard,cr:nf(c)});logE('log.pc_cargo',{count:J.cAboard,cr:nf(c)})}
  money(cr);J.hurt=0;J.cAboard=0;pcCheck();saveCareer();return cr}
function pcCheck(){const J=pcOf();if(!J)return;if(!J.left&&!J.hurt&&!J.cAboard&&(!J.crates||J.gone)){if(J.lost)addRep('relief',-1,true);CAR.pc=null;CAR.pcN=(CAR.pcN||0)+1;pcMarks();pcSpawn();saveCareer()}}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.pc;return fs(h)-(J?J.hurt+J.cAboard:0)}}
function pcAction(h){const J=pcOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;const near=Math.hypot(J.x-h.x,J.z-h.z)<90;
  if(near&&J.left)return{k:'act.pc_people',v:{count:J.left},fn:()=>pcPeople(h)};if(near&&J.crates&&!J.gone)return{k:'act.pc_cargo',v:{count:J.crates},fn:()=>pcCargo(h)};
  if((J.hurt||J.cAboard)&&(where()==='base'||towns().some(T=>atTown(h,T.id))))return{k:'act.pc_hand',v:{},fn:()=>pcHand()};return null}
function updCrash(dt){const J=pcOf();if(!J||!G||state!=='play')return;if(!G.pcSp)pcSpawn();if(!G.marks.some(k=>k.pc2))pcMarks();J.t+=dt;
  if(!J.gone&&J.t>=PC_RIVAL){J.gone=1;if(J.crates)radio('ops','ops.pc_rival',{count:J.crates});pcSpawn();pcMarks();pcCheck()}
  if(J.left){J.hp-=100/PC_LIFE*dt;if(J.hp<=0){J.hp=0;J.lost+=J.left;radio('ops','ops.pc_lost',{count:J.left});logE('log.pc_lost',{count:J.left});J.left=0;pcSpawn();pcMarks();pcCheck()}}}
function pcDay(){if(pcOf())return;if(CAR.day>6&&Math.random()<.03)pcStart()}
function pcHTML(){const J=pcOf();if(!J&&!CAR.pcN)return'';let s=`<div class="item"><b>${th('pc.title')}</b>`+(CAR.pcN?` ${chip(th('pc.n',{count:CAR.pcN}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('pc.none')}</p></div>`;if(J.left)s+=`<p>${th('pc.people',{count:J.left,hp:Math.round(J.hp)})}</p>`;
  if(J.crates&&!J.gone)s+=`<p>${th('pc.cargo',{count:J.crates,cr:nf(J.cv),s:Math.max(0,Math.round(PC_RIVAL-J.t))})}</p>`;else if(J.gone)s+=`<p>${th('pc.stripped')}</p>`;
  if(J.hurt||J.cAboard)s+=`<p>${th('pc.aboard',{p:J.hurt,c:J.cAboard})}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+pcHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='pcwreck')return d2(e,s);drawMesh(MESH.wreck||MESH.truck,model(e.x,e.y,e.z,.7,0,0,2.2),[.5,.5,.52]);for(let i=0;i<e.c;i++)drawMesh(MESH.crate,model(e.x+12+i*3,e.y,e.z+6,0,0,0,1.4),[.45,.38,.25]);
  for(let i=0;i<e.n;i++)drawMesh(MESH.soldier,model(e.x-8+i*1.5,e.y,e.z+8,0,0,0,1),[.9,.9,.85]);if(e.rival)drawMesh(MESH.truck,model(e.x+25,e.y,e.z-10,1,0,0,1,1,1),[.6,.5,.8])}}
