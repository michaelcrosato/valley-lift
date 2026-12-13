// ---------------------------------------------------------------- parachute club: carry jumpers up high, put them out upwind of the drop zone, and watch the canopies drift down onto the cross
const JMP_ALT=700,JMP_COL=[[.95,.3,.2],[.2,.5,.95],[.98,.8,.2],[.3,.8,.4],[.85,.35,.85]];
const jmpOf=()=>CAR&&CAR.jmp||null;
function jmpChance(){if(wevOn('storm'))return 0;const s=seasonOf(),c=CAR.jmpClub||{},fan=Object.values(c).some(v=>v>=3)?1.6:1;return(s==='summer'?.3:s==='winter'?.08:.22)*fan}
function jmpMake(){const s=pick(SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))));if(!s)return null;let dz=null;
  for(let i=0;i<40&&!dz;i++){const a=rnd(0,TAU),d=(s.ro||200)+rnd(120,260),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85||terrH(x,z)<=WATER+2)continue;
    if(typeof sprFlat==='function'&&sprFlat(x,z)>.15)continue;dz={x,z}}if(!dz)return null;
  return{site:s.id,x:+dz.x.toFixed(1),z:+dz.z.toFixed(1),n:3+(Math.random()*3|0),per:Math.round((120+CAR.pilot.lvl*8)/10)*10,due:CAR.day+2,aboard:0,out:0,res:[]}}
function jmpMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jmp);const J=jmpOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:'mark.jmp_dz',jmp:1});if(!J.aboard&&!J.out&&!J.res.length){const s=SITE[J.site];G.marks.push({x:s.x,z:s.z,k:'mark.jmp_club',jmp:1})}}
function jmpTake(){const o=CAR.jmpOff;if(!o||jmpOf())return'no';CAR.jmp=o;CAR.jmpOff=null;radio('ops','ops.jmp_go',{place:siteName(o.site),count:o.n});jmpMarks();saveCareer();return'ok'}
function jmpScore(d,wet){return wet?0:d<40?1.2:d<150?1:d<400?.5:0}
function jmpEnd(why){const J=jmpOf();if(!J)return 0;CAR.jmp=null;jmpMarks();G.ents=G.ents.filter(e=>e.k!=='jumper');const s=SITE[J.site];let k=0;for(const r of J.res)k+=r;
  const pay=why==='late'?0:Math.round(J.per*k/10)*10;if(pay>0)money(pay);const good=J.res.length&&k/J.res.length>=.9;CAR.jmpN=(CAR.jmpN||0)+J.res.length;
  if(why!=='late'){addXP(15+J.res.length*5);CAR.jmpClub=CAR.jmpClub||{};if(good)CAR.jmpClub[J.site]=(CAR.jmpClub[J.site]||0)+1;if(FAC[s.own])addRep(s.own,good?2:k<J.res.length*.4?-1:0,true);
    if(good&&CAR.jmpClub[J.site]===3)radio('ops','ops.jmp_fan',{place:siteName(J.site)})}else if(FAC[s.own])addRep(s.own,-1,true);
  radio('pilot',why==='late'?'pilot.jmp_late':'pilot.jmp_paid',{cr:nf(pay)});logE(why==='late'?'log.jmp_late':'log.jmp_done',{place:siteName(J.site),count:J.res.length,cr:nf(pay)});saveCareer();return pay}
function jmpOut(h){const J=jmpOf();if(!J||!J.aboard)return;const sp=Math.hypot(h.vx,h.vz)||1,fx=h.vx/sp,fz=h.vz/sp;
  for(let i=0;i<J.n;i++)G.ents.push({k:'jumper',i,x:h.x-fx*i*6,y:h.y-2,z:h.z-fz*i*6,vx:h.vx*.8,vy:0,vz:h.vz*.8,t:-i*.8,open:0,ry:rnd(0,TAU)});
  J.aboard=0;J.out=J.n;radio('pilot','pilot.jmp_out',{count:J.n});SFX.board&&SFX.board();saveCareer()}
