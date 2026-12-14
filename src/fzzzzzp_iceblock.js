// ---------------------------------------------------------------- festival ice: a summer festival wants a block of glacier ice for its carving contest. Cut it high on the peaks and fly it down before the heat takes it. Warm low air melts it fast, so climb where the air is cold. A hotel in another town will pay more to have it diverted
const ibOf=()=>CAR&&CAR.ib||null;
const IB_K=.00022,IB_LIMIT=900,IB_MIN=.2;
function ibMake(){const tw=towns().filter(t=>!(FAC[t.own]&&hostileTo(t.own)));const T=pick(tw);if(!T)return null;let best=null,bh=-1e9;
  for(let k=0;k<80;k++){const x=rnd(-MAPR*.85,MAPR*.85),z=rnd(-MAPR*.85,MAPR*.85),d=Math.hypot(x-T.x,z-T.z);if(d<2500||d>5000)continue;const y=terrH(x,z);if(y>bh){bh=y;best={x,z}}}
  if(!best)return null;const R=pick(tw.filter(t=>t!==T&&Math.hypot(t.x-T.x,t.z-T.z)>800));
  return{x:best.x,z:best.z,town:T.id,rival:R?R.id:'',st:'offer',t:0,ice:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}
function ibStart(){if(ibOf())return null;const J=ibMake();if(!J)return null;CAR.ib=J;radio('ops','ops.ib_call',{town:siteName(J.town)});ibMarks();saveCareer();return J}
function ibTake(){const J=ibOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.ib_take',{town:siteName(J.town),s:IB_LIMIT});ibEnts();ibMarks();saveCareer();return'ok'}
function ibMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ib2);const J=ibOf();if(!J||J.st==='offer')return;
  if(!J.ice)G.marks.push({x:J.x,z:J.z,k:'mark.ib_ice',ib2:1});else{const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.ib_fest',ib2:1});const R=J.rival&&SITE[J.rival];if(R)G.marks.push({x:R.x,z:R.z,k:'mark.ib_hotel',ib2:1})}}
function ibEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='ibice');const J=ibOf();if(!J||J.st!=='on'||J.ice)return;G.ents.push({k:'ibice',x:J.x,z:J.z,y:terrH(J.x,J.z)})}
function ibLoad(h){const J=ibOf();if(!J||J.st!=='on'||J.ice)return'no';if(h&&freeSeats(h)<2)return'seats';J.ice=1;radio('pilot','pilot.ib_cut');if(J.rival)radio('ops','ops.ib_rival',{town:siteName(J.rival),cr:nf(J.per*6)});ibEnts();ibMarks();saveCareer();return'ok'}
function ibHand(where){const J=ibOf();if(!J||!J.ice)return'no';const p=Math.round(J.ice*100);
  if(where==='rival'){const cr=Math.round(J.per*6*J.ice);money(cr);deed('greed',1);const o=SITE[J.town]&&SITE[J.town].own;if(FACS.includes(o))addRep(o,-2,true);radio('ops','ops.ib_hotel',{cr:nf(cr),p});logE('log.ib_hotel',{cr:nf(cr)})}
  else{const cr=Math.round(J.per*5*J.ice);money(cr);deed('honor',1);const o=SITE[J.town]&&SITE[J.town].own;if(FACS.includes(o))addRep(o,2,true);addXP(15);radio('ops','ops.ib_fest',{cr:nf(cr),p});logE('log.ib_fest',{cr:nf(cr),p})}
  CAR.ibBest=Math.max(CAR.ibBest||0,p);ibEnd(where==='rival'?'hotel':'fest');return'ok'}
function ibEnd(how){const J=ibOf();if(!J)return;if(how==='melt'){radio('ops','ops.ib_melt');logE('log.ib_melt')}else if(how==='late'){radio('ops','ops.ib_late')}
  CAR.ibN=(CAR.ibN||0)+1;CAR.ibK=CAR.ibK||{fest:0,hotel:0};if(how==='fest'||how==='hotel')CAR.ibK[how]++;CAR.ib=null;if(G)G.ents=G.ents.filter(e=>e.k!=='ibice');ibMarks();saveCareer()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.ib;return fs(h)-(J&&J.ice?2:0)}}
function ibAction(h){const J=ibOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(!J.ice&&Math.hypot(h.x-J.x,h.z-J.z)<40)return{k:'act.ib_load',v:{},fn:()=>ibLoad(h)};
  if(J.ice&&atTown(h,J.town))return{k:'act.ib_fest',v:{p:Math.round(J.ice*100)},fn:()=>ibHand('fest')};
  if(J.ice&&J.rival&&atTown(h,J.rival))return{k:'act.ib_hotel',v:{p:Math.round(J.ice*100)},fn:()=>ibHand('rival')};return null}
function ibRate(y,ground){const c=typeof tempAt==='function'?tempAt(y):20;return IB_K*Math.max(0,c)*(ground?1.6:1)}
function updFestIce(dt){const J=ibOf();if(!J||!G||state!=='play')return;if(J.st!=='on')return;if(!J.ice&&!G.ents.some(e=>e.k==='ibice'))ibEnts();if(!G.marks.some(k=>k.ib2))ibMarks();
  J.t+=dt;if(J.t>=IB_LIMIT){ibEnd('late');return}if(!J.ice)return;const h=HL;const y=h?h.y:0;const r=ibRate(y,h&&h.onGround);J.ice=Math.max(0,J.ice-r*dt);
  if(h&&!h.onGround&&Math.random()<dt*.6)emit(h.x+rnd(-1,1),h.y-2,h.z+rnd(-1,1),0,-3,0,1,.3,.2,.8,.9,1,.2,2,1);
  if(J.ice<IB_MIN){ibEnd('melt');return}G.prompt=G.prompt&&G.prompt.k!=='ui.ib_ice'?G.prompt:{k:'ui.ib_ice',v:{p:Math.round(J.ice*100),c:Math.round(typeof tempAt==='function'?tempAt(y):20)},age:0}}
function ibDay(){const J=ibOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.ib=null;ibMarks();saveCareer()}return}const se=seasonOf&&seasonOf();if(se!=='summer')return;if(CAR.day>5&&Math.random()<.05)ibStart()}
function ibHTML(){const J=ibOf();if(!J&&!CAR.ibN)return'';const K=CAR.ibK||{fest:0,hotel:0};let s=`<div class="item"><b>${th('ib.title')}</b>`+(CAR.ibN?` ${chip(th('ib.n',{f:K.fest,h:K.hotel,p:CAR.ibBest||0}),'#bfe8ff')}`:'');
  if(!J)return s+`<p>${th('ib.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('ib.offer',{town:siteName(J.town),cr:nf(J.per*5),s:IB_LIMIT})}</p>`+B(th('ib.take'),()=>{ibTake();renderUI()},{k:'ibtake'})+'</div>';
  const left=Math.max(0,Math.round(IB_LIMIT-J.t));if(!J.ice)return s+`<p>${th('ib.cut',{s:left})}</p></div>`;
  return s+`<p>${th('ib.carry',{p:Math.round(J.ice*100),town:siteName(J.town),s:left})}</p>`+(J.rival?`<p>${th('ib.hotel',{town:siteName(J.rival),cr:nf(J.per*6)})}</p>`:'')+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+ibHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='ibice')return d2(e,s);drawMesh(MESH.boulder||MESH.crate,model(e.x,e.y,e.z,0,0,0,2.2,1.6,2.2),[.82,.92,1])}}
