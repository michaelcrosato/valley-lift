// ---------------------------------------------------------------- the paraglider in the tree: a paraglider pilot has flown into a tall pine on a ridge and hangs from the branches. Winch them out from above without letting your rotor wash snap the branch, then fly them to the nearest town. Their expensive wing is still up there too: bring it back, or sell it at the market
const kqOf=()=>CAR&&CAR.kq||null;
const KQ_TOP=22,KQ_R=3.5,KQ_LO=8,KQ_HI=16,KQ_WASH=6,KQ_WR=10,KQ_SNAP=2,KQ_V=1.5,KQ_HOLD=10,KQ_WING=8,KQ_LAND=20,KQ_TOWN=80,KQ_LIMIT=1200,KQ_QUICK=400;
function kqMake(){const tw=towns();for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(1000,3000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
    if(Math.abs(x)>MAPR*.88||Math.abs(z)>MAPR*.88||terrH(x,z)<WATER+5)continue;const H=jwNear(x,z);if(!H)continue;let M=null,md=1e9;for(const o of tw){if(o.id===H.id)continue;const dd=Math.hypot(o.x-H.x,o.z-H.z);if(dd<md){md=dd;M=o}}if(!M)continue;const own=SITE[H.id]&&SITE[H.id].own;
    return{town:H.id,mkt:M.id,x,z,own:FACS.includes(own)?own:null,st:'offer',ph:'tree',wing:0,t:0,hold:0,low:0,fell:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
const kqTop=J=>terrH(J.x,J.z)+KQ_TOP;
function kqStart(){if(kqOf())return null;const J=kqMake();if(!J)return null;CAR.kq=J;radio('ops','ops.kq_call',{town:siteName(J.town)});kqMarks();saveCareer();return J}
function kqTake(){const J=kqOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.kq_take',{lo:KQ_LO,hi:KQ_HI});kqEnts();kqMarks();saveCareer();return'ok'}
function kqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.kq2);const J=kqOf();if(!J)return;const T=SITE[J.town];
  if(J.st==='offer'||J.ph!=='carry'||J.wing===0)G.marks.push({x:J.x,z:J.z,k:J.st==='offer'?'mark.kq_offer':J.ph==='carry'?'mark.kq_wing':'mark.kq_tree',kq2:1});if(J.st==='on'&&J.ph==='carry'&&T)G.marks.push({x:T.x,z:T.z,k:'mark.kq_town',kq2:1});const M=SITE[J.mkt];if(J.st==='on'&&J.wing===1&&M)G.marks.push({x:M.x,z:M.z,k:'mark.kq_mkt',kq2:1})}
function kqEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='kqtree');const J=kqOf();if(!J||J.st!=='on')return;G.ents.push({k:'kqtree',x:J.x,y:terrH(J.x,J.z),z:J.z})}
function kqAboard(how){const J=kqOf();if(!J)return;J.ph='carry';J.hold=0;J.low=0;addXP(6);radio('pilot',how==='ground'?'pilot.kq_load':'pilot.kq_winch',{town:siteName(J.town)});kqMarks();saveCareer()}
function kqLoad(){const J=kqOf();if(!J||J.ph!=='ground')return'no';kqAboard('ground');return'ok'}
function kqSell(){const J=kqOf();if(!J||J.wing!==1)return'no';const cr=J.per*4;J.wing=2;money(cr);deed('greed',1);if(J.own)addRep(J.own,-2,true);radio('ops','ops.kq_sold',{cr:nf(cr)});logE('log.kq_sold',{cr:nf(cr)});kqMarks();saveCareer();return'ok'}
function kqPay(){const J=kqOf();if(!J||J.ph!=='carry')return'no';let cr=J.per*5;if(J.t<KQ_QUICK&&!J.fell)cr+=J.per;
  if(J.wing===1){cr+=J.per*2;deed('honor',1);if(J.own)addRep(J.own,2,true)}else if(J.wing!==2&&J.own)addRep(J.own,1,true);
  deed('mercy',1);addXP(12);money(cr);radio('ops',J.wing===1?'ops.kq_wing':'ops.kq_done',{cr:nf(cr)});logE('log.kq',{cr:nf(cr)});kqEnd(J.wing===1?'wing':J.wing===2?'sold':'pilot');return'ok'}
