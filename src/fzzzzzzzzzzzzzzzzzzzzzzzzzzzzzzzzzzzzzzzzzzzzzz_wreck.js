// ---------------------------------------------------------------- the burning wreck: a helicopter from another outfit calls mayday and goes down in the hills, its position only roughly known. Find the smoke and land beside it. Its crew needs a ride out before the fire takes it, and its cargo hold is full of things worth money. Take the crew, strip the wreck, or both, while the fire still lets you
const xmOf=()=>CAR&&CAR.xm||null;
const XM_NEAR=40,XM_FIRE=420,XM_CREW=2,XM_TOWN=60,XM_SMOKE=.15;
function xmMake(){const tw=towns(),fs=FACS.filter(f=>f!=='relief');for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(2000,5000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85||terrH(x,z)<WATER+5)continue;
    const b=Math.random()*TAU,o=rnd(150,500);return{town:T.id,f:pick(fs),x,z,g:terrH(x,z),ax:x+Math.cos(b)*o,az:z+Math.sin(b)*o,st:'on',crew:'down',strip:0,fire:XM_FIRE,seen:0,sm:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function xmStart(){if(xmOf())return null;const J=xmMake();if(!J)return null;CAR.xm=J;radio('ops','ops.xm_call',{f:facName(J.f),town:siteName(J.town)});xmEnts();xmMarks();saveCareer();return J}
function xmMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.xm2);const J=xmOf();if(!J||J.crew==='aboard')return;if(J.seen)G.marks.push({x:J.x,z:J.z,k:'mark.xm_wreck',xm2:1});else G.marks.push({x:J.ax,z:J.az,k:'mark.xm_area',xm2:1})}
function xmEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='xmwreck'&&e.k!=='xmcrew');const J=xmOf();if(!J)return;G.ents.push({k:'xmwreck',x:J.x,y:J.g,z:J.z,burnt:J.fire<=0});if(J.crew==='down'&&J.fire>0)G.ents.push({k:'xmcrew',x:J.x+9,y:terrH(J.x+9,J.z+4),z:J.z+4})}
function xmBoard(h){const J=xmOf();if(!J||J.crew!=='down'||J.fire<=0)return'no';if(freeSeats(h)<XM_CREW)return'seats';J.crew='aboard';radio('pilot','pilot.xm_crew');xmEnts();xmMarks();saveCareer();return'ok'}
function xmStrip(){const J=xmOf();if(!J||J.strip||J.fire<=0)return'no';J.strip=1;const cr=J.per*3;money(cr);deed('greed',1);if(J.crew==='down')J.watch=1;radio('pilot','pilot.xm_strip',{cr:nf(cr)});logE('log.xm_strip',{cr:nf(cr)});saveCareer();return'ok'}
function xmAction(h){const J=xmOf();if(!J||J.fire<=0||!h||h.kind!=='heli'||!landedOK(h)||Math.hypot(h.x-J.x,h.z-J.z)>XM_NEAR)return null;
  if(J.crew==='down')return{k:'act.xm_crew',v:{},fn:()=>xmBoard(h)};if(!J.strip)return{k:'act.xm_strip',v:{},fn:()=>xmStrip()};return null}
function xmFinish(how){const J=xmOf();if(!J)return;let cr=0;if(how==='saved'){cr=J.per*2;addRep(J.f,J.strip?1:3,true);deed('mercy',1);addXP(5)}else{addRep(J.f,-3,true);if(J.watch)deed('ruth',1);addXP(1)}if(cr)money(cr);
  radio('ops','ops.xm_'+how,{cr:nf(cr),f:facName(J.f)});logE('log.xm',{cr:nf(cr)});CAR.xmN=(CAR.xmN||0)+1;CAR.xmK=CAR.xmK||{saved:0,burned:0};if(CAR.xmK[how]!=null)CAR.xmK[how]++;CAR.xm=null;if(G)G.ents=G.ents.filter(e=>e.k!=='xmwreck'&&e.k!=='xmcrew');xmMarks();saveCareer()}
function updWreck(dt){const J=xmOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.xm2)&&J.crew!=='aboard')xmMarks();if(!G.ents.some(e=>e.k==='xmwreck'))xmEnts();
  if(J.fire>0){J.fire-=dt;J.sm-=dt;if(J.sm<=0){J.sm=XM_SMOKE;emit(J.x+rnd(-2,2),J.g+2,J.z+rnd(-2,2),rnd(-1,1),rnd(5,9),rnd(-1,1),6,3,14,.18,.17,.16,.3,2,0)}
    if(J.fire<=0){radio('pilot','pilot.xm_burn');if(J.crew==='down'){xmFinish('burned');return}xmEnts()}}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.x,h.z-J.z);
  if(!J.seen&&d<700){J.seen=1;radio('pilot','pilot.xm_seen');xmMarks();saveCareer()}
  if(J.crew==='aboard'){let best=null,bd=1e9;for(const T of towns()){const e=Math.hypot(h.x-T.x,h.z-T.z);if(e<bd){bd=e;best=T}}if(best&&bd<XM_TOWN&&landedOK(h)){xmFinish('saved');return}if(best)G.prompt={k:'ui.xm_carry',v:{town:siteName(best.id),d:Math.round(bd)},age:0};return}
  if(J.fire<=0){if(d>800){CAR.xm=null;if(G)G.ents=G.ents.filter(e=>e.k!=='xmwreck'&&e.k!=='xmcrew');xmMarks();saveCareer()}return}
  if(J.seen)G.prompt={k:'ui.xm_go',v:{d:Math.round(d),s:Math.max(0,Math.round(J.fire))},age:0};else G.prompt={k:'ui.xm_find',v:{s:Math.max(0,Math.round(J.fire))},age:0}}
function xmDay(){if(xmOf())return;if(CAR.day>6&&Math.random()<.02)xmStart()}
function xmHTML(){const J=xmOf();if(!J&&!CAR.xmN)return'';const K=CAR.xmK||{saved:0,burned:0};let s=`<div class="item"><b>${th('xm.title')}</b>`+(CAR.xmN?` ${chip(th('xm.n',{a:K.saved,b:K.burned}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('xm.none')}</p></div>`;return s+`<p>${th(J.crew==='aboard'?'xm.carry':J.fire<=0?'xm.burnt':'xm.on',{f:facName(J.f)})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+xmHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='xmwreck'){const M=model(e.x,e.y+.6,e.z,.7,.35,.5,1);drawMesh(MESH.heli,M,e.burnt?[.12,.11,.1]:[.4,.42,.36]);return}if(e.k==='xmcrew'){drawMesh(MESH.soldier,model(e.x,e.y,e.z,0,0,0,1),[.5,.5,.4]);drawMesh(MESH.soldier,model(e.x+1.5,e.y,e.z,1,0,0,1),[.5,.5,.4]);return}return d2(e,s)}}
