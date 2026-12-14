// ---------------------------------------------------------------- the water samples: fish are dying downriver and the clinic suspects the mill upstream. Dip a sample bottle at each of three spots on the water, hovering just above the surface, and fly the samples to the clinic before they spoil. The mill's manager would pay well for a set of clean bottles in their place
const wqOf=()=>CAR&&CAR.wq||null;
const WQ_NEAR=25,WQ_LO=.5,WQ_HI=4,WQ_HOLD=3,WQ_LIMIT=1200,WQ_N=3;
function wqMake(){const tw=towns();for(let k=0;k<30;k++){const T=pick(tw);if(!T)continue;const pts=[];
    for(let i=0;i<80&&pts.length<WQ_N;i++){const a=rnd(0,TAU),r=rnd(400,3500),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
      if(terrH(x,z)>WATER-2)continue;if(pts.some(p=>Math.hypot(p.x-x,p.z-z)<300))continue;pts.push({x,z,got:0})}
    if(pts.length===WQ_N)return{town:T.id,pts,st:'offer',t:0,hold:0,n:0,per:Math.round((40+CAR.pilot.lvl*5)/10)*10}}return null}
function wqStart(){if(wqOf())return null;const J=wqMake();if(!J)return null;CAR.wq=J;radio('ops','ops.wq_call',{town:siteName(J.town)});wqMarks();saveCareer();return J}
function wqTake(){const J=wqOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.wq_take',{town:siteName(J.town),n:WQ_N});wqMarks();saveCareer();return'ok'}
function wqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.wq2);const J=wqOf();if(!J)return;const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.wq_clinic',wq2:1});
  if(J.st!=='on')return;for(const p of J.pts)if(!p.got)G.marks.push({x:p.x,z:p.z,k:'mark.wq_spot',wq2:1})}
function wqDip(i){const J=wqOf();if(!J)return'no';const p=J.pts[i];if(!p||p.got)return'no';p.got=1;J.n++;J.hold=0;
  radio('pilot',J.n<WQ_N?'pilot.wq_dip':'pilot.wq_all',{n:J.n,m:WQ_N});if(J.n===1)radio('ops','ops.wq_mill',{cr:nf(J.per*6)});wqMarks();saveCareer();return'ok'}
function wqHand(){const J=wqOf();if(!J||!J.n)return'no';const cr=J.per*J.n+(J.n===WQ_N?J.per*2:0);money(cr);addXP(6+J.n*4);deed('honor',1);addRep('relief',J.n===WQ_N?2:1,true);addRep('corv',-1,true);
  radio('ops',J.n===WQ_N?'ops.wq_done':'ops.wq_part',{cr:nf(cr),n:J.n});logE('log.wq_done',{cr:nf(cr),n:J.n});wqEnd('tested');return'ok'}
function wqSwap(){const J=wqOf();if(!J||J.n<WQ_N)return'no';const cr=J.per*6;money(cr);deed('greed',1);addRep('corv',2,true);addRep('relief',-2,true);radio('ops','ops.wq_swap',{cr:nf(cr)});logE('log.wq_swap',{cr:nf(cr)});wqEnd('swapped');return'ok'}
function wqEnd(how){const J=wqOf();if(!J)return;if(how==='late')radio('ops','ops.wq_late');CAR.wqN=(CAR.wqN||0)+1;CAR.wqK=CAR.wqK||{tested:0,swapped:0,late:0};if(CAR.wqK[how]!=null)CAR.wqK[how]++;
  CAR.wq=null;wqMarks();saveCareer()}
function wqAction(h){const J=wqOf();if(!J||J.st!=='on'||!J.n||!h||h.kind!=='heli')return null;if(atTown(h,J.town))return{k:'act.wq_hand',v:{n:J.n},fn:()=>wqHand()};return null}
function updSamples(dt){const J=wqOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.wq2))wqMarks();J.t+=dt;if(J.t>=WQ_LIMIT){wqEnd("late");return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;let bi=-1,bd=1e9;J.pts.forEach((p,i)=>{if(p.got)return;const d=Math.hypot(h.x-p.x,h.z-p.z);if(d<bd){bd=d;bi=i}});if(bi<0||bd>120)return;
  const agl=h.y-WATER,sp=Math.hypot(h.vx,h.vz);if(bd<WQ_NEAR&&agl>=WQ_LO&&agl<=WQ_HI&&sp<3){J.hold+=dt;G.prompt={k:'ui.wq_hold',v:{s:Math.max(0,Math.ceil(WQ_HOLD-J.hold))},age:0};
    if(J.hold>=WQ_HOLD)wqDip(bi);if(Math.random()<.3)emit(h.x+rnd(-3,3),WATER+.2,h.z+rnd(-3,3),rnd(-2,2),rnd(1,3),rnd(-2,2),.8,.6,1.2,.8,.85,.9,1,0,6)}
  else{J.hold=Math.max(0,J.hold-dt);G.prompt={k:'ui.wq_near',age:0}}}
function wqDay(){const J=wqOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.wq=null;wqMarks();saveCareer()}return}if(seasonOf()==='winter')return;if(CAR.day>7&&Math.random()<.035)wqStart()}
function wqHTML(){const J=wqOf();if(!J&&!CAR.wqN)return'';const K=CAR.wqK||{tested:0,swapped:0,late:0};let s=`<div class="item"><b>${th('wq.title')}</b>`+(CAR.wqN?` ${chip(th('wq.n',{a:K.tested,b:K.swapped,c:K.late}),'#d8e0c0')}`:'');
  if(!J)return s+`<p>${th('wq.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('wq.offer',{town:siteName(J.town),cr:nf(J.per*(WQ_N+2))})}</p>`+B(th('wq.take'),()=>{wqTake();renderUI()},{k:'wqtake'})+'</div>';
  s+=`<p>${th('wq.on',{n:J.n,m:WQ_N,town:siteName(J.town),s:Math.max(0,Math.round(WQ_LIMIT-J.t))})}</p>`;if(J.n<WQ_N)return s+'</div>';return s+B(th('wq.swap',{cr:nf(J.per*6)}),()=>{wqSwap();renderUI()},{k:'wqswap'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+wqHTML()}
