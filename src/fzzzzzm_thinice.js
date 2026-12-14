// ---------------------------------------------------------------- thin ice: a warm spell is softening the river ice under an ice fishing camp. Lift the fishers off before it gives way and carry them to their trucks on the bank. A slow winch from height is safe; hanging the ladder low is quicker, but the rotor wash cracks the ice faster
const tiOf=()=>CAR&&CAR.ti||null;
const TI_THAW=420,TI_COLD=90,TI_WINCH=4,TI_LADDER=1.5,TI_NEAR=15;
function tiMake(){for(let k=0;k<40;k++){const z=rnd(-MAPR*.7,MAPR*.7),x=riverX(z);if(terrH(x,z)>WATER+.5)continue;if(SITES.some(s=>Math.hypot(s.x-x,s.z-z)<500))continue;
    return{x,z,n:4+(Math.random()*3|0),thaw:0,crack:0,st:'ice',ab:0,wet:0,cold:0,saved:0,lost:0,t:0,per:Math.round((50+CAR.pilot.lvl*4)/10)*10}}return null}
function tiStart(){if(tiOf())return null;const J=tiMake();if(!J)return null;CAR.ti=J;radio('ops','ops.ti_call',{count:J.n});tiMarks();tiEnts();saveCareer();return J}
function tiMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ti2);const J=tiOf();if(!J)return;if(J.n)G.marks.push({x:J.x,z:J.z,k:J.st==='broken'?'mark.ti_water':'mark.ti',ti2:1})}
function tiEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='ticamp');const J=tiOf();if(J)G.ents.push({k:'ticamp',x:J.x,z:J.z,y:WATER})}
function tiShore(h){const J=tiOf();return!!(J&&h&&Math.hypot(h.x-J.x,h.z-J.z)<700&&Math.abs(h.x-riverX(h.z))>120)}
function tiLift(h){const J=tiOf();if(!J||!J.n)return'no';if(h&&freeSeats(h)<1)return'seats';J.n--;J.ab++;radio('pilot','pilot.ti_lift',{count:J.ab,left:J.n});tiMarks();tiCheck();saveCareer();return'ok'}
function tiBreak(){const J=tiOf();if(!J||J.st!=='ice')return;J.st='broken';J.cold=0;radio('ops',J.n?'ops.ti_break':'ops.ti_break_empty',{count:J.n});tiMarks();saveCareer()}
function tiHand(){const J=tiOf();if(!J||!J.ab)return 0;const n=J.ab,cr=n*J.per;money(cr);addRep('front',1,true);deed('mercy',1);addXP(6*n);J.saved+=n;J.ab=0;radio('ops','ops.ti_safe',{count:n,cr:nf(cr)});logE('log.ti',{count:n,cr:nf(cr)});tiCheck();saveCareer();return cr}
function tiCheck(){const J=tiOf();if(!J||J.n||J.ab)return;radio('ops','ops.ti_over',{saved:J.saved,lost:J.lost});CAR.tiN=(CAR.tiN||0)+1;CAR.tiS=(CAR.tiS||0)+J.saved;CAR.ti=null;if(G)G.ents=G.ents.filter(e=>e.k!=='ticamp');tiMarks();saveCareer()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.ti;return fs(h)-(J?J.ab:0)}}
function tiAction(h){const J=tiOf();if(!J||!J.ab||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;if(tiShore(h)||where()==='base'||towns().some(t=>atTown(h,t.id)))return{k:'act.ti_hand',v:{count:J.ab},fn:()=>tiHand()};return null}
function updThinIce(dt){const J=tiOf();if(!J||!G||state!=='play')return;if(!G.ents.some(e=>e.k==='ticamp'))tiEnts();if(!G.marks.some(k=>k.ti2))tiMarks();J.t+=dt;
  if(J.st==='ice'){J.thaw+=100/TI_THAW*dt;if(J.thaw+J.crack>=100){tiBreak();return}}
  else if(J.n){J.cold+=dt;if(J.cold>=TI_COLD){J.lost+=J.n;logE('log.ti_lost',{count:J.n});radio('ops','ops.ti_lost',{count:J.n});J.n=0;tiMarks();tiCheck();return}}
  const h=HL;if(!h||h.kind!=='heli'||h.onGround||!J.n){if(J)J.w=0;return}const d=Math.hypot(h.x-J.x,h.z-J.z),agl=h.y-WATER;if(d>TI_NEAR*2){J.w=0;return}
  const low=agl<6;if(low&&J.st==='ice'){J.crack+=dt*12;if(Math.random()<dt*3)emit(J.x+rnd(-6,6),WATER+.3,J.z+rnd(-6,6),rnd(-3,3),1,rnd(-3,3),.8,.5,1.2,.85,.9,.95,.6,2,.2)}
  if(d>TI_NEAR){J.w=0;return}if(agl>20||Math.hypot(h.vx,h.vz)>3){J.w=0;G.prompt={k:'ui.ti_steady',age:0};return}if(freeSeats(h)<1){G.prompt={k:'ui.ti_full',age:0};return}
  const need=low?TI_LADDER:TI_WINCH;J.w=(J.w||0)+dt;G.prompt={k:low?'ui.ti_ladder':'ui.ti_winch',v:{p:Math.min(100,Math.round(J.w/need*100))},age:0};if(J.w>=need){J.w=0;tiLift(h)}}
function tiDay(){if(tiOf())return;const se=seasonOf&&seasonOf();if(se!=='winter')return;if(CAR.day>5&&Math.random()<.06)tiStart()}
function tiHTML(){const J=tiOf();if(!J&&!CAR.tiN)return'';let s=`<div class="item"><b>${th('ti.title')}</b>`+(CAR.tiS?` ${chip(th('ti.n',{count:CAR.tiS}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('ti.none')}</p></div>`;if(J.st==='ice')s+=`<p>${th('ti.ice',{count:J.n,p:Math.min(100,Math.round(J.thaw+J.crack))})}</p><p>${th('ti.how')}</p>`;
  else if(J.n)s+=`<p>${th('ti.water',{count:J.n,s:Math.max(0,Math.round(TI_COLD-J.cold))})}</p>`;if(J.ab)s+=`<p>${th('ti.ab',{count:J.ab})}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+tiHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='ticamp')return d2(e,s);const J=tiOf();if(!J)return;const br=J.st==='broken';
  drawMesh(MESH.pad,model(e.x,WATER+.05,e.z,0,0,0,5,.03,4),br?[.25,.35,.45]:[.85,.9,.95]);if(!br){drawMesh(MESH.tent,model(e.x+6,WATER,e.z-3,.4,0,0,.8),[.3,.5,.75]);drawMesh(MESH.tent,model(e.x-6,WATER,e.z+4,1.2,0,0,.8),[.75,.4,.2])}
  for(let i=0;i<J.n;i++)drawMesh(br?MESH.ball:MESH.soldier,br?model(e.x-4+i*2.2,WATER,e.z,0,0,0,.35):model(e.x-4+i*2.2,WATER,e.z+1,0,0,0,1),br?[1,.55,.1]:[.4,.35,.3])}}
