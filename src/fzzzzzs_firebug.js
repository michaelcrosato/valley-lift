// ---------------------------------------------------------------- the firebug: someone is setting grass fires round a town, a different farm each time. The town wants them caught. Patrol low, find the firebug before the next fire, land and take them in. The landowner behind it all pays well for you to look the other way
const fbOf=()=>CAR&&CAR.fb||null;
const FB_SEE=50,FB_LOW=50,FB_GRAB=30,FB_WAIT=30,FB_V=3,FB_MAXF=3,FB_LIMIT=600;
function fbMake(){const tw=towns().filter(t=>!(FAC[t.own]&&hostileTo(t.own)));const T=pick(tw);if(!T)return null;const spots=[];
  for(let k=0;k<30&&spots.length<3;k++){const p=landSpot(T.x,T.z,rnd(300,700));if(p&&spots.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>200))spots.push({x:p.x,z:p.z})}if(spots.length<3)return null;
  return{town:T.id,spots,st:'offer',t:0,x:spots[0].x,z:spots[0].z,to:1,wait:0,fires:0,seen:0,held:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}
function fbStart(){if(fbOf())return null;const J=fbMake();if(!J)return null;CAR.fb=J;radio('ops','ops.fb_call',{town:siteName(J.town)});fbMarks();saveCareer();return J}
function fbTake(){const J=fbOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.fb_take',{town:siteName(J.town),s:FB_LIMIT});fbEnts();fbMarks();saveCareer();return'ok'}
function fbMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.fb2);const J=fbOf();if(!J)return;const T=SITE[J.town];if(J.st==='offer'){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.fb_town',fb2:1});return}
  if(J.held){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.fb_town',fb2:1});return}if(J.seen)G.marks.push({x:J.x,z:J.z,k:'mark.fb_bug',fb2:1});else J.spots.forEach(p=>G.marks.push({x:p.x,z:p.z,k:'mark.fb_farm',fb2:1}))}
function fbEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='fbbug');const J=fbOf();if(!J||J.st!=='on'||J.held)return;G.ents.push({k:'fbbug',x:J.x,z:J.z,y:terrH(J.x,J.z)})}
function fbGrab(h){const J=fbOf();if(!J||!J.seen||J.held)return'no';if(h&&freeSeats(h)<1)return'seats';J.held=1;radio('pilot','pilot.fb_grab',{town:siteName(J.town)});fbEnts();fbMarks();saveCareer();return'ok'}
function fbHand(){const J=fbOf();if(!J||!J.held)return'no';const cr=J.per*4;money(cr);deed('honor',1);addXP(20);const o=SITE[J.town]&&SITE[J.town].own;if(FACS.includes(o))addRep(o,2,true);addRep('auth',1,true);
  radio('ops','ops.fb_hand',{cr:nf(cr)});logE('log.fb_hand',{cr:nf(cr),town:siteName(J.town)});fbEnd('caught');return'ok'}
function fbLook(){const J=fbOf();if(!J||!J.seen||J.held)return'no';const cr=J.per*5;money(cr);deed('greed',1);deed('ruth',1);const out=Math.random()<.35;if(out){addRep('auth',-2,true);const o=SITE[J.town]&&SITE[J.town].own;if(FACS.includes(o))addRep(o,-2,true)}
  radio('ops',out?'ops.fb_look_out':'ops.fb_look',{cr:nf(cr)});logE('log.fb_look',{cr:nf(cr)});fbEnd('looked');return'ok'}
function fbEnd(how){const J=fbOf();if(!J)return;if(how==='late')radio('ops','ops.fb_late');if(how==='burnt')radio('ops','ops.fb_burnt',{town:siteName(J.town)});
  CAR.fbN=(CAR.fbN||0)+1;CAR.fbK=CAR.fbK||{caught:0,looked:0};if(how==='caught'||how==='looked')CAR.fbK[how]++;CAR.fb=null;if(G)G.ents=G.ents.filter(e=>e.k!=='fbbug');fbMarks();saveCareer()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.fb;return fs(h)-(J&&J.held?1:0)}}
