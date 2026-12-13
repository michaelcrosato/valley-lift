// ---------------------------------------------------------------- balloon festival: the hot-air balloons go up from a town and drift with the wind. You fly chase: be there when they come down, bring the crews home, and winch out any that land in the water
const BAL_COL=[[.95,.25,.2],[.25,.55,.95],[.98,.8,.15],[.35,.8,.4]];
const balOf=()=>CAR&&CAR.bal||null;
function balMake(){if(wevOn('storm'))return null;const s=pick(SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))));if(!s)return null;const n=3+(Math.random()<.35?1:0);
  return{site:s.id,n,per:Math.round((160+CAR.pilot.lvl*10)/10)*10,due:CAR.day+2,up:0,bals:[],aboard:[]}}
function balTake(){const o=CAR.balOff;if(!o||balOf())return'no';CAR.bal=o;CAR.balOff=null;radio('ops','ops.bal_go',{place:siteName(o.site),count:o.n});balMarks();saveCareer();return'ok'}
function balMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.bal);const D=balOf();if(!D)return;const s=SITE[D.site];
  if(!D.up||D.aboard.length)G.marks.push({x:s.x,z:s.z,k:D.up?'mark.bal_home':'mark.bal_field',bal:1});
  for(const b of D.bals)if(b.ph==='landed'||b.ph==='wet')G.marks.push({x:b.x,z:b.z,k:b.ph==='wet'?'mark.bal_wet':'mark.bal_down',bal:1})}
function balLaunch(D){const s=SITE[D.site],dir=rnd(0,TAU);D.up=1;D.bals=[];for(let i=0;i<D.n;i++){const a=rnd(0,TAU),x=s.x+Math.cos(a)*rnd(20,70),z=s.z+Math.sin(a)*rnd(20,70);
    D.bals.push({i,x,z,y:groundAt(x,z),ph:'climb',top:rnd(250,450),fly:rnd(150,320)*(1+i*.15),t:0,dx:Math.sin(dir+rnd(-.5,.5))*2.5,dz:Math.cos(dir+rnd(-.5,.5))*2.5,seen:0,wet:0,sc:0})}
  if(!G.ents.some(e=>e.k==='balloon'))for(let i=0;i<D.n;i++)G.ents.push({k:'balloon',i,x:0,y:0,z:0});radio('ops','ops.bal_up',{count:D.n});balMarks();saveCareer()}
function balEnd(why){const D=balOf();if(!D)return 0;CAR.bal=null;if(G)G.ents=G.ents.filter(e=>e.k!=='balloon');balMarks();const s=SITE[D.site];let k=0,home=0;for(const b of D.bals)if(b.ph==='home'){k+=b.sc;home++}
  const pay=Math.round(D.per*k/10)*10;if(pay>0)money(pay);CAR.balN=(CAR.balN||0)+home;if(home){addXP(15+home*8);if(FAC[s.own])addRep(s.own,home===D.n?2:home*2>=D.n?1:0,true)}else if(FAC[s.own])addRep(s.own,-1,true);
  radio('pilot','pilot.bal_paid',{cr:nf(pay),count:home});logE('log.bal_done',{place:siteName(D.site),count:home,cr:nf(pay)});saveCareer();return pay}
function updBalloon(dt){const D=balOf();if(!D||!G||state!=='play')return;if(!G.marks||!G.marks.some(k=>k.bal))balMarks();const h=HL,s=SITE[D.site];
  if(!D.up){if(h&&Math.hypot(s.x-h.x,s.z-h.z)<1500)balLaunch(D);return}
  if(!G.ents.some(e=>e.k==='balloon'))for(let i=0;i<D.n;i++)G.ents.push({k:'balloon',i,x:0,y:0,z:0});
  const W=typeof windV==='function'?windV():[0,0];
  for(const b of D.bals){const gy=groundAt(b.x,b.z);
    if(b.ph==='climb'||b.ph==='drift'||b.ph==='down'){b.t+=dt;const vx=W[0]*.95+b.dx,vz=W[1]*.95+b.dz;b.x+=vx*dt;b.z+=vz*dt;b.x=clamp(b.x,-MAPR*.97,MAPR*.97);b.z=clamp(b.z,-MAPR*.97,MAPR*.97);
      const g2=groundAt(b.x,b.z),agl=b.y-g2;
      if(b.ph==='climb'){b.y+=2*dt;if(agl>=b.top)b.ph='drift'}else if(b.ph==='drift'){b.y=Math.max(b.y,g2+60);if(b.t>b.fly){b.ph='down';radio('pilot','pilot.bal_desc',{n:b.i+1})}}
      else{b.y-=1.5*dt;if(b.y<=g2){b.y=g2;const wet=terrH(b.x,b.z)<=WATER;b.ph=wet?'wet':'landed';b.wet=wet?150:0;if(h&&Math.hypot(b.x-h.x,b.z-h.z)<500)b.seen=1;
        radio('pilot',wet?'pilot.bal_wet':b.seen?'pilot.bal_seen':'pilot.bal_landed',{n:b.i+1});balMarks();saveCareer()}}}
    else if(b.ph==='wet'){b.y=WATER+.2;b.wet-=dt;if(b.wet<=0){b.ph='lost';radio('pilot','pilot.bal_lost',{n:b.i+1});balMarks();saveCareer()}}
    else if(b.ph==='landed')b.y=gy}
  if(D.bals.every(b=>b.ph==='home'||b.ph==='lost'))balEnd('done')}
