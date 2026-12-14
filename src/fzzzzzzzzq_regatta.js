// ---------------------------------------------------------------- the regatta: four sailing boats race down the river. The race committee wants you hovering over the finish line to photograph the winner. A backer pays more if their boat wins, and your rotor wash can push it along, but the judges are watching for interference
const zqOf=()=>CAR&&CAR.zq||null;
const ZQ_L=800,ZQ_WAIT=30,ZQ_LANE=[-9,-3,3,9],ZQ_COL=[[.9,.25,.2],[.2,.45,.9],[.95,.8,.2],[.25,.75,.35]],ZQ_WR=20,ZQ_WH=25,ZQ_BOOST=1.8,ZQ_SEEN=20,ZQ_FR=25,ZQ_FLO=15,ZQ_FHI=50;
function zqWet(z){const x=riverX(z);return Math.abs(x)<MAPR*.9&&terrH(x-12,z)<WATER-.3&&terrH(x+12,z)<WATER-.3}
function zqMake(){const tw=towns();for(let k=0;k<80;k++){const T=pick(tw);if(!T)continue;const dir=Math.random()<.5?1:-1,z0=T.z+rnd(-500,500);if(Math.abs(z0)>MAPR*.85||Math.abs(z0+dir*ZQ_L)>MAPR*.85)continue;
    let ok=true;for(let d=0;d<=ZQ_L&&ok;d+=50)ok=zqWet(z0+dir*d);if(!ok)continue;if(Math.hypot(riverX(z0)-T.x,z0-T.z)>1500)continue;
    const own=SITE[T.id]&&SITE[T.id].own,B=ZQ_LANE.map((o,i)=>({o,p:0,v:rnd(3.2,4)}));const back=Math.random()*4|0;B[back].v=Math.min(B[back].v,3.4);
    return{town:T.id,z0,dir,B,back,own:FACS.includes(own)?own:null,st:'offer',ph:'wait',t:0,bet:0,wash:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
const zqPos=(J,i)=>{const b=J.B[i],z=J.z0+J.dir*b.p;return[riverX(z)+b.o,z]};
const zqFin=J=>{const z=J.z0+J.dir*ZQ_L;return[riverX(z),z]};
function zqStart(){if(zqOf())return null;const J=zqMake();if(!J)return null;CAR.zq=J;radio('ops','ops.zq_call',{town:siteName(J.town)});zqMarks();saveCareer();return J}
function zqTake(){const J=zqOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.zq_take',{s:ZQ_WAIT});zqEnts();zqMarks();saveCareer();return'ok'}
function zqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.zq2);const J=zqOf();if(!J)return;if(J.st==='offer'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.zq_town',zq2:1});return}
  G.marks.push({x:riverX(J.z0),z:J.z0,k:'mark.zq_start',zq2:1});const F=zqFin(J);G.marks.push({x:F[0],z:F[1],k:'mark.zq_finish',zq2:1});if(J.bet){const P=zqPos(J,J.back);G.marks.push({x:P[0],z:P[1],k:'mark.zq_back',zq2:1,mv:1})}}
function zqEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='zqboats');const J=zqOf();if(!J||J.st!=='on')return;G.ents.push({k:'zqboats',x:riverX(J.z0),y:WATER,z:J.z0})}
function zqBack(){const J=zqOf();if(!J||J.st!=='on'||J.bet)return'no';J.bet=1;radio('ops','ops.zq_backed',{cr:nf(J.per*6)});zqMarks();saveCareer();return'ok'}
function zqFinish(win){const J=zqOf();if(!J)return;const h=HL,F=zqFin(J);let photo=false;if(h&&h.alive&&!h.onGround){const agl=h.y-WATER;photo=Math.hypot(h.x-F[0],h.z-F[1])<ZQ_FR&&agl>=ZQ_FLO&&agl<=ZQ_FHI}
  if(J.wash>ZQ_SEEN){if(J.own)addRep(J.own,-3,true);deed('ruth',1);radio('ops','ops.zq_caught');logE('log.zq_caught');zqEnd('caught');return}
  if(J.bet&&win===J.back){const cr=J.per*6;money(cr);deed('greed',1);if(J.own)addRep(J.own,-2,true);radio('ops','ops.zq_fixed',{cr:nf(cr)});logE('log.zq_fixed',{cr:nf(cr)});zqEnd('fixed');return}
  if(!photo){const cr=J.per;money(cr);if(J.own)addRep(J.own,-1,true);radio('ops','ops.zq_missed',{cr:nf(cr)});zqEnd('missed');return}
  let cr=J.per*4;if(!J.bet&&J.wash<1)cr+=J.per;money(cr);addXP(12);deed('honor',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.zq_judged',{cr:nf(cr),n:win+1});logE('log.zq_judged',{cr:nf(cr)});zqEnd('judged')}
function zqEnd(how){const J=zqOf();if(!J)return;CAR.zqN=(CAR.zqN||0)+1;CAR.zqK=CAR.zqK||{judged:0,missed:0,fixed:0,caught:0};if(CAR.zqK[how]!=null)CAR.zqK[how]++;CAR.zq=null;if(G)G.ents=G.ents.filter(e=>e.k!=='zqboats');zqMarks();saveCareer()}
function updRegatta(dt){const J=zqOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='zqboats'))zqEnts();if(!G.marks.some(k=>k.zq2))zqMarks();J.t+=dt;
  if(J.ph==='wait'){if(J.t>=ZQ_WAIT){J.ph='race';J.t=0;radio('ops','ops.zq_go')}else{G.prompt={k:'ui.zq_wait',v:{s:Math.ceil(ZQ_WAIT-J.t)},age:0}}return}
  const h=HL,fly=h&&h.kind==='heli'&&h.alive&&!h.onGround;let win=-1,best=-1,wet=false;
  for(let i=0;i<J.B.length;i++){const b=J.B[i],P=zqPos(J,i);let k=1;if(fly&&Math.hypot(h.x-P[0],h.z-P[1])<ZQ_WR&&h.y-WATER<ZQ_WH){k=ZQ_BOOST;wet=true;
      if(Math.random()<dt*20)emit(P[0]+rnd(-4,4),WATER+.2,P[1]+rnd(-4,4),rnd(-3,3),rnd(.5,1.5),rnd(-3,3),.6,.5,1.5,.85,.9,.95,.6,0,1)}
    b.p+=b.v*k*(1+rnd(-.15,.15))*dt;if(b.p>=ZQ_L&&b.p>best){best=b.p;win=i}}
  if(wet)J.wash+=dt;if(J.bet&&G.marks.some(k=>k.zq2&&k.mv)){const P=zqPos(J,J.back);for(const m of G.marks)if(m.zq2&&m.mv){m.x=P[0];m.z=P[1]}}
  if(win>=0){zqFinish(win);return}const lead=Math.max(...J.B.map(b=>b.p));G.prompt={k:J.wash>ZQ_SEEN*.6?'ui.zq_warn':'ui.zq_race',v:{m:Math.max(0,Math.round(ZQ_L-lead))},age:0}}
function zqDay(){const J=zqOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.zq=null;zqMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)zqStart()}
function zqHTML(){const J=zqOf();if(!J&&!CAR.zqN)return'';const K=CAR.zqK||{judged:0,missed:0,fixed:0,caught:0};let s=`<div class="item"><b>${th('zq.title')}</b>`+(CAR.zqN?` ${chip(th('zq.n',{a:K.judged,b:K.fixed,c:K.caught}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('zq.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('zq.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('zq.take'),()=>{zqTake();renderUI()},{k:'zqtake'})+'</div>';
  s+=`<p>${th(J.bet?'zq.bet':'zq.on',{n:J.back+1})}</p>`;return J.bet?s+'</div>':s+B(th('zq.back',{n:J.back+1,cr:nf(J.per*6)}),()=>{zqBack();renderUI()},{k:'zqback'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+zqHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='zqboats')return d2(e,s);const J=zqOf();if(!J)return;const ry=J.dir>0?0:Math.PI;
  for(let i=0;i<J.B.length;i++){const P=zqPos(J,i);drawMesh(MESH.crate,model(P[0],WATER-.2,P[1],ry,0,0,1.4,.45,3),ZQ_COL[i]);drawMesh(MESH.pole,model(P[0],WATER,P[1],ry,0,0,.6,.6,.6),[.92,.9,.85])}}}
