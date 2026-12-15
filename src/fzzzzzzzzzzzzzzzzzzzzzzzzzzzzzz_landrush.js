// ---------------------------------------------------------------- the land rush: the land office opens a mining claim on the far hills, first stake wins. A prospector hires you to get them there ahead of a rival outfit's helicopter, which lifts off the moment you do
const jbOf=()=>CAR&&CAR.jb||null;
const JB_TOWN=60,JB_STAKE=30,JB_RV=28,JB_MARGIN=30,JB_LIMIT=900;
function jbMake(){const tw=towns();if(tw.length<2)return null;for(let k=0;k<80;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(1500,2500),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
    if(terrH(x,z)<WATER+10)continue;let R=null,rb=1e9;for(const U of tw){if(U.id===T.id)continue;const d=Math.abs(Math.hypot(U.x-x,U.z-z)-r*1.05);if(d<rb){rb=d;R=U}}if(!R)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,rival:R.id,x,z,rx:R.x,rz:R.z,ry:terrH(R.x,R.z)+5,own:FACS.includes(own)?own:null,st:'offer',ph:'board',t:0,rt:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function jbStart(){if(jbOf())return null;const J=jbMake();if(!J)return null;CAR.jb=J;radio('ops','ops.jb_call',{town:siteName(J.town)});jbMarks();saveCareer();return J}
function jbTake(){const J=jbOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.jb_take',{town:siteName(J.town),rival:siteName(J.rival)});jbMarks();saveCareer();return'ok'}
function jbMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jb2);const J=jbOf();if(!J)return;if(J.st==='on'&&J.ph==='race'){G.marks.push({x:J.x,z:J.z,k:'mark.jb_claim',jb2:1});G.marks.push({x:J.rx,z:J.rz,k:'mark.jb_rival',jb2:1})}
  else{const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.jb_office',jb2:1})}}
function jbEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='jbrival');const J=jbOf();if(!J||J.st!=='on'||J.ph!=='race')return;G.ents.push({k:'jbrival',x:J.rx,y:J.ry,z:J.rz,ry:0})}
function jbBoard(){const J=jbOf();if(!J||J.ph!=='board')return'no';J.ph='race';J.rt=0;addXP(1);radio('pilot','pilot.jb_board');jbEnts();jbMarks();saveCareer();return'ok'}
function jbStake(){const J=jbOf();if(!J||J.ph!=='race')return'no';const left=Math.hypot(J.x-J.rx,J.z-J.rz)/JB_RV;let cr=J.per*5;if(left>=JB_MARGIN)cr+=J.per;money(cr);deed('dare',1);if(J.own)addRep(J.own,1,true);addXP(6);radio('ops','ops.jb_won',{s:Math.round(left),cr:nf(cr)});logE('log.jb',{cr:nf(cr)});jbEnd('won');return'ok'}
function jbAction(h){const J=jbOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;if(J.ph==='board'){const T=SITE[J.town];if(T&&Math.hypot(h.x-T.x,h.z-T.z)<JB_TOWN)return{k:'act.jb_board',v:{},fn:()=>jbBoard()};return null}
  if(J.ph==='race'&&Math.hypot(h.x-J.x,h.z-J.z)<JB_STAKE)return{k:'act.jb_stake',v:{},fn:()=>jbStake()};return null}
function jbEnd(how){CAR.jbN=(CAR.jbN||0)+1;CAR.jbK=CAR.jbK||{won:0,beaten:0,lost:0};if(CAR.jbK[how]!=null)CAR.jbK[how]++;CAR.jb=null;if(G)G.ents=G.ents.filter(e=>e.k!=='jbrival');jbMarks();saveCareer()}
function updLandRush(dt){const J=jbOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.jb2))jbMarks();if(J.ph==='race'&&!G.ents.some(e=>e.k==='jbrival'))jbEnts();J.t+=dt;
  if(J.t>JB_LIMIT){radio('ops','ops.jb_lost');jbEnd('lost');return}if(J.ph!=='race')return;J.rt+=dt;
  const dx=J.x-J.rx,dz=J.z-J.rz,d=Math.hypot(dx,dz),s=JB_RV*dt;if(d<=s){const cr=J.per;money(cr);addXP(2);radio('ops','ops.jb_beaten',{cr:nf(cr)});logE('log.jb',{cr:nf(cr)});jbEnd('beaten');return}
  J.rx+=dx/d*s;J.rz+=dz/d*s;const want=Math.max(terrH(J.rx,J.rz),WATER)+(d<200?Math.max(5,d*.4):80);J.ry+=(want-J.ry)*Math.min(1,dt);
  const e=G.ents.find(e=>e.k==='jbrival');if(e){e.x=J.rx;e.y=J.ry;e.z=J.rz;e.ry=Math.atan2(dz,dx)}const mk=G.marks.find(k=>k.k==='mark.jb_rival');if(mk){mk.x=J.rx;mk.z=J.rz}
  const h=HL;if(h&&h.kind==='heli'){const mine=Math.hypot(h.x-J.x,h.z-J.z);G.prompt={k:'ui.jb_race',v:{me:Math.round(mine),rv:Math.round(d)},age:0}}}
function jbDay(){const J=jbOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.jb=null;jbMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)jbStart()}
function jbHTML(){const J=jbOf();if(!J&&!CAR.jbN)return'';const K=CAR.jbK||{won:0,beaten:0,lost:0};let s=`<div class="item"><b>${th('jb.title')}</b>`+(CAR.jbN?` ${chip(th('jb.n',{a:K.won,b:K.beaten+K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('jb.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('jb.offer',{town:siteName(J.town),cr:nf(J.per*6)})}</p>`+B(th('jb.take'),()=>{jbTake();renderUI()},{k:'jbtake'})+'</div>';
  return s+`<p>${th('jb.'+J.ph,{town:siteName(J.town),rival:siteName(J.rival),m:Math.max(0,Math.ceil((JB_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jbHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='jbrival')return d2(e,s);const M=model(e.x,e.y,e.z,-(e.ry||0),0,0,1);drawMesh(MESH.heli,M,[.6,.25,.2]);drawMesh(MESH.rotor,M4.mul(M,model(0,HUB,0,G.t*20,0,0,1)),[.2,.2,.2])}}
