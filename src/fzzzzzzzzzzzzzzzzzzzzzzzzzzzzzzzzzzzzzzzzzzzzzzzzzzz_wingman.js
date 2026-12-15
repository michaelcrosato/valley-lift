// ---------------------------------------------------------------- the wingman: put a spare helicopter in the air beside you, flown by one of your people. It keeps station off your side, fires on anything hostile near it, and can be shot down. The pilot draws a day's flying fee while it is up
const jtOf=()=>CAR&&CAR.jt||null;
const JT_OFF=26,JT_SPD=75,JT_RANGE=450,JT_THREAT=500;
function jtSpares(){if(!CAR)return[];return CAR.gar.filter(g=>g.u!==CAR.act&&VEH[g.v]&&VEH[g.v].kind==='heli'&&g.hull>0)}
function jtPilots(){if(!CAR)return[];return CAR.crew.filter(m=>m.st==='ok'&&!m.away)}
const jtFee=()=>40+CAR.pilot.lvl*10;
const jtVeh=J=>CAR.gar.find(g=>g.u===J.u)||null;
const jtMan=J=>CAR.crew.find(m=>m.id===J.m)||null;
function jtUp(){if(jtOf())return'no';const g=jtSpares().sort((a,b)=>b.hull-a.hull)[0];if(!g)return'veh';const ps=jtPilots();const m=ps.find(x=>x.role==='gunner')||ps[0];if(!m)return'crew';
  CAR.jt={u:g.u,m:m.id,hp:g.hull,max:vstats(g).hull};radio('ops','ops.jt_up',{name:mercName(m),veh:vehName(g.v)});if(G)G.ents=G.ents.filter(e=>e.k!=='jtwing');saveCareer();return'ok'}
function jtDown(why){const J=jtOf();if(!J)return;const g=jtVeh(J),m=jtMan(J);
  if(why==='lost'){if(g)g.hull=0;if(m){m.st='hurt';m.hp=30}radio('ops','ops.jt_lost',{name:m?mercName(m):'',veh:g?vehName(g.v):''});logE('log.jt_lost',{name:m?mercName(m):''});CAR.jtL=(CAR.jtL||0)+1;
    const e=G&&G.ents.find(x=>x.k==='jtwing');if(e)for(let i=0;i<14;i++)emit(e.x,e.y,e.z,rnd(-4,4),rnd(2,8),rnd(-4,4),rnd(2,4),3,9,.12,.1,.1,.4,2,-.2)}
  else{if(g)g.hull=Math.max(1,Math.round(J.hp));radio('ops','ops.jt_home',{name:m?mercName(m):''})}
  CAR.jt=null;if(G)G.ents=G.ents.filter(e=>e.k!=='jtwing');saveCareer();return why}
function jtFire(e,J){let best=null,bd=JT_RANGE;for(const t of G.ents){if(!isTgt(t)||!entHostile(t))continue;const d=Math.hypot(t.x-e.x,t.y-e.y,t.z-e.z);if(d<bd){bd=d;best=t}}if(!best)return null;
  const g=jtVeh(J),S=g?vstats(g):null,dmg=(S&&S.gun?S.gun.dmg:8)*1.5;for(let i=1;i<=8;i++){const k=i/8;emit(e.x+(best.x-e.x)*k,e.y+(best.y+1-e.y)*k,e.z+(best.z-e.z)*k,0,0,0,.08,.6,.4,1,.85,.4,0,2,0)}
  if(Math.random()<.5)hitEnt(best,dmg,true);J.shots=(J.shots||0)+1;return best}
function updWingman(dt){const J=jtOf();if(!J||!G||state!=='play')return;if(CAR.act===J.u){jtDown('home');return}const h=HL;
  let e=G.ents.find(x=>x.k==='jtwing');if(!e){const sx=h?h.x+20:SITE.base.x,sz=h?h.z+20:SITE.base.z;e={k:'jtwing',x:sx,y:terrH(sx,sz)+(h&&!h.onGround?h.y-terrH(h.x,h.z):1),z:sz,a:0,cd:0,tt:1};G.ents.push(e)}
  if(!h||!h.alive)return;const ax=h.ax||[1,0,0],az=h.az||[0,0,1];let tx=h.x+ax[0]*JT_OFF+az[0]*10,tz=h.z+ax[2]*JT_OFF+az[2]*10;
  const gy=terrH(tx,tz),ty=h.onGround?gy+1:Math.max(h.y,gy+15);const dx=tx-e.x,dy=ty-e.y,dz=tz-e.z,d=Math.hypot(dx,dy,dz);
  if(d>.05){const st=Math.min(d,JT_SPD*dt*(d>80?1.6:1));e.x+=dx/d*st;e.y+=dy/d*st;e.z+=dz/d*st;if(Math.hypot(dx,dz)>2)e.a=Math.atan2(dx,dz)}e.y=Math.max(e.y,terrH(e.x,e.z)+1);
  e.cd-=dt;if(e.cd<=0){e.cd=.5;jtFire(e,J)}
  e.tt-=dt;if(e.tt<=0){e.tt=1;let n=0;for(const t of G.ents){if(isTgt(t)&&entHostile(t)&&Math.hypot(t.x-e.x,t.z-e.z)<JT_THREAT)n++}
    if(n&&Math.random()<Math.min(.5,.08*n)){J.hp-=rnd(4,10)*(1-pstat('wing'));if(J.hp<=0){jtDown('lost');return}if(J.hp<J.max*.3&&!J.warned){J.warned=1;const m=jtMan(J);radio('ops','ops.jt_hurt',{name:m?mercName(m):''})}}}}
function jtDay(){const J=jtOf();if(!J)return;money(-jtFee());CAR.jtD=(CAR.jtD||0)+1}
function jtHTML(){const J=jtOf();let s=`<div class="item"><b>${th('jt.title')}</b>`;
  if(J){const g=jtVeh(J),m=jtMan(J);return s+`<p>${th('jt.on',{name:m?mercName(m):'',veh:g?vehName(g.v):'',hp:Math.max(0,Math.round(J.hp)),max:Math.round(J.max)})}</p>`+B(th('jt.home'),()=>{jtDown('home');renderUI()},{k:'jthome'})+'</div>'}
  const sp=jtSpares().length,ps=jtPilots().length;if(!sp)return s+`<p>${th('jt.noveh')}</p></div>`;if(!ps)return s+`<p>${th('jt.nocrew')}</p></div>`;
  return s+`<p>${th('jt.off',{cr:nf(jtFee())})}</p>`+B(th('jt.up'),()=>{jtUp();renderUI()},{k:'jtup'})+'</div>'}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+jtHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='jtwing'){const J=jtOf(),g=J?jtVeh(J):null,v=g?g.v:'heron',sc=v==='ox'?1.32:v==='shrike'?.92:v==='wren'?.74:v==='stork'?1.12:v==='kestrel'?.96:1;const M=model(e.x,e.y,e.z,e.a,0,0,sc);drawMesh(MESH.heli,M,[.55,.6,.52]);drawMesh(MESH.rotor,M4.mul(M,model(0,HUB,0,G.t*20,0,0,1)),[.2,.2,.2]);return}return d2(e,s)}}
