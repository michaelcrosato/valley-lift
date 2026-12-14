// ---------------------------------------------------------------- road rally: a car rally runs town to town and the broadcaster wants the lead car on camera from the air. Keep it in frame, fly out a driver who rolls off the road, and decide whether to take a bookie's money to blind the leader with rotor dust
const ryOf=()=>CAR&&CAR.ry||null;
const RY_V=22,RY_CAM=120,RY_CAMLO=20,RY_DUST=25,RY_FIX=3,RY_AFTER=300;
function ryMake(){const tw=towns();for(let k=0;k<40;k++){const a=pick(tw),b=pick(tw);if(!a||!b||a===b)continue;const L=Math.hypot(b.x-a.x,b.z-a.z);if(L<1500||L>4000)continue;
    const nx=-(b.z-a.z)/L,nz=(b.x-a.x)/L,pts=[{x:a.x,z:a.z}];for(let i=1;i<6;i++){const f=i/6,j=rnd(-180,180);pts.push({x:a.x+(b.x-a.x)*f+nx*j,z:a.z+(b.z-a.z)*f+nz*j})}pts.push({x:b.x,z:b.z});
    let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z);
    return{a:a.id,b:b.id,pts,len,st:'offer',side:'',t:0,cov:0,dust:0,fixed:0,crash:null,cs:0,after:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function ryPos(J,s){s=clamp(s,0,J.len);for(let i=1;i<J.pts.length;i++){const p=J.pts[i-1],q=J.pts[i],d=Math.hypot(q.x-p.x,q.z-p.z);if(s<=d||i===J.pts.length-1){const f=d?Math.min(1,s/d):1;return{x:p.x+(q.x-p.x)*f,z:p.z+(q.z-p.z)*f}}s-=d}return{x:J.pts[0].x,z:J.pts[0].z}}
function ryDur(J){return J.len/RY_V}
function ryStart(){if(ryOf())return null;const J=ryMake();if(!J)return null;CAR.ry=J;radio('ops','ops.ry_call',{a:siteName(J.a),b:siteName(J.b)});ryMarks();ryEnts();saveCareer();return J}
function ryMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ry2);const J=ryOf();if(!J)return;
  if(J.st==='on'){const c=ryPos(J,J.t*RY_V);G.marks.push({x:c.x,z:c.z,k:'mark.ry_car',ry2:1})}else if(J.st==='offer'){const A=SITE[J.a];if(A)G.marks.push({x:A.x,z:A.z,k:'mark.ry_start',ry2:1})}
  if(J.crash&&J.cs===1)G.marks.push({x:J.crash.x,z:J.crash.z,k:'mark.ry_crash',ry2:1});if(J.cs===2){const B=SITE[J.b];if(B)G.marks.push({x:B.x,z:B.z,k:'mark.ry_finish',ry2:1})}}
function ryEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='rycar'&&e.k!=='rywreck');const J=ryOf();if(!J)return;if(J.st==='on')G.ents.push({k:'rycar',x:J.pts[0].x,z:J.pts[0].z,y:0});if(J.crash&&J.cs===1)G.ents.push({k:'rywreck',x:J.crash.x,z:J.crash.z,y:terrH(J.crash.x,J.crash.z)})}
function ryPick(side){const J=ryOf();if(!J||J.st!=='offer'||(side!=='clean'&&side!=='fix'))return'no';J.side=side;J.st='on';J.t=0;radio('ops',side==='fix'?'ops.ry_fix':'ops.ry_go',{a:siteName(J.a),b:siteName(J.b),cr:nf(J.per*4)});ryEnts();ryMarks();saveCareer();return'ok'}
function ryLift(h){const J=ryOf();if(!J||J.cs!==1)return'no';if(h&&freeSeats(h)<1)return'seats';J.cs=2;radio('pilot','pilot.ry_driver',{b:siteName(J.b)});ryEnts();ryMarks();saveCareer();return'ok'}
function ryHand(){const J=ryOf();if(!J||J.cs!==2)return'no';J.cs=3;money(J.per*2);deed('mercy',1);addXP(15);radio('ops','ops.ry_hand',{cr:nf(J.per*2)});logE('log.ry_hand',{cr:nf(J.per*2)});ryMarks();if(J.st==='after')ryEnd();else saveCareer();return'ok'}
function ryEnd(){const J=ryOf();if(!J)return;const per=J.per,dur=ryDur(J),share=clamp(J.cov/dur,0,1);let cr=Math.round(per*4*share);
  if(J.fixed){const caught=Math.random()<.35;money(per*4);addRep('salt',2,true);deed('greed',1);if(caught){addRep('auth',-2,true);cr=0;radio('ops','ops.ry_caught',{cr:nf(per*4)})}else radio('ops','ops.ry_paid',{cr:nf(per*4)});logE('log.ry_fixed',{cr:nf(per*4)})}
  if(cr){money(cr);addXP(Math.round(20*share))}radio('ops','ops.ry_done',{p:Math.round(share*100),cr:nf(cr)});logE('log.ry_done',{p:Math.round(share*100),cr:nf(cr)});
  if(J.cs===2)radio('ops','ops.ry_lost');
  CAR.ryN=(CAR.ryN||0)+1;CAR.ryBest=Math.max(CAR.ryBest||0,Math.round(share*100));CAR.ry=null;if(G)G.ents=G.ents.filter(e=>e.k!=='rycar'&&e.k!=='rywreck');ryMarks();saveCareer()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.ry;return fs(h)-(J&&J.cs===2?1:0)}}
