// ---------------------------------------------------------------- fever outbreaks: a town goes down with fever and the relief people need vaccine flown in from your cold store. The cooler boxes warm in the cabin, so the run is a climb into cold air and a fast descent. Families beg to be flown out, and they pay well, but they may carry the fever with them
const OU_FLEE=2,OU_DAYS=6;
const ouOf=()=>CAR&&CAR.ou||null;
function ouMake(){const B=SITE.base;const T=towns().filter(s=>!(FAC[s.own]&&hostileTo(s.own))).sort((p,q)=>Math.hypot(q.x-B.x,q.z-B.z)-Math.hypot(p.x-B.x,p.z-B.z));if(!T.length)return null;
  const s=pick(T.slice(0,Math.max(1,Math.ceil(T.length/2))));return{site:s.id,need:4+(Math.random()*3|0),got:0,carry:0,warm:0,spoil:0,sick:20+(Math.random()*16|0),per:Math.round((90+CAR.pilot.lvl*6)/10)*10,due:CAR.day+1,flee:null,fleeN:0,w50:0,w80:0}}
function ouTake(){const o=CAR.ouOff;if(!o||ouOf())return'no';o.due=CAR.day+OU_DAYS;CAR.ou=o;CAR.ouOff=null;radio('ops','ops.ou_go',{place:siteName(o.site)});ouMarks();ouEnts();saveCareer();return'ok'}
function ouMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ou2);const J=ouOf();if(!J)return;const s=SITE[J.site];if(s)G.marks.push({x:s.x,z:s.z,k:'mark.ou_town',ou2:1})}
function ouEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='outent');const J=ouOf();if(!J)return;const s=SITE[J.site];if(!s)return;const x=s.x+60,z=s.z+40;G.ents.push({k:'outent',x,z,y:terrH(x,z)})}
function ouLoad(h){const J=ouOf();if(!J||where()!=='base')return 0;const left=J.need-J.got-J.carry;const n=Math.max(0,Math.min(freeSeats(h),left));if(!n)return 0;
  J.warm=J.carry?J.warm*J.carry/(J.carry+n):0;J.carry+=n;J.w50=J.warm>=50?1:0;J.w80=J.warm>=80?1:0;radio('pilot','pilot.ou_loaded',{count:J.carry});saveCareer();return n}
function ouGive(h){const J=ouOf();if(!J||!J.carry)return 0;const n=J.carry,fresh=J.warm<40;const pay=Math.round(n*J.per*(fresh?1:.7));J.carry=0;J.warm=0;J.got+=n;J.sick=Math.max(0,J.sick-15*n);money(pay);addXP(2*n);
  radio('ops','ops.ou_given',{count:n,cr:nf(pay)});if(J.got>=J.need)ouEnd(true);else saveCareer();return pay}
function ouEnd(ok){const J=ouOf();if(!J)return 0;CAR.ou=null;const s=SITE[J.site];let pay=0;
  if(ok){pay=J.need*30+(J.spoil?0:150);money(pay);addXP(10);addRep('relief',2,true);if(s&&FAC[s.own])addRep(s.own,1,true);if(!J.fleeN)deed('mercy');CAR.ouN=(CAR.ouN||0)+1;radio('ops','ops.ou_paid',{place:siteName(J.site),cr:nf(pay)})}
  else{if(s&&FAC[s.own])addRep(s.own,-1,true);radio('ops',J.sick>=100?'ops.ou_lost':'ops.ou_late',{place:siteName(J.site)})}
  logE('log.ou_done',{place:siteName(J.site),cr:nf(pay)});if(G){G.ents=G.ents.filter(e=>e.k!=='outent')}ouMarks();saveCareer();return pay}
function ouFleeTake(h){const J=ouOf();if(!J||J.flee||freeSeats(h)<OU_FLEE)return'no';J.flee={pay:Math.round(J.per*3/10)*10,from:J.site};saveCareer();return'ok'}
function ouFleeDrop(h,s){const J=ouOf(),F=J&&J.flee;if(!F)return'no';J.flee=null;J.fleeN++;money(F.pay);radio('ops','ops.ou_flee_paid',{place:siteName(s.id),cr:nf(F.pay)});
  if(Math.random()<.45){J.sick=Math.min(100,J.sick+20);addRep('relief',-1,true);radio('ops','ops.ou_flee_spread',{place:siteName(s.id)})}saveCareer();return'ok'}
