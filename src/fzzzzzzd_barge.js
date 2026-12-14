// ---------------------------------------------------------------- the runaway barge: a cargo barge has broken its moorings and is drifting down the river. Hook a line on it and tow it back up against the current to its owner's landing. A scrap dealer downriver pays more, and asks no questions about whose it was
const bgOf=()=>CAR&&CAR.bg||null;
const BG_DRIFT=2,BG_TOW=6,BG_HOOK=10,BG_HOOKH=20,BG_HOLD=2,BG_ROPE=25,BG_SNAP=60,BG_SNAPH=45,BG_DOCK=60,BG_LANE=40,BG_LIMIT=900;
function bgPoint(z){return{x:riverX(z),z}}
function bgMake(){for(let k=0;k<30;k++){const z0=rnd(-MAPR*.4,MAPR*.3),own=bgPoint(z0-rnd(1200,1800)),scr=bgPoint(z0+rnd(1200,1800)),b=bgPoint(z0);if(terrH(b.x,b.z)>WATER)continue;
    return{x:b.x,z:b.z,own,scr,st:'offer',t:0,hook:0,hold:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function bgStart(){if(bgOf())return null;const J=bgMake();if(!J)return null;CAR.bg=J;radio('ops','ops.bg_call');bgMarks();saveCareer();return J}
function bgTake(){const J=bgOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.bg_take',{s:BG_LIMIT});bgEnts();bgMarks();saveCareer();return'ok'}
function bgMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.bg2);const J=bgOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:'mark.bg_barge',bg2:1});if(J.st!=='on'||!J.hook)return;
  G.marks.push({x:J.own.x,z:J.own.z,k:'mark.bg_owner',bg2:1});G.marks.push({x:J.scr.x,z:J.scr.z,k:'mark.bg_scrap',bg2:1})}
function bgEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='bgbarge'&&e.k!=='bgdock');const J=bgOf();if(!J||J.st!=='on')return;G.ents.push({k:'bgbarge',x:J.x,z:J.z,y:WATER});
  for(const d of[J.own,J.scr])G.ents.push({k:'bgdock',x:d.x+BG_LANE+8,z:d.z,y:Math.max(WATER,terrH(d.x+BG_LANE+8,d.z))})}
function bgOwner(){const J=bgOf();if(!J)return;const cr=J.per*4;money(cr);addXP(18);deed('honor',1);addRep('corv',1,true);radio('ops','ops.bg_owner',{cr:nf(cr)});logE('log.bg_owner',{cr:nf(cr)});bgEnd('owner')}
function bgScrap(){const J=bgOf();if(!J)return;const cr=J.per*6;money(cr);deed('greed',1);addRep('corv',-2,true);radio('ops','ops.bg_scrap',{cr:nf(cr)});logE('log.bg_scrap',{cr:nf(cr)});bgEnd('scrap')}
function bgEnd(how){const J=bgOf();if(!J)return;if(how==='late')radio('ops','ops.bg_late');CAR.bgN=(CAR.bgN||0)+1;CAR.bgK=CAR.bgK||{owner:0,scrap:0};if(CAR.bgK[how]!=null)CAR.bgK[how]++;
  CAR.bg=null;if(G)G.ents=G.ents.filter(e=>e.k!=='bgbarge'&&e.k!=='bgdock');bgMarks();saveCareer()}
function updBarge(dt){const J=bgOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='bgbarge'))bgEnts();J.t+=dt;if(J.t>=BG_LIMIT||Math.abs(J.z)>MAPR*.95){bgEnd('late');return}const h=HL;
  const fly=h&&h.kind==='heli'&&!h.onGround&&h.alive,dx=fly?h.x-J.x:0,dz=fly?h.z-J.z:0,d=Math.hypot(dx,dz),agl=fly?h.y-WATER:999;
  if(!J.hook){J.z+=BG_DRIFT*dt;if(fly&&d<BG_HOOK&&agl<BG_HOOKH){J.hold+=dt;G.prompt={k:'ui.bg_hold',age:0};if(J.hold>=BG_HOLD){J.hook=1;radio('pilot','pilot.bg_hooked');bgMarks();saveCareer()}}else J.hold=0}
  else{if(!fly||d>BG_SNAP||agl>BG_SNAPH){J.hook=0;J.hold=0;radio('pilot','pilot.bg_snap');bgMarks();saveCareer()}else if(d>BG_ROPE){const st=Math.min(d-BG_ROPE,BG_TOW*dt);J.x+=dx/d*st;J.z+=dz/d*st+BG_DRIFT*.3*dt}else J.z+=BG_DRIFT*.3*dt}
  const rx=riverX(J.z);J.x=clamp(J.x,rx-BG_LANE,rx+BG_LANE);const e=G.ents.find(q=>q.k==='bgbarge');if(e){e.x=J.x;e.z=J.z}if(Math.random()<.05)bgMarks();
  if(!J.hook)return;if(Math.hypot(J.x-J.own.x,J.z-J.own.z)<BG_DOCK){bgOwner();return}if(Math.hypot(J.x-J.scr.x,J.z-J.scr.z)<BG_DOCK)bgScrap()}
function bgDay(){const J=bgOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.bg=null;bgMarks();saveCareer()}return}const se=seasonOf&&seasonOf();if(se==='winter')return;if(CAR.day>6&&Math.random()<.04)bgStart()}
function bgHTML(){const J=bgOf();if(!J&&!CAR.bgN)return'';const K=CAR.bgK||{owner:0,scrap:0};let s=`<div class="item"><b>${th('bg.title')}</b>`+(CAR.bgN?` ${chip(th('bg.n',{a:K.owner,b:K.scrap}),'#a0b8c8')}`:'');
  if(!J)return s+`<p>${th('bg.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('bg.offer',{cr:nf(J.per*4),cs:nf(J.per*6)})}</p>`+B(th('bg.take'),()=>{bgTake();renderUI()},{k:'bgtake'})+'</div>';
  return s+`<p>${th(J.hook?'bg.towing':'bg.on',{s:Math.max(0,Math.round(BG_LIMIT-J.t))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+bgHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='bgdock'){drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,12,.5,8),[.45,.35,.25]);return}if(e.k!=='bgbarge')return d2(e,s);
  drawMesh(MESH.crate,model(e.x,e.y-.4,e.z,0,0,0,6,1.2,18),[.3,.32,.35]);drawMesh(MESH.crate,model(e.x,e.y+.9,e.z+3,0,0,0,4,2,6),[.7,.4,.2]);const J=bgOf(),h=HL;
  if(J&&J.hook&&h)for(let k=1;k<10;k++){const t=k/10;drawMesh(MESH.crate,model(e.x+(h.x-e.x)*t,e.y+3+(h.y-e.y-3)*t,e.z+(h.z-e.z)*t,0,0,0,.25,.22,.25),[.15,.15,.15])}}}
