// ---------------------------------------------------------------- the fireworks show: on a festival night a town hires you to carry its fireworks crew and fly them to each launch point over the town on the beat, so every shell bursts where the crowd can see it. A quarry would buy the whole load for blasting instead
const fwOf=()=>CAR&&CAR.fw||null;
const FW_N=6,FW_GAP=12,FW_WIN=3,FW_R=320,FW_NEAR=60,FW_LO=120,FW_HI=300,FW_LIMIT=1200;
function fwMake(){const T=pick(towns());if(!T)return null;const a0=rnd(0,TAU),pts=[];for(let i=0;i<4;i++){const a=a0+i*TAU/4;pts.push({x:T.x+Math.cos(a)*FW_R,z:T.z+Math.sin(a)*FW_R})}
  return{town:T.id,pts,st:'offer',t:0,load:0,show:0,st0:0,cue:0,good:0,per:Math.round((50+CAR.pilot.lvl*5)/10)*10}}
function fwStart(){if(fwOf())return null;const J=fwMake();if(!J)return null;CAR.fw=J;radio('ops','ops.fw_call',{town:siteName(J.town)});fwMarks();saveCareer();return J}
function fwTake(){const J=fwOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.fw_take',{town:siteName(J.town)});fwMarks();saveCareer();return'ok'}
function fwMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.fw2);const J=fwOf();if(!J)return;const T=SITE[J.town];if(J.show){const p=J.pts[J.cue%4];G.marks.push({x:p.x,z:p.z,k:'mark.fw_cue',fw2:1});return}
  if(T)G.marks.push({x:T.x,z:T.z,k:J.load?'mark.fw_start':'mark.fw_town',fw2:1})}
const fwOwner=J=>{const f=SITE[J.town]&&SITE[J.town].own;return FACS.includes(f)?f:null};
function fwLoad(){const J=fwOf();if(!J||J.st!=='on'||J.load)return'no';if(nightK()<.5){G.prompt={k:'ui.fw_dark',age:0};return'dark'}J.load=1;radio('pilot','pilot.fw_load');fwMarks();saveCareer();return'ok'}
function fwBegin(){const J=fwOf();if(!J||!J.load||J.show)return'no';J.show=1;J.st0=J.t;J.cue=0;radio('ops','ops.fw_begin');fwMarks();saveCareer();return'ok'}
function fwBurst(p,y,good){const c=good?pick([[1,.3,.25],[.3,.6,1],[1,.85,.3],[.4,1,.5],[1,.4,1]]):[.5,.45,.4];for(let i=0;i<(good?40:8);i++){const a=rnd(0,TAU),b=rnd(-1,1),v=rnd(12,26),q=Math.sqrt(1-b*b);
  emit(p.x,y,p.z,Math.cos(a)*q*v,b*v,Math.sin(a)*q*v,rnd(1.4,2.4),2,.5,c[0],c[1],c[2],.6,1,2)}}
function fwFinish(){const J=fwOf();if(!J)return'no';const sh=J.good/FW_N,cr=Math.round(J.per*(1+sh*4)),f=fwOwner(J);money(cr);addXP(5+J.good*3);if(sh>=.8){deed('honor',1);if(f)addRep(f,2,true)}else if(sh<.4&&f)addRep(f,-1,true);
  radio('ops',sh>=.8?'ops.fw_great':'ops.fw_done',{a:J.good,b:FW_N,cr:nf(cr)});logE('log.fw_done',{a:J.good,b:FW_N,cr:nf(cr)});fwEnd(sh>=.8?'great':'fair');return'ok'}
function fwSell(){const J=fwOf();if(!J||!J.load||J.show)return'no';const cr=J.per*4,f=fwOwner(J);money(cr);deed('greed',1);if(f)addRep(f,-3,true);radio('ops','ops.fw_sold',{cr:nf(cr)});logE('log.fw_sold',{cr:nf(cr)});fwEnd('sold');return'ok'}
function fwEnd(how){const J=fwOf();if(!J)return;if(how==='late')radio('ops','ops.fw_late');CAR.fwN=(CAR.fwN||0)+1;CAR.fwK=CAR.fwK||{great:0,fair:0,sold:0};if(CAR.fwK[how]!=null)CAR.fwK[how]++;CAR.fw=null;fwMarks();saveCareer()}
function fwAction(h){const J=fwOf();if(!J||J.st!=='on'||J.load||!h||h.kind!=='heli')return null;if(atTown(h,J.town))return{k:'act.fw_load',v:{},fn:()=>fwLoad()};return null}
function updFireworks(dt){const J=fwOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.fw2))fwMarks();J.t+=dt;if(J.t>=FW_LIMIT&&!J.show){fwEnd('late');return}
  const h=HL;if(!J.load||!h||h.kind!=='heli'||!h.alive)return;const T=SITE[J.town];if(!T)return;const agl=h.y-terrH(h.x,h.z);
  if(!J.show){if(!h.onGround&&Math.hypot(h.x-T.x,h.z-T.z)<200&&agl>=FW_LO&&agl<=FW_HI)fwBegin();return}
  const st=J.t-J.st0,ct=(J.cue+1)*FW_GAP,p=J.pts[J.cue%4];if(st>=ct-FW_WIN&&st<=ct+FW_WIN){G.prompt={k:'ui.fw_now',age:0};
    if(!h.onGround&&Math.hypot(h.x-p.x,h.z-p.z)<FW_NEAR&&agl>=FW_LO&&agl<=FW_HI){J.good++;fwBurst(p,h.y+40,true);J.cue++;radio('pilot','pilot.fw_good');if(J.cue>=FW_N){fwFinish();return}fwMarks()}}
  else if(st>ct+FW_WIN){fwBurst(p,terrH(p.x,p.z)+20,false);J.cue++;radio('pilot','pilot.fw_miss');if(J.cue>=FW_N){fwFinish();return}fwMarks()}
  else G.prompt={k:'ui.fw_next',v:{s:Math.max(0,Math.ceil(ct-FW_WIN-st))},age:0}}
function fwDay(){const J=fwOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.fw=null;fwMarks();saveCareer()}return}if(CAR.day>5&&Math.random()<.04)fwStart()}
function fwHTML(){const J=fwOf();if(!J&&!CAR.fwN)return'';const K=CAR.fwK||{great:0,fair:0,sold:0};let s=`<div class="item"><b>${th('fw.title')}</b>`+(CAR.fwN?` ${chip(th('fw.n',{a:K.great,b:K.fair,c:K.sold}),'#f0d0a0')}`:'');
  if(!J)return s+`<p>${th('fw.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('fw.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('fw.take'),()=>{fwTake();renderUI()},{k:'fwtake'})+'</div>';
  return s+`<p>${th(J.show?'fw.show':J.load?'fw.loaded':'fw.on',{town:siteName(J.town),a:J.good,b:J.cue})}</p>`+(J.load&&!J.show?B(th('fw.sell',{cr:nf(J.per*4)}),()=>{fwSell();renderUI()},{k:'fwsell'}):'')+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+fwHTML()}
