// ---------------------------------------------------------------- the witness: a farmer saw a faction boss do something terrible and will testify, if they reach the court alive. The boss has lookouts on two hills along the way. Fly low past them or get shot at. The boss also sends word that a ride to their town instead would pay very well
const zkOf=()=>CAR&&CAR.zk||null;
const ZK_SEE=700,ZK_LOW=60,ZK_SPOT=3,ZK_GUN=500,ZK_DMG=2,ZK_PICK=40,ZK_TOWN=80,ZK_LIMIT=900;
function zkMake(){const tw=towns();if(tw.length<3)return null;for(let k=0;k<60;k++){const a=Math.random()*TAU,F0=pick(tw);if(!F0)continue;const r=rnd(800,1500),fx=F0.x+Math.cos(a)*r,fz=F0.z+Math.sin(a)*r;
    if(Math.abs(fx)>MAPR*.85||Math.abs(fz)>MAPR*.85||terrH(fx,fz)<WATER+3)continue;let C=null,cd=0;for(const o of tw){const d=Math.hypot(o.x-fx,o.z-fz);if(d>cd){cd=d;C=o}}if(!C||cd<2500)continue;
    const cown=SITE[C.id]&&SITE[C.id].own,bosses=FACS.filter(f=>f!==cown);if(!bosses.length)continue;const boss=pick(bosses);
    let Bt=null,bd=1e9;for(const o of tw){if(o.id===C.id)continue;const s=SITE[o.id],d=Math.hypot(o.x-fx,o.z-fz)-(s&&s.own===boss?1e5:0);if(d<bd){bd=d;Bt=o}}if(!Bt)continue;
    const L=[.3,.65].map((f,i)=>{const dx=C.x-fx,dz=C.z-fz,n=Math.hypot(dx,dz),off=(i?-1:1)*rnd(100,250);return{x:fx+dx*f-dz/n*off,z:fz+dz*f+dx/n*off}});
    return{fx,fz,court:C.id,bt:Bt.id,boss,own:FACS.includes(cown)?cown:null,L,st:'offer',ph:'pick',t:0,spot:0,seen:0,shot:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function zkStart(){if(zkOf())return null;const J=zkMake();if(!J)return null;CAR.zk=J;radio('ops','ops.zk_call',{boss:facName(J.boss),court:siteName(J.court)});zkMarks();saveCareer();return J}
function zkTake(){const J=zkOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.zk_take',{m:Math.round(ZK_LIMIT/60),h:ZK_LOW});zkEnts();zkMarks();saveCareer();return'ok'}
function zkMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.zk2);const J=zkOf();if(!J)return;if(J.st==='offer'||J.ph==='pick'){G.marks.push({x:J.fx,z:J.fz,k:'mark.zk_farm',zk2:1});if(J.st==='offer')return}
  for(const l of J.L)G.marks.push({x:l.x,z:l.z,k:'mark.zk_look',zk2:1});const C=SITE[J.court],Bt=SITE[J.bt];if(J.ph==='fly'){if(C)G.marks.push({x:C.x,z:C.z,k:'mark.zk_court',zk2:1});if(Bt)G.marks.push({x:Bt.x,z:Bt.z,k:'mark.zk_boss',zk2:1})}}
function zkEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='zklook');const J=zkOf();if(!J||J.st!=='on')return;for(const l of J.L)G.ents.push({k:'zklook',x:l.x,y:terrH(l.x,l.z),z:l.z})}
function zkPick(){const J=zkOf();if(!J||J.ph!=='pick')return'no';J.ph='fly';addXP(4);radio('pilot','pilot.zk_pick',{court:siteName(J.court),bt:siteName(J.bt),boss:facName(J.boss)});zkMarks();saveCareer();return'ok'}
function zkCourt(){const J=zkOf();if(!J||J.ph!=='fly')return'no';let cr=J.per*5;if(!J.seen)cr+=J.per*2;money(cr);addXP(14);deed('honor',1);if(J.shot)deed('dare',1);addRep(J.boss,-2,true);if(J.own)addRep(J.own,2,true);
  radio('ops','ops.zk_court',{cr:nf(cr),boss:facName(J.boss)});logE('log.zk_court',{cr:nf(cr)});zkEnd('court');return'ok'}
