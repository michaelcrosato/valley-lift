// ---------------------------------------------------------------- the radio relay: a mountain rescue team searching a deep gorge can't reach their base by radio. Hold station high above the gorge so your radio can pass their messages on. Partway through, their medic gets hurt, and they need a lift out fast. Finish the relay first, or break off and go get the medic
const vwOf=()=>CAR&&CAR.vw||null;
const VW_UP=250,VW_R=40,VW_DY=25,VW_NEED=120,VW_CALL=60,VW_EVAC=90,VW_LAND=30,VW_TOWN=80,VW_LIMIT=900;
function vwMake(){const tw=towns();for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(1500,3000),gx=T.x+Math.cos(a)*r,gz=T.z+Math.sin(a)*r;
    if(Math.abs(gx)>MAPR*.85||Math.abs(gz)>MAPR*.85||terrH(gx,gz)<WATER+3)continue;const b=Math.random()*TAU,rx=gx+Math.cos(b)*300,rz=gz+Math.sin(b)*300;if(Math.abs(rx)>MAPR*.9||Math.abs(rz)>MAPR*.9)continue;
    const H=jwNear(gx,gz)||T,own=SITE[H.id]&&SITE[H.id].own;
    return{town:H.id,gx,gz,rx,rz,ry:Math.max(terrH(rx,rz),terrH(gx,gz),WATER)+VW_UP,own:FACS.includes(own)?own:null,st:'offer',t:0,on:0,call:0,callT:0,med:0,relay:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function vwStart(){if(vwOf())return null;const J=vwMake();if(!J)return null;CAR.vw=J;radio('ops','ops.vw_call',{town:siteName(J.town)});vwMarks();saveCareer();return J}
function vwTake(){const J=vwOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.vw_take',{h:Math.round(J.ry),s:VW_NEED});vwMarks();saveCareer();return'ok'}
function vwMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.vw2);const J=vwOf();if(!J)return;if(J.st==='offer'){G.marks.push({x:J.gx,z:J.gz,k:'mark.vw_gorge',vw2:1});return}
  if(!J.relay)G.marks.push({x:J.rx,z:J.rz,k:'mark.vw_relay',vw2:1});if(J.call&&J.med===0)G.marks.push({x:J.gx,z:J.gz,k:'mark.vw_medic',vw2:1});const T=SITE[J.town];if(J.med===1&&T)G.marks.push({x:T.x,z:T.z,k:'mark.vw_hosp',vw2:1})}
function vwPick(){const J=vwOf();if(!J||!J.call||J.med!==0)return'no';J.med=1;addXP(4);radio('pilot','pilot.vw_pick',{town:siteName(J.town)});vwMarks();vwCheck();saveCareer();return'ok'}
function vwHosp(){const J=vwOf();if(!J||J.med!==1)return'no';J.med=2;const cr=J.per*3;money(cr);deed('mercy',1);addXP(6);radio('ops','ops.vw_hosp',{cr:nf(cr)});vwMarks();vwCheck();saveCareer();return'ok'}
function vwCheck(){const J=vwOf();if(!J)return;if(J.relay&&J.med===2){const cr=J.per;money(cr);if(J.own)addRep(J.own,2,true);deed('honor',1);radio('ops','ops.vw_both',{cr:nf(cr)});logE('log.vw',{cr:nf(J.per*9)});vwEnd('both')}
  else if(J.relay&&J.med===3){logE('log.vw',{cr:nf(J.per*5)});vwEnd('relay')}}
function vwAction(h){const J=vwOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;if(J.call&&J.med===0&&Math.hypot(h.x-J.gx,h.z-J.gz)<VW_LAND)return{k:'act.vw_pick',v:{},fn:()=>vwPick()};
  const T=SITE[J.town];if(J.med===1&&T&&Math.hypot(h.x-T.x,h.z-T.z)<VW_TOWN)return{k:'act.vw_hosp',v:{},fn:()=>vwHosp()};return null}
function vwEnd(how){CAR.vwN=(CAR.vwN||0)+1;CAR.vwK=CAR.vwK||{both:0,relay:0,medic:0,fail:0};if(CAR.vwK[how]!=null)CAR.vwK[how]++;CAR.vw=null;vwMarks();saveCareer()}
function updRelay(dt){const J=vwOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.vw2))vwMarks();J.t+=dt;
  if(J.t>VW_LIMIT){if(!J.relay&&J.own)addRep(J.own,-1,true);radio('ops',J.med===2?'ops.vw_medonly':'ops.vw_fail');logE('log.vw',{cr:nf(J.med===2?J.per*3:0)});vwEnd(J.med===2?'medic':'fail');return}
  if(J.call&&J.med===0){J.callT+=dt;if(J.callT>VW_EVAC){J.med=3;radio('pilot','pilot.vw_carried');vwMarks();vwCheck();if(!vwOf())return}}
  if(J.relay)return;const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.rx,h.z-J.rz),dy=h.y-J.ry;
  if(d<VW_R&&Math.abs(dy)<VW_DY){J.on+=dt;G.prompt={k:'ui.vw_on',v:{p:Math.min(100,Math.round(J.on/VW_NEED*100))},age:0};
    if(!J.call&&J.on>=VW_CALL){J.call=1;radio('pilot','pilot.vw_hurt',{s:VW_EVAC});vwMarks();saveCareer()}
    if(J.on>=VW_NEED){J.relay=1;const cr=J.per*5;money(cr);addXP(10);radio('ops','ops.vw_found',{cr:nf(cr)});vwMarks();vwCheck();saveCareer()}return}
  if(d<1500)G.prompt={k:'ui.vw_off',v:{h:Math.round(J.ry),dy:Math.round(dy)},age:0}}
function vwDay(){const J=vwOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.vw=null;vwMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)vwStart()}
function vwHTML(){const J=vwOf();if(!J&&!CAR.vwN)return'';const K=CAR.vwK||{both:0,relay:0,medic:0,fail:0};let s=`<div class="item"><b>${th('vw.title')}</b>`+(CAR.vwN?` ${chip(th('vw.n',{a:K.both,b:K.relay,c:K.medic,d:K.fail}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('vw.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('vw.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('vw.take'),()=>{vwTake();renderUI()},{k:'vwtake'})+'</div>';
  return s+`<p>${th(J.call&&J.med===0?'vw.medic':J.med===1?'vw.hosp':'vw.on',{p:Math.min(100,Math.round(J.on/VW_NEED*100)),town:siteName(J.town),s:Math.max(0,Math.ceil(VW_EVAC-J.callT)),m:Math.max(0,Math.ceil((VW_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+vwHTML()}
