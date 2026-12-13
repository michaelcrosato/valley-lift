// ---------------------------------------------------------------- night drops: a band in the hills wants supplies pushed out the door after dark. They light their fires in an agreed pattern; others light fires too, and a drop on the wrong ones feeds an ambush
const ND_SHAPES={line:[[-25,0],[0,0],[25,0]],tri:[[0,-18],[-16,12],[16,12]],square:[[-14,-14],[14,-14],[14,14],[-14,14]],pair:[[-15,0],[15,0]]};
const ndOf=()=>CAR&&CAR.nd||null;
const ndNight=()=>!(SET&&SET.noDN)&&nightK()>.5;
function ndMake(){if(FAC.front&&hostileTo('front'))return null;const B=SITE.base;for(let k=0;k<40;k++){const a=rnd(0,TAU),d=rnd(2200,4200),cx=B.x+Math.cos(a)*d,cz=B.z+Math.sin(a)*d;if(Math.abs(cx)>MAPR*.85||Math.abs(cz)>MAPR*.85)continue;if(terrH(cx,cz)<WATER+40)continue;
    const keys=Object.keys(ND_SHAPES),code=pick(keys),others=keys.filter(x=>x!==code),groups=[];const n=3;const ga=rnd(0,TAU);
    for(let i=0;i<n;i++){const aa=ga+i*TAU/n+rnd(-.3,.3),r=rnd(300,600);groups.push({x:cx+Math.cos(aa)*r,z:cz+Math.sin(aa)*r,shape:i===0?code:pick(others),rot:rnd(0,TAU),hit:0})}
    groups.sort(()=>Math.random()-.5);const sacks=2+(Math.random()*3|0);return{cx,cz,code,groups,sacks,per:Math.round((300+CAR.pilot.lvl*14)/10)*10,due:CAR.day+3,st:'load',left:sacks,got:0,bad:0}}return null}
function ndTake(){const o=CAR.ndOff;if(!o||ndOf())return'no';CAR.nd=o;CAR.ndOff=null;radio('ops','ops.nd_go',{count:o.sacks,shape:t('nd.shape_'+o.code)});ndMarks();saveCareer();return'ok'}
function ndMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.nd2);const J=ndOf();if(!J)return;if(J.st==='load')G.marks.push({x:SITE.base.x,z:SITE.base.z,k:'mark.nd_load',nd2:1});else G.marks.push({x:J.cx,z:J.cz,k:'mark.nd_area',nd2:1})}
const ndFires=g=>ND_SHAPES[g.shape].map(([a,b])=>({x:g.x+a*Math.cos(g.rot)-b*Math.sin(g.rot),z:g.z+a*Math.sin(g.rot)+b*Math.cos(g.rot)}));
function ndNear(h){const J=ndOf();let best=null,bd=1e9;for(const g of J.groups){const d=Math.hypot(g.x-h.x,g.z-h.z);if(d<bd){bd=d;best=g}}return[best,bd]}
function ndEnd(){const J=ndOf();if(!J)return 0;CAR.nd=null;if(G)G.ents=G.ents.filter(e=>e.k!=='ndfire');const pay=J.got*J.per;if(pay)money(pay);
  if(J.got){addXP(15+J.got*8);addRep('front',J.got>=J.sacks?2:1,true);addRep('auth',-1,true)}else addRep('front',-1,true);CAR.ndN=(CAR.ndN||0)+J.got;
  radio('ops',J.got?'ops.nd_paid':'ops.nd_none',{cr:nf(pay),count:J.got});logE('log.nd_done',{count:J.got,cr:nf(pay)});ndMarks();saveCareer();return pay}
