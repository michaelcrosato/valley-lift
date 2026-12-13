// ---------------------------------------------------------------- poachers: a camp that strips a wildlife zone, found by its smoke by day and its fire by night. Clear it for the wardens' bounty, then hand the hides in or sell them on
const PCH_R=500;
const pchOf=()=>CAR&&CAR.pch||null;
function pchMake(){const P=wildPop();if(!P.length)return null;let zi=0;for(let i=1;i<P.length;i++)if(P[i]>P[zi])zi=i;if(Math.random()<.4&&CAR.wildRes!=null)zi=CAR.wildRes;const c=wzCentre(zi),w=MAPR*2/WZN;
  for(let i=0;i<50;i++){const x=c.x+rnd(-.4,.4)*w,z=c.z+rnd(-.4,.4)*w;if(Math.abs(x)>MAPR*.9||Math.abs(z)>MAPR*.9||terrH(x,z)<=WATER+3)continue;if(SITES.some(s=>Math.hypot(s.x-x,s.z-z)<(s.ro||200)+500))continue;
    const a=rnd(0,TAU),o=rnd(0,PCH_R*.7);return{x:+x.toFixed(1),z:+z.toFixed(1),zi,cx:+(x+Math.cos(a)*o).toFixed(1),cz:+(z+Math.sin(a)*o).toFixed(1),n:3+(Math.random()*3|0),day0:CAR.day,spot:0,spawned:0,cleared:0,bounty:Math.round((450+CAR.pilot.lvl*25)/10)*10}}return null}
function pchMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.pch);const Q=pchOf();if(!Q)return;if(Q.spot)G.marks.push({x:Q.x,z:Q.z,k:'mark.pch_camp',pch:1});else G.marks.push({x:Q.cx,z:Q.cz,k:'mark.pch_area',pch:1})}
const pchGrid=Q=>String.fromCharCode(65+((Q.cx+MAPR)/800|0))+(((Q.cz+MAPR)/800|0)+1);
function pchAlive(){return G?G.ents.filter(e=>e.grp==='pch'&&e.hp>0&&!e.gone).length:0}
function pchSpawn(Q){for(let i=0;i<Q.n;i++){const a=rnd(0,TAU),e=infantry(Q.x+Math.cos(a)*rnd(8,40),Q.z+Math.sin(a)*rnd(8,40),'e',null);e.fac='salt';e.hunt=1;e.grp='pch';G.ents.push(e)}Q.spawned=1;radio('pilot','pilot.pch_fire',{count:Q.n})}
function pchClear(Q){Q.cleared=1;money(Q.bounty);addXP(40);addRep('relief',2,true);const P=wildPop();P[Q.zi]=+Math.min(1,P[Q.zi]+.08).toFixed(2);CAR.pchN=(CAR.pchN||0)+1;
  radio('ops','ops.pch_clear',{cr:nf(Q.bounty)});logE('log.pch_clear',{grid:pchGrid(Q),cr:nf(Q.bounty)});pchMarks();saveCareer()}
function pchDone(){const Q=pchOf();CAR.pch=null;if(G){G.ents=G.ents.filter(e=>e.k!=='pchcamp');pchMarks()}return Q}
function updPoach(dt){const Q=pchOf();if(!Q||!G||state!=='play')return;if(!G.marks||!G.marks.some(k=>k.pch))pchMarks();const h=HL;if(!h)return;const d=Math.hypot(Q.x-h.x,Q.z-h.z);
  if(!G.ents.some(e=>e.k==='pchcamp')&&d<3000)G.ents.push({k:'pchcamp',x:Q.x,z:Q.z,y:groundAt(Q.x,Q.z)});
  if(d<3000&&!Q.cleared){G.pchT=(G.pchT||0)-dt;if(G.pchT<=0){G.pchT=.25;const gy=groundAt(Q.x,Q.z),nk=typeof nightK==='function'?nightK():0;
    if(nk>.4)emit(Q.x+rnd(-1,1),gy+1,Q.z+rnd(-1,1),rnd(-.5,.5),rnd(2,4),rnd(-.5,.5),1.2,1.5,.4,1,.55,.15,.3,1,-.2);
    else emit(Q.x+rnd(-1,1),gy+2,Q.z+rnd(-1,1),rnd(-.6,.6),rnd(4,7),rnd(-.6,.6),rnd(6,9),2,9,.5,.5,.5,.4,2,-.3)}}
  if(!h.alive)return;const agl=h.y-terrH(h.x,h.z);
  if(!Q.spot&&d<220&&agl<180){Q.spot=1;radio('pilot','pilot.pch_spot');pchMarks();saveCareer()}
  if(Q.spot&&!Q.spawned&&d<350)pchSpawn(Q);
  if(Q.spawned&&!Q.cleared&&!pchAlive())pchClear(Q);
  if(Q.cleared&&d>2500)pchDone()}
