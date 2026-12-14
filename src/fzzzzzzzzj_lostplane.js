// ---------------------------------------------------------------- the lost plane: a small plane with a dead radio is circling lost over the hills, low on fuel. Find it, waggle past so the pilot sees you, then lead it home to the town strip at a pace it can follow. Smugglers want its cargo and pay you to lead it to their own field instead
const lpOf=()=>CAR&&CAR.lp||null;
const LP_SPD=30,LP_GRAB=150,LP_LOSE=500,LP_FUEL=600,LP_HOME=150,LP_ORB=220,LP_TURN=.6;
function lpMake(){const tw=towns();for(let k=0;k<70;k++){const T=pick(tw);if(!T)continue;const relax=k>=40,a=rnd(0,TAU),r=relax?rnd(1000,2000):rnd(2500,4000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
    if(!relax&&(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85))continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,cx:x,cz:z,x:x+LP_ORB,z,y:terrH(x,z)+300,a:0,ph:0,own:FACS.includes(own)?own:null,st:'offer',fol:0,met:0,fuel:LP_FUEL,div:null,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function lpStart(){if(lpOf())return null;const J=lpMake();if(!J)return null;CAR.lp=J;radio('ops','ops.lp_call',{town:siteName(J.town)});lpMarks();saveCareer();return J}
function lpTake(){const J=lpOf();if(!J||J.st!=='offer')return'no';J.st='on';radio('ops','ops.lp_take',{m:LP_GRAB,s:LP_FUEL});lpEnts();lpMarks();saveCareer();return'ok'}
function lpDest(J){return J.div||SITE[J.town]||null}
function lpMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.lp2);const J=lpOf();if(!J)return;if(J.st==='offer'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.lp_town',lp2:1});return}
  if(!J.fol){G.marks.push({x:J.cx,z:J.cz,k:'mark.lp_plane',lp2:1});return}const D=lpDest(J);if(D)G.marks.push({x:D.x,z:D.z,k:J.div?'mark.lp_strip':'mark.lp_home',lp2:1})}
function lpEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='lpplane');const J=lpOf();if(!J||J.st==='offer')return;G.ents.push({k:'lpplane',x:J.x,y:J.y,z:J.z})}
function lpDivert(){const J=lpOf();if(!J||J.st!=='on'||J.div)return'no';const T=SITE[J.town];if(!T)return'no';let p=null;
  for(let k=0;k<30&&!p;k++){const a=rnd(0,TAU),r=rnd(2000,3500),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)<MAPR*.85&&Math.abs(z)<MAPR*.85&&terrH(x,z)>WATER+1)p={x,z}}
  if(!p){const a=rnd(0,TAU);p={x:T.x+Math.cos(a)*1500,z:T.z+Math.sin(a)*1500}}J.div=p;radio('ops','ops.lp_divert',{cr:nf(J.per*7)});lpMarks();saveCareer();return'ok'}
