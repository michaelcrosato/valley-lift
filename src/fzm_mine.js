// ---------------------------------------------------------------- prospecting: sweep the hills low and slow with survey gear, find a seam, stake a claim, dig it
const prosOf=()=>{if(!CAR)return null;if(!CAR.pros){const L=[];for(let i=0;i<60&&L.length<7;i++){const a=rnd(0,TAU),r=rnd(900,MAPR*.85),x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(terrH(x,z)<WATER+25||SITES.some(s=>Math.hypot(s.x-x,s.z-z)<500)||L.some(d=>Math.hypot(d.x-x,d.z-z)<900))continue;L.push({id:uid(),x,z,rich:rnd(.7,1.6),found:0,mine:0})}CAR.pros={gear:0,dep:L}}return CAR.pros};
const minesOf=()=>prosOf().dep.filter(d=>d.mine);
function prosGear(){const P=prosOf();if(P.gear)return'have';if(!canPay(1500))return'cr';money(-1500);P.gear=1;logE('log.pros_gear');saveCareer();return'ok'}
function prosMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.pros);G.ents=G.ents.filter(e=>e.k!=='mine');for(const d of prosOf().dep){if(d.found)G.marks.push({x:d.x,z:d.z,k:d.mine?'mark.mine':'mark.seam',pros:1});if(d.mine)G.ents.push({k:'mine',x:d.x,z:d.z,y:groundAt(d.x,d.z)})}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='mine')return d2(e,s);drawMesh(MESH.cont,model(e.x,e.y,e.z,.5,0,0,1),[.7,.6,.45]);drawMesh(MESH.tent,model(e.x+7,groundAt(e.x+7,e.z+4),e.z+4,1.2,0,0,1),W1);drawMesh(MESH.drum,model(e.x-5,groundAt(e.x-5,e.z),e.z,0,0,0,1),[.5,.45,.35])}}
function updPros(dt){const P=prosOf();if(!P||!G||state!=='play')return;if(G.prosMk!==G.ents){G.prosMk=G.ents;prosMarks()}const h=HL;if(!P.gear||!h||!h.alive||h.onGround||h.kind!=='heli')return;
  const agl=h.y-terrH(h.x,h.z),sp=Math.hypot(h.vx,h.vz);if(agl>60||sp>30)return;let best=null,bd=1e9;for(const d of P.dep){if(d.found)continue;const r=Math.hypot(d.x-h.x,d.z-h.z);if(r<bd){bd=r;best=d}}
  if(!best||bd>320)return;if(bd<70){best.found=1;addXP(60);radio('pilot','pilot.pros_found');logE('log.pros_found');prosMarks();saveCareer();return}
  G.prosT=(G.prosT||0)-dt;if(G.prosT<=0){G.prosT=3;G.prompt={k:bd<160?'ui.pros_strong':'ui.pros_weak',age:0};SFX.radio&&SFX.radio()}}
function prosAction(h){const P=prosOf();if(!P||!landedOK(h))return null;const d=P.dep.find(x=>x.found&&!x.mine&&Math.hypot(x.x-h.x,x.z-h.z)<60);if(!d)return null;
  return{k:'act.mine_claim',v:{cr:nf(2000)},fn:()=>{if(partsN()<2||!canPay(2000)){G.prompt={k:'ui.mine_need',age:0};return}storeTake('parts',2);money(-2000);d.mine=1;d.day=CAR.day;
    const s=SITES.filter(x=>FAC[x.own]&&x.own!=='you').sort((a,b)=>Math.hypot(a.x-d.x,a.z-d.z)-Math.hypot(b.x-d.x,b.z-d.z))[0];d.f=s?s.own:null;prosMarks();logE('log.mine_open');
    if(d.f)addDecision('royalty',{fac:facName(d.f)},{id:d.id},['pay','refuse']);saveCareer()}}}
EVR.royalty=(o,d)=>{const m=prosOf().dep.find(x=>x.id===d.id);if(!m)return;m.roy=o==='pay'?1:0;if(!m.roy&&m.f){addRep(m.f,-5,true);ldrMem(m.f,'mem.mine_refused')}else if(m.f)addRep(m.f,2,true)};
function mineDay(){if(!CAR.pros)return;for(const d of minesOf()){if(d.wreck){if(CAR.day>=d.wreck){d.wreck=0;logE('log.mine_fixed')}continue}
  const n=Math.max(1,Math.round(rnd(1,2.4)*d.rich*(seasonOf()==='winter'?.6:1)));storeAdd('ore',n);if(d.roy&&d.f)money(-Math.round(n*GOODS.ore.p*.1));
  if(!d.roy&&d.f&&FAC[d.f]&&Math.random()<.07){d.wreck=CAR.day+3;logE('log.mine_raided',{fac:facName(d.f)})}}}
function mineHTML(){const P=prosOf();if(!P)return'';const f=P.dep.filter(d=>d.found).length,M=minesOf();
  let h=`<div class="item"><b>${th('pros.title')}</b><p class="small">${th(P.gear?'pros.how':'pros.note')}</p>`;
  if(!P.gear)h+=B(th('pros.buy',{cr:nf(1500)}),()=>{const r=prosGear();if(r==='cr')toast(t('ui.need_cr',{cr:nf(1500)}));renderUI()},{k:'prsg'});
  else h+=`<p>${th('pros.count',{found:f,count:M.length})}</p>`;
  for(const d of M)h+=`<p class="small">${th(d.wreck?'pros.mine_wreck':'pros.mine',{fac:d.f?facName(d.f):'-'})} ${d.roy?chip(th('pros.roy'),'#9effb0'):d.f?chip(th('pros.noroy'),'#ff7a6a'):''}</p>`;
  return h+'</div>'}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+mineHTML()}
