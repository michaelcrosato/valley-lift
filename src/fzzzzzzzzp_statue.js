// ---------------------------------------------------------------- the statue: a town has paid for a bronze statue of its founder. Load it at the foundry in the next town, carry it under the helicopter and hold dead still over the plinth while the crew guides it down. A rival faction pays more to have it dropped and broken in the square
const riOf=()=>CAR&&CAR.ri||null;
const RI_NEAR=60,RI_POS=6,RI_LO=4,RI_HI=12,RI_V=2,RI_HOLD=8,RI_LIMIT=900,RI_QUICK=400;
function riMake(){const tw=towns();if(tw.length<2)return null;for(let k=0;k<40;k++){const T=pick(tw);if(!T)continue;let W=null,wd=1e9;for(const o of tw){if(o.id===T.id)continue;const d=Math.hypot(o.x-T.x,o.z-T.z);if(d<wd){wd=d;W=o}}if(!W)continue;
    const a=Math.random()*TAU,r=rnd(25,50),px=T.x+Math.cos(a)*r,pz=T.z+Math.sin(a)*r;if(terrH(px,pz)<WATER+1)continue;
    const own=SITE[T.id]&&SITE[T.id].own,ow=FACS.includes(own)?own:null,rv=FACS.filter(f=>f!==ow);
    return{town:T.id,shop:W.id,px,pz,own:ow,riv:pick(rv)||null,st:'offer',ph:'load',t:0,hold:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function riStart(){if(riOf())return null;const J=riMake();if(!J)return null;CAR.ri=J;radio('ops','ops.ri_call',{town:siteName(J.town)});riMarks();saveCareer();return J}
function riTake(){const J=riOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.ri_take',{town:siteName(J.shop)});riEnts();riMarks();saveCareer();return'ok'}
function riMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ri2);const J=riOf();if(!J)return;const T=SITE[J.town],W=SITE[J.shop];
  if(J.st==='offer'){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.ri_town',ri2:1});return}if(J.ph==='load'){if(W)G.marks.push({x:W.x,z:W.z,k:'mark.ri_shop',ri2:1});return}G.marks.push({x:J.px,z:J.pz,k:'mark.ri_plinth',ri2:1})}
function riEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='riplinth');const J=riOf();if(!J||J.st!=='on')return;G.ents.push({k:'riplinth',x:J.px,y:terrH(J.px,J.pz),z:J.pz})}
function riLoad(){const J=riOf();if(!J||J.st!=='on'||J.ph!=='load')return'no';J.ph='set';radio('pilot','pilot.ri_loaded',{town:siteName(J.town)});riMarks();saveCareer();return'ok'}
function riAction(h){const J=riOf();if(!J||J.st!=='on'||J.ph!=='load'||!h||h.kind!=='heli'||!landedOK(h))return null;const W=SITE[J.shop];if(!W||Math.hypot(h.x-W.x,h.z-W.z)>RI_NEAR)return null;return{k:'act.ri_load',v:{},fn:()=>riLoad()}}
function riDump(){const J=riOf();if(!J||J.st!=='on'||J.ph!=='set')return'no';const cr=J.per*6;money(cr);deed('greed',1);deed('ruth',1);if(J.own)addRep(J.own,-3,true);if(J.riv)addRep(J.riv,2,true);
  radio('ops','ops.ri_broken',{cr:nf(cr),f:J.riv?facName(J.riv):''});logE('log.ri_broken',{cr:nf(cr)});riEnd('broken');return'ok'}
function riDone(){const J=riOf();if(!J)return;let cr=J.per*5;if(J.t<RI_QUICK)cr+=J.per;money(cr);addXP(14);deed('honor',1);if(J.own)addRep(J.own,2,true);
  radio('ops','ops.ri_done',{cr:nf(cr),town:siteName(J.town)});logE('log.ri_done',{cr:nf(cr)});riEnd('placed')}
function riEnd(how){const J=riOf();if(!J)return;if(how==='late')radio('ops','ops.ri_late');CAR.riN=(CAR.riN||0)+1;CAR.riK=CAR.riK||{placed:0,late:0,broken:0};if(CAR.riK[how]!=null)CAR.riK[how]++;CAR.ri=null;if(G)G.ents=G.ents.filter(e=>e.k!=='riplinth');riMarks();saveCareer()}
function updStatue(dt){const J=riOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='riplinth'))riEnts();if(!G.marks.some(k=>k.ri2))riMarks();J.t+=dt;
  if(J.t>RI_LIMIT){if(J.own)addRep(J.own,-1,true);riEnd('late');return}if(J.ph!=='set')return;const h=HL;if(!h||h.kind!=='heli'||!h.alive||h.onGround){J.hold=0;return}
  const d=Math.hypot(h.x-J.px,h.z-J.pz),agl=h.y-terrH(J.px,J.pz),v=Math.hypot(h.vx||0,h.vy||0,h.vz||0);
  if(d<RI_POS&&agl>=RI_LO&&agl<=RI_HI&&v<RI_V){J.hold+=dt;G.prompt={k:'ui.ri_hold',v:{s:Math.max(0,Math.ceil(RI_HOLD-J.hold))},age:0};
    if(Math.random()<dt*10)emit(J.px+rnd(-2,2),terrH(J.px,J.pz)+.5,J.pz+rnd(-2,2),rnd(-2,2),rnd(1,3),rnd(-2,2),.8,.5,2,.75,.7,.6,.5,0,1);if(J.hold>=RI_HOLD){riDone();return}}
  else{J.hold=0;if(d<400)G.prompt={k:'ui.ri_line',v:{lo:RI_LO,hi:RI_HI},age:0}}}
function riDay(){const J=riOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.ri=null;riMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)riStart()}
function riHTML(){const J=riOf();if(!J&&!CAR.riN)return'';const K=CAR.riK||{placed:0,late:0,broken:0};let s=`<div class="item"><b>${th('ri.title')}</b>`+(CAR.riN?` ${chip(th('ri.n',{a:K.placed,b:K.late,c:K.broken}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('ri.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('ri.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('ri.take'),()=>{riTake();renderUI()},{k:'ritake'})+'</div>';
  s+=`<p>${th(J.ph==='load'?'ri.load':'ri.set',{town:siteName(J.town),shop:siteName(J.shop),s:Math.max(0,Math.ceil(RI_LIMIT-J.t))})}</p>`;
  return J.ph==='set'&&J.riv?s+B(th('ri.dump',{f:facName(J.riv),cr:nf(J.per*6)}),()=>{riDump();renderUI()},{k:'ridump'})+'</div>':s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+riHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='riplinth')return d2(e,s);drawMesh(MESH.drum,model(e.x,e.y,e.z,0,0,0,1.6,1.4,1.6),[.62,.6,.56])}}
