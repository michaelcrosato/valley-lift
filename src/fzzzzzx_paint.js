// ---------------------------------------------------------------- the painting: a town gallery lends its prize painting to another town. Every jolt and hard landing cracks the old paint, so fly it smooth. A dealer offers good money to swap it for a copy on the way, and the copy may or may not be spotted
const gpOf=()=>CAR&&CAR.gp||null;
const GP_LIMIT=900,GP_ACC=7,GP_DV=2;
function gpMake(){const tw=towns();if(tw.length<2)return null;for(let k=0;k<40;k++){const A=pick(tw),B=pick(tw);if(!A||!B||A.id===B.id)continue;if(Math.hypot(A.x-B.x,A.z-B.z)<1500)continue;
    return{town:A.id,to:B.id,st:'offer',t:0,loaded:0,shake:0,fake:0,pv:null,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function gpStart(){if(gpOf())return null;const J=gpMake();if(!J)return null;CAR.gp=J;radio('ops','ops.gp_call',{town:siteName(J.town),to:siteName(J.to)});gpMarks();saveCareer();return J}
function gpTake(){const J=gpOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.gp_take',{town:siteName(J.town),to:siteName(J.to),s:GP_LIMIT});gpMarks();saveCareer();return'ok'}
function gpMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.gp2);const J=gpOf();if(!J)return;const T=SITE[J.loaded?J.to:J.town];if(T)G.marks.push({x:T.x,z:T.z,k:J.loaded?'mark.gp_to':'mark.gp_from',gp2:1})}
function gpLoad(){const J=gpOf();if(!J||J.loaded)return'no';J.loaded=1;J.pv=null;J.shake=0;radio('ops','ops.gp_load',{to:siteName(J.to)});gpMarks();saveCareer();return'ok'}
function gpSwap(){const J=gpOf();if(!J||!J.loaded||J.fake)return'no';J.fake=1;const cr=J.per*5;money(cr);deed('greed',1);radio('ops','ops.gp_swap',{cr:nf(cr)});logE('log.gp_swap',{cr:nf(cr)});saveCareer();return'ok'}
function gpHand(){const J=gpOf();if(!J||!J.loaded)return'no';const T=SITE[J.to],own=T&&T.own;
  if(J.fake&&Math.random()<(CAR.gpSpot!=null?CAR.gpSpot:.4)){if(own)addRep(own,-3,true);radio('ops','ops.gp_spotted');logE('log.gp_spotted',{});gpEnd('spotted');return'spotted'}
  if(J.shake>=100){if(own)addRep(own,-2,true);radio('ops','ops.gp_ruined');gpEnd('ruined');return'ruined'}
  const cr=Math.max(J.per,Math.round(J.per*4*(1-J.shake/100)));money(cr);addXP(16);if(!J.fake){deed('honor',1);if(own)addRep(own,1,true)}
  radio('ops','ops.gp_done',{cr:nf(cr),p:Math.round(J.shake)});logE('log.gp_done',{cr:nf(cr)});gpEnd(J.fake?'fooled':'hung');return'ok'}
function gpEnd(how){const J=gpOf();if(!J)return;if(how==='late')radio('ops','ops.gp_late');CAR.gpN=(CAR.gpN||0)+1;CAR.gpK=CAR.gpK||{hung:0,fooled:0,spotted:0};if(CAR.gpK[how]!=null)CAR.gpK[how]++;
  CAR.gp=null;gpMarks();saveCareer()}
function gpAction(h){const J=gpOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(!J.loaded&&atTown(h,J.town))return{k:'act.gp_load',v:{},fn:()=>gpLoad()};if(J.loaded&&atTown(h,J.to))return{k:'act.gp_hand',v:{},fn:()=>gpHand()};return null}
function updPaint(dt){const J=gpOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.gp2))gpMarks();J.t+=dt;if(J.t>=GP_LIMIT){gpEnd('late');return}
  const h=HL;if(!J.loaded||!h||h.kind!=='heli'||dt<=0)return;if(!h.alive){gpEnd('lost');return}const v=[h.vx,h.vy,h.vz];
  if(J.pv){const dv=Math.hypot(v[0]-J.pv[0],v[1]-J.pv[1],v[2]-J.pv[2]),a=dv/dt,s0=J.shake;J.shake=Math.min(100,J.shake+Math.max(0,a-GP_ACC)*dt*2+Math.max(0,dv-GP_DV)*6);
    const b=[25,50,75,100].find(q=>s0<q&&J.shake>=q);if(b)radio('pilot','pilot.gp_crack',{p:b})}J.pv=v}
function gpDay(){const J=gpOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.gp=null;gpMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.04)gpStart()}
function gpHTML(){const J=gpOf();if(!J&&!CAR.gpN)return'';const K=CAR.gpK||{hung:0,fooled:0,spotted:0};let s=`<div class="item"><b>${th('gp.title')}</b>`+(CAR.gpN?` ${chip(th('gp.n',{a:K.hung,b:K.fooled,c:K.spotted}),'#d8c0a0')}`:'');
  if(!J)return s+`<p>${th('gp.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('gp.offer',{town:siteName(J.town),to:siteName(J.to),cr:nf(J.per*4)})}</p>`+B(th('gp.take'),()=>{gpTake();renderUI()},{k:'gptake'})+'</div>';
  return s+`<p>${th(J.loaded?'gp.flying':'gp.on',{town:siteName(J.town),to:siteName(J.to),p:Math.round(J.shake),s:Math.max(0,Math.round(GP_LIMIT-J.t))})}</p>`+(J.loaded&&!J.fake?B(th('gp.swap',{cr:nf(J.per*5)}),()=>{gpSwap();renderUI()},{k:'gpswap'}):'')+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+gpHTML()}
