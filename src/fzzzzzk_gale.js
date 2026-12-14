// ---------------------------------------------------------------- gale warnings: a squall line is coming down the valley and the fishing boats on the river have no radios. Pass low over each boat to wave it ashore before the wind arrives. Boats still out when it hits go over, and their crews are in cold water until you winch them up
const swOf=()=>CAR&&CAR.sw||null;
const SW_HIT=300,SW_COLD=240,SW_WARN=1.5,SW_WINCH=3,SW_ASHORE=120;
function swPos(b){const x=riverX(b.z)+b.ox*b.side;return{x,z:b.z}}
function swMake(){const B=[];for(let i=0;i<40&&B.length<4;i++){const z=rnd(-MAPR*.7,MAPR*.7),x=riverX(z);if(terrH(x,z)>WATER+.5)continue;if(B.some(b=>Math.abs(b.z-z)<500))continue;
    B.push({z,dir:Math.random()<.5?-1:1,side:Math.random()<.5?-1:1,ox:0,warned:0,sunk:0,swim:0,t:0,w:0})}
  if(B.length<3)return null;return{boats:B,t:0,st:'warn',ab:0,saved:0,lost:0,thanks:0,per:Math.round((50+CAR.pilot.lvl*4)/10)*10}}
function swStart(){if(swOf())return null;const J=swMake();if(!J)return null;CAR.sw=J;radio('ops','ops.sw_call',{count:J.boats.length,s:SW_HIT});swMarks();saveCareer();return J}
function swMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.sw2);const J=swOf();if(!J)return;J.boats.forEach(b=>{if((J.st==='warn'&&!b.warned)||b.swim){const p=swPos(b);G.marks.push({x:p.x,z:p.z,k:b.swim?'mark.sw_swim':'mark.sw',sw2:1})}})}
function swWarn(b){const J=swOf();if(!J||b.warned||J.st!=='warn')return'no';b.warned=1;const left=J.boats.filter(x=>!x.warned).length;radio('pilot','pilot.sw_warned',{count:left});swMarks();saveCareer();return'ok'}
function swHit(){const J=swOf();if(!J||J.st!=='warn')return;J.st='storm';J.t=SW_HIT;let over=0,safe=0;
  for(const b of J.boats){if(b.warned&&b.ox>=SW_ASHORE*.5){safe++;continue}b.sunk=1;b.swim=2;over++}
  if(safe){const cr=safe*J.per;money(cr);addRep('front',1,true);J.thanks=cr}radio('ops',over?'ops.sw_hit':'ops.sw_hit_clear',{count:over,safe,cr:nf(J.thanks)});swMarks();saveCareer()}
