// ---------------------------------------------------------------- the elopement: a young couple in a town want flying out after dark to a hill chapel near another town, where a friend waits to marry them before the families find out. Gentle landings only with them aboard. The family will pay you to simply never turn up
const elOf=()=>CAR&&CAR.el||null;
const EL_LIMIT=900,EL_ROUGH=2.5,EL_NEAR=60;
function elMake(){const tw=towns();if(tw.length<2)return null;for(let k=0;k<40;k++){const A=pick(tw),B=pick(tw);if(!A||!B||A.id===B.id)continue;const d=Math.hypot(A.x-B.x,A.z-B.z);if(d<1500)continue;
    const p=landSpot(B.x,B.z,rnd(500,1000));if(!p)continue;return{town:A.id,to:B.id,x:p.x,z:p.z,st:'offer',t:0,aboard:0,rough:0,air:0,pvy:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function elStart(){if(elOf())return null;const J=elMake();if(!J)return null;CAR.el=J;radio('ops','ops.el_call',{town:siteName(J.town)});elMarks();saveCareer();return J}
function elTake(){const J=elOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.el_take',{town:siteName(J.town),to:siteName(J.to),s:EL_LIMIT});elEnts();elMarks();saveCareer();return'ok'}
function elMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.el2);const J=elOf();if(!J)return;if(!J.aboard){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.el_town',el2:1})}
  if(J.st==='on')G.marks.push({x:J.x,z:J.z,k:'mark.el_chapel',el2:1})}
function elEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='elchapel');const J=elOf();if(!J||J.st!=='on')return;G.ents.push({k:'elchapel',x:J.x+14,z:J.z,y:terrH(J.x+14,J.z)})}
function elBoard(h){const J=elOf();if(!J||J.aboard)return'no';if(nightK()<.5){G.prompt={k:'ui.el_dark',age:0};return'dark'}if(freeSeats(h)<2){G.prompt={k:'ui.el_seats',age:0};return'seats'}
  J.aboard=1;J.air=0;radio('ops','ops.el_board',{to:siteName(J.to)});elMarks();saveCareer();return'ok'}
function elLand(){const J=elOf();if(!J||!J.aboard)return'no';const cr=Math.max(J.per,J.per*4-J.rough*J.per);money(cr);addXP(18);deed('mercy',1);
  radio('ops','ops.el_done',{cr:nf(cr),n:J.rough,count:J.rough});logE('log.el_done',{cr:nf(cr)});J.aboard=0;elEnd('wed');return'ok'}
function elSell(){const J=elOf();if(!J||J.st!=='on'||J.aboard)return'no';const cr=J.per*3;money(cr);deed('greed',1);const T=SITE[J.town];if(T&&T.own)addRep(T.own,1,true);
  radio('ops','ops.el_sold',{cr:nf(cr)});logE('log.el_sold',{cr:nf(cr)});elEnd('sold');return'ok'}
function elEnd(how){const J=elOf();if(!J)return;if(how==='late')radio('ops','ops.el_late');CAR.elN=(CAR.elN||0)+1;CAR.elK=CAR.elK||{wed:0,sold:0};if(how==='wed'||how==='sold')CAR.elK[how]++;
  CAR.el=null;if(G)G.ents=G.ents.filter(e=>e.k!=='elchapel');elMarks();saveCareer()}
function elAction(h){const J=elOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(!J.aboard&&atTown(h,J.town))return{k:'act.el_board',v:{},fn:()=>elBoard(h)};if(J.aboard&&Math.hypot(h.x-J.x,h.z-J.z)<EL_NEAR)return{k:'act.el_land',v:{},fn:()=>elLand()};return null}
function updElope(dt){const J=elOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='elchapel'))elEnts();if(!G.marks.some(k=>k.el2))elMarks();J.t+=dt;if(J.t>=EL_LIMIT){elEnd('late');return}
  const h=HL;if(!J.aboard||!h||h.kind!=='heli')return;if(!h.onGround){J.air=1;J.pvy=h.vy;return}
  if(J.air){J.air=0;const imp=-J.pvy;if(imp>EL_ROUGH){J.rough++;radio('pilot','pilot.el_rough',{n:J.rough,count:J.rough})}}}
function elDay(){const J=elOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.el=null;elMarks();saveCareer()}return}const se=seasonOf&&seasonOf();if(se==='winter')return;if(CAR.day>6&&Math.random()<.04)elStart()}
function elHTML(){const J=elOf();if(!J&&!CAR.elN)return'';const K=CAR.elK||{wed:0,sold:0};let s=`<div class="item"><b>${th('el.title')}</b>`+(CAR.elN?` ${chip(th('el.n',{a:K.wed,b:K.sold}),'#f0c8d8')}`:'');
  if(!J)return s+`<p>${th('el.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('el.offer',{town:siteName(J.town),to:siteName(J.to),cr:nf(J.per*4)})}</p>`+B(th('el.take'),()=>{elTake();renderUI()},{k:'eltake'})+'</div>';
  return s+`<p>${th(J.aboard?'el.flying':'el.on',{town:siteName(J.town),to:siteName(J.to),n:J.rough,count:J.rough,s:Math.max(0,Math.round(EL_LIMIT-J.t))})}</p>`+(J.aboard?'':B(th('el.sell',{cr:nf(J.per*3)}),()=>{elSell();renderUI()},{k:'elsell'}))+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+elHTML()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.el;return fs(h)-(J&&J.aboard?2:0)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='elchapel')return d2(e,s);drawMesh(MESH.house,model(e.x,e.y,e.z,.4,0,0,.6,1.1,.8),[.95,.93,.88]);drawMesh(MESH.pole,model(e.x,e.y+5,e.z,0,0,0,1,.5,1),[.9,.85,.5]);
  if(nightK()>.3)emit(e.x+rnd(-2,2),e.y+2.5,e.z+rnd(-2,2),0,.2,0,.6,.6,.2,1,.85,.5,.5,2,0)}}
