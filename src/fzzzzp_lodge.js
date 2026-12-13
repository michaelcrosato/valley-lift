// ---------------------------------------------------------------- the mountain lodge: buy a high plot nobody can reach by road, fly up every beam and sheet of iron yourself, then keep the larder stocked so guests keep coming. Hikers in the towns will pay for the ride up. Winter storms batter the roof, and a lodge with a broken roof or an empty larder shuts its doors until you fly up what it needs
const LG_NEED=8,LG_FIX=2,LG_MAT=60,LG_FOOD=30,LG_GUEST=35,LG_HIKE=50;
const lgOf=()=>CAR&&CAR.lg||null;
function lgMake(){const B=SITE.base;let best=null;for(let i=0;i<14;i++){const q=landSpot(B.x,B.z,rnd(1500,3500));if(!q)continue;const y=terrH(q.x,q.z);if(y<WATER+30||SITES.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<400))continue;if(!best||y>best.y)best={x:q.x,z:q.z,y}}
  if(!best)return null;return{x:best.x,z:best.z,price:Math.round((2200+CAR.pilot.lvl*60)/100)*100,due:CAR.day+6}}
function lgBuy(){const o=CAR.lgSpot;if(!o||lgOf())return'no';if(!canPay(o.price))return'cr';money(-o.price);CAR.lg={x:o.x,z:o.z,st:'build',mat:0,carry:0,ck:'',food:0,wear:0,fix:0,hk:0,hkDay:-1,guests:0,earned:0,why:''};CAR.lgSpot=null;
  radio('ops','ops.lg_bought');logE('log.lg_bought',{cr:nf(o.price)});lgMarks();saveCareer();return'ok'}
function lgMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.lg2);const J=lgOf(),o=CAR&&CAR.lgSpot;if(J)G.marks.push({x:J.x,z:J.z,k:'mark.lg',lg2:1});else if(o)G.marks.push({x:o.x,z:o.z,k:'mark.lg_plot',lg2:1})}
function lgNeeds(J){return J.st==='build'||(J.st==='shut'&&J.wear>=3)?'mat':'food'}
function lgLoad(h){const J=lgOf();if(!J)return 0;const ck=lgNeeds(J);if(J.carry&&J.ck!==ck)return 0;const cost=ck==='mat'?LG_MAT:LG_FOOD;let n=Math.max(0,freeSeats(h));if(ck==='mat')n=Math.min(n,(J.st==='build'?LG_NEED-J.mat:LG_FIX-J.fix)-J.carry);
  n=Math.min(n,Math.floor(CAR.cr/cost));if(n<=0)return 0;money(-n*cost);J.carry+=n;J.ck=ck;radio('pilot',ck==='mat'?'pilot.lg_mat':'pilot.lg_food',{count:J.carry});saveCareer();return n}
function lgHikers(h){const J=lgOf();if(!J||J.st!=='open'||J.hkDay===CAR.day)return 0;const n=Math.min(3,Math.max(0,freeSeats(h)));if(!n)return 0;J.hk+=n;J.hkDay=CAR.day;radio('pilot','pilot.lg_hikers',{count:n});saveCareer();return n}
function lgUnload(){const J=lgOf();if(!J||(!J.carry&&!J.hk))return 0;let pay=0;
  if(J.hk){pay=J.hk*LG_HIKE;money(pay);J.guests+=J.hk;J.earned+=pay;J.hk=0;radio('pilot','pilot.lg_hike_drop',{cr:nf(pay)})}
  const n=J.carry;if(n){J.carry=0;
    if(J.ck==='mat'&&J.st==='build'){J.mat+=n;if(J.mat>=LG_NEED){J.st='open';J.food=2;addXP(60);radio('ops','ops.lg_open');logE('log.lg_open')}else radio('pilot','pilot.lg_built',{n:J.mat,of:LG_NEED})}
    else if(J.ck==='mat'){J.fix+=n;if(J.fix>=LG_FIX){J.wear=0;J.fix=0;J.st='open';J.why='';radio('ops','ops.lg_fixed')}}
    else{J.food+=n*2;if(J.st==='shut'&&J.why==='food'){J.st='open';J.why='';radio('ops','ops.lg_reopen')}else radio('pilot','pilot.lg_stocked',{count:J.food})}}
  J.ck=J.carry?J.ck:'';saveCareer();return n+pay}
function lgAction(h){const J=lgOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(Math.hypot(J.x-h.x,J.z-h.z)<70){if(J.carry||J.hk)return{k:'act.lg_unload',v:{count:J.carry+J.hk},fn:()=>lgUnload()};return null}
  const ck=lgNeeds(J),atB=where()==='base',atT=towns().find(s=>atTown(h,s.id));
  if(J.st==='open'&&atT&&J.hkDay!==CAR.day&&freeSeats(h)>0&&!J.carry)return{k:'act.lg_hikers',v:{count:Math.min(3,freeSeats(h))},fn:()=>lgHikers(h)};
  if((atB||(atT&&ck==='food'))&&(!J.carry||J.ck===ck)&&freeSeats(h)>0){if(ck==='mat'&&(J.st==='build'?LG_NEED-J.mat:LG_FIX-J.fix)-J.carry<=0)return null;return{k:ck==='mat'?'act.lg_load_mat':'act.lg_load_food',v:{cr:nf(ck==='mat'?LG_MAT:LG_FOOD)},fn:()=>lgLoad(h)}}return null}
