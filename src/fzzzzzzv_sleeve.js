// ---------------------------------------------------------------- the target sleeve: an anti-aircraft battery has an inspection and needs a target towed past its guns. Fly five clean runs down the range line at the right height and speed, with the sleeve trailing behind. Slow down and the shells creep up the line to you. A rival officer will pay you to fly the runs too fast, so the battery fails
const gqOf=()=>CAR&&CAR.gq||null;
const GQ_LEN=1200,GQ_END=90,GQ_SIDE=60,GQ_ALT=150,GQ_ALTT=25,GQ_LO=20,GQ_HI=40,GQ_FAST=45,GQ_RUNS=5,GQ_TAIL=120,GQ_LIMIT=1500;
function gqMake(){const tw=towns(),pref=tw.filter(T=>SITE[T.id]&&SITE[T.id].own==='auth');for(let k=0;k<20;k++){const T=pick(pref.length?pref:tw);if(!T)continue;const a=rnd(0,TAU),r=rnd(1500,3000),cx=T.x+Math.cos(a)*r,cz=T.z+Math.sin(a)*r,b=rnd(0,TAU);
    const ax=cx-Math.cos(b)*GQ_LEN/2,az=cz-Math.sin(b)*GQ_LEN/2,bx=cx+Math.cos(b)*GQ_LEN/2,bz=cz+Math.sin(b)*GQ_LEN/2;if([ax,az,bx,bz].some(v=>Math.abs(v)>MAPR*.85))continue;
    const own=SITE[T.id]&&SITE[T.id].own;return{town:T.id,ax,az,bx,bz,gx:cx+Math.cos(b+Math.PI/2)*400,gz:cz+Math.sin(b+Math.PI/2)*400,own:FACS.includes(own)?own:'auth',st:'offer',t:0,n:0,run:0,from:-1,slow:0,fix:false,hit:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function gqStart(){if(gqOf())return null;const J=gqMake();if(!J)return null;CAR.gq=J;radio('ops','ops.gq_call',{town:siteName(J.town)});gqMarks();saveCareer();return J}
function gqTake(){const J=gqOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.gq_take',{n:GQ_RUNS,a:GQ_ALT,lo:GQ_LO,hi:GQ_HI});radio('ops','ops.gq_bribe',{cr:nf(J.per*6)});gqEnts();gqMarks();saveCareer();return'ok'}
function gqFix(){const J=gqOf();if(!J||J.st!=='on'||J.fix)return'no';J.fix=true;radio('pilot','pilot.gq_fix',{v:GQ_FAST});saveCareer();return'ok'}
function gqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.gq2);const J=gqOf();if(!J)return;if(J.st!=='on'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.gq_town',gq2:1});return}
  G.marks.push({x:J.ax,z:J.az,k:'mark.gq_a',gq2:1});G.marks.push({x:J.bx,z:J.bz,k:'mark.gq_b',gq2:1})}
function gqEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='gqbat'&&e.k!=='gqsleeve');const J=gqOf();if(!J||J.st!=='on')return;G.ents.push({k:'gqbat',x:J.gx,y:terrH(J.gx,J.gz),z:J.gz});G.ents.push({k:'gqsleeve',x:J.ax,y:-999,z:J.az,on:0})}
function gqLine(J,x,z){const dx=J.bx-J.ax,dz=J.bz-J.az,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,px=x-J.ax,pz=z-J.az;return{s:px*ux+pz*uz,side:Math.abs(px*uz-pz*ux),ux,uz}}
function gqPass(){const J=gqOf();if(!J||J.st!=='on')return'no';J.n++;J.run=0;radio('pilot','pilot.gq_pass',{n:J.n,m:GQ_RUNS});if(J.n>=GQ_RUNS)return gqDone();saveCareer();return'ok'}
function gqDone(){const J=gqOf();if(!J)return'no';if(J.fix){const cr=J.per*6;money(cr);deed('greed',1);addRep(J.own,-3,true);radio('ops','ops.gq_failed',{cr:nf(cr)});logE('log.gq_failed',{cr:nf(cr)});gqEnd('fixed');return'ok'}
  let cr=J.per*5;if(!J.hit)cr+=J.per;money(cr);addXP(20);deed('dare',1);addRep(J.own,2,true);radio('ops','ops.gq_done',{cr:nf(cr)});logE('log.gq_done',{cr:nf(cr)});gqEnd('passed');return'ok'}
function gqEnd(how){const J=gqOf();if(!J)return;if(how==='late')radio('ops','ops.gq_late');CAR.gqN=(CAR.gqN||0)+1;CAR.gqK=CAR.gqK||{passed:0,fixed:0,late:0};if(CAR.gqK[how]!=null)CAR.gqK[how]++;
  CAR.gq=null;if(G)G.ents=G.ents.filter(e=>e.k!=='gqbat'&&e.k!=='gqsleeve');gqMarks();saveCareer()}
function updSleeve(dt){const J=gqOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='gqbat'))gqEnts();if(!G.marks.some(k=>k.gq2))gqMarks();J.t+=dt;if(J.t>=GQ_LIMIT){gqEnd('late');return}
  const h=HL,sl=G.ents.find(e=>e.k==='gqsleeve');if(sl)sl.on=0;if(!h||h.kind!=='heli'||!h.alive||h.onGround){if(J.run)J.run=0;return}const P=gqLine(J,h.x,h.z),agl=h.y-terrH(h.x,h.z),v=h.vx*P.ux+h.vz*P.uz,sp=Math.abs(v);
  const inC=P.side<=GQ_SIDE&&Math.abs(agl-GQ_ALT)<=GQ_ALTT&&P.s>-GQ_END&&P.s<GQ_LEN+GQ_END;
  if(!J.run){const e=P.s<GQ_END?0:P.s>GQ_LEN-GQ_END?1:-1;if(e>=0&&e!==J.from&&inC&&(e===0?v>5:v<-5)){J.run=1;J.prev=J.from;J.from=e;J.slow=0;radio('pilot','pilot.gq_run',{n:J.n+1})}
    if(P.side<600)G.prompt={k:'ui.gq_line',v:{n:J.n,m:GQ_RUNS,a:Math.round(agl),s:Math.round(sp)},age:0};return}
  if(!inC){J.run=0;J.from=J.prev;radio('pilot','pilot.gq_off');return}
  const tx=h.x-Math.sign(v||1)*P.ux*GQ_TAIL,tz=h.z-Math.sign(v||1)*P.uz*GQ_TAIL;if(sl){sl.on=1;sl.x=tx;sl.z=tz;sl.y=h.y-30;sl.a=Math.atan2(P.ux,P.uz)}
  const lo=J.fix?GQ_FAST:GQ_LO,hi=J.fix?999:GQ_HI;if(Math.random()<dt*3){const cr=sp<GQ_LO?.25:sp<lo?.5:1;emit(tx+rnd(-30,30)*cr,h.y-30+rnd(-20,20),tz+rnd(-30,30)*cr,0,0,0,rnd(2,4),2,8,.15,.14,.13,.5,0,0)}
  if(sp<GQ_LO){J.slow+=dt;if(J.slow>2&&Math.random()<dt*.8){hurt(h,4,'hard');J.hit++;emit(h.x,h.y,h.z,0,0,0,1.5,3,10,.2,.18,.15,.4,0,0);radio('pilot','pilot.gq_hit')}}else J.slow=Math.max(0,J.slow-dt);
  const end=J.from===0?(P.s>GQ_LEN-GQ_END):(P.s<GQ_END);
  G.prompt={k:sp>hi?'ui.gq_fast':sp<lo?'ui.gq_slow':'ui.gq_good',v:{s:Math.round(sp),a:Math.round(agl)},age:0};
  if(end){if(sp>=lo&&sp<=hi)gqPass();else{J.run=0;J.from=J.prev;radio('pilot','pilot.gq_bad')}}}
