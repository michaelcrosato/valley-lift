// ---------------------------------------------------------------- locust swarms: in a hot summer or autumn a swarm rises in the far fields and drifts on the wind toward a town. If it gets there it strips the fields and food runs short. Fly through it low with the spray rig to thin it out. By night the swarm settles on the ground, where the spray works twice as well
const LCS_HP=100;
const lcsOf=()=>CAR&&CAR.lcs||null;
function lcsStart(){const T=towns();const s=pick(T);if(!s)return null;for(let k=0;k<30;k++){const a=rnd(0,TAU),d=rnd(2600,3400),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;
  if(Math.abs(x)>MAPR*.95||Math.abs(z)>MAPR*.95||terrH(x,z)<=WATER+2)continue;CAR.lcs={town:s.id,x,z,hp:LCS_HP,day:CAR.day+3,sp:0};radio('ops','ops.lcs_go',{place:siteName(s.id)});lcsMarks();saveCareer();return CAR.lcs}return null}
function lcsMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.lcs2);const L=lcsOf();if(L)G.marks.push({x:L.x,z:L.z,k:'mark.lcs',lcs2:1})}
const lcsR=L=>60+L.hp*1.2;
function lcsEnd(why){const L=lcsOf();if(!L)return;CAR.lcs=null;const s=SITE[L.town];
  if(why==='kill'){const pay=Math.round((600+CAR.pilot.lvl*30)/10)*10;money(pay);addXP(30);if(FAC[s.own])addRep(s.own,2,true);addRep('relief',1,true);CAR.lcsN=(CAR.lcsN||0)+1;radio('ops','ops.lcs_kill',{place:siteName(L.town),cr:nf(pay)});logE('log.lcs_kill',{place:siteName(L.town),cr:nf(pay)})}
  else if(why==='hit'){const k=L.hp>=50?1.6:1.3;CAR.lcsHit={town:L.town,day:CAR.day+6,k};if(FAC[s.own])addRep(s.own,-1,true);radio('ops','ops.lcs_hit',{place:siteName(L.town)});logE('log.lcs_hit',{place:siteName(L.town)})}
  else radio('ops','ops.lcs_gone');lcsMarks();saveCareer()}
function updLcs(dt){const L=lcsOf();if(!L||!G||state!=='play')return;if(!G.marks.some(k=>k.lcs2))lcsMarks();const s=SITE[L.town];const roost=nightK()>.5;
  if(!roost){const dx=s.x-L.x,dz=s.z-L.z,d=Math.hypot(dx,dz)||1,w=windV();L.x+=(dx/d*3+w[0]*.1)*dt;L.z+=(dz/d*3+w[1]*.1)*dt;if(d<150){lcsEnd('hit');return}}
  G.lcsT=(G.lcsT||0)-dt;if(G.lcsT<=0){G.lcsT=1;lcsMarks()}
  const h=HL;if(!h||!h.alive)return;const dh=Math.hypot(h.x-L.x,h.z-L.z),R=lcsR(L);
  if(dh<2500){const y0=terrH(L.x,L.z),top=roost?6:40;for(let i=0;i<Math.min(40,dt*120);i++){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*R,x=L.x+Math.cos(a)*r,z=L.z+Math.sin(a)*r;
    emit(x,Math.max(y0,terrH(x,z))+rnd(1,top),z,rnd(-2,2),rnd(-.5,.5),rnd(-2,2),1.5,.18,.12,.25,.22,.08,.2,1,0)}}
  const agl=h.y-terrH(h.x,h.z);if(dh>R||agl>120||h.onGround)return;
  h.hull=Math.max(1,h.hull-.3*dt);const g=h.g,sp=Math.hypot(h.vx,h.vz);
  if(!(g&&g.spray)){G.prompt={k:'ui.lcs_nogear',age:0};return}
  if(!((CAR.sprTank||0)>0)){G.prompt={k:'ui.spr_empty',age:0};return}
  if(agl<40&&sp>10){CAR.sprTank=Math.max(0,CAR.sprTank-dt);L.hp-=4*(roost?2:1)*dt;G.prompt={k:'ui.lcs_spray',v:{n:Math.max(0,Math.round(L.hp))},age:0};
    for(let i=0;i<3;i++)emit(h.x,h.y-1.5,h.z,rnd(-3,3),-4,rnd(-3,3),1,.6,1.4,.85,.9,.8,.5,1,1);if(L.hp<=0)lcsEnd('kill')}
  else G.prompt={k:'ui.lcs_low',age:0}}
function lcsDay(){const L=lcsOf();if(L){if(CAR.day>L.day)lcsEnd('gone');return}if(CAR.lcsHit&&CAR.day>CAR.lcsHit.day)CAR.lcsHit=null;const se=seasonOf();
  if(CAR.day>4&&(se==='summer'||se==='autumn')&&Math.random()<.07)lcsStart()}
function lcsHTML(){const L=lcsOf(),H=CAR.lcsHit;if(!L&&!H)return'';let s=`<div class="item"><b>${th('lcs.title')}</b>`+(CAR.lcsN?` ${chip(th('lcs.n',{count:CAR.lcsN}),'#cfe8a0')}`:'');
  if(L)s+=`<p>${th('lcs.on',{place:siteName(L.town),n:Math.round(Math.hypot(SITE[L.town].x-L.x,SITE[L.town].z-L.z)/100)/10,pct:Math.max(0,Math.round(L.hp))})}</p><p class="small">${th('lcs.how')}</p>`;
  if(H)s+=`<p class="warn small">${th('lcs.short',{place:siteName(H.town)})}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+lcsHTML()}
{const f=midPrice;midPrice=function(s,g){const H=CAR&&CAR.lcsHit;return f(s,g)*(H&&s&&s.id===H.town&&g==='food'?H.k:1)}}
