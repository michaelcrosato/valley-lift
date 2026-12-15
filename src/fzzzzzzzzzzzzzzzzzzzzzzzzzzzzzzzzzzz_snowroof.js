// ---------------------------------------------------------------- snow load: in a winter storm the snow piles up on the barns and halls round a town faster than anyone can shovel it. Hover over a roof and let the rotor wash blow it clear, but the snow keeps falling on every roof at once, and one of them is the school
const fjOf=()=>CAR&&CAR.fj||null;
const FJ_N=5,FJ_RH=9,FJ_SC=6,FJ_R=10,FJ_LO=6,FJ_HI=16,FJ_V=4,FJ_CLR=.05,FJ_FALL=.0008,FJ_STORM=600;
function fjMake(){const tw=towns();if(!tw.length)return null;for(let k=0;k<40;k++){const T=pick(tw);if(!T)continue;const rs=[];for(let i=0;i<FJ_N*8&&rs.length<FJ_N;i++){const a=Math.random()*TAU,r=rnd(150,400),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
      if(terrH(x,z)<WATER+2||rs.some(q=>Math.hypot(q.x-x,q.z-z)<60))continue;rs.push({x,z,y:terrH(x,z),L:rnd(.4,.7),st:'up',school:0})}if(rs.length<FJ_N)continue;rs[0].school=1;rs[0].L=.75;
    const own=SITE[T.id]&&SITE[T.id].own;return{town:T.id,own:FACS.includes(own)?own:null,st:'on',t:0,rs,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function fjStart(){if(fjOf())return null;const J=fjMake();if(!J)return null;CAR.fj=J;radio('ops','ops.fj_call',{town:siteName(J.town),n:FJ_N});fjEnts();fjMarks();saveCareer();return J}
function fjMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.fj2);const J=fjOf();if(!J)return;for(const r of J.rs)if(r.st==='up')G.marks.push({x:r.x,z:r.z,k:r.school?'mark.fj_school':'mark.fj_roof',fj2:1})}
function fjEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='fjroof');const J=fjOf();if(!J)return;J.rs.forEach((r,i)=>G.ents.push({k:'fjroof',x:r.x,y:r.y,z:r.z,i}))}
function fjFinish(){const J=fjOf();if(!J)return;const up=J.rs.filter(r=>r.st==='up').length,down=FJ_N-up,school=J.rs[0].st==='up';let cr=J.per*up;if(!down)cr+=J.per*2;if(cr)money(cr);if(school)deed('mercy',1);
  if(J.own)addRep(J.own,down?(school?0:-2):2,true);addXP(2+up);radio('ops',down?(school?'ops.fj_some':'ops.fj_school'):'ops.fj_all',{n:up,d:down,cr:nf(cr)});logE('log.fj',{n:up,cr:nf(cr)});fjEnd(down?'some':'all')}
function fjEnd(how){CAR.fjN=(CAR.fjN||0)+1;CAR.fjK=CAR.fjK||{all:0,some:0};if(CAR.fjK[how]!=null)CAR.fjK[how]++;CAR.fj=null;if(G)G.ents=G.ents.filter(e=>e.k!=='fjroof');fjMarks();saveCareer()}
function updSnowRoof(dt){const J=fjOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.fj2)&&J.rs.some(r=>r.st==='up'))fjMarks();if(!G.ents.some(e=>e.k==='fjroof'))fjEnts();J.t+=dt;
  const h=HL,hv=h&&h.kind==='heli'&&h.alive?Math.hypot(h.vx||0,h.vy||0,h.vz||0):99;let on=null;
  for(const r of J.rs){if(r.st!=='up')continue;r.L+=FJ_FALL*dt;if(h&&hv<FJ_V){const d=Math.hypot(h.x-r.x,h.z-r.z),ab=h.y-(r.y+FJ_RH);if(d<FJ_R&&ab>=FJ_LO&&ab<=FJ_HI){r.L=Math.max(0,r.L-FJ_CLR*dt);on=r;
      if(typeof emit==='function'&&r.L>0&&Math.random()<dt*20)emit(r.x+rnd(-5,5),r.y+FJ_RH,r.z+rnd(-5,5),rnd(-6,6),rnd(1,3),rnd(-6,6),1.2,1,3,.95,.95,1,.4,2,.5)}}
    if(r.L>=1){r.st='down';radio('ops',r.school?'ops.fj_down_school':'ops.fj_down');fjMarks()}}
  if(J.t>=FJ_STORM){fjFinish();return}
  if(on){G.prompt={k:'ui.fj_clear',v:{p:Math.round(on.L*100)},age:0};return}if(!h)return;let w=null;for(const r of J.rs)if(r.st==='up'&&(!w||r.L>w.L))w=r;
  if(w&&Math.hypot(h.x-w.x,h.z-w.z)<1500)G.prompt={k:'ui.fj_worst',v:{p:Math.round(w.L*100),s:Math.max(0,Math.ceil(FJ_STORM-J.t))},age:0}}
function fjDay(){if(fjOf())return;if(seasonOf()==='winter'&&CAR.day>6&&Math.random()<.05)fjStart()}
function fjHTML(){const J=fjOf();if(!J&&!CAR.fjN)return'';const K=CAR.fjK||{all:0,some:0};let s=`<div class="item"><b>${th('fj.title')}</b>`+(CAR.fjN?` ${chip(th('fj.n',{a:K.all,b:K.some}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('fj.none')}</p></div>`;const w=Math.max(...J.rs.filter(r=>r.st==='up').map(r=>r.L),0);return s+`<p>${th('fj.on',{town:siteName(J.town),n:J.rs.filter(r=>r.st==='up').length,p:Math.round(w*100),m:Math.max(0,Math.ceil((FJ_STORM-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+fjHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='fjroof')return d2(e,s);const J=fjOf(),r=J&&J.rs[e.i];if(!r)return;const down=r.st==='down';
  drawMesh(MESH.house,model(e.x,e.y,e.z,e.i,0,0,FJ_SC,down?FJ_SC*.35:FJ_SC,FJ_SC),down?[.3,.27,.25]:r.school?[.75,.6,.35]:[.55,.45,.4]);
  if(!down&&r.L>.02)drawMesh(MESH.crate,model(e.x,e.y+FJ_RH-.5,e.z,e.i,0,0,FJ_SC*1.6,Math.min(1.6,r.L*2),FJ_SC*1.6),[.95,.96,1])}}
