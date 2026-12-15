// ---------------------------------------------------------------- the river swim: a swimmer is going for the record down the long reach of the river, and the timekeeper rides with you. Stay close enough for the timekeeper to watch every stroke but not so close that the rotor wash churns the water, and warn off the boats coming upstream
const jdOf=()=>CAR&&CAR.jd||null;
const JD_LEN=2000,JD_V=2.5,JD_NEAR=25,JD_LOW=20,JD_FAR=150,JD_BLIND=60,JD_BOAT=6,JD_WARN=40,JD_HIT=30,JD_LIMIT=1100;
function jdMake(){for(let k=0;k<40;k++){const z0=rnd(-MAPR*.75,MAPR*.75-JD_LEN);let ok=true;for(let z=z0;z<=z0+JD_LEN;z+=100)if(terrH(riverX(z),z)>WATER+.5){ok=false;break}if(!ok&&k<30)continue;
    const tw=towns();let T=null,bd=1e9;for(const U of tw){const d=Math.hypot(U.x-riverX(z0),U.z-z0);if(d<bd){bd=d;T=U}}if(!T)continue;const own=SITE[T.id]&&SITE[T.id].own;
    const boats=[];for(let i=0;i<2;i++)boats.push({t0:rnd(100,600),st:'wait',z:0,off:0});boats.sort((a,b)=>a.t0-b.t0);
    return{town:T.id,own:FACS.includes(own)?own:null,z0,s:0,st:'offer',t:0,blind:0,chop:0,boats,near:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function jdStart(){if(jdOf())return null;const J=jdMake();if(!J)return null;CAR.jd=J;radio('ops','ops.jd_call',{town:siteName(J.town)});jdMarks();saveCareer();return J}
function jdTake(){const J=jdOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.jd_take');jdEnts();jdMarks();saveCareer();return'ok'}
function jdPos(J){const z=J.z0+J.s;return{x:riverX(z),z}}
function jdMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jd2);const J=jdOf();if(!J)return;if(J.st!=='on'){G.marks.push({x:riverX(J.z0),z:J.z0,k:'mark.jd_start',jd2:1});return}
  const P=jdPos(J);G.marks.push({x:P.x,z:P.z,k:'mark.jd_swim',jd2:1,jdp:1});G.marks.push({x:riverX(J.z0+JD_LEN),z:J.z0+JD_LEN,k:'mark.jd_finish',jd2:1});J.boats.forEach((b,i)=>{if(b.st==='come')G.marks.push({x:riverX(b.z)+b.off,z:b.z,k:'mark.jd_boat',jd2:1,jdb:i})})}
function jdEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='jdswim'&&e.k!=='jdboat');const J=jdOf();if(!J||J.st!=='on')return;const P=jdPos(J);G.ents.push({k:'jdswim',x:P.x,y:WATER,z:P.z});
  J.boats.forEach((b,i)=>{if(b.st==='come'||b.st==='away')G.ents.push({k:'jdboat',x:riverX(b.z)+b.off,y:WATER,z:b.z,i})})}
function jdFinish(how){const J=jdOf();if(!J)return;let cr=J.per;const rec=how==='record';if(rec){cr=J.per*4;if(J.chop<5)cr+=J.per*2;deed('honor',1)}money(cr);if(J.own)addRep(J.own,rec?1:0,true);addXP(rec?6:2);
  radio('ops','ops.jd_'+how,{cr:nf(cr)});logE('log.jd',{cr:nf(cr)});jdEnd(how)}
