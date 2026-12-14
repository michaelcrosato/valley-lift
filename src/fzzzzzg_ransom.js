// ---------------------------------------------------------------- ransom drops: bandits have taken someone from a town family. The family hands you the ransom to drop low at a lonely spot before the deadline. You can tip off the authority for an ambush, or skim a cut off the top; either can cost the captive. Once the gang has the money, they leave the captive at a second spot for you to fetch home
const krOf=()=>CAR&&CAR.kr||null;
const KR_DL=360,KR_WAIT=60,KR_PICK=400,KR_HOLD=2;
function krMake(){const tw=towns();if(!tw.length)return null;const T=pick(tw);let D=null,R=null;
  for(let i=0;i<40&&!D;i++){const q=landSpot(T.x,T.z,rnd(1200,2200));if(q&&!SITES.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<500))D=q}
  for(let i=0;i<40&&D&&!R;i++){const q=landSpot(D.x,D.z,rnd(700,1400));if(q&&!SITES.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<400))R=q}
  if(!D||!R)return null;const per=Math.round((70+CAR.pilot.lvl*6)/10)*10;
  return{town:T.id,x:D.x,z:D.z,rx:R.x,rz:R.z,per,cash:per*8,st:'load',t:0,h:0,tip:0,skim:0,back:0,due:CAR.day+2}}
function krStart(){if(krOf())return null;const J=krMake();if(!J)return null;CAR.kr=J;radio('ops','ops.kr_call',{town:siteName(J.town)});krMarks();saveCareer();return J}
function krMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.kr2);const J=krOf();if(!J)return;const T=SITE[J.town];
  if((J.st==='load'||J.st==='home')&&T)G.marks.push({x:T.x,z:T.z,k:'mark.kr_town',kr2:1});if(J.st==='fly')G.marks.push({x:J.x,z:J.z,k:'mark.kr_drop',kr2:1});
  if(J.st==='pick')G.marks.push({x:J.rx,z:J.rz,k:'mark.kr_free',kr2:1})}
function krEnd(lost){const J=krOf();if(!J)return;if(lost){radio('ops','ops.kr_lost',{town:siteName(J.town)});logE('log.kr_lost',{town:siteName(J.town)});CAR.krL=(CAR.krL||0)+1}
  CAR.kr=null;if(G)G.ents=G.ents.filter(e=>e.k!=='krman');krMarks();saveCareer()}
function krLoad(skim){const J=krOf();if(!J||J.st!=='load')return'no';J.st='fly';J.t=0;if(skim){J.skim=1;money(J.per*2);deed('greed',1);radio('pilot','pilot.kr_skim',{cr:nf(J.per*2)})}else radio('pilot','pilot.kr_load',{s:KR_DL});krMarks();saveCareer();return'ok'}
function krTip(){const J=krOf();if(!J||J.tip||(J.st!=='load'&&J.st!=='fly'))return'no';J.tip=1;addRep('auth',2,true);radio('ops','ops.kr_tip');saveCareer();return'ok'}
function krDrop(){const J=krOf();if(!J||J.st!=='fly')return'no';
  if(J.tip){if(Math.random()<.6){J.back=1;addRep('auth',2,true);radio('ops','ops.kr_ambush')}else{radio('ops','ops.kr_spooked');krEnd(true);return'lost'}}
  if(J.skim&&Math.random()<.5){radio('ops','ops.kr_short');krEnd(true);return'lost'}
  J.st='wait';J.t=0;radio('pilot','pilot.kr_dropped');krMarks();saveCareer();return'ok'}
function krFree(){const J=krOf();if(!J||J.st!=='wait')return;J.st='pick';J.t=0;if(G)G.ents.push({k:'krman',x:J.rx,z:J.rz,y:terrH(J.rx,J.rz)});radio('ops','ops.kr_free');krMarks();saveCareer()}
function krTake(h){const J=krOf();if(!J||J.st!=='pick')return'no';if(h&&freeSeats(h)<1)return'seats';J.st='home';if(G)G.ents=G.ents.filter(e=>e.k!=='krman');radio('pilot','pilot.kr_aboard');krMarks();saveCareer();return'ok'}
function krHand(){const J=krOf();if(!J||J.st!=='home')return 0;const cr=J.per*3+(J.back?J.per*2:0);money(cr);deed('mercy',1);addXP(40);const T=SITE[J.town];if(T&&T.own&&FAC[T.own])addRep(T.own,2,true);
  radio('ops',J.back?'ops.kr_home_back':'ops.kr_home',{town:siteName(J.town),cr:nf(cr)});logE('log.kr',{town:siteName(J.town),cr:nf(cr)});CAR.krN=(CAR.krN||0)+1;krEnd(false);return cr}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.kr;return fs(h)-(J&&J.st==='home'?1:0)}}
