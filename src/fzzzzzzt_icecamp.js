// ---------------------------------------------------------------- the ice camp: a storm front is coming over the range, and four scientists are camped high on the ice with a box of ice cores that took them a season to drill. Fly them out before the storm reaches the camp, in as many trips as your seats need. The cores take room a person could use. A mining company would pay a lot for those cores and the secrets of the ground under the ice
const icOf=()=>CAR&&CAR.ic||null;
const IC_PEOPLE=4,IC_CORE=2,IC_ETA=480,IC_NEAR=25,IC_LIMIT=1200;
function icMake(){const tw=towns();for(let k=0;k<20;k++){const T=pick(tw);if(!T)continue;let best=null;for(let i=0;i<14;i++){const a=rnd(0,TAU),r=rnd(2000,4000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
    if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;const g=terrH(x,z);if(g<=WATER+20)continue;if(!best||g>best.g)best={x,z,g}}
  if(best)return{town:T.id,x:best.x,z:best.z,g:best.g,st:'offer',t:0,left:IC_PEOPLE,aboard:0,saved:0,core:'camp',per:Math.round((40+CAR.pilot.lvl*5)/10)*10}}return null}
function icStart(){if(icOf())return null;const J=icMake();if(!J)return null;CAR.ic=J;radio('ops','ops.ic_call',{town:siteName(J.town)});icMarks();saveCareer();return J}
function icTake(){const J=icOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.ic_take',{n:IC_PEOPLE,m:Math.round(IC_ETA/60)});icEnts();icMarks();saveCareer();return'ok'}
const icStorm=J=>J.t>=IC_ETA;
function icMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ic2);const J=icOf();if(!J)return;const T=SITE[J.town];if(T&&(J.st!=='on'||J.aboard||J.core==='aboard'))G.marks.push({x:T.x,z:T.z,k:'mark.ic_town',ic2:1});
  if(J.st==='on'&&!icStorm(J)&&(J.left||J.core==='camp'))G.marks.push({x:J.x,z:J.z,k:'mark.ic_camp',ic2:1})}
function icEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='iccamp');const J=icOf();if(!J||J.st!=='on')return;G.ents.push({k:'iccamp',x:J.x,y:J.g,z:J.z})}
const icSeats=h=>typeof freeSeats==='function'&&h?freeSeats(h):IC_PEOPLE;
function icBoard(h){const J=icOf();if(!J||!J.left||icStorm(J))return'no';const n=Math.min(J.left,Math.max(0,icSeats(h)));if(n<1){radio('pilot','pilot.ic_full');return'full'}
  J.left-=n;J.aboard+=n;radio('pilot','pilot.ic_board',{n,m:J.left});icMarks();saveCareer();return'ok'}
function icCores(h){const J=icOf();if(!J||J.core!=='camp'||icStorm(J))return'no';if(icSeats(h)<IC_CORE){radio('pilot','pilot.ic_full');return'full'}J.core='aboard';radio('pilot','pilot.ic_cores');icMarks();saveCareer();return'ok'}
function icUnload(){const J=icOf();if(!J||(!J.aboard&&J.core!=='aboard'))return'no';let cr=J.aboard*J.per;J.saved+=J.aboard;const n=J.aboard;J.aboard=0;
  if(J.core==='aboard'){J.core='safe';cr+=J.per*3}if(J.saved===IC_PEOPLE&&J.core!=='camp'){cr+=J.per*2}if(cr)money(cr);if(n){addXP(5*n);deed('mercy',1);addRep('relief',1,true)}
  radio('ops','ops.ic_unload',{cr:nf(cr),n:J.saved,m:IC_PEOPLE});logE('log.ic_unload',{cr:nf(cr)});icCheck();return'ok'}
function icSell(){const J=icOf();if(!J||J.core!=='aboard')return'no';const cr=J.per*6;money(cr);deed('greed',1);addRep('relief',-2,true);addRep('corv',1,true);J.core='sold';radio('ops','ops.ic_sold',{cr:nf(cr)});logE('log.ic_sold',{cr:nf(cr)});icCheck();return'ok'}
function icCheck(){const J=icOf();if(!J)return;const campDone=(!J.left&&J.core!=='camp')||icStorm(J);if(campDone&&!J.aboard&&J.core!=='aboard'){icEnd(J.saved===IC_PEOPLE?(J.core==='sold'?'sold':'all'):'part');return}icMarks();saveCareer()}
function icEnd(how){const J=icOf();if(!J)return;if(how==='part')radio('ops','ops.ic_part',{n:J.saved,m:IC_PEOPLE});if(how==='all')radio('ops','ops.ic_all');
  CAR.icN=(CAR.icN||0)+1;CAR.icK=CAR.icK||{all:0,part:0,sold:0};if(CAR.icK[how]!=null)CAR.icK[how]++;CAR.ic=null;if(G)G.ents=G.ents.filter(e=>e.k!=='iccamp');icMarks();saveCareer()}
