// ---------------------------------------------------------------- the dam break: the old dam above a river town is cracking. When it goes, a wall of water runs down the valley, and the towns along the river need warning before it gets there. Hover low over each one so they hear the siren. The mining company's engineers are still at the dam, and the company pays well to have them flown out first
const qtOf=()=>CAR&&CAR.qt||null;
const QT_BURST=30,QT_V=10,QT_WARN=150,QT_AGL=70,QT_HOLD=4,QT_DAM=60,QT_NEAR=1200;
function qtMake(){const tw=towns();for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const dir=Math.random()<.5?1:-1,z0=T.z-dir*rnd(1500,2500);if(Math.abs(z0)>MAPR*.85)continue;const x0=riverX(z0);if(Math.abs(x0)>MAPR*.85)continue;
    const L=tw.filter(o=>Math.abs(o.x-riverX(o.z))<QT_NEAR&&dir*(o.z-z0)>300&&dir*(o.z-z0)<5000).sort((a,b)=>dir*(a.z-b.z)).slice(0,3);if(L.length<2)continue;
    const own=SITE[T.id]&&SITE[T.id].own;return{town:L[0].id,z0,x0,dir,L:L.map(o=>({id:o.id,d:dir*(o.z-z0),st:0,h:0})),own:FACS.includes(own)?own:null,st:'offer',t:0,w:0,eng:0,burst:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function qtStart(){if(qtOf())return null;const J=qtMake();if(!J)return null;CAR.qt=J;radio('ops','ops.qt_call',{town:siteName(J.town)});qtMarks();saveCareer();return J}
function qtTake(){const J=qtOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.qt_take',{n:J.L.length});qtEnts();qtMarks();saveCareer();return'ok'}
function qtMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.qt2);const J=qtOf();if(!J)return;G.marks.push({x:J.x0,z:J.z0,k:'mark.qt_dam',qt2:1});if(J.st!=='on')return;
  for(const o of J.L){const S=SITE[o.id];if(S&&o.st===0)G.marks.push({x:S.x,z:S.z,k:'mark.qt_town',qt2:1})}}
function qtEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='qtdam'&&e.k!=='qtwave');const J=qtOf();if(!J||J.st!=='on')return;G.ents.push({k:'qtdam',x:J.x0,y:WATER,z:J.z0,b:J.burst});
  if(J.burst){const z=J.z0+J.dir*J.w;G.ents.push({k:'qtwave',x:riverX(z),y:WATER,z})}}
function qtEng(){const J=qtOf();if(!J||J.st!=='on'||J.eng)return'no';J.eng=1;const cr=J.per*4;money(cr);deed('greed',1);addXP(3);radio('pilot','pilot.qt_eng',{cr:nf(cr)});saveCareer();return'ok'}
function qtAction(h){const J=qtOf();if(!J||J.st!=='on'||J.eng||!h||h.kind!=='heli'||!landedOK(h))return null;if(Math.hypot(h.x-J.x0,h.z-J.z0)<QT_DAM)return{k:'act.qt_eng',v:{},fn:()=>qtEng()};return null}
function qtFinish(){const J=qtOf();if(!J)return;const a=J.L.filter(o=>o.st===1).length,b=J.L.filter(o=>o.st===2).length;let cr=J.per*2*a;if(!b){cr+=J.per*2;deed('honor',1)}if(a)deed('mercy',1);
  if(cr)money(cr);addXP(4+a*3);radio('ops','ops.qt_done',{a,b,cr:nf(cr)});logE('log.qt',{cr:nf(cr)});CAR.qtN=(CAR.qtN||0)+1;CAR.qtK=CAR.qtK||{saved:0,flooded:0,eng:0};CAR.qtK.saved+=a;CAR.qtK.flooded+=b;if(J.eng)CAR.qtK.eng++;
  CAR.qt=null;if(G)G.ents=G.ents.filter(e=>e.k!=='qtdam'&&e.k!=='qtwave');qtMarks();saveCareer()}
function updDam(dt){const J=qtOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.qt2))qtMarks();if(!G.ents.some(e=>e.k==='qtdam'))qtEnts();J.t+=dt;
  if(!J.burst&&J.t>=QT_BURST){J.burst=1;radio('ops','ops.qt_burst');qtEnts()}
  if(J.burst){J.w=(J.t-QT_BURST)*QT_V;const wv=G.ents.find(e=>e.k==='qtwave');if(wv){wv.z=J.z0+J.dir*J.w;wv.x=riverX(wv.z)}
    for(const o of J.L)if(o.st===0&&o.d<=J.w){o.st=2;const S=SITE[o.id];if(S&&S.own&&FACS.includes(S.own))addRep(S.own,-1,true);radio('ops','ops.qt_flooded',{town:siteName(o.id)});qtMarks();saveCareer()}
    if(J.L.every(o=>o.st)){qtFinish();return}}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const agl=h.y-Math.max(terrH(h.x,h.z),WATER);
  for(const o of J.L){if(o.st)continue;const S=SITE[o.id];if(!S)continue;if(Math.hypot(h.x-S.x,h.z-S.z)<QT_WARN&&agl<QT_AGL){o.h+=dt;G.prompt={k:'ui.qt_warn',v:{town:siteName(o.id),s:Math.max(0,Math.ceil(QT_HOLD-o.h))},age:0};
      if(o.h>=QT_HOLD){o.st=1;if(S.own&&FACS.includes(S.own))addRep(S.own,2,true);addXP(3);radio('pilot','pilot.qt_warned',{town:siteName(o.id)});qtMarks();saveCareer();if(J.burst&&J.L.every(q=>q.st))qtFinish()}return}o.h=0}
  const nx=J.L.find(o=>o.st===0);if(nx)G.prompt={k:'ui.qt_next',v:{town:siteName(nx.id),s:Math.max(0,Math.ceil(J.burst?(nx.d-J.w)/QT_V:QT_BURST-J.t+nx.d/QT_V))},age:0}}
function qtDay(){const J=qtOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.qt=null;qtMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.02)qtStart()}
function qtHTML(){const J=qtOf();if(!J&&!CAR.qtN)return'';const K=CAR.qtK||{saved:0,flooded:0,eng:0};let s=`<div class="item"><b>${th('qt.title')}</b>`+(CAR.qtN?` ${chip(th('qt.n',{a:K.saved,b:K.flooded,c:K.eng}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('qt.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('qt.offer',{town:siteName(J.town),cr:nf(J.per*2)})}</p>`+B(th('qt.take'),()=>{qtTake();renderUI()},{k:'qttake'})+'</div>';
  return s+`<p>${th('qt.on',{a:J.L.filter(o=>o.st===1).length,b:J.L.filter(o=>o.st===2).length})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+qtHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='qtwave'){drawMesh(MESH.pad,model(e.x,e.y+1.2,e.z,0,0,0,16,1,2.5),[.42,.34,.24]);return}if(e.k!=='qtdam')return d2(e,s);
  drawMesh(MESH.crate,model(e.x,e.y+6,e.z,0,0,0,40,8,3),[.6,.58,.55]);if(e.b)drawMesh(MESH.crate,model(e.x,e.y+6,e.z,0,0,0,10,8.3,3.2),[.3,.26,.2])}}
