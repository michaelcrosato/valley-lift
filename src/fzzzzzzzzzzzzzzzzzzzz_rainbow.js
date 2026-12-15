// ---------------------------------------------------------------- the rainbow falls: a photographer wants the rainbow in the spray of the falls above a town. A rainbow only shows with the sun low behind you, about 42 degrees off the point straight opposite the sun, so where to hover changes as the day goes on. Hold dead still at the right spot so the shutter can work
const jvOf=()=>CAR&&CAR.jv||null;
const JV_TOWN=60,JV_NEAR=60,JV_FAR=250,JV_A=42,JV_TOL=4,JV_V=3,JV_HOLD=5,JV_EL0=.03,JV_EL1=.67,JV_QUICK=300,JV_LIMIT=1500;
function jvMake(){const tw=towns();for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(600,1500),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
    const g=terrH(x,z);if(g<WATER+25)continue;const own=SITE[T.id]&&SITE[T.id].own;return{town:T.id,fx:x,fy:g+18,fz:z,own:FACS.includes(own)?own:null,st:'offer',ph:'board',t:0,bt:0,hold:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function jvStart(){if(jvOf())return null;const J=jvMake();if(!J)return null;CAR.jv=J;radio('ops','ops.jv_call',{town:siteName(J.town)});jvMarks();saveCareer();return J}
function jvTake(){const J=jvOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.jv_take',{town:siteName(J.town)});jvEnts();jvMarks();saveCareer();return'ok'}
function jvMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jv2);const J=jvOf();if(!J)return;const T=SITE[J.town];if(J.st==='on'&&J.ph==='shoot')G.marks.push({x:J.fx,z:J.fz,k:'mark.jv_falls',jv2:1});else if(T)G.marks.push({x:T.x,z:T.z,k:'mark.jv_town',jv2:1})}
function jvEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='jvfalls');const J=jvOf();if(!J||J.st!=='on')return;G.ents.push({k:'jvfalls',x:J.fx,y:J.fy-18,z:J.fz,t:0})}
function jvAngle(h,J){const dx=J.fx-h.x,dy=J.fy-h.y,dz=J.fz-h.z,L=Math.hypot(dx,dy,dz)||1,S=Math.hypot(SUND[0],SUND[1],SUND[2])||1;const c=-(dx*SUND[0]+dy*SUND[1]+dz*SUND[2])/(L*S);return Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI}
function jvBoard(){const J=jvOf();if(!J||J.st!=='on'||J.ph!=='board')return'no';J.ph='shoot';J.bt=J.t;addXP(2);radio('pilot','pilot.jv_board');jvMarks();saveCareer();return'ok'}
function jvHome(){const J=jvOf();if(!J||J.ph!=='home')return'no';let cr=J.per*4;if(J.quick)cr+=J.per;money(cr);deed('honor',1);if(J.own)addRep(J.own,1,true);addXP(8);radio('ops','ops.jv_paid',{cr:nf(cr)});logE('log.jv',{cr:nf(cr)});jvEnd('shot');return'ok'}
function jvAction(h){const J=jvOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;const T=SITE[J.town];if(!T||Math.hypot(h.x-T.x,h.z-T.z)>=JV_TOWN)return null;
  if(J.ph==='board')return{k:'act.jv_board',v:{},fn:()=>jvBoard()};if(J.ph==='home')return{k:'act.jv_home',v:{},fn:()=>jvHome()};return null}
function jvEnd(how){CAR.jvN=(CAR.jvN||0)+1;CAR.jvK=CAR.jvK||{shot:0,lost:0};if(CAR.jvK[how]!=null)CAR.jvK[how]++;CAR.jv=null;if(G)G.ents=G.ents.filter(e=>e.k!=='jvfalls');jvMarks();saveCareer()}
function updRainbow(dt){const J=jvOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.jv2))jvMarks();if(!G.ents.some(e=>e.k==='jvfalls'))jvEnts();J.t+=dt;
  if(J.t>JV_LIMIT){radio('ops','ops.jv_lost');jvEnd('lost');return}const f=G.ents.find(e=>e.k==='jvfalls');if(f&&typeof emit==='function'){f.t-=dt;if(f.t<=0){f.t=.15;emit(J.fx+rnd(-3,3),J.fy+rnd(-8,8),J.fz+rnd(-3,3),rnd(-1,1),rnd(-3,-1),rnd(-1,1),1.5,2,5,.85,.9,.95,.4,2,-2)}}
  if(J.ph!=='shoot')return;const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.fx,h.y-J.fy,h.z-J.fz);if(d>JV_FAR*2){J.hold=0;return}
  const el=SUND[1]/(Math.hypot(SUND[0],SUND[1],SUND[2])||1);if(el<JV_EL0){J.hold=0;G.prompt={k:'ui.jv_dark',v:{},age:0};return}if(el>JV_EL1){J.hold=0;G.prompt={k:'ui.jv_high',v:{},age:0};return}
  const ang=jvAngle(h,J),v=Math.hypot(h.vx||0,h.vy||0,h.vz||0);
  if(d>=JV_NEAR&&d<=JV_FAR&&Math.abs(ang-JV_A)<=JV_TOL&&v<JV_V){J.hold+=dt;G.prompt={k:'ui.jv_shoot',v:{s:Math.max(0,Math.ceil(JV_HOLD-J.hold))},age:0};
    if(J.hold>=JV_HOLD){J.ph='home';J.quick=J.t-J.bt<=JV_QUICK?1:0;addXP(4);radio('pilot','pilot.jv_got',{town:siteName(J.town)});jvMarks();saveCareer()}return}
  J.hold=0;G.prompt={k:'ui.jv_angle',v:{a:Math.round(ang),t:JV_A,d:Math.round(d)},age:0}}
function jvDay(){const J=jvOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.jv=null;jvMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)jvStart()}
function jvHTML(){const J=jvOf();if(!J&&!CAR.jvN)return'';const K=CAR.jvK||{shot:0,lost:0};let s=`<div class="item"><b>${th('jv.title')}</b>`+(CAR.jvN?` ${chip(th('jv.n',{a:K.shot,b:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('jv.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('jv.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('jv.take'),()=>{jvTake();renderUI()},{k:'jvtake'})+'</div>';
  return s+`<p>${th('jv.'+J.ph,{town:siteName(J.town),m:Math.max(0,Math.ceil((JV_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jvHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='jvfalls')return d2(e,s);drawMesh(MESH.boulder,model(e.x,e.y+10,e.z,0,0,0,8,12,6),[.4,.38,.36]);drawMesh(MESH.pad,model(e.x,e.y+18,e.z+2,0,0,0,1.2,1,6),[.8,.88,.95])}}
