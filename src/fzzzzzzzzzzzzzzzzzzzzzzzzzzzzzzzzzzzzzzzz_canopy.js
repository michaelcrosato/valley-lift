// ---------------------------------------------------------------- the canopy raft: a university team wants a net platform set on the crowns of the tallest trees in an old forest, so they can study what lives up there. Load it in town and lower it onto the treetops on the line, slow and true. Come down hard or off the mark and the branches tear it
const jfOf=()=>CAR&&CAR.jf||null;
const JF_TREE=25,JF_LINE=10,JF_R=8,JF_VY=1.5,JF_SOFT=.3,JF_HS=2,JF_TRIES=2,JF_TOWN=60,JF_LIMIT=1200;
function jfMake(){const tw=towns();for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(1500,3500),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85||terrH(x,z)<WATER+5)continue;
    const own=SITE[T.id]&&SITE[T.id].own;return{town:T.id,own:FACS.includes(own)?own:null,x,z,g:terrH(x,z),st:'offer',ph:'load',t:0,tries:JF_TRIES,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function jfStart(){if(jfOf())return null;const J=jfMake();if(!J)return null;CAR.jf=J;radio('ops','ops.jf_call',{town:siteName(J.town)});jfMarks();saveCareer();return J}
function jfTake(){const J=jfOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.jf_take');jfEnts();jfMarks();saveCareer();return'ok'}
function jfMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jf2);const J=jfOf();if(!J)return;const T=SITE[J.town];if(J.st!=='on'||J.ph==='load'){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.jf_load',jf2:1})}else G.marks.push({x:J.x,z:J.z,k:'mark.jf_crown',jf2:1})}
function jfEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='jfgrove'&&e.k!=='jfraft');const J=jfOf();if(!J||J.st!=='on')return;G.ents.push({k:'jfgrove',x:J.x,y:J.g,z:J.z});if(J.ph==='carry'||J.ph==='set')G.ents.push({k:'jfraft',x:J.x,y:J.g+JF_TREE,z:J.z})}
function jfLoad(){const J=jfOf();if(!J||J.ph!=='load')return'no';J.ph='carry';radio('pilot','pilot.jf_loaded',{n:J.tries});jfEnts();jfMarks();saveCareer();return'ok'}
function jfAction(h){const J=jfOf();if(!J||J.st!=='on'||J.ph!=='load'||!h||h.kind!=='heli'||!landedOK(h))return null;const T=SITE[J.town];if(T&&Math.hypot(h.x-T.x,h.z-T.z)<JF_TOWN)return{k:'act.jf_load',v:{},fn:()=>jfLoad()};return null}
function jfFinish(how,vy){const J=jfOf();if(!J)return;let cr=0;if(how==='set'){cr=Math.round(J.per*4*(1-Math.min(1,vy/JF_VY)*.5)/10)*10;if(vy<=JF_SOFT)cr+=J.per;deed('honor',1);if(J.own)addRep(J.own,1,true);addXP(5)}else addXP(1);if(cr)money(cr);
  radio('ops','ops.jf_'+how,{cr:nf(cr)});logE('log.jf',{cr:nf(cr)});jfEnd(how)}
function jfEnd(how){CAR.jfN=(CAR.jfN||0)+1;CAR.jfK=CAR.jfK||{set:0,torn:0};if(CAR.jfK[how]!=null)CAR.jfK[how]++;CAR.jf=null;if(G)G.ents=G.ents.filter(e=>e.k!=='jfgrove'&&e.k!=='jfraft');jfMarks();saveCareer()}
function updCanopy(dt){const J=jfOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.jf2))jfMarks();if(!G.ents.some(e=>e.k==='jfgrove'))jfEnts();J.t+=dt;if(J.t>JF_LIMIT){jfFinish('torn',0);return}
  if(J.ph!=='carry')return;const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const ry=h.y-JF_LINE,top=J.g+JF_TREE,d=Math.hypot(h.x-J.x,h.z-J.z),vy=Math.abs(h.vy||0),hs=Math.hypot(h.vx||0,h.vz||0);
  const e=G.ents.find(e=>e.k==='jfraft');if(e){e.x=h.x;e.y=ry;e.z=h.z}
  if(d<60&&ry<=top+.2&&ry>top-6){if(d<JF_R&&vy<JF_VY&&hs<JF_HS){if(e){e.x=J.x;e.y=top;e.z=J.z}J.ph='set';jfFinish('set',vy);return}
    J.tries--;radio('pilot','pilot.jf_tear',{n:J.tries});if(J.tries<=0){jfFinish('torn',0);return}J.ph='load';jfEnts();jfMarks();saveCareer();return}
  if(d<80)G.prompt={k:'ui.jf_lower',v:{h:Math.round(ry-top),v:vy.toFixed(1),d:Math.round(d)},age:0};else G.prompt={k:'ui.jf_carry',v:{d:Math.round(d)},age:0}}
function jfDay(){const J=jfOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.jf=null;jfMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)jfStart()}
function jfHTML(){const J=jfOf();if(!J&&!CAR.jfN)return'';const K=CAR.jfK||{set:0,torn:0};let s=`<div class="item"><b>${th('jf.title')}</b>`+(CAR.jfN?` ${chip(th('jf.n',{a:K.set,b:K.torn}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('jf.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('jf.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('jf.take'),()=>{jfTake();renderUI()},{k:'jftake'})+'</div>';
  return s+`<p>${th('jf.'+J.ph,{town:siteName(J.town),n:J.tries})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jfHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='jfgrove'){const sc=JF_TREE/10.4;drawMesh(MESH.tree,model(e.x,e.y,e.z,0,0,0,sc),[.2,.4,.2]);for(let i=0;i<5;i++){const a=i*1.3,r=16+i*3;drawMesh(MESH.tree,model(e.x+Math.cos(a)*r,terrH(e.x+Math.cos(a)*r,e.z+Math.sin(a)*r),e.z+Math.sin(a)*r,a,0,0,sc*.8),[.22,.38,.2])}return}
  if(e.k==='jfraft'){drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,6,.08,6),[.85,.55,.2]);if(HL&&jfOf()&&jfOf().ph==='carry')drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,.5,Math.max(.1,(HL.y-e.y)/9),.5),[.15,.15,.15]);return}return d2(e,s)}}
