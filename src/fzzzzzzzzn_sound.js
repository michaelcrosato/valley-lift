// ---------------------------------------------------------------- depth soundings: a ferry company wants to know if a new crossing is deep enough. Hover low and still over five points across the river while the weighted line goes down. Or sign the crossing off as deep enough without sounding it, for the ferry owner's money
const dqOf=()=>CAR&&CAR.dq||null;
const DQ_N=5,DQ_R=8,DQ_LO=3,DQ_HI=6,DQ_V=3,DQ_HOLD=4,DQ_LIMIT=900,DQ_QUICK=400;
function dqMake(){const tw=towns();for(let k=0;k<80;k++){const T=pick(tw);if(!T&&k<50)continue;const z=k<50?T.z+rnd(-600,600):rnd(-MAPR*.8,MAPR*.8),rx=riverX(z);if(Math.abs(rx)>MAPR*.9||Math.abs(z)>MAPR*.9)continue;
    let a=0,b=0;for(let d=0;d<=160;d+=2){if(!a&&terrH(rx-d,z)>=WATER-.5)a=d;if(!b&&terrH(rx+d,z)>=WATER-.5)b=d;if(a&&b)break}if(a<6||b<6)continue;
    const x0=rx-a+3,x1=rx+b-3,P=[];for(let i=0;i<DQ_N;i++){const x=x0+(x1-x0)*i/(DQ_N-1);P.push({x,z,d:0})}if(P.some(p=>terrH(p.x,p.z)>=WATER-.3))continue;
    const N=jwNear(rx,z);if(!N)continue;if(k<50&&Math.hypot(rx-N.x,z-N.z)>1500)continue;const own=SITE[N.id]&&SITE[N.id].own;
    return{town:N.id,x:rx,z,P,own:FACS.includes(own)?own:null,st:'offer',t:0,hold:0,cur:-1,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function dqStart(){if(dqOf())return null;const J=dqMake();if(!J)return null;CAR.dq=J;radio('ops','ops.dq_call',{town:siteName(J.town)});dqMarks();saveCareer();return J}
function dqTake(){const J=dqOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.dq_take',{n:DQ_N,lo:DQ_LO,hi:DQ_HI,s:DQ_HOLD});dqEnts();dqMarks();saveCareer();return'ok'}
function dqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.dq2);const J=dqOf();if(!J)return;if(J.st==='offer'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.dq_town',dq2:1});return}
  for(const p of J.P)if(!p.d)G.marks.push({x:p.x,z:p.z,k:'mark.dq_point',dq2:1})}
function dqEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='dqbuoy');const J=dqOf();if(!J||J.st==='offer')return;G.ents.push({k:'dqbuoy',x:J.x,y:WATER,z:J.z})}
function dqFake(){const J=dqOf();if(!J||J.st!=='on')return'no';const cr=J.per*5;money(cr);deed('greed',1);if(J.own)addRep(J.own,-2,true);radio('ops','ops.dq_faked',{cr:nf(cr)});logE('log.dq_faked',{cr:nf(cr)});dqEnd('faked');return'ok'}
function dqDone(){const J=dqOf();if(!J)return;let cr=J.per*4;if(J.t<DQ_QUICK)cr+=J.per;const lo=Math.min(...J.P.map(p=>p.d));money(cr);addXP(14);deed('honor',1);if(J.own)addRep(J.own,2,true);
  radio('ops','ops.dq_done',{cr:nf(cr),m:lo.toFixed(1)});logE('log.dq_done',{cr:nf(cr)});dqEnd('sounded')}
function dqEnd(how){const J=dqOf();if(!J)return;if(how==='late')radio('ops','ops.dq_late');CAR.dqN=(CAR.dqN||0)+1;CAR.dqK=CAR.dqK||{sounded:0,late:0,faked:0};if(CAR.dqK[how]!=null)CAR.dqK[how]++;CAR.dq=null;if(G)G.ents=G.ents.filter(e=>e.k!=='dqbuoy');dqMarks();saveCareer()}
function updSound(dt){const J=dqOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='dqbuoy'))dqEnts();if(!G.marks.some(k=>k.dq2))dqMarks();J.t+=dt;if(J.t>DQ_LIMIT){if(J.own)addRep(J.own,-1,true);dqEnd('late');return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive||h.onGround){J.hold=0;return}let at=-1;for(let i=0;i<J.P.length;i++){const p=J.P[i];if(!p.d&&Math.hypot(h.x-p.x,h.z-p.z)<DQ_R){at=i;break}}
  const agl=h.y-WATER,v=Math.hypot(h.vx||0,h.vy||0,h.vz||0);
  if(at>=0&&agl>=DQ_LO&&agl<=DQ_HI&&v<DQ_V){if(J.cur!==at){J.cur=at;J.hold=0}J.hold+=dt;G.prompt={k:'ui.dq_hold',v:{s:Math.max(0,Math.ceil(DQ_HOLD-J.hold))},age:0};
    if(Math.random()<dt*20)emit(h.x+rnd(-4,4),WATER+.2,h.z+rnd(-4,4),rnd(-3,3),rnd(1,2),rnd(-3,3),.6,.5,1.5,.85,.9,.95,.6,0,1);
    if(J.hold>=DQ_HOLD){const p=J.P[at];p.d=Math.max(.5,WATER-terrH(p.x,p.z));J.hold=0;J.cur=-1;const left=J.P.filter(q=>!q.d).length;radio('pilot','pilot.dq_mark',{m:p.d.toFixed(1),n:left});dqMarks();if(!left){dqDone();return}}}
  else{J.hold=0;J.cur=-1;if(Math.hypot(h.x-J.x,h.z-J.z)<600)G.prompt={k:'ui.dq_go',v:{lo:DQ_LO,hi:DQ_HI,n:J.P.filter(q=>!q.d).length},age:0}}}
function dqDay(){const J=dqOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.dq=null;dqMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)dqStart()}
function dqHTML(){const J=dqOf();if(!J&&!CAR.dqN)return'';const K=CAR.dqK||{sounded:0,late:0,faked:0};let s=`<div class="item"><b>${th('dq.title')}</b>`+(CAR.dqN?` ${chip(th('dq.n',{a:K.sounded,b:K.late,c:K.faked}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('dq.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('dq.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('dq.take'),()=>{dqTake();renderUI()},{k:'dqtake'})+'</div>';
  s+=`<p>${th('dq.on',{a:J.P.filter(q=>q.d).length,n:DQ_N,s:Math.max(0,Math.ceil(DQ_LIMIT-J.t))})}</p>`;return s+B(th('dq.fake',{cr:nf(J.per*5)}),()=>{dqFake();renderUI()},{k:'dqfake'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+dqHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='dqbuoy')return d2(e,s);const J=dqOf();if(!J)return;for(const p of J.P)drawMesh(MESH.ball,model(p.x,WATER-.3,p.z,0,0,0,.8,.8,.8),p.d?[.3,.8,.35]:[1,.45,.1])}}
