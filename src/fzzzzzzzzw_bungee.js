// ---------------------------------------------------------------- the bungee jumps: a promoter wants four jumpers dropped off a cord from your skids over a lake. Hold dead still between 80 and 100 m for each jump. The promoter's posters promise a record height, and pays extra for it, but the cord is only rated to 100 m
const nwOf=()=>CAR&&CAR.nw||null;
const NW_N=4,NW_R=10,NW_LO=80,NW_HI=100,NW_REC=115,NW_V=1.5,NW_HOLD=6,NW_GAP=8,NW_LIMIT=900,NW_QUICK=500;
const nwWet=(x,z)=>Math.abs(x)<MAPR*.9&&Math.abs(z)<MAPR*.9&&terrH(x,z)<WATER-1&&terrH(x+12,z)<WATER-.5&&terrH(x-12,z)<WATER-.5&&terrH(x,z+12)<WATER-.5&&terrH(x,z-12)<WATER-.5;
function nwMake(){const tw=towns();for(let k=0;k<120;k++){const T=pick(tw);if(!T)continue;let x,z;
    if(k<60){const a=Math.random()*TAU,r=rnd(300,1500);x=T.x+Math.cos(a)*r;z=T.z+Math.sin(a)*r}else{z=T.z+rnd(-1500,1500);x=riverX(z)}
    if(!nwWet(x,z)||Math.hypot(x-T.x,z-T.z)>1800)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,x,z,own:FACS.includes(own)?own:null,st:'offer',t:0,n:0,hold:0,gap:0,rec:0,dunk:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function nwStart(){if(nwOf())return null;const J=nwMake();if(!J)return null;CAR.nw=J;radio('ops','ops.nw_call',{town:siteName(J.town)});nwMarks();saveCareer();return J}
function nwTake(){const J=nwOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.nw_take',{lo:NW_LO,hi:NW_HI,rec:NW_REC});nwEnts();nwMarks();saveCareer();return'ok'}
function nwMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.nw2);const J=nwOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:J.st==='offer'?'mark.nw_offer':'mark.nw_lake',nw2:1})}
function nwEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='nwraft');const J=nwOf();if(!J||J.st!=='on')return;G.ents.push({k:'nwraft',x:J.x,y:WATER,z:J.z})}
function nwJump(J){J.n++;J.hold=0;J.gap=NW_GAP;const h=HL,rec=h&&h.y-WATER>=NW_REC;addXP(3);
  if(rec){J.rec++;deed('dare',1);if(Math.random()<.5){J.dunk++;emit(J.x,WATER+.5,J.z,0,4,0,1.2,1,3,.85,.9,1,.9,'mist',-9);radio('pilot','pilot.nw_dunk',{n:J.n});return}radio('pilot','pilot.nw_rec',{n:J.n});return}
  radio('pilot','pilot.nw_jump',{n:J.n,left:NW_N-J.n})}
function nwFinish(how){const J=nwOf();if(!J)return;let cr=0;
  if(how==='done'){cr=J.per*4+J.rec*J.per;if(!J.rec&&J.t<NW_QUICK)cr+=J.per;if(J.rec){if(J.dunk&&J.own)addRep(J.own,-2,true)}else{deed('honor',1);if(J.own)addRep(J.own,1,true)}addXP(10)}
  else cr=J.per*J.n;if(cr)money(cr);radio('ops',how==='done'?(J.dunk?'ops.nw_sued':'ops.nw_done'):'ops.nw_late',{cr:nf(cr),n:J.n});logE('log.nw',{cr:nf(cr),n:J.n,rec:J.rec});nwEnd(how==='done'?(J.dunk?'dunk':J.rec?'record':'clean'):'late')}
function nwEnd(how){CAR.nwN=(CAR.nwN||0)+1;CAR.nwK=CAR.nwK||{clean:0,record:0,dunk:0,late:0};if(CAR.nwK[how]!=null)CAR.nwK[how]++;CAR.nw=null;if(G)G.ents=G.ents.filter(e=>e.k!=='nwraft');nwMarks();saveCareer()}
function updBungee(dt){const J=nwOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.nw2))nwMarks();if(!G.ents.some(e=>e.k==='nwraft'))nwEnts();J.t+=dt;
  if(J.t>NW_LIMIT){nwFinish('late');return}if(J.gap>0){J.gap-=dt;return}const h=HL;
  if(!h||h.kind!=='heli'||!h.alive||h.onGround){J.hold=0;return}const d=Math.hypot(h.x-J.x,h.z-J.z),alt=h.y-WATER,v=Math.hypot(h.vx||0,h.vy||0,h.vz||0);
  if(d>60){J.hold=0;return}const okH=(alt>=NW_LO&&alt<=NW_HI)||alt>=NW_REC;
  if(d<NW_R&&okH&&v<NW_V){J.hold+=dt;G.prompt={k:alt>=NW_REC?'ui.nw_rec':'ui.nw_hold',v:{s:Math.max(0,Math.ceil(NW_HOLD-J.hold)),n:J.n+1},age:0};if(J.hold>=NW_HOLD){nwJump(J);if(J.n>=NW_N)nwFinish('done')}return}
  J.hold=0;G.prompt={k:v>=NW_V&&d<NW_R&&okH?'ui.nw_still':'ui.nw_h',v:{h:Math.round(alt),lo:NW_LO,hi:NW_HI},age:0}}
function nwDay(){const J=nwOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.nw=null;nwMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)nwStart()}
function nwHTML(){const J=nwOf();if(!J&&!CAR.nwN)return'';const K=CAR.nwK||{clean:0,record:0,dunk:0,late:0};let s=`<div class="item"><b>${th('nw.title')}</b>`+(CAR.nwN?` ${chip(th('nw.n',{a:K.clean,b:K.record,c:K.dunk,d:K.late}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('nw.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('nw.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('nw.take'),()=>{nwTake();renderUI()},{k:'nwtake'})+'</div>';
  return s+`<p>${th('nw.on',{n:J.n,of:NW_N,m:Math.max(0,Math.ceil((NW_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+nwHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='nwraft')return d2(e,s);drawMesh(MESH.drum,model(e.x-2,e.y,e.z,0,0,Math.PI/2,1,1,1),[.9,.45,.15]);drawMesh(MESH.drum,model(e.x+2,e.y,e.z,0,0,Math.PI/2,1,1,1),[.9,.45,.15]);drawMesh(MESH.crate,model(e.x,e.y+.6,e.z,0,0,0,2.4,.2,2.4),[.6,.5,.35])}}
