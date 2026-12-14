// ---------------------------------------------------------------- pipeline survey: the mining company's slurry pipeline runs across the valley and it's leaking somewhere. Fly the line low and slow to find the leaks, then report. The company would rather you said the line is clean, and pays for that too
const ppOf=()=>CAR&&CAR.pp||null;
const PP_SEE=40,PP_LOW=40,PP_SLOW=25,PP_LIMIT=900;
function ppMake(){const tw=towns();for(let k=0;k<40;k++){const T=pick(tw);if(!T)continue;const a=rnd(0,TAU),L=rnd(1800,3000),x0=T.x+Math.cos(a)*400,z0=T.z+Math.sin(a)*400,x1=x0+Math.cos(a)*L,z1=z0+Math.sin(a)*L;
    if(Math.abs(x1)>MAPR*.9||Math.abs(z1)>MAPR*.9)continue;const n=4+Math.floor(Math.random()*3),leaks=[];for(let i=0;i<n;i++){const f=rnd(.08,.95),o=rnd(-12,12);leaks.push({x:x0+(x1-x0)*f-Math.sin(a)*o,z:z0+(z1-z0)*f+Math.cos(a)*o,seen:0})}
    return{town:T.id,x0,z0,x1,z1,leaks,st:'offer',t:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function ppStart(){if(ppOf())return null;const J=ppMake();if(!J)return null;CAR.pp=J;radio('ops','ops.pp_call',{town:siteName(J.town)});ppMarks();saveCareer();return J}
function ppTake(){const J=ppOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.pp_take',{s:PP_LIMIT});ppEnts();ppMarks();saveCareer();return'ok'}
function ppMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.pp2);const J=ppOf();if(!J)return;if(J.st==='offer'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.pp_co',pp2:1});return}
  G.marks.push({x:J.x0,z:J.z0,k:'mark.pp_a',pp2:1});G.marks.push({x:J.x1,z:J.z1,k:'mark.pp_b',pp2:1});J.leaks.forEach(l=>{if(l.seen)G.marks.push({x:l.x,z:l.z,k:'mark.pp_leak',pp2:1})});
  const T=SITE[J.town];if(T&&ppSeen(J))G.marks.push({x:T.x,z:T.z,k:'mark.pp_co',pp2:1})}
function ppEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='pppipe'&&e.k!=='ppleak');const J=ppOf();if(!J||J.st!=='on')return;
  const L=Math.hypot(J.x1-J.x0,J.z1-J.z0),n=Math.ceil(L/60);for(let i=0;i<n;i++){const f=(i+.5)/n,x=J.x0+(J.x1-J.x0)*f,z=J.z0+(J.z1-J.z0)*f;G.ents.push({k:'pppipe',x,z,y:terrH(x,z),a:Math.atan2(J.z1-J.z0,J.x1-J.x0),len:L/n})}
  J.leaks.forEach((l,i)=>{if(l.seen)G.ents.push({k:'ppleak',i,x:l.x,z:l.z,y:terrH(l.x,l.z)})})}
const ppSeen=J=>J.leaks.filter(l=>l.seen).length;
function ppReport(how){const J=ppOf();if(!J||J.st!=='on')return'no';const n=ppSeen(J),per=J.per;
  if(how==='clean'){money(per*4);deed('greed',1);addRep('corv',2,true);const leak=Math.random()<.3;if(leak){addRep('front',-3,true);radio('ops','ops.pp_clean_out',{cr:nf(per*4)})}else radio('ops','ops.pp_clean',{cr:nf(per*4)});logE('log.pp_clean',{cr:nf(per*4)})}
  else{const cr=per+per*n;money(cr);addRep('front',1+Math.floor(n/2),true);deed('honor',1);addXP(10+n*5);radio('ops','ops.pp_honest',{count:n,cr:nf(cr)});logE('log.pp_honest',{count:n,cr:nf(cr)})}
  ppEnd(how);return'ok'}
function ppEnd(how){const J=ppOf();if(!J)return;if(how==='late')radio('ops','ops.pp_late');CAR.ppN=(CAR.ppN||0)+1;CAR.ppK=CAR.ppK||{honest:0,clean:0};if(how==='honest'||how==='clean')CAR.ppK[how]++;
  CAR.pp=null;if(G)G.ents=G.ents.filter(e=>e.k!=='pppipe'&&e.k!=='ppleak');ppMarks();saveCareer()}
function ppAction(h){const J=ppOf();if(!J||J.st!=='on'||!ppSeen(J)||!h||h.kind!=='heli'||!h.onGround||!landedOK(h)||!atTown(h,J.town))return null;return{k:'act.pp_report',v:{count:ppSeen(J)},fn:()=>ppReport('honest')}}
function updPipe(dt){const J=ppOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='pppipe'))ppEnts();if(!G.marks.some(k=>k.pp2))ppMarks();J.t+=dt;if(J.t>=PP_LIMIT){ppEnd('late');return}
  const h=HL;if(!h||h.kind!=='heli'||h.onGround)return;const agl=h.y-terrH(h.x,h.z),sp=Math.hypot(h.vx,h.vz);
  for(const l of J.leaks){if(l.seen)continue;const d=Math.hypot(h.x-l.x,h.z-l.z);if(d>=PP_SEE)continue;if(agl>PP_LOW||sp>PP_SLOW){G.prompt={k:'ui.pp_slow',age:0};continue}
    l.seen=1;radio('pilot','pilot.pp_leak',{n:ppSeen(J),m:J.leaks.length});ppEnts();ppMarks();saveCareer()}
  if(Math.random()<dt*2){for(const l of J.leaks)if(l.seen)emit(l.x+rnd(-2,2),terrH(l.x,l.z)+.5,l.z+rnd(-2,2),rnd(-.5,.5),rnd(1,2),rnd(-.5,.5),2,.8,2,.55,.5,.4,.3,2,.1)}}
function ppDay(){const J=ppOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.pp=null;ppMarks();saveCareer()}return}if(CAR.day>7&&Math.random()<.04)ppStart()}
function ppHTML(){const J=ppOf();if(!J&&!CAR.ppN)return'';const K=CAR.ppK||{honest:0,clean:0};let s=`<div class="item"><b>${th('pp.title')}</b>`+(CAR.ppN?` ${chip(th('pp.n',{a:K.honest,b:K.clean}),'#d8c8a0')}`:'');
  if(!J)return s+`<p>${th('pp.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('pp.offer',{town:siteName(J.town),cr:nf(J.per)})}</p>`+B(th('pp.take'),()=>{ppTake();renderUI()},{k:'pptake'})+'</div>';
  const n=ppSeen(J);return s+`<p>${th('pp.on',{count:n,s:Math.max(0,Math.round(PP_LIMIT-J.t)),town:siteName(J.town)})}</p>`+(n?B(th('pp.clean',{cr:nf(J.per*4)}),()=>{ppReport('clean');renderUI()},{k:'ppclean'}):'')+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+ppHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='pppipe'){drawMesh(MESH.crate,model(e.x,e.y,e.z,-e.a,0,0,(e.len||60)/1.2,.5,.5),[.45,.42,.38]);return}
  if(e.k!=='ppleak')return d2(e,s);drawMesh(MESH.drum||MESH.crate,model(e.x,e.y,e.z,0,0,0,1.4,.2,1.4),[.5,.45,.35])}}