function lgSpawn(){const J=lgOf();if(!G)return;let e=G.ents.find(x=>x.k==='lglodge');if(!J){if(e)G.ents=G.ents.filter(x=>x.k!=='lglodge');return}if(!e){e={k:'lglodge',x:J.x,z:J.z,y:terrH(J.x,J.z)};G.ents.push(e)}e.st=J.st;e.f=J.st==='build'?J.mat/LG_NEED:1;e.wr=J.wear}
function updLodge(dt){if(!G||state!=='play')return;const J=lgOf(),o=CAR.lgSpot;if((J||o)&&!G.marks.some(k=>k.lg2))lgMarks();G.lgT=(G.lgT||0)-dt;if(G.lgT<=0){G.lgT=1;lgSpawn()}}
function lgDay(){const J=lgOf();if(!J){if(CAR.lgSpot&&CAR.day>CAR.lgSpot.due){CAR.lgSpot=null;lgMarks()}if(!CAR.lgSpot&&CAR.day>6&&Math.random()<.07){CAR.lgSpot=lgMake();lgMarks()}return}
  if(J.st==='open'){if(J.food<=0){J.st='shut';J.why='food';radio('ops','ops.lg_empty');return}J.food--;const storm=wevOn('storm');let g=storm?Math.round(rnd(0,2)):Math.round(rnd(2,6));if(seasonOf()==='winter'&&!storm)g+=2;
    const pay=g*LG_GUEST;if(pay){money(pay);J.earned+=pay;J.guests+=g}if(g)radio('ops','ops.lg_night',{count:g,cr:nf(pay)});
    if(storm&&Math.random()<(seasonOf()==='winter'?.5:.25)){J.wear++;if(J.wear>=3){J.st='shut';J.why='roof';J.fix=0;radio('ops','ops.lg_roof')}else radio('ops','ops.lg_wear')}}
  saveCareer()}
function lgHTML(){const J=lgOf(),o=CAR.lgSpot;if(!J&&!o)return'';let s=`<div class="item"><b>${th('lg.title')}</b>`;
  if(!J){s+=`<p>${th('lg.offer',{cr:nf(o.price)})}</p><p class="small">${th('lg.how')}</p>`+B(th('lg.buy',{cr:nf(o.price)}),()=>{if(lgBuy()==='cr')toast(t('ui.need_cr',{cr:nf(o.price)}));renderUI()},{k:'lgbuy',cls:'primary'});return s+'</div>'}
  if(J.guests)s+=` ${chip(th('lg.guests',{count:J.guests}),'#b8f0a0')}`;
  if(J.st==='build')s+=`<p>${th('lg.build',{n:J.mat,of:LG_NEED,cr:nf(LG_MAT)})}</p>`;
  else if(J.st==='open')s+=`<p>${th('lg.open',{count:J.food,cr:nf(LG_FOOD)})}</p>`+(J.wear?`<p class="small">${th('lg.wear',{n:J.wear})}</p>`:'');
  else s+=`<p>${th(J.why==='roof'?'lg.shut_roof':'lg.shut_food',{n:J.fix,of:LG_FIX,cr:nf(J.why==='roof'?LG_MAT:LG_FOOD)})}</p>`;
  if(J.carry||J.hk)s+=`<p class="small">${th('lg.aboard',{count:J.carry+J.hk})}</p>`;if(J.earned)s+=`<p class="small">${th('lg.earned',{cr:nf(J.earned)})}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+lgHTML()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.lg;return fs(h)-(J?(J.carry||0)+(J.hk||0):0)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='lglodge')return d2(e,s);const y=e.y;
  if(e.st==='build'){for(let i=0;i<4;i++)drawMesh(MESH.pole,model(e.x+(i%2?9:-9),y,e.z+(i<2?6:-6),0,0,0,.3,.9,.3),[.55,.42,.3]);const f=e.f||0;if(f>0)drawMesh(MESH.house,model(e.x,y,e.z,0,0,0,18,Math.max(.5,7*f),12),[.6,.5,.38]);drawMesh(MESH.crate,model(e.x+14,y,e.z,0,0,0,3,1.5,2),[.5,.4,.28])}
  else{drawMesh(MESH.house,model(e.x,y,e.z,0,0,0,18,7,12),e.st==='shut'?[.42,.38,.33]:[.62,.5,.36]);drawMesh(MESH.crate,model(e.x,y+7.5,e.z,0,(e.wr||0)*.06,0,19,.5,13),e.wr>=3?[.35,.3,.28]:[.45,.22,.18]);
    drawMesh(MESH.pole,model(e.x+7,y+7,e.z+3,0,0,0,.5,.6,.5),[.4,.38,.36]);drawMesh(MESH.pad,model(e.x,y+.1,e.z+22,0,0,0,9,1,9),[.5,.5,.48])}}}
