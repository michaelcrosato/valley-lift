// ---------------------------------------------------------------- the search grid: a child has wandered off from a farm into the woods. The searchers on foot have drawn a grid of nine squares. Fly through the middle of each square low and slow until somebody spots the child, then land, lift the child out and fly home. A newspaper will pay for a seat to photograph it all
const nqOf=()=>CAR&&CAR.nq||null;
const NQ_CELL=300,NQ_SEE=100,NQ_LOW=120,NQ_SLOW=25,NQ_NEAR=30,NQ_TOWN=120,NQ_QUICK=600,NQ_LIMIT=1500;
function nqMake(){const tw=towns();for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const a=rnd(0,TAU),r=rnd(2000,3500),cx=T.x+Math.cos(a)*r,cz=T.z+Math.sin(a)*r;if(Math.abs(cx)>MAPR*.8||Math.abs(cz)>MAPR*.8)continue;
    const cells=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const x=cx+i*NQ_CELL,z=cz+j*NQ_CELL;cells.push({x,z,seen:0})}if(cells.some(c=>terrH(c.x,c.z)<=WATER+1))continue;
    const c=pick(cells),own=SITE[T.id]&&SITE[T.id].own;let kx=c.x,kz=c.z;for(let i=0;i<30;i++){const x=c.x+rnd(-90,90),z=c.z+rnd(-90,90),g=terrH(x,z);if(Math.abs(terrH(x+8,z)-g)<(k<40?3:8)&&Math.abs(terrH(x,z+8)-g)<(k<40?3:8)){kx=x;kz=z;break}}
    return{town:T.id,cells,kid:cells.indexOf(c),kx,kz,own:FACS.includes(own)?own:null,st:'offer',t:0,found:0,aboard:0,press:false,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function nqStart(){if(nqOf())return null;const J=nqMake();if(!J)return null;CAR.nq=J;radio('ops','ops.nq_call',{town:siteName(J.town)});nqMarks();saveCareer();return J}
function nqTake(){const J=nqOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.nq_take',{h:NQ_LOW,v:NQ_SLOW});nqEnts();nqMarks();saveCareer();return'ok'}
function nqPress(h){const J=nqOf();if(!J||J.st!=='on'||J.press||J.aboard)return'no';if(h&&freeSeats(h)<2){radio('pilot','pilot.nq_full');return'full'}J.press=true;const cr=J.per*3;money(cr);deed('greed',1);radio('pilot','pilot.nq_press',{cr:nf(cr)});logE('log.nq_press',{cr:nf(cr)});saveCareer();return'ok'}
function nqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.nq2);const J=nqOf();if(!J)return;const T=SITE[J.town];
  if(J.st==='offer'){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.nq_town',nq2:1});return}if(J.aboard){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.nq_home',nq2:1});return}
  if(J.found){G.marks.push({x:J.kx,z:J.kz,k:'mark.nq_kid',nq2:1});return}for(const c of J.cells)if(!c.seen)G.marks.push({x:c.x,z:c.z,k:'mark.nq_cell',nq2:1})}
function nqEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='nqkid');const J=nqOf();if(!J||J.st==='offer'||J.aboard)return;G.ents.push({k:'nqkid',x:J.kx,y:terrH(J.kx,J.kz),z:J.kz})}
function nqLift(h){const J=nqOf();if(!J||J.st!=='on'||!J.found||J.aboard)return'no';if(h&&freeSeats(h)<1){radio('pilot','pilot.nq_full');return'full'}J.aboard=1;radio('ops','ops.nq_lifted');nqEnts();nqMarks();saveCareer();return'ok'}
function nqHome(h){const J=nqOf();if(!J||J.st!=='on'||!J.aboard)return'no';let cr=J.per*4;if(J.t<=NQ_QUICK)cr+=J.per;money(cr);addXP(18);deed('mercy',1);
  if(J.own)addRep(J.own,J.press?-1:2,true);radio('ops',J.press?'ops.nq_home_press':'ops.nq_home',{cr:nf(cr)});logE('log.nq_home',{cr:nf(cr)});nqEnd(J.press?'press':'found');return'ok'}
