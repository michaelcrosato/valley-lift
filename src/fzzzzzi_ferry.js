// ---------------------------------------------------------------- bridge out: a river bridge near a town has washed out, and people are stuck on both banks until the crews rebuild it. Shuttle them across for a fare. The old boatman, who'd otherwise row them across at three times the price, will pay you to stay away
const xfOf=()=>CAR&&CAR.xf||null;
const XF_DUR=600,XF_GROW=20,XF_MAXQ=12,XF_NEAR=45;
function xfBank(x,z,side){for(let off=140;off<=360;off+=20){const px=x+side*off;if(terrH(px,z)>WATER+2&&terrH(px+side*15,z)>WATER+2)return{x:px,z}}return null}
function xfMake(){const tw=towns();for(let k=0;k<30;k++){const T=pick(tw);if(!T)return null;const z=T.z+rnd(-600,600),rx=riverX(z);if(Math.abs(rx-T.x)>1600||Math.abs(z)>MAPR-500)continue;
    const A=xfBank(rx,z,-1),Bk=xfBank(rx,z,1);if(!A||!Bk)continue;const per=Math.round((50+CAR.pilot.lvl*4)/10)*10;
    return{town:T.id,ax:A.x,az:A.z,bx:Bk.x,bz:Bk.z,rx,rz:z,qa:3,qb:3,t:0,g:0,per,fare:Math.max(5,Math.round(per*.4)),n:0,aboard:0,from:'',bribe:0,st:'run'}}return null}
function xfStart(){if(xfOf())return null;const J=xfMake();if(!J)return null;CAR.xf=J;radio('ops','ops.xf_call',{town:siteName(J.town),cr:nf(J.fare)});xfMarks();if(G)G.xfSp=0;saveCareer();return J}
function xfMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.xf2);const J=xfOf();if(!J||J.bribe)return;G.marks.push({x:J.ax,z:J.az,k:'mark.xf',xf2:1},{x:J.bx,z:J.bz,k:'mark.xf',xf2:1})}
function xfSpawn(){if(!G)return;G.xfSp=1;G.ents=G.ents.filter(e=>e.k!=='xfbank');const J=xfOf();if(J){G.ents.push({k:'xfbank',x:J.ax,z:J.az,y:terrH(J.ax,J.az),s:'a'},{k:'xfbank',x:J.bx,z:J.bz,y:terrH(J.bx,J.bz),s:'b'})}}
function xfSide(h){const J=xfOf();if(!J||!h)return'';if(Math.hypot(h.x-J.ax,h.z-J.az)<XF_NEAR)return'a';if(Math.hypot(h.x-J.bx,h.z-J.bz)<XF_NEAR)return'b';return''}
function xfSwap(h){const J=xfOf();if(!J||J.st!=='run'||J.bribe)return'no';const sd=xfSide(h);if(!sd)return'far';let cr=0,off=0;
  if(J.aboard&&J.from!==sd){off=J.aboard;cr=off*J.fare;money(cr);J.n+=off;J.aboard=0;J.from=''}
  const q=sd==='a'?'qa':'qb',seats=h?Math.max(0,freeSeats(h)):4,on=Math.min(J[q],seats);let b=0;if(on&&!J.aboard){b=on;J.aboard=on;J.from=sd;J[q]-=on}
  if(off)radio('pilot','pilot.xf_off',{count:off,cr:nf(cr)});if(b)radio('pilot','pilot.xf_on',{count:b});saveCareer();return off||b?'ok':'none'}