function swLift(h,b){const J=swOf();if(!J||!b||!b.swim)return'no';if(h&&freeSeats(h)<1)return'seats';b.swim--;J.ab++;radio('pilot','pilot.sw_lift',{count:J.ab});swMarks();saveCareer();return'ok'}
function swHand(){const J=swOf();if(!J||!J.ab)return 0;const n=J.ab,cr=n*J.per;money(cr);addRep('front',1,true);deed('mercy',1);addXP(8*n);J.saved+=n;J.ab=0;radio('ops','ops.sw_safe',{count:n,cr:nf(cr)});logE('log.sw',{count:n,cr:nf(cr)});swCheck();saveCareer();return cr}
function swCheck(){const J=swOf();if(!J||J.st!=='over'||J.ab)return;CAR.swN=(CAR.swN||0)+1;CAR.swS=(CAR.swS||0)+J.saved;radio('ops','ops.sw_over',{saved:J.saved,lost:J.lost});CAR.sw=null;if(G)G.ents=G.ents.filter(e=>e.k!=='swboat');swMarks();saveCareer()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.sw;return fs(h)-(J?J.ab:0)}}
function swAction(h){const J=swOf();if(!J||!J.ab||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;if(where()==='base'||towns().some(t=>atTown(h,t.id)))return{k:'act.sw_hand',v:{count:J.ab},fn:()=>swHand()};return null}
function updGale(dt){const J=swOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.sw2)&&J.st!=='over')swMarks();if(!G.ents.some(e=>e.k==='swboat'))swEnts();J.t+=dt;
  for(const b of J.boats){if(b.sunk)continue;if(b.warned)b.ox=Math.min(SW_ASHORE,b.ox+dt*4);else{const nz=b.z+b.dir*1.5*dt,nx=riverX(nz);if(terrH(nx,nz)<=WATER+.5)b.z=nz;else b.dir*=-1}}
  if(J.st==='warn'&&J.t>=SW_HIT){swHit();return}
  if(J.st==='storm'&&J.t>=SW_HIT+SW_COLD){J.st='over';for(const b of J.boats){J.lost+=b.swim;b.swim=0}if(J.lost)logE('log.sw_lost',{count:J.lost});swMarks();swCheck();return}
  if(J.st==='storm'&&Math.random()<dt*20){const h=HL;if(h)emit(h.x+rnd(-60,60),h.y+rnd(10,40),h.z+rnd(-60,60),8,-18,2,1.2,.08,.08,.6,.65,.75,.02,1,0)}
  const h=HL;if(!h||h.kind!=='heli'||h.onGround)return;const agl=h.y-terrH(h.x,h.z),sp=Math.hypot(h.vx,h.vz);
  for(const b of J.boats){const p=swPos(b),d=Math.hypot(p.x-h.x,p.z-h.z);
    if(J.st==='warn'&&!b.warned){if(d>40){b.w=0;continue}if(agl>30){b.w=0;G.prompt={k:'ui.sw_low',age:0};return}b.w+=dt;G.prompt={k:'ui.sw_wave',v:{p:Math.min(100,Math.round(b.w/SW_WARN*100))},age:0};if(b.w>=SW_WARN)swWarn(b);return}
    if(J.st==='storm'&&b.swim){if(d>12){b.t=0;continue}if(agl>20||sp>3){b.t=0;G.prompt={k:'ui.sw_steady',age:0};return}if(freeSeats(h)<1){G.prompt={k:'ui.sw_full',age:0};return}
      b.t+=dt;G.prompt={k:'ui.sw_winch',v:{p:Math.min(100,Math.round(b.t/SW_WINCH*100))},age:0};if(b.t>=SW_WINCH){b.t=0;swLift(h,b)}return}}}
function swDay(){if(swOf())return;const se=seasonOf&&seasonOf();if(se==='winter')return;if(CAR.day>5&&Math.random()<(wevOn('storm')?.12:.035))swStart()}
function swHTML(){const J=swOf();if(!J&&!CAR.swN)return'';let s=`<div class="item"><b>${th('sw.title')}</b>`+(CAR.swS?` ${chip(th('sw.n',{count:CAR.swS}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('sw.none')}</p></div>`;const out=J.boats.filter(b=>!b.warned).length,sw=J.boats.reduce((a,b)=>a+b.swim,0);
  if(J.st==='warn')s+=`<p>${th('sw.warn',{count:out,s:Math.max(0,Math.round(SW_HIT-J.t))})}</p>`;else if(J.st==='storm')s+=`<p>${th('sw.storm',{count:sw,s:Math.max(0,Math.round(SW_HIT+SW_COLD-J.t))})}</p>`;
  if(J.ab)s+=`<p>${th('sw.ab',{count:J.ab})}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+swHTML()}
function swEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='swboat');const J=swOf();if(J)J.boats.forEach((b,i)=>G.ents.push({k:'swboat',i,x:0,y:WATER,z:0}))}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='swboat')return d2(e,s);const J=swOf(),b=J&&J.boats[e.i];if(!b)return;const p=swPos(b);e.x=p.x;e.z=p.z;
  if(b.sunk){drawMesh(MESH.crate,model(p.x,WATER-.3,p.z,b.z*.01,0,2.6,1.8,.5,.8),[.45,.3,.2]);for(let i=0;i<b.swim;i++)drawMesh(MESH.ball,model(p.x+3+i*2,WATER,p.z,0,0,0,.35),[1,.55,.1]);return}
  drawMesh(MESH.crate,model(p.x,WATER+.3,p.z,b.dir>0?0:Math.PI,0,0,2,.5,.8),[.55,.35,.2]);drawMesh(MESH.pole,model(p.x,WATER+.6,p.z,0,0,0,.1,3,.1),[.8,.8,.75])}}
{const us=swStart;swStart=function(){const J=us();if(J)swEnts();return J}}
