// ---------------------------------------------------------------- sky lanterns: a town lets paper lanterns go on a winter night and the wind carries them toward the hay barns. Fly beside them and let your rotor wash push them off course before they come down on the hay. A barn owner's rival pays you to let one barn burn
const qnOf=()=>CAR&&CAR.qn||null;
const QN_N=12,QN_GAP=8,QN_UP=1.2,QN_TOP=84,QN_LIFE=[145,160,175],QN_BR=25,QN_PUSH=8,QN_PR=18,QN_PY=20;
function qnMake(){const tw=towns();for(let k=0;k<30;k++){const T=pick(tw);if(!T)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,x:T.x,z:T.z,g:terrH(T.x,T.z),own:FACS.includes(own)?own:null,st:'offer',t:0,rel:0,L:[],barns:[],burnt:[],plot:0,dx:0,dz:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function qnStart(){if(qnOf())return null;const J=qnMake();if(!J)return null;CAR.qn=J;radio('ops','ops.qn_call',{town:siteName(J.town)});qnMarks();saveCareer();return J}
function qnTake(){const J=qnOf();if(!J||J.st!=='offer')return'no';if(nightK()<.3){radio('ops','ops.qn_day');return'day'}
  const W=typeof windV==='function'?windV():[0,0],ws=Math.hypot(W[0],W[1]),a=ws>.5?Math.atan2(W[1],W[0]):rnd(0,TAU),v=Math.max(2.5,Math.min(5,ws*.4));J.dx=Math.cos(a)*v;J.dz=Math.sin(a)*v;
  J.barns=QN_LIFE.map(l=>({x:J.x+J.dx*l,z:J.z+J.dz*l}));J.burnt=J.barns.map(()=>0);J.st='on';J.t=0;J.rel=0;J.L=[];radio('ops','ops.qn_take',{n:QN_N});qnEnts();qnMarks();saveCareer();return'ok'}
function qnMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.qn2);const J=qnOf();if(!J)return;if(J.st==='offer'){G.marks.push({x:J.x,z:J.z,k:'mark.qn_town',qn2:1});return}
  for(const b of J.barns)G.marks.push({x:b.x,z:b.z,k:'mark.qn_barn',qn2:1})}
function qnEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='qnfest');const J=qnOf();if(!J||J.st==='offer')return;G.ents.push({k:'qnfest',x:J.x,y:J.g,z:J.z})}
function qnPlot(){const J=qnOf();if(!J||J.st!=='on'||J.plot)return'no';J.plot=1;radio('ops','ops.qn_plot',{cr:nf(J.per*6)});saveCareer();return'ok'}
function qnRelY(l){const t=l.t;if(t<70)return t*QN_UP;if(t<90)return QN_TOP;return QN_TOP*Math.max(0,1-(t-90)/(l.life-90))}
function qnLand(J,l){for(let i=0;i<J.barns.length;i++){const b=J.barns[i];if(Math.hypot(l.x-b.x,l.z-b.z)<QN_BR){if(!J.burnt[i]){J.burnt[i]=1;radio('ops','ops.qn_fire')}return}}}
function qnFinish(){const J=qnOf();if(!J)return;const n=J.burnt.reduce((a,b)=>a+b,0);
  if(J.plot){if(J.burnt[0]){const cr=J.per*6;money(cr);deed('greed',1);deed('ruth',1);if(J.own)addRep(J.own,-3,true);radio('ops','ops.qn_plotted',{cr:nf(cr)});logE('log.qn_plotted',{cr:nf(cr)});qnEnd('burned');return}
    const cr=J.per;money(cr);radio('ops','ops.qn_plotfail',{cr:nf(cr)});qnEnd(n?'burned':'saved');return}
  if(!n){const cr=J.per*6;money(cr);addXP(16);deed('mercy',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.qn_saved',{cr:nf(cr)});logE('log.qn_saved',{cr:nf(cr)});qnEnd('saved');return}
  if(n===1){const cr=J.per*4;money(cr);radio('ops','ops.qn_one',{cr:nf(cr)});qnEnd('scorched');return}
  const cr=J.per*2;money(cr);if(J.own)addRep(J.own,-1,true);radio('ops','ops.qn_many',{cr:nf(cr),n});qnEnd('burned')}
function qnEnd(how){const J=qnOf();if(!J)return;CAR.qnN=(CAR.qnN||0)+1;CAR.qnK=CAR.qnK||{saved:0,scorched:0,burned:0};if(CAR.qnK[how]!=null)CAR.qnK[how]++;CAR.qn=null;if(G)G.ents=G.ents.filter(e=>e.k!=='qnfest');qnMarks();saveCareer()}
function updLanterns(dt){const J=qnOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='qnfest'))qnEnts();if(!G.marks.some(k=>k.qn2))qnMarks();J.t+=dt;
  while(J.rel<QN_N&&J.t>=J.rel*QN_GAP){const i=J.rel++;J.L.push({x:J.x+rnd(-8,8),z:J.z+rnd(-8,8),t:0,life:QN_LIFE[i%3]+rnd(-2,2)})}
  const h=HL,live=h&&h.kind==='heli'&&h.alive&&!h.onGround;let near=false;
  for(const l of J.L){l.t+=dt;l.x+=J.dx*dt;l.z+=J.dz*dt;const y=J.g+qnRelY(l);
    if(live){const ddx=l.x-h.x,ddz=l.z-h.z,d=Math.hypot(ddx,ddz);if(d<QN_PR&&Math.abs(h.y-y)<QN_PY){const k=QN_PUSH*dt/Math.max(1,d);l.x+=ddx*k;l.z+=ddz*k;near=true}}}
  for(const l of J.L)if(l.t>=l.life)qnLand(J,l);J.L=J.L.filter(l=>l.t<l.life);
  for(let i=0;i<J.barns.length;i++)if(J.burnt[i]&&Math.random()<dt*8){const b=J.barns[i];emit(b.x+rnd(-4,4),terrH(b.x,b.z)+4,b.z+rnd(-4,4),rnd(-1,1),rnd(3,6),rnd(-1,1),2.5,2,6,.3,.28,.25,.4,0,0)}
  if(h&&Math.hypot(h.x-J.x,h.z-J.z)<1500)G.prompt={k:near?'ui.qn_push':'ui.qn_guard',v:{n:J.L.length+QN_N-J.rel},age:0};
  if(J.rel>=QN_N&&!J.L.length)qnFinish()}
function qnDay(){const J=qnOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.qn=null;qnMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)qnStart()}
function qnHTML(){const J=qnOf();if(!J&&!CAR.qnN)return'';const K=CAR.qnK||{saved:0,scorched:0,burned:0};let s=`<div class="item"><b>${th('qn.title')}</b>`+(CAR.qnN?` ${chip(th('qn.n',{a:K.saved,b:K.scorched,c:K.burned}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('qn.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('qn.offer',{town:siteName(J.town),cr:nf(J.per*6)})}</p>`+B(th('qn.take'),()=>{qnTake();renderUI()},{k:'qntake'})+'</div>';
  s+=`<p>${th(J.plot?'qn.plotting':'qn.on',{n:J.L.length+QN_N-J.rel,b:J.burnt.reduce((a,b)=>a+b,0)})}</p>`;return s+(J.plot?'':B(th('qn.plot',{cr:nf(J.per*6)}),()=>{qnPlot();renderUI()},{k:'qnplot'}))+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+qnHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='qnfest')return d2(e,s);const J=qnOf();if(!J)return;
  for(let i=0;i<J.barns.length;i++){const b=J.barns[i];drawMesh(MESH.house,model(b.x,terrH(b.x,b.z),b.z,Math.atan2(J.dx,J.dz),0,0,1.2,1,1.4),J.burnt[i]?[.15,.12,.1]:[.6,.22,.15])}
  for(const l of J.L)drawMesh(MESH.ball,model(l.x,Math.max(terrH(l.x,l.z)+1,J.g+qnRelY(l)),l.z,0,0,0,.5,.6,.5),[1,.6,.2])}}
