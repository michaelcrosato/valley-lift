// ---------------------------------------------------------------- hay drops: after a winter storm the outlying ranches are snowed in and their cattle can't reach feed. Load bales into the cabin (each takes a seat), fly out low and slow and kick them out over each stead. Too high and a bale bursts in the snow; leave a stead too long and the herd starts to die
const HY_LO=35,HY_SAFE=20,HY_DAYS=3;
const hyOf=()=>CAR&&CAR.hy||null;
function hyMake(){const T=towns().filter(s=>!(FAC[s.own]&&hostileTo(s.own)));const s=pick(T);if(!s)return null;const st=[];const n=Math.random()<.5?2:3;
  for(let i=0;i<n*6&&st.length<n;i++){const p=landSpot(s.x,s.z,rnd(700,1400));if(!p)continue;if(st.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<300))continue;st.push({x:p.x,z:p.z,need:4+(Math.random()*3|0),got:0,lost:0,herd:20+(Math.random()*20|0)})}
  if(!st.length)return null;return{site:s.id,st,per:Math.round((70+CAR.pilot.lvl*5)/10)*10,due:CAR.day+1,carry:0,burst:0}}
function hyTake(){const o=CAR.hyOff;if(!o||hyOf())return'no';o.due=CAR.day+HY_DAYS;CAR.hy=o;CAR.hyOff=null;radio('ops','ops.hy_go',{place:siteName(o.site),count:o.st.length});hyEnts();hyMarks();saveCareer();return'ok'}
function hyMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.hy2);const J=hyOf();if(!J)return;J.st.forEach(q=>{if(q.got<q.need)G.marks.push({x:q.x,z:q.z,k:'mark.hy_stead',hy2:1})})}
function hyEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='hystead');const J=hyOf();if(!J)return;J.st.forEach((q,i)=>G.ents.push({k:'hystead',i,x:q.x,z:q.z,y:terrH(q.x,q.z)}))}
function hyLoad(h){const J=hyOf();if(!J)return 0;const left=J.st.reduce((a,q)=>a+Math.max(0,q.need-q.got),0)-J.carry;const n=Math.max(0,Math.min(freeSeats(h),left));if(!n)return 0;J.carry+=n;radio('pilot','pilot.hy_loaded',{count:J.carry});saveCareer();return n}
function hyDrop(h,q){const J=hyOf();if(!J||!J.carry)return'none';J.carry--;const agl=h.y-terrH(h.x,h.z);const y=terrH(q.x,q.z)+1;
  if(agl>HY_SAFE&&Math.random()<(agl-HY_SAFE)/(HY_LO-HY_SAFE)*.6+.15){J.burst++;for(let i=0;i<10;i++)emit(h.x+rnd(-3,3),y+rnd(0,2),h.z+rnd(-3,3),rnd(-4,4),rnd(1,4),rnd(-4,4),.9,.5,1.4,.85,.75,.35,.7,2,.5);radio('pilot','pilot.hy_burst');saveCareer();return'burst'}
  q.got++;for(let i=0;i<5;i++)emit(h.x+rnd(-2,2),y+rnd(0,1),h.z+rnd(-2,2),rnd(-2,2),rnd(1,2),rnd(-2,2),.8,.4,1,.95,.97,1,.5,2,.5);
  if(q.got>=q.need){radio('pilot','pilot.hy_stead_done');hyMarks()}if(J.st.every(s=>s.got>=s.need))hyEnd();else saveCareer();return'ok'}
function hyEnd(){const J=hyOf();if(!J)return 0;CAR.hy=null;const s=SITE[J.site];const got=J.st.reduce((a,q)=>a+Math.min(q.got,q.need),0),all=J.st.every(q=>q.got>=q.need),lost=J.st.reduce((a,q)=>a+q.lost,0);
  let pay=got*J.per+(all?J.st.length*60:0);if(pay){money(pay);addXP(5+got)}if(s&&FAC[s.own])addRep(s.own,all&&!lost?1:got?0:-1,true);if(all&&!lost)deed('mercy');CAR.hyN=(CAR.hyN||0)+(got?1:0);
  radio('ops',pay?'ops.hy_paid':'ops.hy_none',{cr:nf(pay),count:lost});logE('log.hy_done',{place:siteName(J.site),cr:nf(pay),count:lost});if(G)G.ents=G.ents.filter(e=>e.k!=='hystead');hyMarks();saveCareer();return pay}
