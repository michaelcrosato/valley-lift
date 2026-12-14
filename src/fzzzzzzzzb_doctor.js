// ---------------------------------------------------------------- the doctor's round: a country doctor needs a ride to three far farmsteads and back in one day. Pick the doctor up in town, set down at each farm and keep the rotors still while the doctor works, then bring them home. A dealer will pay well for half the medicine bag, and the farms get less
const zdOf=()=>CAR&&CAR.zd||null;
const ZD_N=3,ZD_NEAR=30,ZD_WORK=30,ZD_QUICK=900,ZD_LIMIT=1800,ZD_TOWN=120;
function zdSpot(T,k){for(let i=0;i<40;i++){const a=rnd(0,TAU),r=rnd(1500,4000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
    const g=terrH(x,z),fl=k<30?3:8;if(g<=WATER+2)continue;if(Math.abs(terrH(x+10,z)-g)>fl||Math.abs(terrH(x,z+10)-g)>fl)continue;return{x,z,g,a:rnd(0,TAU),done:0,w:0}}return null}
function zdMake(){const tw=towns();for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const st=[];for(let i=0;i<ZD_N;i++){const s=zdSpot(T,k);if(!s)break;if(st.some(o=>Math.hypot(o.x-s.x,o.z-s.z)<500)&&k<40)break;st.push(s)}
    if(st.length<ZD_N)continue;const own=SITE[T.id]&&SITE[T.id].own;return{town:T.id,stops:st,own:FACS.includes(own)?own:null,st:'offer',t:0,aboard:0,sold:false,per:Math.round((50+CAR.pilot.lvl*5)/10)*10}}return null}
function zdStart(){if(zdOf())return null;const J=zdMake();if(!J)return null;CAR.zd=J;radio('ops','ops.zd_call',{town:siteName(J.town)});zdMarks();saveCareer();return J}
function zdTake(){const J=zdOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.zd_take',{town:siteName(J.town),n:ZD_N});zdEnts();zdMarks();saveCareer();return'ok'}
function zdLeft(J){return J.stops.filter(s=>!s.done).length}
function zdMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.zd2);const J=zdOf();if(!J)return;const T=SITE[J.town];
  if(J.st==='offer'||!J.aboard||!zdLeft(J)){if(T)G.marks.push({x:T.x,z:T.z,k:J.st==='offer'?'mark.zd_town':'mark.zd_doc',zd2:1});if(J.st==='offer'||!J.aboard)return}
  for(const s of J.stops)if(!s.done)G.marks.push({x:s.x,z:s.z,k:'mark.zd_farm',zd2:1})}
function zdEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='zdfarm');const J=zdOf();if(!J||J.st==='offer')return;J.stops.forEach((s,i)=>G.ents.push({k:'zdfarm',x:s.x,y:s.g,z:s.z,a:s.a,i}))}
function zdNearTown(h,J){const T=SITE[J.town];return!!T&&Math.hypot(h.x-T.x,h.z-T.z)<ZD_TOWN}
function zdBoard(h){const J=zdOf();if(!J||J.st!=='on'||J.aboard)return'no';if(h&&freeSeats(h)<1){radio('pilot','pilot.zd_full');return'full'}J.aboard=1;radio('ops','ops.zd_board',{n:ZD_N});zdMarks();saveCareer();return'ok'}
function zdSell(){const J=zdOf();if(!J||J.st!=='on'||!J.aboard||J.sold)return'no';J.sold=true;const cr=J.per*6;money(cr);deed('greed',1);deed('ruth',1);radio('pilot','pilot.zd_sell',{cr:nf(cr)});logE('log.zd_sold',{cr:nf(cr)});saveCareer();return'ok'}
function zdHome(h){const J=zdOf();if(!J||J.st!=='on'||!J.aboard||zdLeft(J))return'no';
  if(J.sold){const cr=J.per;money(cr);if(J.own)addRep(J.own,-3,true);radio('ops','ops.zd_short',{cr:nf(cr)});logE('log.zd_short',{cr:nf(cr)});zdEnd('sold');return'ok'}
  let cr=J.per*2*ZD_N;if(J.t<=ZD_QUICK)cr+=J.per*2;money(cr);addXP(18);deed('mercy',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.zd_done',{cr:nf(cr)});logE('log.zd_done',{cr:nf(cr)});zdEnd('round');return'ok'}
function zdEnd(how){const J=zdOf();if(!J)return;if(how==='late')radio('ops','ops.zd_late');CAR.zdN=(CAR.zdN||0)+1;CAR.zdK=CAR.zdK||{round:0,sold:0,late:0};if(CAR.zdK[how]!=null)CAR.zdK[how]++;
  CAR.zd=null;if(G)G.ents=G.ents.filter(e=>e.k!=='zdfarm');zdMarks();saveCareer()}
function zdAction(h){const J=zdOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h)||!zdNearTown(h,J))return null;
  if(!J.aboard)return{k:'act.zd_board',v:{},fn:()=>zdBoard(h)};if(!zdLeft(J))return{k:'act.zd_home',v:{},fn:()=>zdHome(h)};return null}
