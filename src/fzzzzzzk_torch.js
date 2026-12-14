// ---------------------------------------------------------------- the flame relay: the valley's games open with a flame carried from town to town, and this year it goes by air. An open lamp in a moving door blows out if the air rushing past is too strong, so fly with the wind, not into it. If it goes out you can fly back for a proper relight, or strike a lighter on the quiet
const tcOf=()=>CAR&&CAR.tc||null;
const TC_N=4,TC_AIR=22,TC_BLOW=3,TC_LIMIT=1500;
function tcMake(){const tw=towns();for(let k=0;k<20;k++){const T0=pick(tw);if(!T0)continue;const ch=[T0];for(let i=1;i<TC_N;i++){const L=ch[ch.length-1];const c=tw.filter(t=>!ch.includes(t)).map(t=>({t,d:Math.hypot(t.x-L.x,t.z-L.z)})).filter(q=>q.d>=800&&q.d<=4000).sort((a,b)=>a.d-b.d)[0];if(!c)break;ch.push(c.t)}
    if(ch.length===TC_N)return{chain:ch.map(t=>t.id),st:'offer',t:0,leg:0,lit:0,blow:0,cheat:0,outs:0,per:Math.round((50+CAR.pilot.lvl*5)/10)*10}}return null}
function tcStart(){if(tcOf())return null;const J=tcMake();if(!J)return null;CAR.tc=J;radio('ops','ops.tc_call',{town:siteName(J.chain[0])});tcMarks();saveCareer();return J}
function tcTake(){const J=tcOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.tc_take',{town:siteName(J.chain[0])});tcMarks();saveCareer();return'ok'}
function tcMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.tc2);const J=tcOf();if(!J)return;const id=J.st!=='on'?J.chain[0]:(J.lit||!J.leg)?J.chain[J.leg]:J.chain[J.leg-1];const T=SITE[id];
  if(T)G.marks.push({x:T.x,z:T.z,k:J.st!=='on'||!J.leg?'mark.tc_start':J.lit?'mark.tc_next':'mark.tc_relight',tc2:1})}
const tcOwner=id=>{const f=SITE[id]&&SITE[id].own;return FACS.includes(f)?f:null};
function tcLight(){const J=tcOf();if(!J||J.st!=='on'||J.lit)return'no';J.lit=1;J.blow=0;if(!J.leg)J.leg=1;radio('pilot','pilot.tc_lit');tcMarks();saveCareer();return'ok'}
function tcPass(){const J=tcOf();if(!J||!J.lit||!J.leg)return'no';const id=J.chain[J.leg];J.leg++;radio('ops','ops.tc_pass',{town:siteName(id)});if(J.leg>=TC_N){tcFinish();return'ok'}tcMarks();saveCareer();return'ok'}
function tcCheat(){const J=tcOf();if(!J||J.lit||!J.leg)return'no';J.lit=1;J.blow=0;J.cheat=1;deed('greed',1);radio('pilot','pilot.tc_cheat');tcMarks();saveCareer();return'ok'}
function tcFinish(){const J=tcOf();if(!J)return'no';const last=J.chain[TC_N-1],f=tcOwner(last);const caught=J.cheat&&(CAR.tcSpot!=null?CAR.tcSpot:Math.random()<.4);
  if(caught){if(f)addRep(f,-3,true);radio('ops','ops.tc_caught');logE('log.tc_caught');tcEnd('caught');return'ok'}
  const cr=Math.round(J.per*(5-Math.min(2,J.outs)*.5));money(cr);addXP(20);if(!J.cheat&&!J.outs){deed('honor',1);if(f)addRep(f,2,true)}radio('ops','ops.tc_done',{town:siteName(last),cr:nf(cr)});logE('log.tc_done',{cr:nf(cr)});tcEnd(J.cheat?'quiet':'clean');return'ok'}
function tcEnd(how){const J=tcOf();if(!J)return;if(how==='late')radio('ops','ops.tc_late');CAR.tcN=(CAR.tcN||0)+1;CAR.tcK=CAR.tcK||{clean:0,quiet:0,caught:0};if(CAR.tcK[how]!=null)CAR.tcK[how]++;CAR.tc=null;tcMarks();saveCareer()}
function tcAction(h){const J=tcOf();if(!J||J.st!=='on'||!h||h.kind!=='heli')return null;
  if(!J.leg){if(atTown(h,J.chain[0]))return{k:'act.tc_take',v:{},fn:()=>tcLight()};return null}
  if(J.lit&&atTown(h,J.chain[J.leg]))return{k:'act.tc_pass',v:{},fn:()=>tcPass()};if(!J.lit&&atTown(h,J.chain[J.leg-1]))return{k:'act.tc_relight',v:{},fn:()=>tcLight()};return null}
function updTorch(dt){const J=tcOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.tc2))tcMarks();J.t+=dt;if(J.t>=TC_LIMIT){tcEnd('late');return}
  const h=HL;if(!J.lit||!h||h.kind!=='heli'||!h.alive||h.onGround)return;const w=windV(),air=Math.hypot(h.vx-w[0],h.vz-w[1]);
  if(air>TC_AIR){J.blow+=dt;G.prompt={k:'ui.tc_flicker',age:0}}else J.blow=Math.max(0,J.blow-dt*.5);
  if(J.blow>TC_BLOW){J.lit=0;J.blow=0;J.outs++;radio('pilot','pilot.tc_out');tcMarks();saveCareer();return}
  if(Math.random()<dt*8)emit(h.x,h.y+.5,h.z,rnd(-.5,.5)+w[0]*.1,rnd(1,2),rnd(-.5,.5)+w[1]*.1,.6,.6,.1,1,.6,.15,.5,1,0)}
function tcDay(){const J=tcOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.tc=null;tcMarks();saveCareer()}return}if(CAR.day>8&&Math.random()<.03)tcStart()}
function tcHTML(){const J=tcOf();if(!J&&!CAR.tcN)return'';const K=CAR.tcK||{clean:0,quiet:0,caught:0};let s=`<div class="item"><b>${th('tc.title')}</b>`+(CAR.tcN?` ${chip(th('tc.n',{a:K.clean,b:K.quiet,c:K.caught}),'#f0c8a0')}`:'');
  if(!J)return s+`<p>${th('tc.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('tc.offer',{town:siteName(J.chain[0]),cr:nf(J.per*5)})}</p>`+B(th('tc.take'),()=>{tcTake();renderUI()},{k:'tctake'})+'</div>';
  const left=Math.max(0,Math.round(TC_LIMIT-J.t));if(!J.leg)return s+`<p>${th('tc.start',{town:siteName(J.chain[0]),s:left})}</p></div>`;
  if(J.lit)return s+`<p>${th('tc.on',{town:siteName(J.chain[J.leg]),a:J.leg,b:TC_N-1,s:left})}</p></div>`;
  return s+`<p>${th('tc.out',{town:siteName(J.chain[J.leg-1]),s:left})}</p>`+B(th('tc.cheat'),()=>{tcCheat();renderUI()},{k:'tccheat'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+tcHTML()}
