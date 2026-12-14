// ---------------------------------------------------------------- the gold rush: word of gold up a creek has emptied a town onto its landing pad. Shuttle the would-be miners up to the creek as many at a time as you have seats, for a fare a head. A crooked assayer pays you to scatter a pouch of brass filings in the creek so the rush runs a week longer
const jxOf=()=>CAR&&CAR.jx||null;
const JX_N=12,JX_NEAR=60,JX_TOWN=120,JX_QUICK=900,JX_LIMIT=1800;
function jxMake(){const tw=towns();for(let k=0;k<80;k++){const T=pick(tw);if(!T)continue;const a=rnd(0,TAU),r=rnd(2500,4500),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
    const g=terrH(x,z),fl=k<50?3:8;if(g<=WATER+1)continue;if(Math.abs(terrH(x+10,z)-g)>fl||Math.abs(terrH(x,z+10)-g)>fl)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,x,z,g,own:FACS.includes(own)?own:null,st:'offer',t:0,wait:JX_N,aboard:0,up:0,trips:0,salt:false,per:Math.round((50+CAR.pilot.lvl*5)/10)*10}}return null}
function jxStart(){if(jxOf())return null;const J=jxMake();if(!J)return null;CAR.jx=J;radio('ops','ops.jx_call',{town:siteName(J.town)});jxMarks();saveCareer();return J}
function jxTake(){const J=jxOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.jx_take',{n:JX_N});jxEnts();jxMarks();saveCareer();return'ok'}
function jxFare(J){return Math.round(J.per/2)}
function jxMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jx2);const J=jxOf();if(!J)return;const T=SITE[J.town];
  if(J.st==='offer'||!J.aboard){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.jx_town',jx2:1});if(J.st==='offer')return}if(J.st==='on')G.marks.push({x:J.x,z:J.z,k:'mark.jx_creek',jx2:1})}
function jxEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='jxcreek');const J=jxOf();if(!J||J.st==='offer')return;G.ents.push({k:'jxcreek',x:J.x,y:J.g,z:J.z})}
function jxBoard(h){const J=jxOf();if(!J||J.st!=='on'||J.aboard||!J.wait)return'no';const n=Math.min(J.wait,h?freeSeats(h):4);if(n<1){radio('pilot','pilot.jx_full');return'full'}
  J.wait-=n;J.aboard=n;radio('ops','ops.jx_board',{n,w:J.wait});jxMarks();saveCareer();return'ok'}
function jxDrop(h){const J=jxOf();if(!J||J.st!=='on'||!J.aboard)return'no';const n=J.aboard,cr=n*jxFare(J);money(cr);J.up+=n;J.aboard=0;J.trips++;radio('ops',J.wait?'ops.jx_drop':'ops.jx_last',{n,cr:nf(cr),w:J.wait});
  if(!J.wait){jxFinish();return'ok'}jxMarks();saveCareer();return'ok'}
function jxSalt(){const J=jxOf();if(!J||J.st!=='on'||J.salt)return'no';J.salt=true;const cr=J.per*6;money(cr);deed('greed',1);deed('ruth',1);radio('pilot','pilot.jx_salt',{cr:nf(cr)});logE('log.jx_salt',{cr:nf(cr)});saveCareer();return'ok'}
function jxFinish(){const J=jxOf();if(!J)return;let cr=0;if(J.t<=JX_QUICK)cr=J.per*2;if(cr)money(cr);addXP(14);
  if(J.salt){if(J.own)addRep(J.own,-3,true);radio('ops','ops.jx_salted');logE('log.jx_salted');jxEnd('salted');return}
  if(J.own)addRep(J.own,1,true);radio('ops','ops.jx_done',{cr:nf(cr+J.up*jxFare(J))});logE('log.jx_done',{n:J.up});jxEnd('done')}
function jxEnd(how){const J=jxOf();if(!J)return;if(how==='late')radio('ops','ops.jx_late',{n:J.up});CAR.jxN=(CAR.jxN||0)+1;CAR.jxK=CAR.jxK||{done:0,salted:0,late:0};if(CAR.jxK[how]!=null)CAR.jxK[how]++;
  CAR.jx=null;if(G)G.ents=G.ents.filter(e=>e.k!=='jxcreek');jxMarks();saveCareer()}
function jxAction(h){const J=jxOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;const T=SITE[J.town];
  if(!J.aboard&&J.wait&&T&&Math.hypot(h.x-T.x,h.z-T.z)<JX_TOWN)return{k:'act.jx_board',v:{n:Math.min(J.wait,freeSeats(h))},fn:()=>jxBoard(h)};
  if(J.aboard&&Math.hypot(h.x-J.x,h.z-J.z)<JX_NEAR)return{k:'act.jx_drop',v:{n:J.aboard},fn:()=>jxDrop(h)};return null}
function updRush(dt){const J=jxOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='jxcreek'))jxEnts();if(!G.marks.some(k=>k.jx2))jxMarks();J.t+=dt;if(J.t>=JX_LIMIT){if(J.salt&&J.own)addRep(J.own,-3,true);jxEnd('late')}}
function jxDay(){const J=jxOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.jx=null;jxMarks();saveCareer()}return}if(CAR.day>8&&Math.random()<.03)jxStart()}
function jxHTML(){const J=jxOf();if(!J&&!CAR.jxN)return'';const K=CAR.jxK||{done:0,salted:0,late:0};let s=`<div class="item"><b>${th('jx.title')}</b>`+(CAR.jxN?` ${chip(th('jx.n',{a:K.done,b:K.salted,c:K.late}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('jx.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('jx.offer',{town:siteName(J.town),n:JX_N,cr:nf(jxFare(J))})}</p>`+B(th('jx.take'),()=>{jxTake();renderUI()},{k:'jxtake'})+'</div>';
  s+=`<p>${th('jx.on',{up:J.up,w:J.wait,a:J.aboard,s:Math.max(0,Math.round(JX_LIMIT-J.t))})}</p>`;if(J.salt)return s+`<p>${th('jx.salting')}</p></div>`;
  return s+B(th('jx.salt',{cr:nf(J.per*6)}),()=>{jxSalt();renderUI()},{k:'jxsalt'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jxHTML()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.jx;return fs(h)-(J&&J.st==='on'&&h===HL?J.aboard:0)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='jxcreek')return d2(e,s);const J=jxOf(),n=J?Math.min(8,J.up):0;drawMesh(MESH.tent,model(e.x+12,e.y,e.z+6,.6,0,0,1,1,1),[.75,.7,.55]);
  for(let i=0;i<n;i++){const a=i/8*TAU;drawMesh(MESH.soldier,model(e.x+Math.cos(a)*9,e.y,e.z+Math.sin(a)*9,a,0,0,1,1,1),[.55,.45,.3])}}}
