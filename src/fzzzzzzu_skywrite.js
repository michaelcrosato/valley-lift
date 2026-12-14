// ---------------------------------------------------------------- skywriting: someone in town wants a heart drawn in smoke over the square. Fly the smoke through the gates in order, high over the town, without stopping long enough for the trail to fade. A rival faction will pay more to have its own mark drawn there instead
const bkOf=()=>CAR&&CAR.bk||null;
const BK_ALT=300,BK_NEAR=30,BK_TOLY=30,BK_GAP=40,BK_QUICK=90,BK_LIMIT=900;
function bkShape(kind){const p=[];if(kind==='heart'){for(let i=0;i<12;i++){const a=Math.PI+i/12*TAU,s=Math.sin(a);p.push([16*s*s*s*8,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*8])}}
  else{for(let i=0;i<8;i++)p.push([(i%2?60:-60),(i-3.5)*40])}return p}
function bkMake(){const tw=towns().filter(T=>FACS.includes(SITE[T.id]&&SITE[T.id].own));const T=pick(tw.length?tw:towns());if(!T)return null;const own=SITE[T.id]&&SITE[T.id].own;
  const oth=FACS.filter(f=>f!==own);return{town:T.id,x:T.x,z:T.z,g:terrH(T.x,T.z),own:FACS.includes(own)?own:null,rv:pick(oth),kind:'heart',st:'offer',t:0,i:0,last:0,t0:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}
function bkGates(J){return bkShape(J.kind).map(([a,b])=>({x:J.x+a,y:J.g+BK_ALT,z:J.z+b}))}
function bkStart(){if(bkOf())return null;const J=bkMake();if(!J)return null;CAR.bk=J;radio('ops','ops.bk_call',{town:siteName(J.town)});bkMarks();saveCareer();return J}
function bkTake(){const J=bkOf();if(!J||J.st!=='offer')return'no';if(nightK()>.5){radio('ops','ops.bk_night');return'night'}J.st='on';J.t=0;J.i=0;radio('ops','ops.bk_take',{n:bkGates(J).length,a:BK_ALT});
  radio('ops','ops.bk_rival',{fac:facName(J.rv),cr:nf(J.per*6)});bkEnts();bkMarks();saveCareer();return'ok'}
function bkSwap(){const J=bkOf();if(!J||J.st!=='on'||J.kind!=='heart')return'no';J.kind='mark';J.i=0;J.last=0;radio('pilot','pilot.bk_swap',{fac:facName(J.rv)});bkEnts();saveCareer();return'ok'}
function bkMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.bk2);const J=bkOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:'mark.bk_town',bk2:1})}
function bkEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='bkgate');const J=bkOf();if(!J||J.st!=='on')return;bkGates(J).forEach((q,n)=>G.ents.push({k:'bkgate',x:q.x,y:q.y,z:q.z,n}))}
function bkGate(){const J=bkOf();if(!J||J.st!=='on')return'no';const m=bkGates(J).length;if(J.i===0)J.t0=J.t;J.i++;J.last=J.t;if(J.i<m){radio('pilot','pilot.bk_gate',{n:J.i,m});return'ok'}return bkDone()}
function bkDone(){const J=bkOf();if(!J)return'no';if(J.kind==='heart'){let cr=J.per*4;if(J.t-J.t0<=BK_QUICK)cr+=J.per;money(cr);addXP(16);deed('mercy',1);if(J.own)addRep(J.own,1,true);radio('ops','ops.bk_done',{cr:nf(cr)});logE('log.bk_done',{cr:nf(cr),town:siteName(J.town)});bkEnd('heart');return'ok'}
  const cr=J.per*6;money(cr);deed('greed',1);if(J.own)addRep(J.own,-3,true);addRep(J.rv,2,true);radio('ops','ops.bk_sold',{cr:nf(cr),fac:facName(J.rv)});logE('log.bk_sold',{cr:nf(cr),fac:facName(J.rv)});bkEnd('mark');return'ok'}
function bkEnd(how){const J=bkOf();if(!J)return;if(how==='late')radio('ops','ops.bk_late');CAR.bkN=(CAR.bkN||0)+1;CAR.bkK=CAR.bkK||{heart:0,mark:0,late:0};if(CAR.bkK[how]!=null)CAR.bkK[how]++;
  CAR.bk=null;if(G)G.ents=G.ents.filter(e=>e.k!=='bkgate');bkMarks();saveCareer()}
function updSkywrite(dt){const J=bkOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='bkgate'))bkEnts();if(!G.marks.some(k=>k.bk2))bkMarks();J.t+=dt;if(J.t>=BK_LIMIT){bkEnd('late');return}
  if(J.i>0&&J.t-J.last>BK_GAP){J.i=0;radio('pilot','pilot.bk_fade');}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const gs=bkGates(J),q=gs[J.i];if(!q)return;
  if(J.i>0&&!h.onGround&&Math.random()<dt*14){const w=windV();emit(h.x,h.y-2,h.z,w[0]*.3,rnd(-.2,.2),w[1]*.3,rnd(26,34),3,12,.95,.95,.95,.02,0,0)}
  const d=Math.hypot(h.x-q.x,h.z-q.z),dy=h.y-q.y;if(d>1800)return;
  if(d<BK_NEAR&&Math.abs(dy)<=BK_TOLY&&!h.onGround){bkGate();return}
  G.prompt={k:'ui.bk_gate',v:{n:J.i+1,m:gs.length,d:Math.round(d),a:Math.round(-dy)},age:0}}
function bkDay(){const J=bkOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.bk=null;bkMarks();saveCareer()}return}if(CAR.day>7&&Math.random()<.035)bkStart()}
function bkHTML(){const J=bkOf();if(!J&&!CAR.bkN)return'';const K=CAR.bkK||{heart:0,mark:0,late:0};let s=`<div class="item"><b>${th('bk.title')}</b>`+(CAR.bkN?` ${chip(th('bk.n',{a:K.heart,b:K.mark,c:K.late}),'#f0d8e0')}`:'');
  if(!J)return s+`<p>${th('bk.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('bk.offer',{town:siteName(J.town),cr:nf(J.per*4),a:BK_ALT})}</p>`+B(th('bk.take'),()=>{bkTake();renderUI()},{k:'bktake'})+'</div>';
  s+=`<p>${th(J.kind==='heart'?'bk.on':'bk.on_mark',{n:J.i,m:bkGates(J).length,town:siteName(J.town),fac:facName(J.rv),s:Math.max(0,Math.round(BK_LIMIT-J.t))})}</p>`;if(J.kind!=='heart')return s+'</div>';
  return s+B(th('bk.swap',{fac:facName(J.rv),cr:nf(J.per*6)}),()=>{bkSwap();renderUI()},{k:'bkswap'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+bkHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='bkgate')return d2(e,s);const J=bkOf();if(!J)return;const nx=e.n===J.i;if(e.n<J.i)return;drawMesh(MESH.ball,model(e.x,e.y,e.z,0,0,0,nx?4:1.5,nx?4:1.5,nx?4:1.5),nx?[1,.85,.2]:[.8,.8,.85])}}
