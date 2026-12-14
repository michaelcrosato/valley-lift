// ---------------------------------------------------------------- circus escape: a travelling circus wagon overturned outside a town and three animals got loose. Pick up the circus vet with a dart rifle, find each animal from the air and put it to sleep before it wanders into town, where frightened locals will shoot it. The big cat would fetch a lot more from the smugglers than the circus will pay
const zoOf=()=>CAR&&CAR.zo||null;
const ZO_KINDS=['cat','bear','bird'],ZO_SEE=250,ZO_DART=2,ZO_TOWN=250,ZO_WAKE=60;
function zoMake(){const tw=towns();for(let k=0;k<20;k++){const T=pick(tw);if(!T)return null;const C=landSpot(T.x,T.z,rnd(500,900));if(!C)continue;const A=[];
    for(const kind of ZO_KINDS){for(let i=0;i<15;i++){const q=landSpot(T.x,T.z,rnd(1000,1600));if(q&&Math.hypot(q.x-C.x,q.z-C.z)>300){A.push({kind,x:q.x,z:q.z,st:'loose',seen:0,t:0,zz:0});break}}}
    if(A.length===3)return{town:T.id,cx:C.x,cz:C.z,animals:A,vet:0,sold:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function zoStart(){if(zoOf())return null;const J=zoMake();if(!J)return null;CAR.zo=J;radio('ops','ops.zo_call',{town:siteName(J.town)});zoMarks();zoEnts();saveCareer();return J}
function zoMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.zo2);const J=zoOf();if(!J)return;if(!J.vet)G.marks.push({x:J.cx,z:J.cz,k:'mark.zo_camp',zo2:1});
  J.animals.forEach(a=>{if(a.seen&&a.st==='loose')G.marks.push({x:a.x,z:a.z,k:'mark.zo_'+a.kind,zo2:1})})}
function zoEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='zoani'&&e.k!=='zocamp');const J=zoOf();if(!J)return;G.ents.push({k:'zocamp',x:J.cx,z:J.cz,y:terrH(J.cx,J.cz)});J.animals.forEach((a,i)=>G.ents.push({k:'zoani',i,x:a.x,z:a.z,y:terrH(a.x,a.z)}))}
function zoBoard(h){const J=zoOf();if(!J||J.vet)return'no';if(h&&freeSeats(h)<1)return'seats';J.vet=1;radio('pilot','pilot.zo_vet');zoMarks();saveCareer();return'ok'}
function zoLeft(){const J=zoOf();return J?J.animals.filter(a=>a.st==='loose'||a.st==='asleep').length:0}
function zoCheck(){const J=zoOf();if(!J||zoLeft())return;const back=J.animals.filter(a=>a.st==='back').length,lost=J.animals.filter(a=>a.st==='shot').length;
  radio('ops','ops.zo_over',{back,lost});CAR.zoN=(CAR.zoN||0)+1;CAR.zoB=(CAR.zoB||0)+back;CAR.zo=null;if(G)G.ents=G.ents.filter(e=>e.k!=='zoani'&&e.k!=='zocamp');zoMarks();saveCareer()}
function zoDart(a){const J=zoOf();if(!J||!a||a.st!=='loose')return'no';a.st='asleep';a.zz=0;radio('pilot','pilot.zo_dart',{what:th('zo.k_'+a.kind)});zoMarks();saveCareer();return'ok'}
function zoBack(a){const J=zoOf();if(!J||a.st!=='asleep')return;a.st='back';const cr=J.per*2;money(cr);addXP(15);deed('mercy',1);const T=SITE[J.town];if(T&&T.own&&FAC[T.own])addRep(T.own,1,true);
  radio('ops','ops.zo_back',{what:th('zo.k_'+a.kind),cr:nf(cr)});logE('log.zo',{what:th('zo.k_'+a.kind),cr:nf(cr)});zoCheck()}
function zoSell(){const J=zoOf();if(!J||J.sold)return'no';const a=J.animals.find(x=>x.kind==='cat'&&x.st==='asleep');if(!a)return'no';a.st='sold';J.sold=1;const cr=J.per*6;money(cr);addRep('salt',2,true);deed('greed',1);
  let caught=false;if(Math.random()<.3){caught=true;addRep('auth',-2,true)}radio('ops',caught?'ops.zo_sold_caught':'ops.zo_sold',{cr:nf(cr)});logE('log.zo_sold',{cr:nf(cr)});zoMarks();zoCheck();return'ok'}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.zo;return fs(h)-(J&&J.vet?1:0)}}
