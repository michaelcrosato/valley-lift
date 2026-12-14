// ---------------------------------------------------------------- the leaflet drop: a faction wants its leaflets scattered over three towns held by others. Pass low and fast over each town and the bundles burst behind you. Fly too low and the town's guards shoot. The towns' own people will pay you to throw their reply out instead
const xqOf=()=>CAR&&CAR.xq||null;
const XQ_N=3,XQ_R=150,XQ_HI=100,XQ_LOW=45,XQ_FAST=15,XQ_LIMIT=1200;
function xqMake(){const tw=towns();for(let k=0;k<40;k++){const F=pick(FACS);const others=tw.filter(t=>{const o=SITE[t.id]&&SITE[t.id].own;return o&&o!==F});if(others.length<XQ_N)continue;
    const c=pick(others);const near=others.slice().sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z)).slice(0,XQ_N);
    return{fac:F,towns:near.map(t=>({id:t.id,x:t.x,z:t.z,own:SITE[t.id].own,done:0})),st:'offer',t:0,hit:0,swap:false,cd:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function xqStart(){if(xqOf())return null;const J=xqMake();if(!J)return null;CAR.xq=J;radio('ops','ops.xq_call',{fac:facName(J.fac)});xqMarks();saveCareer();return J}
function xqTake(){const J=xqOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.xq_take',{n:XQ_N,h:XQ_HI});xqMarks();saveCareer();return'ok'}
function xqSwap(){const J=xqOf();if(!J||J.st!=='on'||J.swap)return'no';J.swap=true;radio('pilot','pilot.xq_swap');saveCareer();return'ok'}
function xqLeft(J){return J.towns.filter(s=>!s.done).length}
function xqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.xq2);const J=xqOf();if(!J)return;for(const s of J.towns)if(!s.done)G.marks.push({x:s.x,z:s.z,k:'mark.xq_town',xq2:1})}
function xqDrop(J,s){s.done=1;for(let i=0;i<40;i++)emit(s.x+rnd(-40,40),terrH(s.x,s.z)+rnd(30,70),s.z+rnd(-40,40),rnd(-3,3),rnd(-.5,.5),rnd(-3,3),rnd(6,10),.6,.6,1,1,.95,.9,0,.15);
  const n=xqLeft(J);radio('ops',n?'ops.xq_drop':'ops.xq_last',{n,town:siteName(s.id)});xqMarks();if(!n)xqFinish();else saveCareer()}
function xqFinish(){const J=xqOf();if(!J)return'no';
  if(J.swap){const cr=J.per*5;money(cr);deed('greed',1);addRep(J.fac,-4,true);for(const s of J.towns)if(FACS.includes(s.own))addRep(s.own,1,true);radio('ops','ops.xq_swapped',{cr:nf(cr),fac:facName(J.fac)});logE('log.xq_swapped',{cr:nf(cr)});xqEnd('swapped');return'ok'}
  let cr=J.per*4;if(!J.hit)cr+=J.per;money(cr);addXP(16);deed('dare',1);addRep(J.fac,3,true);for(const s of J.towns)if(FACS.includes(s.own))addRep(s.own,-1,true);radio('ops','ops.xq_done',{cr:nf(cr),fac:facName(J.fac)});logE('log.xq_done',{cr:nf(cr)});xqEnd('dropped');return'ok'}
function xqEnd(how){const J=xqOf();if(!J)return;if(how==='late')radio('ops','ops.xq_late');CAR.xqN=(CAR.xqN||0)+1;CAR.xqK=CAR.xqK||{dropped:0,swapped:0,late:0};if(CAR.xqK[how]!=null)CAR.xqK[how]++;CAR.xq=null;xqMarks();saveCareer()}
function updLeaflet(dt){const J=xqOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.xq2))xqMarks();J.t+=dt;J.cd=Math.max(0,J.cd-dt);
  if(J.t>=XQ_LIMIT){xqEnd('late');return}const h=HL;if(!h||h.kind!=='heli'||!h.alive||h.onGround)return;const sp=Math.hypot(h.vx||0,h.vz||0);
  for(const s of J.towns){if(s.done)continue;const d=Math.hypot(h.x-s.x,h.z-s.z);if(d>XQ_R)continue;const agl=h.y-terrH(h.x,h.z);
    if(agl<XQ_LOW&&!J.swap&&J.cd<=0){J.cd=2;J.hit++;hurt(h,3,'hard');radio('pilot','pilot.xq_shot')}
    if(agl<=XQ_HI&&sp>=XQ_FAST){xqDrop(J,s);return}G.prompt={k:'ui.xq_how',v:{h:XQ_HI,v:XQ_FAST},age:0}}}
function xqDay(){const J=xqOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.xq=null;xqMarks();saveCareer()}return}if(CAR.day>8&&Math.random()<.035)xqStart()}
function xqHTML(){const J=xqOf();if(!J&&!CAR.xqN)return'';const K=CAR.xqK||{dropped:0,swapped:0,late:0};let s=`<div class="item"><b>${th('xq.title')}</b>`+(CAR.xqN?` ${chip(th('xq.n',{a:K.dropped,b:K.swapped,c:K.late}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('xq.none')}</p></div>`;const list=J.towns.map(x=>siteName(x.id)).join(', ');
  if(J.st==='offer')return s+`<p>${th('xq.offer',{fac:facName(J.fac),towns:list,cr:nf(J.per*4)})}</p>`+B(th('xq.take'),()=>{xqTake();renderUI()},{k:'xqtake'})+'</div>';
  s+=`<p>${th('xq.on',{a:XQ_N-xqLeft(J),n:XQ_N,h:XQ_HI,v:XQ_FAST,low:XQ_LOW,s:Math.max(0,Math.round(XQ_LIMIT-J.t))})}</p>`;if(J.swap)return s+`<p>${th('xq.swapping')}</p></div>`;
  return s+B(th('xq.swap',{cr:nf(J.per*5)}),()=>{xqSwap();renderUI()},{k:'xqswap'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+xqHTML()}
