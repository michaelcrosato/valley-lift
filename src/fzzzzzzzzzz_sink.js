// ---------------------------------------------------------------- the sinkhole: the ground opened up in a pasture and a cow is stuck at the bottom, alive and bawling. Lower the long line and lift it out, but hover too low and the crumbling rim slides in after it. The farmer wants the cow back in the pen. The butcher in the next town pays more for it
const jkOf=()=>CAR&&CAR.jk||null;
const JK_ROPE=20,JK_R=3,JK_LO=22,JK_HI=32,JK_V=1.5,JK_HOLD=6,JK_MORE=3,JK_RIM=25,JK_RIMH=12,JK_SLIDE=2,JK_FAST=30,JK_SCARE=4,JK_PEN=10,JK_DROPLO=20,JK_DROPHI=26,JK_DROP=3,JK_BUT=30,JK_LIMIT=900;
const jkLand=(x,z)=>Math.abs(x)<MAPR*.88&&Math.abs(z)<MAPR*.88&&terrH(x,z)>WATER+3;
function jkMake(){const tw=towns();if(tw.length<2)return null;for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;let a=Math.random()*TAU,r=rnd(200,600);const x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(!jkLand(x,z))continue;
    a=Math.random()*TAU;r=rnd(300,800);const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(!jkLand(px,pz))continue;let M=null,md=1e9;for(const o of tw){if(o.id===T.id)continue;const d=Math.hypot(o.x-x,o.z-z);if(d<md){md=d;M=o}}if(!M)continue;
    const own=SITE[T.id]&&SITE[T.id].own;return{town:T.id,but:M.id,x,z,px,pz,own:FACS.includes(own)?own:null,st:'offer',ph:'hook',t:0,hold:0,low:0,need:JK_HOLD,rim:0,swing:0,scared:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function jkStart(){if(jkOf())return null;const J=jkMake();if(!J)return null;CAR.jk=J;radio('ops','ops.jk_call',{town:siteName(J.town)});jkMarks();saveCareer();return J}
function jkTake(){const J=jkOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.jk_take',{lo:JK_LO,hi:JK_HI});jkEnts();jkMarks();saveCareer();return'ok'}
function jkMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jk2);const J=jkOf();if(!J)return;if(J.st==='offer'||J.ph==='hook'){G.marks.push({x:J.x,z:J.z,k:'mark.jk_hole',jk2:1});return}
  G.marks.push({x:J.px,z:J.pz,k:'mark.jk_pen',jk2:1});const M=SITE[J.but];if(M)G.marks.push({x:M.x,z:M.z,k:'mark.jk_butcher',jk2:1})}
function jkEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='jkhole'&&e.k!=='jkcow');const J=jkOf();if(!J||J.st!=='on')return;const g=terrH(J.x,J.z);G.ents.push({k:'jkhole',x:J.x,y:g,z:J.z});
  if(J.ph==='hook')G.ents.push({k:'jkcow',x:J.x,y:g-6,z:J.z});else{const h=HL;G.ents.push({k:'jkcow',x:h?h.x:J.x,y:h?h.y-JK_ROPE:g,z:h?h.z:J.z})}}
function jkPay(to){const J=jkOf();if(!J||J.ph!=='carry')return;let cr;if(to==='pen'){cr=J.per*4;if(!J.scared&&!J.rim)cr+=J.per;deed('mercy',1);if(J.own)addRep(J.own,1,true)}else{cr=J.per*6;deed('greed',1);if(J.own)addRep(J.own,-2,true)}
  money(cr);addXP(10);radio('ops',to==='pen'?'ops.jk_pen':'ops.jk_butcher',{cr:nf(cr)});logE(to==='pen'?'log.jk_pen':'log.jk_butcher',{cr:nf(cr)});jkEnd(to==='pen'?'home':'sold')}