function zoAction(h){const J=zoOf();if(!J||J.vet||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;if(Math.hypot(h.x-J.cx,h.z-J.cz)<60)return{k:'act.zo_vet',v:{},fn:()=>zoBoard(h)};return null}
function updCircus(dt){const J=zoOf();if(!J||!G||state!=='play')return;if(!G.ents.some(e=>e.k==='zocamp'))zoEnts();if(!G.marks.some(k=>k.zo2))zoMarks();const T=SITE[J.town];
  for(const a of J.animals){if(a.st==='asleep'){a.zz+=dt;if(a.zz>=ZO_WAKE)zoBack(a);if(!zoOf())return;continue}if(a.st!=='loose'||!T)continue;
    const d=Math.hypot(T.x-a.x,T.z-a.z);if(d<ZO_TOWN){a.st='shot';addRep(T.own&&FAC[T.own]?T.own:'auth',-1,true);radio('ops','ops.zo_shot',{what:th('zo.k_'+a.kind),town:siteName(J.town)});logE('log.zo_shot',{what:th('zo.k_'+a.kind)});zoMarks();zoCheck();if(!zoOf())return;continue}
    const hd=Math.atan2(T.z-a.z,T.x-a.x)+Math.sin(J.animals.indexOf(a)*2+G.t*.05)*1.2,sp=a.kind==='bird'?1.6:1.1,nx=a.x+Math.cos(hd)*sp*dt,nz=a.z+Math.sin(hd)*sp*dt;if(terrH(nx,nz)>WATER+1){a.x=nx;a.z=nz}}
  const h=HL;if(!h||h.kind!=='heli')return;for(const a of J.animals){if(a.st!=='loose')continue;const d=Math.hypot(a.x-h.x,a.z-h.z);if(!a.seen&&d<ZO_SEE){a.seen=1;radio('pilot','pilot.zo_seen',{what:th('zo.k_'+a.kind)});zoMarks()}
    if(h.onGround||d>30){a.t=0;continue}if(!J.vet){G.prompt={k:'ui.zo_novet',age:0};return}const agl=h.y-terrH(h.x,h.z);if(agl>25||Math.hypot(h.vx,h.vz)>5){a.t=0;G.prompt={k:'ui.zo_low',age:0};return}
    a.t+=dt;G.prompt={k:'ui.zo_aim',v:{p:Math.min(100,Math.round(a.t/ZO_DART*100))},age:0};if(a.t>=ZO_DART)zoDart(a);return}}
function zoDay(){if(zoOf())return;if(CAR.day>7&&Math.random()<.03)zoStart()}
function zoHTML(){const J=zoOf();if(!J&&!CAR.zoN)return'';let s=`<div class="item"><b>${th('zo.title')}</b>`+(CAR.zoB?` ${chip(th('zo.n',{count:CAR.zoB}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('zo.none')}</p></div>`;s+=`<p>${th(J.vet?'zo.hunt':'zo.need_vet',{town:siteName(J.town),count:J.animals.filter(a=>a.st==='loose').length})}</p>`;
  const cat=J.animals.find(a=>a.kind==='cat'&&a.st==='asleep');if(cat&&!J.sold)s+=`<p>${th('zo.offer',{cr:nf(J.per*6),pay:nf(J.per*2)})}</p>`+B(th('zo.sell',{cr:nf(J.per*6)}),()=>{zoSell();renderUI()},{k:'zosell'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+zoHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='zocamp'){drawMesh(MESH.tent,model(e.x,e.y,e.z,.2,0,0,1.6),[.85,.2,.2]);drawMesh(MESH.truck,model(e.x+12,e.y+1,e.z+4,.3,1.4,0,1),[.9,.75,.2]);return}
  if(e.k!=='zoani')return d2(e,s);const J=zoOf(),a=J&&J.animals[e.i];if(!a||a.st==='back'||a.st==='sold')return;e.x=a.x;e.z=a.z;e.y=terrH(a.x,a.z);const lie=a.st!=='loose'?1.4:0;
  const col=a.kind==='cat'?[.85,.6,.2]:a.kind==='bear'?[.35,.25,.18]:[.3,.3,.3];const sc=a.kind==='bear'?1.6:a.kind==='bird'?1:1.2;drawMesh(MESH.ball,model(a.x,e.y+.8*sc,a.z,0,lie,0,1.1*sc,.7*sc,.7*sc),col);
  drawMesh(MESH.ball,model(a.x+.9*sc,e.y+(a.kind==='bird'?2.2:1.1)*sc,a.z,0,0,0,.45*sc),col)}}
