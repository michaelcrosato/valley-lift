// ---------------------------------------------------------------- siege airlifts: one outfit rings a town with gun camps and waits for it to starve. The town pays for every crate of food you land in its square, the camps shoot at anything that comes near, and the besiegers' commander will pay you well to stay out of it. Break every camp and the siege is over; let the food run out and the town opens its gates
const SB_SPAWN=1800;
const sbOf=()=>CAR&&CAR.sb||null;
function sbMake(){const T=towns().filter(s=>FAC[s.own]&&!hostileTo(s.own));const s=pick(T);if(!s)return null;const f=pick(FACS.filter(x=>x!==s.own&&x!=='relief'&&FAC[x]));if(!f)return null;
  const per=Math.round((120+CAR.pilot.lvl*8)/10)*10,a0=rnd(0,TAU),camps=[];for(let i=0;i<3;i++){const a=a0+i*TAU/3+rnd(-.3,.3),d=rnd(320,450);let x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(terrH(x,z)<WATER+1){const p=landSpot(s.x,s.z,d);if(p){x=p.x;z=p.z}}camps.push({x,z})}
  return{site:s.id,d:s.own,f,camps,food:4,len:5+(Math.random()*4|0),day:CAR.day,got:0,carry:0,per,buy:Math.round(per*9/50)*50,sold:0,due:CAR.day+1}}
function sbTake(){const o=CAR.sbOff;if(!o||sbOf())return'no';o.day=CAR.day;CAR.sb=o;CAR.sbOff=null;if(G)G.sbSp=0;radio('ops','ops.sb_go',{place:siteName(o.site),fac:facName(o.f)});radio('ops','ops.sb_offer_buy',{fac:facName(o.f),cr:nf(o.buy)});sbMarks();saveCareer();return'ok'}
function sbMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.sb2);const J=sbOf();if(!J||J.sold)return;const s=SITE[J.site];if(s)G.marks.push({x:s.x,z:s.z,k:'mark.sb_town',sb2:1})}
function sbAlive(){return G?G.ents.filter(e=>e.grp==='sb'&&e.hp>0).length:0}
function sbSpawn(){const J=sbOf();if(!J||!G||G.sbSp)return;G.sbSp=1;G.ents=G.ents.filter(e=>e.k!=='sbcamp');
  J.camps.forEach(c=>{const y=terrH(c.x,c.z);G.ents.push({k:'sbcamp',x:c.x,z:c.z,y,f:J.f});for(let i=0;i<3;i++){const a=rnd(0,TAU),d=rnd(6,30);let x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d;if(terrH(x,z)<WATER+1){x=c.x+i*2;z=c.z}const e=infantry(x,z,'e',null);e.fac=J.f;e.hunt=1;e.btyG=1;e.grp='sb';G.ents.push(e)}})}
function sbClean(){if(!G)return;G.sbSp=0;G.ents=G.ents.filter(e=>e.k!=='sbcamp'&&e.grp!=='sb')}
function sbLoad(h){const J=sbOf();if(!J||J.sold)return 0;const n=Math.max(0,freeSeats(h));if(!n)return 0;J.carry+=n;radio('pilot','pilot.sb_loaded',{count:J.carry});saveCareer();return n}
function sbGive(){const J=sbOf();if(!J||!J.carry)return 0;const n=J.carry,pay=n*J.per;J.carry=0;J.got+=n;J.food+=n/3;money(pay);addXP(3*n);radio('ops','ops.sb_given',{count:n,cr:nf(pay)});saveCareer();return pay}
function sbSell(){const J=sbOf();if(!J||J.sold)return'no';J.sold=1;J.carry=0;money(J.buy);addRep(J.f,2,true);addRep(J.d,-3,true);radio('ops','ops.sb_sold',{fac:facName(J.f),cr:nf(J.buy),place:siteName(J.site)});sbMarks();saveCareer();return'ok'}
function sbEnd(how){const J=sbOf();if(!J)return 0;CAR.sb=null;const s=SITE[J.site];let pay=0;
  if(how==='broken'){pay=J.per*4;money(pay);addXP(40);addRep(J.d,3,true);addRep(J.f,-3,true);deed('dare');radio('ops','ops.sb_broken',{place:siteName(J.site),cr:nf(pay)})}
  else if(how==='held'){if(!J.sold&&J.got){pay=J.per*3;money(pay);addRep(J.d,2,true);deed('mercy')}radio('ops','ops.sb_held',{place:siteName(J.site),fac:facName(J.f),cr:nf(pay)})}
  else{if(s)setOwner(s,J.f,'siege');radio('ops','ops.sb_fell',{place:siteName(J.site),fac:facName(J.f)})}
  if(J.got||how==='broken')CAR.sbN=(CAR.sbN||0)+1;logE('log.sb_done',{place:siteName(J.site),cr:nf(pay)});sbClean();sbMarks();saveCareer();return pay}
