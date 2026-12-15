// ---------------------------------------------------------------- the hill marathon: a town runs a long race over the hills to the next town, and the race office hires a helicopter as medical cover. Shadow the pack, and when a runner goes down, land beside them before the window closes and fly them to the clinic at the finish
const xjOf=()=>CAR&&CAR.xj||null;
const XJ_RACE=900,XJ_WIN=120,XJ_R=20,XJ_TOWN=60,XJ_SEAT=2,XJ_N=3,XJ_OVER=600;
function xjMake(){const tw=towns();if(tw.length<2)return null;for(let k=0;k<60;k++){const A=pick(tw),B=pick(tw);if(!A||!B||A.id===B.id)continue;const d=Math.hypot(B.x-A.x,B.z-A.z);if(d<2000||d>4500)continue;
    const cas=[];for(let i=0;i<XJ_N;i++)cas.push({t0:rnd(120,800),st:'wait',x:0,z:0,ta:0});cas.sort((a,b)=>a.t0-b.t0);const own=SITE[B.id]&&SITE[B.id].own;
    return{town:A.id,fin:B.id,ax:A.x,az:A.z,bx:B.x,bz:B.z,own:FACS.includes(own)?own:null,st:'offer',t:0,cas,aboard:0,saved:0,late:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function xjStart(){if(xjOf())return null;const J=xjMake();if(!J)return null;CAR.xj=J;radio('ops','ops.xj_call',{town:siteName(J.town),fin:siteName(J.fin)});xjMarks();saveCareer();return J}
function xjTake(){const J=xjOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.xj_take',{town:siteName(J.town),fin:siteName(J.fin)});xjEnts();xjMarks();saveCareer();return'ok'}
function xjPack(J){const f=Math.min(1,J.t/XJ_RACE);return{x:J.ax+(J.bx-J.ax)*f,z:J.az+(J.bz-J.az)*f,f}}
function xjMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.xj2);const J=xjOf();if(!J)return;if(J.st!=='on'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.xj_start',xj2:1});return}
  G.marks.push({x:J.bx,z:J.bz,k:'mark.xj_finish',xj2:1});if(J.t<XJ_RACE){const P=xjPack(J);G.marks.push({x:P.x,z:P.z,k:'mark.xj_pack',xj2:1,xjp:1})}for(const c of J.cas)if(c.st==='down')G.marks.push({x:c.x,z:c.z,k:'mark.xj_down',xj2:1})}
function xjEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='xjpack'&&e.k!=='xjcas');const J=xjOf();if(!J||J.st!=='on')return;const P=xjPack(J);if(J.t<XJ_RACE)G.ents.push({k:'xjpack',x:P.x,y:terrH(P.x,P.z),z:P.z,ry:-Math.atan2(J.bz-J.az,J.bx-J.ax)});
  J.cas.forEach((c,i)=>{if(c.st==='down')G.ents.push({k:'xjcas',x:c.x,y:terrH(c.x,c.z),z:c.z,i})})}
function xjLoad(i){const J=xjOf(),c=J&&J.cas[i];if(!c||c.st!=='down'||J.aboard>=XJ_SEAT)return'no';c.st='aboard';J.aboard++;addXP(1);radio('pilot','pilot.xj_load',{n:J.aboard});xjEnts();xjMarks();saveCareer();return'ok'}
function xjDrop(){const J=xjOf();if(!J||!J.aboard)return'no';for(const c of J.cas)if(c.st==='aboard')c.st='saved';J.saved+=J.aboard;J.aboard=0;addXP(2);radio('pilot','pilot.xj_drop',{n:J.saved});xjCheck();if(xjOf()){xjMarks();saveCareer()}return'ok'}
function xjAction(h){const J=xjOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;
  if(J.aboard<XJ_SEAT)for(let i=0;i<J.cas.length;i++){const c=J.cas[i];if(c.st==='down'&&Math.hypot(h.x-c.x,h.z-c.z)<XJ_R)return{k:'act.xj_load',v:{},fn:()=>xjLoad(i)}}
  if(J.aboard&&Math.hypot(h.x-J.bx,h.z-J.bz)<XJ_TOWN)return{k:'act.xj_drop',v:{n:J.aboard},fn:()=>xjDrop()};return null}
function xjCheck(){const J=xjOf();if(!J)return;const open=J.cas.some(c=>c.st==='wait'||c.st==='down'||c.st==='aboard');if(J.t>=XJ_RACE&&(!open||J.t>=XJ_RACE+XJ_OVER))xjFinish()}
function xjFinish(){const J=xjOf();if(!J)return;let cr=J.per*2+Math.round(J.per*1.5*J.saved/10)*10;const clean=J.late===0&&J.saved===J.cas.length;if(clean)cr+=J.per*2;money(cr);if(J.saved)deed('mercy',1);if(J.own)addRep(J.own,J.late?-1:1,true);addXP(2+J.saved*2);
  radio('ops',clean?'ops.xj_clean':'ops.xj_some',{n:J.saved,d:J.cas.length-J.saved,cr:nf(cr)});logE('log.xj',{n:J.saved,cr:nf(cr)});xjEnd(clean?'clean':'some')}
function xjEnd(how){CAR.xjN=(CAR.xjN||0)+1;CAR.xjK=CAR.xjK||{clean:0,some:0};if(CAR.xjK[how]!=null)CAR.xjK[how]++;CAR.xj=null;if(G)G.ents=G.ents.filter(e=>e.k!=='xjpack'&&e.k!=='xjcas');xjMarks();saveCareer()}
function updMarathon(dt){const J=xjOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.xj2))xjMarks();if(J.t<XJ_RACE&&!G.ents.some(e=>e.k==='xjpack'))xjEnts();J.t+=dt;let ch=false;
  const P=xjPack(J);const pe=G.ents.find(e=>e.k==='xjpack');if(pe){if(J.t>=XJ_RACE)ch=true;else{pe.x=P.x;pe.z=P.z;pe.y=terrH(P.x,P.z)}}const pm=G.marks.find(k=>k.xjp);if(pm){pm.x=P.x;pm.z=P.z}
  for(const c of J.cas){if(c.st==='wait'&&J.t>=c.t0&&J.t<XJ_RACE){const a=Math.atan2(J.bz-J.az,J.bx-J.ax)+Math.PI/2,o=rnd(-40,40);c.x=P.x+Math.cos(a)*o;c.z=P.z+Math.sin(a)*o;c.st='down';c.ta=J.t;ch=true;radio('ops','ops.xj_down',{s:XJ_WIN})}
    else if(c.st==='wait'&&J.t>=XJ_RACE){c.st='fine';ch=true}
    else if(c.st==='down'&&J.t-c.ta>XJ_WIN){c.st='late';J.late++;ch=true;radio('ops','ops.xj_late')}}
  if(ch){xjEnts();xjMarks();saveCareer()}xjCheck();if(!xjOf())return;
  const h=HL;if(!h||h.kind!=='heli')return;let best=null;for(const c of J.cas)if(c.st==='down'&&(!best||c.ta<best.ta))best=c;
  if(best)G.prompt={k:'ui.xj_down',v:{s:Math.max(0,Math.ceil(XJ_WIN-(J.t-best.ta))),d:Math.round(Math.hypot(h.x-best.x,h.z-best.z))},age:0};
  else if(J.aboard)G.prompt={k:'ui.xj_clinic',v:{n:J.aboard},age:0}}