function gqDay(){const J=gqOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.gq=null;gqMarks();saveCareer()}return}if(CAR.day>8&&Math.random()<.035)gqStart()}
function gqHTML(){const J=gqOf();if(!J&&!CAR.gqN)return'';const K=CAR.gqK||{passed:0,fixed:0,late:0};let s=`<div class="item"><b>${th('gq.title')}</b>`+(CAR.gqN?` ${chip(th('gq.n',{a:K.passed,b:K.fixed,c:K.late}),'#e0d8c0')}`:'');
  if(!J)return s+`<p>${th('gq.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('gq.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('gq.take'),()=>{gqTake();renderUI()},{k:'gqtake'})+'</div>';
  s+=`<p>${th(J.fix?'gq.on_fix':'gq.on',{n:J.n,m:GQ_RUNS,a:GQ_ALT,lo:J.fix?GQ_FAST:GQ_LO,hi:GQ_HI,s:Math.max(0,Math.round(GQ_LIMIT-J.t))})}</p>`;if(J.fix)return s+'</div>';
  return s+B(th('gq.fix',{cr:nf(J.per*6)}),()=>{gqFix();renderUI()},{k:'gqfix'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+gqHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='gqbat'){for(let i=0;i<3;i++){drawMesh(MESH.crate,model(e.x+i*8-8,e.y+.5,e.z,0,0,0,3,1,3),[.3,.34,.24]);drawMesh(MESH.pole,model(e.x+i*8-8,e.y+1,e.z,0,.9,0,.3,.4,.3),[.2,.22,.18])}return}
  if(e.k!=='gqsleeve')return d2(e,s);if(!e.on)return;drawMesh(MESH.ball,model(e.x,e.y,e.z,e.a||0,0,0,1.2,1.2,6),[.95,.45,.15])}}
