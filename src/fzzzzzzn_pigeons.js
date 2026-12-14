// ---------------------------------------------------------------- the pigeon race: the town's racing club needs its birds carried out to a release point and let go inside the race window, so every loft starts level. Fly the basket out, set down at the point and open it when the window opens, then come back to the club for your fee. A gambler with money on a rival loft would pay well for birds let go late
const pnOf=()=>CAR&&CAR.pn||null;
const PN_WAIT=240,PN_WIN=60,PN_NEAR=60,PN_LIMIT=1500,PN_FAST=20;
const pnOwner=J=>{const f=SITE[J.town]&&SITE[J.town].own;return FACS.includes(f)?f:null};
function pnMake(){const tw=towns();for(let k=0;k<30;k++){const T=pick(tw);if(!T)continue;const a=rnd(0,TAU),r=rnd(3000,5000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
    if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;const g=terrH(x,z);if(g<=WATER+5)continue;
    return{town:T.id,x,z,g,st:'offer',t:0,load:0,tl:0,rel:0,good:0,fast:0,deal:0,per:Math.round((50+CAR.pilot.lvl*5)/10)*10}}return null}
function pnStart(){if(pnOf())return null;const J=pnMake();if(!J)return null;CAR.pn=J;radio('ops','ops.pn_call',{town:siteName(J.town)});pnMarks();saveCareer();return J}
function pnTake(){const J=pnOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.pn_take',{town:siteName(J.town)});pnMarks();saveCareer();return'ok'}
function pnMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.pn2);const J=pnOf();if(!J)return;const T=SITE[J.town];
  if(J.st==='on'&&J.load&&!J.rel){G.marks.push({x:J.x,z:J.z,k:'mark.pn_release',pn2:1});return}if(T)G.marks.push({x:T.x,z:T.z,k:'mark.pn_club',pn2:1})}
function pnWin(J){const s=J.t-J.tl;return s<PN_WAIT?'early':s<PN_WAIT+PN_WIN?'on':'late'}
function pnLoad(){const J=pnOf();if(!J||J.st!=='on'||J.load)return'no';J.load=1;J.tl=J.t;radio('ops','ops.pn_load',{s:PN_WAIT});radio('ops','ops.pn_gambler',{cr:nf(J.per*5)});pnMarks();saveCareer();return'ok'}
function pnDeal(){const J=pnOf();if(!J||!J.load||J.rel||J.deal)return'no';J.deal=1;radio('ops','ops.pn_deal');saveCareer();return'ok'}
function pnBirds(J){const T=SITE[J.town];if(!T)return;const dx=T.x-J.x,dz=T.z-J.z,d=Math.hypot(dx,dz)||1;
  for(let i=0;i<24;i++){const v=rnd(14,20);emit(J.x+rnd(-2,2),J.g+1.5,J.z+rnd(-2,2),dx/d*v+rnd(-3,3),rnd(2,6),dz/d*v+rnd(-3,3),rnd(5,8),.5,.4,.75,.75,.78,0,0,0)}}
function pnRelease(){const J=pnOf();if(!J||!J.load||J.rel)return'no';const w=pnWin(J);pnBirds(J);
  if(w==='on'){J.rel=1;J.good=1;J.fast=(J.t-J.tl-PN_WAIT)<PN_FAST?1:0;radio('ops','ops.pn_away');pnMarks();saveCareer();return'ok'}
  if(w==='late'&&J.deal){const cr=J.per*5;money(cr);deed('greed',1);const f=pnOwner(J);if(f)addRep(f,-3,true);radio('ops','ops.pn_dealt',{cr:nf(cr)});logE('log.pn_dealt',{cr:nf(cr)});pnEnd('dealt');return'ok'}
  const cr=J.per;money(cr);radio('ops',w==='early'?'ops.pn_early':'ops.pn_void',{cr:nf(cr)});logE('log.pn_void',{cr:nf(cr)});pnEnd('void');return'ok'}
function pnCollect(){const J=pnOf();if(!J||!J.rel||!J.good)return'no';const cr=J.per*4+(J.fast?J.per:0);money(cr);addXP(14);deed('honor',1);const f=pnOwner(J);if(f)addRep(f,1,true);
  radio('ops',J.fast?'ops.pn_won_fast':'ops.pn_won',{cr:nf(cr)});logE('log.pn_won',{cr:nf(cr)});pnEnd('won');return'ok'}
function pnEnd(how){const J=pnOf();if(!J)return;if(how==='late')radio('ops','ops.pn_late');CAR.pnN=(CAR.pnN||0)+1;CAR.pnK=CAR.pnK||{won:0,void:0,dealt:0,late:0};if(CAR.pnK[how]!=null)CAR.pnK[how]++;
  CAR.pn=null;pnMarks();saveCareer()}
function pnAction(h){const J=pnOf();if(!J||J.st!=='on'||!h||h.kind!=='heli')return null;
  if(!J.load)return atTown(h,J.town)?{k:'act.pn_load',v:{},fn:()=>pnLoad()}:null;
  if(J.rel)return J.good&&atTown(h,J.town)?{k:'act.pn_collect',v:{},fn:()=>pnCollect()}:null;
  const d=Math.hypot(h.x-J.x,h.z-J.z),sp=Math.hypot(h.vx,h.vz);if(d<PN_NEAR&&sp<5&&(h.onGround||h.y-terrH(h.x,h.z)<40))return{k:'act.pn_release',v:{},fn:()=>pnRelease()};return null}
function updPigeons(dt){const J=pnOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.pn2))pnMarks();J.t+=dt;if(J.t>=PN_LIMIT){pnEnd('late');return}
  if(!J.load||J.rel)return;const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;if(Math.hypot(h.x-J.x,h.z-J.z)>300)return;const w=pnWin(J),s=J.t-J.tl;
  if(w==='early')G.prompt={k:'ui.pn_early',v:{s:Math.max(0,Math.ceil(PN_WAIT-s))},age:0};else if(w==='on')G.prompt={k:'ui.pn_now',v:{s:Math.max(0,Math.ceil(PN_WAIT+PN_WIN-s))},age:0};else G.prompt={k:J.deal?'ui.pn_late_deal':'ui.pn_late',age:0}}
function pnDay(){const J=pnOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.pn=null;pnMarks();saveCareer()}return}if(seasonOf()==='winter')return;if(CAR.day>8&&Math.random()<.035)pnStart()}
function pnHTML(){const J=pnOf();if(!J&&!CAR.pnN)return'';const K=CAR.pnK||{won:0,void:0,dealt:0,late:0};let s=`<div class="item"><b>${th('pn.title')}</b>`+(CAR.pnN?` ${chip(th('pn.n',{a:K.won,b:K.void,c:K.dealt}),'#d8e0c0')}`:'');
  if(!J)return s+`<p>${th('pn.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('pn.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('pn.take'),()=>{pnTake();renderUI()},{k:'pntake'})+'</div>';
  if(!J.load)return s+`<p>${th('pn.load',{town:siteName(J.town)})}</p></div>`;
  if(J.rel)return s+`<p>${th('pn.home',{town:siteName(J.town)})}</p></div>`;
  const w=pnWin(J),left=Math.max(0,Math.round(J.tl+PN_WAIT-J.t));s+=`<p>${w==='early'?th('pn.wait',{s:left}):w==='on'?th('pn.open'):th('pn.shut')}</p>`;
  if(J.deal)return s+`<p>${th('pn.dealt')}</p></div>`;return s+B(th('pn.deal',{cr:nf(J.per*5)}),()=>{pnDeal();renderUI()},{k:'pndeal'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+pnHTML()}
