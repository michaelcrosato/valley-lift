// ---------------------------------------------------------------- the knife ridge: a walker has broken an ankle on a ridge so sharp there is nowhere to land. Bring one skid down onto the rock and hold the hover there, steady, while they crawl aboard, with gusts tugging at you. Set the aircraft down and the tail swings into the rock. Then fly them to any town
const zfOf=()=>CAR&&CAR.zf||null;
const ZF_R=8,ZF_SKID=1,ZF_HS=.8,ZF_VY=.5,ZF_HOLD=8,ZF_TOWN=60,ZF_GUST=.6,ZF_LIMIT=900;
function zfMake(){const tw=towns();for(let k=0;k<400;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(1500,4500),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;const g=terrH(x,z);if(g<(k<350?WATER+60:WATER+10))continue;
    const need=k<200?4:k<300?2.5:-99;for(let i=0;i<4;i++){const t=i*Math.PI/4,px=Math.cos(t)*12,pz=Math.sin(t)*12;if(g-terrH(x+px,z+pz)>need&&g-terrH(x-px,z-pz)>need)return{town:T.id,x,z,g,st:'offer',ph:'go',hold:0,gust:0,scr:0,down:false,t:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}}return null}
function zfStart(){if(zfOf())return null;const J=zfMake();if(!J)return null;CAR.zf=J;radio('ops','ops.zf_call',{town:siteName(J.town)});zfMarks();saveCareer();return J}
function zfTake(){const J=zfOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.zf_take');zfEnts();zfMarks();saveCareer();return'ok'}
function zfMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.zf2);const J=zfOf();if(!J||J.ph==='carry')return;G.marks.push({x:J.x,z:J.z,k:'mark.zf_ridge',zf2:1})}
function zfEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='zfwalker');const J=zfOf();if(!J||J.st!=='on'||J.ph==='carry')return;G.ents.push({k:'zfwalker',x:J.x,y:J.g,z:J.z})}
function zfFinish(how){const J=zfOf();if(!J)return;let cr=0;if(how==='saved'){cr=J.per*3;if(!J.scr)cr+=J.per;deed('mercy',1);addXP(5)}else addXP(1);if(cr)money(cr);
  radio('ops','ops.zf_'+how,{cr:nf(cr)});logE('log.zf',{cr:nf(cr)});CAR.zfN=(CAR.zfN||0)+1;CAR.zfK=CAR.zfK||{saved:0,late:0};if(CAR.zfK[how]!=null)CAR.zfK[how]++;CAR.zf=null;if(G)G.ents=G.ents.filter(e=>e.k!=='zfwalker');zfMarks();saveCareer()}
function updKnifeRidge(dt){const J=zfOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.zf2)&&J.ph!=='carry')zfMarks();if(J.ph!=='carry'&&!G.ents.some(e=>e.k==='zfwalker'))zfEnts();J.t+=dt;if(J.t>ZF_LIMIT){zfFinish('late');return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;
  if(J.ph==='carry'){let best=null,bd=1e9;for(const T of towns()){const d=Math.hypot(h.x-T.x,h.z-T.z);if(d<bd){bd=d;best=T}}if(best&&bd<ZF_TOWN&&landedOK(h)){zfFinish('saved');return}if(best)G.prompt={k:'ui.zf_carry',v:{town:siteName(best.id),d:Math.round(bd)},age:0};return}
  const d=Math.hypot(h.x-J.x,h.z-J.z);
  if(d<20&&h.onGround){if(!J.down){J.down=true;J.scr++;hurt(h,8,'tail');radio('pilot','pilot.zf_scrape')}J.hold=0;return}J.down=false;
  if(d<30){J.gust-=dt;if(J.gust<=0){J.gust=1.5;h.vx=(h.vx||0)+rnd(-ZF_GUST,ZF_GUST);h.vz=(h.vz||0)+rnd(-ZF_GUST,ZF_GUST)}}
  const sk=h.agl==null?h.y-terrH(h.x,h.z):h.agl,ok=d<ZF_R&&sk>=0&&sk<=ZF_SKID&&Math.hypot(h.vx||0,h.vz||0)<ZF_HS&&Math.abs(h.vy||0)<ZF_VY;
  J.hold=ok?J.hold+dt:Math.max(0,J.hold-dt*2);if(J.hold>=ZF_HOLD){J.ph='carry';radio('pilot','pilot.zf_aboard');zfEnts();zfMarks();saveCareer();return}
  if(d<60)G.prompt={k:'ui.zf_hold',v:{h:(Math.round(sk*10)/10),d:Math.round(d),p:Math.round(J.hold/ZF_HOLD*100)},age:0};else G.prompt={k:'ui.zf_go',v:{d:Math.round(d)},age:0}}
function zfDay(){const J=zfOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.zf=null;zfMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)zfStart()}
function zfHTML(){const J=zfOf();if(!J&&!CAR.zfN)return'';const K=CAR.zfK||{saved:0,late:0};let s=`<div class="item"><b>${th('zf.title')}</b>`+(CAR.zfN?` ${chip(th('zf.n',{a:K.saved,b:K.late}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('zf.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('zf.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('zf.take'),()=>{zfTake();renderUI()},{k:'zftake'})+'</div>';
  return s+`<p>${th('zf.'+J.ph)}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+zfHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='zfwalker'){drawMesh(MESH.soldier,model(e.x,e.y,e.z,0,Math.PI/2*.9,0,1),[.85,.4,.15]);return}return d2(e,s)}}