function icAction(h){const J=icOf();if(!J||J.st!=='on'||!h||h.kind!=='heli')return null;
  if((J.aboard||J.core==='aboard')&&atTown(h,J.town))return{k:'act.ic_unload',v:{town:siteName(J.town)},fn:()=>icUnload()};
  if(!icStorm(J)&&landedOK(h)&&Math.hypot(h.x-J.x,h.z-J.z)<IC_NEAR){if(J.left&&icSeats(h)>=1)return{k:'act.ic_board',v:{n:J.left},fn:()=>icBoard(h)};if(J.core==='camp')return{k:'act.ic_cores',v:{},fn:()=>icCores(h)}}return null}
function updIceCamp(dt){const J=icOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='iccamp'))icEnts();if(!G.marks.some(k=>k.ic2))icMarks();const was=icStorm(J);J.t+=dt;
  if(!was&&icStorm(J)){radio('ops',J.left?'ops.ic_storm':'ops.ic_storm_clear',{n:J.left});icCheck();if(!icOf())return}if(J.t>=IC_LIMIT){icEnd('part');return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.x,h.z-J.z);
  if(d<800){const k=icStorm(J)?1:clamp((J.t-(IC_ETA-180))/180,0,1)*.7;if(k>0&&!h.onGround){const w=windV(),gm=Math.max(6,Math.hypot(w[0],w[1]));h.vx+=gm*k*dt*Math.sin(J.t*2.1);h.vz+=gm*k*dt*Math.cos(J.t*1.7)}
    if(!icStorm(J)&&d<300)G.prompt={k:'ui.ic_eta',v:{s:Math.max(0,Math.ceil(IC_ETA-J.t))},age:0}}
  if(icStorm(J)&&d<1500&&Math.random()<dt*30)emit(h.x+rnd(-60,60),h.y+rnd(-10,30),h.z+rnd(-60,60),rnd(-15,15),rnd(-4,0),rnd(-15,15),2,.3,.3,.95,.95,1,.2,0,0)}
function icDay(){const J=icOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.ic=null;icMarks();saveCareer()}return}const s=seasonOf();if(s!=='autumn'&&s!=='winter')return;if(CAR.day>6&&Math.random()<.035)icStart()}
function icHTML(){const J=icOf();if(!J&&!CAR.icN)return'';const K=CAR.icK||{all:0,part:0,sold:0};let s=`<div class="item"><b>${th('ic.title')}</b>`+(CAR.icN?` ${chip(th('ic.n',{a:K.all,b:K.part,c:K.sold}),'#d8e0c0')}`:'');
  if(!J)return s+`<p>${th('ic.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('ic.offer',{town:siteName(J.town),n:IC_PEOPLE,cr:nf(J.per*(IC_PEOPLE+5))})}</p>`+B(th('ic.take'),()=>{icTake();renderUI()},{k:'ictake'})+'</div>';
  s+=`<p>${th('ic.on',{a:J.saved,b:J.aboard,c:J.left,s:Math.max(0,Math.round(IC_ETA-J.t))})}</p>`;if(J.core!=='aboard')return s+'</div>';
  return s+B(th('ic.sell',{cr:nf(J.per*6)}),()=>{icSell();renderUI()},{k:'icsell'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+icHTML()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.ic;return fs(h)-(J&&h===HL?J.aboard+(J.core==='aboard'?IC_CORE:0):0)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='iccamp')return d2(e,s);drawMesh(MESH.crate,model(e.x,e.y-.3,e.z,0,0,0,22,.4,22),[.92,.95,1]);
  const J=icOf();const n=J?J.left:0;for(let i=0;i<2;i++)drawMesh(MESH.tent,model(e.x-12+i*5,e.y,e.z+10,0,0,0,1.4,1.2,1.6),[.9,.45,.2]);
  for(let i=0;i<n;i++)drawMesh(MESH.soldier,model(e.x-6+i*1.5,e.y,e.z+6,0,0,0,1,1,1),[.85,.3,.2]);if(J&&J.core==='camp')drawMesh(MESH.crate,model(e.x+8,e.y+.5,e.z+8,0,0,0,1.6,1,1),[.3,.45,.6])}}