function xjDay(){const J=xjOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.xj=null;xjMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)xjStart()}
function xjHTML(){const J=xjOf();if(!J&&!CAR.xjN)return'';const K=CAR.xjK||{clean:0,some:0};let s=`<div class="item"><b>${th('xj.title')}</b>`+(CAR.xjN?` ${chip(th('xj.n',{a:K.clean,b:K.some}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('xj.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('xj.offer',{town:siteName(J.town),fin:siteName(J.fin),cr:nf(J.per*2)})}</p>`+B(th('xj.take'),()=>{xjTake();renderUI()},{k:'xjtake'})+'</div>';
  return s+`<p>${th('xj.on',{fin:siteName(J.fin),sv:J.saved,ab:J.aboard,m:Math.max(0,Math.ceil((XJ_RACE-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+xjHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='xjpack'){for(let i=0;i<7;i++){const ox=((i*37)%11)-5,oz=((i*53)%9)-4;drawMesh(MESH.soldier,model(e.x+ox,terrH(e.x+ox,e.z+oz),e.z+oz,e.ry,0,0,1),i%2?[.9,.3,.2]:[.2,.5,.9])}return}
  if(e.k==='xjcas'){drawMesh(MESH.soldier,model(e.x,e.y+.3,e.z,0,0,Math.PI/2,1),[.9,.8,.2]);drawMesh(MESH.ball,model(e.x,e.y+3+Math.sin(G.t*4)*.3,e.z,0,0,0,.6),[.9,.15,.1]);return}return d2(e,s)}}
