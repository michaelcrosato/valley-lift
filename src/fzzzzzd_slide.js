// ---------------------------------------------------------------- landslides: a hillside has come down across the road above a town, trapping cars, and the creek behind it is backing up into a lake. Lift the trapped people out, then fly in blasting charges to breach the slide before the lake spills over onto the town. Nobody can be on the slide when it blows
const sdOf=()=>CAR&&CAR.sd||null;
const SD_RISE=420,SD_NEED=2;
function sdMake(){const tw=towns();if(!tw.length)return null;const T=pick(tw);let p=null;for(let i=0;i<12&&!p;i++){const q=landSpot(T.x,T.z,rnd(1200,2000));if(q&&!SITES.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<400))p=q}if(!p)return null;
  const n=2+(Math.random()*3|0);return{town:T.id,x:p.x,z:p.z,lake:0,left:n,aboard:0,saved:0,charges:0,carry:0,st:'go',per:Math.round((110+CAR.pilot.lvl*7)/10)*10}}
function sdStart(){if(sdOf())return null;const J=sdMake();if(!J)return null;CAR.sd=J;radio('ops','ops.sd_call',{town:siteName(J.town),count:J.left});sdMarks();if(G)G.sdSp=0;saveCareer();return J}
function sdMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.sd2);const J=sdOf();if(J&&(J.left||J.st==='go'))G.marks.push({x:J.x,z:J.z,k:'mark.sd',sd2:1})}
function sdSpawn(){if(!G)return;G.sdSp=1;G.ents=G.ents.filter(e=>e.k!=='sdslide');const J=sdOf();if(J)G.ents.push({k:'sdslide',x:J.x,z:J.z,y:terrH(J.x,J.z),cars:J.left,lake:J.lake,st:J.st})}
function sdLift(h){const J=sdOf();if(!J||!J.left)return'no';const n=Math.min(J.left,h?Math.max(0,freeSeats(h)):J.left);if(n<1)return'seats';J.left-=n;J.aboard+=n;radio('pilot','pilot.sd_lift',{count:n,left:J.left});sdSpawn();saveCareer();return'ok'}
function sdHand(){const J=sdOf();if(!J||!J.aboard)return 0;const cr=J.aboard*J.per;money(cr);J.saved+=J.aboard;radio('ops','ops.sd_safe',{count:J.aboard,cr:nf(cr)});logE('log.sd_safe',{count:J.aboard,cr:nf(cr)});J.aboard=0;sdCheck();saveCareer();return cr}
function sdLoad(h){const J=sdOf();if(!J||J.st!=='go')return'no';if(J.carry)return'have';if(h&&freeSeats(h)<1)return'seats';J.carry=1;radio('pilot','pilot.sd_charge');saveCareer();return'ok'}
function sdSet(){const J=sdOf();if(!J||!J.carry||J.st!=='go')return'no';J.carry=0;J.charges++;radio('pilot','pilot.sd_set',{n:J.charges,m:SD_NEED});saveCareer();return'ok'}
function sdBlow(){const J=sdOf();if(!J||J.st!=='go'||J.charges<SD_NEED)return'no';if(J.left)return'people';const h=HL;if(h&&Math.hypot(J.x-h.x,J.z-h.z)<200)return'close';J.st='blown';const cr=J.per*4;money(cr);addRep('relief',2,true);deed('dare');
  if(G)for(let i=0;i<30;i++)emit(J.x+rnd(-15,15),terrH(J.x,J.z)+2,J.z+rnd(-15,15),rnd(-8,8),rnd(10,25),rnd(-8,8),2,3,9,.55,.45,.35,.4,2,3);
  radio('ops','ops.sd_blown',{town:siteName(J.town),cr:nf(cr)});logE('log.sd_blown',{town:siteName(J.town)});sdMarks();sdSpawn();sdCheck();saveCareer();return'ok'}