function ndAmbush(g){g.hit=1;for(let i=0;i<4;i++){const a=rnd(0,TAU),e=infantry(g.x+Math.cos(a)*rnd(20,60),g.z+Math.sin(a)*rnd(20,60),'e',null);e.fac='salt';e.hunt=1;e.grp='nd';G.ents.push(e)}radio('pilot','pilot.nd_ambush')}
function ndAction(h){const J=ndOf();if(!J||!G)return null;
  if(J.st==='load'){if(where()!=='base')return null;return{k:'act.nd_load',fn:()=>{if(freeSeats(h)<J.sacks){G.prompt={k:'ui.tour_seats',v:{count:J.sacks},age:0};return}J.st='fly';radio('pilot','pilot.nd_loaded',{count:J.sacks});ndMarks();saveCareer()}}}
  if(J.st!=='fly'||J.left<=0||h.onGround||!ndNight())return null;const[g,d]=ndNear(h);const agl=h.y-terrH(h.x,h.z);if(d>45||agl>80||Math.hypot(h.vx,h.vz)>22)return null;
  return{k:'act.nd_drop',fn:()=>{J.left--;G.ents.push({k:'drop',x:h.x,y:h.y-2,z:h.z,vx:h.vx,vz:h.vz,vy:h.vy});SFX.thump&&SFX.thump(.5);
    if(g.shape===J.code){J.got++;radio('pilot',J.left?'pilot.nd_good':'pilot.nd_last',{count:J.left})}else{J.bad++;if(!g.hit)ndAmbush(g);else radio('pilot','pilot.nd_wasted')}
    if(J.left<=0)ndEnd();else saveCareer()}}}
function updNDrop(dt){const J=ndOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.nd2))ndMarks();if(J.st!=='fly')return;const night=ndNight();
  if(night&&!G.ents.some(e=>e.k==='ndfire'))for(const g of J.groups)G.ents.push({k:'ndfire',g,x:g.x,z:g.z,y:terrH(g.x,g.z)});if(!night)G.ents=G.ents.filter(e=>e.k!=='ndfire');
  const h=HL;if(!h||!h.alive)return;const cd=Math.hypot(h.x-J.cx,h.z-J.cz);
  if(night&&cd<3000)for(const g of J.groups)for(const f of ndFires(g)){const y=terrH(f.x,f.z);if(Math.random()<.5)emit(f.x+rnd(-.6,.6),y+.8,f.z+rnd(-.6,.6),rnd(-.4,.4),rnd(2,4),rnd(-.4,.4),.9,1.4,.3,1,.55,.15,.3,1,-.2);addLight(f.x,y+2,f.z,40,[1,.6,.25],.05)}
  if(!night&&cd<1500)G.prompt={k:'ui.nd_wait',age:0};else if(night&&cd<900)G.prompt={k:'ui.nd_look',v:{shape:t('nd.shape_'+J.code)},age:0}}
function ndDay(){const J=ndOf();if(J){if(CAR.day>J.due)ndEnd();return}if(CAR.ndOff&&CAR.day>CAR.ndOff.due)CAR.ndOff=null;if(!CAR.ndOff&&CAR.day>3&&Math.random()<.12)CAR.ndOff=ndMake()}
function ndHTML(){const J=ndOf(),o=CAR.ndOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('nd.title')}</b>`+(CAR.ndN?` ${chip(th('nd.n',{count:CAR.ndN}),'#ffd0a0')}`:'');
  if(J)s+=`<p>${th(J.st==='load'?'nd.load':'nd.fly',{count:J.left,shape:t('nd.shape_'+J.code),cr:nf(J.per)})}</p><p class="small">${th('nd.how')}</p>`;
  else s+=`<p>${th('nd.offer',{count:o.sacks,cr:nf(o.per)})}</p><p class="small">${th('nd.risk')}</p>`+B(th('nd.take'),()=>{ndTake();renderUI()},{k:'ndt',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+ndHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='ndfire')return d2(e,s);for(const f of ndFires(e.g)){const y=terrH(f.x,f.z);drawMesh(MESH.crate,model(f.x,y,f.z,f.x,0,0,1.4,.3,.4),[.25,.16,.1]);drawMesh(MESH.crate,model(f.x,y,f.z,f.x+1.5,0,0,1.4,.3,.4),[.25,.16,.1])}}}