function ryAction(h){const J=ryOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(J.cs===1&&J.crash&&Math.hypot(h.x-J.crash.x,h.z-J.crash.z)<30)return{k:'act.ry_lift',v:{},fn:()=>ryLift(h)};
  if(J.cs===2&&atTown(h,J.b))return{k:'act.ry_hand',v:{},fn:()=>ryHand()};return null}
function updRally(dt){const J=ryOf();if(!J||!G||state!=='play')return;if(J.st==='on'&&!G.ents.some(e=>e.k==='rycar'))ryEnts();if(!G.marks.some(k=>k.ry2))ryMarks();
  if(J.st==='after'){J.after+=dt;if(J.after>=RY_AFTER)ryEnd();return}if(J.st!=='on')return;const h=HL,dur=ryDur(J);J.t+=dt;const c=ryPos(J,J.t*RY_V);
  const car=G.ents.find(e=>e.k==='rycar');if(car){car.x=c.x;car.z=c.z;car.y=terrH(c.x,c.z)}
  if(!J.crash&&J.t>=dur*.4){const s=Math.max(0,J.t*RY_V-200),p=ryPos(J,s);J.crash={x:p.x+rnd(-30,30),z:p.z+rnd(-30,30)};J.cs=1;radio('ops','ops.ry_crash');ryEnts();ryMarks()}
  if(h&&h.kind==='heli'&&!h.onGround){const d=Math.hypot(h.x-c.x,h.z-c.z),agl=h.y-terrH(h.x,h.z);if(d<RY_CAM&&agl>RY_CAMLO)J.cov+=dt;
    if(J.side==='fix'&&!J.fixed){if(d<RY_DUST&&agl<15){J.dust+=dt;G.prompt={k:'ui.ry_dust',v:{p:Math.min(100,Math.round(J.dust/RY_FIX*100))},age:0};if(J.dust>=RY_FIX){J.fixed=1;radio('pilot','pilot.ry_fixed');
        for(let i=0;i<24;i++)emit(c.x+rnd(-6,6),terrH(c.x,c.z)+1,c.z+rnd(-6,6),rnd(-5,5),rnd(1,4),rnd(-5,5),2.5,2,6,.7,.6,.45,.5,2,.2)}}else J.dust=0}}
  if(Math.random()<dt*.5)ryMarks();
  if(J.t>=dur){if(J.cs===2||J.cs===1){J.st='after';J.after=0;G.ents=G.ents.filter(e=>e.k!=='rycar');radio('ops','ops.ry_finish_wait',{s:RY_AFTER});ryMarks();saveCareer()}else ryEnd()}}
function ryDay(){const J=ryOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.ry=null;if(G)G.ents=G.ents.filter(e=>e.k!=='rycar'&&e.k!=='rywreck');ryMarks();saveCareer()}return}
  const se=seasonOf&&seasonOf();if(se==='winter')return;if(CAR.day>6&&Math.random()<.04)ryStart()}
function ryHTML(){const J=ryOf();if(!J&&!CAR.ryN)return'';let s=`<div class="item"><b>${th('ry.title')}</b>`+(CAR.ryN?` ${chip(th('ry.n',{count:CAR.ryN,p:CAR.ryBest||0}),'#f0d090')}`:'');
  if(!J)return s+`<p>${th('ry.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('ry.offer',{a:siteName(J.a),b:siteName(J.b),cr:nf(J.per*4)})}</p>`+B(th('ry.pick_clean'),()=>{ryPick('clean');renderUI()},{k:'ryclean'})+B(th('ry.pick_fix'),()=>{ryPick('fix');renderUI()},{k:'ryfix'})+'</div>';
  const dur=ryDur(J),p=Math.round(clamp(J.cov/dur,0,1)*100);if(J.st==='after')return s+`<p>${th('ry.after',{b:siteName(J.b),s:Math.max(0,Math.round(RY_AFTER-J.after))})}</p></div>`;
  return s+`<p>${th('ry.on',{s:Math.max(0,Math.round(dur-J.t)),p})}</p>`+(J.side==='fix'&&!J.fixed?`<p>${th('ry.fix_todo')}</p>`:'')+(J.cs===1?`<p>${th('ry.crash_todo')}</p>`:J.cs===2?`<p>${th('ry.hand_todo',{b:siteName(J.b)})}</p>`:'')+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+ryHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='rycar'){const J=ryOf();if(!J)return;drawMesh(MESH.truck,model(e.x,terrH(e.x,e.z),e.z,0,0,0,.55),[.85,.2,.15]);return}
  if(e.k!=='rywreck')return d2(e,s);drawMesh(MESH.wreck||MESH.truck,model(e.x,e.y,e.z,0,.4,.3,.55),[.6,.25,.2])}}
