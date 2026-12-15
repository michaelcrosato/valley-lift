// ---------------------------------------------------------------- the ski tow: a river town's summer show wants a water skier pulled behind a helicopter. Pick the skier up off the water, then fly the river low and steady. Jerk the rope, slow down too much or drag them over a sandbar and they go under
const bjOf=()=>CAR&&CAR.bj||null;
const BJ_ROPE=25,BJ_PR=15,BJ_LO=5,BJ_HI=15,BJ_HOLD=3,BJ_VMIN=10,BJ_VMAX=20,BJ_JERK=4,BJ_RUN=2000,BJ_FALLS=3,BJ_LIMIT=900,BJ_SLOW=3;
function bjMake(){const tw=towns();let best=null,bd=1e9;for(const T of tw){const d=Math.abs(riverX(T.z)-T.x);if(d<bd&&Math.abs(T.z)<MAPR*.8){bd=d;best=T}}if(!best)return null;const own=SITE[best.id]&&SITE[best.id].own;let sz=null;for(let k=0;k<60&&sz==null;k++){const z=best.z+(k%2?1:-1)*(200+k*40);if(Math.abs(z)>MAPR*.85)continue;const x=riverX(z);if(terrH(x,z)<WATER-.5&&tw.every(U=>Math.hypot(U.x-x,U.z-z)>250))sz=z}if(sz==null)return null;
  return{town:best.id,own:FACS.includes(own)?own:null,sx:riverX(sz),sz,st:'offer',ph:'water',t:0,hold:0,slow:0,run:0,falls:0,pv:null,lx:0,lz:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}
function bjStart(){if(bjOf())return null;const J=bjMake();if(!J)return null;CAR.bj=J;radio('ops','ops.bj_call',{town:siteName(J.town)});bjMarks();saveCareer();return J}
function bjTake(){const J=bjOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.bj_take');bjEnts();bjMarks();saveCareer();return'ok'}
function bjMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.bj2);const J=bjOf();if(!J)return;if(J.st!=='on'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.bj_town',bj2:1});return}if(J.ph==='water')G.marks.push({x:J.sx,z:J.sz,k:'mark.bj_skier',bj2:1})}
function bjEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='bjski');const J=bjOf();if(!J||J.st!=='on')return;G.ents.push({k:'bjski',x:J.sx,y:WATER,z:J.sz})}
function bjFall(why){const J=bjOf();if(!J)return;J.falls++;J.ph='water';J.pv=null;J.slow=0;radio('pilot','pilot.bj_'+why,{n:BJ_FALLS-J.falls});if(J.falls>=BJ_FALLS){bjFinish();return}bjMarks();saveCareer()}
function bjFinish(){const J=bjOf();if(!J)return;const full=J.run>=BJ_RUN;let cr=Math.round(J.per*.5*Math.floor(Math.min(J.run,BJ_RUN)/200)/10)*10;if(full&&!J.falls)cr+=J.per*2;if(cr)money(cr);if(full)deed('dare',1);if(J.own)addRep(J.own,full?1:0,true);addXP(1+Math.floor(J.run/400));
  radio('ops',full?'ops.bj_full':'ops.bj_short',{m:Math.round(Math.min(J.run,BJ_RUN)),cr:nf(cr)});logE('log.bj',{m:Math.round(Math.min(J.run,BJ_RUN)),cr:nf(cr)});bjEnd(full?(J.falls?'full':'clean'):'short')}
function bjEnd(how){CAR.bjN=(CAR.bjN||0)+1;CAR.bjK=CAR.bjK||{clean:0,full:0,short:0};if(CAR.bjK[how]!=null)CAR.bjK[how]++;CAR.bj=null;if(G)G.ents=G.ents.filter(e=>e.k!=='bjski');bjMarks();saveCareer()}
function updSkiTow(dt){const J=bjOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.bj2)&&J.ph==='water')bjMarks();if(!G.ents.some(e=>e.k==='bjski'))bjEnts();J.t+=dt;
  if(J.t>BJ_LIMIT){bjFinish();return}const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const e=G.ents.find(e=>e.k==='bjski');const hs=Math.hypot(h.vx||0,h.vz||0),v=Math.hypot(h.vx||0,h.vy||0,h.vz||0),agl=h.y-Math.max(terrH(h.x,h.z),WATER);
  if(J.ph==='water'){const d=Math.hypot(h.x-J.sx,h.z-J.sz);if(d<BJ_PR&&agl>=BJ_LO&&agl<=BJ_HI&&v<3){J.hold+=dt;G.prompt={k:'ui.bj_pick',v:{s:Math.max(0,Math.ceil(BJ_HOLD-J.hold))},age:0};
      if(J.hold>=BJ_HOLD){J.hold=0;J.ph='tow';J.pv=[h.vx||0,h.vz||0];J.lx=h.x;J.lz=h.z;J.slow=0;radio('pilot','pilot.bj_up');bjMarks();saveCareer()}}else{J.hold=0;if(d<600)G.prompt={k:'ui.bj_water',v:{f:BJ_FALLS-J.falls},age:0}}return}
  const ux=hs>.5?(h.vx||0)/hs:0,uz=hs>.5?(h.vz||0)/hs:0;J.sx=h.x-ux*BJ_ROPE;J.sz=h.z-uz*BJ_ROPE;if(e){e.x=J.sx;e.z=J.sz}
  if(J.pv&&dt>0){const a=Math.hypot((h.vx||0)-J.pv[0],(h.vz||0)-J.pv[1])/dt;if(a>BJ_JERK){bjFall('jerk');return}}J.pv=[h.vx||0,h.vz||0];
  if(terrH(J.sx,J.sz)>WATER+.3){bjFall('bar');return}if(agl>BJ_HI*2){bjFall('high');return}
  if(hs<BJ_VMIN){J.slow+=dt;if(J.slow>BJ_SLOW){bjFall('slow');return}}else J.slow=0;if(hs>BJ_VMAX*1.25){bjFall('fast');return}
  J.run+=Math.hypot(h.x-J.lx,h.z-J.lz);J.lx=h.x;J.lz=h.z;if(J.run>=BJ_RUN){bjFinish();return}
  G.prompt={k:hs<BJ_VMIN?'ui.bj_slow':hs>BJ_VMAX?'ui.bj_fast':'ui.bj_tow',v:{m:Math.round(J.run),v:Math.round(hs)},age:0}}
function bjDay(){const J=bjOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.bj=null;bjMarks();saveCareer()}return}if(seasonOf()==='summer'&&CAR.day>6&&Math.random()<.04)bjStart()}
function bjHTML(){const J=bjOf();if(!J&&!CAR.bjN)return'';const K=CAR.bjK||{clean:0,full:0,short:0};let s=`<div class="item"><b>${th('bj.title')}</b>`+(CAR.bjN?` ${chip(th('bj.n',{a:K.clean+K.full,b:K.short}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('bj.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('bj.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('bj.take'),()=>{bjTake();renderUI()},{k:'bjtake'})+'</div>';
  return s+`<p>${th('bj.on',{m:Math.round(J.run),f:BJ_FALLS-J.falls})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+bjHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='bjski')return d2(e,s);const J=bjOf(),up=J&&J.ph==='tow';drawMesh(MESH.soldier,model(e.x,e.y+(up?.2:-.9),e.z,0,0,0,1),[.95,.35,.5]);
  if(up&&HL)drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,.4,.05,1.8),[.9,.9,.2])}}
