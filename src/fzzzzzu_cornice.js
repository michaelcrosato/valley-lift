// ---------------------------------------------------------------- avalanche control: snow cornices hang over the slopes above a town. Load charges, hover over each cornice and drop one to bring the snow down safely before the next storm does it for you. The ski resort pays you to leave its slopes alone so the lifts stay open
const acOf=()=>CAR&&CAR.ac||null;
const AC_R=15,AC_LO=30,AC_HI=80,AC_HOLD=2,AC_FUSE=5,AC_LIMIT=600;
function acMake(){const tw=towns().filter(t=>!(FAC[t.own]&&hostileTo(t.own)));let best=null,bs=-1e9;
  for(let n=0;n<6;n++){const T=pick(tw);if(!T)break;const ty=terrH(T.x,T.z),pts=[];for(let k=0;k<160;k++){const a=rnd(0,TAU),d=rnd(500,1600),x=T.x+Math.cos(a)*d,z=T.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.95||Math.abs(z)>MAPR*.95)continue;const y=terrH(x,z);if(y<=WATER+5)continue;pts.push({x,z,y})}
    pts.sort((p,q)=>q.y-p.y);const cs=[];for(const p of pts){if(cs.length>=3)break;if(cs.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<250))continue;cs.push(p)}if(cs.length<3)continue;
    const sc=Math.min(...cs.map(c=>c.y))-ty;if(sc>bs){bs=sc;best={T,cs}}if(sc>60)break}
  if(!best)return null;return{town:best.T.id,cs:best.cs.map(c=>({x:c.x,z:c.z,st:0,fuse:0,hold:0})),st:'offer',t:0,ch:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}
function acStart(){if(acOf())return null;const J=acMake();if(!J)return null;CAR.ac=J;radio('ops','ops.ac_call',{town:siteName(J.town)});acMarks();saveCareer();return J}
function acTake(){const J=acOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.ac_take',{town:siteName(J.town),s:AC_LIMIT});acEnts();acMarks();saveCareer();return'ok'}
function acMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ac2);const J=acOf();if(!J)return;const T=SITE[J.town];if(J.st==='offer'||!J.ch&&J.cs.some(c=>!c.st)){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.ac_town',ac2:1})}
  if(J.st==='on')J.cs.forEach(c=>{if(!c.st)G.marks.push({x:c.x,z:c.z,k:'mark.ac_cornice',ac2:1})})}
function acEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='accornice');const J=acOf();if(!J||J.st!=='on')return;J.cs.forEach((c,i)=>{if(!c.st)G.ents.push({k:'accornice',i,x:c.x,z:c.z,y:terrH(c.x,c.z)})})}
function acLoad(h){const J=acOf();if(!J||J.st!=='on'||J.ch)return'no';if(h&&freeSeats(h)<1)return'seats';J.ch=J.cs.filter(c=>!c.st).length;radio('pilot','pilot.ac_load',{n:J.ch});acMarks();saveCareer();return'ok'}
function acBlast(J,c){c.st=2;const y=terrH(c.x,c.z);for(let i=0;i<40;i++)emit(c.x+rnd(-10,10),y+2,c.z+rnd(-10,10),rnd(-12,12),rnd(4,16),rnd(-12,12),3,2,8,.95,.97,1,.4,2,.6);radio('pilot','pilot.ac_blast');acEnts();acMarks();
  if(J.cs.every(c=>c.st===2))acDone()}
function acDone(){const J=acOf();if(!J)return;const cr=J.per*4;money(cr);addXP(25);deed('honor',1);const o=SITE[J.town]&&SITE[J.town].own;if(FACS.includes(o))addRep(o,2,true);radio('ops','ops.ac_done',{cr:nf(cr),town:siteName(J.town)});logE('log.ac_done',{cr:nf(cr),town:siteName(J.town)});acEnd('safe')}
function acResort(){const J=acOf();if(!J||J.st!=='on')return'no';const cr=J.per*5;money(cr);deed('greed',1);const slide=Math.random()<.5;if(slide){deed('ruth',1);const o=SITE[J.town]&&SITE[J.town].own;if(FACS.includes(o))addRep(o,-3,true);radio('ops','ops.ac_slide',{cr:nf(cr),town:siteName(J.town)});logE('log.ac_slide',{town:siteName(J.town)})}
  else{radio('ops','ops.ac_resort',{cr:nf(cr)});logE('log.ac_resort',{cr:nf(cr)})}acEnd('resort');return'ok'}
