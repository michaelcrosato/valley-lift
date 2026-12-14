// ---------------------------------------------------------------- the jailbreak: a gang wants two of its people lifted out of the prison yard during the exercise hour. Land in the yard while the window is open, then stay low until you are clear of the towers and set them down at the hideout. Or tell the warden and take the reward
const jqOf=()=>CAR&&CAR.jq||null;
const JQ_WIN0=300,JQ_WIN=40,JQ_YARD=20,JQ_N=2,JQ_WATCH=1500,JQ_LOW=40,JQ_HIDE=30,JQ_RUN=400;
function jqMake(){const tw=towns(),pref=tw.filter(T=>SITE[T.id]&&SITE[T.id].own==='auth');for(let k=0;k<120;k++){const T=pick(k<60&&pref.length?pref:tw);if(!T)continue;const a=rnd(0,TAU),r=rnd(2000,4000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r,fl=k<80?3:8;
    if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;const g=terrH(x,z);if(g<=WATER+3||Math.abs(terrH(x+20,z)-g)>fl||Math.abs(terrH(x,z+20)-g)>fl)continue;
    const b=a+rnd(-1.2,1.2)+(k>90?Math.PI:0),hx=x+Math.cos(b)*3000,hz=z+Math.sin(b)*3000;if(Math.abs(hx)>MAPR*.85||Math.abs(hz)>MAPR*.85||terrH(hx,hz)<=WATER+1)continue;
    return{town:T.id,x,z,g,hx,hz,hg:terrH(hx,hz),st:'offer',t:0,aboard:0,grab:-1,spot:false,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function jqStart(){if(jqOf())return null;const J=jqMake();if(!J)return null;CAR.jq=J;radio('ops','ops.jq_call',{town:siteName(J.town)});jqMarks();saveCareer();return J}
function jqTake(){const J=jqOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.jq_take',{s:JQ_WIN0,w:JQ_WIN,a:JQ_LOW});jqEnts();jqMarks();saveCareer();return'ok'}
const jqOpen=J=>J.t>=JQ_WIN0&&J.t<=JQ_WIN0+JQ_WIN;
function jqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jq2);const J=jqOf();if(!J)return;if(J.st!=='on'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.jq_town',jq2:1});return}
  if(!J.aboard)G.marks.push({x:J.x,z:J.z,k:'mark.jq_yard',jq2:1});else G.marks.push({x:J.hx,z:J.hz,k:'mark.jq_hide',jq2:1})}
function jqEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='jqpen'&&e.k!=='jqhide');const J=jqOf();if(!J||J.st!=='on')return;G.ents.push({k:'jqpen',x:J.x,y:J.g,z:J.z});G.ents.push({k:'jqhide',x:J.hx,y:J.hg,z:J.hz})}
function jqGrab(h){const J=jqOf();if(!J||J.st!=='on'||J.aboard)return'no';if(!jqOpen(J))return'shut';if(h&&freeSeats(h)<JQ_N){radio('pilot','pilot.jq_full',{n:JQ_N});return'full'}J.aboard=JQ_N;J.grab=J.t;
  radio('pilot','pilot.jq_grab');radio('ops','ops.jq_alarm',{a:JQ_LOW});jqMarks();saveCareer();return'ok'}
function jqDrop(){const J=jqOf();if(!J||!J.aboard)return'no';J.aboard=0;let cr=J.per*8;if(J.spot)cr-=J.per*2;money(cr);deed('ruth',1);deed('dare',1);addRep('auth',J.spot?-6:-4,true);addRep('front',3,true);
  radio('ops',J.spot?'ops.jq_done_spot':'ops.jq_done',{cr:nf(cr)});logE('log.jq_done',{cr:nf(cr)});jqEnd('broke');return'ok'}
function jqTip(){const J=jqOf();if(!J||J.st!=='on'||J.aboard)return'no';const cr=J.per*4;money(cr);deed('honor',1);addRep('auth',3,true);addRep('front',-3,true);radio('ops','ops.jq_tip',{cr:nf(cr)});logE('log.jq_tip',{cr:nf(cr)});jqEnd('tipped');return'ok'}
function jqEnd(how){const J=jqOf();if(!J)return;if(how==='late')radio('ops','ops.jq_late');if(how==='lost')radio('ops','ops.jq_lost');CAR.jqN=(CAR.jqN||0)+1;CAR.jqK=CAR.jqK||{broke:0,tipped:0,late:0};
  const k=how==='lost'?'late':how;if(CAR.jqK[k]!=null)CAR.jqK[k]++;CAR.jq=null;if(G)G.ents=G.ents.filter(e=>e.k!=='jqpen'&&e.k!=='jqhide');jqMarks();saveCareer()}
function jqAction(h){const J=jqOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;
  if(!J.aboard&&jqOpen(J)&&Math.hypot(h.x-J.x,h.z-J.z)<JQ_YARD)return{k:'act.jq_grab',v:{n:JQ_N},fn:()=>jqGrab(h)};
  if(J.aboard&&Math.hypot(h.x-J.hx,h.z-J.hz)<JQ_HIDE)return{k:'act.jq_drop',v:{},fn:()=>jqDrop()};return null}
function updJailbreak(dt){const J=jqOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='jqpen'))jqEnts();if(!G.marks.some(k=>k.jq2))jqMarks();J.t+=dt;
  if(!J.aboard&&J.t>JQ_WIN0+JQ_WIN){jqEnd('late');return}if(J.aboard&&J.t-J.grab>JQ_RUN){J.aboard=0;jqEnd('lost');return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.x,h.z-J.z);
  if(!J.aboard){if(d<2000){const w=JQ_WIN0-J.t;G.prompt=w>0?{k:'ui.jq_wait',v:{s:Math.ceil(w)},age:0}:{k:'ui.jq_open',v:{s:Math.max(0,Math.ceil(JQ_WIN0+JQ_WIN-J.t))},age:0}}return}
  if(d<JQ_WATCH&&!h.onGround){const agl=h.y-terrH(h.x,h.z);if(agl>JQ_LOW&&!J.spot){J.spot=true;radio('pilot','pilot.jq_spot')}if(Math.random()<dt*2)addLight(J.x+rnd(-20,20),J.g+12,J.z+rnd(-20,20),60,[1,.95,.8],.4)}
  if(d<JQ_WATCH*1.2)G.prompt={k:'ui.jq_low',v:{d:Math.round(Math.max(0,JQ_WATCH-d)),a:JQ_LOW},age:0}}