function hyAction(h){const J=hyOf();if(!J||!h||h.kind!=='heli')return null;
  if(h.onGround&&landedOK(h)&&(where()==='base'||towns().some(s=>atTown(h,s.id)))){const left=J.st.reduce((a,q)=>a+Math.max(0,q.need-q.got),0)-J.carry;if(left>0)return{k:'act.hy_load',v:{count:Math.min(left,Math.max(0,freeSeats(h)))},fn:()=>{if(!hyLoad(h))G.prompt={k:'ui.tour_seats',age:0}}}}
  if(h.onGround||!J.carry)return null;const q=J.st.find(s=>s.got<s.need&&Math.hypot(s.x-h.x,s.z-h.z)<40);if(!q)return null;
  const agl=h.y-terrH(h.x,h.z),sp=Math.hypot(h.vx,h.vz);if(agl>HY_LO||sp>12){G.prompt={k:'ui.hy_low',v:{m:HY_LO},age:0};return null}
  return{k:'act.hy_drop',v:{count:J.carry},fn:()=>hyDrop(h,q)}}
function updHay(dt){const J=hyOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.hy2)&&J.st.some(q=>q.got<q.need))hyMarks();if(!G.ents.some(e=>e.k==='hystead'))hyEnts()}
function hyDay(){const J=hyOf();if(J){J.st.forEach(q=>{if(q.got<q.need){const d=Math.min(q.herd-q.lost,1+(Math.random()*3|0));q.lost+=d}});if(J.st.some(q=>q.got<q.need))radio('ops','ops.hy_dying',{place:siteName(J.site)});if(CAR.day>=J.due)hyEnd();return}
  if(CAR.hyOff&&CAR.day>CAR.hyOff.due)CAR.hyOff=null;if(!CAR.hyOff&&CAR.day>2&&seasonOf()==='winter'&&Math.random()<(wevOn('storm')?.3:.08))CAR.hyOff=hyMake()}
function hyHTML(){const J=hyOf(),o=CAR.hyOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('hy.title')}</b>`+(CAR.hyN?` ${chip(th('hy.n',{count:CAR.hyN}),'#f0e6b0')}`:'');
  if(J){const left=J.st.reduce((a,q)=>a+Math.max(0,q.need-q.got),0),lost=J.st.reduce((a,q)=>a+q.lost,0);s+=`<p>${th('hy.on',{place:siteName(J.site),count:left})}</p><p>${th('hy.carry',{count:J.carry})}</p>`+(lost?`<p>${th('hy.lost',{count:lost})}</p>`:'')+`<p class="small">${th('hy.how',{m:HY_SAFE})}</p>`}
  else s+=`<p>${th('hy.offer',{place:siteName(o.site),count:o.st.length,cr:nf(o.per)})}</p><p class="small">${th('hy.how',{m:HY_SAFE})}</p>`+B(th('hy.take'),()=>{hyTake();renderUI()},{k:'hyt',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+hyHTML()}
{const fs=freeSeats;freeSeats=function(h){return fs(h)-((CAR&&CAR.hy&&CAR.hy.carry)||0)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='hystead')return d2(e,s);const J=hyOf(),q=J&&J.st[e.i],fed=q&&q.got>=q.need;
  drawMesh(MESH.crate,model(e.x-14,e.y,e.z,0,0,0,7,3,6),[.5,.28,.2]);drawMesh(MESH.crate,model(e.x-14,e.y+3.3,e.z,0,0,0,7.4,.4,6.4),[.95,.96,1]);
  for(let i=0;i<5;i++){const a=i*1.3,r=6+i;drawMesh(MESH.crate,model(e.x+Math.cos(a)*r,e.y,e.z+Math.sin(a)*r,a,0,0,.9,.9,1.8),fed?[.4,.25,.15]:[.3,.22,.18])}
  if(q)for(let i=0;i<Math.min(q.got,8);i++)drawMesh(MESH.crate,model(e.x+(i%4)*1.6-2,e.y,e.z-4-(i>>2)*1.6,0,0,0,1.2,.9,1.2),[.85,.75,.35])}}
