// ---------------------------------------------------------------- the falcon eggs: the last pair of cliff falcons nested on a ledge where no climber can reach, and the breeding station wants the eggs before the cliff crumbles. Put one skid lightly on the rock and hold it there while the warden reaches out, then fly the warm box home before the eggs chill. A collector would pay far more, and ask no questions
const egOf=()=>CAR&&CAR.eg||null;
const EG_NEAR=5,EG_LO=.5,EG_HI=4,EG_HOLD=5,EG_WARM=600,EG_LIMIT=1200;
function egMake(){const tw=towns();for(let k=0;k<20;k++){const T=pick(tw);if(!T)continue;let best=null;for(let i=0;i<14;i++){const a=rnd(0,TAU),r=rnd(1000,2500),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
    if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;const g=terrH(x,z);if(g<=WATER+10)continue;const sl=Math.max(Math.abs(terrH(x+8,z)-terrH(x-8,z)),Math.abs(terrH(x,z+8)-terrH(x,z-8)));if(!best||sl>best.sl)best={x,z,g,sl}}
  if(best)return{town:T.id,x:best.x,z:best.z,g:best.g,st:'offer',t:0,hold:0,got:0,warm:EG_WARM,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function egStart(){if(egOf())return null;const J=egMake();if(!J)return null;CAR.eg=J;radio('ops','ops.eg_call',{town:siteName(J.town)});egMarks();saveCareer();return J}
function egTake(){const J=egOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.eg_take',{town:siteName(J.town)});egEnts();egMarks();saveCareer();return'ok'}
function egMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.eg2);const J=egOf();if(!J)return;const T=SITE[J.town];if(J.st!=='on'||J.got){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.eg_station',eg2:1});if(J.st==='on')return}
  G.marks.push({x:J.x,z:J.z,k:'mark.eg_nest',eg2:1})}
function egEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='egnest');const J=egOf();if(!J||J.st!=='on'||J.got)return;G.ents.push({k:'egnest',x:J.x,y:J.g,z:J.z})}
function egGrab(){const J=egOf();if(!J||J.got)return'no';J.got=1;J.warm=EG_WARM;radio('pilot','pilot.eg_got');egEnts();egMarks();saveCareer();return'ok'}
function egHand(){const J=egOf();if(!J||!J.got)return'no';const k=clamp(J.warm/EG_WARM,0,1),cr=Math.round(J.per*(1+k*3));money(cr);addXP(18);deed('mercy',1);addRep('relief',1,true);
  radio('ops','ops.eg_done',{cr:nf(cr)});logE('log.eg_done',{cr:nf(cr)});egEnd('saved');return'ok'}
function egSell(){const J=egOf();if(!J||!J.got)return'no';const cr=J.per*7;money(cr);deed('greed',1);addRep('auth',-2,true);radio('ops','ops.eg_sold',{cr:nf(cr)});logE('log.eg_sold',{cr:nf(cr)});egEnd('sold');return'ok'}
function egEnd(how){const J=egOf();if(!J)return;if(how==='late')radio('ops','ops.eg_late');if(how==='cold')radio('ops','ops.eg_cold');CAR.egN=(CAR.egN||0)+1;CAR.egK=CAR.egK||{saved:0,cold:0,sold:0};if(CAR.egK[how]!=null)CAR.egK[how]++;
  CAR.eg=null;if(G)G.ents=G.ents.filter(e=>e.k!=='egnest');egMarks();saveCareer()}
function egAction(h){const J=egOf();if(!J||J.st!=='on'||!J.got||!h||h.kind!=='heli')return null;if(atTown(h,J.town))return{k:'act.eg_hand',v:{},fn:()=>egHand()};return null}
function updEggs(dt){const J=egOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!J.got&&!G.ents.some(e=>e.k==='egnest'))egEnts();if(!G.marks.some(k=>k.eg2))egMarks();J.t+=dt;if(J.t>=EG_LIMIT){egEnd('late');return}
  if(J.got){J.warm-=dt;if(J.warm<=0){egEnd('cold');return}return}const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.x,h.z-J.z);if(d>80)return;
  if(h.onGround&&d<20){J.hold=0;G.prompt={k:'ui.eg_landed',age:0};return}const agl=h.y-J.g,sp=Math.hypot(h.vx,h.vz);
  if(d<EG_NEAR&&agl>=EG_LO&&agl<=EG_HI&&sp<2){J.hold+=dt;G.prompt={k:'ui.eg_hold',v:{s:Math.max(0,Math.ceil(EG_HOLD-J.hold))},age:0};if(J.hold>=EG_HOLD)egGrab()}
  else{J.hold=Math.max(0,J.hold-dt);G.prompt={k:'ui.eg_near',age:0}}}
function egDay(){const J=egOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.eg=null;egMarks();saveCareer()}return}const s=seasonOf();if(s!=='spring'&&s!=='summer')return;if(CAR.day>6&&Math.random()<.04)egStart()}
function egHTML(){const J=egOf();if(!J&&!CAR.egN)return'';const K=CAR.egK||{saved:0,cold:0,sold:0};let s=`<div class="item"><b>${th('eg.title')}</b>`+(CAR.egN?` ${chip(th('eg.n',{a:K.saved,b:K.cold,c:K.sold}),'#d8e0c0')}`:'');
  if(!J)return s+`<p>${th('eg.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('eg.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('eg.take'),()=>{egTake();renderUI()},{k:'egtake'})+'</div>';
  if(!J.got)return s+`<p>${th('eg.on',{s:Math.max(0,Math.round(EG_LIMIT-J.t))})}</p></div>`;
  return s+`<p>${th('eg.held',{town:siteName(J.town),s:Math.max(0,Math.round(J.warm))})}</p>`+B(th('eg.sell',{cr:nf(J.per*7)}),()=>{egSell();renderUI()},{k:'egsell'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+egHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='egnest')return d2(e,s);drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,1.6,.35,1.6),[.45,.38,.28]);for(let i=0;i<3;i++)drawMesh(MESH.ball,model(e.x+(i-1)*.25,e.y+.4,e.z,0,0,0,.18,.24,.18),[.85,.75,.6])}}
