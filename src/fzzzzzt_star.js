// ---------------------------------------------------------------- the star and the press: a film star wants flying from town to a hideaway lodge without the press finding it. A newspaper helicopter will tail you from the pad. Shake it off, fast or low through the hills, before you land. The paper pays well for a tip on where the star is going
const psOf=()=>CAR&&CAR.ps||null;
const PS_V=38,PS_LOSE=500,PS_LOWLOSE=250,PS_LOW=30,PS_SHAKE=15,PS_LIMIT=900;
function psMake(){const tw=towns().filter(t=>!(FAC[t.own]&&hostileTo(t.own)));const T=pick(tw);if(!T)return null;
  for(let k=0;k<40;k++){const a=rnd(0,TAU),d=rnd(2500,4500),x=T.x+Math.cos(a)*d,z=T.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.9||Math.abs(z)>MAPR*.9)continue;if(terrH(x,z)<=WATER+2)continue;if(SITES.some(s=>Math.hypot(s.x-x,s.z-z)<600))continue;
    return{town:T.id,x,z,st:'offer',t:0,aboard:0,tip:0,px:0,pz:0,py:0,lost:0,shook:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function psStart(){if(psOf())return null;const J=psMake();if(!J)return null;CAR.ps=J;radio('ops','ops.ps_call',{town:siteName(J.town)});psMarks();saveCareer();return J}
function psTake(){const J=psOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.ps_take',{town:siteName(J.town),s:PS_LIMIT});psMarks();saveCareer();return'ok'}
function psMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ps2);const J=psOf();if(!J)return;const T=SITE[J.town];
  if(!J.aboard){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.ps_star',ps2:1});return}G.marks.push({x:J.x,z:J.z,k:'mark.ps_lodge',ps2:1});if(!J.shook)G.marks.push({x:J.px,z:J.pz,k:'mark.ps_press',ps2:1})}
function psEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='pslodge'&&e.k!=='pspress');const J=psOf();if(!J||J.st!=='on'||!J.aboard)return;G.ents.push({k:'pslodge',x:J.x,z:J.z,y:terrH(J.x,J.z)});if(!J.shook)G.ents.push({k:'pspress',x:J.px,z:J.pz,y:J.py})}
function psBoard(h){const J=psOf();if(!J||J.st!=='on'||J.aboard)return'no';if(h&&freeSeats(h)<1)return'seats';J.aboard=1;const T=SITE[J.town];J.px=(T?T.x:h.x)+40;J.pz=(T?T.z:h.z)+40;J.py=terrH(J.px,J.pz)+40;
  radio('pilot','pilot.ps_board');radio('ops','ops.ps_press');psEnts();psMarks();saveCareer();return'ok'}
function psTip(){const J=psOf();if(!J||!J.aboard||J.tip)return'no';J.tip=1;money(J.per*3);deed('greed',1);radio('ops','ops.ps_tip',{cr:nf(J.per*3)});logE('log.ps_tip',{cr:nf(J.per*3)});saveCareer();return'ok'}
function psLand(){const J=psOf();if(!J||!J.aboard)return'no';const clean=J.shook&&!J.tip;const cr=clean?J.per*5:J.per*2;money(cr);
  if(clean){deed('honor',1);addXP(25);addRep('relief',1,true);radio('ops','ops.ps_clean',{cr:nf(cr)})}else{radio('ops',J.tip?'ops.ps_tipped':'ops.ps_found',{cr:nf(cr)})}
  logE(clean?'log.ps_clean':'log.ps_found',{cr:nf(cr)});CAR.psStar=(CAR.psStar||0)+(clean?1:-1);psEnd(clean?'clean':'found');return'ok'}
function psEnd(how){const J=psOf();if(!J)return;if(how==='late')radio('ops','ops.ps_late');CAR.psN=(CAR.psN||0)+1;CAR.psK=CAR.psK||{clean:0,found:0};if(how==='clean'||how==='found')CAR.psK[how]++;
  CAR.ps=null;if(G)G.ents=G.ents.filter(e=>e.k!=='pslodge'&&e.k!=='pspress');psMarks();saveCareer()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.ps;return fs(h)-(J&&J.aboard?1:0)}}
