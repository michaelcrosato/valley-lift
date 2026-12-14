// ---------------------------------------------------------------- radar calibration: the authority's engineers need a full, steady orbit flown round a new hilltop radar at a set range and height, sector by sector. A foreign buyer will pay well if you fly it with their listening pod bolted on, though the engineers might notice
const rcOf=()=>CAR&&CAR.rc||null;
const RC_R=900,RC_RT=90,RC_H=250,RC_HT=35,RC_MINV=15,RC_SEC=8,RC_LIMIT=600;
function rcMake(){const tw=towns();for(let k=0;k<30;k++){const T=pick(tw);if(!T)continue;let best=null;for(let i=0;i<8;i++){const p=landSpot(T.x,T.z,rnd(1200,2200));if(p&&(!best||terrH(p.x,p.z)>terrH(best.x,best.z)))best=p}if(!best)continue;
    return{town:T.id,x:best.x,z:best.z,y:terrH(best.x,best.z),st:'offer',t:0,sec:Array(RC_SEC).fill(0),pod:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function rcStart(){if(rcOf())return null;const J=rcMake();if(!J)return null;CAR.rc=J;radio('ops','ops.rc_call',{town:siteName(J.town)});rcMarks();saveCareer();return J}
function rcTake(){const J=rcOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.rc_take',{r:RC_R,h:RC_H,s:RC_LIMIT});rcEnts();rcMarks();saveCareer();return'ok'}
function rcMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.rc2);const J=rcOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:'mark.rc_radar',rc2:1})}
function rcEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='rcdish');const J=rcOf();if(!J||J.st!=='on')return;G.ents.push({k:'rcdish',x:J.x,y:J.y,z:J.z})}
function rcPod(){const J=rcOf();if(!J||J.st!=='on'||J.pod)return'no';J.pod=1;deed('greed',1);radio('ops','ops.rc_pod');saveCareer();return'ok'}
function rcDone(){const J=rcOf();if(!J)return;if(J.pod){const caught=Math.random()<(CAR.rcSpot!=null?CAR.rcSpot:.3);if(caught){addRep('auth',-4,true);radio('ops','ops.rc_caught');logE('log.rc_caught',{});rcEnd('caught');return}
    const cr=J.per*8;money(cr);radio('ops','ops.rc_sold',{cr:nf(cr)});logE('log.rc_sold',{cr:nf(cr)});rcEnd('sold');return}
  const cr=J.per*4;money(cr);addXP(18);deed('honor',1);addRep('auth',1,true);radio('ops','ops.rc_done',{cr:nf(cr)});logE('log.rc_done',{cr:nf(cr)});rcEnd('clean')}
function rcEnd(how){const J=rcOf();if(!J)return;if(how==='late')radio('ops','ops.rc_late');CAR.rcN=(CAR.rcN||0)+1;CAR.rcK=CAR.rcK||{clean:0,sold:0,caught:0};if(CAR.rcK[how]!=null)CAR.rcK[how]++;
  CAR.rc=null;if(G)G.ents=G.ents.filter(e=>e.k!=='rcdish');rcMarks();saveCareer()}
function updRadar(dt){const J=rcOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='rcdish'))rcEnts();if(!G.marks.some(k=>k.rc2))rcMarks();J.t+=dt;if(J.t>=RC_LIMIT){rcEnd('late');return}
  const h=HL;if(!h||h.kind!=='heli'||h.onGround)return;const dx=h.x-J.x,dz=h.z-J.z,r=Math.hypot(dx,dz);if(Math.abs(r-RC_R)>RC_RT*2)return;
  const okR=Math.abs(r-RC_R)<=RC_RT,okH=Math.abs(h.y-(J.y+RC_H))<=RC_HT,okV=Math.hypot(h.vx,h.vz)>=RC_MINV;if(!okR||!okH||!okV){G.prompt={k:'ui.rc_off',v:{r:RC_R,h:RC_H},age:0};return}
  const i=Math.floor(((Math.atan2(dz,dx)+TAU)%TAU)/TAU*RC_SEC)%RC_SEC;if(J.sec[i])return;J.sec[i]=1;const n=J.sec.reduce((a,b)=>a+b,0);radio('pilot','pilot.rc_sector',{n,m:RC_SEC});if(n>=RC_SEC)rcDone();else saveCareer()}
function rcDay(){const J=rcOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.rc=null;rcMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.04)rcStart()}
function rcHTML(){const J=rcOf();if(!J&&!CAR.rcN)return'';const K=CAR.rcK||{clean:0,sold:0,caught:0};let s=`<div class="item"><b>${th('rc.title')}</b>`+(CAR.rcN?` ${chip(th('rc.n',{a:K.clean,b:K.sold,c:K.caught}),'#a8c8b0')}`:'');
  if(!J)return s+`<p>${th('rc.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('rc.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('rc.take'),()=>{rcTake();renderUI()},{k:'rctake'})+'</div>';
  const n=J.sec.reduce((a,b)=>a+b,0);return s+`<p>${th('rc.on',{n,m:RC_SEC,r:RC_R,h:RC_H,s:Math.max(0,Math.round(RC_LIMIT-J.t))})}</p>`+(J.pod?`<p>${th('rc.podon')}</p>`:B(th('rc.pod',{cr:nf(J.per*8)}),()=>{rcPod();renderUI()},{k:'rcpod'}))+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+rcHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='rcdish')return d2(e,s);drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,4,1.4,4),[.7,.7,.72]);const a=(G.t*.8)%TAU;drawMesh(MESH.crate,model(e.x,e.y+12.6,e.z,a,.3,0,8,2.5,.4),[.88,.88,.9])}}
