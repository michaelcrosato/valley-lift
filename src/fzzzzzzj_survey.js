// ---------------------------------------------------------------- the road survey: two towns want a new road, and the engineers' instrument in your door needs a straight, steady run between them, low and level, to map the ground. A landowner would pay to have the line bent over their farm
const svOf=()=>CAR&&CAR.sv||null;
const SV_AGL=60,SV_AGLW=30,SV_LAT=80,SV_END=100,SV_LIMIT=1200,SV_SAMP=.5;
function svMake(){const tw=towns();for(let k=0;k<30;k++){const A=pick(tw),B=pick(tw);if(!A||!B||A.id===B.id)continue;const d=Math.hypot(B.x-A.x,B.z-A.z);if(d<1500||d>4000)continue;
    const mx=(A.x+B.x)/2,mz=(A.z+B.z)/2,nx=-(B.z-A.z)/d,nz=(B.x-A.x)/d,o=rnd(300,500)*(Math.random()<.5?-1:1);
    return{a:A.id,b:B.id,fx:mx+nx*o,fz:mz+nz*o,st:'offer',t:0,run:0,n:0,err:0,acc:0,bribe:0,farm:0,per:Math.round((50+CAR.pilot.lvl*5)/10)*10}}return null}
function svStart(){if(svOf())return null;const J=svMake();if(!J)return null;CAR.sv=J;radio('ops','ops.sv_call',{a:siteName(J.a),b:siteName(J.b)});svMarks();saveCareer();return J}
function svTake(){const J=svOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.sv_take',{a:siteName(J.a),b:siteName(J.b)});svMarks();saveCareer();return'ok'}
function svMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.sv2);const J=svOf();if(!J)return;const A=SITE[J.a],B=SITE[J.b];if(A)G.marks.push({x:A.x,z:A.z,k:'mark.sv_a',sv2:1});if(B)G.marks.push({x:B.x,z:B.z,k:'mark.sv_b',sv2:1});
  if(J.bribe&&!J.farm)G.marks.push({x:J.fx,z:J.fz,k:'mark.sv_farm',sv2:1})}
const svOwner=J=>{const f=SITE[J.a]&&SITE[J.a].own;return FACS.includes(f)?f:null};
function svLat(J,x,z){const A=SITE[J.a],B=SITE[J.b],d=Math.hypot(B.x-A.x,B.z-A.z);return((x-A.x)*(B.z-A.z)-(z-A.z)*(B.x-A.x))/d}
function svBribe(){const J=svOf();if(!J||J.st!=='on'||J.bribe||J.run)return'no';J.bribe=1;radio('ops','ops.sv_bribe');svMarks();saveCareer();return'ok'}
function svBreak(why){const J=svOf();if(!J)return;J.run=0;J.n=0;J.err=0;J.farm=0;G.prompt={k:why,age:0};radio('pilot','pilot.sv_break');svMarks()}
function svFinish(){const J=svOf();if(!J)return'no';const sc=clamp(1-J.err/Math.max(1,J.n),0,1);let cr,how;const f=svOwner(J);
  if(J.bribe&&J.farm){cr=J.per*5;deed('greed',1);if(f)addRep(f,-2,true);how='bent';radio('ops','ops.sv_bent',{cr:nf(cr)})}
  else{cr=Math.round(J.per*(1+sc*3));addXP(10+Math.round(sc*15));if(sc>=.75){deed('honor',1);if(f)addRep(f,1,true)}how=sc>=.75?'clean':'rough';radio('ops','ops.sv_done',{pc:Math.round(sc*100),cr:nf(cr)})}
  money(cr);logE('log.sv_done',{a:siteName(J.a),b:siteName(J.b),cr:nf(cr)});svEnd(how);return'ok'}
function svEnd(how){const J=svOf();if(!J)return;if(how==='late')radio('ops','ops.sv_late');CAR.svN=(CAR.svN||0)+1;CAR.svK=CAR.svK||{clean:0,rough:0,bent:0};if(CAR.svK[how]!=null)CAR.svK[how]++;CAR.sv=null;svMarks();saveCareer()}
function updSurvey(dt){const J=svOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.sv2))svMarks();J.t+=dt;if(J.t>=SV_LIMIT){svEnd('late');return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive||h.onGround)return;const A=SITE[J.a],B=SITE[J.b];if(!A||!B)return;const agl=h.y-terrH(h.x,h.z);
  if(!J.run){if(Math.hypot(h.x-A.x,h.z-A.z)<SV_END&&Math.abs(agl-SV_AGL)<SV_AGLW){J.run=1;J.n=0;J.err=0;J.acc=0;J.farm=0;radio('pilot','pilot.sv_go')}return}
  if(Math.hypot(h.x-B.x,h.z-B.z)<SV_END){svFinish();return}
  if(J.bribe&&!J.farm&&Math.hypot(h.x-J.fx,h.z-J.fz)<SV_LAT){J.farm=1;radio('pilot','pilot.sv_farm');svMarks()}
  const lat=Math.abs(svLat(J,h.x,h.z));if(!J.bribe&&lat>SV_LAT){svBreak('ui.sv_off');return}if(Math.abs(agl-SV_AGL)>SV_AGLW){svBreak('ui.sv_height');return}
  J.acc+=dt;if(J.acc>=SV_SAMP){J.acc=0;J.n++;J.err+=(J.bribe?0:lat/SV_LAT*.5)+Math.abs(agl-SV_AGL)/SV_AGLW*.5}G.prompt={k:'ui.sv_run',v:{m:Math.round(agl)},age:0}}
function svDay(){const J=svOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.sv=null;svMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.04)svStart()}
function svHTML(){const J=svOf();if(!J&&!CAR.svN)return'';const K=CAR.svK||{clean:0,rough:0,bent:0};let s=`<div class="item"><b>${th('sv.title')}</b>`+(CAR.svN?` ${chip(th('sv.n',{a:K.clean,b:K.rough,c:K.bent}),'#c8d8e8')}`:'');
  if(!J)return s+`<p>${th('sv.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('sv.offer',{a:siteName(J.a),b:siteName(J.b),cr:nf(J.per*4)})}</p>`+B(th('sv.take'),()=>{svTake();renderUI()},{k:'svtake'})+'</div>';
  return s+`<p>${th(J.bribe?'sv.bent':'sv.on',{a:siteName(J.a),b:siteName(J.b),s:Math.max(0,Math.round(SV_LIMIT-J.t))})}</p>`+(!J.bribe&&!J.run?B(th('sv.bribe',{cr:nf(J.per*5)}),()=>{svBribe();renderUI()},{k:'svbribe'}):'')+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+svHTML()}
