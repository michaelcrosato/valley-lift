// ---------------------------------------------------------------- the logjam: after the rain, a pile of logs has jammed against a bridge and the river is backing up behind it. Pull the three key logs out on the long line before the bridge gives way. Dump each one downstream, or haul it to the town sawmill for extra pay, which takes longer
const qkOf=()=>CAR&&CAR.qk||null;
const QK_N=3,QK_R=3,QK_LO=18,QK_HI=28,QK_V=1.5,QK_HOOK=5,QK_DOWN=150,QK_DR=25,QK_DH=45,QK_REL=2,QK_MILL=80,QK_LIMIT=600,QK_QUICK=400,QK_ROPE=15;
function qkMake(){const tw=towns();for(let k=0;k<80;k++){const T=pick(tw);if(!T)continue;const z0=T.z+rnd(-800,800),dir=Math.random()<.5?1:-1;if(Math.abs(z0)>MAPR*.85||Math.abs(z0+dir*QK_DOWN)>MAPR*.85)continue;
    if(!zqWet(z0)||!zqWet(z0+dir*QK_DOWN)||!zqWet(z0-dir*20))continue;const bx=riverX(z0);if(Math.hypot(bx-T.x,z0-T.z)>1500)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,z0,dir,bx,logs:[-9,0,9].map(o=>({x:bx+o,z:z0-dir*8,s:0})),own:FACS.includes(own)?own:null,st:'offer',t:0,hold:0,cur:-1,sold:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
const qkDown=J=>{const z=J.z0+J.dir*QK_DOWN;return[riverX(z),z]};
function qkStart(){if(qkOf())return null;const J=qkMake();if(!J)return null;CAR.qk=J;radio('ops','ops.qk_call',{town:siteName(J.town)});qkMarks();saveCareer();return J}
function qkTake(){const J=qkOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.qk_take',{m:Math.round(QK_LIMIT/60),town:siteName(J.town)});qkEnts();qkMarks();saveCareer();return'ok'}
function qkMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.qk2);const J=qkOf();if(!J)return;if(J.st==='offer'){G.marks.push({x:J.bx,z:J.z0,k:'mark.qk_offer',qk2:1});return}
  if(J.cur<0){for(const l of J.logs)if(l.s===0)G.marks.push({x:l.x,z:l.z,k:'mark.qk_log',qk2:1});return}const D=qkDown(J),T=SITE[J.town];G.marks.push({x:D[0],z:D[1],k:'mark.qk_dump',qk2:1});if(T)G.marks.push({x:T.x,z:T.z,k:'mark.qk_mill',qk2:1})}
function qkEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='qklog'&&e.k!=='qkbridge');const J=qkOf();if(!J||J.st!=='on')return;G.ents.push({k:'qkbridge',x:J.bx,y:WATER,z:J.z0});
  J.logs.forEach((l,i)=>{if(l.s<2)G.ents.push({k:'qklog',i,x:l.x,y:WATER,z:l.z})})}
function qkDone(how){const J=qkOf();if(!J)return;let cr=J.sold*J.per*2;if(how==='saved'){cr+=J.per*5;if(J.t<QK_QUICK)cr+=J.per;deed('honor',1);if(J.own)addRep(J.own,2,true);addXP(12)}else{if(J.own)addRep(J.own,-2,true)}
  if(cr)money(cr);radio('ops',how==='saved'?'ops.qk_saved':'ops.qk_fell',{cr:nf(cr)});logE('log.qk',{cr:nf(cr),n:J.sold});qkEnd(how)}
