// ---------------------------------------------------------------- burn scar seeding: last season's fire left a bare black hillside. Two buyers want it seeded from the air: the mining company pays for trees (good for its name), the farmers pay for grass (good for their cattle). Pick one, load hoppers at base and fly low passes over each patch of the scar
const rgOf=()=>CAR&&CAR.rg||null;
const RG_CELL=120,RG_HOLD=1.5,RG_HOP=6,RG_NEED=10;
function rgMake(){const B=SITE.base;if(!B)return null;for(let k=0;k<30;k++){const a=rnd(0,TAU),d=rnd(900,2500),cx=B.x+Math.cos(a)*d,cz=B.z+Math.sin(a)*d;
    if(Math.hypot(cx,cz)>MAPR-600||terrH(cx,cz)<=WATER+2||SITES.some(s=>Math.hypot(s.x-cx,s.z-cz)<450))continue;const C=[];
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=cx+(i-1.5)*RG_CELL,z=cz+(j-1)*RG_CELL;if(terrH(x,z)>WATER+1)C.push({x,z,done:0,t:0})}
    if(C.length>=RG_NEED)return{x:cx,z:cz,cells:C,per:Math.round((60+CAR.pilot.lvl*5)/10)*10,kind:'',st:'pick',hop:0,due:CAR.day+3}}return null}
function rgStart(){if(rgOf())return null;const J=rgMake();if(!J)return null;CAR.rg=J;radio('ops','ops.rg_call');rgMarks();if(G)G.rgSp=0;saveCareer();return J}
function rgMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.rg2);const J=rgOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:'mark.rg',rg2:1});
  if((J.st==='seed'&&!J.hop)||J.st==='done'){const B=SITE.base;if(B)G.marks.push({x:B.x,z:B.z,k:'mark.rg_base',rg2:1})}}
function rgSpawn(){if(!G)return;G.rgSp=1;G.ents=G.ents.filter(e=>e.k!=='rgcell');const J=rgOf();if(J)J.cells.forEach((c,i)=>G.ents.push({k:'rgcell',x:c.x,z:c.z,y:terrH(c.x,c.z),i}))}
function rgPick(kind){const J=rgOf();if(!J||J.st!=='pick'||(kind!=='tree'&&kind!=='grass'))return'no';J.kind=kind;J.st='seed';radio('ops',kind==='tree'?'ops.rg_tree':'ops.rg_grass');rgMarks();saveCareer();return'ok'}
function rgLoad(h){const J=rgOf();if(!J||J.st!=='seed'||J.hop)return'no';if(h&&freeSeats(h)<2)return'seats';J.hop=RG_HOP;radio('pilot','pilot.rg_load',{count:RG_HOP});rgMarks();saveCareer();return'ok'}
function rgDone(){const J=rgOf();return J?J.cells.filter(c=>c.done).length:0}
function rgHand(){const J=rgOf();if(!J||J.st!=='done')return 0;const n=rgDone(),tree=J.kind==='tree',cr=Math.round(J.per*(tree?6:5)*n/J.cells.length);money(cr);addXP(30);
  if(tree){addRep('corv',2,true);addRep('relief',1,true)}else{addRep('front',2,true);addRep('corv',-1,true)}
  radio('ops',tree?'ops.rg_paid_tree':'ops.rg_paid_grass',{cr:nf(cr)});logE('log.rg',{count:n,cr:nf(cr)});CAR.rgN=(CAR.rgN||0)+1;CAR.rgK=CAR.rgK||{tree:0,grass:0};CAR.rgK[J.kind]++;
  CAR.rg=null;if(G)G.ents=G.ents.filter(e=>e.k!=='rgcell');rgMarks();saveCareer();return cr}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.rg;return fs(h)-(J&&J.hop>0?2:0)}}
function rgAction(h){const J=rgOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h)||where()!=='base')return null;
  if(J.st==='seed'&&!J.hop)return{k:'act.rg_load',v:{count:RG_HOP},fn:()=>rgLoad(h)};if(J.st==='done')return{k:'act.rg_hand',v:{count:rgDone()},fn:()=>rgHand()};return null}
function updRegrow(dt){const J=rgOf();if(!J||!G||state!=='play')return;if(!G.rgSp)rgSpawn();if(!G.marks.some(k=>k.rg2))rgMarks();if(J.st!=='seed'||!J.hop)return;
  const h=HL;if(!h||h.kind!=='heli'||h.onGround)return;for(const c of J.cells){if(c.done)continue;if(Math.abs(h.x-c.x)>RG_CELL/2||Math.abs(h.z-c.z)>RG_CELL/2){c.t=0;continue}
    const agl=h.y-terrH(h.x,h.z);if(agl>40||Math.hypot(h.vx,h.vz)>20){c.t=0;G.prompt={k:'ui.rg_low',age:0};return}c.t+=dt;G.prompt={k:'ui.rg_seed',v:{p:Math.min(100,Math.round(c.t/RG_HOLD*100))},age:0};
    if(Math.random()<dt*8)emit(h.x+rnd(-3,3),h.y-2,h.z+rnd(-3,3),rnd(-1,1),-4,rnd(-1,1),2,.4,.2,.7,.6,.35,.5,2,.5);
    if(c.t>=RG_HOLD){c.done=1;J.hop--;const n=rgDone();if(n>=RG_NEED){J.st='done';J.hop=0;radio('pilot','pilot.rg_enough',{count:n})}else if(!J.hop)radio('pilot','pilot.rg_empty',{count:RG_NEED-n});rgMarks();saveCareer()}return}}
function rgDay(){const J=rgOf();if(J){if(J.st!=='done'&&CAR.day>J.due){radio('ops','ops.rg_gone');CAR.rg=null;if(G)G.ents=G.ents.filter(e=>e.k!=='rgcell');rgMarks();saveCareer()}return}
  const se=seasonOf&&seasonOf();if((se==='autumn'||se==='spring')&&CAR.day>6&&Math.random()<.05)rgStart()}
function rgHTML(){const J=rgOf();if(!J&&!CAR.rgN)return'';const K=CAR.rgK||{tree:0,grass:0};let s=`<div class="item"><b>${th('rg.title')}</b>`+(CAR.rgN?` ${chip(th('rg.n',{t:K.tree,g:K.grass}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('rg.none')}</p></div>`;if(J.st==='pick')return s+`<p>${th('rg.pick',{tree:nf(J.per*6),grass:nf(J.per*5)})}</p>`+B(th('rg.tree'),()=>{rgPick('tree');renderUI()},{k:'rgtree'})+B(th('rg.grass'),()=>{rgPick('grass');renderUI()},{k:'rggrass'})+'</div>';
  if(J.st==='done')return s+`<p>${th('rg.done',{count:rgDone()})}</p></div>`;return s+`<p>${th(J.kind==='tree'?'rg.seed_tree':'rg.seed_grass',{count:rgDone(),need:RG_NEED,hop:J.hop})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+rgHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='rgcell')return d2(e,s);const J=rgOf(),c=J&&J.cells[e.i];const ok=c&&c.done;drawMesh(MESH.pad,model(e.x,e.y+.15,e.z,0,0,0,RG_CELL/12,.03,RG_CELL/12),ok?[.35,.5,.2]:[.12,.1,.09]);
  if(!ok)for(let i=0;i<3;i++)drawMesh(MESH.pole,model(e.x-30+i*28,e.y,e.z+((i*17)%23)-10,0,i*.5,0,.25,3,.25),[.08,.07,.06])}}
