// ---------------------------------------------------------------- the dark road: after dark a midwife must drive the hill road to a farm where a birth has started early. The road has no lights and the car crawls blind, so fly just ahead of it with your landing light on the road and it can drive at full speed
const bqOf=()=>CAR&&CAR.bq||null;
const BQ_AHEAD=50,BQ_R=30,BQ_LO=15,BQ_HI=60,BQ_FAST=14,BQ_SLOW=3,BQ_SPARE=60,BQ_LIMIT=1500;
const bqDark=()=>{const t=todOf();return t<.2||t>.8};
function bqMake(){const tw=towns();if(tw.length<2)return null;for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(1200,2200),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
    let ok=true;for(let i=1;i<=20;i++){const f=i/20;if(terrH(T.x+(x-T.x)*f,T.z+(z-T.z)*f)<WATER+1){ok=false;break}}if(!ok)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,sx:T.x,sz:T.z,fx:x,fz:z,cx:T.x,cz:T.z,own:FACS.includes(own)?own:null,st:'offer',ph:'wait',t:0,dt:0,due:r/10+120,lit:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function bqStart(){if(bqOf())return null;const J=bqMake();if(!J)return null;CAR.bq=J;radio('ops','ops.bq_call',{town:siteName(J.town)});bqMarks();saveCareer();return J}
function bqTake(){const J=bqOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.bq_take',{town:siteName(J.town)});bqEnts();bqMarks();saveCareer();return'ok'}
function bqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.bq2);const J=bqOf();if(!J)return;G.marks.push({x:J.cx,z:J.cz,k:'mark.bq_car',bq2:1});if(J.st==='on')G.marks.push({x:J.fx,z:J.fz,k:'mark.bq_farm',bq2:1})}
function bqEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='bqcar');const J=bqOf();if(!J||J.st!=='on')return;G.ents.push({k:'bqcar',x:J.cx,y:terrH(J.cx,J.cz),z:J.cz,ry:Math.atan2(J.fz-J.sz,J.fx-J.sx)})}
function bqSpot(J){const dx=J.fx-J.sx,dz=J.fz-J.sz,L=Math.hypot(dx,dz)||1;return{x:J.cx+dx/L*BQ_AHEAD,z:J.cz+dz/L*BQ_AHEAD}}
function bqEnd(how){CAR.bqN=(CAR.bqN||0)+1;CAR.bqK=CAR.bqK||{fast:0,late:0,lost:0};if(CAR.bqK[how]!=null)CAR.bqK[how]++;CAR.bq=null;if(G)G.ents=G.ents.filter(e=>e.k!=='bqcar');bqMarks();saveCareer()}
function updDarkRoad(dt){const J=bqOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.bq2))bqMarks();if(!G.ents.some(e=>e.k==='bqcar'))bqEnts();J.t+=dt;
  if(J.t>BQ_LIMIT){if(J.own)addRep(J.own,-1,true);radio('ops','ops.bq_lost');bqEnd('lost');return}
  if(J.ph==='wait'){if(bqDark()){J.ph='drive';radio('pilot','pilot.bq_go')}else G.prompt={k:'ui.bq_wait',v:{},age:0};return}
  J.dt+=dt;const h=HL,sp=bqSpot(J);let on=false;if(h&&h.kind==='heli'&&h.alive){const agl=h.y-terrH(h.x,h.z);on=Math.hypot(h.x-sp.x,h.z-sp.z)<BQ_R&&agl>=BQ_LO&&agl<=BQ_HI}
  if(on)J.lit+=dt;const v=on?BQ_FAST:BQ_SLOW,dx=J.fx-J.cx,dz=J.fz-J.cz,d=Math.hypot(dx,dz),s=v*dt;
  if(d<=s){J.cx=J.fx;J.cz=J.fz;const spare=J.due-J.dt;if(spare>=0){let cr=J.per*5;if(spare>=BQ_SPARE)cr+=J.per;money(cr);deed('mercy',1);if(J.own)addRep(J.own,1,true);addXP(7);radio('ops','ops.bq_fast',{cr:nf(cr)});logE('log.bq',{cr:nf(cr)});bqEnd('fast')}
    else{const cr=J.per;money(cr);addXP(2);radio('ops','ops.bq_late',{cr:nf(cr)});logE('log.bq',{cr:nf(cr)});bqEnd('late')}return}
  J.cx+=dx/d*s;J.cz+=dz/d*s;const e=G.ents.find(e=>e.k==='bqcar');if(e){e.x=J.cx;e.z=J.cz;e.y=terrH(J.cx,J.cz)}const mk=G.marks.find(k=>k.k==='mark.bq_car');if(mk){mk.x=J.cx;mk.z=J.cz}
  if(on&&typeof emit==='function'&&Math.random()<dt*4)emit(sp.x,terrH(sp.x,sp.z)+.5,sp.z,0,0,0,.4,3,6,1,.95,.7,0,2,0)
  G.prompt={k:on?'ui.bq_lit':'ui.bq_dark',v:{s:Math.max(0,Math.ceil(J.due-J.dt)),d:Math.round(d)},age:0}}
function bqDay(){const J=bqOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.bq=null;bqMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)bqStart()}
function bqHTML(){const J=bqOf();if(!J&&!CAR.bqN)return'';const K=CAR.bqK||{fast:0,late:0,lost:0};let s=`<div class="item"><b>${th('bq.title')}</b>`+(CAR.bqN?` ${chip(th('bq.n',{a:K.fast,b:K.late,c:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('bq.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('bq.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('bq.take'),()=>{bqTake();renderUI()},{k:'bqtake'})+'</div>';
  return s+`<p>${th('bq.'+J.ph,{town:siteName(J.town),m:Math.max(0,Math.ceil((BQ_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+bqHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='bqcar')return d2(e,s);drawMesh(MESH.truck,model(e.x,e.y,e.z,e.ry||0,0,0,.7,.7,.7),[.85,.85,.8])}}
