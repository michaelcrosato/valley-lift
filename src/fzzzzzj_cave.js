// ---------------------------------------------------------------- cave rescue: heavy rain is flooding a cave in the hills with people trapped inside. Fly pumps in from base to slow the water, bring cave divers from the nearest town, then carry each person the divers bring out to that town before the cave fills
const cvOf=()=>CAR&&CAR.cv||null;
const CV_FILL=900,CV_PUMPS=3,CV_OUT=60,CV_NEAR=60;
function cvMake(){const tw=towns();for(let k=0;k<20;k++){const T=pick(tw);if(!T)return null;let best=null,bh=-1e9;
    for(let i=0;i<10;i++){const q=landSpot(T.x,T.z,rnd(1200,2500));if(!q||SITES.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<500))continue;const y=terrH(q.x,q.z);if(y>bh){bh=y;best=q}}
    if(best)return{town:T.id,x:best.x,z:best.z,trapped:3+(Math.random()*3|0),water:0,pumps:0,cp:0,cd:0,divers:0,out:0,ab:0,saved:0,lost:0,g:0,per:Math.round((70+CAR.pilot.lvl*6)/10)*10}}return null}
function cvStart(){if(cvOf())return null;const J=cvMake();if(!J)return null;CAR.cv=J;radio('ops','ops.cv_call',{count:J.trapped,town:siteName(J.town)});cvMarks();if(G)G.cvSp=0;saveCareer();return J}
function cvMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.cv2);const J=cvOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:'mark.cv',cv2:1});const T=SITE[J.town];if(T&&(!J.divers&&!J.cd||J.ab))G.marks.push({x:T.x,z:T.z,k:'mark.cv_town',cv2:1})}
function cvSpawn(){if(!G)return;G.cvSp=1;G.ents=G.ents.filter(e=>e.k!=='cvcave');const J=cvOf();if(J)G.ents.push({k:'cvcave',x:J.x,z:J.z,y:terrH(J.x,J.z)})}
function cvNear(h){const J=cvOf();return J&&h&&Math.hypot(h.x-J.x,h.z-J.z)<CV_NEAR}
function cvRate(){const J=cvOf();return J?100/CV_FILL*(1-.25*Math.min(CV_PUMPS,J.pumps)):0}
function cvLoadPumps(h){const J=cvOf();if(!J)return'no';const need=CV_PUMPS-J.pumps-J.cp,n=Math.min(need,h?Math.max(0,freeSeats(h)):need);if(n<=0)return'seats';J.cp+=n;radio('pilot','pilot.cv_pumps',{count:n});saveCareer();return'ok'}
function cvLoadDivers(h){const J=cvOf();if(!J||J.divers||J.cd)return'no';if(h&&freeSeats(h)<2)return'seats';J.cd=2;radio('pilot','pilot.cv_divers');cvMarks();saveCareer();return'ok'}
function cvDrop(){const J=cvOf();if(!J||(!J.cp&&!J.cd))return'no';if(J.cp){J.pumps+=J.cp;radio('pilot','pilot.cv_pumps_in',{count:J.pumps});J.cp=0}if(J.cd){J.divers=J.cd;J.cd=0;J.g=0;radio('ops','ops.cv_divers_in')}cvMarks();saveCareer();return'ok'}
function cvTake(h){const J=cvOf();if(!J||!J.out)return'no';const n=Math.min(J.out,h?Math.max(0,freeSeats(h)):J.out);if(n<=0)return'seats';J.out-=n;J.ab+=n;radio('pilot','pilot.cv_aboard',{count:n});cvMarks();saveCareer();return'ok'}
function cvHand(){const J=cvOf();if(!J||!J.ab)return 0;const n=J.ab,cr=n*J.per;money(cr);addRep('relief',1,true);deed('mercy',1);addXP(10*n);J.saved+=n;J.ab=0;radio('ops','ops.cv_safe',{count:n,cr:nf(cr)});logE('log.cv',{count:n,cr:nf(cr)});cvCheck();saveCareer();return cr}
function cvCheck(){const J=cvOf();if(!J||J.trapped+J.out+J.ab>0)return;radio('ops','ops.cv_over',{saved:J.saved,lost:J.lost});CAR.cvN=(CAR.cvN||0)+1;CAR.cvS=(CAR.cvS||0)+J.saved;CAR.cv=null;if(G)G.ents=G.ents.filter(e=>e.k!=='cvcave');cvMarks();saveCareer()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.cv;return fs(h)-(J?J.cp+J.cd+J.ab:0)}}
function cvAction(h){const J=cvOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(cvNear(h)){if(J.cp||J.cd)return{k:'act.cv_drop',v:{},fn:()=>cvDrop()};if(J.out)return{k:'act.cv_take',v:{count:J.out},fn:()=>cvTake(h)};return null}
  if(atTown(h,J.town)){if(J.ab)return{k:'act.cv_hand',v:{count:J.ab},fn:()=>cvHand()};if(!J.divers&&!J.cd)return{k:'act.cv_divers',v:{},fn:()=>cvLoadDivers(h)};return null}
  if(where()==='base'&&J.pumps+J.cp<CV_PUMPS&&J.water<100)return{k:'act.cv_pumps',v:{count:CV_PUMPS-J.pumps-J.cp},fn:()=>cvLoadPumps(h)};return null}