function sbAction(h){const J=sbOf();if(!J||J.sold||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(atTown(h,J.site)){if(J.carry)return{k:'act.sb_give',v:{count:J.carry},fn:()=>sbGive()};return null}
  if(where()==='base'||towns().some(s=>s.id!==J.site&&atTown(h,s.id))){const n=Math.max(0,freeSeats(h));if(n)return{k:'act.sb_load',v:{count:n},fn:()=>sbLoad(h)}}return null}
function updSiege(dt){const J=sbOf();if(!J||!G||state!=='play')return;if(!J.sold&&!G.marks.some(k=>k.sb2))sbMarks();const h=HL,s=SITE[J.site];
  if(!G.sbSp){if(h&&s&&Math.hypot(h.x-s.x,h.z-s.z)<SB_SPAWN)sbSpawn();return}if(sbAlive()===0)sbEnd('broken')}
function sbDay(){const J=sbOf();if(J){J.food-=1;if(J.food<=0){sbEnd('fell');return}if(CAR.day-J.day>=J.len){sbEnd('held');return}if(!J.sold)radio('ops','ops.sb_hungry',{place:siteName(J.site),count:Math.floor(J.food)});return}
  if(CAR.sbOff&&CAR.day>CAR.sbOff.due)CAR.sbOff=null;if(!CAR.sbOff&&CAR.day>8&&Math.random()<.04)CAR.sbOff=sbMake()}
function sbHTML(){const J=sbOf(),o=CAR.sbOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('sb.title')}</b>`+(CAR.sbN?` ${chip(th('sb.n',{count:CAR.sbN}),'#ffd27a')}`:'');const how=`<p class="small">${th('sb.how')}</p>`;
  if(J){s+=`<p>${th('sb.on',{place:siteName(J.site),fac:facName(J.f),count:Math.max(0,Math.floor(J.food))})}</p>`+(J.got?`<p>${th('sb.got',{count:J.got})}</p>`:'');
    if(J.sold)s+=`<p>${th('sb.sold')}</p>`;else s+=how+B(th('sb.sell',{cr:nf(J.buy)}),()=>{sbSell();renderUI()},{k:'sbsl'})}
  else s+=`<p>${th('sb.offer',{place:siteName(o.site),fac:facName(o.f),cr:nf(o.per)})}</p>`+how+B(th('sb.take'),()=>{sbTake();renderUI()},{k:'sbtk',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+sbHTML()}
{const fs=freeSeats;freeSeats=function(h){return fs(h)-((CAR&&CAR.sb&&CAR.sb.carry)||0)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='sbcamp')return d2(e,s);const c=(FAC[e.f]&&FAC[e.f].rgb)||[.6,.5,.4];
  drawMesh(MESH.crate,model(e.x,e.y,e.z,.4,0,0,5,2.6,4),[.42,.4,.3]);drawMesh(MESH.crate,model(e.x+6,e.y,e.z+2,1.1,0,0,4,2.2,3.5),[.4,.38,.28]);
  drawMesh(MESH.pole,model(e.x-4,e.y,e.z-3,0,0,0,.3,.3,.3),[.7,.7,.7]);drawMesh(MESH.crate,model(e.x-4,e.y+5.6,e.z-2.4,0,0,0,.1,.9,1.4),c);
  for(let i=0;i<6;i++){const a=i*1.05;drawMesh(MESH.crate,model(e.x+Math.cos(a)*9,e.y,e.z+Math.sin(a)*9,a,0,0,2.4,1.1,1),[.6,.55,.42])}}}
