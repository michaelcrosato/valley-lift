// ---------------------------------------------------------------- the rock arch dare: a gambler in town bets you cannot fly through the stone arch on the ridge three times, each pass faster than the last. Clip the stone and you pay the stake and the repair bill
const jzOf=()=>CAR&&CAR.jz||null;
const JZ_HALF=14,JZ_TOP=24,JZ_LOW=3,JZ_PASSES=3,JZ_FAST=20,JZ_HIT=40,JZ_LIMIT=420;
function jzMake(){const tw=towns();for(let k=0;k<80;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(500,1200),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
    const g=terrH(x,z);if(g<WATER+20)continue;const ry=Math.random()*Math.PI,ax=Math.cos(ry),az=Math.sin(ry);if(Math.abs(terrH(x+ax*JZ_HALF,z+az*JZ_HALF)-g)>6||Math.abs(terrH(x-ax*JZ_HALF,z-az*JZ_HALF)-g)>6)continue;
    const own=SITE[T.id]&&SITE[T.id].own;return{town:T.id,x,z,g,ax,az,own:FACS.includes(own)?own:null,st:'offer',t:0,n:0,last:0,side:0,stake:Math.round((60+CAR.pilot.lvl*5)/10)*20,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function jzStart(){if(jzOf())return null;const J=jzMake();if(!J)return null;CAR.jz=J;radio('ops','ops.jz_call',{town:siteName(J.town)});jzMarks();saveCareer();return J}
function jzTake(){const J=jzOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.jz_take',{s:JZ_LIMIT});jzEnts();jzMarks();saveCareer();return'ok'}
function jzMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jz2);const J=jzOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:'mark.jz_arch',jz2:1})}
function jzEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='jzarch');const J=jzOf();if(!J||J.st!=='on')return;G.ents.push({k:'jzarch',x:J.x,y:J.g,z:J.z,ry:Math.atan2(J.az,J.ax)})}
function jzSide(J,h){const nx=-J.az,nz=J.ax;return Math.sign((h.x-J.x)*nx+(h.z-J.z)*nz)}
function jzEnd(how){CAR.jzN=(CAR.jzN||0)+1;CAR.jzK=CAR.jzK||{won:0,clipped:0,quit:0};if(CAR.jzK[how]!=null)CAR.jzK[how]++;CAR.jz=null;if(G)G.ents=G.ents.filter(e=>e.k!=='jzarch');jzMarks();saveCareer()}
function updArch(dt){const J=jzOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.jz2))jzMarks();if(!G.ents.some(e=>e.k==='jzarch'))jzEnts();J.t+=dt;
  if(J.t>JZ_LIMIT){const cr=J.per*2*J.n;if(cr)money(cr);radio('ops','ops.jz_quit',{n:J.n,cr:nf(cr)});logE('log.jz',{n:J.n,cr:nf(cr)});jzEnd('quit');return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const s=jzSide(J,h),along=(h.x-J.x)*J.ax+(h.z-J.z)*J.az,agl=h.y-J.g,near=Math.hypot(h.x-J.x,h.z-J.z);
  if(J.side&&s&&s!==J.side&&near<JZ_HALF*3){const v=Math.hypot(h.vx||0,h.vz||0);
    if(Math.abs(along)<JZ_HALF-3&&agl>JZ_LOW&&agl<JZ_TOP-3){if(v<=J.last){radio('pilot','pilot.jz_slow',{v:Math.round(v),l:Math.round(J.last)})}else{J.n++;J.last=v;deed('dare',1);addXP(2);radio('pilot','pilot.jz_pass',{n:J.n,v:Math.round(v)})}
      if(J.n>=JZ_PASSES){let cr=J.per*2*JZ_PASSES;if(J.last>=JZ_FAST)cr+=J.per*2;money(cr);if(J.own)addRep(J.own,1,true);addXP(5);radio('ops','ops.jz_won',{cr:nf(cr)});logE('log.jz',{n:J.n,cr:nf(cr)});J.side=s;jzEnd('won');return}}
    else if(Math.abs(along)<JZ_HALF+3&&agl<JZ_TOP+3){hurt(h,JZ_HIT,'hard');money(-J.stake);radio('ops','ops.jz_clip',{cr:nf(J.stake)});logE('log.jz_clip',{cr:nf(J.stake)});J.side=s;jzEnd('clipped');return}}
  if(s)J.side=s;if(near<300)G.prompt={k:'ui.jz_arch',v:{n:J.n,of:JZ_PASSES,v:Math.round(J.last),s:Math.max(0,Math.ceil(JZ_LIMIT-J.t))},age:0}}
function jzDay(){const J=jzOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.jz=null;jzMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)jzStart()}
function jzHTML(){const J=jzOf();if(!J&&!CAR.jzN)return'';const K=CAR.jzK||{won:0,clipped:0,quit:0};let s=`<div class="item"><b>${th('jz.title')}</b>`+(CAR.jzN?` ${chip(th('jz.n',{a:K.won,b:K.clipped,c:K.quit}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('jz.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('jz.offer',{town:siteName(J.town),cr:nf(J.per*6),st:nf(J.stake)})}</p>`+B(th('jz.take'),()=>{jzTake();renderUI()},{k:'jztake'})+'</div>';
  return s+`<p>${th('jz.on',{n:J.n,of:JZ_PASSES,m:Math.max(0,Math.ceil((JZ_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jzHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='jzarch')return d2(e,s);const c=Math.cos(e.ry),sn=Math.sin(e.ry),col=[.55,.45,.38];
  drawMesh(MESH.boulder,model(e.x+c*(JZ_HALF+3),e.y+JZ_TOP/2,e.z+sn*(JZ_HALF+3),-e.ry,0,0,3,JZ_TOP/2,4),col);drawMesh(MESH.boulder,model(e.x-c*(JZ_HALF+3),e.y+JZ_TOP/2,e.z-sn*(JZ_HALF+3),-e.ry,0,0,3,JZ_TOP/2,4),col);
  drawMesh(MESH.boulder,model(e.x,e.y+JZ_TOP+2,e.z,-e.ry,0,0,JZ_HALF+6,3,4),col)}}
