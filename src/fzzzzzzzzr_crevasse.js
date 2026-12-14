// ---------------------------------------------------------------- the crevasse: a climber has fallen into a crevasse high in the hills. Hold steady over the gap while the line hauls them up, without hovering so low that your rotor wash breaks the snow lip. Then fly them to the hospital, or back to their expedition camp, which pays more and wants them climbing again tomorrow
const qvOf=()=>CAR&&CAR.qv||null;
const QV_MIN=1500,QV_MAX=3500,QV_POS=5,QV_LO=10,QV_HI=20,QV_LIP=8,QV_LIPT=2,QV_V=2,QV_NEED=12,QV_ADD=6,QV_TOWN=80,QV_CAMP=40,QV_LIMIT=900,QV_QUICK=400;
function qvMake(){const tw=towns();for(let k=0;k<40;k++){const T=pick(tw);if(!T)continue;let cx=0,cz=0,ch=-1e9;
    for(let i=0;i<120;i++){const a=Math.random()*TAU,r=rnd(QV_MIN,QV_MAX),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.9||Math.abs(z)>MAPR*.9)continue;const g=terrH(x,z);if(g>ch){ch=g;cx=x;cz=z}}
    if(ch<WATER+20)continue;let H=null,hd=1e9;for(const o of tw){const d=Math.hypot(o.x-cx,o.z-cz);if(d<hd){hd=d;H=o}}if(!H||hd<600)continue;
    let mx=cx,mz=cz,mh=ch;for(let i=0;i<40;i++){const a=Math.random()*TAU,r=rnd(250,450),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,g=terrH(x,z);if(g>WATER+2&&g<mh){mh=g;mx=x;mz=z}}
    const own=SITE[H.id]&&SITE[H.id].own;return{town:H.id,cx,cz,mx,mz,own:FACS.includes(own)?own:null,st:'offer',ph:'haul',t:0,hold:0,lip:0,need:QV_NEED,falls:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function qvStart(){if(qvOf())return null;const J=qvMake();if(!J)return null;CAR.qv=J;radio('ops','ops.qv_call',{town:siteName(J.town)});qvMarks();saveCareer();return J}
function qvTake(){const J=qvOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.qv_take',{lo:QV_LO,hi:QV_HI,lip:QV_LIP});qvEnts();qvMarks();saveCareer();return'ok'}
function qvMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.qv2);const J=qvOf();if(!J)return;const T=SITE[J.town];
  if(J.st==='offer'){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.qv_town',qv2:1});return}
  if(J.ph==='haul'){G.marks.push({x:J.cx,z:J.cz,k:'mark.qv_gap',qv2:1});return}if(T)G.marks.push({x:T.x,z:T.z,k:'mark.qv_hosp',qv2:1});G.marks.push({x:J.mx,z:J.mz,k:'mark.qv_camp',qv2:1})}
function qvEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='qvgap');const J=qvOf();if(!J||J.st!=='on')return;G.ents.push({k:'qvgap',x:J.cx,y:terrH(J.cx,J.cz),z:J.cz})}
function qvHosp(){const J=qvOf();if(!J||J.st!=='on'||J.ph!=='fly')return'no';let cr=J.per*5;if(J.t<QV_QUICK)cr+=J.per;money(cr);addXP(14);deed('mercy',1);if(J.own)addRep(J.own,2,true);
  radio('ops','ops.qv_hosp',{cr:nf(cr)});logE('log.qv_hosp',{cr:nf(cr)});qvEnd('saved');return'ok'}
function qvCamp(){const J=qvOf();if(!J||J.st!=='on'||J.ph!=='fly')return'no';const cr=J.per*6;money(cr);deed('greed',1);deed('dare',1);const hurt=Math.random()<.5;if(hurt&&J.own)addRep(J.own,-2,true);
  radio('ops',hurt?'ops.qv_hurt':'ops.qv_camp',{cr:nf(cr)});logE('log.qv_camp',{cr:nf(cr)});qvEnd('camp');return'ok'}
