// ---------------------------------------------------------------- the tail job: an insurer thinks a claimant with a bad back is faking. Follow the claimant's truck out of town from far enough back not to be seen, then hold still at a distance and photograph the heavy lifting at the end of the drive. The claimant may offer to make it worth your while to fly away
const xnOf=()=>CAR&&CAR.xn||null;
const XN_NEAR=250,XN_FAR=900,XN_LOW=60,XN_LOWD=400,XN_SPOT=3,XN_LOSE=20,XN_SPD=12,XN_PHOTO=6,XN_PMIN=300,XN_PMAX=600,XN_PV=3,XN_TALK=40,XN_LIMIT=900;
function xnMake(){const tw=towns();for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(800,1500),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
    let ok=true;for(let i=1;i<=10;i++){const f=i/10;if(terrH(T.x+(x-T.x)*f,T.z+(z-T.z)*f)<WATER+1){ok=false;break}}if(!ok)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,sx:T.x,sz:T.z,fx:x,fz:z,tx:T.x,tz:T.z,own:FACS.includes(own)?own:null,st:'offer',ph:'wait',t:0,go:0,seen:0,lose:0,hold:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function xnStart(){if(xnOf())return null;const J=xnMake();if(!J)return null;CAR.xn=J;radio('ops','ops.xn_call',{town:siteName(J.town)});xnMarks();saveCareer();return J}
function xnTake(){const J=xnOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;J.go=30;radio('ops','ops.xn_take',{town:siteName(J.town)});xnEnts();xnMarks();saveCareer();return'ok'}
function xnMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.xn2);const J=xnOf();if(!J)return;G.marks.push({x:J.tx,z:J.tz,k:'mark.xn_truck',xn2:1})}
function xnEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='xntruck');const J=xnOf();if(!J||J.st!=='on')return;G.ents.push({k:'xntruck',x:J.tx,y:terrH(J.tx,J.tz),z:J.tz,ry:Math.atan2(J.fz-J.sz,J.fx-J.sx)})}
function xnBribe(){const J=xnOf();if(!J||J.ph!=='caught')return'no';const cr=J.per*4;money(cr);deed('greed',1);if(J.own)addRep(J.own,-1,true);addXP(2);radio('ops','ops.xn_bribe',{cr:nf(cr)});logE('log.xn_bribe',{cr:nf(cr)});xnEnd('bribe');return'ok'}
function xnAction(h){const J=xnOf();if(!J||J.st!=='on'||J.ph!=='caught'||!h||h.kind!=='heli'||!landedOK(h))return null;if(Math.hypot(h.x-J.tx,h.z-J.tz)<XN_TALK)return{k:'act.xn_bribe',v:{},fn:()=>xnBribe()};return null}
function xnEnd(how){CAR.xnN=(CAR.xnN||0)+1;CAR.xnK=CAR.xnK||{proof:0,bribe:0,blown:0,lost:0};if(CAR.xnK[how]!=null)CAR.xnK[how]++;CAR.xn=null;if(G)G.ents=G.ents.filter(e=>e.k!=='xntruck');xnMarks();saveCareer()}
function updTail(dt){const J=xnOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.xn2))xnMarks();if(!G.ents.some(e=>e.k==='xntruck'))xnEnts();J.t+=dt;
  if(J.t>XN_LIMIT){radio('ops','ops.xn_lost');xnEnd('lost');return}
  if(J.ph==='caught'){J.cw=(J.cw||0)+dt;if(J.cw>60){radio('ops','ops.xn_blown');xnEnd('blown')}return}
  if(J.ph==='wait'){J.go-=dt;if(J.go<=0){J.ph='drive';radio('pilot','pilot.xn_go')}return}
  if(J.ph==='drive'){const dx=J.fx-J.tx,dz=J.fz-J.tz,d=Math.hypot(dx,dz),s=XN_SPD*dt;if(d<=s){J.tx=J.fx;J.tz=J.fz;J.ph='work';radio('pilot','pilot.xn_stop')}else{J.tx+=dx/d*s;J.tz+=dz/d*s}
    const e=G.ents.find(e=>e.k==='xntruck');if(e){e.x=J.tx;e.z=J.tz;e.y=terrH(J.tx,J.tz)}const mk=G.marks.find(k=>k.xn2);if(mk){mk.x=J.tx;mk.z=J.tz}}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.tx,h.z-J.tz),agl=h.y-terrH(h.x,h.z),v=Math.hypot(h.vx||0,h.vy||0,h.vz||0);
  if(d<XN_NEAR||(agl<XN_LOW&&d<XN_LOWD)){J.seen+=dt;J.was=1;G.prompt={k:'ui.xn_seen',v:{s:Math.max(0,Math.ceil(XN_SPOT-J.seen))},age:0};if(J.seen>=XN_SPOT){if(J.ph==='work'){J.ph='caught';J.cw=0;radio('ops','ops.xn_caught')}else{radio('ops','ops.xn_blown');xnEnd('blown')}}return}J.seen=Math.max(0,J.seen-dt*.5);
  if(d>XN_FAR){J.lose+=dt;G.prompt={k:'ui.xn_far',v:{d:Math.round(d)},age:0};if(J.lose>=XN_LOSE){radio('ops','ops.xn_lost');xnEnd('lost')}return}J.lose=0;
  if(J.ph!=='work'){G.prompt={k:'ui.xn_tail',v:{d:Math.round(d)},age:0};return}
  if(d>=XN_PMIN&&d<=XN_PMAX&&v<XN_PV){J.hold+=dt;G.prompt={k:'ui.xn_photo',v:{s:Math.max(0,Math.ceil(XN_PHOTO-J.hold))},age:0};if(J.hold>=XN_PHOTO){let cr=J.per*5;if(!J.was)cr+=J.per;money(cr);deed('honor',1);addXP(6);radio('ops','ops.xn_proof',{cr:nf(cr)});logE('log.xn_proof',{cr:nf(cr)});xnEnd('proof')}return}
  J.hold=0;G.prompt={k:'ui.xn_frame',v:{d:Math.round(d)},age:0}}
function xnDay(){const J=xnOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.xn=null;xnMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)xnStart()}
function xnHTML(){const J=xnOf();if(!J&&!CAR.xnN)return'';const K=CAR.xnK||{proof:0,bribe:0,blown:0,lost:0};let s=`<div class="item"><b>${th('xn.title')}</b>`+(CAR.xnN?` ${chip(th('xn.n',{a:K.proof,b:K.bribe,c:K.blown+K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('xn.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('xn.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('xn.take'),()=>{xnTake();renderUI()},{k:'xntake'})+'</div>';
  return s+`<p>${th('xn.'+J.ph,{town:siteName(J.town),m:Math.max(0,Math.ceil((XN_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+xnHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='xntruck')return d2(e,s);drawMesh(MESH.truck,model(e.x,e.y,e.z,e.ry||0,0,0,1,1,1),[.55,.5,.35])}}
