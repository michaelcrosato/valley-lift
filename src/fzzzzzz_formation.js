// ---------------------------------------------------------------- the flypast: an old flying club wants a second helicopter to hold formation on its lead machine as it passes over two towns on a holiday. Keep your slot behind and to the right of the lead while the crowds watch. A rival club pays to see the show ruined
const fmOf=()=>CAR&&CAR.fm||null;
const FM_V=30,FM_AGL=120,FM_BACK=30,FM_SIDE=20,FM_SLOT=25,FM_VSLOT=15,FM_CROWD=500,FM_JOIN=150,FM_WAIT=900;
function fmMake(){const tw=towns();if(tw.length<3)return null;for(let k=0;k<30;k++){const A=pick(tw);if(!A)continue;const o=tw.filter(t=>t.id!==A.id).map(t=>({t,d:Math.hypot(t.x-A.x,t.z-A.z)})).filter(q=>q.d>900&&q.d<4000).sort((a,b)=>a.d-b.d);if(o.length<2)continue;
    const r=[A,o[0].t,o[1].t];return{town:A.id,route:r.map(t=>({id:t.id,x:t.x,z:t.z})),st:'offer',t:0,go:0,leg:1,lx:A.x,lz:A.z,ly:terrH(A.x,A.z)+FM_AGL,la:0,pass:0,slot:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function fmStart(){if(fmOf())return null;const J=fmMake();if(!J)return null;CAR.fm=J;radio('ops','ops.fm_call',{town:siteName(J.town)});fmMarks();saveCareer();return J}
function fmTake(){const J=fmOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.fm_take',{town:siteName(J.town),a:siteName(J.route[1].id),b:siteName(J.route[2].id)});fmEnts();fmMarks();saveCareer();return'ok'}
function fmMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.fm2);const J=fmOf();if(!J)return;if(J.st==='offer'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.fm_club',fm2:1});return}G.marks.push({x:J.lx,z:J.lz,k:'mark.fm_lead',fm2:1})}
function fmEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='fmlead');const J=fmOf();if(!J||J.st!=='on')return;G.ents.push({k:'fmlead',x:J.lx,y:J.ly,z:J.lz,a:J.la})}
function fmSlot(J){const fx=Math.sin(J.la),fz=Math.cos(J.la);return{x:J.lx-fx*FM_BACK+fz*FM_SIDE,z:J.lz-fz*FM_BACK-fx*FM_SIDE,y:J.ly}}
function fmFinish(){const J=fmOf();if(!J)return;const f=J.pass>0?J.slot/J.pass:0;const cr=f<.3?J.per:Math.round(J.per*4*f);money(cr);addXP(16);if(f>=.7){deed('honor',1);const T=SITE[J.town];if(T&&T.own)addRep(T.own,1,true)}
  radio('ops','ops.fm_done',{cr:nf(cr),p:Math.round(f*100)});logE('log.fm_done',{cr:nf(cr)});fmEnd(f>=.7?'tight':'ragged')}
function fmSpoil(){const J=fmOf();if(!J||J.st!=='on')return'no';const cr=J.per*3;money(cr);deed('greed',1);const T=SITE[J.town];if(T&&T.own)addRep(T.own,-2,true);radio('ops','ops.fm_spoil',{cr:nf(cr)});logE('log.fm_spoil',{cr:nf(cr)});fmEnd('spoiled');return'ok'}
function fmEnd(how){const J=fmOf();if(!J)return;if(how==='late')radio('ops','ops.fm_late');CAR.fmN=(CAR.fmN||0)+1;CAR.fmK=CAR.fmK||{tight:0,ragged:0,spoiled:0};if(CAR.fmK[how]!=null)CAR.fmK[how]++;
  CAR.fm=null;if(G)G.ents=G.ents.filter(e=>e.k!=='fmlead');fmMarks();saveCareer()}
function updFormation(dt){const J=fmOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='fmlead'))fmEnts();J.t+=dt;const h=HL;
  if(!J.go){if(J.t>=FM_WAIT){fmEnd('late');return}if(h&&h.kind==='heli'&&!h.onGround&&Math.hypot(h.x-J.lx,h.z-J.lz)<FM_JOIN&&Math.abs(h.y-J.ly)<40){J.go=1;radio('pilot','pilot.fm_join');saveCareer()}else{if(!G.marks.some(k=>k.fm2))fmMarks();return}}
  const W=J.route[J.leg],dx=W.x-J.lx,dz=W.z-J.lz,d=Math.hypot(dx,dz);if(d<20){J.leg++;if(J.leg>=J.route.length){fmFinish();return}return}
  const st=Math.min(d,FM_V*dt);J.lx+=dx/d*st;J.lz+=dz/d*st;J.la=Math.atan2(dx,dz);const ty=terrH(J.lx,J.lz)+FM_AGL;J.ly+=(Math.max(ty,J.ly-dt*4)-J.ly)*Math.min(1,dt*.8);
  const e=G.ents.find(q=>q.k==='fmlead');if(e){e.x=J.lx;e.y=J.ly;e.z=J.lz;e.a=J.la}fmMarks();
  const crowd=J.route.slice(1).some(t=>Math.hypot(J.lx-t.x,J.lz-t.z)<FM_CROWD);if(!crowd||!h)return;J.pass+=dt;const S=fmSlot(J),ok=h.kind==='heli'&&!h.onGround&&Math.hypot(h.x-S.x,h.z-S.z)<FM_SLOT&&Math.abs(h.y-S.y)<FM_VSLOT;
  if(ok)J.slot+=dt;else G.prompt={k:'ui.fm_slot',age:0}}
function fmDay(){const J=fmOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.fm=null;fmMarks();saveCareer()}return}const se=seasonOf&&seasonOf();if(se==='winter')return;if(CAR.day>6&&Math.random()<.04)fmStart()}
function fmHTML(){const J=fmOf();if(!J&&!CAR.fmN)return'';const K=CAR.fmK||{tight:0,ragged:0,spoiled:0};let s=`<div class="item"><b>${th('fm.title')}</b>`+(CAR.fmN?` ${chip(th('fm.n',{a:K.tight,b:K.ragged,c:K.spoiled}),'#e0b0a0')}`:'');
  if(!J)return s+`<p>${th('fm.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('fm.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('fm.take'),()=>{fmTake();renderUI()},{k:'fmtake'})+'</div>';
  const f=J.pass>0?Math.round(J.slot/J.pass*100):0;return s+`<p>${th(J.go?'fm.flying':'fm.on',{town:siteName(J.town),p:f})}</p>`+B(th('fm.spoil',{cr:nf(J.per*3)}),()=>{fmSpoil();renderUI()},{k:'fmspoil'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+fmHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='fmlead')return d2(e,s);const M=model(e.x,e.y,e.z,e.a,0,0,1);drawMesh(MESH.heli,M,[.75,.2,.18]);drawMesh(MESH.rotor,M4.mul(M,model(0,HUB,0,G.t*20,0,0,1)),[.2,.2,.2]);
  const J=fmOf();if(J&&J.go&&Math.random()<.5)emit(e.x-Math.sin(e.a)*6,e.y-1,e.z-Math.cos(e.a)*6,0,-.5,0,2.5,1,4,.95,.95,.95,.4,2,0)}}
