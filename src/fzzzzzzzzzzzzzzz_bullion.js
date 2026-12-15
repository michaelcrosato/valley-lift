// ---------------------------------------------------------------- the bullion run: a town bank needs gold flown to its branch in another town. Halfway there a voice on the radio says the branch is being robbed and asks you to bring the gold to a field instead. Maybe it's true, maybe it's the robbers. Fly past the town and look before you choose, or meet the voice at the field and find out the hard way
const ztOf=()=>CAR&&CAR.zt||null;
const ZT_TOWN=60,ZT_FIELD=60,ZT_SEE=400,ZT_HALF=.6,ZT_GUN=8,ZT_HURT=25,ZT_REAL=.3,ZT_LIMIT=900;
const ztLand=(x,z)=>Math.abs(x)<MAPR*.88&&Math.abs(z)<MAPR*.88&&terrH(x,z)>WATER+3;
function ztMake(){const tw=towns();if(tw.length<2)return null;for(let k=0;k<40;k++){const A=pick(tw);if(!A)continue;const far=tw.filter(o=>o.id!==A.id&&Math.hypot(o.x-A.x,o.z-A.z)>2500);const B=far.length?pick(far):null;if(!B)continue;
    const mx=(A.x+B.x)/2,mz=(A.z+B.z)/2,L=Math.hypot(B.x-A.x,B.z-A.z),nx=-(B.z-A.z)/L,nz=(B.x-A.x)/L,s=Math.random()<.5?-1:1,r=rnd(1000,2000),fx=mx+nx*r*s,fz=mz+nz*r*s;if(!ztLand(fx,fz))continue;
    const own=SITE[B.id]&&SITE[B.id].own;return{a:A.id,b:B.id,fx,fz,own:FACS.includes(own)?own:null,st:'offer',ph:'load',t:0,call:0,real:Math.random()<ZT_REAL?1:0,seen:0,gun:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function ztStart(){if(ztOf())return null;const J=ztMake();if(!J)return null;CAR.zt=J;radio('ops','ops.zt_call',{a:siteName(J.a),b:siteName(J.b)});ztMarks();saveCareer();return J}
function ztTake(){const J=ztOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.zt_take',{a:siteName(J.a)});ztMarks();saveCareer();return'ok'}
function ztMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.zt2);const J=ztOf();if(!J)return;const A=SITE[J.a],B=SITE[J.b];if(J.st==='offer'||J.ph==='load'){if(A)G.marks.push({x:A.x,z:A.z,k:'mark.zt_bank',zt2:1});return}
  if(B)G.marks.push({x:B.x,z:B.z,k:'mark.zt_branch',zt2:1});if(J.call)G.marks.push({x:J.fx,z:J.fz,k:'mark.zt_field',zt2:1})}
function ztEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='ztsmoke');const J=ztOf();if(!J||J.st!=='on'||!J.call||!J.real)return;const B=SITE[J.b];if(B)G.ents.push({k:'ztsmoke',x:B.x+20,y:terrH(B.x+20,B.z),z:B.z,t:0})}
function ztLoad(){const J=ztOf();if(!J||J.st!=='on'||J.ph!=='load')return'no';J.ph='carry';addXP(2);radio('pilot','pilot.zt_load',{b:siteName(J.b)});ztMarks();saveCareer();return'ok'}
function ztPay(how){const J=ztOf();if(!J)return;const h=HL;let cr=0;
  if(how==='safe'){cr=J.per*5+(J.call?J.per:0);deed('honor',1);if(J.own)addRep(J.own,1,true)}
  else if(how==='hot'){if(h)hurt(h,ZT_HURT,'gun');cr=J.per*3;if(J.own)addRep(J.own,1,true)}
  else if(how==='field'){cr=J.per*6;deed('mercy',1);if(J.own)addRep(J.own,2,true)}
  else if(how==='robbed'){if(h)hurt(h,ZT_HURT/2,'gun');if(J.own)addRep(J.own,-2,true)}
  else if(how==='split'){cr=J.per*9;deed('greed',2);deed('ruth',1);if(J.own)addRep(J.own,-4,true)}
  if(cr)money(cr);addXP(how==='robbed'?2:8);radio('ops','ops.zt_'+how,{cr:nf(cr),b:siteName(J.b)});logE('log.zt',{cr:nf(cr)});ztEnd(how)}