function fbAction(h){const J=fbOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(J.seen&&!J.held&&Math.hypot(h.x-J.x,h.z-J.z)<FB_GRAB)return{k:'act.fb_grab',v:{},fn:()=>fbGrab(h)};if(J.held&&atTown(h,J.town))return{k:'act.fb_hand',v:{},fn:()=>fbHand()};return null}
function fbLight(J){J.fires++;const T=SITE[J.town];if(T&&!CAR.fire&&typeof fireStart==='function')fireStart(T);radio('ops','ops.fb_fire',{n:J.fires,m:FB_MAXF});
  for(let i=0;i<16;i++)emit(J.x+rnd(-4,4),terrH(J.x,J.z)+1,J.z+rnd(-4,4),rnd(-1,1),rnd(2,5),rnd(-1,1),2,1,3,.95,.5,.15,.3,2,.1);if(J.fires>=FB_MAXF){fbEnd('burnt');return true}return false}
function updFirebug(dt){const J=fbOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!J.held&&!G.ents.some(e=>e.k==='fbbug'))fbEnts();if(!G.marks.some(k=>k.fb2))fbMarks();J.t+=dt;if(J.t>=FB_LIMIT){fbEnd('late');return}
  if(J.held)return;const h=HL;
  if(!J.seen){const s=J.spots[J.to],d=Math.hypot(s.x-J.x,s.z-J.z);if(d>2){const st=Math.min(d,FB_V*dt);J.x+=(s.x-J.x)/d*st;J.z+=(s.z-J.z)/d*st}else{J.wait+=dt;if(J.wait>=FB_WAIT){J.wait=0;if(fbLight(J))return;J.to=(J.to+1)%J.spots.length}}
    const e=G.ents.find(q=>q.k==='fbbug');if(e){e.x=J.x;e.z=J.z;e.y=terrH(J.x,J.z)}
    if(h&&h.kind==='heli'&&!h.onGround&&Math.hypot(h.x-J.x,h.z-J.z)<FB_SEE&&h.y-terrH(h.x,h.z)<FB_LOW){J.seen=1;radio('pilot','pilot.fb_seen');fbMarks();saveCareer()}}}
function fbDay(){const J=fbOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.fb=null;fbMarks();saveCareer()}return}const se=seasonOf&&seasonOf();if(se==='winter')return;if(CAR.day>7&&Math.random()<.04)fbStart()}
function fbHTML(){const J=fbOf();if(!J&&!CAR.fbN)return'';const K=CAR.fbK||{caught:0,looked:0};let s=`<div class="item"><b>${th('fb.title')}</b>`+(CAR.fbN?` ${chip(th('fb.n',{a:K.caught,b:K.looked}),'#f0a070')}`:'');
  if(!J)return s+`<p>${th('fb.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('fb.offer',{town:siteName(J.town),cr:nf(J.per*4),s:FB_LIMIT})}</p>`+B(th('fb.take'),()=>{fbTake();renderUI()},{k:'fbtake'})+'</div>';
  const left=Math.max(0,Math.round(FB_LIMIT-J.t));if(J.held)return s+`<p>${th('fb.held',{town:siteName(J.town),s:left})}</p></div>`;
  if(J.seen)return s+`<p>${th('fb.seen',{s:left})}</p>`+B(th('fb.look',{cr:nf(J.per*5)}),()=>{fbLook();renderUI()},{k:'fblook'})+'</div>';
  return s+`<p>${th('fb.hunt',{n:J.fires,m:FB_MAXF,s:left})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+fbHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='fbbug')return d2(e,s);const J=fbOf();if(!J||J.held)return;e.x=J.x;e.z=J.z;e.y=terrH(J.x,J.z);drawMesh(MESH.soldier,model(e.x,e.y,e.z,0,0,0,1),[.25,.22,.2]);drawMesh(MESH.drum,model(e.x+1,e.y,e.z,0,0,0,.6,.5,.6),[.7,.15,.1])}}
