// ---------------------------------------------------------------- the dawn shrine: an elder wants to watch the sun come up from the old shrine on the mountain and leave an offering there. Land at the shrine before first light and wait. On the way home there's the offering, left on the altar where nobody is watching
const xgOf=()=>CAR&&CAR.xg||null;
const XG_TOWN=60,XG_SHRINE=40,XG_PRAY=10,XG_LO=.1875,XG_HI=.3125,XG_LIMIT=960;
const xgDawn=()=>{if(SET&&SET.noDN)return true;const t=todOf();return t>=XG_LO&&t<=XG_HI};
const xgLand=(x,z)=>Math.abs(x)<MAPR*.88&&Math.abs(z)<MAPR*.88&&terrH(x,z)>WATER+3;
function xgMake(){const tw=towns();if(tw.length<1)return null;for(let k=0;k<40;k++){const T=pick(tw);if(!T)continue;let sx=0,sz=0,sh=-1e9;
    for(let i=0;i<40;i++){const a=Math.random()*TAU,r=rnd(1500,3500),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(!xgLand(x,z))continue;const g=terrH(x,z);if(g>sh){sh=g;sx=x;sz=z}}
    if(sh<-1e8)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,sx,sz,own:FACS.includes(own)?own:null,st:'offer',ph:'board',t:0,pray:0,o:0,w:0,relic:0,blessed:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function xgStart(){if(xgOf())return null;const J=xgMake();if(!J)return null;CAR.xg=J;radio('ops','ops.xg_call',{town:siteName(J.town)});xgMarks();saveCareer();return J}
function xgTake(){const J=xgOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.xg_take',{town:siteName(J.town)});xgEnts();xgMarks();saveCareer();return'ok'}
function xgMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.xg2);const J=xgOf();if(!J)return;const T=SITE[J.town];
  if(J.st==='offer'||J.ph==='board'||J.ph==='home'){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.xg_town',xg2:1})}if(J.st==='on'&&J.ph!=='board')G.marks.push({x:J.sx,z:J.sz,k:'mark.xg_shrine',xg2:1})}
function xgEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='xgshrine'&&e.k!=='xgrelic');const J=xgOf();if(!J||J.st!=='on')return;const g=terrH(J.sx,J.sz);G.ents.push({k:'xgshrine',x:J.sx-12,y:terrH(J.sx-12,J.sz),z:J.sz});
  if(J.blessed&&!J.relic)G.ents.push({k:'xgrelic',x:J.sx-12,y:terrH(J.sx-12,J.sz)+1.6,z:J.sz+2.6})}
function xgBoard(){const J=xgOf();if(!J||J.st!=='on'||J.ph!=='board')return'no';J.ph='go';J.o=0;J.w=0;addXP(2);radio('pilot','pilot.xg_board');xgMarks();saveCareer();return'ok'}
function xgSteal(){const J=xgOf();if(!J||J.ph!=='home'||!J.blessed||J.relic)return'no';J.relic=1;deed('greed',1);deed('ruth',1);radio('pilot','pilot.xg_steal');xgEnts();saveCareer();return'ok'}
function xgHome(){const J=xgOf();if(!J||J.ph!=='home')return'no';let cr,how;if(!J.blessed){cr=J.per*2;how='late'}else{cr=J.per*5;how='blessed';if(J.relic){cr+=J.per*3;how='stole';if(J.own)addRep(J.own,-2,true)}else{deed('mercy',1);deed('honor',1);if(J.own)addRep(J.own,1,true)}}
  money(cr);addXP(8);radio('ops','ops.xg_'+how,{cr:nf(cr)});logE('log.xg',{cr:nf(cr)});xgEnd(how);return'ok'}
function xgAction(h){const J=xgOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;const T=SITE[J.town],dt=T?Math.hypot(h.x-T.x,h.z-T.z):1e9;
  if(J.ph==='board'){if(dt<XG_TOWN)return{k:'act.xg_board',v:{},fn:()=>xgBoard()};return null}
  if(J.ph==='home'){if(J.blessed&&!J.relic&&Math.hypot(h.x-J.sx,h.z-J.sz)<XG_SHRINE)return{k:'act.xg_steal',v:{},fn:()=>xgSteal()};if(dt<XG_TOWN)return{k:'act.xg_home',v:{},fn:()=>xgHome()}}return null}
function xgEnd(how){CAR.xgN=(CAR.xgN||0)+1;CAR.xgK=CAR.xgK||{blessed:0,stole:0,late:0,lost:0};if(CAR.xgK[how]!=null)CAR.xgK[how]++;CAR.xg=null;if(G)G.ents=G.ents.filter(e=>e.k!=='xgshrine'&&e.k!=='xgrelic');xgMarks();saveCareer()}
function updDawn(dt){const J=xgOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.xg2))xgMarks();if(!G.ents.some(e=>e.k==='xgshrine'))xgEnts();J.t+=dt;
  if(J.t>XG_LIMIT){if(J.own)addRep(J.own,-1,true);radio('ops','ops.xg_lost');xgEnd('lost');return}if(J.ph!=='go')return;
  const dawn=xgDawn();if(!dawn)J.o=1;else if(J.o)J.w=1;if(!dawn&&J.w){J.ph='home';radio('pilot','pilot.xg_miss',{town:siteName(J.town)});xgMarks();saveCareer();return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.sx,h.z-J.sz);if(d>=XG_SHRINE||!landedOK(h)){J.pray=0;return}
  if(!dawn){G.prompt={k:'ui.xg_wait',v:{clk:clockOf()},age:0};return}
  if(J.pray===0)radio('pilot','pilot.xg_pray');J.pray+=dt;G.prompt={k:'ui.xg_pray',v:{s:Math.max(0,Math.ceil(XG_PRAY-J.pray))},age:0};
  if(J.pray>=XG_PRAY){J.blessed=1;J.ph='home';addXP(6);radio('pilot','pilot.xg_bless',{town:siteName(J.town)});xgEnts();xgMarks();saveCareer()}}
function xgDay(){const J=xgOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.xg=null;xgMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)xgStart()}
function xgHTML(){const J=xgOf();if(!J&&!CAR.xgN)return'';const K=CAR.xgK||{blessed:0,stole:0,late:0,lost:0};let s=`<div class="item"><b>${th('xg.title')}</b>`+(CAR.xgN?` ${chip(th('xg.n',{a:K.blessed,b:K.stole,c:K.late,d:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('xg.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('xg.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('xg.take'),()=>{xgTake();renderUI()},{k:'xgtake'})+'</div>';
  return s+`<p>${th('xg.'+J.ph,{town:siteName(J.town),clk:clockOf(),m:Math.max(0,Math.ceil((XG_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+xgHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='xgrelic'){drawMesh(MESH.ball,model(e.x,e.y,e.z,0,0,0,.35,.35,.35),[.95,.78,.3]);return}if(e.k!=='xgshrine')return d2(e,s);
  drawMesh(MESH.crate,model(e.x,e.y+1.5,e.z,0,0,0,3,1.5,3),[.55,.52,.48]);drawMesh(MESH.crate,model(e.x,e.y+3.3,e.z,0,0,0,3.6,.3,3.6),[.45,.3,.22]);drawMesh(MESH.crate,model(e.x,e.y+.7,e.z+2.6,0,0,0,.9,.7,.5),[.6,.58,.54])}}
