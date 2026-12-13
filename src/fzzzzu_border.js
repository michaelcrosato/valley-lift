// ---------------------------------------------------------------- border runs: somebody in a valley town needs to leave without passing a checkpoint. Pick them up and fly them out to a quiet spot near the edge of the map, past a line of watchtowers. A tower sees you if you fly high within its reach, and sees you sooner by day. Hug the ground, use the hills, and fly it at night if you can
const BR_TR=600,BR_LOW=40;
const brOf=()=>CAR&&CAR.br||null;
function brMake(){const tw=towns();if(!tw.length)return null;let D=null;for(let i=0;i<10&&!D;i++){const q=landSpot(0,0,4500);if(q&&!SITES.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<700))D=q}if(!D)return null;
  const far=tw.filter(s=>Math.hypot(s.x-D.x,s.z-D.z)>2500);const T=pick(far.length?far:tw);const f=pick(FACS.filter(x=>x!=='relief'&&FAC[x]));if(!f)return null;
  const n=Math.round(rnd(1,2)),towers=[],dx=D.x-T.x,dz=D.z-T.z,L=Math.hypot(dx,dz)||1,px=-dz/L,pz=dx/L,k=Math.round(rnd(3,4));
  for(let i=0;i<k;i++){const u=.45+i*(.45/k)+rnd(-.03,.03),o=rnd(-350,350);towers.push({x:T.x+dx*u+px*o,z:T.z+dz*u+pz*o})}
  return{town:T.id,x:D.x,z:D.z,f,n,towers,per:Math.round((300+CAR.pilot.lvl*25)/10)*10,st:'board',det:0,seen:0,due:CAR.day+1}}
function brTake(){const o=CAR.brOff;if(!o||brOf())return'no';o.due=CAR.day+3;CAR.br=o;CAR.brOff=null;if(G)G.brSp=0;radio('ops','ops.br_go',{town:siteName(o.town),count:o.n});brMarks();saveCareer();return'ok'}
function brMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.br2);const J=brOf();if(!J)return;if(J.st==='up')G.marks.push({x:J.x,z:J.z,k:'mark.br_drop',br2:1});for(const t of J.towers)G.marks.push({x:t.x,z:t.z,k:'mark.br_tower',br2:1})}
function brSpawn(){const J=brOf();if(!G)return;G.ents=G.ents.filter(e=>e.k!=='brtower');G.brSp=1;if(J)for(const t of J.towers)G.ents.push({k:'brtower',x:t.x,z:t.z,y:terrH(t.x,t.z)})}
function brBoard(h){const J=brOf();if(!J||J.st!=='board'||freeSeats(h)<J.n)return 0;J.st='up';radio('pilot','pilot.br_board',{count:J.n});brMarks();saveCareer();return J.n}
function brDrop(){const J=brOf();if(!J||J.st!=='up')return 0;CAR.br=null;const pay=Math.round(J.per*J.n*(J.seen?.5:1.3));money(pay);addXP(J.seen?10:40);if(!J.seen)deed('dare');CAR.brN=(CAR.brN||0)+1;
  radio('ops',J.seen?'ops.br_done_seen':'ops.br_done',{cr:nf(pay)});logE('log.br_done',{cr:nf(pay)});brMarks();brSpawn();saveCareer();return pay}
function brAction(h){const J=brOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(J.st==='board'&&atTown(h,J.town)&&freeSeats(h)>=J.n)return{k:'act.br_board',v:{count:J.n},fn:()=>brBoard(h)};
  if(J.st==='up'&&Math.hypot(J.x-h.x,J.z-h.z)<120)return{k:'act.br_drop',v:{count:J.n},fn:()=>brDrop()};return null}
function brRate(J,h){const agl=h.y-terrH(h.x,h.z);if(agl<BR_LOW)return 0;let r=0;for(const t of J.towers){const d=Math.hypot(t.x-h.x,t.z-h.z);if(d<BR_TR)r+=(1-d/BR_TR)*60}return r*(1-.6*nightK())*(agl>200?1.3:1)}
function updBorder(dt){const J=brOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.br2))brMarks();if(!G.brSp)brSpawn();if(J.st!=='up')return;const h=HL;if(!h||h.kind!=='heli'||!h.alive||h.onGround)return;
  const r=brRate(J,h);if(r>0){J.det=Math.min(100,J.det+r*dt);if(!J.seen)G.prompt={k:'ui.br_det',v:{n:Math.round(J.det)},age:0}}else J.det=Math.max(0,J.det-dt*8);
  if(J.det>=100&&!J.seen){J.seen=1;addRep(J.f,-2,true);radio('ops','ops.br_seen',{fac:facName(J.f)});saveCareer()}}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.br;return fs(h)-(J&&J.st==='up'?J.n:0)}}
function brDay(){const J=brOf();if(J){if(CAR.day>=J.due){CAR.br=null;radio('ops','ops.br_late');brMarks();brSpawn();saveCareer()}return}
  if(CAR.brOff&&CAR.day>CAR.brOff.due)CAR.brOff=null;if(!CAR.brOff&&CAR.day>5&&Math.random()<.05)CAR.brOff=brMake()}
function brHTML(){const J=brOf(),o=CAR.brOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('br.title')}</b>`+(CAR.brN?` ${chip(th('br.n',{count:CAR.brN}),'#b8f0a0')}`:'');const how=`<p class="small">${th('br.how',{n:BR_LOW})}</p>`;
  if(J)s+=`<p>${th(J.st==='board'?'br.board':J.seen?'br.up_seen':'br.up',{town:siteName(J.town),count:J.n,fac:facName(J.f)})}</p>`+how;
  else s+=`<p>${th('br.offer',{town:siteName(o.town),count:o.n,cr:nf(o.per),fac:facName(o.f)})}</p>`+how+B(th('br.take'),()=>{brTake();renderUI()},{k:'brtk',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+brHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='brtower')return d2(e,s);for(let i=0;i<4;i++)drawMesh(MESH.pole,model(e.x+(i%2?2:-2),e.y,e.z+(i<2?2:-2),0,0,0,.3,1.4,.3),[.4,.36,.3]);
  drawMesh(MESH.crate,model(e.x,e.y+13,e.z,0,0,0,3.4,2.2,3.4),[.42,.38,.32]);drawMesh(MESH.crate,model(e.x,e.y+15.3,e.z,0,0,0,4,.3,4),[.3,.28,.25])}}