function ztSplit(){const J=ztOf();if(!J||J.ph!=='carry'||!J.call||J.real||J.gun<=0)return'no';ztPay('split');return'ok'}
function ztAction(h){const J=ztOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;
  if(J.ph==='load'){const A=SITE[J.a];if(A&&Math.hypot(h.x-A.x,h.z-A.z)<ZT_TOWN)return{k:'act.zt_load',v:{},fn:()=>ztLoad()};return null}
  if(J.call&&!J.real&&J.gun>0)return{k:'act.zt_split',v:{},fn:()=>ztSplit()};const B=SITE[J.b];if(B&&Math.hypot(h.x-B.x,h.z-B.z)<ZT_TOWN)return{k:'act.zt_hand',v:{},fn:()=>{ztPay(J.call&&J.real?'hot':'safe');return'ok'}};
  if(J.call&&J.real&&Math.hypot(h.x-J.fx,h.z-J.fz)<ZT_FIELD)return{k:'act.zt_hand',v:{},fn:()=>{ztPay('field');return'ok'}};return null}
function ztEnd(how){CAR.ztN=(CAR.ztN||0)+1;CAR.ztK=CAR.ztK||{safe:0,hot:0,field:0,robbed:0,split:0,lost:0};if(CAR.ztK[how]!=null)CAR.ztK[how]++;CAR.zt=null;if(G)G.ents=G.ents.filter(e=>e.k!=='ztsmoke');ztMarks();saveCareer()}
function updBullion(dt){const J=ztOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.zt2))ztMarks();J.t+=dt;
  if(J.t>ZT_LIMIT){if(J.own)addRep(J.own,-2,true);if(J.ph==='carry')deed('ruth',1);radio('ops','ops.zt_lost');ztEnd('lost');return}if(J.ph!=='carry')return;
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const A=SITE[J.a],B=SITE[J.b];if(!A||!B)return;const db=Math.hypot(h.x-B.x,h.z-B.z),ab=Math.hypot(B.x-A.x,B.z-A.z);
  if(!J.call&&db<ab*ZT_HALF){J.call=1;radio('ops','ops.zt_divert',{b:siteName(J.b)});ztEnts();ztMarks();saveCareer()}
  if(J.call&&!J.seen&&db<ZT_SEE){J.seen=1;radio('pilot',J.real?'pilot.zt_smoke':'pilot.zt_quiet',{b:siteName(J.b)});saveCareer()}
  const sm=J.real&&G.ents.find(e=>e.k==='ztsmoke');if(sm){sm.t-=dt;if(sm.t<=0&&typeof emit==='function'){sm.t=.3;emit(sm.x+rnd(-4,4),sm.y+6,sm.z+rnd(-4,4),rnd(-1,1),rnd(3,5),rnd(-1,1),6,3,9,.2,.2,.2,.3,2,-.05)}}
  if(!J.call||J.real)return;const df=Math.hypot(h.x-J.fx,h.z-J.fz);if(df<ZT_FIELD&&landedOK(h)){if(J.gun===0)radio('ops','ops.zt_guns');J.gun+=dt;G.prompt={k:'ui.zt_guns',v:{s:Math.max(0,Math.ceil(ZT_GUN-J.gun))},age:0};if(J.gun>=ZT_GUN)ztPay('robbed');return}
  J.gun=0;if(df<300)G.prompt={k:'ui.zt_field',v:{},age:0}}
function ztDay(){const J=ztOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.zt=null;ztMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)ztStart()}
function ztHTML(){const J=ztOf();if(!J&&!CAR.ztN)return'';const K=CAR.ztK||{safe:0,hot:0,field:0,robbed:0,split:0,lost:0};let s=`<div class="item"><b>${th('zt.title')}</b>`+(CAR.ztN?` ${chip(th('zt.n',{a:K.safe+K.hot+K.field,b:K.robbed,c:K.split,d:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('zt.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('zt.offer',{a:siteName(J.a),b:siteName(J.b),cr:nf(J.per*5)})}</p>`+B(th('zt.take'),()=>{ztTake();renderUI()},{k:'zttake'})+'</div>';
  return s+`<p>${th(J.ph==='load'?'zt.load':J.call?'zt.divert':'zt.carry',{a:siteName(J.a),b:siteName(J.b),m:Math.max(0,Math.ceil((ZT_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+ztHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='ztsmoke')return d2(e,s);drawMesh(MESH.crate,model(e.x,e.y+1,e.z,0,0,0,2,1,1.4),[.18,.16,.15])}}
