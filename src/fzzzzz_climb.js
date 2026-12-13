// ---------------------------------------------------------------- stranded climbers: a rope team is stuck high on the valley's tallest peak and the cold is working on them. Up there the air is thin and the aircraft can't hover heavy. Burn off fuel or leave people behind before you try, then winch them up one at a time
const cbOf=()=>CAR&&CAR.cb||null;
const CB_HOLD=4,CB_MAXW=.55;
function cbPeak(){let best=null;for(let i=0;i<300;i++){const x=rnd(-MAPR*.85,MAPR*.85),z=rnd(-MAPR*.85,MAPR*.85),y=terrH(x,z);if(Math.hypot(x-SITE.base.x,z-SITE.base.z)<1200)continue;if(!best||y>best.y)best={x,z,y}}return best}
function cbMake(){const p=cbPeak();if(!p)return null;const n=Math.random()<.5?1:2;return{x:p.x,z:p.z,y:p.y,n,left:n,aboard:0,cold:100,hold:0,per:Math.round((260+CAR.pilot.lvl*14)/10)*10,st:'go'}}
function cbStart(){if(cbOf())return null;const J=cbMake();if(!J)return null;CAR.cb=J;radio('ops','ops.cb_call',{count:J.n});cbMarks();if(G)G.cbSp=0;saveCareer();return J}
function cbMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.cb2);const J=cbOf();if(J&&J.st==='go')G.marks.push({x:J.x,z:J.z,k:'mark.cb',cb2:1})}
function cbSpawn(){if(!G)return;G.cbSp=1;G.ents=G.ents.filter(e=>e.k!=='cbcamp');const J=cbOf();if(J&&J.st==='go')G.ents.push({k:'cbcamp',x:J.x,z:J.z,y:J.y,n:J.left})}
function cbLoad(h){if(!h||!h.S)return 0;const seats=Math.max(1,h.S.seats||1),used=seats-freeSeats(h);return(h.fuel||0)*.6+used/seats*.6}
function cbLift(h){const J=cbOf();if(!J||J.st!=='go'||J.left<=0)return'no';if(h&&freeSeats(h)<1)return'seats';J.left--;J.aboard++;J.hold=0;radio('pilot','pilot.cb_up',{count:J.left});
  if(J.left<=0){J.st='carry';radio('ops','ops.cb_all')}cbMarks();cbSpawn();saveCareer();return'ok'}
function cbHand(){const J=cbOf();if(!J||J.st!=='carry'&&!(J.st==='go'&&J.aboard))return 0;const n=J.aboard;if(!n)return 0;const cr=Math.round(J.per*n*(.5+J.cold/200));money(cr);addRep('relief',J.left?1:2,true);deed('dare');
  radio('ops','ops.cb_paid',{count:n,cr:nf(cr)});logE('log.cb_saved',{count:n,cr:nf(cr)});if(J.left){J.aboard=0;J.st='go';cbMarks();cbSpawn();saveCareer()}else cbClose();return cr}
function cbClose(){CAR.cb=null;CAR.cbN=(CAR.cbN||0)+1;cbMarks();cbSpawn();saveCareer()}
function cbLost(){const J=cbOf();if(!J)return;const lost=J.left;addRep('relief',-1,true);radio('ops','ops.cb_lost',{count:lost});logE('log.cb_lost',{count:lost});if(J.aboard){J.left=0;J.st='carry';cbMarks();cbSpawn();saveCareer()}else cbClose()}
function cbAction(h){const J=cbOf();if(!J||!J.aboard||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(where()==='base'||towns().some(T=>atTown(h,T.id)))return{k:'act.cb_hand',v:{count:J.aboard},fn:()=>cbHand()};return null}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.cb;return fs(h)-(J?J.aboard:0)}}
function updClimb(dt){const J=cbOf();if(!J||!G||state!=='play')return;if(!G.cbSp)cbSpawn();if(J.left>0){J.cold-=dt/6*((wevOn&&wevOn('storm'))||(seasonOf&&seasonOf()==='winter')?1.5:1);if(J.cold<=0){J.cold=0;cbLost();return}}
  if(J.st!=='go')return;const h=HL;if(!h||h.kind!=='heli'||h.onGround)return;const d=Math.hypot(J.x-h.x,J.z-h.z);if(d>120||h.y<J.y-30)return;
  const w=cbLoad(h);if(w>CB_MAXW){h.vy-=3*dt;J.hold=0;G.prompt={k:'ui.cb_heavy',v:{p:Math.round(w*100),m:Math.round(CB_MAXW*100)},age:0};return}
  const agl=h.y-terrH(h.x,h.z);if(d>15||agl>25||Math.hypot(h.vx,h.vz)>3){J.hold=0;G.prompt={k:'ui.cb_close',age:0};return}if(freeSeats(h)<1){J.hold=0;G.prompt={k:'ui.cb_seats',age:0};return}
  J.hold+=dt;G.prompt={k:'ui.cb_winch',v:{p:Math.min(100,Math.round(J.hold/CB_HOLD*100))},age:0};if(J.hold>=CB_HOLD)cbLift(h)}
function cbDay(){if(cbOf())return;if(CAR.day>7&&Math.random()<(seasonOf&&seasonOf()==='summer'?.05:.025))cbStart()}
function cbHTML(){const J=cbOf();if(!J&&!CAR.cbN)return'';let s=`<div class="item"><b>${th('cb.title')}</b>`+(CAR.cbN?` ${chip(th('cb.n',{count:CAR.cbN}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('cb.none')}</p></div>`;const h=HL;s+=`<p>${th('cb.go',{count:J.left,c:Math.round(J.cold)})}</p>`;if(J.aboard)s+=`<p>${th('cb.aboard',{count:J.aboard})}</p>`;
  if(h&&h.S)s+=`<p>${th('cb.load',{p:Math.round(cbLoad(h)*100),m:Math.round(CB_MAXW*100)})}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+cbHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='cbcamp')return d2(e,s);drawMesh(MESH.tent,model(e.x+3,e.y,e.z,.3,0,0,1),[.9,.45,.1]);for(let i=0;i<e.n;i++)drawMesh(MESH.soldier,model(e.x-2+i*1.4,e.y,e.z-1,0,0,0,1),[.2,.4,.9])}}