function acStorm(){const J=acOf();if(!J)return;const left=J.cs.filter(c=>c.st!==2).length,done=J.cs.length-left;const cr=Math.round(J.per*4*done/J.cs.length);if(cr)money(cr);const o=SITE[J.town]&&SITE[J.town].own;if(FACS.includes(o))addRep(o,-left,true);
  radio('ops','ops.ac_storm',{count:left,cr:nf(cr)});logE('log.ac_storm',{count:left});acEnd('storm')}
function acEnd(how){const J=acOf();if(!J)return;CAR.acN=(CAR.acN||0)+1;CAR.acK=CAR.acK||{safe:0,resort:0,storm:0};if(CAR.acK[how]!=null)CAR.acK[how]++;CAR.ac=null;if(G)G.ents=G.ents.filter(e=>e.k!=='accornice');acMarks();saveCareer()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.ac;return fs(h)-(J&&J.ch?1:0)}}
function acAction(h){const J=acOf();if(!J||J.st!=='on'||J.ch||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;if(!J.cs.some(c=>!c.st))return null;if(!(atTown(h,J.town)||where()==='base'))return null;return{k:'act.ac_load',v:{},fn:()=>acLoad(h)}}
function updCornice(dt){const J=acOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='accornice')&&J.cs.some(c=>!c.st))acEnts();if(!G.marks.some(k=>k.ac2))acMarks();J.t+=dt;
  for(const c of J.cs)if(c.st===1){c.fuse+=dt;if(c.fuse>=AC_FUSE){acBlast(J,c);if(!acOf())return}}
  if(J.t>=AC_LIMIT){acStorm();return}const h=HL;if(!J.ch||!h||h.kind!=='heli'||h.onGround)return;
  for(const c of J.cs){if(c.st)continue;const d=Math.hypot(h.x-c.x,h.z-c.z);if(d>AC_R+20){c.hold=0;continue}const agl=h.y-terrH(c.x,c.z);
    if(d>AC_R||agl<AC_LO||agl>AC_HI){c.hold=0;G.prompt={k:'ui.ac_aim',v:{lo:AC_LO,hi:AC_HI},age:0};continue}
    c.hold+=dt;G.prompt={k:'ui.ac_drop',v:{p:Math.min(100,Math.round(c.hold/AC_HOLD*100))},age:0};if(c.hold>=AC_HOLD){c.st=1;c.fuse=0;J.ch--;radio('pilot','pilot.ac_drop',{s:AC_FUSE});acMarks();saveCareer()}}}
function acDay(){const J=acOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.ac=null;acMarks();saveCareer()}return}const se=seasonOf&&seasonOf();if(se!=='winter')return;if(CAR.day>6&&Math.random()<.05)acStart()}
function acHTML(){const J=acOf();if(!J&&!CAR.acN)return'';const K=CAR.acK||{safe:0,resort:0,storm:0};let s=`<div class="item"><b>${th('ac.title')}</b>`+(CAR.acN?` ${chip(th('ac.n',{a:K.safe,b:K.resort,c:K.storm}),'#cfe6ff')}`:'');
  if(!J)return s+`<p>${th('ac.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('ac.offer',{town:siteName(J.town),cr:nf(J.per*4),s:AC_LIMIT})}</p>`+B(th('ac.take'),()=>{acTake();renderUI()},{k:'actake'})+'</div>';
  const left=J.cs.filter(c=>c.st!==2).length,sl=Math.max(0,Math.round(AC_LIMIT-J.t));
  return s+`<p>${th(J.ch?'ac.drop':'ac.load',{count:left,town:siteName(J.town),s:sl})}</p>`+B(th('ac.resort',{cr:nf(J.per*5)}),()=>{acResort();renderUI()},{k:'acresort'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+acHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='accornice')return d2(e,s);const J=acOf(),c=J&&J.cs[e.i];if(!c||c.st===2)return;drawMesh(MESH.boulder||MESH.crate,model(e.x,e.y+1,e.z,.3,0,0,4,1.6,2.5),[.95,.97,1]);
  if(c.st===1)drawMesh(MESH.drum,model(e.x,e.y+3,e.z,0,0,0,.6,.5,.6),[.8,.2,.1])}}
