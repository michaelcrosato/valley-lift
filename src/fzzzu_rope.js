// ---------------------------------------------------------------- the ropeway: one town runs a cable line up to a summit. Its wire is a standing hazard to fly near, and when the drive fails the cabin hangs stuck mid-span. Winch the riders out one at a time over the cabin, or fly a mechanic up to the top station to get the line running again
const RW_SEG=24,RW_T=7;
const rwOf=()=>CAR&&CAR.rw||null;
function rwPt(L,t){const len=Math.hypot(L.bx-L.ax,L.bz-L.az);return{x:lerp(L.ax,L.bx,t),z:lerp(L.az,L.bz,t),y:lerp(L.ay,L.by,t)-len*.03*4*t*(1-t)}}
function rwLine(){if(!CAR)return null;if(CAR.rwL!==undefined)return CAR.rwL||null;let best=null;const T=towns().slice().sort(()=>Math.random()-.5);
  for(const s of T){if(best)break;const h0=terrH(s.x,s.z);for(let k=0;k<50&&!best;k++){const a=rnd(0,TAU),d=rnd(900,1600),bx=s.x+Math.cos(a)*d,bz=s.z+Math.sin(a)*d;if(Math.abs(bx)>MAPR*.9||Math.abs(bz)>MAPR*.9)continue;
    const hb=terrH(bx,bz);if(hb<=WATER+2||hb-h0<100)continue;const ax=s.x+Math.cos(a)*70,az=s.z+Math.sin(a)*70;if(terrH(ax,az)<=WATER+1)continue;
    const L={town:s.id,ax,az,ay:terrH(ax,az)+14,bx,bz,by:hb+14};let ok=true;for(let t=.05;t<.96&&ok;t+=.03){const p=rwPt(L,t);if(p.y-terrH(p.x,p.z)<6)ok=false}if(ok)best=L}}
  CAR.rwL=best||0;return best}
function rwDist(L,x,y,z){let m=1e9;for(let i=0;i<RW_SEG;i++){const p=rwPt(L,i/RW_SEG),q=rwPt(L,(i+1)/RW_SEG);const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z,l2=dx*dx+dy*dy+dz*dz;
  const u=clamp(((x-p.x)*dx+(y-p.y)*dy+(z-p.z)*dz)/l2,0,1);m=Math.min(m,Math.hypot(p.x+dx*u-x,p.y+dy*u-y,p.z+dz*u-z))}return m}
function rwEnts(){if(!G)return;const L=rwLine();if(!L||G.ents.some(e=>e.k==='rwtow'))return;
  G.ents.push({k:'rwtow',x:L.ax,z:L.az,y:terrH(L.ax,L.az)},{k:'rwtow',x:L.bx,z:L.bz,y:terrH(L.bx,L.bz)});
  for(let i=0;i<RW_SEG;i++){const p=rwPt(L,i/RW_SEG),q=rwPt(L,(i+1)/RW_SEG);G.ents.push({k:'rwseg',x:(p.x+q.x)/2,y:(p.y+q.y)/2,z:(p.z+q.z)/2,p,q})}
  for(let i=0;i<2;i++)G.ents.push({k:'rwcab',i,x:L.ax,z:L.az,y:L.ay})}
function rwMake(){const L=rwLine();if(!L)return null;return{f:rnd(.35,.7),n:4+(Math.random()*5|0),per:Math.round((180+CAR.pilot.lvl*10)/10)*10,due:CAR.day+1}}
function rwTake(){const o=CAR.rwOff;if(!o||rwOf())return'no';CAR.rw=Object.assign(o,{up:0,aboard:0,saved:0,t:0,mech:0});CAR.rwOff=null;const L=rwLine();radio('ops','ops.rw_go',{place:siteName(L.town),count:o.n});rwMarks();saveCareer();return'ok'}
function rwMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.rw2);const J=rwOf(),L=rwLine();if(!J||!L)return;
  if(J.up<J.n){const c=rwPt(L,J.f);G.marks.push({x:c.x,z:c.z,k:'mark.rw_cab',rw2:1})}if(J.mech===1)G.marks.push({x:L.bx,z:L.bz,k:'mark.rw_top',rw2:1});
  if(J.aboard||J.mech===0)G.marks.push({x:L.ax,z:L.az,k:'mark.rw_town',rw2:1})}
function rwEnd(){const J=rwOf(),L=rwLine();if(!J)return;CAR.rw=null;const s=SITE[L.town];if(J.saved){deed('mercy',1);addXP(20+J.saved*8);if(FAC[s.own])addRep(s.own,1,true);CAR.rwN=(CAR.rwN||0)+J.saved}else if(FAC[s.own])addRep(s.own,-1,true);
  radio('ops',J.saved?'ops.rw_done':'ops.rw_none',{count:J.saved});logE('log.rw_done',{place:siteName(L.town),count:J.saved});rwMarks();saveCareer()}
