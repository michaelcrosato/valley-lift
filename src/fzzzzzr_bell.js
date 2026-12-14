// ---------------------------------------------------------------- the new bell: a foundry has cast a bell for a town's tower and only a helicopter can set it in the belfry. Hang it under you, fly it over, and hold it dead still over the tower top while the wind pushes it about. Another parish would pay more to have it for their own tower
const blOf=()=>CAR&&CAR.bl||null;
const BL_LINE=12,BL_TOWER=22,BL_R=2.5,BL_HOLD=4,BL_LIMIT=900;
function blMake(){const tw=towns().filter(t=>!(FAC[t.own]&&hostileTo(t.own)));for(let k=0;k<30;k++){const F=pick(tw),T=pick(tw);if(!F||!T||F===T)continue;const d=Math.hypot(F.x-T.x,F.z-T.z);if(d<1500||d>4500)continue;
    const a=rnd(0,TAU),x=T.x+Math.cos(a)*150,z=T.z+Math.sin(a)*150;if(terrH(x,z)<=WATER+1)continue;const R=pick(tw.filter(t=>t!==T&&t!==F));
    return{from:F.id,town:T.id,rival:R?R.id:'',x,z,st:'offer',t:0,on:0,hold:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function blStart(){if(blOf())return null;const J=blMake();if(!J)return null;CAR.bl=J;radio('ops','ops.bl_call',{town:siteName(J.town)});blMarks();saveCareer();return J}
function blTake(){const J=blOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.bl_take',{from:siteName(J.from),town:siteName(J.town),s:BL_LIMIT});blEnts();blMarks();saveCareer();return'ok'}
function blMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.bl2);const J=blOf();if(!J||J.st==='offer')return;
  if(!J.on){const F=SITE[J.from];if(F)G.marks.push({x:F.x,z:F.z,k:'mark.bl_foundry',bl2:1})}else{G.marks.push({x:J.x,z:J.z,k:'mark.bl_tower',bl2:1});const R=J.rival&&SITE[J.rival];if(R)G.marks.push({x:R.x,z:R.z,k:'mark.bl_rival',bl2:1})}}
function blEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='bltower');const J=blOf();if(!J||J.st!=='on')return;G.ents.push({k:'bltower',x:J.x,z:J.z,y:terrH(J.x,J.z)})}
function blLoad(h){const J=blOf();if(!J||J.st!=='on'||J.on)return'no';if(h&&freeSeats(h)<2)return'seats';J.on=1;radio('pilot','pilot.bl_hooked');if(J.rival)radio('ops','ops.bl_rival',{town:siteName(J.rival),cr:nf(J.per*5)});blMarks();saveCareer();return'ok'}
function blBellAt(h){const w=typeof windOf==='function'?windOf():{a:0,s:0},k=(w.s||0)*.15;return{x:h.x+Math.cos(w.a||0)*k,z:h.z+Math.sin(w.a||0)*k,y:h.y-BL_LINE}}
function blSell(){const J=blOf();if(!J||!J.on)return'no';const cr=J.per*5;money(cr);deed('greed',1);const o=SITE[J.town]&&SITE[J.town].own;if(FACS.includes(o))addRep(o,-2,true);radio('ops','ops.bl_sold',{cr:nf(cr),town:siteName(J.rival)});logE('log.bl_sold',{cr:nf(cr)});blEnd('sold');return'ok'}
function blHung(){const J=blOf();if(!J)return;const cr=J.per*4;money(cr);deed('honor',1);addXP(25);const o=SITE[J.town]&&SITE[J.town].own;if(FACS.includes(o))addRep(o,2,true);radio('ops','ops.bl_hung',{cr:nf(cr),town:siteName(J.town)});logE('log.bl_hung',{cr:nf(cr),town:siteName(J.town)});blEnd('hung')}
function blEnd(how){const J=blOf();if(!J)return;if(how==='late')radio('ops','ops.bl_late');CAR.blN=(CAR.blN||0)+1;CAR.blK=CAR.blK||{hung:0,sold:0};if(how==='hung'||how==='sold')CAR.blK[how]++;
  CAR.bl=null;if(G)G.ents=G.ents.filter(e=>e.k!=='bltower'&&e.k!=='blbell');blMarks();saveCareer()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.bl;return fs(h)-(J&&J.on?2:0)}}