function krAction(h){const J=krOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(J.st==='load'&&atTown(h,J.town))return{k:'act.kr_load',v:{cr:nf(J.cash)},fn:()=>krLoad(false)};
  if(J.st==='pick'&&Math.hypot(h.x-J.rx,h.z-J.rz)<40)return{k:'act.kr_take',v:{},fn:()=>krTake(h)};
  if(J.st==='home'&&atTown(h,J.town))return{k:'act.kr_hand',v:{},fn:()=>krHand()};return null}
function updRansom(dt){const J=krOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.kr2))krMarks();
  if(J.st==='pick'&&!G.ents.some(e=>e.k==='krman'))G.ents.push({k:'krman',x:J.rx,z:J.rz,y:terrH(J.rx,J.rz)});
  J.t+=dt;if(J.st==='fly'&&J.t>KR_DL){radio('ops','ops.kr_late');krEnd(true);return}if(J.st==='wait'&&J.t>KR_WAIT){krFree();return}if(J.st==='pick'&&J.t>KR_PICK){krEnd(true);return}
  if(J.st!=='fly')return;const h=HL;if(!h||h.kind!=='heli'||h.onGround){J.h=0;return}const d=Math.hypot(J.x-h.x,J.z-h.z);if(d>20){J.h=0;return}
  const agl=h.y-terrH(h.x,h.z);if(agl>15||Math.hypot(h.vx,h.vz)>4){J.h=0;G.prompt={k:'ui.kr_low',age:0};return}J.h+=dt;G.prompt={k:'ui.kr_drop',v:{p:Math.min(100,Math.round(J.h/KR_HOLD*100))},age:0};if(J.h>=KR_HOLD)krDrop()}
function krDay(){const J=krOf();if(J){if(J.st==='load'&&CAR.day>J.due)krEnd(true);return}if(CAR.day>8&&Math.random()<.03)krStart()}
function krHTML(){const J=krOf();if(!J&&!CAR.krN&&!CAR.krL)return'';let s=`<div class="item"><b>${th('kr.title')}</b>`+(CAR.krN?` ${chip(th('kr.n',{count:CAR.krN}),'#b8f0a0')}`:'')+(CAR.krL?` ${chip(th('kr.l',{count:CAR.krL}),'#f0a0a0')}`:'');
  if(!J)return s+`<p>${th('kr.none')}</p></div>`;const T=siteName(J.town);
  if(J.st==='load'){s+=`<p>${th('kr.load',{town:T,cr:nf(J.cash),pay:nf(J.per*3),s:KR_DL})}</p>`+B(th('kr.skim',{cr:nf(J.per*2)}),()=>{krLoad(true);renderUI()},{k:'krskim'})}
  else if(J.st==='fly')s+=`<p>${th('kr.fly',{s:Math.max(0,Math.round(KR_DL-J.t))})}</p>`;else if(J.st==='wait')s+=`<p>${th('kr.wait')}</p>`;
  else if(J.st==='pick')s+=`<p>${th('kr.pick',{s:Math.max(0,Math.round(KR_PICK-J.t))})}</p>`;else if(J.st==='home')s+=`<p>${th('kr.home',{town:T})}</p>`;
  if((J.st==='load'||J.st==='fly')&&!J.tip)s+=`<p>${th('kr.tip_q')}</p>`+B(th('kr.tip'),()=>{krTip();renderUI()},{k:'krtip'});else if(J.tip&&(J.st==='load'||J.st==='fly'))s+=`<p>${th('kr.tipped')}</p>`;
  if(J.skim&&J.st!=='home')s+=`<p>${th('kr.skimmed')}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+krHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='krman')return d2(e,s);drawMesh(MESH.soldier,model(e.x,e.y,e.z,0,0,0,1),[.75,.7,.6]);drawMesh(MESH.pole,model(e.x+3,e.y,e.z,0,0,0,.15,2.5,.15),[.9,.9,.9]);drawMesh(MESH.cloth,model(e.x+3.6,e.y+2.3,e.z,0,0,0,.8,.5,.05),[.95,.95,.95])}}
