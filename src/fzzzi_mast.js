// ---------------------------------------------------------------- radio masts: buy a kit in town, set masts on high ground, lease the airtime for a daily income. Storms knock them down and saboteurs come for them, so the network needs a pilot who keeps it up
const MAST_KIT=800,MAST_PAY=60,MAST_MINH=110;
const mastsOf=()=>{if(!CAR.masts)CAR.masts=[];return CAR.masts};
const mastName=i=>t('mast.name',{n:i+1});
function mastSpot(x,z){if(terrH(x,z)<MAST_MINH)return'low';if(SITES.some(s=>Math.hypot(s.x-x,s.z-z)<(s.ro||200)+900))return'town';if(mastsOf().some(m=>Math.hypot(m.x-x,m.z-z)<1500))return'near';return'ok'}
function mastBuy(){if(!pchTown()||!canPay(MAST_KIT))return 0;money(-MAST_KIT);CAR.mastKit=(CAR.mastKit||0)+1;logE('log.mast_kit',{cr:nf(MAST_KIT)});saveCareer();return 1}
function mastBuild(h){if(!(CAR.mastKit>0))return 0;const w=mastSpot(h.x,h.z);if(w!=='ok')return 0;CAR.mastKit--;mastsOf().push({x:+h.x.toFixed(1),z:+h.z.toFixed(1),ok:1,sab:0,sabSp:0,built:CAR.day});addXP(20);
  radio('pilot','pilot.mast_up',{name:mastName(mastsOf().length-1)});logE('log.mast_up',{name:mastName(mastsOf().length-1)});mastMarks();saveCareer();return 1}
function mastMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.mast);mastsOf().forEach((m,i)=>{if(!m.ok||m.sab)G.marks.push({x:m.x,z:m.z,k:m.sab?'mark.mast_sab':'mark.mast_down',mast:1})})}
function mastAlive(i){return G?G.ents.filter(e=>e.grp==='mast'+i&&e.hp>0&&!e.gone).length:0}
function updMast(dt){if(!G||state!=='play'||!CAR)return;const M=mastsOf();if(!M.length)return;const h=HL;if(!h)return;
  if(!G.marks||(M.some(m=>!m.ok||m.sab)&&!G.marks.some(k=>k.mast)))mastMarks();
  for(let i=0;i<M.length;i++){const m=M[i],d=Math.hypot(m.x-h.x,m.z-h.z);if(d<3000&&!G.ents.some(e=>e.k==='mast'&&e.i===i))G.ents.push({k:'mast',i,x:m.x,z:m.z,y:groundAt(m.x,m.z)});
    if(m.sab&&!m.sabSp&&d<600&&h.alive){m.sabSp=1;for(let j=0;j<m.sab;j++){const a=rnd(0,TAU),e=infantry(m.x+Math.cos(a)*rnd(10,40),m.z+Math.sin(a)*rnd(10,40),'e',null);e.fac=m.by||'front';e.hunt=1;e.grp='mast'+i;G.ents.push(e)}radio('pilot','pilot.mast_sab',{name:mastName(i),count:m.sab})}
    if(m.sab&&m.sabSp&&!mastAlive(i)){m.sab=0;m.sabSp=0;addRep('auth',1,true);radio('ops','ops.mast_safe',{name:mastName(i)});mastMarks();saveCareer()}}}
function mastAction(h){if(!G||!landedOK(h))return null;const M=mastsOf();
  for(let i=0;i<M.length;i++){const m=M[i];if(!m.ok&&!m.sab&&Math.hypot(m.x-h.x,m.z-h.z)<45)return{k:'act.mast_fix',v:{name:mastName(i)},fn:()=>{const H=holdOf();if((H.parts||0)<1){G.prompt={k:'ui.mast_parts',age:0};return}H.parts-=1;m.ok=1;addXP(10);radio('pilot','pilot.mast_fixed',{name:mastName(i)});mastMarks();saveCareer()}}}
  if(CAR.mastKit>0&&!SITES.some(s=>atTown(h,s.id))){const w=mastSpot(h.x,h.z);if(w==='ok')return{k:'act.mast_build',fn:()=>mastBuild(h)};G.prompt={k:'ui.mast_'+w,v:{n:MAST_MINH},age:0}}return null}
function mastDay(){const M=mastsOf();if(!M.length)return;let up=0;const storm=wevOn('storm');
  for(let i=M.length-1;i>=0;i--){const m=M[i];if(m.sab){if(m.sabDay!=null&&CAR.day>m.sabDay){M.splice(i,1);if(G)G.ents=G.ents.filter(e=>!(e.k==='mast')&&e.grp!=='mast'+i);radio('ops','ops.mast_lost',{name:mastName(i)});logE('log.mast_lost',{name:mastName(i)});continue}}
    if(m.ok&&storm&&Math.random()<.25){m.ok=0;radio('ops','ops.mast_down',{name:mastName(i)})}if(m.ok&&!m.sab)up++}
  if(up){const cr=up*MAST_PAY+(up>=3?up*20:0);money(cr);CAR.mastEarn=(CAR.mastEarn||0)+cr}
  if(M.length&&Math.random()<.08+M.length*.02){const i=Math.random()*M.length|0,m=M[i];if(!m.sab){m.sab=2+(Math.random()*3|0);m.sabSp=0;m.sabDay=CAR.day;m.by=Math.random()<.5?'front':'salt';radio('ops','ops.mast_threat',{name:mastName(i)})}}
  mastMarks()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='mast')return d2(e,s);const m=mastsOf()[e.i];if(!m)return;
  if(m.ok)drawMesh(MESH.mast,model(e.x,e.y,e.z,0,0,0,1,1,1),[.8,.8,.82]);else drawMesh(MESH.mast,model(e.x+6,e.y+.5,e.z,0,0,Math.PI/2-.08,1,1,1),[.5,.5,.5]);
  drawMesh(MESH.crate,model(e.x+2.5,e.y,e.z+2,0,0,0,1.4,1,1),[.55,.6,.5])}}
function mastHTML(){const M=mastsOf();const tw=HL&&pchTown();if(!M.length&&!CAR.mastKit&&!tw)return'';const up=M.filter(m=>m.ok&&!m.sab).length;
  let s=`<div class="item"><b>${th('mast.title')}</b>`+(CAR.mastEarn?` ${chip(th('mast.earned',{cr:nf(CAR.mastEarn)}),'#d8e4ff')}`:'');
  s+=`<p>${th(M.length?'mast.have':'mast.none',{count:M.length,up,cr:nf(up*MAST_PAY+(up>=3?up*20:0))})}</p>`;
  M.forEach((m,i)=>{if(!m.ok||m.sab)s+=`<p class="small">${th(m.sab?'mast.sab':'mast.down',{name:mastName(i)})}</p>`});
  if(CAR.mastKit)s+=`<p class="small">${th('mast.kit',{count:CAR.mastKit,n:MAST_MINH})}</p>`;
  if(tw)s+=B(th('mast.buy',{cr:nf(MAST_KIT)}),()=>{mastBuy();renderUI()},{k:'mstk',off:!canPay(MAST_KIT)});return s+'</div>'}
{const gg=TAB.garage;TAB.garage=()=>gg()+mastHTML()}
