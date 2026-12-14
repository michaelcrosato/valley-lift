// ---------------------------------------------------------------- the turbine blade: a town is raising a wind turbine on a ridge and needs its last blade flown up on the hook and held steady at the hub while the crew bolts it on. Gusts on the ridge make the hold hard. A rival outfit would pay to see the blade dropped
const tbOf=()=>CAR&&CAR.tb||null;
const TB_HUB=40,TB_HANG=12,TB_NEAR=8,TB_VERT=5,TB_HOLD=8,TB_FAST=40,TB_SWING=3,TB_LIMIT=1200;
function tbMake(){const tw=towns();for(let k=0;k<20;k++){const T=pick(tw);if(!T)continue;let best=null;for(let i=0;i<10;i++){const a=rnd(0,TAU),r=rnd(1500,3000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
    if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;const g=terrH(x,z);if(g<=WATER+5)continue;if(!best||g>best.g)best={x,z,g}}
  if(best)return{town:T.id,x:best.x,z:best.z,g:best.g,st:'offer',t:0,held:0,sw:0,hold:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function tbStart(){if(tbOf())return null;const J=tbMake();if(!J)return null;CAR.tb=J;radio('ops','ops.tb_call',{town:siteName(J.town)});tbMarks();saveCareer();return J}
function tbTake(){const J=tbOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.tb_take',{town:siteName(J.town)});tbEnts();tbMarks();saveCareer();return'ok'}
function tbMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.tb2);const J=tbOf();if(!J)return;const T=SITE[J.town];
  if(J.st==='offer'||!J.held){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.tb_yard',tb2:1})}if(J.st==='on')G.marks.push({x:J.x,z:J.z,k:'mark.tb_tower',tb2:1})}
function tbEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='tbtower'&&e.k!=='tbblade');const J=tbOf();if(!J||J.st!=='on')return;G.ents.push({k:'tbtower',x:J.x,y:J.g,z:J.z});if(J.held)G.ents.push({k:'tbblade',x:J.x,y:J.g,z:J.z})}
const tbOwner=J=>{const f=SITE[J.town]&&SITE[J.town].own;return FACS.includes(f)?f:null};
function tbLoad(){const J=tbOf();if(!J||J.st!=='on'||J.held)return'no';J.held=1;J.sw=0;J.hold=0;radio('pilot','pilot.tb_load');tbEnts();tbMarks();saveCareer();return'ok'}
function tbDone(){const J=tbOf();if(!J)return'no';const cr=J.per*5,f=tbOwner(J);money(cr);addXP(24);deed('honor',1);if(f)addRep(f,2,true);radio('ops','ops.tb_done',{cr:nf(cr)});logE('log.tb_done',{cr:nf(cr),town:siteName(J.town)});tbEnd('fitted');return'ok'}
function tbDrop(){const J=tbOf();if(!J||!J.held)return'no';const cr=J.per*6,f=tbOwner(J);money(cr);deed('ruth',1);if(f)addRep(f,-3,true);radio('ops','ops.tb_drop',{cr:nf(cr)});logE('log.tb_drop',{cr:nf(cr)});tbEnd('dropped');return'ok'}
function tbEnd(how){const J=tbOf();if(!J)return;if(how==='lost'){radio('pilot','pilot.tb_lost');const f=tbOwner(J);if(f)addRep(f,-2,true)}if(how==='late')radio('ops','ops.tb_late');
  CAR.tbN=(CAR.tbN||0)+1;CAR.tbK=CAR.tbK||{fitted:0,lost:0,dropped:0};if(CAR.tbK[how]!=null)CAR.tbK[how]++;CAR.tb=null;if(G)G.ents=G.ents.filter(e=>e.k!=='tbtower'&&e.k!=='tbblade');tbMarks();saveCareer()}
function tbAction(h){const J=tbOf();if(!J||J.st!=='on'||J.held||!h||h.kind!=='heli')return null;if(atTown(h,J.town))return{k:'act.tb_load',v:{},fn:()=>tbLoad()};return null}
function updTurbine(dt){const J=tbOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='tbtower'))tbEnts();if(!G.marks.some(k=>k.tb2))tbMarks();J.t+=dt;if(J.t>=TB_LIMIT){tbEnd('late');return}
  const h=HL;if(!J.held||!h||h.kind!=='heli'||!h.alive)return;const b=G.ents.find(e=>e.k==='tbblade');if(b){b.x=h.x;b.z=h.z;b.y=h.onGround?terrH(h.x,h.z):h.y-TB_HANG}if(h.onGround)return;
  const sp=Math.hypot(h.vx,h.vz);J.sw=sp>TB_FAST?J.sw+dt:Math.max(0,J.sw-dt);if(J.sw>TB_SWING){tbEnd('lost');return}
  const d=Math.hypot(h.x-J.x,h.z-J.z);if(d<600){const w=windV(),k=Math.min(1,600/(d+60))*.6;h.vx+=w[0]*k*dt*Math.sin(J.t*1.7);h.vz+=w[1]*k*dt*Math.cos(J.t*1.3)}
  const want=J.g+TB_HUB+TB_HANG,ok=d<TB_NEAR&&Math.abs(h.y-want)<TB_VERT&&sp<3;if(ok)J.hold+=dt;else J.hold=Math.max(0,J.hold-dt*.5);
  if(d<60&&!ok)G.prompt={k:'ui.tb_hub',age:0};if(d<60&&ok)G.prompt={k:'ui.tb_hold',v:{s:Math.max(0,Math.ceil(TB_HOLD-J.hold))},age:0};if(J.hold>=TB_HOLD)tbDone()}
function tbDay(){const J=tbOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.tb=null;tbMarks();saveCareer()}return}if(CAR.day>8&&Math.random()<.04)tbStart()}
function tbHTML(){const J=tbOf();if(!J&&!CAR.tbN)return'';const K=CAR.tbK||{fitted:0,lost:0,dropped:0};let s=`<div class="item"><b>${th('tb.title')}</b>`+(CAR.tbN?` ${chip(th('tb.n',{a:K.fitted,b:K.lost,c:K.dropped}),'#c8e0c8')}`:'');
  if(!J)return s+`<p>${th('tb.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('tb.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('tb.take'),()=>{tbTake();renderUI()},{k:'tbtake'})+'</div>';
  const left=Math.max(0,Math.round(TB_LIMIT-J.t));return s+`<p>${th(J.held?'tb.held':'tb.on',{town:siteName(J.town),s:left})}</p>`+(J.held?B(th('tb.drop',{cr:nf(J.per*6)}),()=>{tbDrop();renderUI()},{k:'tbdrop'}):'')+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+tbHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='tbtower'){drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,1.6,TB_HUB/9,1.6),[.92,.92,.9]);drawMesh(MESH.crate,model(e.x,e.y+TB_HUB-.5,e.z,0,0,0,3,2.2,6),[.9,.9,.88]);
    for(let i=0;i<2;i++)drawMesh(MESH.crate,model(e.x,e.y+TB_HUB+.6,e.z+3.4,0,0,(i*2+1)*Math.PI/3,1,14,.4),[.95,.95,.95]);return}
  if(e.k==='tbblade'){drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,1,.4,16),[.95,.95,.95]);for(let i=1;i<8;i++)drawMesh(MESH.crate,model(e.x,e.y+i*TB_HANG/8,e.z,0,0,0,.08,.1,.08),[.2,.2,.2]);return}return d2(e,s)}}
