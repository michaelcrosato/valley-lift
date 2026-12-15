// ---------------------------------------------------------------- the old minefield: a farmer can't plough a field near town because an old war left mines under it. The relief office hangs a metal finder on a short line under your helicopter. Sweep low over the field, follow the tone as it rises, and hover over each mine until a marker flag drops. Never set down in the field
const jnOf=()=>CAR&&CAR.jn||null;
const JN_W=100,JN_D=60,JN_N=6,JN_AGL=15,JN_R=4,JN_HOLD=2,JN_HS=2,JN_HEAR=40,JN_BLAST=3,JN_LIMIT=900;
function jnMake(){const tw=towns();for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(500,1200),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
    let ok=true;for(const [px,pz] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,0]])if(terrH(x+px*JN_W,z+pz*JN_D)<WATER+3)ok=false;if(!ok)continue;
    const mines=[];for(let i=0;i<JN_N;i++)mines.push({x:x+rnd(-JN_W+8,JN_W-8),z:z+rnd(-JN_D+8,JN_D-8),f:0,b:0});return{town:T.id,x,z,mines,st:'offer',hold:0,t:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function jnStart(){if(jnOf())return null;const J=jnMake();if(!J)return null;CAR.jn=J;radio('ops','ops.jn_call',{town:siteName(J.town)});jnMarks();saveCareer();return J}
function jnTake(){const J=jnOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.jn_take',{n:JN_N});jnEnts();jnMarks();saveCareer();return'ok'}
function jnMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jn2);const J=jnOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:'mark.jn_field',jn2:1})}
function jnEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='jncorner'&&e.k!=='jnflag');const J=jnOf();if(!J||J.st!=='on')return;for(const [px,pz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const x=J.x+px*JN_W,z=J.z+pz*JN_D;G.ents.push({k:'jncorner',x,y:terrH(x,z),z})}
  for(const m of J.mines)if(m.f)G.ents.push({k:'jnflag',x:m.x,y:terrH(m.x,m.z),z:m.z})}
const jnIn=(J,x,z,pad)=>Math.abs(x-J.x)<JN_W+pad&&Math.abs(z-J.z)<JN_D+pad;
function jnFinish(how){const J=jnOf();if(!J)return;const n=J.mines.filter(m=>m.f).length;let cr=Math.round(J.per*.6*n/10)*10;if(n===JN_N){cr+=J.per*2;deed('honor',1)}addRep('relief',n===JN_N?2:1,true);addXP(1+n);if(cr)money(cr);
  radio('ops','ops.jn_'+how,{cr:nf(cr),n,m:JN_N});logE('log.jn',{cr:nf(cr)});CAR.jnN=(CAR.jnN||0)+1;CAR.jnF=(CAR.jnF||0)+n;CAR.jn=null;if(G)G.ents=G.ents.filter(e=>e.k!=='jncorner'&&e.k!=='jnflag');jnMarks();saveCareer()}
function updMinefield(dt){const J=jnOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.jn2))jnMarks();if(!G.ents.some(e=>e.k==='jncorner'))jnEnts();J.t+=dt;if(J.t>JN_LIMIT){jnFinish('time');return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;if(!jnIn(J,h.x,h.z,40))return;const live=J.mines.filter(m=>!m.f&&!m.b);
  if(h.onGround&&jnIn(J,h.x,h.z,0)){for(const m of live)if(Math.hypot(h.x-m.x,h.z-m.z)<JN_BLAST){m.b=1;hurt(h,25,'hard');emit(m.x,terrH(m.x,m.z)+1,m.z,0,8,0,2,4,12,.3,.25,.2,.3,2,0);radio('pilot','pilot.jn_blast');break}}
  if(!J.mines.some(m=>!m.f&&!m.b)){jnFinish('done');return}
  let near=null,dm=1e9;for(const m of J.mines)if(!m.f&&!m.b){const d=Math.hypot(h.x-m.x,h.z-m.z);if(d<dm){dm=d;near=m}}const agl=h.agl==null?h.y-terrH(h.x,h.z):h.agl;
  if(agl>JN_AGL){G.prompt={k:'ui.jn_high',v:{a:Math.round(agl),m:JN_AGL},age:0};J.hold=0;return}
  if(near&&dm<JN_R&&Math.hypot(h.vx||0,h.vz||0)<JN_HS){J.hold+=dt;if(J.hold>=JN_HOLD){near.f=1;J.hold=0;radio('pilot','pilot.jn_mark',{n:J.mines.filter(m=>m.f).length,m:JN_N});jnEnts();saveCareer();if(!J.mines.some(m=>!m.f&&!m.b)){jnFinish('done');return}}}else J.hold=0;
  const sig=Math.max(0,1-dm/JN_HEAR);G.prompt={k:'ui.jn_sweep',v:{p:Math.round(sig*100),n:J.mines.filter(m=>m.f).length,m:JN_N},age:0}}
function jnDay(){const J=jnOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.jn=null;jnMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)jnStart()}
function jnHTML(){const J=jnOf();if(!J&&!CAR.jnN)return'';let s=`<div class="item"><b>${th('jn.title')}</b>`+(CAR.jnN?` ${chip(th('jn.n',{a:CAR.jnN,b:CAR.jnF||0}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('jn.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('jn.offer',{town:siteName(J.town),cr:nf(Math.round(J.per*.6*JN_N/10)*10+J.per*2)})}</p>`+B(th('jn.take'),()=>{jnTake();renderUI()},{k:'jntake'})+'</div>';
  return s+`<p>${th('jn.on',{town:siteName(J.town),n:J.mines.filter(m=>m.f).length,m:JN_N})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jnHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='jncorner'){drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,1,.25,1),[.9,.75,.1]);return}if(e.k==='jnflag'){drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,.6,.15,.6),[.9,.9,.9]);drawMesh(MESH.crate,model(e.x+.4,e.y+1,e.z,0,0,0,.6,.4,.04),[.9,.15,.1]);return}return d2(e,s)}}