function updDoctor(dt){const J=zdOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='zdfarm'))zdEnts();if(!G.marks.some(k=>k.zd2))zdMarks();J.t+=dt;
  if(J.t>=ZD_LIMIT){zdEnd('late');return}const h=HL;if(!h||h.kind!=='heli'||!h.alive||!J.aboard)return;
  for(const s of J.stops){if(s.done||Math.hypot(h.x-s.x,h.z-s.z)>=ZD_NEAR)continue;if(!landedOK(h)){if(s.w>0)G.prompt={k:'ui.zd_wait',v:{s:Math.ceil(ZD_WORK-s.w)},age:0};continue}
    s.w+=dt;G.prompt={k:'ui.zd_work',v:{s:Math.max(0,Math.ceil(ZD_WORK-s.w))},age:0};
    if(s.w>=ZD_WORK){s.done=1;const n=zdLeft(J);radio('ops',n?'ops.zd_farm':'ops.zd_last',{n});zdMarks();saveCareer()}}}
function zdDay(){const J=zdOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.zd=null;zdMarks();saveCareer()}return}if(CAR.day>7&&Math.random()<.035)zdStart()}
function zdHTML(){const J=zdOf();if(!J&&!CAR.zdN)return'';const K=CAR.zdK||{round:0,sold:0,late:0};let s=`<div class="item"><b>${th('zd.title')}</b>`+(CAR.zdN?` ${chip(th('zd.n',{a:K.round,b:K.sold,c:K.late}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('zd.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('zd.offer',{town:siteName(J.town),n:ZD_N,cr:nf(J.per*2*ZD_N)})}</p>`+B(th('zd.take'),()=>{zdTake();renderUI()},{k:'zdtake'})+'</div>';
  const sl=Math.max(0,Math.round(ZD_LIMIT-J.t));if(!J.aboard)return s+`<p>${th('zd.pick',{town:siteName(J.town),s:sl})}</p></div>`;
  s+=`<p>${zdLeft(J)?th('zd.on',{a:ZD_N-zdLeft(J),n:ZD_N,w:ZD_WORK,s:sl}):th('zd.back',{town:siteName(J.town),s:sl})}</p>`;if(J.sold)return s+`<p>${th('zd.selling')}</p></div>`;
  return s+B(th('zd.sell',{cr:nf(J.per*6)}),()=>{zdSell();renderUI()},{k:'zdsell'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+zdHTML()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.zd;return fs(h)-(J&&J.st==='on'&&h===HL?J.aboard:0)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='zdfarm')return d2(e,s);const J=zdOf(),st=J&&J.stops[e.i],done=st&&st.done;
  drawMesh(MESH.house,model(e.x+Math.sin(e.a)*14,e.y,e.z+Math.cos(e.a)*14,e.a,0,0,1,1,1),[.75,.65,.5]);drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,1,.6,1),[.6,.55,.5]);
  drawMesh(MESH.crate,model(e.x,e.y+5.2,e.z,e.a,0,0,1.4,.9,.1),done?[.3,.7,.35]:[.95,.95,.95]);if(!done)drawMesh(MESH.crate,model(e.x,e.y+5.2,e.z,e.a,0,0,.3,.7,.12),[.85,.15,.15])}}
