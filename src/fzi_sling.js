// ---------------------------------------------------------------- sling loads: a heavy thing on a long line under the helicopter, swinging, pulling you down
const LIFTK={gen:{m:900,mesh:'crate',sc:2.6,tint:[.55,.6,.45]},tank:{m:700,mesh:'crate',sc:2.2,tint:[.45,.55,.75]},truck:{m:1400,mesh:'truck',sc:1,tint:[.75,.72,.62]},bridge:{m:1100,mesh:'crate',sc:3,tint:[.6,.5,.4]},wreck:{m:1200,mesh:'wreck',sc:1.4,tint:[.4,.38,.35]}};
const ROPE=16,HELIM=2600;
const liftOf=()=>CAR&&CAR.lift||null;
function liftMake(){const kinds=Object.keys(LIFTK),k=pick(kinds);const src=pick(SITES.filter(s=>s.type!=='base'&&FAC[s.own]&&s.own!=='you'&&!hostileTo(s.own)))||pick(SITES.filter(s=>s.type!=='base'));if(!src)return null;
  const dst=pick(SITES.filter(s=>s!==src&&s.type!=='base'&&dist2(s,src)>1200&&dist2(s,src)<4200));if(!dst)return null;const p=landSpot(src.x,src.z,rnd(70,130)),q=landSpot(dst.x,dst.z,rnd(60,110));if(!p||!q)return null;
  const f=src.own==='you'?(FAC[dst.own]&&dst.own!=='you'?dst.own:pick(FACS)):src.own;
  return{k,f,src:src.id,dst:dst.id,x:p.x,z:p.z,dx:q.x,dz:q.z,pay:Math.round((1200+dist2(src,dst)*.55+CAR.pilot.lvl*100)*(LIFTK[k].m/1000)/50)*50,due:CAR.day+3,hp:100,id:uid()}}
function liftDay(){const L=liftOf();if(L&&CAR.day>L.due){liftEnd('late');}
  if(!liftOf()){if(CAR.liftOffer&&CAR.day>CAR.liftOffer.due-1)CAR.liftOffer=null;if(!CAR.liftOffer&&Math.random()<.4)CAR.liftOffer=liftMake()}}
function liftTake(){const o=CAR.liftOffer;if(!o||liftOf())return'no';CAR.lift=o;CAR.liftOffer=null;o.due=CAR.day+3;radio('fac:'+o.f,'fac.lift_go',{what:t('lift.k.'+o.k),place:siteName(o.dst)});liftMarks();return'ok'}
function liftEnd(why){const L=liftOf();if(!L)return;CAR.lift=null;if(G){G.ents=G.ents.filter(e=>e.k!=='sload');G.sling=null}liftMarks();
  if(why==='done'){const pay=Math.round(L.pay*L.hp/100/50)*50;money(pay);addRep(L.f,L.hp>=80?5:2,true);addXP(60);logE('log.lift_done',{what:t('lift.k.'+L.k),place:siteName(L.dst),cr:nf(pay),n:Math.round(L.hp)})}
  else{addRep(L.f,-3,true);logE('log.lift_'+why,{what:t('lift.k.'+L.k)})}saveCareer()}
function liftMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.lift);const L=liftOf();if(!L)return;
  if(!G.sling)G.marks.push({x:L.x,z:L.z,k:'mark.lift_load',lift:1});G.marks.push({x:L.dx,z:L.dz,k:'mark.lift_drop',lift:1})}