function qkEnd(how){CAR.qkN=(CAR.qkN||0)+1;CAR.qkK=CAR.qkK||{saved:0,fell:0};if(CAR.qkK[how]!=null)CAR.qkK[how]++;CAR.qk=null;if(G)G.ents=G.ents.filter(e=>e.k!=='qklog'&&e.k!=='qkbridge');qkMarks();saveCareer()}
function qkClear(J,mill){J.logs[J.cur].s=2;J.cur=-1;J.hold=0;if(mill){J.sold++;addXP(2)}addXP(3);const left=J.logs.filter(l=>l.s===0).length;
  radio('pilot',mill?'pilot.qk_mill':'pilot.qk_dump',{left});qkEnts();qkMarks();saveCareer();if(!left)qkDone('saved')}
function updJam(dt){const J=qkOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.qk2))qkMarks();if(!G.ents.some(e=>e.k==='qkbridge'))qkEnts();J.t+=dt;
  if(J.t>QK_LIMIT){qkDone('fell');return}const h=HL;if(!h||h.kind!=='heli'||!h.alive||h.onGround){J.hold=0;return}const v=Math.hypot(h.vx||0,h.vy||0,h.vz||0),agl=h.y-Math.max(WATER,terrH(h.x,h.z));
  if(J.cur<0){let best=-1,bd=1e9;J.logs.forEach((l,i)=>{if(l.s!==0)return;const d=Math.hypot(h.x-l.x,h.z-l.z);if(d<bd){bd=d;best=i}});if(best<0||bd>60){J.hold=0;return}
    if(bd<QK_R&&agl>=QK_LO&&agl<=QK_HI&&v<QK_V){J.hold+=dt;G.prompt={k:'ui.qk_hook',v:{s:Math.max(0,Math.ceil(QK_HOOK-J.hold))},age:0};if(J.hold>=QK_HOOK){J.cur=best;J.logs[best].s=1;J.hold=0;radio('pilot','pilot.qk_hooked');qkMarks();saveCareer()}return}
    J.hold=0;G.prompt={k:'ui.qk_over',v:{lo:QK_LO,hi:QK_HI},age:0};return}
  const lg=G.ents.find(e=>e.k==='qklog'&&e.i===J.cur);if(lg){lg.x=h.x;lg.y=h.y-QK_ROPE;lg.z=h.z}
  const D=qkDown(J),T=SITE[J.town],dd=Math.hypot(h.x-D[0],h.z-D[1]),dm=T?Math.hypot(h.x-T.x,h.z-T.z):1e9,still=v<3&&agl<QK_DH;
  if((dd<QK_DR||dm<QK_MILL)&&still){J.hold+=dt;G.prompt={k:'ui.qk_rel',v:{s:Math.max(0,Math.ceil(QK_REL-J.hold))},age:0};if(J.hold>=QK_REL)qkClear(J,dm<QK_MILL&&dd>=QK_DR);return}J.hold=0}
function qkDay(){const J=qkOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.qk=null;qkMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)qkStart()}
function qkHTML(){const J=qkOf();if(!J&&!CAR.qkN)return'';const K=CAR.qkK||{saved:0,fell:0};let s=`<div class="item"><b>${th('qk.title')}</b>`+(CAR.qkN?` ${chip(th('qk.n',{a:K.saved,b:K.fell}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('qk.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('qk.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('qk.take'),()=>{qkTake();renderUI()},{k:'qktake'})+'</div>';
  return s+`<p>${th('qk.on',{n:J.logs.filter(l=>l.s===2).length,of:QK_N,m:Math.max(0,Math.ceil((QK_LIMIT-J.t)/60)),town:siteName(J.town),cr:nf(J.per*2)})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+qkHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='qkbridge'){drawMesh(MESH.crate,model(e.x,e.y+3,e.z,0,0,0,40,.6,4),[.45,.42,.4]);for(const o of[-12,0,12])drawMesh(MESH.pole,model(e.x+o,e.y-2,e.z,0,0,0,8,.6,8),[.4,.38,.36]);return}
  if(e.k!=='qklog')return d2(e,s);drawMesh(MESH.pole,model(e.x-5,e.y+.4,e.z,0,0,Math.PI/2,5,1.1,5),[.42,.3,.18])}}
