// ---------------------------------------------------------------- rustlers: a gang has run off a rancher's herd and is driving it into the hills. Find them, deal with the gang, and the cattle are yours to push home to the pen like any muster, for the rancher's reward on top
const RS_SPAWN=1500;
const rsOf=()=>CAR&&CAR.rs||null;
function rsMake(){const H=hdMake();if(!H)return null;const s=SITE[H.site];let cx=0,cz=0;H.cows.forEach(c=>{cx+=c.x;cz+=c.z});cx/=H.cows.length;cz/=H.cows.length;
  const dx=cx-s.x,dz=cz-s.z,d=Math.hypot(dx,dz)||1,ox=dx/d*700,oz=dz/d*700;if(!hdLand(cx+ox,cz+oz))return null;H.cows.forEach(c=>{c.x=+(c.x+ox).toFixed(1);c.z=+(c.z+oz).toFixed(1)});
  const f=pick(FACS.filter(x=>x!=='relief'&&x!==s.own))||pick(FACS);return{H,site:H.site,x:cx+ox,z:cz+oz,f,n:3+(Math.random()*3|0),per:Math.round((500+CAR.pilot.lvl*40)/50)*50,day:CAR.day}}
function rsMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.rs2);const R=rsOf();if(!R)return;G.marks.push({x:R.x,z:R.z,k:'mark.rs_gang',rs2:1})}
function rsSpawn(){const R=rsOf();if(!R||!G||G.rsSp)return;G.rsSp=1;for(let i=0;i<R.n;i++){const a=rnd(0,TAU),d=rnd(10,50);let x=R.x+Math.cos(a)*d,z=R.z+Math.sin(a)*d;if(terrH(x,z)<WATER+1){x=R.x+i*2;z=R.z}
    const e=infantry(x,z,'e',null);e.fac=R.f;e.hunt=1;e.btyG=1;e.grp='rs';G.ents.push(e)}
  R.H.cows.forEach((c,i)=>G.ents.push({k:'rscow',i,x:c.x,z:c.z,y:groundAt(c.x,c.z),ry:rnd(0,TAU),c:c.c,vx:0,vz:0,ph:rnd(0,TAU)}))}
function rsBeat(){const R=rsOf();if(!R)return 0;CAR.rs=null;const pay=R.per;money(pay);addXP(20);const s=SITE[R.site];if(s&&FAC[s.own])addRep(s.own,1,true);CAR.rsN=(CAR.rsN||0)+1;
  if(G){G.rsSp=0;G.ents=G.ents.filter(e=>e.k!=='rscow')}rsMarks();
  if(!hdOf()){const H=R.H;H.due=CAR.day+3;CAR.hd=H;CAR.hdOff=null;hdEnts();hdMarks();radio('ops','ops.rs_beat_herd',{cr:nf(pay),place:siteName(R.site),count:H.cows.length})}
  else{money(200);radio('ops','ops.rs_beat',{cr:nf(pay+200)})}logE('log.rs_beat',{place:siteName(R.site),cr:nf(pay)});saveCareer();return pay}
function updRustle(dt){const R=rsOf();if(!R||!G||state!=='play')return;if(!G.marks.some(k=>k.rs2))rsMarks();const h=HL;
  if(!G.rsSp){if(h&&Math.hypot(h.x-R.x,h.z-R.z)<RS_SPAWN)rsSpawn();return}
  const alive=G.ents.filter(e=>e.grp==='rs'&&e.hp>0).length;if(!alive){rsBeat();return}
  const s=SITE[R.site],dx=R.x-s.x,dz=R.z-s.z,d=Math.hypot(dx,dz)||1,vx=dx/d*1.2,vz=dz/d*1.2;if(hdLand(R.x+vx*dt*20,R.z+vz*dt*20)){R.x+=vx*dt;R.z+=vz*dt;R.H.cows.forEach(c=>{c.x+=vx*dt;c.z+=vz*dt})}
  G.ents.forEach(e=>{if(e.k==='rscow'){const c=R.H.cows[e.i];if(c){e.x=c.x;e.z=c.z;e.y=groundAt(e.x,e.z);e.ry=Math.atan2(vx,vz)}}})}
function rsDay(){const R=rsOf();if(R){if(CAR.day-R.day>3){CAR.rs=null;const s=SITE[R.site];if(s&&FAC[s.own])addRep(s.own,-1,true);if(G){G.rsSp=0;G.ents=G.ents.filter(e=>e.k!=='rscow'&&e.grp!=='rs')}radio('ops','ops.rs_gone',{place:siteName(R.site)});rsMarks()}return}
  if(CAR.day>3&&!hdOf()&&!CAR.hdOff&&Math.random()<.05){const o=rsMake();if(o){CAR.rs=o;if(G)G.rsSp=0;radio('ops','ops.rs_up',{place:siteName(o.site),count:o.H.cows.length,cr:nf(o.per)});rsMarks()}}}
function rsHTML(){const R=rsOf();if(!R&&!CAR.rsN)return'';let s=`<div class="item"><b>${th('rs.title')}</b>`+(CAR.rsN?` ${chip(th('rs.n',{count:CAR.rsN}),'#e8c8a0')}`:'');
  if(R)s+=`<p>${th('rs.on',{place:siteName(R.site),count:R.H.cows.length,cr:nf(R.per)})}</p><p class="small">${th('rs.how')}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+rsHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='rscow')return d2(e,s);return d2(Object.assign({},e,{k:'cow'}),s)}}
