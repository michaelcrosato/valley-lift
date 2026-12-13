// ---------------------------------------------------------------- manhunts: someone has broken out of a town's lockup and is running for the hills. The town's watch pays you to keep eyes on him until their people on foot catch up. By night that means the searchlight; he knows it, and he runs from the beam, ducks under cover and sometimes shoots back
const MH_NEED=45,MH_LOSE=60,MH_T=420;
const mhOf=()=>CAR&&CAR.mh||null;
function mhMake(){const T=towns().filter(s=>!(FAC[s.own]&&hostileTo(s.own)));const s=pick(T);if(!s)return null;let p=null;
  for(let i=0;i<30&&!p;i++){const a=rnd(0,TAU),d=rnd(500,1200),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85||terrH(x,z)<=WATER+1)continue;p={x,z,a}}if(!p)return null;
  return{site:s.id,x:p.x,z:p.z,hd:p.a,st:'wait',lit:0,dark:0,hide:0,t:MH_T,armed:Math.random()<.3?1:0,per:Math.round((600+CAR.pilot.lvl*50)/50)*50,due:CAR.day+1}}
function mhTake(){const o=CAR.mhOff;if(!o||mhOf())return'no';o.due=CAR.day+1;CAR.mh=o;CAR.mhOff=null;radio('ops','ops.mh_go',{place:siteName(o.site)});mhEnts();mhMarks();saveCareer();return'ok'}
function mhMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.mh2);const J=mhOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:J.st==='wait'?'mark.mh_last':'mark.mh_man',mh2:1})}
function mhEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='mhman');const J=mhOf();if(!J)return;G.ents.push({k:'mhman',x:J.x,z:J.z,y:terrH(J.x,J.z),ry:J.hd})}
function mhSeen(h,J){if(!h||!h.alive||h.kind!=='heli')return false;const agl=h.y-terrH(h.x,h.z),d=Math.hypot(J.x-h.x,J.z-h.z);
  if(nightK()>.4){const B=G.beam;return !!(B&&Math.hypot(B.x-J.x,B.z-J.z)<B.r+6)||(d<16&&agl<40)}return d<60&&agl<110&&!J.hide}
function mhEnd(ok){const J=mhOf();if(!J)return 0;CAR.mh=null;const s=SITE[J.site];let pay=0;
  if(ok){pay=J.per+(J.armed?200:0);money(pay);addXP(20);if(s&&FAC[s.own])addRep(s.own,2,true);CAR.mhN=(CAR.mhN||0)+1;radio('ops','ops.mh_caught',{cr:nf(pay)});logE('log.mh_caught',{place:siteName(J.site),cr:nf(pay)})}
  else{if(s&&FAC[s.own])addRep(s.own,-1,true);radio('ops','ops.mh_gone');logE('log.mh_gone',{place:siteName(J.site)})}if(G)G.ents=G.ents.filter(e=>e.k!=='mhman');mhMarks();saveCareer();return pay}
function updHunt2(dt){const J=mhOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.mh2))mhMarks();const e=G.ents.find(q=>q.k==='mhman');if(!e)return mhEnts();const h=HL;
  if(J.st==='wait'){if(h&&h.alive&&Math.hypot(h.x-J.x,h.z-J.z)<600){J.st='on';radio('pilot','pilot.mh_on')}return}
  J.t-=dt;const seen=mhSeen(h,J);
  if(seen){J.lit+=dt;J.dark=0;if(J.hide>0)J.hide=0;const ax=J.x-h.x,az=J.z-h.z;const want=Math.atan2(az,ax);J.hd+=clamp(((want-J.hd+Math.PI*3)%TAU)-Math.PI,-1,1)*dt*1.5;
    if(J.armed&&Math.hypot(ax,az)<70&&Math.random()<dt*.5){hurt(h,(h.S.hull||100)*.03);emit(J.x,terrH(J.x,J.z)+1.5,J.z,0,0,0,.2,.3,.6,1,.85,.4,0,0,0);radio('pilot','pilot.mh_shots')}
    G.prompt={k:'ui.mh_lit',v:{n:Math.min(99,Math.round(J.lit/MH_NEED*100))},age:0}}
  else{J.dark+=dt;if(J.dark>MH_LOSE*.5&&J.dark-dt<=MH_LOSE*.5)radio('pilot','pilot.mh_losing');if(Math.random()<dt*.08)J.hide=rnd(4,9);G.prompt={k:'ui.mh_find',v:{s:Math.ceil(MH_LOSE-J.dark)},age:0}}
  if(J.hide>0)J.hide-=dt;else{const sp=seen?4.5:2.6;let nx=J.x+Math.cos(J.hd)*sp*dt,nz=J.z+Math.sin(J.hd)*sp*dt;if(terrH(nx,nz)<=WATER+.5||Math.abs(nx)>MAPR*.9||Math.abs(nz)>MAPR*.9){J.hd+=Math.PI*.6;nx=J.x;nz=J.z}J.x=nx;J.z=nz;if(Math.random()<dt*.2)J.hd+=rnd(-.6,.6)}
  e.x=J.x;e.z=J.z;e.y=terrH(J.x,J.z);e.ry=-J.hd+Math.PI/2;G.mhT=(G.mhT||0)-dt;if(G.mhT<=0){G.mhT=1;mhMarks()}
  if(J.lit>=MH_NEED)mhEnd(true);else if(J.dark>=MH_LOSE||J.t<=0)mhEnd(false)}
function mhDay(){const J=mhOf();if(J){if(CAR.day>J.due)mhEnd(false);return}if(CAR.mhOff&&CAR.day>CAR.mhOff.due)CAR.mhOff=null;if(!CAR.mhOff&&CAR.day>2&&Math.random()<.07)CAR.mhOff=mhMake()}
function mhHTML(){const J=mhOf(),o=CAR.mhOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('mh.title')}</b>`+(CAR.mhN?` ${chip(th('mh.n',{count:CAR.mhN}),'#ffd8a8')}`:'');
  if(J)s+=`<p>${th(J.st==='wait'?'mh.wait':'mh.on',{place:siteName(J.site),n:Math.round(J.lit/MH_NEED*100)})}</p><p class="small">${th('mh.how',{s:MH_NEED})}</p>`;
  else s+=`<p>${th('mh.offer',{place:siteName(o.site),cr:nf(o.per)})}</p><p class="small">${th('mh.how',{s:MH_NEED})}</p>`+B(th('mh.take'),()=>{mhTake();renderUI()},{k:'mht',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+mhHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='mhman')return d2(e,s);drawMesh(MESH.soldier,model(e.x,e.y,e.z,e.ry,0,0,1),[1,.55,.15])}}
