// ---------------------------------------------------------------- the smoke screen: a column wants to get across the river without the guns on the far bank seeing it. Fly low upwind of the ford and lay smoke, so the wind carries it over the crossing while they wade. The authority will pay well to know the hour instead
const mqOf=()=>CAR&&CAR.mq||null;
const MQ_T0=240,MQ_WIN=60,MQ_R=90,MQ_NEED=6,MQ_PASS=.6,MQ_LOW=30,MQ_NEAR=1500,MQ_EVERY=1.2,MQ_LIFE=150,MQ_MAX=90;
function mqMake(){for(let k=0;k<30;k++){const z=rnd(-MAPR*.6,MAPR*.6),x=riverX(z);if(terrH(x,z)>WATER)continue;let T=null,bd=1e9;for(const t of towns()){const d=Math.hypot(t.x-x,t.z-z);if(d<bd){bd=d;T=t}}if(!T)continue;
    return{town:T.id,x,z,st:'offer',t:0,pf:[],drop:0,ok:0,seen:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function mqStart(){if(mqOf())return null;const J=mqMake();if(!J)return null;CAR.mq=J;radio('ops','ops.mq_call',{town:siteName(J.town)});mqMarks();saveCareer();return J}
function mqTake(){const J=mqOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.mq_take',{s:MQ_T0,w:MQ_WIN,a:MQ_LOW});mqEnts();mqMarks();saveCareer();return'ok'}
function mqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.mq2);const J=mqOf();if(!J)return;if(J.st!=='on'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.mq_town',mq2:1});return}G.marks.push({x:J.x,z:J.z,k:'mark.mq_ford',mq2:1})}
function mqEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='mqford');const J=mqOf();if(!J||J.st!=='on')return;G.ents.push({k:'mqford',x:J.x,y:WATER,z:J.z})}
function mqCover(J){let n=0;for(const p of J.pf)if(Math.hypot(p.x-J.x,p.z-J.z)<MQ_R)n++;return n}
function mqSell(){const J=mqOf();if(!J||J.st!=='on'||J.t>=MQ_T0)return'no';const cr=J.per*6;money(cr);deed('ruth',1);deed('greed',1);addRep('auth',3,true);addRep('front',-5,true);radio('ops','ops.mq_sold',{cr:nf(cr)});logE('log.mq_sold',{cr:nf(cr)});mqEnd('sold');return'ok'}
function mqFinish(){const J=mqOf();if(!J)return'no';const k=J.seen?J.ok/J.seen:0;if(k>=MQ_PASS){const cr=J.per*5;money(cr);addXP(20);deed('dare',1);addRep('front',3,true);addRep('auth',-2,true);radio('ops','ops.mq_done',{cr:nf(cr),p:Math.round(k*100)});logE('log.mq_done',{cr:nf(cr)});mqEnd('screened');return'ok'}
  const cr=J.per;money(cr);addRep('front',-1,true);radio('ops','ops.mq_thin',{cr:nf(cr),p:Math.round(k*100)});logE('log.mq_thin',{cr:nf(cr)});mqEnd('thin');return'ok'}
function mqEnd(how){const J=mqOf();if(!J)return;CAR.mqN=(CAR.mqN||0)+1;CAR.mqK=CAR.mqK||{screened:0,thin:0,sold:0};if(CAR.mqK[how]!=null)CAR.mqK[how]++;CAR.mq=null;if(G)G.ents=G.ents.filter(e=>e.k!=='mqford');mqMarks();saveCareer()}
function updSmoke(dt){const J=mqOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='mqford'))mqEnts();if(!G.marks.some(k=>k.mq2))mqMarks();const t0=J.t;J.t+=dt;
  const w=windV();for(const p of J.pf){p.x+=w[0]*dt;p.z+=w[1]*dt;p.age+=dt}J.pf=J.pf.filter(p=>p.age<MQ_LIFE);
  if(J.pf.length&&Math.random()<dt*8){const p=pick(J.pf);emit(p.x+rnd(-15,15),terrH(p.x,p.z)+rnd(2,10),p.z+rnd(-15,15),w[0]*.5,rnd(0,.4),w[1]*.5,rnd(5,8),8,26,.78,.78,.76,.05,0,0)}
  if(J.t>=MQ_T0&&J.t<MQ_T0+MQ_WIN){if(t0<MQ_T0)radio('ops','ops.mq_go');J.seen+=dt;if(mqCover(J)>=MQ_NEED)J.ok+=dt}
  if(J.t>=MQ_T0+MQ_WIN){mqFinish();return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.x,h.z-J.z);if(d>MQ_NEAR*1.5)return;const agl=h.y-terrH(h.x,h.z);
  if(!h.onGround&&agl<MQ_LOW&&d<MQ_NEAR){J.drop+=dt;if(J.drop>=MQ_EVERY){J.drop=0;if(J.pf.length<MQ_MAX)J.pf.push({x:h.x,z:h.z,age:0})}}
  const n=mqCover(J);G.prompt=J.t<MQ_T0?{k:'ui.mq_lay',v:{s:Math.ceil(MQ_T0-J.t),n,m:MQ_NEED,a:MQ_LOW},age:0}:{k:'ui.mq_cross',v:{s:Math.ceil(MQ_T0+MQ_WIN-J.t),n,m:MQ_NEED},age:0}}
function mqDay(){const J=mqOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.mq=null;mqMarks();saveCareer()}return}if(CAR.day>9&&Math.random()<.03)mqStart()}
function mqHTML(){const J=mqOf();if(!J&&!CAR.mqN)return'';const K=CAR.mqK||{screened:0,thin:0,sold:0};let s=`<div class="item"><b>${th('mq.title')}</b>`+(CAR.mqN?` ${chip(th('mq.n',{a:K.screened,b:K.thin,c:K.sold}),'#d0d0d0')}`:'');
  if(!J)return s+`<p>${th('mq.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('mq.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('mq.take'),()=>{mqTake();renderUI()},{k:'mqtake'})+'</div>';
  s+=`<p>${th('mq.on',{s:Math.max(0,Math.round(MQ_T0-J.t)),n:mqCover(J),m:MQ_NEED})}</p>`;if(J.t>=MQ_T0)return s+'</div>';return s+B(th('mq.sell',{cr:nf(J.per*6)}),()=>{mqSell();renderUI()},{k:'mqsell'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+mqHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='mqford')return d2(e,s);const J=mqOf();const n=J&&J.t>=MQ_T0?Math.min(8,Math.floor((J.t-MQ_T0)/6)):0;for(let i=0;i<n;i++)drawMesh(MESH.soldier,model(e.x-30+i*8,WATER-.4,e.z+rnd(-.3,.3),0,0,0,1,1,1),[.35,.4,.28])}}