function pchAction(h){const Q=pchOf();if(!Q||!Q.cleared||!landedOK(h)||Math.hypot(Q.x-h.x,Q.z-h.z)>45)return null;const n=2+Q.n;
  return{k:'act.pch_hides',v:{count:n},fn:()=>{CAR.pchHides=(CAR.pchHides||0)+n;radio('pilot','pilot.pch_hides',{count:n});pchDone();saveCareer()}}}
function pchDay(){const Q=pchOf();if(Q){if(Q.cleared){pchDone();return}const P=wildPop();P[Q.zi]=+Math.max(0,P[Q.zi]-.04).toFixed(2);
    if(CAR.day-Q.day0>6){P[Q.zi]=+Math.max(0,P[Q.zi]-.1).toFixed(2);logE('log.pch_gone',{grid:pchGrid(Q)});pchDone()}return}
  if(CAR.day>3&&Math.random()<.1){const q=pchMake();if(q){CAR.pch=q;radio('ops','ops.pch_seen',{grid:pchGrid(q)});pchMarks()}}}
// hides: the wardens take them for goodwill, the Syndicate pays cash and remembers the favour
function pchTown(){const h=HL;if(!h||!landedOK(h))return null;return SITES.find(s=>s.type==='town'&&atTown(h,s.id))||null}
function pchHand(how){const n=CAR.pchHides||0;if(!n||!pchTown())return 0;CAR.pchHides=0;
  if(how==='sell'){const cr=n*200;money(cr);addRep('relief',-2,true);addRep('salt',1,true);logE('log.pch_sold',{count:n,cr:nf(cr)});saveCareer();return cr}
  addRep('relief',1+(n/3|0),true);addXP(10+n*2);logE('log.pch_handed',{count:n});saveCareer();return -1}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='pchcamp')return d2(e,s);const Q=pchOf();
  drawMesh(MESH.crate,model(e.x+6,e.y+1.2,e.z,.4,0,0,3,1.2,2.2),[.42,.36,.24]);drawMesh(MESH.crate,model(e.x+6,e.y+2.6,e.z,.4,0,Math.PI/4,2,.1,2.2),[.42,.36,.24]);
  drawMesh(MESH.crate,model(e.x-7,e.y+1.1,e.z+4,1.1,0,0,2,1.1,4),[.3,.34,.28]);for(let i=0;i<3;i++)drawMesh(MESH.crate,model(e.x-2+i*1.3,e.y+.4,e.z-6,0,0,0,.6,.4,.9),[.5,.38,.25]);
  if(Q&&!Q.cleared)drawMesh(MESH.drum,model(e.x,e.y+.4,e.z,0,0,0,.5,.4,.5),[.9,.45,.12])}}
function pchHTML(){const Q=pchOf(),n=CAR.pchHides||0;if(!Q&&!n)return'';let s=`<div class="item"><b>${th('pch.title')}</b>`+(CAR.pchN?` ${chip(th('pch.cleared_n',{count:CAR.pchN}),'#c8e6b0')}`:'');
  if(Q)s+=`<p>${th(Q.cleared?'pch.cleared':Q.spot?'pch.found':'pch.hunt',{grid:pchGrid(Q),cr:nf(Q.bounty)})}</p><p class="small">${th('pch.how')}</p>`;
  if(n){s+=`<p>${th('pch.hides',{count:n})}</p>`;const tw=pchTown();if(tw)s+=B(th('pch.hand'),()=>{pchHand('hand');renderUI()},{k:'pchh'})+B(th('pch.sell',{cr:nf(n*200)}),()=>{pchHand('sell');renderUI()},{k:'pchs'});else s+=`<p class="small">${th('pch.land')}</p>`}
  return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+pchHTML()}
