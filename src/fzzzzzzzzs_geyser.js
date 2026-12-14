// ---------------------------------------------------------------- the geyser: a university wants three sensors dropped into a geyser vent. It erupts on a steady cycle, so each drop has to fit in the quiet spell, and the steam column will hurt a helicopter caught in it. A spa company pays more to have the vent capped instead, for its new pipeline
const yvOf=()=>CAR&&CAR.yv||null;
const YV_MIN=1000,YV_MAX=2500,YV_CYC=50,YV_ERUPT=10,YV_POS=4,YV_LO=5,YV_HI=12,YV_V=2,YV_HOLD=3,YV_N=3,YV_COL=8,YV_COLH=40,YV_DMG=4,YV_LIMIT=900;
function yvMake(){const tw=towns();for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(YV_MIN,YV_MAX),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
    if(Math.abs(x)>MAPR*.9||Math.abs(z)>MAPR*.9||terrH(x,z)<WATER+3)continue;if(tw.some(o=>Math.hypot(o.x-x,o.z-z)<500))continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,x,z,own:FACS.includes(own)?own:null,st:'offer',t:0,c:rnd(0,YV_CYC-YV_ERUPT),hold:0,n:0,lock:0,hit:0,cap:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
const yvErupt=J=>J.c>=YV_CYC-YV_ERUPT;
function yvStart(){if(yvOf())return null;const J=yvMake();if(!J)return null;CAR.yv=J;radio('ops','ops.yv_call',{town:siteName(J.town)});yvMarks();saveCareer();return J}
function yvTake(){const J=yvOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.yv_take',{n:YV_N,q:YV_CYC-YV_ERUPT,e:YV_ERUPT});yvEnts();yvMarks();saveCareer();return'ok'}
function yvMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.yv2);const J=yvOf();if(!J)return;if(J.st==='offer'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.yv_town',yv2:1});return}G.marks.push({x:J.x,z:J.z,k:'mark.yv_vent',yv2:1})}
function yvEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='yvvent');const J=yvOf();if(!J||J.st!=='on')return;G.ents.push({k:'yvvent',x:J.x,y:terrH(J.x,J.z),z:J.z})}
function yvCapDeal(){const J=yvOf();if(!J||J.st!=='on'||J.cap)return'no';J.cap=1;J.hold=0;radio('ops','ops.yv_deal',{cr:nf(J.per*6)});saveCareer();return'ok'}
function yvDone(){const J=yvOf();if(!J)return;if(J.cap){const cr=J.per*6;money(cr);deed('greed',1);deed('ruth',1);if(J.own)addRep(J.own,-3,true);radio('ops','ops.yv_capped',{cr:nf(cr)});logE('log.yv_capped',{cr:nf(cr)});yvEnd('capped');return}
  let cr=J.per*5;if(!J.hit)cr+=J.per;money(cr);addXP(14);deed('honor',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.yv_done',{cr:nf(cr)});logE('log.yv_done',{cr:nf(cr)});yvEnd('studied')}
function yvEnd(how){const J=yvOf();if(!J)return;if(how==='late')radio('ops','ops.yv_late');CAR.yvN=(CAR.yvN||0)+1;CAR.yvK=CAR.yvK||{studied:0,late:0,capped:0};if(CAR.yvK[how]!=null)CAR.yvK[how]++;CAR.yv=null;if(G)G.ents=G.ents.filter(e=>e.k!=='yvvent');yvMarks();saveCareer()}
function updGeyser(dt){const J=yvOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='yvvent'))yvEnts();if(!G.marks.some(k=>k.yv2))yvMarks();J.t+=dt;
  if(J.t>YV_LIMIT){if(J.own)addRep(J.own,-1,true);yvEnd('late');return}const was=yvErupt(J);J.c=(J.c+dt)%YV_CYC;const er=yvErupt(J);if(er&&!was){J.lock=0;J.hold=0}
  const h=HL,g=terrH(J.x,J.z);if(er&&h&&Math.hypot(h.x-J.x,h.z-J.z)<3000)for(let i=0;i<Math.min(40,dt*60);i++)emit(J.x+rnd(-2,2),g+1,J.z+rnd(-2,2),rnd(-2,2),rnd(18,28),rnd(-2,2),2.5,2,7,.95,.96,.98,.5,0,-1);
  if(!h||h.kind!=='heli'||!h.alive||h.onGround){J.hold=0;return}const d=Math.hypot(h.x-J.x,h.z-J.z),agl=h.y-g,v=Math.hypot(h.vx||0,h.vy||0,h.vz||0);
  if(er){J.hold=0;if(d<YV_COL&&agl<YV_COLH){hurt(h,YV_DMG*dt,'steam');J.hit=1;G.prompt={k:'ui.yv_steam',v:{},age:0}}return}
  if(J.lock){if(d<300)G.prompt={k:'ui.yv_wait',v:{s:Math.ceil(YV_CYC-YV_ERUPT-J.c)},age:0};return}
  if(d<YV_POS&&agl>=YV_LO&&agl<=YV_HI&&v<YV_V){J.hold+=dt;G.prompt={k:'ui.yv_drop',v:{s:Math.max(0,Math.ceil(YV_HOLD-J.hold))},age:0};
    if(J.hold>=YV_HOLD){J.hold=0;if(J.cap){yvDone();return}J.n++;J.lock=1;radio('pilot','pilot.yv_drop',{n:YV_N-J.n});if(J.n>=YV_N){yvDone();return}}}
  else{J.hold=0;if(d<400)G.prompt={k:'ui.yv_line',v:{lo:YV_LO,hi:YV_HI,s:Math.ceil(YV_CYC-YV_ERUPT-J.c)},age:0}}}
function yvDay(){const J=yvOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.yv=null;yvMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)yvStart()}
function yvHTML(){const J=yvOf();if(!J&&!CAR.yvN)return'';const K=CAR.yvK||{studied:0,late:0,capped:0};let s=`<div class="item"><b>${th('yv.title')}</b>`+(CAR.yvN?` ${chip(th('yv.n',{a:K.studied,b:K.late,c:K.capped}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('yv.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('yv.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('yv.take'),()=>{yvTake();renderUI()},{k:'yvtake'})+'</div>';
  s+=`<p>${th(J.cap?'yv.cap':'yv.on',{a:J.n,n:YV_N,s:Math.max(0,Math.ceil(YV_LIMIT-J.t))})}</p>`;return J.cap?s+'</div>':s+B(th('yv.deal',{cr:nf(J.per*6)}),()=>{yvCapDeal();renderUI()},{k:'yvdeal'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+yvHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='yvvent')return d2(e,s);drawMesh(MESH.drum,model(e.x,e.y-.6,e.z,0,0,0,2.6,.5,2.6),[.55,.5,.42])}}
