// ---------------------------------------------------------------- the film capsule: a survey satellite drops its film capsule under a parachute over the valley. The agency pays best if you snatch it out of the air before it hits the ground, as the film inside spoils on impact. A foreign buyer would like the film too
const cpOf=()=>CAR&&CAR.cp||null;
const CP_ALT=1500,CP_FALL=6,CP_CATCH=8,CP_ABOVE=2,CP_ABOVE2=12,CP_REL=8,CP_PICK=30,CP_LIMIT=900;
function cpMake(){const tw=towns();for(let k=0;k<30;k++){const T=pick(tw);if(!T)continue;const a=rnd(0,TAU),r=rnd(2000,4000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
    return{town:T.id,x,z,y:terrH(x,z)+CP_ALT,st:'offer',t:0,held:0,down:0,dmg:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function cpStart(){if(cpOf())return null;const J=cpMake();if(!J)return null;CAR.cp=J;radio('ops','ops.cp_call',{town:siteName(J.town)});cpMarks();saveCareer();return J}
function cpTake(){const J=cpOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.cp_take',{town:siteName(J.town)});cpEnts();cpMarks();saveCareer();return'ok'}
function cpMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.cp2);const J=cpOf();if(!J)return;if(J.st==='offer'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.cp_agency',cp2:1});return}
  if(J.held){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.cp_agency',cp2:1})}else G.marks.push({x:J.x,z:J.z,k:'mark.cp_capsule',cp2:1})}
function cpEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='cpcap');const J=cpOf();if(!J||J.st!=='on'||J.held)return;G.ents.push({k:'cpcap',x:J.x,y:J.y,z:J.z})}
function cpGrab(){const J=cpOf();if(!J||J.held)return'no';J.held=1;radio('pilot',J.down?'pilot.cp_pick':'pilot.cp_snatch');cpEnts();cpMarks();saveCareer();return'ok'}
function cpHand(){const J=cpOf();if(!J||!J.held)return'no';const cr=J.dmg?J.per*2:J.per*5;money(cr);addXP(J.dmg?10:24);addRep('auth',1,true);if(!J.dmg)deed('dare',1);
  radio('ops',J.dmg?'ops.cp_spoiled':'ops.cp_done',{cr:nf(cr)});logE('log.cp_done',{cr:nf(cr)});cpEnd(J.dmg?'spoiled':'caught');return'ok'}
function cpSell(){const J=cpOf();if(!J||!J.held)return'no';const cr=J.dmg?J.per*3:J.per*7;money(cr);deed('greed',1);addRep('auth',-3,true);radio('ops','ops.cp_sold',{cr:nf(cr)});logE('log.cp_sold',{cr:nf(cr)});cpEnd('sold');return'ok'}
function cpEnd(how){const J=cpOf();if(!J)return;if(how==='late')radio('ops','ops.cp_late');if(how==='sank')radio('ops','ops.cp_sank');CAR.cpN=(CAR.cpN||0)+1;CAR.cpK=CAR.cpK||{caught:0,spoiled:0,sold:0};if(CAR.cpK[how]!=null)CAR.cpK[how]++;
  CAR.cp=null;if(G)G.ents=G.ents.filter(e=>e.k!=='cpcap');cpMarks();saveCareer()}
function cpAction(h){const J=cpOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(!J.held&&J.down&&Math.hypot(h.x-J.x,h.z-J.z)<CP_PICK)return{k:'act.cp_pick',v:{},fn:()=>cpGrab()};if(J.held&&atTown(h,J.town))return{k:'act.cp_hand',v:{},fn:()=>cpHand()};return null}
function updCapsule(dt){const J=cpOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!J.held&&!G.ents.some(e=>e.k==='cpcap'))cpEnts();if(!G.marks.some(k=>k.cp2))cpMarks();J.t+=dt;if(J.t>=CP_LIMIT){cpEnd('late');return}if(J.held)return;
  if(!J.down){const w=windV();J.x+=w[0]*.5*dt;J.z+=w[1]*.5*dt;J.y-=CP_FALL*dt;const g=terrH(J.x,J.z);if(J.y<=g){J.y=g;if(g<=WATER){cpEnd('sank');return}J.down=1;J.dmg=1;radio('ops','ops.cp_down');cpMarks();saveCareer()}
    const h=HL;if(h&&h.kind==='heli'&&!h.onGround&&h.alive){const d=Math.hypot(h.x-J.x,h.z-J.z),dy=h.y-J.y,w2=windV(),rel=Math.hypot(h.vx-w2[0]*.5,h.vz-w2[1]*.5);
      if(d<CP_CATCH*4&&d>=CP_CATCH)G.prompt={k:'ui.cp_close',age:0};if(d<CP_CATCH&&dy>=CP_ABOVE&&dy<=CP_ABOVE2&&rel<CP_REL)cpGrab()}}
  const e=G.ents.find(q=>q.k==='cpcap');if(e){e.x=J.x;e.y=J.y;e.z=J.z}if(Math.random()<.05)cpMarks()}
function cpDay(){const J=cpOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.cp=null;cpMarks();saveCareer()}return}if(CAR.day>8&&Math.random()<.03)cpStart()}
function cpHTML(){const J=cpOf();if(!J&&!CAR.cpN)return'';const K=CAR.cpK||{caught:0,spoiled:0,sold:0};let s=`<div class="item"><b>${th('cp.title')}</b>`+(CAR.cpN?` ${chip(th('cp.n',{a:K.caught,b:K.spoiled,c:K.sold}),'#c8c8e8')}`:'');
  if(!J)return s+`<p>${th('cp.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('cp.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('cp.take'),()=>{cpTake();renderUI()},{k:'cptake'})+'</div>';
  const h=Math.max(0,Math.round(J.y-terrH(J.x,J.z)));return s+`<p>${th(J.held?'cp.held':J.down?'cp.down':'cp.on',{town:siteName(J.town),m:h,s:Math.max(0,Math.round(CP_LIMIT-J.t))})}</p>`+(J.held?B(th('cp.sell',{cr:nf(J.dmg?J.per*3:J.per*7)}),()=>{cpSell();renderUI()},{k:'cpsell'}):'')+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+cpHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='cpcap')return d2(e,s);const J=cpOf();drawMesh(MESH.drum,model(e.x,e.y,e.z,0,0,0,1.6,1.2,1.6),[.8,.78,.7]);
  if(J&&!J.down){for(let i=0;i<6;i++)drawMesh(MESH.crate,model(e.x,e.y+9,e.z,i/6*Math.PI,0,0,8,.15,2.2),i%2?[.95,.95,.95]:[.95,.45,.15])}}}
