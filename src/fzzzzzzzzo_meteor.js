// ---------------------------------------------------------------- the fallen star: a fireball came down in the hills. The museum wants the rock, a private collector pays more, and a prospector's truck is already on its way. Find the smoke, land, dig it out, and choose who gets it
const kjOf=()=>CAR&&CAR.kj||null;
const KJ_MIN=800,KJ_MAX=2500,KJ_AREA=300,KJ_DIG=30,KJ_TOWN=80,KJ_RIVAL=600,KJ_QUICK=300;
function kjMake(){const tw=towns();if(tw.length<2)return null;for(let k=0;k<80;k++){const T=pick(tw),a=Math.random()*TAU,r=rnd(KJ_MIN,KJ_MAX),cx=T.x+Math.cos(a)*r,cz=T.z+Math.sin(a)*r;
    if(Math.abs(cx)>MAPR*.9||Math.abs(cz)>MAPR*.9||terrH(cx,cz)<WATER+1)continue;if(tw.some(o=>Math.hypot(o.x-cx,o.z-cz)<500))continue;
    let C=null,cd=1e9;for(const o of tw){if(o.id===T.id)continue;const d=Math.hypot(o.x-T.x,o.z-T.z);if(d<cd){cd=d;C=o}}if(!C)continue;
    const off=rnd(0,KJ_AREA*.8),b=Math.random()*TAU,own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,col:C.id,cx,cz,sx:cx+Math.cos(b)*off,sz:cz+Math.sin(b)*off,own:FACS.includes(own)?own:null,st:'offer',ph:'find',t:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function kjStart(){if(kjOf())return null;const J=kjMake();if(!J)return null;CAR.kj=J;radio('ops','ops.kj_call',{town:siteName(J.town)});kjMarks();saveCareer();return J}
function kjTake(){const J=kjOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.kj_take',{m:Math.round(KJ_RIVAL/60)});kjEnts();kjMarks();saveCareer();return'ok'}
function kjMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.kj2);const J=kjOf();if(!J)return;const T=SITE[J.town],C=SITE[J.col];
  if(J.st==='offer'){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.kj_museum',kj2:1});return}
  if(J.ph==='find'){G.marks.push({x:J.sx,z:J.sz,k:'mark.kj_area',kj2:1});return}
  if(T)G.marks.push({x:T.x,z:T.z,k:'mark.kj_museum',kj2:1});if(C)G.marks.push({x:C.x,z:C.z,k:'mark.kj_buyer',kj2:1})}
function kjEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='kjrock');const J=kjOf();if(!J||J.st!=='on'||J.ph!=='find')return;G.ents.push({k:'kjrock',x:J.cx,y:terrH(J.cx,J.cz),z:J.cz})}
function kjDig(){const J=kjOf();if(!J||J.st!=='on'||J.ph!=='find')return'no';J.ph='carry';addXP(6);radio('pilot','pilot.kj_dug',{town:siteName(J.town),buyer:siteName(J.col)});kjEnts();kjMarks();saveCareer();return'ok'}
function kjMuseum(){const J=kjOf();if(!J||J.ph!=='carry')return'no';let cr=J.per*5;if(J.t<KJ_QUICK)cr+=J.per;money(cr);addXP(14);deed('honor',1);if(J.own)addRep(J.own,2,true);
  radio('ops','ops.kj_museum',{cr:nf(cr)});logE('log.kj_museum',{cr:nf(cr)});kjEnd('museum');return'ok'}
function kjSell(){const J=kjOf();if(!J||J.ph!=='carry')return'no';const cr=J.per*7;money(cr);deed('greed',1);if(J.own)addRep(J.own,-3,true);
  radio('ops','ops.kj_sold',{cr:nf(cr)});logE('log.kj_sold',{cr:nf(cr)});kjEnd('sold');return'ok'}
function kjEnd(how){const J=kjOf();if(!J)return;CAR.kjN=(CAR.kjN||0)+1;CAR.kjK=CAR.kjK||{museum:0,sold:0,beaten:0};if(CAR.kjK[how]!=null)CAR.kjK[how]++;CAR.kj=null;if(G)G.ents=G.ents.filter(e=>e.k!=='kjrock');kjMarks();saveCareer()}
function kjAction(h){const J=kjOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;
  if(J.ph==='find')return Math.hypot(h.x-J.cx,h.z-J.cz)<KJ_DIG?{k:'act.kj_dig',v:{},fn:()=>kjDig()}:null;
  const T=SITE[J.town],C=SITE[J.col];if(T&&Math.hypot(h.x-T.x,h.z-T.z)<KJ_TOWN)return{k:'act.kj_museum',v:{},fn:()=>kjMuseum()};
  if(C&&Math.hypot(h.x-C.x,h.z-C.z)<KJ_TOWN)return{k:'act.kj_sell',v:{},fn:()=>kjSell()};return null}
function updMeteor(dt){const J=kjOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.kj2))kjMarks();J.t+=dt;if(J.ph!=='find')return;if(!G.ents.some(e=>e.k==='kjrock'))kjEnts();
  if(J.t>KJ_RIVAL){radio('ops','ops.kj_beaten');if(J.own)addRep(J.own,-1,true);kjEnd('beaten');return}
  const h=HL;if(!h)return;const d=Math.hypot(h.x-J.cx,h.z-J.cz),g=terrH(J.cx,J.cz);
  if(d<3000&&Math.random()<dt*12)emit(J.cx+rnd(-3,3),g+2,J.cz+rnd(-3,3),rnd(-.5,.5),rnd(3,5),rnd(-.5,.5),6,3,12,.35,.33,.3,.2,0,-.05);
  if(d<KJ_AREA*1.5&&!h.onGround)G.prompt={k:'ui.kj_smoke',v:{m:Math.max(0,Math.ceil((KJ_RIVAL-J.t)/60))},age:0}}
function kjDay(){const J=kjOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.kj=null;kjMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)kjStart()}
function kjHTML(){const J=kjOf();if(!J&&!CAR.kjN)return'';const K=CAR.kjK||{museum:0,sold:0,beaten:0};let s=`<div class="item"><b>${th('kj.title')}</b>`+(CAR.kjN?` ${chip(th('kj.n',{a:K.museum,b:K.sold,c:K.beaten}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('kj.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('kj.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('kj.take'),()=>{kjTake();renderUI()},{k:'kjtake'})+'</div>';
  return s+`<p>${th(J.ph==='find'?'kj.find':'kj.carry',{town:siteName(J.town),buyer:siteName(J.col),cr:nf(J.per*7),m:Math.max(0,Math.ceil((KJ_RIVAL-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+kjHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='kjrock')return d2(e,s);drawMesh(MESH.ball,model(e.x,e.y+.3,e.z,0,0,0,1.4,1,1.4),[.22,.2,.19])}}