function liftEnt(){const L=liftOf();if(!L||!G)return null;let e=G.ents.find(x=>x.k==='sload');if(!e){const K=LIFTK[L.k];e={k:'sload',x:L.x,z:L.z,y:groundAt(L.x,L.z)+.8,vx:0,vy:0,vz:0,ry:rnd(0,TAU),mesh:K.mesh,sc:K.sc,tint:K.tint};G.ents.push(e)}return e}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='sload'){drawMesh(MESH[e.mesh]||MESH.crate,model(e.x,e.y,e.z,e.ry||0,0,0,e.sc||2),e.tint||W1);return}return d2(e,s)}}
function updLift(dt){const L=liftOf();if(!L||!G||state!=='play')return;if(G.liftMk!==G.ents){G.liftMk=G.ents;liftMarks()}const e=liftEnt(),h=HL;if(!e)return;
  if(G.sling&&(!h||!h.alive||h.kind!=='heli')){G.sling=null;liftMarks()}
  const gy=groundAt(e.x,e.z)+.8;
  if(G.sling){const ax=h.x-h.ay[0]*1.5,ay=h.y-h.ay[1]*1.5,az=h.z-h.ay[2]*1.5,M=LIFTK[L.k].m;
    e.vy-=9.8*dt;const dr=1-Math.min(1,.25*dt);e.vx*=dr;e.vy*=dr;e.vz*=dr;e.x+=e.vx*dt;e.y+=e.vy*dt;e.z+=e.vz*dt;
    let dx=e.x-ax,dy=e.y-ay,dz=e.z-az,d=Math.hypot(dx,dy,dz)||1;
    if(d>ROPE){dx/=d;dy/=d;dz/=d;e.x=ax+dx*ROPE;e.y=ay+dy*ROPE;e.z=az+dz*ROPE;const vr=(e.vx-h.vx)*dx+(e.vy-h.vy)*dy+(e.vz-h.vz)*dz;
      if(vr>0){const kl=HELIM/(HELIM+M),kh=M/(HELIM+M);e.vx-=dx*vr*kl;e.vy-=dy*vr*kl;e.vz-=dz*vr*kl;if(!h.onGround){h.vx+=dx*vr*kh;h.vy+=dy*vr*kh;h.vz+=dz*vr*kh}}}
    e.ry+=dt*.3;
    G.ropeT=(G.ropeT||0)-dt;if(G.ropeT<=0){G.ropeT=.03;for(let i=1;i<8;i++){const f=i/8;emit(ax+(e.x-ax)*f,ay+(e.y-ay)*f+1,az+(e.z-az)*f,0,0,0,.05,.12,.12,.15,.14,.12,0,0,0)}}}
  if(e.y<gy){const imp=-e.vy;if(G.sling&&imp>6){L.hp=Math.max(0,L.hp-(imp-6)*9);SFX.thump&&SFX.thump(.8);radio('pilot','pilot.lift_bang');if(L.hp<=0){emit(e.x,e.y+1,e.z,0,4,0,2,3,8,.4,.38,.35,.4,2,-.2);return liftEnd('broken')}}
    e.y=gy;e.vy=Math.max(0,e.vy);const fr=Math.pow(.1,dt);e.vx*=fr;e.vz*=fr}
  if(!G.sling){L.x=e.x;L.z=e.z;e.vx=e.vz=0}
  if(G.sling&&e.y<gy+.3&&Math.hypot(e.x-L.dx,e.z-L.dz)<30&&Math.hypot(e.vx,e.vz)<3){G.sling=null;radio('pilot','pilot.lift_set');liftEnd('done')}}
function liftAction(h){const L=liftOf();if(!L||!G||h.kind!=='heli')return null;const e=liftEnt();if(!e)return null;
  if(G.sling)return{k:'act.sling_drop',fn:()=>{G.sling=null;liftMarks();radio('pilot','pilot.lift_cut')}};
  if(h.onGround)return null;const hd=Math.hypot(e.x-h.x,e.z-h.z),ag=h.y-e.y;
  if(hd<14&&ag>3&&ag<ROPE+8&&Math.hypot(h.vx,h.vz)<5)return{k:'act.sling_hook',v:{what:t('lift.k.'+L.k)},fn:()=>{G.sling=1;e.vx=h.vx;e.vy=0;e.vz=h.vz;liftMarks();radio('pilot','pilot.lift_hooked',{what:t('lift.k.'+L.k)})}};
  return null}
function liftHTML(){const L=liftOf(),o=CAR.liftOffer;if(!L&&!o)return'';let h=`<h3>${th('lift.title')}</h3><div class="item">`;
  if(L)h+=`<p>${th('lift.on',{what:t('lift.k.'+L.k),from:siteName(L.src),place:siteName(L.dst),cr:nf(L.pay),count:Math.max(0,L.due-CAR.day)})}</p>${barH(L.hp/100,L.hp>60?'#9effb0':'#ff7a6a')}<p class="small">${th('lift.how')}</p>`;
  else h+=`<p>${th('lift.offer',{what:t('lift.k.'+o.k),fac:facName(o.f),from:siteName(o.src),place:siteName(o.dst),cr:nf(o.pay),kg:nf(LIFTK[o.k].m)})}</p>`+B(th('lift.take'),()=>{liftTake();renderUI()},{k:'lftt',cls:'primary'});
  return h+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+liftHTML()}
