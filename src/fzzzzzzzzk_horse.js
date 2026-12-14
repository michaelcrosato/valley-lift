// ---------------------------------------------------------------- the stolen horse: thieves took a prize horse and are driving the trailer to another town. Get ahead of the truck and hover low in its path until it stops, then land beside it so the horse can be led home. The thieves offer you money to look the other way
const kvOf=()=>CAR&&CAR.kv||null;
const KV_SPD=16,KV_AHEAD=60,KV_R=50,KV_AGL=25,KV_HOLD=5,KV_NEAR=40;
function kvMake(){const tw=towns();for(let k=0;k<80;k++){const A=pick(tw),B=pick(tw);if(!A||!B||A===B)continue;const d=Math.hypot(B.x-A.x,B.z-A.z);if(d<(k<50?1500:400)||d>4500)continue;
    const own=SITE[A.id]&&SITE[A.id].own;return{from:A.id,to:B.id,ax:A.x,az:A.z,bx:B.x,bz:B.z,p:.15,x:A.x+(B.x-A.x)*.15,z:A.z+(B.z-A.z)*.15,blk:0,stop:0,sp:0,own:FACS.includes(own)?own:null,st:'offer',per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function kvStart(){if(kvOf())return null;const J=kvMake();if(!J)return null;CAR.kv=J;radio('ops','ops.kv_call',{town:siteName(J.from),to:siteName(J.to)});kvMarks();saveCareer();return J}
function kvTake(){const J=kvOf();if(!J||J.st!=='offer')return'no';J.st='on';radio('ops','ops.kv_take',{to:siteName(J.to),m:KV_AGL,s:KV_HOLD});kvEnts();kvMarks();saveCareer();return'ok'}
function kvMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.kv2);const J=kvOf();if(!J)return;if(J.st==='offer'){const T=SITE[J.from];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.kv_town',kv2:1});return}
  G.marks.push({x:J.x,z:J.z,k:J.stop?'mark.kv_stopped':'mark.kv_truck',kv2:1})}
function kvEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='kvtruck');const J=kvOf();if(!J||J.st==='offer')return;G.ents.push({k:'kvtruck',x:J.x,y:terrH(J.x,J.z),z:J.z,a:Math.atan2(J.bx-J.ax,J.bz-J.az)})}
function kvBribe(){const J=kvOf();if(!J||J.st!=='on'||J.stop)return'no';const cr=J.per*6;money(cr);deed('greed',1);if(J.own)addRep(J.own,-3,true);radio('ops','ops.kv_paid',{cr:nf(cr)});logE('log.kv_paid',{cr:nf(cr)});kvEnd('paid');return'ok'}
function kvFree(){const J=kvOf();if(!J||!J.stop)return'no';let cr=J.per*5;if(J.sp<.5)cr+=J.per;money(cr);addXP(16);deed('honor',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.kv_home',{cr:nf(cr),town:siteName(J.from)});logE('log.kv_home',{cr:nf(cr)});kvEnd('home');return'ok'}
function kvGone(){const J=kvOf();if(!J)return;if(J.own)addRep(J.own,-1,true);radio('ops','ops.kv_gone',{to:siteName(J.to)});logE('log.kv_gone',{});kvEnd('gone')}
function kvEnd(how){const J=kvOf();if(!J)return;CAR.kvN=(CAR.kvN||0)+1;CAR.kvK=CAR.kvK||{home:0,gone:0,paid:0};if(CAR.kvK[how]!=null)CAR.kvK[how]++;CAR.kv=null;if(G)G.ents=G.ents.filter(e=>e.k!=='kvtruck');kvMarks();saveCareer()}
function kvAction(h){const J=kvOf();if(!J||J.st!=='on'||!J.stop||!h||h.kind!=='heli'||!landedOK(h))return null;if(Math.hypot(h.x-J.x,h.z-J.z)>KV_NEAR)return null;return{k:'act.kv_free',v:{},fn:()=>kvFree()}}
function updHorse(dt){const J=kvOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='kvtruck'))kvEnts();const h=HL;
  if(!J.stop){const d=Math.max(1,Math.hypot(J.bx-J.ax,J.bz-J.az)),ux=(J.bx-J.ax)/d,uz=(J.bz-J.az)/d;J.p=Math.min(1,J.p+dt*KV_SPD/d);J.x=J.ax+ux*d*J.p;J.z=J.az+uz*d*J.p;if(J.p>=1){kvGone();return}
    const px=J.x+ux*KV_AHEAD,pz=J.z+uz*KV_AHEAD;
    if(h&&h.kind==='heli'&&h.alive&&Math.hypot(h.x-px,h.z-pz)<KV_R&&h.y-terrH(h.x,h.z)<KV_AGL){J.blk+=dt;G.prompt={k:'ui.kv_block',v:{s:Math.max(0,Math.ceil(KV_HOLD-J.blk))},age:0};
      if(J.blk>=KV_HOLD){J.stop=1;J.sp=J.p;radio('ops','ops.kv_stop',{m:KV_NEAR});saveCareer()}}
    else{J.blk=Math.max(0,J.blk-dt*2);if(h&&Math.hypot(h.x-J.x,h.z-J.z)<800)G.prompt={k:'ui.kv_chase',v:{m:KV_AGL},age:0}}
    if(Math.random()<dt*6)emit(J.x-ux*6,terrH(J.x,J.z)+.5,J.z-uz*6,rnd(-1,1),rnd(.5,1.5),rnd(-1,1),1.5,1,3,.6,.5,.35,.6,0,0)}
  else if(h&&!h.onGround&&Math.hypot(h.x-J.x,h.z-J.z)<300)G.prompt={k:'ui.kv_land',v:{m:KV_NEAR},age:0};
  const e=G.ents.find(e=>e.k==='kvtruck');if(e){e.x=J.x;e.z=J.z;e.y=terrH(J.x,J.z)}const mk=G.marks.find(k=>k.kv2);if(mk){mk.x=J.x;mk.z=J.z;mk.k=J.stop?'mark.kv_stopped':'mark.kv_truck'}else kvMarks()}
function kvDay(){const J=kvOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.kv=null;kvMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)kvStart()}
function kvHTML(){const J=kvOf();if(!J&&!CAR.kvN)return'';const K=CAR.kvK||{home:0,gone:0,paid:0};let s=`<div class="item"><b>${th('kv.title')}</b>`+(CAR.kvN?` ${chip(th('kv.n',{a:K.home,b:K.gone,c:K.paid}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('kv.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('kv.offer',{town:siteName(J.from),cr:nf(J.per*5)})}</p>`+B(th('kv.take'),()=>{kvTake();renderUI()},{k:'kvtake'})+'</div>';
  if(J.stop)return s+`<p>${th('kv.stopped',{m:KV_NEAR})}</p></div>`;
  return s+`<p>${th('kv.on',{to:siteName(J.to),p:Math.round(J.p*100)})}</p>`+B(th('kv.bribe',{cr:nf(J.per*6)}),()=>{kvBribe();renderUI()},{k:'kvbribe'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+kvHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='kvtruck')return d2(e,s);const sa=Math.sin(e.a),ca=Math.cos(e.a);drawMesh(MESH.truck,model(e.x,e.y,e.z,e.a,0,0,1,1,1),[.45,.2,.15]);
  drawMesh(MESH.crate,model(e.x-sa*7,e.y+.4,e.z-ca*7,e.a,0,0,2/1.2,2.2/1.1,4.5/1.2),[.5,.38,.25])}}
