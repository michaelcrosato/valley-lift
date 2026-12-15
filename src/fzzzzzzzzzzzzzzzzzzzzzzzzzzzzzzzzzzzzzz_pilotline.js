// ---------------------------------------------------------------- the pilot line: the flood took a hamlet's footbridge, and the bridge crew wants a light line flown across the river so they can pull the new cables over. Pick the line up at one bank and fly it to the other high enough that it never sags into the water or snags on the bank
const zjOf=()=>CAR&&CAR.zj||null;
const ZJ_N=2,ZJ_HALF=140,ZJ_PR=8,ZJ_LO=5,ZJ_HI=20,ZJ_HOLD=3,ZJ_SAG=.05,ZJ_POST=5,ZJ_LIMIT=900;
function zjMake(){const tw=towns();for(let k=0;k<60;k++){const z=rnd(-MAPR*.75,MAPR*.75),rx=riverX(z),ax=rx-ZJ_HALF,bx=rx+ZJ_HALF;if(terrH(ax,z)<WATER+1||terrH(bx,z)<WATER+1)continue;let T=null,bd=1e9;for(const U of tw){const d=Math.hypot(U.x-rx,U.z-z);if(d<bd){bd=d;T=U}}if(!T)continue;
    const own=SITE[T.id]&&SITE[T.id].own;return{town:T.id,own:FACS.includes(own)?own:null,ax,az:z,ay:terrH(ax,z),bx,bz:z,by:terrH(bx,z),st:'offer',ph:'pick',t:0,hold:0,done:0,snags:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function zjStart(){if(zjOf())return null;const J=zjMake();if(!J)return null;CAR.zj=J;radio('ops','ops.zj_call',{town:siteName(J.town)});zjMarks();saveCareer();return J}
function zjTake(){const J=zjOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.zj_take');zjEnts();zjMarks();saveCareer();return'ok'}
function zjMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.zj2);const J=zjOf();if(!J)return;if(J.st!=='on'||J.ph==='pick')G.marks.push({x:J.ax,z:J.az,k:'mark.zj_a',zj2:1});else G.marks.push({x:J.bx,z:J.bz,k:'mark.zj_b',zj2:1})}
function zjEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='zjpost');const J=zjOf();if(!J||J.st!=='on')return;G.ents.push({k:'zjpost',x:J.ax,y:J.ay,z:J.az,a:1});G.ents.push({k:'zjpost',x:J.bx,y:J.by,z:J.bz,a:0})}
function zjSnagAt(J,hx,hy,hz){const L=Math.hypot(hx-J.ax,hz-J.az),sag=L*ZJ_SAG,y0=J.ay+ZJ_POST;for(let i=1;i<10;i++){const f=i/10,x=J.ax+(hx-J.ax)*f,z=J.az+(hz-J.az)*f,y=y0+(hy-y0)*f-sag*4*f*(1-f);if(y<Math.max(terrH(x,z),WATER)+.5)return true}return false}
function zjFinish(){const J=zjOf();if(!J)return;const ok=J.done>=ZJ_N;let cr=Math.round(J.per*2*J.done/10)*10;if(ok&&!J.snags)cr+=J.per;if(cr)money(cr);if(ok)deed('honor',1);if(J.own)addRep(J.own,ok?2:0,true);addXP(2+J.done*2);
  radio('ops',ok?'ops.zj_done':'ops.zj_short',{n:J.done,cr:nf(cr)});logE('log.zj',{n:J.done,cr:nf(cr)});zjEnd(ok?(J.snags?'done':'clean'):'short')}
function zjEnd(how){CAR.zjN=(CAR.zjN||0)+1;CAR.zjK=CAR.zjK||{clean:0,done:0,short:0};if(CAR.zjK[how]!=null)CAR.zjK[how]++;CAR.zj=null;if(G)G.ents=G.ents.filter(e=>e.k!=='zjpost');zjMarks();saveCareer()}
function updPilotLine(dt){const J=zjOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.zj2))zjMarks();if(!G.ents.some(e=>e.k==='zjpost'))zjEnts();J.t+=dt;if(J.t>ZJ_LIMIT){zjFinish();return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const v=Math.hypot(h.vx||0,h.vy||0,h.vz||0);
  if(J.ph==='pick'){const d=Math.hypot(h.x-J.ax,h.z-J.az),ab=h.y-J.ay;if(d<ZJ_PR&&ab>=ZJ_LO&&ab<=ZJ_HI&&v<2){J.hold+=dt;G.prompt={k:'ui.zj_pick',v:{s:Math.max(0,Math.ceil(ZJ_HOLD-J.hold))},age:0};
      if(J.hold>=ZJ_HOLD){J.hold=0;J.ph='carry';radio('pilot','pilot.zj_hooked');zjMarks();saveCareer()}}else{J.hold=0;if(d<500)G.prompt={k:'ui.zj_go',v:{n:ZJ_N-J.done},age:0}}return}
  if(Math.hypot(h.x-J.bx,h.z-J.bz)>30&&zjSnagAt(J,h.x,h.y,h.z)){J.snags++;J.ph='pick';J.hold=0;radio('pilot','pilot.zj_snag');zjMarks();saveCareer();return}
  const d=Math.hypot(h.x-J.bx,h.z-J.bz),ab=h.y-J.by;if(d<ZJ_PR&&ab>=ZJ_LO&&ab<=ZJ_HI&&v<2){J.hold+=dt;G.prompt={k:'ui.zj_set',v:{s:Math.max(0,Math.ceil(ZJ_HOLD-J.hold))},age:0};
    if(J.hold>=ZJ_HOLD){J.hold=0;J.done++;J.ph='pick';addXP(1);radio('pilot','pilot.zj_across',{n:J.done});if(J.done>=ZJ_N){zjFinish();return}zjMarks();saveCareer()}return}
  J.hold=0;G.prompt={k:'ui.zj_carry',v:{d:Math.round(d)},age:0}}
function zjDay(){const J=zjOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.zj=null;zjMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)zjStart()}
function zjHTML(){const J=zjOf();if(!J&&!CAR.zjN)return'';const K=CAR.zjK||{clean:0,done:0,short:0};let s=`<div class="item"><b>${th('zj.title')}</b>`+(CAR.zjN?` ${chip(th('zj.n',{a:K.clean+K.done,b:K.short}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('zj.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('zj.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('zj.take'),()=>{zjTake();renderUI()},{k:'zjtake'})+'</div>';
  return s+`<p>${th('zj.on',{n:J.done,m:ZJ_N,t:Math.max(0,Math.ceil((ZJ_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+zjHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='zjpost')return d2(e,s);drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,3,ZJ_POST/9,3),[.45,.35,.25]);const J=zjOf();
  if(e.a&&J&&J.ph==='carry'&&HL){const dx=HL.x-e.x,dy=HL.y-(e.y+ZJ_POST),dz=HL.z-e.z,L=Math.hypot(dx,dy,dz)||1,yaw=-Math.atan2(dz,dx),pit=Math.atan2(dy,Math.hypot(dx,dz));
    drawMesh(MESH.pole,model(e.x,e.y+ZJ_POST,e.z,yaw,0,pit-Math.PI/2,.4,L/9,.4),[.9,.7,.1])}}}
