// ---------------------------------------------------------------- the gas vent: a new vent has opened in the hills and the town wants to know whether to move out. Hover in the plume at three heights while the geologist takes readings, and get out before the hot gas chokes the engine. A developer building a resort nearby would pay for a report that says all is quiet
const vgOf=()=>CAR&&CAR.vg||null;
const VG_LV=[15,45,90],VG_NEAR=30,VG_TOL=6,VG_HOLD=4,VG_PLUME=40,VG_TOP=120,VG_HURT=1.5,VG_LIMIT=1200;
function vgMake(){const tw=towns();for(let k=0;k<20;k++){const T=pick(tw);if(!T)continue;let best=null;for(let i=0;i<10;i++){const a=rnd(0,TAU),r=rnd(1500,3500),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
    if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;const g=terrH(x,z);if(g<=WATER+10)continue;if(!best||g>best.g)best={x,z,g}}
  if(best)return{town:T.id,x:best.x,z:best.z,g:best.g,st:'offer',t:0,got:[0,0,0],hold:0,hl:-1,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function vgStart(){if(vgOf())return null;const J=vgMake();if(!J)return null;CAR.vg=J;radio('ops','ops.vg_call',{town:siteName(J.town)});vgMarks();saveCareer();return J}
function vgTake(){const J=vgOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.vg_take',{a:VG_LV[0],b:VG_LV[1],c:VG_LV[2]});vgEnts();vgMarks();saveCareer();return'ok'}
const vgDone=J=>J.got.every(x=>x);
function vgMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.vg2);const J=vgOf();if(!J)return;const T=SITE[J.town];if(J.st!=='on'||vgDone(J)){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.vg_town',vg2:1});if(J.st==='on')return}
  G.marks.push({x:J.x,z:J.z,k:'mark.vg_vent',vg2:1})}
function vgEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='vgvent');const J=vgOf();if(!J||J.st!=='on')return;G.ents.push({k:'vgvent',x:J.x,y:J.g,z:J.z})}
function vgRead(i){const J=vgOf();if(!J||J.got[i])return'no';J.got[i]=1;J.hold=0;const n=J.got.filter(x=>x).length;radio('pilot',n<3?'pilot.vg_read':'pilot.vg_all',{n,m:3});
  if(n===1)radio('ops','ops.vg_dev',{cr:nf(J.per*6)});vgMarks();saveCareer();return'ok'}
function vgHand(){const J=vgOf();if(!J||!vgDone(J))return'no';const cr=J.per*4;money(cr);addXP(18);deed('honor',1);addRep('relief',2,true);radio('ops','ops.vg_done',{cr:nf(cr)});logE('log.vg_done',{cr:nf(cr)});vgEnd('warned');return'ok'}
function vgQuiet(){const J=vgOf();if(!J||!vgDone(J))return'no';const cr=J.per*6;money(cr);deed('greed',1);addRep('relief',-3,true);addRep('corv',1,true);radio('ops','ops.vg_quiet',{cr:nf(cr)});logE('log.vg_quiet',{cr:nf(cr)});vgEnd('quiet');return'ok'}
function vgEnd(how){const J=vgOf();if(!J)return;if(how==='late')radio('ops','ops.vg_late');CAR.vgN=(CAR.vgN||0)+1;CAR.vgK=CAR.vgK||{warned:0,quiet:0,late:0};if(CAR.vgK[how]!=null)CAR.vgK[how]++;
  CAR.vg=null;if(G)G.ents=G.ents.filter(e=>e.k!=='vgvent');vgMarks();saveCareer()}
function vgAction(h){const J=vgOf();if(!J||J.st!=='on'||!vgDone(J)||!h||h.kind!=='heli')return null;if(atTown(h,J.town))return{k:'act.vg_hand',v:{},fn:()=>vgHand()};return null}
function updVent(dt){const J=vgOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='vgvent'))vgEnts();if(!G.marks.some(k=>k.vg2))vgMarks();J.t+=dt;if(J.t>=VG_LIMIT){vgEnd('late');return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.x,h.z-J.z);if(d<2500&&Math.random()<dt*20)emit(J.x+rnd(-4,4),J.g+1,J.z+rnd(-4,4),rnd(-.5,.5),rnd(5,9),rnd(-.5,.5),rnd(6,10),2,9,.8,.78,.72,.15,0,0);
  if(d>VG_PLUME*3)return;const agl=h.y-J.g;
  if(d<VG_PLUME&&agl<VG_TOP&&!h.onGround){h.engHP=Math.max(0,h.engHP-dt*VG_HURT);if(h.engHP<=0&&h.eng){h.eng=false;radio('pilot','pilot.vg_choke')}}
  if(vgDone(J))return;let li=-1;VG_LV.forEach((lv,i)=>{if(!J.got[i]&&Math.abs(agl-lv)<=VG_TOL)li=i});const sp=Math.hypot(h.vx,h.vz);
  if(li>=0&&d<VG_NEAR&&sp<3){if(J.hl!==li){J.hl=li;J.hold=0}J.hold+=dt;G.prompt={k:'ui.vg_hold',v:{s:Math.max(0,Math.ceil(VG_HOLD-J.hold)),m:VG_LV[li]},age:0};if(J.hold>=VG_HOLD)vgRead(li)}
  else{J.hold=Math.max(0,J.hold-dt);const left=VG_LV.filter((lv,i)=>!J.got[i]).join(', ');G.prompt={k:'ui.vg_near',v:{h:left},age:0}}}
function vgDay(){const J=vgOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.vg=null;vgMarks();saveCareer()}return}if(CAR.day>9&&Math.random()<.03)vgStart()}
function vgHTML(){const J=vgOf();if(!J&&!CAR.vgN)return'';const K=CAR.vgK||{warned:0,quiet:0,late:0};let s=`<div class="item"><b>${th('vg.title')}</b>`+(CAR.vgN?` ${chip(th('vg.n',{a:K.warned,b:K.quiet,c:K.late}),'#d8e0c0')}`:'');
  if(!J)return s+`<p>${th('vg.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('vg.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('vg.take'),()=>{vgTake();renderUI()},{k:'vgtake'})+'</div>';
  const n=J.got.filter(x=>x).length;s+=`<p>${th('vg.on',{n,m:3,town:siteName(J.town),s:Math.max(0,Math.round(VG_LIMIT-J.t))})}</p>`;if(!vgDone(J))return s+'</div>';
  return s+B(th('vg.quiet',{cr:nf(J.per*6)}),()=>{vgQuiet();renderUI()},{k:'vgquiet'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+vgHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='vgvent')return d2(e,s);drawMesh(MESH.crate,model(e.x,e.y-.6,e.z,0,0,0,9,1,9),[.25,.22,.2]);drawMesh(MESH.crate,model(e.x,e.y-.3,e.z,.7,0,0,4,1,4),[.55,.5,.2])}}