function psAction(h){const J=psOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(!J.aboard&&atTown(h,J.town))return{k:'act.ps_board',v:{},fn:()=>psBoard(h)};if(J.aboard&&Math.hypot(h.x-J.x,h.z-J.z)<60)return{k:'act.ps_land',v:{},fn:()=>psLand()};return null}
function updStar(dt){const J=psOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(J.aboard&&!G.ents.some(e=>e.k==='pslodge'))psEnts();if(!G.marks.some(k=>k.ps2))psMarks();J.t+=dt;if(J.t>=PS_LIMIT){psEnd('late');return}
  const h=HL;if(!J.aboard||J.shook||!h)return;const dx=h.x-J.px,dz=h.z-J.pz,d=Math.hypot(dx,dz);if(d>1){const st=Math.min(d,PS_V*dt);J.px+=dx/d*st;J.pz+=dz/d*st}
  const ty=Math.max(terrH(J.px,J.pz)+35,h.y+10);J.py+=(ty-J.py)*Math.min(1,dt);const e=G.ents.find(q=>q.k==='pspress');if(e){e.x=J.px;e.z=J.pz;e.y=J.py}
  const agl=h.y-terrH(h.x,h.z),hid=d>PS_LOSE||(d>PS_LOWLOSE&&agl<PS_LOW&&!h.onGround);if(hid){J.lost+=dt;G.prompt={k:'ui.ps_losing',v:{p:Math.min(100,Math.round(J.lost/PS_SHAKE*100))},age:0};
    if(J.lost>=PS_SHAKE){J.shook=1;radio('pilot','pilot.ps_shook');G.ents=G.ents.filter(q=>q.k!=='pspress');psMarks();saveCareer()}}else{J.lost=Math.max(0,J.lost-dt*2);if(Math.random()<dt*.3)psMarks()}}
function psDay(){const J=psOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.ps=null;psMarks();saveCareer()}return}if(CAR.day>9&&Math.random()<.035)psStart()}
function psHTML(){const J=psOf();if(!J&&!CAR.psN)return'';const K=CAR.psK||{clean:0,found:0};let s=`<div class="item"><b>${th('ps.title')}</b>`+(CAR.psN?` ${chip(th('ps.n',{a:K.clean,b:K.found}),'#f0c0e0')}`:'');
  if(!J)return s+`<p>${th('ps.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('ps.offer',{town:siteName(J.town),cr:nf(J.per*5),s:PS_LIMIT})}</p>`+B(th('ps.take'),()=>{psTake();renderUI()},{k:'pstake'})+'</div>';
  const left=Math.max(0,Math.round(PS_LIMIT-J.t));if(!J.aboard)return s+`<p>${th('ps.pick',{town:siteName(J.town),s:left})}</p></div>`;
  return s+`<p>${th(J.shook?'ps.free':'ps.tailed',{s:left})}</p>`+(!J.tip?B(th('ps.tip',{cr:nf(J.per*3)}),()=>{psTip();renderUI()},{k:'pstip'}):'')+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+psHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='pslodge'){drawMesh(MESH.house,model(e.x,e.y,e.z,.6,0,0,1.3),[.55,.42,.3]);drawMesh(MESH.pad,model(e.x+25,e.y,e.z,0,0,0,1),[.6,.6,.6]);return}
  if(e.k!=='pspress')return d2(e,s);const M=model(e.x,e.y,e.z,0,0,0,.9);drawMesh(MESH.heli,M,[.85,.85,.3]);drawMesh(MESH.rotor,M4.mul(M,model(0,HUB,0,G.t*20,0,0,1)),[.2,.2,.2])}}