function zkSell(){const J=zkOf();if(!J||J.ph!=='fly')return'no';const cr=J.per*8;money(cr);addXP(6);deed('greed',2);deed('ruth',2);addRep(J.boss,3,true);if(J.own)addRep(J.own,-4,true);
  radio('ops','ops.zk_sold',{cr:nf(cr),boss:facName(J.boss)});logE('log.zk_sold',{cr:nf(cr),boss:facName(J.boss)});zkEnd('sold');return'ok'}
function zkAction(h){const J=zkOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;if(J.ph==='pick')return Math.hypot(h.x-J.fx,h.z-J.fz)<ZK_PICK?{k:'act.zk_pick',v:{},fn:()=>zkPick()}:null;
  const C=SITE[J.court],Bt=SITE[J.bt];if(C&&Math.hypot(h.x-C.x,h.z-C.z)<ZK_TOWN)return{k:'act.zk_court',v:{},fn:()=>zkCourt()};if(Bt&&Math.hypot(h.x-Bt.x,h.z-Bt.z)<ZK_TOWN)return{k:'act.zk_sell',v:{boss:facName(J.boss)},fn:()=>zkSell()};return null}
function zkEnd(how){CAR.zkN=(CAR.zkN||0)+1;CAR.zkK=CAR.zkK||{court:0,sold:0,late:0};if(CAR.zkK[how]!=null)CAR.zkK[how]++;CAR.zk=null;if(G)G.ents=G.ents.filter(e=>e.k!=='zklook');zkMarks();saveCareer()}
function updWitness(dt){const J=zkOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.zk2))zkMarks();if(!G.ents.some(e=>e.k==='zklook'))zkEnts();J.t+=dt;
  if(J.t>ZK_LIMIT){if(J.own)addRep(J.own,-1,true);radio('ops','ops.zk_late');zkEnd('late');return}if(J.ph!=='fly')return;const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;
  let near=1e9;for(const l of J.L)near=Math.min(near,Math.hypot(h.x-l.x,h.z-l.z));const agl=h.y-terrH(h.x,h.z);
  if(!J.seen&&near<ZK_SEE){if(agl>ZK_LOW){J.spot+=dt;G.prompt={k:'ui.zk_high',v:{h:ZK_LOW},age:0};if(J.spot>=ZK_SPOT){J.seen=1;radio('pilot','pilot.zk_seen',{boss:facName(J.boss)})}}else{J.spot=Math.max(0,J.spot-dt);G.prompt={k:'ui.zk_low',v:{},age:0}}}
  if(J.seen&&near<ZK_GUN){hurt(h,ZK_DMG*dt,'rifle');J.shot=1}}
function zkDay(){const J=zkOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.zk=null;zkMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)zkStart()}
function zkHTML(){const J=zkOf();if(!J&&!CAR.zkN)return'';const K=CAR.zkK||{court:0,sold:0,late:0};let s=`<div class="item"><b>${th('zk.title')}</b>`+(CAR.zkN?` ${chip(th('zk.n',{a:K.court,b:K.sold,c:K.late}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('zk.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('zk.offer',{court:siteName(J.court),boss:facName(J.boss),cr:nf(J.per*5)})}</p>`+B(th('zk.take'),()=>{zkTake();renderUI()},{k:'zktake'})+'</div>';
  return s+`<p>${th('zk.'+J.ph,{court:siteName(J.court),bt:siteName(J.bt),boss:facName(J.boss),cr:nf(J.per*8),m:Math.max(0,Math.ceil((ZK_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+zkHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='zklook')return d2(e,s);for(const o of[[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]])drawMesh(MESH.pole,model(e.x+o[0],e.y,e.z+o[1],0,0,0,2,.9,2),[.4,.3,.2]);drawMesh(MESH.crate,model(e.x,e.y+8.5,e.z,0,0,0,4,1.6,4),[.45,.35,.25])}}