function jdEnd(how){CAR.jdN=(CAR.jdN||0)+1;CAR.jdK=CAR.jdK||{record:0,void:0,pulled:0};if(CAR.jdK[how]!=null)CAR.jdK[how]++;CAR.jd=null;if(G)G.ents=G.ents.filter(e=>e.k!=='jdswim'&&e.k!=='jdboat');jdMarks();saveCareer()}
function updRiverSwim(dt){const J=jdOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.jd2))jdMarks();if(!G.ents.some(e=>e.k==='jdswim'))jdEnts();J.t+=dt;
  const h=HL,ok=h&&h.kind==='heli'&&h.alive;let P=jdPos(J);const d=ok?Math.hypot(h.x-P.x,h.z-P.z):1e9,agl=ok?h.y-Math.max(terrH(h.x,h.z),WATER):999;
  let sp=JD_V;if(d<JD_NEAR&&agl<JD_LOW){sp*=.3;J.chop+=dt;G.prompt={k:'ui.jd_chop',v:{},age:0}}J.s=Math.min(JD_LEN,J.s+sp*dt);P=jdPos(J);
  if(d>JD_FAR){J.blind+=dt;if(J.blind>JD_BLIND&&!J.voided){J.voided=1;radio('ops','ops.jd_blind')}}
  let ch=false;for(const b of J.boats){if(b.st==='wait'&&J.t>=b.t0){b.st='come';b.z=Math.min(J.z0+JD_LEN,P.z+600);b.off=rnd(-8,8);ch=true;radio('ops','ops.jd_boatcall')}
    else if(b.st==='come'){b.z-=JD_BOAT*dt;const bx=riverX(b.z)+b.off;if(ok&&Math.hypot(h.x-bx,h.z-b.z)<JD_WARN&&agl<JD_WARN){b.st='away';ch=true;radio('pilot','pilot.jd_warned')}
      else if(Math.hypot(bx-P.x,b.z-P.z)<JD_HIT){J.near=1;ch=true;jdFinish('pulled');return}else if(b.z<P.z-100){b.st='gone';ch=true}}
    else if(b.st==='away'){b.off+=(b.off>=0?1:-1)*JD_BOAT*dt;if(Math.abs(b.off)>80){b.st='gone';ch=true}}}
  const se=G.ents.find(e=>e.k==='jdswim');if(se){se.x=P.x;se.z=P.z}const sm=G.marks.find(k=>k.jdp);if(sm){sm.x=P.x;sm.z=P.z}
  for(const e of G.ents)if(e.k==='jdboat'){const b=J.boats[e.i];e.x=riverX(b.z)+b.off;e.z=b.z}for(const m of G.marks)if(m.jdb!=null){const b=J.boats[m.jdb];m.x=riverX(b.z)+b.off;m.z=b.z}
  if(ch){jdEnts();jdMarks();saveCareer()}
  if(J.s>=JD_LEN){jdFinish(J.voided?'void':'record');return}if(J.t>JD_LIMIT){jdFinish('void');return}
  if(!ok||(G.prompt&&G.prompt.k==='ui.jd_chop'))return;const bc=J.boats.find(b=>b.st==='come');if(bc){G.prompt={k:'ui.jd_boat',v:{d:Math.round(Math.abs(bc.z-P.z))},age:0};return}
  if(d<1500)G.prompt={k:d>JD_FAR?'ui.jd_far':'ui.jd_ok',v:{m:Math.round(JD_LEN-J.s),b:Math.round(Math.max(0,JD_BLIND-J.blind))},age:0}}
function jdDay(){const J=jdOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.jd=null;jdMarks();saveCareer()}return}if(seasonOf()==='summer'&&CAR.day>6&&Math.random()<.04)jdStart()}
function jdHTML(){const J=jdOf();if(!J&&!CAR.jdN)return'';const K=CAR.jdK||{record:0,void:0,pulled:0};let s=`<div class="item"><b>${th('jd.title')}</b>`+(CAR.jdN?` ${chip(th('jd.n',{a:K.record,b:K.void+K.pulled}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('jd.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('jd.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('jd.take'),()=>{jdTake();renderUI()},{k:'jdtake'})+'</div>';
  return s+`<p>${th('jd.on',{m:Math.round(JD_LEN-J.s),b:Math.round(Math.max(0,JD_BLIND-J.blind))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jdHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='jdswim'){drawMesh(MESH.ball,model(e.x,e.y+.1,e.z,0,0,0,.35),[.95,.5,.1]);drawMesh(MESH.ball,model(e.x+1.5*Math.sin(G.t*3),e.y,e.z,0,0,0,.2),[.9,.85,.8]);return}
  if(e.k==='jdboat'){drawMesh(MESH.crate,model(e.x,e.y-.3,e.z,0,0,0,1.6,.6,4),[.85,.85,.8]);return}return d2(e,s)}}