function ouAction(h){const J=ouOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(where()==='base'){const left=J.need-J.got-J.carry;if(left>0)return{k:'act.ou_load',v:{count:Math.min(left,Math.max(0,freeSeats(h)))},fn:()=>{if(!ouLoad(h))G.prompt={k:'ui.tour_seats',age:0}}};return null}
  if(atTown(h,J.site)){if(J.carry)return{k:'act.ou_give',v:{count:J.carry},fn:()=>ouGive(h)};if(!J.flee&&freeSeats(h)>=OU_FLEE)return{k:'act.ou_flee',v:{cr:nf(Math.round(J.per*3/10)*10)},fn:()=>ouFleeTake(h)};return null}
  if(J.flee){const s=towns().find(t=>t.id!==J.site&&atTown(h,t.id));if(s)return{k:'act.ou_drop',fn:()=>ouFleeDrop(h,s)}}return null}
function updOutbreak(dt){const J=ouOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.ou2))ouMarks();if(!G.ents.some(e=>e.k==='outent'))ouEnts();
  const h=HL;if(!J.carry||!h||h.kind!=='heli')return;const c=typeof tempAt==='function'?tempAt(h.y):20;J.warm+=dt*Math.max(0,c-2)*.012;
  if(J.warm>=50&&!J.w50){J.w50=1;radio('pilot','pilot.ou_warm50')}if(J.warm>=80&&!J.w80){J.w80=1;radio('pilot','pilot.ou_warm80')}
  if(J.warm>=100){radio('pilot','pilot.ou_spoil',{count:J.carry});J.spoil+=J.carry;J.carry=0;J.warm=0;J.w50=J.w80=0;saveCareer()}}
function ouDay(){const J=ouOf();if(J){J.sick=Math.min(100,J.sick+10);if(J.sick>=100||CAR.day>=J.due){ouEnd(false);return}radio('ops','ops.ou_worse',{place:siteName(J.site),pct:J.sick});return}
  if(CAR.ouOff&&CAR.day>CAR.ouOff.due)CAR.ouOff=null;if(!CAR.ouOff&&CAR.day>6&&Math.random()<.03)CAR.ouOff=ouMake()}
function ouHTML(){const J=ouOf(),o=CAR.ouOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('ou.title')}</b>`+(CAR.ouN?` ${chip(th('ou.n',{count:CAR.ouN}),'#6fffd2')}`:'');
  if(J){s+=`<p>${th('ou.on',{place:siteName(J.site),count:J.need-J.got,pct:J.sick})}</p>`+barH(J.sick/100,'#ff7a6a');if(J.carry)s+=`<p>${th('ou.carry',{count:J.carry,pct:Math.round(J.warm)})}</p>`+barH(Math.min(1,J.warm/100),'#ffb347');
    if(J.flee)s+=`<p>${th('ou.flee',{place:siteName(J.flee.from)})}</p>`;s+=`<p class="small">${th('ou.how')}</p>`}
  else s+=`<p>${th('ou.offer',{place:siteName(o.site),count:o.need,cr:nf(o.per)})}</p><p class="small">${th('ou.how')}</p>`+B(th('ou.take'),()=>{ouTake();renderUI()},{k:'outk',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+ouHTML()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.ou;return fs(h)-((J&&J.carry)||0)-((J&&J.flee)?OU_FLEE:0)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='outent')return d2(e,s);
  drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,10,4,6),[.93,.93,.9]);drawMesh(MESH.crate,model(e.x,e.y+4.2,e.z,0,0,0,10.4,.5,3),[.85,.85,.82]);
  drawMesh(MESH.crate,model(e.x,e.y+2.5,e.z+3.05,0,0,0,2.4,.7,.1),[.85,.15,.15]);drawMesh(MESH.crate,model(e.x,e.y+2.5,e.z+3.05,0,0,0,.7,2.4,.1),[.85,.15,.15]);
  for(let i=0;i<3;i++)drawMesh(MESH.crate,model(e.x-8+i*1.4,e.y,e.z-5,0,0,0,1,.8,.8),[.6,.85,.95])}}
