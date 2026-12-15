// ---------------------------------------------------------------- the fuel trial: a refinery in town has a new fuel blend to sell and wants a figure for the papers. Seal the tank at its pad, fly the circuit to two other towns and back, landing at each, and burn as little as you can. Heavy hands on the collective burn it fast; crawling runs out the clock. Topping up on the way spoils the trial
const xkOf=()=>CAR&&CAR.xk||null;
const XK_TOWN=60,XK_CRUISE=40,XK_PARC=.55,XK_GOOD=.8,XK_BAD=1.3,XK_PAD=300,XK_DRIP=.001;
function xkMake(){const tw=towns();for(let k=0;k<60;k++){const A=pick(tw);if(!A)continue;const o=tw.filter(t=>t.id!==A.id).map(t=>({t,d:Math.hypot(t.x-A.x,t.z-A.z)})).filter(o=>o.d>1200&&o.d<5000).sort((a,b)=>a.d-b.d);if(o.length<2)continue;
    const B=o[0].t,C=o[1].t,L=o[0].d+Math.hypot(C.x-B.x,C.z-B.z)+o[1].d;const own=SITE[A.id]&&SITE[A.id].own;
    return{town:A.id,legs:[B.id,C.id,A.id],L,own:FACS.includes(own)?own:null,st:'offer',ph:'seal',i:0,used:0,lf:0,par:0,t:0,lim:Math.round(L/25+XK_PAD*3),per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function xkStart(){if(xkOf())return null;const J=xkMake();if(!J)return null;CAR.xk=J;radio('ops','ops.xk_call',{town:siteName(J.town)});xkMarks();saveCareer();return J}
function xkTake(){const J=xkOf();if(!J||J.st!=='offer')return'no';J.st='on';radio('ops','ops.xk_take',{a:siteName(J.legs[0]),b:siteName(J.legs[1])});xkMarks();saveCareer();return'ok'}
function xkMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.xk2);const J=xkOf();if(!J)return;const id=J.st!=='on'||J.ph==='seal'?J.town:J.legs[J.i],T=SITE[id];if(T)G.marks.push({x:T.x,z:T.z,k:J.ph==='seal'||J.st!=='on'?'mark.xk_seal':'mark.xk_leg',xk2:1})}
function xkSeal(h){const J=xkOf();if(!J||J.ph!=='seal')return'no';J.ph='fly';J.i=0;J.used=0;J.t=0;J.lf=h.fuel;J.par=J.L/XK_CRUISE*(.25+.75*XK_PARC)/VEH[h.v].fuel*h.S.fuel;radio('pilot','pilot.xk_sealed',{town:siteName(J.legs[0])});xkMarks();saveCareer();return'ok'}
function xkAction(h){const J=xkOf();if(!J||J.st!=='on'||J.ph!=='seal'||!h||h.kind!=='heli'||!landedOK(h))return null;const T=SITE[J.town];if(T&&Math.hypot(h.x-T.x,h.z-T.z)<XK_TOWN)return{k:'act.xk_seal',v:{},fn:()=>xkSeal(h)};return null}
function xkFinish(how){const J=xkOf();if(!J)return;let cr=0;const r=J.par?J.used/J.par:9;if(how==='done'){const q=Math.max(0,Math.min(1,(XK_BAD-r)/(XK_BAD-XK_GOOD)));cr=Math.round((J.per*.5+J.per*3.5*q)/10)*10;if(r<=XK_GOOD){cr+=J.per;deed('honor',1)}if(J.own)addRep(J.own,1,true);addXP(4)}else if(how==='spoiled'){cr=Math.round(J.per*.5/10)*10;addXP(1)}else addXP(1);if(cr)money(cr);
  radio('ops','ops.xk_'+how,{cr:nf(cr),p:Math.round(r*100)});logE('log.xk',{cr:nf(cr)});CAR.xkN=(CAR.xkN||0)+1;CAR.xkK=CAR.xkK||{done:0,spoiled:0,late:0};if(CAR.xkK[how]!=null)CAR.xkK[how]++;if(how==='done')CAR.xkB=Math.min(CAR.xkB||99,Math.round(r*100));CAR.xk=null;xkMarks();saveCareer()}
function updFuelTrial(dt){const J=xkOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.xk2))xkMarks();if(J.ph!=='fly')return;const h=HL;if(!h||h.kind!=='heli')return;J.t+=dt;if(J.t>J.lim){xkFinish('late');return}
  if(h.fuel>J.lf+XK_DRIP){xkFinish('spoiled');return}J.used+=Math.max(0,J.lf-h.fuel);J.lf=h.fuel;
  const T=SITE[J.legs[J.i]];if(!T)return;const d=Math.hypot(h.x-T.x,h.z-T.z);if(d<XK_TOWN&&landedOK(h)){J.i++;if(J.i>=3){xkFinish('done');return}radio('pilot','pilot.xk_leg',{town:siteName(J.legs[J.i]),p:Math.round(J.used/J.par*100)});xkMarks();saveCareer();return}
  G.prompt={k:'ui.xk_fly',v:{town:siteName(J.legs[J.i]),d:Math.round(d),p:Math.round(J.used/J.par*100),s:Math.max(0,Math.round(J.lim-J.t))},age:0}}
function xkDay(){const J=xkOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.xk=null;xkMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)xkStart()}
function xkHTML(){const J=xkOf();if(!J&&!CAR.xkN)return'';const K=CAR.xkK||{done:0,spoiled:0,late:0};let s=`<div class="item"><b>${th('xk.title')}</b>`+(CAR.xkN?` ${chip(th('xk.n',{a:K.done,b:CAR.xkB||0}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('xk.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('xk.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('xk.take'),()=>{xkTake();renderUI()},{k:'xktake'})+'</div>';
  return s+`<p>${th('xk.'+J.ph,{town:siteName(J.ph==='seal'?J.town:J.legs[J.i]),n:J.i+1})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+xkHTML()}
{const us=updService;updService=function(dt){const J=xkOf();if(J&&J.st==='on'&&J.ph==='fly'){if(G)G.service=false;return}return us(dt)}}
