// ---------------------------------------------------------------- the high wire: a walker crosses a wire strung over the river while a crowd watches. The town wants it filmed from the air: stay in frame, close but not so close that the rotor wash rocks the wire. Bookies who bet against the walker pay you to rock them off into the net
const jwOf=()=>CAR&&CAR.jw||null;
const JW_WAIT=45,JW_SPD=.6,JW_NEAR=25,JW_FAR=75,JW_WASH=22,JW_GOOD=.7,JW_GREAT=.9;
function jwSpan(z){const rx=riverX(z);let a=0,b=0;for(let d=5;d<=160;d+=5){if(!a&&terrH(rx-d,z)>WATER+1)a=d;if(!b&&terrH(rx+d,z)>WATER+1)b=d;if(a&&b)break}if(!a||!b)return null;
  const x0=rx-a-6,x1=rx+b+6;let top=-1e9;for(let x=x0;x<=x1;x+=4)top=Math.max(top,terrH(x,z));return{x0,x1,z,g0:terrH(x0,z),g1:terrH(x1,z),wy:top+22}}
function jwNear(x,z){let best=null,bd=1e9;for(const T of towns()){const d=Math.hypot(T.x-x,T.z-z);if(d<bd){bd=d;best=T}}return best}
function jwMake(){const tw=towns();for(let k=0;k<90;k++){const relax=k>=50;let z;if(!relax){const T=pick(tw);if(!T)continue;z=T.z+rnd(-500,500)}else z=rnd(-MAPR*.8,MAPR*.8);if(Math.abs(z)>MAPR*.9)continue;
    const S=jwSpan(z);if(!S||Math.abs(S.x0)>MAPR*.9||Math.abs(S.x1)>MAPR*.9)continue;const T=jwNear((S.x0+S.x1)/2,z);if(!T)continue;if(!relax&&Math.hypot((S.x0+S.x1)/2-T.x,z-T.z)>1200)continue;
    const own=SITE[T.id]&&SITE[T.id].own;return{...S,town:T.id,own:FACS.includes(own)?own:null,st:'offer',t:0,in:0,p:0,wob:0,bet:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function jwStart(){if(jwOf())return null;const J=jwMake();if(!J)return null;CAR.jw=J;radio('ops','ops.jw_call',{town:siteName(J.town)});jwMarks();saveCareer();return J}
function jwTake(){const J=jwOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;J.in=0;J.p=0;J.wob=0;radio('ops','ops.jw_take',{s:JW_WAIT,a:JW_NEAR,b:JW_FAR});jwEnts();jwMarks();saveCareer();return'ok'}
function jwMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jw2);const J=jwOf();if(!J)return;if(J.st==='offer'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.jw_town',jw2:1});return}G.marks.push({x:(J.x0+J.x1)/2,z:J.z,k:'mark.jw_wire',jw2:1})}
function jwEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='jwwire');const J=jwOf();if(!J||J.st==='offer')return;G.ents.push({k:'jwwire',x:(J.x0+J.x1)/2,y:J.wy,z:J.z})}
function jwBet(){const J=jwOf();if(!J||J.st!=='on'||J.bet)return'no';J.bet=1;radio('ops','ops.jw_bet',{cr:nf(J.per*6)});saveCareer();return'ok'}
function jwFall(){const J=jwOf();if(!J)return;const wx=J.x0+J.p*(J.x1-J.x0);for(let i=0;i<14;i++)emit(wx,J.wy,J.z,rnd(-2,2),rnd(0,3),rnd(-2,2),1,1,2,.9,.9,.9,.5,0,1);
  if(J.bet){const cr=J.per*6;money(cr);deed('greed',1);deed('ruth',1);if(J.own)addRep(J.own,-3,true);radio('ops','ops.jw_shaken',{cr:nf(cr)});logE('log.jw_shaken',{cr:nf(cr)});jwEnd('shaken');return}
  if(J.own)addRep(J.own,-2,true);radio('ops','ops.jw_fell');logE('log.jw_fell',{});jwEnd('fell')}
function jwFinish(){const J=jwOf();if(!J)return;const f=Math.min(1,J.in/((J.x1-J.x0)/JW_SPD));
  if(J.bet){const cr=J.per;money(cr);radio('ops','ops.jw_lost',{cr:nf(cr)});jwEnd('walked');return}
  if(f>=JW_GOOD){let cr=J.per*5;if(f>=JW_GREAT)cr+=J.per;money(cr);addXP(16);deed('honor',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.jw_done',{cr:nf(cr),p:Math.round(f*100)});logE('log.jw_done',{cr:nf(cr)});jwEnd('walked');return}
  const cr=J.per*2;money(cr);radio('ops','ops.jw_thin',{cr:nf(cr),p:Math.round(f*100)});jwEnd('walked')}
function jwEnd(how){const J=jwOf();if(!J)return;CAR.jwN=(CAR.jwN||0)+1;CAR.jwK=CAR.jwK||{walked:0,fell:0,shaken:0};if(CAR.jwK[how]!=null)CAR.jwK[how]++;CAR.jw=null;if(G)G.ents=G.ents.filter(e=>e.k!=='jwwire');jwMarks();saveCareer()}
function updWire(dt){const J=jwOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='jwwire'))jwEnts();if(!G.marks.some(k=>k.jw2))jwMarks();
  const was=J.t;J.t+=dt;if(was<JW_WAIT&&J.t>=JW_WAIT)radio('ops','ops.jw_start');const h=HL,mx=(J.x0+J.x1)/2;
  if(J.t<JW_WAIT){if(h&&Math.hypot(h.x-mx,h.z-J.z)<400)G.prompt={k:'ui.jw_wait',v:{s:Math.ceil(JW_WAIT-J.t),a:JW_NEAR,b:JW_FAR},age:0};return}
  const L=J.x1-J.x0;J.p=Math.min(1,J.p+dt*JW_SPD/L);const wx=J.x0+J.p*L,wy=J.wy+1;
  const W=typeof windV==='function'?windV():[0,0];J.wob=Math.max(0,J.wob-dt*8+dt*Math.max(0,Math.hypot(W[0],W[1])-6)*.6);
  if(h&&h.kind==='heli'&&h.alive&&!h.onGround){const dh=Math.hypot(h.x-wx,h.z-J.z),dy=h.y-wy,d=Math.hypot(dh,dy);
    if(dh<JW_WASH&&dy>-10&&dy<25){J.wob+=dt*30;G.prompt={k:J.bet?'ui.jw_rock':'ui.jw_wash',v:{w:Math.round(J.wob)},age:0}}
    else if(d>=JW_NEAR&&d<=JW_FAR)J.in+=dt;
    else if(dh<400)G.prompt={k:'ui.jw_off',v:{a:JW_NEAR,b:JW_FAR},age:0}}
  if(J.wob>=100){jwFall();return}
  if(J.p>=1)jwFinish()}
function jwDay(){const J=jwOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.jw=null;jwMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)jwStart()}
function jwHTML(){const J=jwOf();if(!J&&!CAR.jwN)return'';const K=CAR.jwK||{walked:0,fell:0,shaken:0};let s=`<div class="item"><b>${th('jw.title')}</b>`+(CAR.jwN?` ${chip(th('jw.n',{a:K.walked,b:K.fell,c:K.shaken}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('jw.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('jw.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('jw.take'),()=>{jwTake();renderUI()},{k:'jwtake'})+'</div>';
  if(J.t<JW_WAIT)return s+`<p>${th('jw.wait',{s:Math.ceil(JW_WAIT-J.t),a:JW_NEAR,b:JW_FAR})}</p></div>`;
  const dur=(J.x1-J.x0)/JW_SPD;s+=`<p>${th(J.bet?'jw.betting':'jw.on',{p:Math.round(J.p*100),f:Math.round(Math.min(1,J.in/dur)*100),w:Math.round(J.wob)})}</p>`;
  return s+(J.bet?'':B(th('jw.bet',{cr:nf(J.per*6)}),()=>{jwBet();renderUI()},{k:'jwbet'}))+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jwHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='jwwire')return d2(e,s);const J=jwOf();if(!J)return;const L=J.x1-J.x0,mx=(J.x0+J.x1)/2;
  drawMesh(MESH.pole,model(J.x0,J.g0,J.z,0,0,0,1,Math.max(.5,(J.wy-J.g0)/9),1),[.45,.35,.25]);drawMesh(MESH.pole,model(J.x1,J.g1,J.z,0,0,0,1,Math.max(.5,(J.wy-J.g1)/9),1),[.45,.35,.25]);
  drawMesh(MESH.crate,model(mx,J.wy-.03,J.z,0,0,0,L/1.2,.05,.05),[.15,.15,.15]);drawMesh(MESH.crate,model(mx,J.wy-14,J.z,0,0,0,L/1.2*.8,.05,8/1.2),[.85,.85,.8]);
  if(J.st==='on'&&J.t>=JW_WAIT){const wx=J.x0+J.p*L,r=Math.sin(J.t*3)*J.wob/100*.5;drawMesh(MESH.soldier,model(wx,J.wy,J.z,Math.PI/2,0,r,1,1,1),[.9,.2,.25]);drawMesh(MESH.crate,model(wx,J.wy+1.1,J.z,0,0,r,6/1.2,.05,.05),[.6,.5,.3])}}}
