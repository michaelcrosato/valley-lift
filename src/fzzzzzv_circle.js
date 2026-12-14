// ---------------------------------------------------------------- field patterns: a farmer near a town wants a strange ring pressed into the wheat overnight to pull in paying sightseers. Fly the ring low and slow so your rotor wash flattens the crop, point by point and in order. A newspaper pays to hear who really made it
const ccOf=()=>CAR&&CAR.cc||null;
const CC_N=8,CC_RAD=70,CC_HIT=14,CC_LOW=10,CC_SLOW=15,CC_LIMIT=600;
function ccMake(){const tw=towns();for(let k=0;k<40;k++){const T=pick(tw);if(!T)continue;const p=landSpot(T.x,T.z,rnd(500,900));if(!p)continue;let ok=true;const pts=[];
    for(let i=0;i<CC_N;i++){const a=i/CC_N*TAU,x=p.x+Math.cos(a)*CC_RAD,z=p.z+Math.sin(a)*CC_RAD;if(terrH(x,z)<=WATER+1){ok=false;break}pts.push({x,z})}if(!ok)continue;
    return{town:T.id,x:p.x,z:p.z,pts,next:0,st:'offer',t:0,done:0,told:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function ccStart(){if(ccOf())return null;const J=ccMake();if(!J)return null;CAR.cc=J;radio('ops','ops.cc_call',{town:siteName(J.town)});ccMarks();saveCareer();return J}
function ccTake(){const J=ccOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.cc_take',{town:siteName(J.town),n:CC_N,s:CC_LIMIT});ccEnts();ccMarks();saveCareer();return'ok'}
function ccMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.cc2);const J=ccOf();if(!J)return;if(J.st==='offer'){G.marks.push({x:J.x,z:J.z,k:'mark.cc_field',cc2:1});return}
  if(J.next<CC_N){const p=J.pts[J.next];G.marks.push({x:p.x,z:p.z,k:'mark.cc_next',cc2:1})}}
function ccEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='ccpost');const J=ccOf();if(!J||J.st!=='on')return;J.pts.forEach((p,i)=>G.ents.push({k:'ccpost',i,x:p.x,z:p.z,y:terrH(p.x,p.z)}))}
function ccDone(){const J=ccOf();if(!J)return;const cr=J.per*4;money(cr);addXP(20);deed('dare',1);addRep('front',1,true);radio('ops','ops.cc_done',{cr:nf(cr),town:siteName(J.town)});logE('log.cc_done',{cr:nf(cr)});J.done=1;ccEnd('made')}
function ccTell(){const J=ccOf();if(!J||J.told)return'no';J.told=1;const cr=J.per*3;money(cr);deed('greed',1);addRep('front',-2,true);radio('ops','ops.cc_told',{cr:nf(cr)});logE('log.cc_told',{cr:nf(cr)});ccEnd('told');return'ok'}
function ccEnd(how){const J=ccOf();if(!J)return;if(how==='late')radio('ops','ops.cc_late');CAR.ccN=(CAR.ccN||0)+1;CAR.ccK=CAR.ccK||{made:0,told:0};if(how==='made'||how==='told')CAR.ccK[how]++;
  CAR.cc=null;if(G)G.ents=G.ents.filter(e=>e.k!=='ccpost');ccMarks();saveCareer()}
function updCircle(dt){const J=ccOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='ccpost'))ccEnts();if(!G.marks.some(k=>k.cc2))ccMarks();J.t+=dt;if(J.t>=CC_LIMIT){ccEnd('late');return}
  const h=HL;if(!h||h.kind!=='heli'||h.onGround||J.next>=CC_N)return;const p=J.pts[J.next],d=Math.hypot(h.x-p.x,h.z-p.z);if(d>CC_HIT+30)return;const agl=h.y-terrH(h.x,h.z),sp=Math.hypot(h.vx,h.vz);
  if(d>CC_HIT||agl>CC_LOW||sp>CC_SLOW){G.prompt={k:'ui.cc_low',v:{m:CC_LOW},age:0};return}
  for(let i=0;i<12;i++)emit(p.x+rnd(-6,6),terrH(p.x,p.z)+.5,p.z+rnd(-6,6),rnd(-4,4),rnd(.5,2),rnd(-4,4),1.5,1,3,.85,.75,.4,.5,2,.1);J.next++;radio('pilot','pilot.cc_point',{n:J.next,m:CC_N});ccMarks();
  if(J.next>=CC_N)ccDone();else saveCareer()}
function ccDay(){const J=ccOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.cc=null;ccMarks();saveCareer()}return}const se=seasonOf&&seasonOf();if(se!=='summer'&&se!=='autumn')return;if(CAR.day>6&&Math.random()<.04)ccStart()}
function ccHTML(){const J=ccOf();if(!J&&!CAR.ccN)return'';const K=CAR.ccK||{made:0,told:0};let s=`<div class="item"><b>${th('cc.title')}</b>`+(CAR.ccN?` ${chip(th('cc.n',{a:K.made,b:K.told}),'#e8d890')}`:'');
  if(!J)return s+`<p>${th('cc.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('cc.offer',{town:siteName(J.town),cr:nf(J.per*4),s:CC_LIMIT})}</p>`+B(th('cc.take'),()=>{ccTake();renderUI()},{k:'cctake'})+'</div>';
  return s+`<p>${th('cc.on',{n:J.next,m:CC_N,s:Math.max(0,Math.round(CC_LIMIT-J.t))})}</p>`+B(th('cc.tell',{cr:nf(J.per*3)}),()=>{ccTell();renderUI()},{k:'cctell'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+ccHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='ccpost')return d2(e,s);const J=ccOf();if(!J)return;const flat=e.i<J.next;drawMesh(flat?MESH.crate:MESH.pole,flat?model(e.x,e.y,e.z,e.i*.8,0,0,10,.05,10):model(e.x,e.y,e.z,0,0,0,1,.25,1),flat?[.7,.6,.3]:[.9,.85,.3])}}