function jkEnd(how){CAR.jkN=(CAR.jkN||0)+1;CAR.jkK=CAR.jkK||{home:0,sold:0,lost:0};if(CAR.jkK[how]!=null)CAR.jkK[how]++;CAR.jk=null;if(G)G.ents=G.ents.filter(e=>e.k!=='jkhole'&&e.k!=='jkcow');jkMarks();saveCareer()}
function updSink(dt){const J=jkOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.jk2))jkMarks();if(!G.ents.some(e=>e.k==='jkhole'))jkEnts();J.t+=dt;
  if(J.t>JK_LIMIT){if(J.own)addRep(J.own,-1,true);radio('ops','ops.jk_lost');jkEnd('lost');return}const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;
  const v=Math.hypot(h.vx||0,h.vy||0,h.vz||0),agl=h.y-terrH(h.x,h.z);
  if(J.ph==='hook'){if(h.onGround){J.hold=0;return}const d=Math.hypot(h.x-J.x,h.z-J.z);if(d>80){J.hold=0;J.low=0;return}
    if(d<JK_RIM&&agl<JK_RIMH){J.low+=dt;J.hold=0;G.prompt={k:'ui.jk_rim',v:{},age:0};if(J.low>=JK_SLIDE){J.low=0;J.rim++;J.need+=JK_MORE;radio('pilot','pilot.jk_rim')}return}
    J.low=Math.max(0,J.low-dt);if(d<JK_R&&agl>=JK_LO&&agl<=JK_HI&&v<JK_V){J.hold+=dt;G.prompt={k:'ui.jk_hook',v:{s:Math.max(0,Math.ceil(J.need-J.hold))},age:0};
      if(J.hold>=J.need){J.ph='carry';J.hold=0;addXP(4);radio('pilot','pilot.jk_up',{but:siteName(J.but)});jkEnts();jkMarks();saveCareer()}return}
    J.hold=0;G.prompt={k:'ui.jk_over',v:{lo:JK_LO,hi:JK_HI},age:0};return}
  const cow=G.ents.find(e=>e.k==='jkcow');if(cow){cow.x=h.x;cow.y=h.y-JK_ROPE;cow.z=h.z}
  if(Math.hypot(h.vx||0,h.vz||0)>JK_FAST){J.swing+=dt;if(J.swing>=JK_SCARE&&!J.scared){J.scared=1;radio('pilot','pilot.jk_scared')}}
  const M=SITE[J.but],dp=Math.hypot(h.x-J.px,h.z-J.pz),dm=M?Math.hypot(h.x-M.x,h.z-M.z):1e9,low=agl>=JK_DROPLO&&agl<=JK_DROPHI&&v<2;
  if((dp<JK_PEN||dm<JK_BUT)&&low){J.hold+=dt;G.prompt={k:'ui.jk_down',v:{s:Math.max(0,Math.ceil(JK_DROP-J.hold))},age:0};if(J.hold>=JK_DROP)jkPay(dp<JK_PEN?'pen':'butcher');return}
  J.hold=0;if(dp<150||dm<150)G.prompt={k:'ui.jk_set',v:{lo:JK_DROPLO,hi:JK_DROPHI},age:0}}
function jkDay(){const J=jkOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.jk=null;jkMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)jkStart()}
function jkHTML(){const J=jkOf();if(!J&&!CAR.jkN)return'';const K=CAR.jkK||{home:0,sold:0,lost:0};let s=`<div class="item"><b>${th('jk.title')}</b>`+(CAR.jkN?` ${chip(th('jk.n',{a:K.home,b:K.sold,c:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('jk.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('jk.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('jk.take'),()=>{jkTake();renderUI()},{k:'jktake'})+'</div>';
  return s+`<p>${th('jk.'+J.ph,{but:siteName(J.but),cr:nf(J.per*6),m:Math.max(0,Math.ceil((JK_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jkHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='jkhole'){drawMesh(MESH.ball,model(e.x,e.y-.2,e.z,0,0,0,9,.4,9),[.12,.09,.07]);return}if(e.k!=='jkcow')return d2(e,s);
  drawMesh(MESH.crate,model(e.x,e.y+1,e.z,0,0,0,2.2,1,1),[.9,.88,.84]);drawMesh(MESH.ball,model(e.x+1.4,e.y+1.4,e.z,0,0,0,.45,.4,.35),[.25,.2,.18]);for(const o of[[-.8,-.35],[.8,-.35],[-.8,.35],[.8,.35]])drawMesh(MESH.pole,model(e.x+o[0],e.y,e.z+o[1],0,0,0,1.5,.07,1.5),[.25,.2,.18])}}
