// ---------------------------------------------------------------- the peace talks: two outfits have agreed to meet at a clearing in the hills, each sending one envoy, and both want the same neutral pilot to fly them in. The envoys hate each other: put them in the cabin together and the talks are over before they start. Both must be at the table before the hour
const jgOf=()=>CAR&&CAR.jg||null;
const JG_TOWN=60,JG_SITE=40,JG_LIMIT=900;
function jgMake(){const tw=towns().filter(t=>SITE[t.id]&&FACS.includes(SITE[t.id].own));for(let k=0;k<60;k++){const A=pick(tw);if(!A)continue;const fa=SITE[A.id].own,bs=tw.filter(t=>SITE[t.id].own!==fa&&Math.hypot(t.x-A.x,t.z-A.z)>1500&&Math.hypot(t.x-A.x,t.z-A.z)<7000);if(!bs.length)continue;const B=pick(bs),fb=SITE[B.id].own;
    for(let j=0;j<30;j++){const a=Math.random()*TAU,r=rnd(800,1800),x=(A.x+B.x)/2+Math.cos(a)*r,z=(A.z+B.z)/2+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85||terrH(x,z)<WATER+5)continue;
      return{x,z,st:'offer',t:0,env:[{town:A.id,f:fa,s:'wait'},{town:B.id,f:fb,s:'wait'}],per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}}return null}
function jgStart(){if(jgOf())return null;const J=jgMake();if(!J)return null;CAR.jg=J;radio('ops','ops.jg_call',{a:facName(J.env[0].f),b:facName(J.env[1].f)});jgMarks();saveCareer();return J}
function jgTake(){const J=jgOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.jg_take',{a:siteName(J.env[0].town),b:siteName(J.env[1].town)});jgEnts();jgMarks();saveCareer();return'ok'}
function jgMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jg2);const J=jgOf();if(!J)return;for(const e of J.env){const T=SITE[e.town];if(e.s==='wait'&&T)G.marks.push({x:T.x,z:T.z,k:'mark.jg_envoy',jg2:1})}if(J.st==='on')G.marks.push({x:J.x,z:J.z,k:'mark.jg_table',jg2:1})}
function jgEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='jgtent'&&e.k!=='jgenv');const J=jgOf();if(!J||J.st!=='on')return;G.ents.push({k:'jgtent',x:J.x,y:terrH(J.x,J.z),z:J.z});
  J.env.forEach((e,i)=>{if(e.s==='wait'){const T=SITE[e.town];if(T)G.ents.push({k:'jgenv',x:T.x+8,y:terrH(T.x+8,T.z),z:T.z,i})}else if(e.s==='in')G.ents.push({k:'jgenv',x:J.x+(i?4:-4),y:terrH(J.x,J.z),z:J.z+6,i})})}
function jgBoard(h,i){const J=jgOf();if(!J)return'no';const e=J.env[i];if(!e||e.s!=='wait')return'no';if(freeSeats(h)<1)return'seats';const o=J.env[1-i];e.s='aboard';if(o.s==='aboard'){jgFinish('brawl');return'ok'}
  radio('pilot','pilot.jg_board',{f:facName(e.f)});jgEnts();jgMarks();saveCareer();return'ok'}
function jgAction(h){const J=jgOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;for(let i=0;i<2;i++){const e=J.env[i],T=SITE[e.town];if(e.s==='wait'&&T&&Math.hypot(h.x-T.x,h.z-T.z)<JG_TOWN)return{k:'act.jg_board',v:{f:facName(e.f)},fn:()=>jgBoard(h,i)}}return null}
function jgFinish(how){const J=jgOf();if(!J)return;const [a,b]=J.env;let cr=0;if(how==='truce'){cr=J.per*4;addRep(a.f,2,true);addRep(b.f,2,true);deed('honor',2);addXP(6)}
  else if(how==='half'){cr=J.per;const d=a.s==='in'?a:b,n=d===a?b:a;addRep(d.f,1,true);addRep(n.f,-1,true);addXP(2)}
  else if(how==='brawl'){addRep(a.f,-2,true);addRep(b.f,-2,true);addXP(1)}else addXP(1);if(cr)money(cr);
  radio('ops','ops.jg_'+how,{cr:nf(cr),a:facName(a.f),b:facName(b.f)});logE('log.jg',{cr:nf(cr)});CAR.jgN=(CAR.jgN||0)+1;CAR.jgK=CAR.jgK||{truce:0,half:0,brawl:0,failed:0};if(CAR.jgK[how]!=null)CAR.jgK[how]++;CAR.jg=null;if(G)G.ents=G.ents.filter(e=>e.k!=='jgtent'&&e.k!=='jgenv');jgMarks();saveCareer()}
function updTalks(dt){const J=jgOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.jg2))jgMarks();if(!G.ents.some(e=>e.k==='jgtent'))jgEnts();J.t+=dt;
  if(J.t>JG_LIMIT){const n=J.env.filter(e=>e.s==='in').length;jgFinish(n===2?'truce':n===1?'half':'failed');return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const ab=J.env.find(e=>e.s==='aboard'),d=Math.hypot(h.x-J.x,h.z-J.z);
  if(ab&&d<JG_SITE&&landedOK(h)){ab.s='in';radio('pilot','pilot.jg_in',{f:facName(ab.f)});if(J.env.every(e=>e.s==='in')){jgFinish('truce');return}jgEnts();jgMarks();saveCareer();return}
  if(ab)G.prompt={k:'ui.jg_fly',v:{f:facName(ab.f),d:Math.round(d),s:Math.max(0,Math.round(JG_LIMIT-J.t))},age:0}}
function jgDay(){const J=jgOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.jg=null;jgMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)jgStart()}
function jgHTML(){const J=jgOf();if(!J&&!CAR.jgN)return'';const K=CAR.jgK||{truce:0,half:0,brawl:0,failed:0};let s=`<div class="item"><b>${th('jg.title')}</b>`+(CAR.jgN?` ${chip(th('jg.n',{a:K.truce,b:CAR.jgN-K.truce}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('jg.none')}</p></div>`;const [a,b]=J.env;if(J.st==='offer')return s+`<p>${th('jg.offer',{a:facName(a.f),b:facName(b.f),cr:nf(J.per*4)})}</p>`+B(th('jg.take'),()=>{jgTake();renderUI()},{k:'jgtake'})+'</div>';
  return s+`<p>${th('jg.on',{a:siteName(a.town),b:siteName(b.town),n:J.env.filter(e=>e.s==='in').length})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jgHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='jgtent'){drawMesh(MESH.tent,model(e.x,e.y,e.z,0,0,0,1.6),[.92,.9,.82]);return}if(e.k==='jgenv'){drawMesh(MESH.soldier,model(e.x,e.y,e.z,0,0,0,1),e.i?[.3,.35,.6]:[.6,.3,.25]);return}return d2(e,s)}}