function nqEnd(how){const J=nqOf();if(!J)return;if(how==='late')radio('ops','ops.nq_late');CAR.nqN=(CAR.nqN||0)+1;CAR.nqK=CAR.nqK||{found:0,press:0,late:0};if(CAR.nqK[how]!=null)CAR.nqK[how]++;
  CAR.nq=null;if(G)G.ents=G.ents.filter(e=>e.k!=='nqkid');nqMarks();saveCareer()}
function nqAction(h){const J=nqOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;
  if(J.found&&!J.aboard&&Math.hypot(h.x-J.kx,h.z-J.kz)<NQ_NEAR)return{k:'act.nq_lift',v:{},fn:()=>nqLift(h)};
  const T=SITE[J.town];if(J.aboard&&T&&Math.hypot(h.x-T.x,h.z-T.z)<NQ_TOWN)return{k:'act.nq_home',v:{},fn:()=>nqHome(h)};return null}
function updSearch(dt){const J=nqOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!J.aboard&&!G.ents.some(e=>e.k==='nqkid'))nqEnts();if(!G.marks.some(k=>k.nq2))nqMarks();J.t+=dt;
  if(J.t>=NQ_LIMIT){nqEnd('late');return}const h=HL;if(!h||h.kind!=='heli'||!h.alive||J.found||h.onGround)return;const agl=h.y-terrH(h.x,h.z),sp=Math.hypot(h.vx||0,h.vz||0);
  J.cells.forEach((c,i)=>{if(c.seen||Math.hypot(h.x-c.x,h.z-c.z)>NQ_SEE)return;if(agl>NQ_LOW||sp>NQ_SLOW){G.prompt={k:'ui.nq_how',v:{h:NQ_LOW,v:NQ_SLOW},age:0};return}
    c.seen=1;if(i===J.kid){J.found=1;radio('ops','ops.nq_found');addLight(J.kx,terrH(J.kx,J.kz)+3,J.kz,60,[1,.5,.2],20)}else radio('ops','ops.nq_empty',{n:J.cells.filter(x=>!x.seen).length});nqMarks();saveCareer()})}
function nqDay(){const J=nqOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.nq=null;nqMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)nqStart()}
function nqHTML(){const J=nqOf();if(!J&&!CAR.nqN)return'';const K=CAR.nqK||{found:0,press:0,late:0};let s=`<div class="item"><b>${th('nq.title')}</b>`+(CAR.nqN?` ${chip(th('nq.n',{a:K.found,b:K.press,c:K.late}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('nq.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('nq.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('nq.take'),()=>{nqTake();renderUI()},{k:'nqtake'})+'</div>';
  const sl=Math.max(0,Math.round(NQ_LIMIT-J.t));s+=`<p>${J.aboard?th('nq.home',{town:siteName(J.town),s:sl}):J.found?th('nq.land',{s:sl}):th('nq.on',{a:J.cells.filter(c=>c.seen).length,h:NQ_LOW,v:NQ_SLOW,s:sl})}</p>`;
  if(J.press)return s+`<p>${th('nq.pressing')}</p></div>`;if(J.aboard)return s+'</div>';return s+B(th('nq.press',{cr:nf(J.per*3)}),()=>{nqPress(HL);renderUI()},{k:'nqpress'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+nqHTML()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.nq;return fs(h)-(J&&J.st==='on'&&h===HL?J.aboard+(J.press?1:0):0)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='nqkid')return d2(e,s);const J=nqOf();if(!J||!J.found)return;drawMesh(MESH.soldier,model(e.x,e.y,e.z,0,0,0,.6,.6,.6),[.9,.3,.2])}}