function updCave(dt){const J=cvOf();if(!J||!G||state!=='play')return;if(!G.cvSp)cvSpawn();if(!G.marks.some(k=>k.cv2))cvMarks();if(J.water<100){J.water=Math.min(100,J.water+cvRate()*dt);
    if(J.water>=100&&J.trapped){J.lost+=J.trapped;radio('ops','ops.cv_flooded',{count:J.trapped});logE('log.cv_lost',{count:J.trapped});J.trapped=0;cvCheck();return}}
  if(J.divers&&J.trapped){J.g+=dt;if(J.g>=CV_OUT){J.g=0;J.trapped--;J.out++;radio('ops','ops.cv_out',{count:J.out,left:J.trapped});cvMarks()}}
  if(J.water<100&&Math.random()<dt*.5){const y=terrH(J.x,J.z);emit(J.x+rnd(-4,4),y+1,J.z+rnd(-4,4),rnd(-.5,.5),1.5,rnd(-.5,.5),1.5,.6,1.6,.6,.65,.7,.6,2,-.1)}}
function cvDay(){if(cvOf())return;const se=seasonOf&&seasonOf();if(se==='winter')return;if(CAR.day>6&&Math.random()<(wevOn&&wevOn('storm')?.1:.025))cvStart()}
function cvHTML(){const J=cvOf();if(!J&&!CAR.cvN)return'';let s=`<div class="item"><b>${th('cv.title')}</b>`+(CAR.cvS?` ${chip(th('cv.n',{count:CAR.cvS}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('cv.none')}</p></div>`;const T=siteName(J.town);
  s+=`<p>${th('cv.state',{water:Math.round(J.water),trapped:J.trapped,out:J.out})}</p><p>${th('cv.pumps',{count:J.pumps,need:CV_PUMPS})}</p>`;
  s+=`<p>${th(J.divers?'cv.divers_in':'cv.divers_need',{town:T})}</p>`;if(J.ab)s+=`<p>${th('cv.ab',{count:J.ab,town:T})}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+cvHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='cvcave')return d2(e,s);drawMesh(MESH.boulder,model(e.x,e.y,e.z,.4,0,0,6,4,5),[.35,.33,.3]);drawMesh(MESH.pad,model(e.x+8,e.y+.1,e.z,0,0,0,1.2,.05,1.2),[.1,.1,.12]);
  const J=cvOf();if(J)for(let i=0;i<J.pumps;i++)drawMesh(MESH.drum,model(e.x+14,e.y,e.z-4+i*3,0,0,0,1),[.8,.5,.15]);if(J)for(let i=0;i<J.out;i++)drawMesh(MESH.soldier,model(e.x+18+i*2,e.y,e.z+6,0,0,0,1),[.7,.65,.6])}}
