// ---------------------------------------------------------------- under the bridges: a gambler in town bets you can't fly under three road bridges along the river inside three minutes. Go under the deck, not over it, and don't clip it. A bookie pays better if you lose on purpose
const ubOf=()=>CAR&&CAR.ub||null;
const UB_N=3,UB_GAP=500,UB_DECK=14,UB_LIMIT=180,UB_WAIT=1200;
function ubBridge(z){const rx=riverX(z),deck=WATER+UB_DECK;let a=0,b=0;for(let w=40;w<=320;w+=10){if(!a&&terrH(rx-w,z)>=deck-1)a=w;if(!b&&terrH(rx+w,z)>=deck-1)b=w;if(a&&b)break}if(!a||!b)return null;return{x:rx,z,l:a,r:b,y:deck,done:0}}
function ubMake(){const tw=towns();for(let k=0;k<60;k++){const z0=rnd(-MAPR*.6,MAPR*.6),br=[];for(let i=0;i<UB_N;i++){const b=ubBridge(z0+i*UB_GAP);if(!b)break;br.push(b)}if(br.length<UB_N)continue;
    let T=null,bd=1e9;for(const t of tw){const d=Math.hypot(t.x-br[0].x,t.z-br[0].z);if(d<bd){bd=d;T=t}}if(!T||bd>3000)continue;return{town:T.id,br,st:'offer',t:0,run:0,go:0,pz:null,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function ubStart(){if(ubOf())return null;const J=ubMake();if(!J)return null;CAR.ub=J;radio('ops','ops.ub_call',{town:siteName(J.town)});ubMarks();saveCareer();return J}
function ubTake(){const J=ubOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.ub_take',{n:UB_N,s:UB_LIMIT});ubEnts();ubMarks();saveCareer();return'ok'}
function ubMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ub2);const J=ubOf();if(!J)return;const b=J.br.find(q=>!q.done);if(b)G.marks.push({x:b.x,z:b.z,k:'mark.ub_bridge',ub2:1})}
function ubEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='ubdeck');const J=ubOf();if(!J||J.st!=='on')return;J.br.forEach((b,i)=>G.ents.push({k:'ubdeck',i,x:b.x+(b.r-b.l)/2,y:b.y,z:b.z,w:b.l+b.r}))}
function ubWin(){const J=ubOf();if(!J)return;const cr=J.per*4;money(cr);addXP(20);deed('dare',1);radio('ops','ops.ub_won',{cr:nf(cr),s:Math.round(J.run)});logE('log.ub_won',{cr:nf(cr)});ubEnd('won')}
function ubThrow(){const J=ubOf();if(!J||J.st!=='on')return'no';const cr=J.per*3;money(cr);deed('greed',1);radio('ops','ops.ub_threw',{cr:nf(cr)});logE('log.ub_threw',{cr:nf(cr)});ubEnd('threw');return'ok'}
function ubEnd(how){const J=ubOf();if(!J)return;if(how==='slow')radio('ops','ops.ub_slow');if(how==='late')radio('ops','ops.ub_late');CAR.ubN=(CAR.ubN||0)+1;CAR.ubK=CAR.ubK||{won:0,threw:0};if(CAR.ubK[how]!=null)CAR.ubK[how]++;
  CAR.ub=null;if(G)G.ents=G.ents.filter(e=>e.k!=='ubdeck');ubMarks();saveCareer()}
function updUnderBr(dt){const J=ubOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='ubdeck'))ubEnts();if(!G.marks.some(k=>k.ub2))ubMarks();J.t+=dt;if(J.go){J.run+=dt;if(J.run>=UB_LIMIT){ubEnd('slow');return}}else if(J.t>=UB_WAIT){ubEnd('late');return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const pz=J.pz;J.pz=h.z;if(pz==null)return;
  for(const b of J.br){if(b.done)continue;if((pz-b.z)*(h.z-b.z)>0)continue;if(h.x<b.x-b.l||h.x>b.x+b.r)continue;
    if(h.y>b.y+1.2){G.prompt={k:'ui.ub_over',age:0};continue}if(h.y>b.y-1.5){hurt(h,35,'hard');radio('pilot','pilot.ub_clip');continue}
    b.done=1;J.go=1;const n=J.br.filter(q=>q.done).length;radio('pilot','pilot.ub_under',{n,m:UB_N});for(let i=0;i<10;i++)emit(h.x,b.y-.5,b.z,rnd(-3,3),rnd(-2,0),rnd(-3,3),1.2,.6,1.6,.7,.7,.7,.6,2,.4);ubMarks();
    if(n>=UB_N){ubWin();return}saveCareer()}}
function ubDay(){const J=ubOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.ub=null;ubMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.04)ubStart()}
function ubHTML(){const J=ubOf();if(!J&&!CAR.ubN)return'';const K=CAR.ubK||{won:0,threw:0};let s=`<div class="item"><b>${th('ub.title')}</b>`+(CAR.ubN?` ${chip(th('ub.n',{a:K.won,b:K.threw}),'#b8d0e8')}`:'');
  if(!J)return s+`<p>${th('ub.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('ub.offer',{town:siteName(J.town),n:UB_N,s:UB_LIMIT,cr:nf(J.per*4)})}</p>`+B(th('ub.take'),()=>{ubTake();renderUI()},{k:'ubtake'})+'</div>';
  const n=J.br.filter(q=>q.done).length;return s+`<p>${th(J.go?'ub.run':'ub.on',{n,m:UB_N,s:Math.max(0,Math.round(UB_LIMIT-J.run))})}</p>`+B(th('ub.throw',{cr:nf(J.per*3)}),()=>{ubThrow();renderUI()},{k:'ubthrow'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+ubHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='ubdeck')return d2(e,s);const J=ubOf();const done=J&&J.br[e.i]&&J.br[e.i].done;const c=done?[.55,.7,.5]:[.6,.58,.55];
  drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,e.w/1.2,.9/1.1,7/1.2),c);for(const sx of[-1,1])drawMesh(MESH.crate,model(e.x+sx*e.w/2,e.y-10,e.z,0,0,0,3,10/1.1,6),[.5,.48,.45])}}