function kqAction(h){const J=kqOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;
  if(J.ph==='ground')return Math.hypot(h.x-J.x,h.z-J.z)<KQ_LAND?{k:'act.kq_load',v:{},fn:()=>kqLoad()}:null;
  if(J.ph!=='carry')return null;const T=SITE[J.town],M=SITE[J.mkt];if(J.wing===1&&M&&Math.hypot(h.x-M.x,h.z-M.z)<KQ_TOWN)return{k:'act.kq_sell',v:{},fn:()=>kqSell()};
  if(!T||Math.hypot(h.x-T.x,h.z-T.z)>KQ_TOWN)return null;return{k:J.wing===1?'act.kq_return':'act.kq_drop',v:{},fn:()=>kqPay()}}
function kqEnd(how){CAR.kqN=(CAR.kqN||0)+1;CAR.kqK=CAR.kqK||{pilot:0,wing:0,sold:0,lost:0};if(CAR.kqK[how]!=null)CAR.kqK[how]++;CAR.kq=null;if(G)G.ents=G.ents.filter(e=>e.k!=='kqtree');kqMarks();saveCareer()}
function updGlider(dt){const J=kqOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.kq2))kqMarks();if(!G.ents.some(e=>e.k==='kqtree'))kqEnts();J.t+=dt;
  if(J.t>KQ_LIMIT&&J.ph!=='carry'){if(J.own)addRep(J.own,-1,true);radio('ops','ops.kq_lost');kqEnd('lost');return}
  if(J.ph==='ground'||(J.ph==='carry'&&J.wing!==0))return;const h=HL;if(!h||h.kind!=='heli'||!h.alive||h.onGround){J.hold=0;return}
  const d=Math.hypot(h.x-J.x,h.z-J.z),up=h.y-kqTop(J),v=Math.hypot(h.vx||0,h.vy||0,h.vz||0);if(d>80){J.hold=0;J.low=0;return}
  if(d<KQ_WR&&up<KQ_WASH&&up>-KQ_TOP){J.low+=dt;J.hold=0;G.prompt={k:'ui.kq_wash',v:{},age:0};
    if(J.low>=KQ_SNAP){J.low=0;if(J.ph==='tree'){J.ph='ground';J.fell=1;radio('pilot','pilot.kq_fell');kqMarks()}else{J.wing=-1;radio('pilot','pilot.kq_torn');kqMarks()}saveCareer()}return}
  J.low=Math.max(0,J.low-dt);const need=J.ph==='tree'?KQ_HOLD:KQ_WING;
  if(d<KQ_R&&up>=KQ_LO&&up<=KQ_HI&&v<KQ_V){J.hold+=dt;G.prompt={k:J.ph==='tree'?'ui.kq_winch':'ui.kq_wing',v:{s:Math.max(0,Math.ceil(need-J.hold))},age:0};
    if(J.hold>=need){if(J.ph==='tree')kqAboard('tree');else{J.wing=1;J.hold=0;addXP(3);radio('pilot','pilot.kq_wing');kqMarks();saveCareer()}}return}
  J.hold=0;G.prompt={k:'ui.kq_over',v:{lo:KQ_LO,hi:KQ_HI},age:0}}
function kqDay(){const J=kqOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.kq=null;kqMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)kqStart()}
function kqHTML(){const J=kqOf();if(!J&&!CAR.kqN)return'';const K=CAR.kqK||{pilot:0,wing:0,sold:0,lost:0};let s=`<div class="item"><b>${th('kq.title')}</b>`+(CAR.kqN?` ${chip(th('kq.n',{a:K.pilot,b:K.wing,c:K.sold,d:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('kq.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('kq.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('kq.take'),()=>{kqTake();renderUI()},{k:'kqtake'})+'</div>';
  return s+`<p>${th(J.ph==='carry'&&J.wing===1?'kq.wingon':'kq.'+J.ph,{town:siteName(J.town),mkt:siteName(J.mkt),cr:nf(J.per*4)})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+kqHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='kqtree')return d2(e,s);const J=kqOf();drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,6,2.45,6),[.35,.25,.15]);
  for(let i=0;i<4;i++)drawMesh(MESH.ball,model(e.x,e.y+8+i*3.5,e.z,0,0,0,4.5-i,2.2,4.5-i),[.12,.3,.15]);
  if(J&&J.wing===0)drawMesh(MESH.crate,model(e.x,e.y+KQ_TOP+.3,e.z,0,.4,.15,6,.15,1.6),[.95,.5,.1]);
  if(J&&J.ph==='tree')drawMesh(MESH.ball,model(e.x+1.5,e.y+KQ_TOP-6,e.z,0,0,0,.35,.6,.35),[.2,.35,.8]);else if(J&&J.ph==='ground')drawMesh(MESH.ball,model(e.x+3,e.y+.3,e.z,0,0,0,.6,.3,.35),[.2,.35,.8])}}