function sdFlood(){const J=sdOf();if(!J||J.st!=='go')return;J.st='flood';addRep('relief',-2,true);radio('ops','ops.sd_flood',{town:siteName(J.town)});logE('log.sd_flood',{town:siteName(J.town)});sdMarks();sdSpawn();sdCheck();saveCareer()}
function sdCheck(){const J=sdOf();if(!J)return;if(J.st!=='go'&&!J.left&&!J.aboard){CAR.sd=null;CAR.sdN=(CAR.sdN||0)+1;sdMarks();sdSpawn();saveCareer()}}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.sd;return fs(h)-(J?J.aboard+(J.carry?1:0):0)}}
function sdAction(h){const J=sdOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;const near=Math.hypot(J.x-h.x,J.z-h.z)<80;
  if(near&&J.left)return{k:'act.sd_lift',v:{count:J.left},fn:()=>sdLift(h)};if(near&&J.carry&&J.st==='go')return{k:'act.sd_set',v:{},fn:()=>sdSet()};
  const safe=where()==='base'||towns().some(T=>atTown(h,T.id));if(safe&&J.aboard)return{k:'act.sd_hand',v:{count:J.aboard},fn:()=>sdHand()};
  if(where()==='base'&&!J.carry&&J.st==='go'&&J.charges<SD_NEED)return{k:'act.sd_load',v:{},fn:()=>sdLoad(h)};return null}
function updSlide(dt){const J=sdOf();if(!J||!G||state!=='play')return;if(!G.sdSp)sdSpawn();if(!G.marks.some(k=>k.sd2))sdMarks();
  if(J.st==='go'){J.lake+=100/SD_RISE*dt*(wevOn&&wevOn('storm')?1.3:1);const e=G.ents.find(e=>e.k==='sdslide');if(e)e.lake=J.lake;if(J.lake>=100)sdFlood()}}
function sdDay(){if(sdOf())return;if(CAR.day>5&&Math.random()<(seasonOf&&seasonOf()==='spring'?.05:.025))sdStart()}
function sdHTML(){const J=sdOf();if(!J&&!CAR.sdN)return'';let s=`<div class="item"><b>${th('sd.title')}</b>`+(CAR.sdN?` ${chip(th('sd.n',{count:CAR.sdN}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('sd.none')}</p></div>`;s+=`<p>${th('sd.about',{town:siteName(J.town)})}</p>`;if(J.left)s+=`<p>${th('sd.trapped',{count:J.left})}</p>`;if(J.aboard)s+=`<p>${th('sd.aboard',{count:J.aboard})}</p>`;
  if(J.st==='go'){s+=`<p>${th('sd.lake',{p:Math.round(J.lake),n:J.charges,m:SD_NEED})}</p>`;if(J.charges>=SD_NEED)s+=B(th('sd.blow'),()=>{const r=sdBlow();if(r==='people')toast(t('sd.people'));else if(r==='close')toast(t('sd.close'));renderUI()},{k:'sdblow',cls:'primary'})}
  else s+=`<p>${th(J.st==='blown'?'sd.blown':'sd.flooded',{town:siteName(J.town)})}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+sdHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='sdslide')return d2(e,s);if(e.st!=='blown'){for(let i=0;i<5;i++)drawMesh(MESH.crate,model(e.x-16+i*8,e.y,e.z+((i*7)%5)-2,i*.7,0,0,7,3+((i*3)%4),6),[.5,.42,.32]);
    if(e.st==='go'){const r=8+e.lake*.5;drawMesh(MESH.pad,model(e.x,e.y+.2,e.z-25-r*.5,0,0,0,r/3,.05,r/4),[.25,.4,.55])}}
  for(let i=0;i<Math.min(e.cars,4);i++)drawMesh(MESH.truck,model(e.x-10+i*7,e.y,e.z+12,1.57,0,0,.6),[.7,.2+i*.15,.2])}}
