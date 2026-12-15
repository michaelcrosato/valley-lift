// ---------------------------------------------------------------- the peak race: a rival pilot from another outfit throws down a wager in town. Both helicopters go round three marked peaks and back to the town pad, first one down takes the pot. The rival has been known to cut inside a peak, and if you are close enough to see it, the judges will hear your protest
const qgOf=()=>CAR&&CAR.qg||null;
const QG_PASS=80,QG_RV=38,QG_CD=10,QG_SEE=800,QG_TOWN=60,QG_ALT=50,QG_LIMIT=900;
function qgMake(cut){const tw=towns();for(let k=0;k<80;k++){const T=pick(tw);if(!T)continue;const a0=Math.random()*TAU,pk=[];for(let i=0;i<3;i++){for(let j=0;j<30;j++){const a=a0+i*TAU/3+rnd(-.3,.3),r=rnd(1500,2800),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
      if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85||terrH(x,z)<WATER+5)continue;pk.push({x,z});break}}if(pk.length<3)continue;
    const c=cut==null?Math.random()<.35:!!cut,route=[{x:T.x,z:T.z},pk[0],...(c?[]:[pk[1]]),pk[2],{x:T.x,z:T.z}];let L=0,sCut=0;for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i],l=Math.hypot(b.x-a.x,b.z-a.z);
      if(c&&i===2){const t=Math.max(0,Math.min(1,((pk[1].x-a.x)*(b.x-a.x)+(pk[1].z-a.z)*(b.z-a.z))/(l*l||1)));sCut=L+t*l}L+=l}
    return{town:T.id,pk,route,L,cut:c,sCut,st:'offer',cd:QG_CD,i:0,s:0,rf:rnd(.92,1.08),rin:0,seen:0,t:0,stake:Math.round((60+CAR.pilot.lvl*5)*2/10)*10,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function qgPos(J,s){let L=0;for(let i=1;i<J.route.length;i++){const a=J.route[i-1],b=J.route[i],l=Math.hypot(b.x-a.x,b.z-a.z);if(s<=L+l){const t=(s-L)/(l||1);return{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,a:Math.atan2(b.x-a.x,b.z-a.z)}}L+=l}const e=J.route[J.route.length-1];return{x:e.x,z:e.z,a:0}}
function qgStart(cut){if(qgOf())return null;const J=qgMake(cut);if(!J)return null;CAR.qg=J;radio('ops','ops.qg_call',{town:siteName(J.town),cr:nf(J.stake)});qgMarks();saveCareer();return J}
function qgTake(){const J=qgOf();if(!J||J.st!=='offer')return'no';if(CAR.cr<J.stake)return'poor';money(-J.stake);J.st='on';J.t=0;J.cd=QG_CD;radio('ops','ops.qg_take',{cr:nf(J.stake*2)});qgEnts();qgMarks();saveCareer();return'ok'}
function qgMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.qg2);const J=qgOf();if(!J)return;const T=SITE[J.town];if(J.st!=='on'||J.i>=3){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.qg_town',qg2:1})}else{const p=J.pk[J.i];G.marks.push({x:p.x,z:p.z,k:'mark.qg_peak',qg2:1})}}
function qgEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='qgrival'&&e.k!=='qgflag');const J=qgOf();if(!J||J.st!=='on')return;for(const p of J.pk)G.ents.push({k:'qgflag',x:p.x,y:terrH(p.x,p.z),z:p.z});const r=qgPos(J,J.s);G.ents.push({k:'qgrival',x:r.x,y:terrH(r.x,r.z)+3,z:r.z,a:r.a})}
function qgFinish(how){const J=qgOf();if(!J)return;let cr=0;if(how==='won'){cr=J.stake*2+J.per;deed('dare',1);addXP(5)}else if(how==='protest'){cr=J.stake*2;deed('honor',1);addXP(3)}else addXP(1);if(cr)money(cr);
  radio('ops','ops.qg_'+how,{cr:nf(cr)});logE('log.qg',{cr:nf(cr)});CAR.qgN=(CAR.qgN||0)+1;CAR.qgK=CAR.qgK||{won:0,protest:0,lost:0};if(CAR.qgK[how]!=null)CAR.qgK[how]++;CAR.qg=null;if(G)G.ents=G.ents.filter(e=>e.k!=='qgrival'&&e.k!=='qgflag');qgMarks();saveCareer()}