function jqDay(){const J=jqOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.jq=null;jqMarks();saveCareer()}return}if(CAR.day>10&&Math.random()<.03)jqStart()}
function jqHTML(){const J=jqOf();if(!J&&!CAR.jqN)return'';const K=CAR.jqK||{broke:0,tipped:0,late:0};let s=`<div class="item"><b>${th('jq.title')}</b>`+(CAR.jqN?` ${chip(th('jq.n',{a:K.broke,b:K.tipped,c:K.late}),'#d8c8c0')}`:'');
  if(!J)return s+`<p>${th('jq.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('jq.offer',{town:siteName(J.town),cr:nf(J.per*8)})}</p>`+B(th('jq.take'),()=>{jqTake();renderUI()},{k:'jqtake'})+'</div>';
  if(J.aboard)return s+`<p>${th('jq.on_run',{s:Math.max(0,Math.round(JQ_RUN-(J.t-J.grab)))})}</p></div>`;s+=`<p>${th('jq.on',{s:Math.max(0,Math.round(JQ_WIN0-J.t)),w:JQ_WIN})}</p>`;
  return s+B(th('jq.tip',{cr:nf(J.per*4)}),()=>{jqTip();renderUI()},{k:'jqtip'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jqHTML()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.jq;return fs(h)-(J&&h===HL?J.aboard:0)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='jqhide'){drawMesh(MESH.tent,model(e.x,e.y,e.z,0,0,0,1,1,1),[.45,.4,.3]);return}if(e.k!=='jqpen')return d2(e,s);const W=[.6,.58,.55],R=28;
  for(const[dx,dz,sx,sz]of[[0,-R,R*2,1],[0,R,R*2,1],[-R,0,1,R*2],[R,0,1,R*2]])drawMesh(MESH.crate,model(e.x+dx,e.y+2.5,e.z+dz,0,0,0,sx,5,sz),W);
  for(const[dx,dz]of[[-R,-R],[R,-R],[-R,R],[R,R]])drawMesh(MESH.pole,model(e.x+dx,e.y,e.z+dz,0,0,0,2.5,1.4,2.5),[.4,.38,.35]);drawMesh(MESH.house,model(e.x+14,e.y,e.z+14,0,0,0,1,1,1),[.55,.52,.5])}}