function qvAction(h){const J=qvOf();if(!J||J.st!=='on'||J.ph!=='fly'||!h||h.kind!=='heli'||!landedOK(h))return null;const T=SITE[J.town];
  if(T&&Math.hypot(h.x-T.x,h.z-T.z)<QV_TOWN)return{k:'act.qv_hosp',v:{},fn:()=>qvHosp()};if(Math.hypot(h.x-J.mx,h.z-J.mz)<QV_CAMP)return{k:'act.qv_camp',v:{},fn:()=>qvCamp()};return null}
function qvEnd(how){const J=qvOf();if(!J)return;if(how==='lost')radio('ops','ops.qv_lost');CAR.qvN=(CAR.qvN||0)+1;CAR.qvK=CAR.qvK||{saved:0,camp:0,lost:0};if(CAR.qvK[how]!=null)CAR.qvK[how]++;CAR.qv=null;if(G)G.ents=G.ents.filter(e=>e.k!=='qvgap');qvMarks();saveCareer()}
function updCrevasse(dt){const J=qvOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='qvgap'))qvEnts();if(!G.marks.some(k=>k.qv2))qvMarks();J.t+=dt;
  if(J.t>QV_LIMIT){if(J.own)addRep(J.own,-1,true);qvEnd('lost');return}if(J.ph!=='haul')return;const h=HL;if(!h||h.kind!=='heli'||!h.alive||h.onGround){J.hold=0;J.lip=0;return}
  const g=terrH(J.cx,J.cz),d=Math.hypot(h.x-J.cx,h.z-J.cz),agl=h.y-g,v=Math.hypot(h.vx||0,h.vy||0,h.vz||0);
  if(d<QV_POS*3&&agl<QV_LIP){J.lip+=dt;if(Math.random()<dt*25)emit(J.cx+rnd(-6,6),g+.3,J.cz+rnd(-6,6),rnd(-4,4),rnd(1,3),rnd(-4,4),1,.6,2,.95,.97,1,.5,0,1);
    if(J.lip>=QV_LIPT){J.lip=0;J.hold=0;J.need+=QV_ADD;J.falls++;radio('pilot','pilot.qv_lip',{s:J.need});return}}else J.lip=Math.max(0,J.lip-dt);
  if(d<QV_POS&&agl>=QV_LO&&agl<=QV_HI&&v<QV_V){J.hold+=dt;G.prompt={k:'ui.qv_haul',v:{s:Math.max(0,Math.ceil(J.need-J.hold))},age:0};if(J.hold>=J.need){J.ph='fly';J.hold=0;radio('pilot','pilot.qv_up',{town:siteName(J.town)});qvEnts();qvMarks();saveCareer()}}
  else{J.hold=0;if(d<500)G.prompt={k:agl<QV_LIP&&d<QV_POS*3?'ui.qv_low':'ui.qv_line',v:{lo:QV_LO,hi:QV_HI},age:0}}}
function qvDay(){const J=qvOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.qv=null;qvMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)qvStart()}
function qvHTML(){const J=qvOf();if(!J&&!CAR.qvN)return'';const K=CAR.qvK||{saved:0,camp:0,lost:0};let s=`<div class="item"><b>${th('qv.title')}</b>`+(CAR.qvN?` ${chip(th('qv.n',{a:K.saved,b:K.camp,c:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('qv.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('qv.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('qv.take'),()=>{qvTake();renderUI()},{k:'qvtake'})+'</div>';
  return s+`<p>${th(J.ph==='haul'?'qv.haul':'qv.fly',{town:siteName(J.town),cr:nf(J.per*6),s:Math.max(0,Math.ceil(QV_LIMIT-J.t))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+qvHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='qvgap')return d2(e,s);const J=qvOf();if(!J)return;drawMesh(MESH.crate,model(e.x,e.y-.9,e.z,.4,0,0,1.6,1,9),[.12,.16,.22]);
  if(J.ph==='haul')drawMesh(MESH.pole,model(e.x+2,e.y,e.z,0,0,0,.25,.25,.25),[1,.4,.1])}}