function lpLand(){const J=lpOf();if(!J)return;
  if(J.div){const cr=J.per*7;money(cr);deed('greed',1);if(J.own)addRep(J.own,-3,true);radio('ops','ops.lp_stolen',{cr:nf(cr)});logE('log.lp_stolen',{cr:nf(cr)});lpEnd('diverted');return}
  let cr=J.per*5;if(J.fuel>LP_FUEL/2)cr+=J.per;money(cr);addXP(16);deed('mercy',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.lp_home',{cr:nf(cr)});logE('log.lp_home',{cr:nf(cr)});lpEnd('home')}
function lpDown(){const J=lpOf();if(!J)return;if(J.own)addRep(J.own,-1,true);radio('ops','ops.lp_down');logE('log.lp_down',{});lpEnd('down')}
function lpEnd(how){const J=lpOf();if(!J)return;CAR.lpN=(CAR.lpN||0)+1;CAR.lpK=CAR.lpK||{home:0,down:0,diverted:0};if(CAR.lpK[how]!=null)CAR.lpK[how]++;CAR.lp=null;if(G)G.ents=G.ents.filter(e=>e.k!=='lpplane');lpMarks();saveCareer()}
function updLostPlane(dt){const J=lpOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='lpplane'))lpEnts();if(!G.marks.some(k=>k.lp2))lpMarks();
  J.fuel-=dt;if(J.fuel<=0){lpDown();return}const h=HL,live=h&&h.kind==='heli'&&h.alive;
  if(!J.fol){J.ph+=dt*LP_SPD/LP_ORB;J.x=J.cx+Math.cos(J.ph)*LP_ORB;J.z=J.cz+Math.sin(J.ph)*LP_ORB;J.a=Math.atan2(-Math.sin(J.ph),Math.cos(J.ph));J.y=Math.max(J.y,terrH(J.x,J.z)+60);
    if(live&&Math.hypot(h.x-J.x,h.z-J.z,h.y-J.y)<LP_GRAB){J.fol=1;radio('ops',J.met?'ops.lp_again':'ops.lp_follow');J.met=1;lpMarks()}
    else if(h&&Math.hypot(h.x-J.cx,h.z-J.cz)<1500)G.prompt={k:'ui.lp_find',v:{m:LP_GRAB,s:Math.ceil(J.fuel)},age:0}}
  else{const d=live?Math.hypot(h.x-J.x,h.z-J.z,h.y-J.y):1e9;
    if(d>LP_LOSE){J.fol=0;J.ph=0;J.cx=J.x-LP_ORB;J.cz=J.z;radio('ops','ops.lp_lost');lpMarks();return}
    const want=Math.atan2(h.x-J.x,h.z-J.z),da=((want-J.a)%TAU+TAU*1.5)%TAU-Math.PI;J.a+=Math.max(-LP_TURN*dt,Math.min(LP_TURN*dt,da));
    J.x+=Math.sin(J.a)*LP_SPD*dt;J.z+=Math.cos(J.a)*LP_SPD*dt;J.y+=Math.max(-8*dt,Math.min(8*dt,h.y-J.y));J.y=Math.max(J.y,terrH(J.x,J.z)+40);
    const D=lpDest(J);if(D&&Math.hypot(J.x-D.x,J.z-D.z)<LP_HOME){lpLand();return}
    G.prompt={k:'ui.lp_lead',v:{m:Math.round(d),s:Math.ceil(J.fuel)},age:0}}
  const e=G.ents.find(e=>e.k==='lpplane');if(e){e.x=J.x;e.y=J.y;e.z=J.z}}
function lpDay(){const J=lpOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.lp=null;lpMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)lpStart()}
function lpHTML(){const J=lpOf();if(!J&&!CAR.lpN)return'';const K=CAR.lpK||{home:0,down:0,diverted:0};let s=`<div class="item"><b>${th('lp.title')}</b>`+(CAR.lpN?` ${chip(th('lp.n',{a:K.home,b:K.down,c:K.diverted}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('lp.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('lp.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('lp.take'),()=>{lpTake();renderUI()},{k:'lptake'})+'</div>';
  s+=`<p>${th(J.fol?(J.div?'lp.leadstrip':'lp.lead'):'lp.find',{s:Math.ceil(J.fuel),m:LP_GRAB})}</p>`;return s+(J.div?'':B(th('lp.divert',{cr:nf(J.per*7)}),()=>{lpDivert();renderUI()},{k:'lpdivert'}))+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+lpHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='lpplane')return d2(e,s);const J=lpOf();if(!J)return;const a=J.a,c=[.9,.9,.85],y=J.y,sa=Math.sin(a),ca=Math.cos(a),bank=J.fol?0:-.35;
  drawMesh(MESH.crate,model(J.x,y,J.z,a,0,bank,1.2,1.2,7),c);drawMesh(MESH.crate,model(J.x+sa*.6,y+.6,J.z+ca*.6,a,0,bank,10,.22,1.5),c);
  drawMesh(MESH.crate,model(J.x-sa*3.2,y+.3,J.z-ca*3.2,a,0,bank,3.2,.2,.9),c);drawMesh(MESH.crate,model(J.x-sa*3.2,y+.9,J.z-ca*3.2,a,0,bank,.2,1.3,.9),[.2,.35,.7])}}
