// ---------------------------------------------------------------- the weir: the mining company has thrown a weir across the river to feed its wash plant, and the farms downstream are going dry. The farmers will pay you to blow it. The company will pay you to guard it while the farmers try to wreck it themselves. Pick a side
const wyOf=()=>CAR&&CAR.wy||null;
const WY_GUARD=300,WY_WAVE=70,WY_SCARE=50,WY_SET=3;
function wyMake(){const tw=towns();for(let k=0;k<40;k++){const z=rnd(-MAPR*.7,MAPR*.7),x=riverX(z);if(terrH(x,z)>WATER+.5)continue;if(SITES.some(s=>Math.hypot(s.x-x,s.z-z)<500))continue;
    const T=tw.filter(t=>Math.hypot(t.x-x,t.z-z)<3500).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];if(!T)continue;
    return{x,z,town:T.id,st:'offer',side:'',t:0,w:0,ch:0,set:0,gangs:[],per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function wyStart(){if(wyOf())return null;const J=wyMake();if(!J)return null;CAR.wy=J;radio('ops','ops.wy_call',{town:siteName(J.town)});wyMarks();wyEnts();saveCareer();return J}
function wyMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.wy2);const J=wyOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:'mark.wy',wy2:1});
  if(J.side==='blow'&&!J.ch){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.wy_town',wy2:1})}J.gangs.forEach(g=>{if(!g.gone)G.marks.push({x:g.x,z:g.z,k:'mark.wy_gang',wy2:1})})}
function wyEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='wyweir'&&e.k!=='wygang');const J=wyOf();if(!J)return;G.ents.push({k:'wyweir',x:J.x,z:J.z,y:WATER});J.gangs.forEach((g,i)=>G.ents.push({k:'wygang',i,x:g.x,z:g.z,y:0}))}
function wyPick(side){const J=wyOf();if(!J||J.st!=='offer'||(side!=='blow'&&side!=='guard'))return'no';J.side=side;J.st='on';J.t=0;J.w=WY_WAVE-15;radio('ops',side==='blow'?'ops.wy_blow':'ops.wy_guard',{town:siteName(J.town),s:WY_GUARD});wyMarks();saveCareer();return'ok'}
function wyLoad(h){const J=wyOf();if(!J||J.side!=='blow'||J.ch)return'no';if(h&&freeSeats(h)<1)return'seats';J.ch=1;radio('pilot','pilot.wy_charges');wyMarks();saveCareer();return'ok'}
function wyEnd(ok){const J=wyOf();if(!J)return;const per=J.per;
  if(J.side==='blow'&&ok){money(per*5);addRep('front',3,true);addRep('corv',-4,true);deed('dare',1);let seen=Math.random()<.25;if(seen)addRep('auth',-2,true);radio('ops',seen?'ops.wy_blown_seen':'ops.wy_blown',{cr:nf(per*5)});logE('log.wy_blown',{cr:nf(per*5)})}
  else if(J.side==='guard'&&ok){money(per*5);addRep('corv',3,true);addRep('front',-3,true);radio('ops','ops.wy_held',{cr:nf(per*5)});logE('log.wy_held',{cr:nf(per*5)})}
  else if(J.side==='guard'){const cr=Math.round(per*5*Math.min(1,J.t/WY_GUARD)*.5);if(cr)money(cr);addRep('corv',-1,true);radio('ops','ops.wy_wrecked',{cr:nf(cr)});logE('log.wy_wrecked')}
  CAR.wyN=(CAR.wyN||0)+1;CAR.wyK=CAR.wyK||{blow:0,guard:0};if(ok&&J.side)CAR.wyK[J.side]++;CAR.wy=null;if(G)G.ents=G.ents.filter(e=>e.k!=='wyweir'&&e.k!=='wygang');wyMarks();saveCareer()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.wy;return fs(h)-(J&&J.ch?1:0)}}
function wyAction(h){const J=wyOf();if(!J||J.side!=='blow'||J.ch||!h||h.kind!=='heli'||!h.onGround||!landedOK(h)||!atTown(h,J.town))return null;return{k:'act.wy_load',v:{},fn:()=>wyLoad(h)}}
function wyGang(){const J=wyOf();if(!J)return;const a=rnd(0,TAU),g={x:J.x+Math.cos(a)*600,z:J.z+Math.sin(a)*600,gone:0};if(terrH(g.x,g.z)<=WATER+.5){g.x=J.x+Math.cos(a+Math.PI)*600;g.z=J.z+Math.sin(a+Math.PI)*600}
  J.gangs.push(g);radio('ops','ops.wy_gang');wyEnts();wyMarks()}
