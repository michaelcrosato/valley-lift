// ---------------------------------------------------------------- the steeplejack: a church spire needs its weathervane fixed and there is no ladder that tall. Hold the aircraft dead still over the tip while the steeplejack climbs down the line, come back when the work is done, and hold again to lift them off. A rival builder pays you to leave them up there overnight
const sjOf=()=>CAR&&CAR.sj||null;
const SJ_H=32,SJ_R=4,SJ_LO=8,SJ_HI=18,SJ_HOLD=6,SJ_WORK=120,SJ_WAIT=300,SJ_QUICK=60;
function sjMake(){const tw=towns();for(let k=0;k<50;k++){const T=pick(tw);if(!T)continue;const a=rnd(0,TAU),r=rnd(60,140),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r,g=terrH(x,z);if(g<=WATER+1&&k<40)continue;
    const own=SITE[T.id]&&SITE[T.id].own;return{town:T.id,x,z,g,top:g+SJ_H,own:FACS.includes(own)?own:null,st:'offer',ph:'drop',hold:0,w:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function sjStart(){if(sjOf())return null;const J=sjMake();if(!J)return null;CAR.sj=J;radio('ops','ops.sj_call',{town:siteName(J.town)});sjMarks();saveCareer();return J}
function sjTake(){const J=sjOf();if(!J||J.st!=='offer')return'no';J.st='on';J.ph='drop';J.hold=0;radio('ops','ops.sj_take',{r:SJ_R,lo:SJ_LO,hi:SJ_HI,s:SJ_HOLD});sjEnts();sjMarks();saveCareer();return'ok'}
function sjMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.sj2);const J=sjOf();if(!J)return;if(J.st==='offer'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.sj_town',sj2:1});return}G.marks.push({x:J.x,z:J.z,k:'mark.sj_spire',sj2:1})}
function sjEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='sjspire');const J=sjOf();if(!J||J.st==='offer')return;G.ents.push({k:'sjspire',x:J.x,y:J.g,z:J.z})}
function sjStrand(){const J=sjOf();if(!J||J.st!=='on'||J.ph==='drop')return'no';const cr=J.per*6;money(cr);deed('greed',1);deed('ruth',1);if(J.own)addRep(J.own,-3,true);radio('ops','ops.sj_stranded',{cr:nf(cr)});logE('log.sj_stranded',{cr:nf(cr)});sjEnd('stranded');return'ok'}
function sjDone(){const J=sjOf();if(!J)return;let cr=J.per*5;if(J.w<SJ_QUICK)cr+=J.per;money(cr);addXP(16);deed('honor',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.sj_done',{cr:nf(cr)});logE('log.sj_done',{cr:nf(cr)});sjEnd('done')}
function sjLate(){const J=sjOf();if(!J)return;const cr=J.per*2;money(cr);if(J.own)addRep(J.own,-1,true);radio('ops','ops.sj_late',{cr:nf(cr)});sjEnd('late')}
function sjEnd(how){const J=sjOf();if(!J)return;CAR.sjN=(CAR.sjN||0)+1;CAR.sjK=CAR.sjK||{done:0,late:0,stranded:0};if(CAR.sjK[how]!=null)CAR.sjK[how]++;CAR.sj=null;if(G)G.ents=G.ents.filter(e=>e.k!=='sjspire');sjMarks();saveCareer()}
function updSpire(dt){const J=sjOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='sjspire'))sjEnts();if(!G.marks.some(k=>k.sj2))sjMarks();const h=HL;
  if(J.ph==='work'){J.w+=dt;if(J.w>=SJ_WORK){J.ph='pick';J.w=0;J.hold=0;radio('ops','ops.sj_ready',{s:SJ_WAIT})}return}
  if(J.ph==='pick'){J.w+=dt;if(J.w>SJ_WAIT){sjLate();return}}
  const near=h&&h.kind==='heli'&&h.alive&&!h.onGround,dh=near?Math.hypot(h.x-J.x,h.z-J.z):1e9,dy=near?h.y-J.top:-1;
  if(dh<=SJ_R&&dy>=SJ_LO&&dy<=SJ_HI){J.hold+=dt;G.prompt={k:J.ph==='drop'?'ui.sj_lower':'ui.sj_lift',v:{s:Math.max(0,Math.ceil(SJ_HOLD-J.hold))},age:0};
    if(J.hold>=SJ_HOLD){if(J.ph==='drop'){J.ph='work';J.w=0;J.hold=0;radio('ops','ops.sj_on',{s:SJ_WORK});saveCareer()}else sjDone()}}
  else{J.hold=0;if(h&&dh<300)G.prompt={k:'ui.sj_line',v:{r:SJ_R,lo:SJ_LO,hi:SJ_HI},age:0}}}
function sjDay(){const J=sjOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.sj=null;sjMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)sjStart()}
function sjHTML(){const J=sjOf();if(!J&&!CAR.sjN)return'';const K=CAR.sjK||{done:0,late:0,stranded:0};let s=`<div class="item"><b>${th('sj.title')}</b>`+(CAR.sjN?` ${chip(th('sj.n',{a:K.done,b:K.late,c:K.stranded}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('sj.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('sj.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('sj.take'),()=>{sjTake();renderUI()},{k:'sjtake'})+'</div>';
  if(J.ph==='drop')return s+`<p>${th('sj.drop',{r:SJ_R,lo:SJ_LO,hi:SJ_HI})}</p></div>`;
  s+=`<p>${J.ph==='work'?th('sj.work',{s:Math.max(0,Math.ceil(SJ_WORK-J.w))}):th('sj.pick',{s:Math.max(0,Math.ceil(SJ_WAIT-J.w))})}</p>`;return s+B(th('sj.strand',{cr:nf(J.per*6)}),()=>{sjStrand();renderUI()},{k:'sjstrand'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+sjHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='sjspire')return d2(e,s);const J=sjOf();drawMesh(MESH.house,model(e.x,e.y,e.z,0,0,0,1,1.3,1.6),[.82,.8,.74]);
  drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,2.2,SJ_H/9,2.2),[.35,.3,.28]);drawMesh(MESH.crate,model(e.x,e.y+SJ_H,e.z,.6,0,0,1.2,.1,.15),[.75,.6,.2]);
  if(J&&J.st==='on'&&J.ph!=='drop')drawMesh(MESH.soldier,model(e.x+.6,e.y+SJ_H-2.2,e.z,0,0,0,1,1,1),[.9,.5,.1])}}