function updPeakRace(dt){const J=qgOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.qg2))qgMarks();if(!G.ents.some(e=>e.k==='qgrival'))qgEnts();const h=HL;
  if(J.cd>0){J.cd-=dt;G.prompt={k:'ui.qg_count',v:{n:Math.max(0,Math.ceil(J.cd))},age:0};if(J.cd<=0)radio('pilot','pilot.qg_go');return}
  J.t+=dt;if(J.t>QG_LIMIT){qgFinish('lost');return}
  const ps=J.s;if(!J.rin){J.s=Math.min(J.L,J.s+QG_RV*J.rf*dt);const r=qgPos(J,J.s),e=G.ents.find(e=>e.k==='qgrival');if(e){e.x=r.x;e.z=r.z;e.a=r.a;e.y=terrH(r.x,r.z)+(J.s>=J.L?2:QG_ALT)}
    if(J.cut&&ps<J.sCut&&J.s>=J.sCut&&h&&h.alive&&Math.hypot(h.x-r.x,h.z-r.z)<QG_SEE){J.seen=1;radio('pilot','pilot.qg_seen')}
    if(J.s>=J.L){J.rin=1;radio('pilot','pilot.qg_rival_in')}}
  if(!h||h.kind!=='heli'||!h.alive)return;
  if(J.i<3){const p=J.pk[J.i],d=Math.hypot(h.x-p.x,h.z-p.z);if(d<QG_PASS){J.i++;radio('pilot','pilot.qg_peak',{n:J.i});qgMarks();saveCareer()}else G.prompt={k:'ui.qg_peak',v:{n:J.i+1,d:Math.round(d),r:Math.round(Math.max(0,J.L-J.s))},age:0};return}
  const T=SITE[J.town];if(T&&Math.hypot(h.x-T.x,h.z-T.z)<QG_TOWN&&landedOK(h)){qgFinish(!J.rin?'won':J.seen?'protest':'lost');return}
  if(T)G.prompt={k:'ui.qg_home',v:{d:Math.round(Math.hypot(h.x-T.x,h.z-T.z))},age:0}}
function qgDay(){const J=qgOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.qg=null;qgMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)qgStart()}
function qgHTML(){const J=qgOf();if(!J&&!CAR.qgN)return'';const K=CAR.qgK||{won:0,protest:0,lost:0};let s=`<div class="item"><b>${th('qg.title')}</b>`+(CAR.qgN?` ${chip(th('qg.n',{a:K.won+K.protest,b:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('qg.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('qg.offer',{town:siteName(J.town),cr:nf(J.stake)})}</p>`+B(th('qg.take'),()=>{if(qgTake()==='poor')toast(th('qg.poor'),'bad');renderUI()},{k:'qgtake'})+'</div>';
  return s+`<p>${th(J.i<3?'qg.race':'qg.home',{town:siteName(J.town),n:J.i+1})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+qgHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='qgrival'){const M=model(e.x,e.y,e.z,e.a,0,0,1);drawMesh(MESH.heli,M,[.15,.15,.18]);drawMesh(MESH.rotor,M4.mul(M,model(0,HUB,0,G.t*20,0,0,1)),[.2,.2,.2]);return}
  if(e.k==='qgflag'){drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,1,1.4,1),[.9,.9,.9]);drawMesh(MESH.crate,model(e.x+.8,e.y+11,e.z,0,0,0,1.2,.8,.05),[.9,.2,.15]);return}return d2(e,s)}}