function blAction(h){const J=blOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(!J.on&&atTown(h,J.from))return{k:'act.bl_load',v:{},fn:()=>blLoad(h)};if(J.on&&J.rival&&atTown(h,J.rival))return{k:'act.bl_sell',v:{},fn:()=>blSell()};return null}
function updBell(dt){const J=blOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='bltower'))blEnts();if(!G.marks.some(k=>k.bl2))blMarks();J.t+=dt;if(J.t>=BL_LIMIT){blEnd('late');return}
  const h=HL;if(!J.on||!h||h.kind!=='heli'||h.onGround){J.hold=0;return}const b=blBellAt(h),top=terrH(J.x,J.z)+BL_TOWER,d=Math.hypot(b.x-J.x,b.z-J.z);
  let be=G.ents.find(e=>e.k==='blbell');if(!be){be={k:'blbell',x:b.x,z:b.z,y:b.y,hx:h.x,hz:h.z,hy:h.y};G.ents.push(be)}be.x=b.x;be.z=b.z;be.y=b.y;be.hx=h.x;be.hz=h.z;be.hy=h.y;
  if(d>40){J.hold=0;return}const sp=Math.hypot(h.vx,h.vy,h.vz),dy=b.y-top;
  if(d>BL_R||dy<0||dy>3||sp>1){J.hold=0;G.prompt={k:'ui.bl_aim',v:{d:Math.round(d*10)/10,h:Math.round(dy*10)/10},age:0};return}
  J.hold+=dt;G.prompt={k:'ui.bl_set',v:{p:Math.min(100,Math.round(J.hold/BL_HOLD*100))},age:0};if(J.hold>=BL_HOLD){G.ents=G.ents.filter(e=>e.k!=='blbell');blHung()}}
function blDay(){const J=blOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.bl=null;blMarks();saveCareer()}return}if(CAR.day>8&&Math.random()<.035)blStart()}
function blHTML(){const J=blOf();if(!J&&!CAR.blN)return'';const K=CAR.blK||{hung:0,sold:0};let s=`<div class="item"><b>${th('bl.title')}</b>`+(CAR.blN?` ${chip(th('bl.n',{a:K.hung,b:K.sold}),'#e8d08a')}`:'');
  if(!J)return s+`<p>${th('bl.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('bl.offer',{from:siteName(J.from),town:siteName(J.town),cr:nf(J.per*4),s:BL_LIMIT})}</p>`+B(th('bl.take'),()=>{blTake();renderUI()},{k:'bltake'})+'</div>';
  const left=Math.max(0,Math.round(BL_LIMIT-J.t));if(!J.on)return s+`<p>${th('bl.load',{from:siteName(J.from),s:left})}</p></div>`;
  return s+`<p>${th('bl.carry',{town:siteName(J.town),s:left})}</p>`+(J.rival?`<p>${th('bl.rival',{town:siteName(J.rival),cr:nf(J.per*5)})}</p>`:'')+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+blHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='bltower'){drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,5,BL_TOWER/1.1,5),[.62,.6,.55]);drawMesh(MESH.pole,model(e.x,e.y+BL_TOWER,e.z,0,0,0,3,.4,3),[.3,.3,.3]);return}
  if(e.k!=='blbell')return d2(e,s);drawMesh(MESH.drum,model(e.x,e.y,e.z,0,0,0,3,1.2,3),[.72,.55,.25]);const dy=e.hy-e.y;if(dy>2)drawMesh(MESH.pole,model(e.x,e.y+1,e.z,0,0,0,1,(dy-1)/9,1),[.15,.15,.15])}}