function balAction(h){const D=balOf();if(!D||!G||!D.up)return null;const s=SITE[D.site];
  if(D.aboard.length&&landedOK(h)&&atTown(h,D.site))return{k:'act.bal_drop',v:{count:D.aboard.length},fn:()=>{for(const i of D.aboard){const b=D.bals[i];b.ph='home';b.sc=b.seen?1.25:1}D.aboard=[];radio('pilot','pilot.bal_home');balMarks();saveCareer();if(D.bals.every(b=>b.ph==='home'||b.ph==='lost'))balEnd('done')}};
  const need=(D.aboard.length+1)*2;
  for(const b of D.bals){const d=Math.hypot(b.x-h.x,b.z-h.z);
    if(b.ph==='landed'&&d<60&&landedOK(h))return{k:'act.bal_pick',v:{n:b.i+1},fn:()=>{if(freeSeats(h)<need){G.prompt={k:'ui.tour_seats',v:{count:need},age:0};return}b.ph='aboard';D.aboard.push(b.i);radio('pilot','pilot.bal_pick',{n:b.i+1});balMarks();saveCareer()}};
    if(b.ph==='wet'&&d<25&&!h.onGround&&h.y-Math.max(WATER,terrH(h.x,h.z))<15)return{k:'act.bal_winch',v:{n:b.i+1},fn:()=>{if(freeSeats(h)<need){G.prompt={k:'ui.tour_seats',v:{count:need},age:0};return}b.ph='aboard';b.seen=1;D.aboard.push(b.i);addRep('relief',1,true);radio('pilot','pilot.bal_winch',{n:b.i+1});balMarks();saveCareer()}}}
  return null}
function balDay(){const D=balOf();if(D){if(CAR.day>D.due){for(const i of D.aboard){const b=D.bals[i];b.ph='home';b.sc=b.seen?1.25:1}D.aboard=[];for(const b of D.bals)if(b.ph!=='home')b.ph='lost';balEnd('late')}return}
  if(CAR.balOff&&CAR.day>CAR.balOff.due)CAR.balOff=null;const sn=seasonOf();if(!CAR.balOff&&CAR.day>1&&sn!=='winter'&&Math.random()<(sn==='summer'?.2:.12))CAR.balOff=balMake()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='balloon')return d2(e,s);const D=balOf();if(!D||!D.bals[e.i])return;const b=D.bals[e.i],col=BAL_COL[b.i%BAL_COL.length];
  if(b.ph==='home'||b.ph==='aboard'||b.ph==='lost')return;
  if(b.ph==='landed'||b.ph==='wet'){drawMesh(MESH.crate,model(b.x,b.y,b.z,0,0,0,.9,.8,.9),[.5,.36,.2]);drawMesh(MESH.crate,model(b.x+9,b.y,b.z,.3,0,0,12,.25,6),col);return}
  drawMesh(MESH.ball,model(b.x,b.y+15,b.z,b.t*.05,0,0,8,8,8),col);drawMesh(MESH.ball,model(b.x,b.y+15,b.z,b.t*.05+.8,0,0,8.05,7.6,3),[.95,.93,.88]);
  drawMesh(MESH.crate,model(b.x,b.y,b.z,0,0,0,.9,.8,.9),[.5,.36,.2]);
  for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])drawMesh(MESH.pole,model(b.x+sx*.5,b.y+.9,b.z+sz*.5,0,sz*.25,-sx*.25,.4,.65,.4),[.3,.25,.2]);
  if(b.ph!=='down'&&Math.random()<.05)emit(b.x,b.y+3,b.z,0,2,0,.5,.6,1.5,1,.6,.2,.5,1,0)}}
function balHTML(){const D=balOf(),o=CAR.balOff;if(!D&&!o)return'';let s=`<div class="item"><b>${th('bal.title')}</b>`+(CAR.balN?` ${chip(th('bal.n',{count:CAR.balN}),'#ffd0c8')}`:'');
  if(D){const left=D.bals.filter(b=>b.ph!=='home'&&b.ph!=='lost').length;s+=`<p>${th(!D.up?'bal.wait':D.aboard.length?'bal.aboard':'bal.chase',{place:siteName(D.site),count:D.up?left:D.n})}</p><p class="small">${th('bal.how')}</p>`}
  else s+=`<p>${th('bal.offer',{place:siteName(o.site),count:o.n,cr:nf(o.per)})}</p>`+B(th('bal.take'),()=>{balTake();renderUI()},{k:'balt',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+balHTML()}