function updJump(dt){const J=jmpOf();if(!J||!G||state!=='play')return;if(!G.marks||!G.marks.some(k=>k.jmp))jmpMarks();const h=HL;
  if(J.aboard&&h&&h.alive&&h.kind==='heli'&&!h.onGround){const agl=h.y-terrH(h.x,h.z),d=Math.hypot(J.x-h.x,J.z-h.z);if(d<1200){G.prompt={k:agl<JMP_ALT?'ui.jmp_climb':Math.hypot(h.vx,h.vz)>28?'ui.jmp_slow':'ui.jmp_ready',v:{n:JMP_ALT},age:0}}}
  if(J.out){const js=G.ents.filter(e=>e.k==='jumper');if(!js.length){while(J.res.length<J.n)J.res.push(1);J.out=0}
    const W=typeof windV==='function'?windV():[0,0];
    for(const e of js){e.t+=dt;if(e.t<0){continue}const gy=groundAt(e.x,e.z),agl=e.y-gy;
      if(!e.open&&(e.t>8||agl<350)){e.open=1;radio('pilot','pilot.jmp_open')}
      if(e.open){const dx=J.x-e.x,dz=J.z-e.z,d=Math.hypot(dx,dz)||1,st=Math.min(4,d*.2);e.vx+=(W[0]*.9+dx/d*st-e.vx)*dt*1.5;e.vz+=(W[1]*.9+dz/d*st-e.vz)*dt*1.5;e.vy+=(-5-e.vy)*dt*2;e.ry=Math.atan2(dx,dz)}
      else{e.vy=Math.max(-50,e.vy-GRAV*dt);e.vx*=Math.pow(.7,dt);e.vz*=Math.pow(.7,dt)}
      e.x+=e.vx*dt;e.y+=e.vy*dt;e.z+=e.vz*dt;
      if(e.y<=gy){const wet=terrH(e.x,e.z)<=WATER,d=Math.hypot(J.x-e.x,J.z-e.z),sc=jmpScore(d,wet);J.res.push(sc);e.gone=1;J.out--;CAR.st=CAR.st||{};if(sc>=1.2)CAR.st.jmpBull=(CAR.st.jmpBull||0)+1;
        radio('pilot',wet?'pilot.jmp_wet':sc>=1.2?'pilot.jmp_bull':sc>=1?'pilot.jmp_good':sc>0?'pilot.jmp_wide':'pilot.jmp_miss',{m:Math.round(d)});
        for(let i=0;i<8;i++)emit(e.x,gy+.3,e.z,rnd(-2,2),rnd(.5,2),rnd(-2,2),.8,1,3,.6,.5,.35,.5,2,-.05)}}
    G.ents=G.ents.filter(e=>!(e.k==='jumper'&&e.gone));if(!J.out&&J.res.length>=J.n)jmpEnd('done')}}
function jmpAction(h){const J=jmpOf();if(!J||!G)return null;
  if(!J.aboard&&!J.out&&!J.res.length){if(!atTown(h,J.site))return null;return{k:'act.jmp_board',v:{count:J.n},fn:()=>{if(freeSeats(h)<J.n){G.prompt={k:'ui.tour_seats',v:{count:J.n},age:0};return}J.aboard=1;radio('pilot','pilot.jmp_aboard');jmpMarks();saveCareer()}}}
  if(J.aboard&&!h.onGround){const agl=h.y-terrH(h.x,h.z);if(agl>=JMP_ALT&&Math.hypot(h.vx,h.vz)<=28&&Math.hypot(J.x-h.x,J.z-h.z)<1200)return{k:'act.jmp_go',v:{count:J.n},fn:()=>jmpOut(h)}}return null}
function jmpDay(){const J=jmpOf();if(J){if(CAR.day>J.due&&!J.out)jmpEnd(J.res.length?'done':'late');return}if(CAR.jmpOff&&CAR.day>CAR.jmpOff.due)CAR.jmpOff=null;
  if(!CAR.jmpOff&&CAR.day>1&&Math.random()<jmpChance())CAR.jmpOff=jmpMake()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='jumper')return d2(e,s);if(e.t<0)return;const col=JMP_COL[e.i%JMP_COL.length];
  drawMesh(MESH.crate,model(e.x,e.y+(e.open?0:0),e.z,e.ry,e.open?0:Math.PI/2,0,.35,.9,.25),[.25,.3,.25]);
  if(e.open){drawMesh(MESH.crate,model(e.x,e.y+5,e.z,e.ry,0,0,3.4,.25,1.6),col);for(const sx of[-1,1])drawMesh(MESH.pole,model(e.x+Math.cos(e.ry)*sx*1.4,e.y+2.6,e.z-Math.sin(e.ry)*sx*1.4,e.ry,0,sx*.45,.03,2.6,.03),[.9,.9,.9])}}}
function jmpHTML(){const J=jmpOf(),o=CAR.jmpOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('jmp.title')}</b>`+(CAR.jmpN?` ${chip(th('jmp.flown',{count:CAR.jmpN}),'#bfe0ff')}`:'');
  if(J)s+=`<p>${th(J.aboard?'jmp.aboard':J.out?'jmp.falling':'jmp.on',{place:siteName(J.site),count:J.n,cr:nf(J.per)})}</p><p class="small">${th('jmp.how',{n:JMP_ALT})}</p>`;
  else s+=`<p>${th('jmp.offer',{place:siteName(o.site),count:o.n,cr:nf(o.per)})}</p>`+B(th('jmp.take'),()=>{jmpTake();renderUI()},{k:'jmpt',cls:'primary'});
  const c=CAR.jmpClub&&CAR.jmpClub[(J||o).site];if(c>=3)s+=`<p class="small">${th('jmp.fan')}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jmpHTML()}
