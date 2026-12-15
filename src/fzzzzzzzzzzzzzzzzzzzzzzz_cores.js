// ---------------------------------------------------------------- the ice cores: a research camp on a high peak has drilled ice cores and they must reach the cold store at a far town before they melt. Warm air down low and the afternoon sun soften them, so fly high and fly early. A rival lab nearer the peak offers more for them
const qcOf=()=>CAR&&CAR.qc||null;
const QC_CAMP=25,QC_TOWN=60,QC_ALT=600,QC_RATE=.25,QC_LIMIT=1200;
function qcMake(){const tw=towns();if(tw.length<3)return null;let best=null,bh=-1e9;for(let k=0;k<400;k++){const x=rnd(-MAPR*.8,MAPR*.8),z=rnd(-MAPR*.8,MAPR*.8),g=terrH(x,z);if(g>bh){bh=g;best={x,z}}}if(!best||bh<WATER+60)return null;
  const by=tw.map(U=>({U,d:Math.hypot(U.x-best.x,U.z-best.z)})).sort((a,b)=>a.d-b.d);const rival=by[0].U,lab=by[by.length-1].U;if(rival.id===lab.id)return null;const own=SITE[lab.id]&&SITE[lab.id].own,rown=SITE[rival.id]&&SITE[rival.id].own;
  return{x:best.x,z:best.z,lab:lab.id,rival:rival.id,own:FACS.includes(own)?own:null,rown:FACS.includes(rown)?rown:null,st:'offer',ph:'camp',t:0,melt:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}
function qcStart(){if(qcOf())return null;const J=qcMake();if(!J)return null;CAR.qc=J;radio('ops','ops.qc_call',{town:siteName(J.lab)});qcMarks();saveCareer();return J}
function qcTake(){const J=qcOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.qc_take',{town:siteName(J.lab)});qcEnts();qcMarks();saveCareer();return'ok'}
function qcMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.qc2);const J=qcOf();if(!J)return;if(J.st==='on'&&J.ph==='carry'){const L=SITE[J.lab],R=SITE[J.rival];if(L)G.marks.push({x:L.x,z:L.z,k:'mark.qc_lab',qc2:1});if(R)G.marks.push({x:R.x,z:R.z,k:'mark.qc_rival',qc2:1})}
  else G.marks.push({x:J.x,z:J.z,k:'mark.qc_camp',qc2:1})}
function qcEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='qccamp');const J=qcOf();if(!J||J.st!=='on')return;G.ents.push({k:'qccamp',x:J.x,y:terrH(J.x,J.z),z:J.z})}
function qcWarm(h){const alt=h.y-WATER,el=Math.max(0,SUND[1]/(Math.hypot(SUND[0],SUND[1],SUND[2])||1));return Math.max(0,(QC_ALT-alt)/QC_ALT)*QC_RATE*(1+el)}
function qcLoad(){const J=qcOf();if(!J||J.ph!=='camp')return'no';J.ph='carry';addXP(2);radio('pilot','pilot.qc_load');qcMarks();saveCareer();return'ok'}
function qcLab(){const J=qcOf();if(!J||J.ph!=='carry')return'no';const k=1-J.melt/100;let cr=Math.round(J.per*6*k/10)*10;if(J.melt<25)cr+=J.per;money(cr);deed('honor',1);if(J.own)addRep(J.own,1,true);addXP(4+Math.round(4*k));radio('ops','ops.qc_lab',{p:Math.round(J.melt),cr:nf(cr)});logE('log.qc_lab',{cr:nf(cr)});qcEnd('lab');return'ok'}
function qcRival(){const J=qcOf();if(!J||J.ph!=='carry')return'no';const cr=Math.round(J.per*8*(1-J.melt/100)/10)*10;money(cr);deed('greed',1);if(J.own)addRep(J.own,-2,true);if(J.rown)addRep(J.rown,1,true);addXP(3);radio('ops','ops.qc_rival',{cr:nf(cr),town:siteName(J.rival)});logE('log.qc_rival',{cr:nf(cr)});qcEnd('rival');return'ok'}
function qcAction(h){const J=qcOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;if(J.ph==='camp'){if(Math.hypot(h.x-J.x,h.z-J.z)<QC_CAMP)return{k:'act.qc_load',v:{},fn:()=>qcLoad()};return null}
  const L=SITE[J.lab],R=SITE[J.rival];if(L&&Math.hypot(h.x-L.x,h.z-L.z)<QC_TOWN)return{k:'act.qc_lab',v:{},fn:()=>qcLab()};if(R&&Math.hypot(h.x-R.x,h.z-R.z)<QC_TOWN)return{k:'act.qc_rival',v:{},fn:()=>qcRival()};return null}
function qcEnd(how){CAR.qcN=(CAR.qcN||0)+1;CAR.qcK=CAR.qcK||{lab:0,rival:0,melted:0,lost:0};if(CAR.qcK[how]!=null)CAR.qcK[how]++;CAR.qc=null;if(G)G.ents=G.ents.filter(e=>e.k!=='qccamp');qcMarks();saveCareer()}
function updCores(dt){const J=qcOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.qc2))qcMarks();if(!G.ents.some(e=>e.k==='qccamp'))qcEnts();J.t+=dt;
  if(J.t>QC_LIMIT){radio('ops','ops.qc_lost');qcEnd('lost');return}if(J.ph!=='carry')return;const h=HL;if(!h||h.kind!=='heli')return;const r=qcWarm(h);J.melt=Math.min(100,J.melt+r*dt);
  if(J.melt>=100){if(J.own)addRep(J.own,-1,true);radio('ops','ops.qc_melted');qcEnd('melted');return}G.prompt={k:r>QC_RATE*.5?'ui.qc_warm':'ui.qc_cold',v:{p:Math.round(J.melt)},age:0}}
function qcDay(){const J=qcOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.qc=null;qcMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)qcStart()}
function qcHTML(){const J=qcOf();if(!J&&!CAR.qcN)return'';const K=CAR.qcK||{lab:0,rival:0,melted:0,lost:0};let s=`<div class="item"><b>${th('qc.title')}</b>`+(CAR.qcN?` ${chip(th('qc.n',{a:K.lab,b:K.rival,c:K.melted+K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('qc.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('qc.offer',{town:siteName(J.lab),cr:nf(J.per*6)})}</p>`+B(th('qc.take'),()=>{qcTake();renderUI()},{k:'qctake'})+'</div>';
  return s+`<p>${th('qc.'+J.ph,{town:siteName(J.lab),rival:siteName(J.rival),p:Math.round(J.melt),m:Math.max(0,Math.ceil((QC_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+qcHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='qccamp')return d2(e,s);drawMesh(MESH.tent,model(e.x,e.y,e.z,0,0,0,1,1,1),[.85,.4,.2]);drawMesh(MESH.drum,model(e.x+5,e.y,e.z+3,0,0,0,1,1.4,1),[.7,.8,.9])}}