function rwAction(h){const J=rwOf(),L=rwLine();if(!J||!L||!G||!landedOK(h))return null;
  if(atTown(h,L.town)){if(J.aboard)return{k:'act.rw_hand',v:{count:J.aboard},fn:()=>{const pay=J.aboard*J.per;money(pay);J.saved+=J.aboard;radio('pilot','pilot.rw_hand',{count:J.aboard,cr:nf(pay)});J.aboard=0;if(J.up>=J.n)rwEnd();else{rwMarks();saveCareer()}}};
    if(J.mech===0&&J.up<J.n)return{k:'act.rw_mech',fn:()=>{if(freeSeats(h)-J.aboard<1){G.prompt={k:'ui.tour_seats',v:{count:1},age:0};return}J.mech=1;radio('pilot','pilot.rw_mech');rwMarks();saveCareer()}}}
  if(J.mech===1&&Math.hypot(h.x-L.bx,h.z-L.bz)<70)return{k:'act.rw_fix',fn:()=>{J.mech=2;const rest=J.n-J.up;J.up=J.n;const pay=Math.round(rest*J.per*.5)+250;money(pay);J.saved+=rest;radio('pilot','pilot.rw_fix',{count:rest,cr:nf(pay)});if(!J.aboard)rwEnd();else{rwMarks();saveCareer()}}};
  return null}
function updRope(dt){if(!G||!CAR||state!=='play')return;const L=rwLine();if(!L)return;rwEnts();const J=rwOf();if(J&&!G.marks.some(k=>k.rw2))rwMarks();
  G.rwPh=(G.rwPh||0)+dt;const cabs=G.ents.filter(e=>e.k==='rwcab');for(const c of cabs){let f;if(J&&J.mech<2)f=c.i?1-J.f:J.f;else{const u=(G.rwPh/90+c.i*.5)%1;f=u<.5?u*2:2-u*2}const p=rwPt(L,f);c.x=p.x;c.z=p.z;c.y=p.y-5}
  const h=HL;if(!h||!h.alive||h.onGround)return;G.rwHit=Math.max(0,(G.rwHit||0)-dt);
  if(Math.hypot(h.x-(L.ax+L.bx)/2,h.z-(L.az+L.bz)/2)<1000&&!G.rwHit&&rwDist(L,h.x,h.y,h.z)<6){G.rwHit=3;h.hull=Math.max(1,h.hull-35);boom(h.x,h.y,h.z,1,[1,.85,.5]);radio('pilot','pilot.rw_strike')}
  if(!J||J.up>=J.n)return;const c=rwPt(L,J.f),d=Math.hypot(c.x-h.x,c.z-h.z),dy=h.y-(c.y-5),v=Math.hypot(h.vx,h.vy,h.vz);if(d>40||dy>60||dy<0)return;
  if(!(h.g&&h.g.hoist)){G.prompt={k:'ui.hst_need',age:0};return}
  if(freeSeats(h)-J.aboard<=0){G.prompt={k:'ui.hst_full',age:0};return}
  if(d<8&&dy>10&&dy<28&&v<3){J.t+=dt;G.prompt={k:'ui.rw_hold',v:{n:Math.min(99,Math.round(J.t/RW_T*100)),count:J.up+1},age:0};
    if(J.t>=RW_T){J.t=0;J.up++;J.aboard++;radio('pilot',J.up>=J.n?'pilot.rw_last':'pilot.rw_one',{count:J.up});if(J.up>=J.n)rwMarks();saveCareer()}}
  else{J.t=Math.max(0,J.t-dt*2);if(d<20)G.prompt={k:v>=3?'ui.hst_steady':'ui.rw_over',age:0}}}
function rwDay(){const J=rwOf();if(J){if(CAR.day>J.due){if(J.aboard){J.saved+=J.aboard;money(J.aboard*J.per);J.aboard=0}rwEnd()}return}if(CAR.rwOff&&CAR.day>CAR.rwOff.due)CAR.rwOff=null;
  if(!CAR.rwOff&&CAR.day>2&&Math.random()<(seasonOf()==='winter'?.18:.1))CAR.rwOff=rwMake()}
function rwHTML(){const J=rwOf(),o=CAR.rwOff,L=rwLine();if(!L||(!J&&!o))return'';let s=`<div class="item"><b>${th('rw.title')}</b>`+(CAR.rwN?` ${chip(th('rw.n',{count:CAR.rwN}),'#b7f0b7')}`:'');const g=activeVeh(),has=!!(g&&g.hoist);
  if(J)s+=`<p>${th('rw.on',{place:siteName(L.town),count:J.n-J.up,aboard:J.aboard})}</p><p class="small">${th('rw.how')}</p>`;
  else{s+=`<p>${th('rw.offer',{place:siteName(L.town),count:o.n,cr:nf(o.per)})}</p><p class="small">${th('rw.how')}</p>`;if(!has)s+=`<p class="warn small">${th('hst.need')}</p>`;s+=B(th('rw.take'),()=>{rwTake();renderUI()},{k:'rwt',cls:'primary'})}return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+rwHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='rwtow'){drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,3,1.6,3),[.55,.55,.6]);return}
  if(e.k==='rwseg'){const p=e.p,q=e.q,dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z,l=Math.hypot(dx,dy,dz);drawMesh(MESH.crate,model(e.x,e.y,e.z,Math.atan2(dx,dz),-Math.asin(dy/l),0,.05,.05,l/1.2),[.2,.2,.22]);return}
  if(e.k==='rwcab'){drawMesh(MESH.crate,model(e.x,e.y+2.4,e.z,0,0,0,.05,2.4,.05),[.3,.3,.32]);drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,2.4,2.2,2.4),[.85,.2,.15]);return}return d2(e,s)}}