function updWeir(dt){const J=wyOf();if(!J||!G||state!=='play')return;if(!G.ents.some(e=>e.k==='wyweir'))wyEnts();if(!G.marks.some(k=>k.wy2))wyMarks();if(J.st!=='on')return;const h=HL;
  if(J.side==='guard'){J.t+=dt;J.w+=dt;if(J.w>=WY_WAVE){J.w=0;wyGang()}if(J.t>=WY_GUARD){wyEnd(true);return}let moved=false;
    for(const g of J.gangs){if(g.gone)continue;const d=Math.hypot(J.x-g.x,J.z-g.z);if(d<20){wyEnd(false);return}g.x+=(J.x-g.x)/d*2*dt;g.z+=(J.z-g.z)/d*2*dt;moved=true;
      if(h&&h.kind==='heli'&&!h.onGround&&Math.hypot(h.x-g.x,h.z-g.z)<WY_SCARE&&h.y-terrH(h.x,h.z)<40){g.gone=1;radio('pilot','pilot.wy_scared');wyMarks()}}
    if(moved&&Math.random()<dt)wyMarks();return}
  if(J.side==='blow'&&J.ch&&h&&h.kind==='heli'&&!h.onGround){const d=Math.hypot(h.x-J.x,h.z-J.z);if(d>20){J.set=0;return}const agl=h.y-WATER;if(agl>15||Math.hypot(h.vx,h.vz)>3){J.set=0;G.prompt={k:'ui.wy_low',age:0};return}
    J.set+=dt;G.prompt={k:'ui.wy_set',v:{p:Math.min(100,Math.round(J.set/WY_SET*100))},age:0};if(J.set>=WY_SET){J.ch=0;for(let i=0;i<30;i++)emit(J.x+rnd(-8,8),WATER+1,J.z+rnd(-8,8),rnd(-6,6),rnd(8,20),rnd(-6,6),2,1,3,.7,.75,.8,.3,2,1);wyEnd(true)}}}
function wyDay(){const J=wyOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.wy=null;if(G)G.ents=G.ents.filter(e=>e.k!=='wyweir'&&e.k!=='wygang');wyMarks();saveCareer()}return}
  const se=seasonOf&&seasonOf();if(se!=='summer'&&se!=='autumn')return;if(CAR.day>8&&Math.random()<.04)wyStart()}
function wyHTML(){const J=wyOf();if(!J&&!CAR.wyN)return'';const K=CAR.wyK||{blow:0,guard:0};let s=`<div class="item"><b>${th('wy.title')}</b>`+(CAR.wyN?` ${chip(th('wy.n',{b:K.blow,g:K.guard}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('wy.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('wy.offer',{town:siteName(J.town),cr:nf(J.per*5),s:WY_GUARD})}</p>`+B(th('wy.pick_blow'),()=>{wyPick('blow');renderUI()},{k:'wyblow'})+B(th('wy.pick_guard'),()=>{wyPick('guard');renderUI()},{k:'wyguard'})+'</div>';
  if(J.side==='blow')return s+`<p>${th(J.ch?'wy.blow_set':'wy.blow_load',{town:siteName(J.town)})}</p></div>`;
  return s+`<p>${th('wy.guarding',{s:Math.max(0,Math.round(WY_GUARD-J.t)),count:J.gangs.filter(g=>!g.gone).length})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+wyHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='wyweir'){drawMesh(MESH.bulwark||MESH.crate,model(e.x,WATER-.5,e.z,0,0,0,9,1.2,1.2),[.55,.55,.5]);drawMesh(MESH.hangar||MESH.house,model(e.x+40,terrH(e.x+40,e.z),e.z,0,0,0,.5),[.6,.5,.35]);return}
  if(e.k!=='wygang')return d2(e,s);const J=wyOf(),g=J&&J.gangs[e.i];if(!g||g.gone)return;const y=terrH(g.x,g.z);e.x=g.x;e.z=g.z;e.y=y;for(let i=0;i<4;i++)drawMesh(MESH.soldier,model(g.x+(i%2)*2,y,g.z+(i>>1)*2,0,0,0,1),[.45,.5,.3])}}
