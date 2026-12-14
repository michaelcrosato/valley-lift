// ---------------------------------------------------------------- the signal lamp: on a dark night, smugglers flash a lamp from the hills to guide a mule train past the customs posts. The customs house only knows roughly where. Search high and quiet, because a helicopter low and loud makes them douse it, and mark the lamp for the customs men. Or take the smugglers' money and tell customs you saw nothing
const lqOf=()=>CAR&&CAR.lq||null;
const LQ_FIND=80,LQ_ALT=150,LQ_SPOOK=400,LQ_LOW=40,LQ_DARK=60,LQ_LIMIT=900,LQ_FUZZ=500;
const lqOwner=J=>{const f=SITE[J.town]&&SITE[J.town].own;return FACS.includes(f)?f:null};
function lqMake(){const tw=towns();for(let k=0;k<30;k++){const T=pick(tw);if(!T)continue;const a=rnd(0,TAU),r=rnd(1200,2500),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
    if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;const g=terrH(x,z);if(g<=WATER+5)continue;const b=rnd(0,TAU),q=rnd(0,LQ_FUZZ);
    return{town:T.id,x,z,g,cx:x+Math.cos(b)*q,cz:z+Math.sin(b)*q,st:'offer',t:0,found:0,dark:0,per:Math.round((50+CAR.pilot.lvl*5)/10)*10}}return null}
function lqStart(){if(lqOf())return null;const J=lqMake();if(!J)return null;CAR.lq=J;radio('ops','ops.lq_call',{town:siteName(J.town)});lqMarks();saveCareer();return J}
function lqTake(){const J=lqOf();if(!J||J.st!=='offer')return'no';if(nightK()<.5)return'day';J.st='on';J.t=0;radio('ops','ops.lq_take',{town:siteName(J.town)});lqEnts();lqMarks();saveCareer();return'ok'}
function lqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.lq2);const J=lqOf();if(!J)return;const T=SITE[J.town];if(J.st!=='on'){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.lq_customs',lq2:1});return}
  if(J.found)G.marks.push({x:J.x,z:J.z,k:'mark.lq_lamp',lq2:1});else G.marks.push({x:J.cx,z:J.cz,k:'mark.lq_area',lq2:1})}
function lqEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='lqlamp');const J=lqOf();if(!J||J.st!=='on')return;G.ents.push({k:'lqlamp',x:J.x,y:J.g,z:J.z})}
const lqLit=J=>J&&J.dark<=0&&(G?G.t%2<.7:true);
function lqReport(){const J=lqOf();if(!J||!J.found)return'no';const cr=J.per*4;money(cr);addXP(14);deed('honor',1);addRep('auth',2,true);const f=lqOwner(J);if(f)addRep(f,1,true);
  radio('ops','ops.lq_done',{cr:nf(cr)});logE('log.lq_done',{cr:nf(cr)});lqEnd('caught');return'ok'}
function lqHush(){const J=lqOf();if(!J||!J.found)return'no';const cr=J.per*5;money(cr);deed('greed',1);addRep('auth',-2,true);radio('ops','ops.lq_hush',{cr:nf(cr)});logE('log.lq_hush',{cr:nf(cr)});lqEnd('paid');return'ok'}
function lqEnd(how){const J=lqOf();if(!J)return;if(how==='late')radio('ops','ops.lq_late');CAR.lqN=(CAR.lqN||0)+1;CAR.lqK=CAR.lqK||{caught:0,paid:0,late:0};if(CAR.lqK[how]!=null)CAR.lqK[how]++;
  CAR.lq=null;if(G)G.ents=G.ents.filter(e=>e.k!=='lqlamp');lqMarks();saveCareer()}
function lqAction(h){const J=lqOf();if(!J||J.st!=='on'||!J.found||!h||h.kind!=='heli')return null;if(Math.hypot(h.x-J.x,h.z-J.z)<LQ_FIND*3)return{k:'act.lq_report',v:{},fn:()=>lqReport()};return null}
function updLamp(dt){const J=lqOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='lqlamp'))lqEnts();if(!G.marks.some(k=>k.lq2))lqMarks();J.t+=dt;
  if(J.t>=LQ_LIMIT||(J.t>30&&nightK()<.2)){lqEnd('late');return}if(J.dark>0){J.dark-=dt;if(J.dark<=0)radio('pilot','pilot.lq_relit')}
  if(J.found)return;const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.x,h.z-J.z),agl=h.y-terrH(h.x,h.z);
  if(d<LQ_SPOOK&&agl<LQ_LOW&&J.dark<=0){J.dark=LQ_DARK;radio('pilot','pilot.lq_spooked');G.prompt={k:'ui.lq_spooked',age:0};return}
  if(d<LQ_FIND&&agl<LQ_ALT&&J.dark<=0){J.found=1;radio('pilot','pilot.lq_found');radio('ops','ops.lq_offer',{cr:nf(J.per*5)});lqMarks();saveCareer();return}
  if(Math.hypot(h.x-J.cx,h.z-J.cz)<LQ_FUZZ+300)G.prompt={k:J.dark>0?'ui.lq_dark':'ui.lq_search',age:0}}
function lqDay(){const J=lqOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.lq=null;lqMarks();saveCareer()}return}if(CAR.day>8&&Math.random()<.035)lqStart()}
function lqHTML(){const J=lqOf();if(!J&&!CAR.lqN)return'';const K=CAR.lqK||{caught:0,paid:0,late:0};let s=`<div class="item"><b>${th('lq.title')}</b>`+(CAR.lqN?` ${chip(th('lq.n',{a:K.caught,b:K.paid,c:K.late}),'#d8e0c0')}`:'');
  if(!J)return s+`<p>${th('lq.none')}</p></div>`;
  if(J.st==='offer'){if(nightK()<.5)return s+`<p>${th('lq.wait',{town:siteName(J.town)})}</p></div>`;return s+`<p>${th('lq.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('lq.take'),()=>{lqTake();renderUI()},{k:'lqtake'})+'</div>'}
  if(!J.found)return s+`<p>${th('lq.on')}</p></div>`;return s+`<p>${th('lq.found')}</p>`+B(th('lq.hush',{cr:nf(J.per*5)}),()=>{lqHush();renderUI()},{k:'lqhush'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+lqHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='lqlamp')return d2(e,s);const J=lqOf();drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,.5,1.2,.5),[.3,.25,.2]);
  if(lqLit(J)){drawMesh(MESH.ball,model(e.x,e.y+1.5,e.z,0,0,0,.5,.5,.5),[1,.8,.35]);addLight(e.x,e.y+2,e.z,60,[1,.75,.35],.05)}else drawMesh(MESH.ball,model(e.x,e.y+1.5,e.z,0,0,0,.4,.4,.4),[.2,.18,.15])}}
