// ---------------------------------------------------------------- earthquakes: once in a long while the ground shakes and a town comes down. People are trapped in the rubble around it, and every hour costs lives. Hover low and steady over each pile (or winch from higher up if you have the hoist), bring them to a hospital in another town or to your base, and watch out for aftershocks while you're on the ground
const EQ_HOLD=6,EQ_R=15;
const eqOf=()=>CAR&&CAR.eq||null;
function eqStart(s){if(!s)return null;const spots=[];const n=3+(Math.random()*3|0);
  for(let i=0;i<n*8&&spots.length<n;i++){const a=rnd(0,TAU),d=rnd(50,(s.ro||200)+150),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(terrH(x,z)<=WATER+1)continue;if(spots.some(q=>Math.hypot(q.x-x,q.z-z)<40))continue;spots.push({x,z,life:rnd(500,900),st:'trap',t:0})}
  if(!spots.length)return null;return{site:s.id,spots,carry:0,shake:rnd(40,80),per:Math.round((250+CAR.pilot.lvl*20)/10)*10,saved:0,due:CAR.day+1}}
function eqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.eq2);const J=eqOf();if(!J)return;J.spots.forEach(q=>{if(q.st==='trap')G.marks.push({x:q.x,z:q.z,k:'mark.eq_trap',eq2:1})});
  if(J.carry){const B=SITE.base;G.marks.push({x:B.x,z:B.z,k:'mark.eq_hosp',eq2:1})}}
function eqEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='eqpile');const J=eqOf();if(!J)return;J.spots.forEach((q,i)=>G.ents.push({k:'eqpile',i,x:q.x,z:q.z,y:terrH(q.x,q.z)}))}
{const fs=freeSeats;freeSeats=function(h){return fs(h)-((CAR&&CAR.eq&&CAR.eq.carry)||0)}}
function eqEnd(){const J=eqOf();if(!J)return;CAR.eq=null;const dead=J.spots.filter(q=>q.st==='dead'||q.st==='trap').length;radio('ops','ops.eq_over',{count:J.saved,place:siteName(J.site)});
  logE('log.eq_over',{place:siteName(J.site),count:J.saved});if(G)G.ents=G.ents.filter(e=>e.k!=='eqpile');eqMarks();CAR.eqDead=(CAR.eqDead||0)+dead;saveCareer()}
function eqOff(h){const J=eqOf();if(!J||!J.carry)return 0;const n=J.carry,pay=n*J.per;J.carry=0;J.saved+=n;J.spots.forEach(q=>{if(q.st==='aboard')q.st='safe'});money(pay);addXP(8*n);deed('mercy');const s=SITE[J.site];if(s&&FAC[s.own])addRep(s.own,n,true);
  CAR.eqN=(CAR.eqN||0)+n;radio('ops','ops.eq_safe',{count:n,cr:nf(pay)});if(J.spots.every(q=>q.st==='safe'||q.st==='dead'))eqEnd();else{eqMarks();saveCareer()}return pay}
function eqAction(h){const J=eqOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h)||!J.carry)return null;const ok=where()==='base'||towns().some(s=>s.id!==J.site&&atTown(h,s.id));if(!ok)return null;
  return{k:'act.eq_off',v:{count:J.carry},fn:()=>eqOff(h)}}
function updQuake(dt){const J=eqOf();if(!J||!G||state!=='play')return;if(!G.ents.some(e=>e.k==='eqpile'))eqEnts();if(!G.marks.some(k=>k.eq2))eqMarks();const s=SITE[J.site];
  for(const q of J.spots)if(q.st==='trap'){q.life-=dt;if(q.life<=0){q.st='dead';radio('ops','ops.eq_lost');eqMarks();if(J.spots.every(x=>x.st!=='trap')&&!J.carry){eqEnd();return}}}
  const h=HL;J.shake-=dt;if(J.shake<=0){J.shake=rnd(40,90);if(s&&h&&h.alive&&Math.hypot(h.x-s.x,h.z-s.z)<(s.ro||200)+400){rumble(.8,1.2);G.prompt={k:'ui.eq_shake',age:0};if(h.onGround)hurt(h,(h.S.hull||100)*.04,'hard')}
    for(let i=0;i<8;i++){const q=pick(J.spots);emit(q.x+rnd(-10,10),terrH(q.x,q.z)+1,q.z+rnd(-10,10),rnd(-2,2),rnd(1,3),rnd(-2,2),1.5,2,4,.6,.55,.5,.8,3,.2)}}
  if(!h||!h.alive||h.kind!=='heli')return;const q=J.spots.find(x=>x.st==='trap'&&Math.hypot(x.x-h.x,x.z-h.z)<EQ_R);if(!q)return;
  const agl=h.y-terrH(h.x,h.z),sp=Math.hypot(h.vx,h.vz),hoist=h.g&&h.g.hoist;const low=!h.onGround&&agl<6&&sp<2,winch=hoist&&!h.onGround&&agl>=8&&agl<=25&&sp<3,landed=h.onGround;
  if(!(low||winch||landed)){G.prompt={k:hoist?'ui.eq_how_h':'ui.eq_how',age:0};return}if(freeSeats(h)<1){G.prompt={k:'ui.tour_seats',age:0};return}
  q.t+=dt*(landed?.75:1);G.prompt={k:'ui.eq_dig',v:{n:Math.min(99,Math.round(q.t/EQ_HOLD*100))},age:0};
  if(q.t>=EQ_HOLD){q.st='aboard';J.carry++;radio('pilot','pilot.eq_up',{count:J.carry});eqMarks();saveCareer()}}
function eqDay(){const J=eqOf();if(J){if(CAR.day>J.due){J.spots.forEach(q=>{if(q.st==='trap')q.st='dead'});if(J.carry){J.saved+=J.carry;J.carry=0}eqEnd()}return}
  if(CAR.day>5&&Math.random()<.03){const T=towns();const s=pick(T);const E=eqStart(s);if(E){CAR.eq=E;radio('ops','ops.eq_hit',{place:siteName(s.id),count:E.spots.length});logE('log.eq_hit',{place:siteName(s.id)});eqEnts();eqMarks()}}}
function eqHTML(){const J=eqOf();if(!J&&!CAR.eqN)return'';let s=`<div class="item"><b>${th('eq.title')}</b>`+(CAR.eqN?` ${chip(th('eq.n',{count:CAR.eqN}),'#ffe0c0')}`:'');
  if(J){const left=J.spots.filter(q=>q.st==='trap').length;s+=`<p>${th('eq.on',{place:siteName(J.site),count:left})}</p>`+(J.carry?`<p>${th('eq.carry',{count:J.carry})}</p>`:'')+`<p class="small">${th('eq.how',{cr:nf(J.per)})}</p>`}return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+eqHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='eqpile')return d2(e,s);const J=eqOf(),q=J&&J.spots[e.i];
  for(let i=0;i<4;i++)drawMesh(MESH.crate,model(e.x+(i%2)*3-1.5,e.y,e.z+(i>>1)*3-1.5,i*.7,.2*i,.1,2.6,1+i*.3,2),[.55,.5,.45]);
  if(q&&q.st==='trap')drawMesh(MESH.soldier,model(e.x+2,e.y+1.6,e.z,0,0,1.2,1),[.9,.3,.25])}}
