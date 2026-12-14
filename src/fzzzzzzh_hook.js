// ---------------------------------------------------------------- the mail hook: outlying farms hang their mail bags on a line between two poles, and the post office pays you to snatch them without landing, hook down, in a fast low pass. Too slow and the hook won't catch; too low and you hit the poles. A bag carries a money letter that a crook would pay to see go missing
const pkOf=()=>CAR&&CAR.pk||null;
const PK_N=3,PK_NEAR=6,PK_LO=3,PK_HI=8,PK_MIN=12,PK_MAX=35,PK_HIT=2.5,PK_LIMIT=900;
function pkMake(){const tw=towns();for(let k=0;k<20;k++){const T=pick(tw);if(!T)continue;const p=[];for(let i=0;i<30&&p.length<PK_N;i++){const s=landSpot(T.x,T.z,rnd(600,1400));if(!s)continue;
    const g=terrH(s.x,s.z);if(g<=WATER+2||p.some(q=>Math.hypot(q.x-s.x,q.z-s.z)<300))continue;p.push({x:s.x,z:s.z,g,got:0})}
  if(p.length===PK_N)return{town:T.id,poles:p,st:'offer',t:0,bags:0,per:Math.round((40+CAR.pilot.lvl*4)/10)*10}}return null}
function pkStart(){if(pkOf())return null;const J=pkMake();if(!J)return null;CAR.pk=J;radio('ops','ops.pk_call',{town:siteName(J.town)});pkMarks();saveCareer();return J}
function pkTake(){const J=pkOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.pk_take',{town:siteName(J.town)});pkEnts();pkMarks();saveCareer();return'ok'}
function pkMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.pk2);const J=pkOf();if(!J)return;const T=SITE[J.town];if(T&&(J.st==='offer'||J.bags))G.marks.push({x:T.x,z:T.z,k:'mark.pk_post',pk2:1});
  if(J.st==='on')J.poles.forEach(p=>{if(!p.got)G.marks.push({x:p.x,z:p.z,k:'mark.pk_pole',pk2:1})})}
function pkEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='pkpole');const J=pkOf();if(!J||J.st!=='on')return;J.poles.forEach((p,i)=>G.ents.push({k:'pkpole',x:p.x,y:p.g,z:p.z,i}))}
const pkOwner=J=>{const f=SITE[J.town]&&SITE[J.town].own;return FACS.includes(f)?f:null};
function pkSnag(i){const J=pkOf();if(!J||J.st!=='on')return'no';const p=J.poles[i];if(!p||p.got)return'no';p.got=1;J.bags++;radio('pilot','pilot.pk_snag',{count:J.bags,n:PK_N});pkMarks();saveCareer();return'ok'}
function pkHand(){const J=pkOf();if(!J||!J.bags)return'no';const all=J.bags===PK_N,cr=J.per*J.bags+(all?J.per*2:0);money(cr);addXP(8*J.bags);if(all){deed('dare',1);const f=pkOwner(J);if(f)addRep(f,1,true)}
  radio('ops','ops.pk_done',{cr:nf(cr)});logE('log.pk_done',{a:J.bags,b:PK_N,cr:nf(cr)});pkEnd(all?'full':'part');return'ok'}
function pkRob(){const J=pkOf();if(!J||!J.bags)return'no';const cr=J.per*5,f=pkOwner(J);money(cr);deed('greed',1);if(f)addRep(f,-3,true);radio('ops','ops.pk_rob',{cr:nf(cr)});logE('log.pk_rob',{cr:nf(cr)});pkEnd('robbed');return'ok'}
function pkEnd(how){const J=pkOf();if(!J)return;if(how==='late')radio('ops','ops.pk_late');CAR.pkN=(CAR.pkN||0)+1;CAR.pkK=CAR.pkK||{full:0,part:0,robbed:0};if(CAR.pkK[how]!=null)CAR.pkK[how]++;
  CAR.pk=null;if(G)G.ents=G.ents.filter(e=>e.k!=='pkpole');pkMarks();saveCareer()}
function pkAction(h){const J=pkOf();if(!J||J.st!=='on'||!J.bags||!h||h.kind!=='heli')return null;if(atTown(h,J.town))return{k:'act.pk_hand',v:{count:J.bags},fn:()=>pkHand()};return null}
function updHook(dt){const J=pkOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='pkpole'))pkEnts();if(!G.marks.some(k=>k.pk2))pkMarks();J.t+=dt;if(J.t>=PK_LIMIT){pkEnd('late');return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive||h.onGround)return;J.cool=Math.max(0,(J.cool||0)-dt);
  for(let i=0;i<J.poles.length;i++){const p=J.poles[i];if(p.got)continue;const d=Math.hypot(h.x-p.x,h.z-p.z);if(d>60)continue;const agl=h.y-p.g,sp=Math.hypot(h.vx,h.vz);
    if(d<10&&agl<PK_HIT&&!J.cool){J.cool=2;hurt(h,20,'hard');radio('pilot','pilot.pk_poles');continue}
    if(d<PK_NEAR&&agl>=PK_LO&&agl<=PK_HI){if(sp<PK_MIN)G.prompt={k:'ui.pk_slow',age:0};else if(sp>PK_MAX)G.prompt={k:'ui.pk_fast',age:0};else pkSnag(i)}
    else if(d<60)G.prompt={k:'ui.pk_line',age:0}}}
function pkDay(){const J=pkOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.pk=null;pkMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.04)pkStart()}
function pkHTML(){const J=pkOf();if(!J&&!CAR.pkN)return'';const K=CAR.pkK||{full:0,part:0,robbed:0};let s=`<div class="item"><b>${th('pk.title')}</b>`+(CAR.pkN?` ${chip(th('pk.n',{a:K.full,b:K.part,c:K.robbed}),'#d8c8e0')}`:'');
  if(!J)return s+`<p>${th('pk.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('pk.offer',{town:siteName(J.town),cr:nf(J.per*(PK_N+2))})}</p>`+B(th('pk.take'),()=>{pkTake();renderUI()},{k:'pktake'})+'</div>';
  return s+`<p>${th('pk.on',{town:siteName(J.town),a:J.bags,b:PK_N,s:Math.max(0,Math.round(PK_LIMIT-J.t))})}</p>`+(J.bags?B(th('pk.rob',{cr:nf(J.per*5)}),()=>{pkRob();renderUI()},{k:'pkrob'}):'')+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+pkHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='pkpole')return d2(e,s);const J=pkOf(),p=J&&J.poles[e.i];for(const o of[-4,4])drawMesh(MESH.pole,model(e.x+o,e.y,e.z,0,0,0,.4,.6,.4),[.45,.35,.25]);
  for(let i=-3;i<=3;i++)drawMesh(MESH.crate,model(e.x+i,e.y+5.2,e.z,0,0,0,1,.04,.04),[.2,.2,.2]);if(p&&!p.got)drawMesh(MESH.crate,model(e.x,e.y+4,e.z,0,0,0,.7,1,.5),[.55,.45,.3])}}
