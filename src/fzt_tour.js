// ---------------------------------------------------------------- sightseeing flights: take paying passengers to see the valley's peaks, lakes and oddities, gently, and build a name for it
const tourOf=()=>CAR&&CAR.tour||null;
const tourStars=()=>{const r=CAR.tourRep||[];return r.length?r.reduce((a,b)=>a+b,0)/r.length:0};
function tourSights(s){const out=[];const P=(CAR.poi||[]).filter(p=>p.found&&Math.hypot(p.x-s.x,p.z-s.z)<3200);if(P.length)out.push({x:pick(P).x,z:0,k:'poi'}),out[0].z=P.find(p=>p.x===out[0].x).z;
  let best=null,bh=-1;for(let i=0;i<60;i++){const a=rnd(0,TAU),d=rnd(700,2600),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.9||Math.abs(z)>MAPR*.9)continue;const y=terrH(x,z);if(y>bh){bh=y;best={x,z,k:'peak'}}}if(best)out.push(best);
  for(let i=0;i<80&&out.length<3;i++){const a=rnd(0,TAU),d=rnd(600,2600),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.9||Math.abs(z)>MAPR*.9)continue;if(terrH(x,z)<WATER-1&&!out.some(o=>o.k==='lake'))out.push({x,z,k:'lake'})}
  while(out.length<3){const a=rnd(0,TAU),d=rnd(700,2200);out.push({x:s.x+Math.cos(a)*d,z:s.z+Math.sin(a)*d,k:'view'})}return out.slice(0,3).map(o=>Object.assign(o,{seen:0}))}
function tourMake(){const s=pick(SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))));if(!s)return null;const st=tourStars();const n=2+Math.floor(Math.random()*3);
  return{site:s.id,n,pay:Math.round((500+n*350)*(st>=4?1.25:1)*(1+CAR.pilot.lvl*.05)/50)*50,due:CAR.day+1}}
function tourTake(){const o=CAR.tourOff;if(!o||tourOf())return'no';CAR.tour=Object.assign(o,{aboard:false,sights:tourSights(SITE[o.site]),sat:75,t:0});CAR.tourOff=null;tourMarks();radio('ops','ops.tour_go',{place:siteName(o.site),count:o.n});saveCareer();return'ok'}
function tourMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.tour);const T=tourOf();if(!T)return;const s=SITE[T.site];
  if(!T.aboard){G.marks.push({x:s.x,z:s.z,k:'mark.tour_pick',tour:1});return}const left=T.sights.filter(x=>!x.seen);for(const x of left)G.marks.push({x:x.x,z:x.z,k:'mark.tour_'+x.k,tour:1});if(!left.length)G.marks.push({x:s.x,z:s.z,k:'mark.tour_home',tour:1})}
const atTown=(h,id)=>landedOK(h)&&dist2(SITE[id],h)<320*320;
function tourAction(h){const T=tourOf();if(!T||!G)return null;if(!T.aboard){if(!atTown(h,T.site))return null;return{k:'act.tour_board',v:{count:T.n},fn:()=>{if(freeSeats(h)<T.n){G.prompt={k:'ui.tour_seats',v:{count:T.n},age:0};return}T.aboard=true;G.tourV=null;radio('pilot','pilot.tour_aboard');tourMarks()}}}
  if(T.sights.some(x=>!x.seen)||!atTown(h,T.site))return null;return{k:'act.tour_end',fn:()=>tourEnd(false)}}
function tourEnd(dead){const T=tourOf();if(!T)return;CAR.tour=null;CAR.tourRep=CAR.tourRep||[];const s=SITE[T.site];
  if(dead){CAR.tourRep.push(0);if(FAC[s.own])addRep(s.own,-8,true);moodAll(-3);logE('log.tour_dead',{count:T.n})}
  else{const sat=clamp(T.sat,0,100),stars=Math.max(1,Math.round(sat/20));CAR.tourRep.push(stars);let pay=Math.round(T.pay*(.4+sat/100*.8)/10)*10;const tip=sat>=85?Math.round(T.pay*.25/10)*10:0;money(pay+tip);if(FAC[s.own])addRep(s.own,stars>=4?2:0,true);addXP(30);
    logE('log.tour_done',{stars,cr:nf(pay+tip)});radio('pilot',stars>=4?'pilot.tour_happy':stars<=2?'pilot.tour_sour':'pilot.tour_ok',{cr:nf(pay+tip)})}
  if(CAR.tourRep.length>10)CAR.tourRep.shift();tourMarks();saveCareer()}
function updTour(dt){const T=tourOf();if(!T||!G)return;if(!G.marks||!G.marks.some(k=>k.tour))tourMarks();const h=HL;if(!T.aboard||!h||!h.alive)return;T.t+=dt;
  const agl=h.y-terrH(h.x,h.z);for(const x of T.sights){if(x.seen)continue;const lake=x.k==='lake'?Math.max(0,WATER-terrH(x.x,x.z)):0;if(Math.hypot(x.x-h.x,x.z-h.z)<150&&agl-lake<220){x.seen=1;T.sat+=agl<90?12:6;radio('pilot','pilot.tour_seen_'+x.k);tourMarks()}}
  if(G.tourV&&dt>0){const a=Math.hypot(h.vx-G.tourV[0],h.vy-G.tourV[1],h.vz-G.tourV[2])/dt;if(a>7&&a<200)T.sat-=(a-7)*.05*dt}G.tourV=[h.vx,h.vy,h.vz];
  if(G.hurt>.05)T.sat-=dt*10;if(T.t>420)T.sat-=dt*.3;T.sat=clamp(T.sat,0,100);
  G.tourP=(G.tourP||0)-dt;if(G.tourP<=0){G.tourP=8;G.prompt={k:'ui.tour_mood',v:{n:Math.round(T.sat)},age:0}}}
function tourDay(){const T=tourOf();if(T&&!T.aboard&&CAR.day>T.due+1){CAR.tour=null;tourMarks();return}if(T)return;if(CAR.tourOff&&CAR.day>CAR.tourOff.due)CAR.tourOff=null;
  if(!CAR.tourOff&&Math.random()<(tourStars()>=4?.6:.35))CAR.tourOff=tourMake()}
{const cr=crash;crash=function(h){const T=tourOf();const was=h&&h.alive;const r=cr.apply(this,arguments);if(was&&T&&T.aboard&&h===HL)tourEnd(true);return r}}
function tourHTML(){const T=tourOf(),o=CAR.tourOff,st=tourStars();if(!T&&!o&&!st)return'';let h=`<div class="item"><b>${th('tour.title')}</b>`;if(st)h+=` ${chip(th('tour.stars',{n:st.toFixed(1)}),'#ffd27a')}`;
  if(T){h+=`<p>${th(T.aboard?'tour.flying':'tour.waiting',{place:siteName(T.site),count:T.n,n:T.sights.filter(x=>x.seen).length})}</p>`;if(T.aboard)h+=barH(T.sat/100,T.sat<40?'#ff7a6a':'#9effb0');h+=`<p class="small">${th('tour.how')}</p>`}
  else if(o)h+=`<p>${th('tour.offer',{place:siteName(o.site),count:o.n,cr:nf(o.pay)})}</p>`+B(th('tour.take'),()=>{tourTake();renderUI()},{k:'tourt',cls:'primary'});
  return h+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+tourHTML()}
