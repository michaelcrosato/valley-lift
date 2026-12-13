// ---------------------------------------------------------------- hail claims: a hailstorm has flattened crops around a town and the authority is paying out to farmers. Fly its assessor low over each damaged farm, then back to town. One farmer will slip you money to tell the assessor their field was worse than it looks
const haOf=()=>CAR&&CAR.ha||null;
const HA_HOLD=4;
function haMake(){const tw=towns();if(!tw.length)return null;const T=pick(tw),F=[];for(let i=0;i<30&&F.length<4;i++){const q=landSpot(T.x,T.z,rnd(500,1400));if(q&&!F.some(f=>Math.hypot(f.x-q.x,f.z-q.z)<250)&&!SITES.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<200))F.push({x:q.x,z:q.z,done:0,t:0})}
  if(F.length<3)return null;return{town:T.id,farms:F,per:Math.round((60+CAR.pilot.lvl*5)/10)*10,st:'wait',bribe:0,crook:Math.random()*F.length|0,due:CAR.day+2}}
function haStart(){if(haOf())return null;const J=haMake();if(!J)return null;CAR.ha=J;radio('ops','ops.ha_call',{town:siteName(J.town),count:J.farms.length});haMarks();if(G)G.haSp=0;saveCareer();return J}
function haMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ha2);const J=haOf();if(!J)return;if(J.st==='wait'||J.farms.every(f=>f.done)){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.ha_town',ha2:1})}
  if(J.st==='up')J.farms.forEach(f=>{if(!f.done)G.marks.push({x:f.x,z:f.z,k:'mark.ha',ha2:1})})}
function haSpawn(){if(!G)return;G.haSp=1;G.ents=G.ents.filter(e=>e.k!=='hafield');const J=haOf();if(J)J.farms.forEach(f=>G.ents.push({k:'hafield',x:f.x,z:f.z,y:terrH(f.x,f.z)}))}
function haBoard(h){const J=haOf();if(!J||J.st!=='wait')return'no';if(h&&freeSeats(h)<1)return'seats';J.st='up';radio('pilot','pilot.ha_board');const f=J.farms[J.crook];if(f)radio('ops','ops.ha_offer',{cr:nf(J.per*2)});haMarks();saveCareer();return'ok'}
function haTake(){const J=haOf();if(!J||J.st!=='up'||J.bribe)return'no';J.bribe=1;money(J.per*2);addRep('front',1,true);radio('pilot','pilot.ha_took');logE('log.ha_bribe',{cr:nf(J.per*2)});saveCareer();return'ok'}
function haHand(){const J=haOf();if(!J||J.st!=='up')return 0;const n=J.farms.filter(f=>f.done).length;if(!n)return 0;const cr=n*J.per;money(cr);addRep('auth',1,true);addRep('front',1,true);
  let caught=false;if(J.bribe&&Math.random()<.3){caught=true;addRep('auth',-3,true)}radio('ops',caught?'ops.ha_caught':'ops.ha_done',{count:n,cr:nf(cr)});logE('log.ha',{count:n,cr:nf(cr)});
  CAR.ha=null;CAR.haN=(CAR.haN||0)+1;haMarks();haSpawn();saveCareer();return cr}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.ha;return fs(h)-(J&&J.st==='up'?1:0)}}
function haAction(h){const J=haOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h)||!atTown(h,J.town))return null;
  if(J.st==='wait')return{k:'act.ha_board',v:{},fn:()=>haBoard(h)};if(J.st==='up'&&J.farms.some(f=>f.done))return{k:'act.ha_hand',v:{count:J.farms.filter(f=>f.done).length},fn:()=>haHand()};return null}
function updHail(dt){const J=haOf();if(!J||!G||state!=='play')return;if(!G.haSp)haSpawn();if(!G.marks.some(k=>k.ha2))haMarks();if(J.st!=='up')return;const h=HL;if(!h||h.kind!=='heli'||h.onGround)return;
  for(const f of J.farms){if(f.done)continue;const d=Math.hypot(f.x-h.x,f.z-h.z);if(d>60){f.t=0;continue}const agl=h.y-terrH(h.x,h.z);
    if(agl>80||Math.hypot(h.vx,h.vz)>12){f.t=0;G.prompt={k:'ui.ha_low',age:0};return}f.t+=dt;G.prompt={k:'ui.ha_look',v:{p:Math.min(100,Math.round(f.t/HA_HOLD*100))},age:0};
    if(f.t>=HA_HOLD){f.done=1;const left=J.farms.filter(x=>!x.done).length;radio('pilot','pilot.ha_noted',{count:left});haMarks()}return}}
function haDay(){const J=haOf();if(J){if(J.st==='wait'&&CAR.day>J.due){CAR.ha=null;haMarks();haSpawn();saveCareer()}return}const se=seasonOf&&seasonOf();if(se!=='summer'&&se!=='spring')return;
  if(CAR.day>5&&Math.random()<(wevOn&&wevOn('storm')?.15:.04))haStart()}
function haHTML(){const J=haOf();if(!J&&!CAR.haN)return'';let s=`<div class="item"><b>${th('ha.title')}</b>`+(CAR.haN?` ${chip(th('ha.n',{count:CAR.haN}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('ha.none')}</p></div>`;if(J.st==='wait')return s+`<p>${th('ha.wait',{town:siteName(J.town),count:J.farms.length,cr:nf(J.per)})}</p></div>`;
  const left=J.farms.filter(f=>!f.done).length;s+=`<p>${th('ha.up',{count:left,town:siteName(J.town)})}</p>`;
  if(!J.bribe)s+=`<p>${th('ha.offer',{cr:nf(J.per*2)})}</p>`+B(th('ha.take',{cr:nf(J.per*2)}),()=>{haTake();renderUI()},{k:'hatake'});else s+=`<p>${th('ha.took')}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+haHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='hafield')return d2(e,s);drawMesh(MESH.pad,model(e.x,e.y+.1,e.z,.3,0,0,8,.05,6),[.55,.5,.25]);for(let i=0;i<6;i++)drawMesh(MESH.pole,model(e.x-20+i*8,e.y,e.z+((i*13)%9)-4,0,i*.4+.6,0,.2,.12,.2),[.5,.55,.25])}}
