// ---------------------------------------------------------------- the summit hut: the climbers' hut on the highest peak runs out of stores before the passes close, and only a helicopter can reach it. Load the crates in town and set them down on the little pad beside the hut, in the gusts that tear over the summit. Land hard and the crates split. A hunting camp would buy the lot and ask nothing
const smOf=()=>CAR&&CAR.sm||null;
const SM_PAD=12,SM_NEAR=60,SM_GUST=300,SM_HARD=2.5,SM_LIMIT=1200;
function smMake(){const tw=towns();for(let k=0;k<20;k++){const T=pick(tw);if(!T)continue;let best=null;for(let i=0;i<20;i++){const a=rnd(0,TAU),r=rnd(2000,4000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
    if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;const g=terrH(x,z);if(g<=WATER+20)continue;if(!best||g>best.g)best={x,z,g}}
  if(best)return{town:T.id,x:best.x,z:best.z,g:best.g,st:'offer',t:0,load:0,bump:0,air:0,vy:0,per:Math.round((50+CAR.pilot.lvl*5)/10)*10}}return null}
function smStart(){if(smOf())return null;const J=smMake();if(!J)return null;CAR.sm=J;radio('ops','ops.sm_call',{town:siteName(J.town)});smMarks();saveCareer();return J}
function smTake(){const J=smOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.sm_take',{town:siteName(J.town)});smEnts();smMarks();saveCareer();return'ok'}
function smMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.sm2);const J=smOf();if(!J)return;const T=SITE[J.town];if(J.st!=='on'||!J.load){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.sm_store',sm2:1});if(J.st==='on')return}
  G.marks.push({x:J.x,z:J.z,k:'mark.sm_hut',sm2:1})}
function smEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='smhut');const J=smOf();if(!J||J.st!=='on')return;G.ents.push({k:'smhut',x:J.x,y:J.g,z:J.z})}
function smLoad(){const J=smOf();if(!J||J.st!=='on'||J.load)return'no';J.load=1;J.bump=0;radio('pilot','pilot.sm_load');smMarks();saveCareer();return'ok'}
function smUnload(){const J=smOf();if(!J||!J.load)return'no';const cr=Math.max(J.per,J.per*4-J.bump*J.per)+(J.bump?0:J.per);money(cr);addXP(16);deed('mercy',1);addRep('relief',J.bump?1:2,true);
  radio('ops',J.bump?'ops.sm_split':'ops.sm_done',{cr:nf(cr),n:J.bump});logE('log.sm_done',{cr:nf(cr)});smEnd('stocked');return'ok'}
function smSell(){const J=smOf();if(!J||!J.load)return'no';const cr=J.per*4;money(cr);deed('greed',1);addRep('relief',-2,true);radio('ops','ops.sm_sold',{cr:nf(cr)});logE('log.sm_sold',{cr:nf(cr)});smEnd('sold');return'ok'}
function smEnd(how){const J=smOf();if(!J)return;if(how==='late')radio('ops','ops.sm_late');CAR.smN=(CAR.smN||0)+1;CAR.smK=CAR.smK||{stocked:0,sold:0,late:0};if(CAR.smK[how]!=null)CAR.smK[how]++;
  CAR.sm=null;if(G)G.ents=G.ents.filter(e=>e.k!=='smhut');smMarks();saveCareer()}
function smAction(h){const J=smOf();if(!J||J.st!=='on'||!h||h.kind!=='heli')return null;if(!J.load)return atTown(h,J.town)?{k:'act.sm_load',v:{},fn:()=>smLoad()}:null;
  if(landedOK(h)&&Math.hypot(h.x-J.x,h.z-J.z)<SM_PAD)return{k:'act.sm_unload',v:{},fn:()=>smUnload()};return null}
function updHut(dt){const J=smOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='smhut'))smEnts();if(!G.marks.some(k=>k.sm2))smMarks();J.t+=dt;if(J.t>=SM_LIMIT){smEnd('late');return}
  const h=HL;if(!J.load||!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.x,h.z-J.z);
  if(!h.onGround){J.air=1;J.vy=h.vy;if(d<SM_GUST){const w=windV(),k=Math.min(1,SM_GUST/(d+40))*.9,gm=Math.max(4,Math.hypot(w[0],w[1]));h.vx+=gm*k*dt*Math.sin(J.t*1.9);h.vz+=gm*k*dt*Math.cos(J.t*1.4);h.vy+=k*dt*2*Math.sin(J.t*2.3)}return}
  if(J.air&&d<SM_NEAR){J.air=0;if(-J.vy>SM_HARD){J.bump++;radio('pilot','pilot.sm_hard')}}J.air=0;
  if(d<SM_NEAR&&d>=SM_PAD)G.prompt={k:'ui.sm_far',age:0}}
function smDay(){const J=smOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.sm=null;smMarks();saveCareer()}return}const s=seasonOf();if(s!=='autumn'&&s!=='summer')return;if(CAR.day>6&&Math.random()<.04)smStart()}
function smHTML(){const J=smOf();if(!J&&!CAR.smN)return'';const K=CAR.smK||{stocked:0,sold:0,late:0};let s=`<div class="item"><b>${th('sm.title')}</b>`+(CAR.smN?` ${chip(th('sm.n',{a:K.stocked,b:K.sold,c:K.late}),'#d8e0c0')}`:'');
  if(!J)return s+`<p>${th('sm.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('sm.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('sm.take'),()=>{smTake();renderUI()},{k:'smtake'})+'</div>';
  if(!J.load)return s+`<p>${th('sm.load',{town:siteName(J.town)})}</p></div>`;
  return s+`<p>${th('sm.on',{s:Math.max(0,Math.round(SM_LIMIT-J.t))})}</p>`+B(th('sm.sell',{cr:nf(J.per*4)}),()=>{smSell();renderUI()},{k:'smsell'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+smHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='smhut')return d2(e,s);drawMesh(MESH.house,model(e.x+16,e.y,e.z,0,0,0,7,3.5,5),[.55,.45,.35]);drawMesh(MESH.crate,model(e.x,e.y-.4,e.z,0,0,0,10,.5,10),[.5,.5,.48])}}
