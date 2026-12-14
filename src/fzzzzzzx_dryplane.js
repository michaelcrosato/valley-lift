// ---------------------------------------------------------------- the dry tank: a light plane has come down in a field with empty tanks. Fly out, land beside it and pump a quarter of your own fuel across, then get yourself home on what is left. You can charge a fair price, or three times that, since nobody else is coming
const xdOf=()=>CAR&&CAR.xd||null;
const XD_NEED=.25,XD_NEAR=40,XD_QUICK=360,XD_GO=25,XD_LIMIT=1500;
function xdMake(){const tw=towns();for(let k=0;k<90;k++){const T=pick(tw),fl=k<50?2.5:7;if(!T)continue;const a=rnd(0,TAU),r=rnd(2500,5000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
    const g=terrH(x,z);if(g<=WATER+2)continue;if(Math.abs(terrH(x+12,z)-g)>fl||Math.abs(terrH(x,z+12)-g)>fl)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,x,z,g,a:rnd(0,TAU),own:FACS.includes(own)?own:null,st:'offer',t:0,gouge:false,go:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function xdStart(){if(xdOf())return null;const J=xdMake();if(!J)return null;CAR.xd=J;radio('ops','ops.xd_call',{town:siteName(J.town)});xdMarks();saveCareer();return J}
function xdTake(){const J=xdOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.xd_take',{p:Math.round(XD_NEED*100)});xdEnts();xdMarks();saveCareer();return'ok'}
function xdGouge(){const J=xdOf();if(!J||J.st!=='on'||J.gouge)return'no';J.gouge=true;radio('pilot','pilot.xd_gouge');saveCareer();return'ok'}
function xdMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.xd2);const J=xdOf();if(!J)return;if(J.st==='offer'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.xd_town',xd2:1});return}
  if(J.st==='on')G.marks.push({x:J.x,z:J.z,k:'mark.xd_plane',xd2:1})}
function xdEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='xdplane');const J=xdOf();if(!J||J.st==='offer')return;G.ents.push({k:'xdplane',x:J.x,y:J.g,z:J.z,a:J.a})}
function xdGive(h){const J=xdOf();if(!J||J.st!=='on')return'no';if(h&&h.fuel<XD_NEED+.05){radio('pilot','pilot.xd_low');return'low'}if(h)h.fuel-=XD_NEED;J.st='go';J.go=0;
  if(J.gouge){const cr=J.per*7;money(cr);deed('greed',1);if(J.own)addRep(J.own,-3,true);radio('ops','ops.xd_gouged',{cr:nf(cr)});logE('log.xd_gouged',{cr:nf(cr)});J.how='gouged'}
  else{let cr=J.per*4;if(J.t<=XD_QUICK)cr+=J.per;money(cr);addXP(16);deed('mercy',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.xd_done',{cr:nf(cr)});logE('log.xd_done',{cr:nf(cr)});J.how='fair'}
  xdMarks();saveCareer();return'ok'}
function xdEnd(how){const J=xdOf();if(!J)return;if(how==='late')radio('ops','ops.xd_late');CAR.xdN=(CAR.xdN||0)+1;CAR.xdK=CAR.xdK||{fair:0,gouged:0,late:0};if(CAR.xdK[how]!=null)CAR.xdK[how]++;
  CAR.xd=null;if(G)G.ents=G.ents.filter(e=>e.k!=='xdplane');xdMarks();saveCareer()}
function xdAction(h){const J=xdOf();if(!J||J.st!=='on'||!h||h.kind!=='heli')return null;if(landedOK(h)&&Math.hypot(h.x-J.x,h.z-J.z)<XD_NEAR&&h.fuel>=XD_NEED+.05)return{k:J.gouge?'act.xd_sell':'act.xd_give',v:{p:Math.round(XD_NEED*100)},fn:()=>xdGive(h)};return null}
function updDryPlane(dt){const J=xdOf();if(!J||!G||state!=='play'||J.st==='offer')return;if(!G.ents.some(e=>e.k==='xdplane'))xdEnts();if(J.st==='on'&&!G.marks.some(k=>k.xd2))xdMarks();J.t+=dt;
  const e=G.ents.find(x=>x.k==='xdplane');
  if(J.st==='go'){J.go+=dt;if(e){const sp=Math.min(40,J.go*4);e.x+=Math.sin(J.a)*sp*dt;e.z+=Math.cos(J.a)*sp*dt;const gr=terrH(e.x,e.z);e.y=Math.max(gr,J.go>8?e.y+(J.go-8)*1.5*dt:gr)}if(J.go>=XD_GO)xdEnd(J.how);return}
  if(J.t>=XD_LIMIT){xdEnd('late');return}const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.x,h.z-J.z);
  if(d<XD_NEAR*2&&h.onGround&&h.fuel<XD_NEED+.05)G.prompt={k:'ui.xd_low',v:{p:Math.round(XD_NEED*100)},age:0}}
function xdDay(){const J=xdOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.xd=null;xdMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.035)xdStart()}
function xdHTML(){const J=xdOf();if(!J&&!CAR.xdN)return'';const K=CAR.xdK||{fair:0,gouged:0,late:0};let s=`<div class="item"><b>${th('xd.title')}</b>`+(CAR.xdN?` ${chip(th('xd.n',{a:K.fair,b:K.gouged,c:K.late}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('xd.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('xd.offer',{town:siteName(J.town),cr:nf(J.per*4),p:Math.round(XD_NEED*100)})}</p>`+B(th('xd.take'),()=>{xdTake();renderUI()},{k:'xdtake'})+'</div>';
  if(J.st==='go')return s+`<p>${th('xd.gone')}</p></div>`;s+=`<p>${th('xd.on',{p:Math.round(XD_NEED*100),s:Math.max(0,Math.round(XD_LIMIT-J.t))})}</p>`;if(J.gouge)return s+`<p>${th('xd.gouging')}</p></div>`;
  return s+B(th('xd.gouge',{cr:nf(J.per*7)}),()=>{xdGouge();renderUI()},{k:'xdgouge'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+xdHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='xdplane')return d2(e,s);const c=[.85,.8,.3],y=e.y+1.2;drawMesh(MESH.crate,model(e.x,y,e.z,e.a,0,0,1.3,1.3,8),c);drawMesh(MESH.crate,model(e.x+Math.sin(e.a)*.8,y+.7,e.z+Math.cos(e.a)*.8,e.a,0,0,11,.25,1.7),c);
  drawMesh(MESH.crate,model(e.x-Math.sin(e.a)*3.6,y+.3,e.z-Math.cos(e.a)*3.6,e.a,0,0,3.6,.2,1),c);drawMesh(MESH.crate,model(e.x-Math.sin(e.a)*3.6,y+1,e.z-Math.cos(e.a)*3.6,e.a,0,0,.2,1.4,1),[.7,.2,.15])}}