function xfTake(){const J=xfOf();if(!J||J.st!=='run'||J.bribe||J.t<60)return'no';J.bribe=1;const cr=J.per*4;money(cr);deed('greed',1);if(J.aboard){J.aboard=0;J.from=''}radio('pilot','pilot.xf_bribe',{cr:nf(cr)});logE('log.xf_bribe',{cr:nf(cr)});xfMarks();saveCareer();return'ok'}
function xfEnd(){const J=xfOf();if(!J)return;const T=SITE[J.town];if(J.bribe){if(Math.random()<.4&&T&&T.own&&FAC[T.own]){addRep(T.own,-2,true);radio('ops','ops.xf_found_out',{town:siteName(J.town)})}else radio('ops','ops.xf_open',{town:siteName(J.town)})}
  else{if(J.n>=10&&T&&T.own&&FAC[T.own])addRep(T.own,2,true);if(J.n)addXP(Math.min(60,J.n*3));radio('ops','ops.xf_done',{town:siteName(J.town),count:J.n});if(J.n)logE('log.xf',{count:J.n,town:siteName(J.town)})}
  CAR.xfN=(CAR.xfN||0)+1;CAR.xfP=(CAR.xfP||0)+J.n;CAR.xf=null;if(G)G.ents=G.ents.filter(e=>e.k!=='xfbank');xfMarks();saveCareer()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.xf;return fs(h)-(J&&J.aboard||0)}}
function xfAction(h){const J=xfOf();if(!J||J.bribe||J.st!=='run'||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;const sd=xfSide(h);if(!sd)return null;
  const off=J.aboard&&J.from!==sd?J.aboard:0,q=sd==='a'?J.qa:J.qb,on=(!J.aboard||off)?Math.min(q,Math.max(0,freeSeats(h)+off)):0;if(!off&&!on)return null;
  return{k:off&&on?'act.xf_swap':off?'act.xf_off':'act.xf_on',v:{off,on,count:off||on},fn:()=>xfSwap(h)}}
function updFerry(dt){const J=xfOf();if(!J||!G||state!=='play')return;if(!G.xfSp)xfSpawn();if(!J.bribe&&!G.marks.some(k=>k.xf2))xfMarks();J.t+=dt;J.g+=dt;
  if(J.g>=XF_GROW){J.g=0;if(Math.random()<.5)J.qa=Math.min(XF_MAXQ,J.qa+1);else J.qb=Math.min(XF_MAXQ,J.qb+1)}if(J.t>=XF_DUR)xfEnd()}
function xfDay(){if(xfOf())return;const se=seasonOf&&seasonOf();if(CAR.day>5&&Math.random()<(se==='spring'?.06:.03))xfStart()}
function xfHTML(){const J=xfOf();if(!J&&!CAR.xfN)return'';let s=`<div class="item"><b>${th('xf.title')}</b>`+(CAR.xfP?` ${chip(th('xf.n',{count:CAR.xfP}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('xf.none')}</p></div>`;if(J.bribe)return s+`<p>${th('xf.bribed',{s:Math.max(0,Math.round(XF_DUR-J.t))})}</p></div>`;
  s+=`<p>${th('xf.run',{town:siteName(J.town),a:J.qa,b:J.qb,cr:nf(J.fare),s:Math.max(0,Math.round(XF_DUR-J.t))})}</p>`;if(J.aboard)s+=`<p>${th('xf.aboard',{count:J.aboard})}</p>`;s+=`<p>${th('xf.carried',{count:J.n})}</p>`;
  if(J.t>=60)s+=`<p>${th('xf.offer',{cr:nf(J.per*4)})}</p>`+B(th('xf.take',{cr:nf(J.per*4)}),()=>{xfTake();renderUI()},{k:'xftake'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+xfHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='xfbank')return d2(e,s);const J=xfOf();const q=J?Math.min(8,e.s==='a'?J.qa:J.qb):0;drawMesh(MESH.pad,model(e.x,e.y+.1,e.z,0,0,0,2.2,.05,2.2),[.5,.45,.3]);
  for(let i=0;i<q;i++)drawMesh(MESH.soldier,model(e.x+18+(i%4)*2.2,e.y,e.z-4+(i>>2)*2.6,0,0,0,1),[.6+(i%3)*.1,.55,.5])}}
