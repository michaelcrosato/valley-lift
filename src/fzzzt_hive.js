// ---------------------------------------------------------------- beehive moves: in spring a beekeeper pays to have hives flown out to an orchard to set the fruit. Bees fly by day, so the quiet run is at dusk or night, and a rough or fast flight stirs them up. Stirred hives swarm out of the cabin and are lost, and the orchard pays a bonus later if the hives arrived calm
const hvOf=()=>CAR&&CAR.hv||null;
function hvMake(){const T=towns().filter(s=>!(FAC[s.own]&&hostileTo(s.own)));const s=pick(T);if(!s)return null;
  const D=T.filter(d=>d.id!==s.id&&Math.hypot(d.x-s.x,d.z-s.z)>1500&&Math.hypot(d.x-s.x,d.z-s.z)<4500);const d=pick(D);if(!d)return null;
  const a=rnd(0,TAU),dx=clamp(d.x+Math.cos(a)*500,-MAPR+200,MAPR-200),dz=clamp(d.z+Math.sin(a)*500,-MAPR+200,MAPR-200);
  return{site:s.id,dest:d.id,dx,dz,n:4+(Math.random()*3|0),per:Math.round((110+CAR.pilot.lvl*6)/10)*10,due:CAR.day+3,st:'wait',agit:0,quiet:0,lost:0,warn:0}}
function hvTake(){const o=CAR.hvOff;if(!o||hvOf())return'no';CAR.hv=o;CAR.hvOff=null;radio('ops','ops.hv_go',{place:siteName(o.site),dest:siteName(o.dest),count:o.n});hvBoxes();hvMarks();saveCareer();return'ok'}
function hvMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.hv2);const J=hvOf();if(!J)return;
  if(J.st==='wait'){const s=SITE[J.site];G.marks.push({x:s.x,z:s.z,k:'mark.hv_hives',hv2:1})}else if(J.st==='carry')G.marks.push({x:J.dx,z:J.dz,k:'mark.hv_orchard',hv2:1})}
function hvBoxes(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='hvbox'||e.set);const J=hvOf();if(!J||J.st!=='wait')return;const s=SITE[J.site];
  for(let i=0;i<J.n;i++){const x=s.x+24+(i%3)*3,z=s.z+18+(i/3|0)*3;G.ents.push({k:'hvbox',x,z,y:terrH(x,z)})}}
function hvSetBoxes(x,z,n){if(!G)return;for(let i=0;i<n;i++){const xx=x+(i%3)*3-3,zz=z+(i/3|0)*3+8;G.ents.push({k:'hvbox',set:1,x:xx,z:zz,y:terrH(xx,zz)})}}
function hvEnd(ok){const J=hvOf();if(!J)return 0;CAR.hv=null;const s=SITE[J.site],d=SITE[J.dest];let pay=0;
  if(ok&&J.n>0){pay=Math.round(J.n*J.per*(1-.5*J.agit)*(J.quiet?1.2:1));money(pay);addXP(8+J.n*2);if(FAC[d.own])addRep(d.own,1,true);if(FAC[s.own])addRep(s.own,1,true);
    CAR.hvSet={dest:J.dest,n:J.n,good:J.agit<.4?1:0,day:CAR.day+4};CAR.hvN=(CAR.hvN||0)+1;hvSetBoxes(J.dx,J.dz,J.n)}
  else if(FAC[s.own])addRep(s.own,-1,true);
  radio('ops',pay?'ops.hv_paid':'ops.hv_none',{cr:nf(pay),count:J.n});logE('log.hv_done',{place:siteName(J.site),dest:siteName(J.dest),count:J.n,cr:nf(pay)});
  hvBoxes();hvMarks();saveCareer();return pay}
function hvAction(h){const J=hvOf();if(!J||!G)return null;
  if(J.st==='wait'&&landedOK(h)&&atTown(h,J.site))return{k:'act.hv_load',fn:()=>{if(freeSeats(h)<1){G.prompt={k:'ui.tour_seats',v:{count:1},age:0};return}
    J.st='carry';J.quiet=nightK()>.3?1:0;radio('pilot',J.quiet?'pilot.hv_quiet':'pilot.hv_day',{count:J.n});hvBoxes();hvMarks();saveCareer()}};
  if(J.st==='carry'&&landedOK(h)&&Math.hypot(h.x-J.dx,h.z-J.dz)<60)return{k:'act.hv_drop',fn:()=>hvEnd(1)};
  return null}
function updHive(dt){const J=hvOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.hv2))hvMarks();
  if(J.st==='wait'&&!G.ents.some(e=>e.k==='hvbox'&&!e.set))hvBoxes();if(J.st!=='carry')return;const h=HL;if(!h||!h.alive)return;
  const sp=Math.hypot(h.vx,h.vz);let r=J.quiet?.0015:.006;r+=.006*Math.max(0,(sp-25)/25);if(h.vy<-8)r+=.02;if(wevOn('storm'))r+=.004;J.agit=Math.min(1,J.agit+r*dt);
  if(J.agit>.6&&!J.warn){J.warn=1;radio('pilot','pilot.hv_buzz')}
  if(J.agit>=1){J.n--;J.lost++;J.agit=.55;J.warn=0;radio('pilot','pilot.hv_swarm',{count:J.n});
    for(let i=0;i<30;i++)emit(h.x+rnd(-2,2),h.y+rnd(0,2),h.z+rnd(-2,2),rnd(-3,3),rnd(-1,2),rnd(-3,3),2.5,.25,.15,.25,.2,.05,.6,1,-.1);
    if(J.n<=0)hvEnd(0);else saveCareer()}}
function hvDay(){const J=hvOf();if(J){if(CAR.day>J.due)hvEnd(0);return}
  const S=CAR.hvSet;if(S&&CAR.day>=S.day){CAR.hvSet=null;if(G)G.ents=G.ents.filter(e=>e.k!=='hvbox');if(S.good){const b=S.n*40;money(b);radio('ops','ops.hv_fruit',{place:siteName(S.dest),cr:nf(b)});logE('log.hv_fruit',{place:siteName(S.dest),cr:nf(b)})}}
  if(CAR.hvOff&&CAR.day>CAR.hvOff.due)CAR.hvOff=null;if(!CAR.hvOff&&CAR.day>2&&seasonOf()==='spring'&&Math.random()<.25)CAR.hvOff=hvMake()}
function hvHTML(){const J=hvOf(),o=CAR.hvOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('hv.title')}</b>`+(CAR.hvN?` ${chip(th('hv.n',{count:CAR.hvN}),'#f2d27a')}`:'');
  if(J)s+=`<p>${th('hv.st_'+J.st,{place:siteName(J.site),dest:siteName(J.dest),count:J.n})}</p>`+(J.st==='carry'?`<p class="small">${th('hv.calm',{pct:Math.round((1-J.agit)*100)})}</p>`:`<p class="small">${th('hv.tip')}</p>`);
  else s+=`<p>${th('hv.offer',{place:siteName(o.site),dest:siteName(o.dest),count:o.n,cr:nf(o.per)})}</p><p class="small">${th('hv.tip')}</p>`+B(th('hv.take'),()=>{hvTake();renderUI()},{k:'hvt',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+hvHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='hvbox')return d2(e,s);drawMesh(MESH.crate,model(e.x,e.y+.45,e.z,0,0,0,.6,.45,.5),[.95,.93,.85]);
  drawMesh(MESH.crate,model(e.x,e.y+.95,e.z,0,0,0,.7,.06,.6),[.95,.75,.2])}}
