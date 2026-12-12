// ---------------------------------------------------------------- airframe wear: engine, gearbox and rotor wear out with hours and abuse, and fail if you let them
const WRC=['eng','box','rot'];
function wrOf(g){if(!g)return null;return g.wr||(g.wr={eng:0,box:0,rot:0})}
function wrAdd(g,c,n){const W=wrOf(g);if(W)W[c]=clamp(W[c]+n,0,100)}
function wrFail(h,c){const g=h.g;if(!g)return;G.wrFailT=8;
  if(c==='eng'){h.engHP=Math.max(0,h.engHP-45);if(h.engHP<=0)h.eng=false;radio('pilot','pilot.wr_eng');rumble(.5,.4)}
  else if(c==='box'){if(G.chip>0)return;G.chip=45;radio('pilot','pilot.wr_chip')}
  else{G.vib=6;radio('pilot','pilot.wr_rot')}}
function updWear(dt){const h=HL;if(!G||state!=='play'||!h||!h.alive||h.kind!=='heli'||!h.g)return;const g=h.g;
  if(G.wrFailT>0)G.wrFailT-=dt;
  if(!h.onGround&&h.eng){const mech=(h.mercs||[]).some(m=>m.role==='mechanic')?.7:1;const k=dt*mech;
    wrAdd(g,'eng',(.02+(h.thrust>1.45?.06:0))*k);wrAdd(g,'box',(.016+(h.thrust>1.45?.05:0))*k);wrAdd(g,'rot',(.014+(Math.hypot(h.vx,h.vz)>60?.03:0))*k);G.wrVy=h.vy}
  if(h.onGround&&G.wrAir&&G.wrVy<-4.2){const n=(-G.wrVy-4)*2.5;wrAdd(g,'box',n);wrAdd(g,'rot',n*.6)}
  G.wrAir=!h.onGround;if(h.onGround)G.wrVy=0;
  const W=wrOf(g);if(!h.onGround&&!(G.wrFailT>0))for(const c of WRC)if(W[c]>70&&Math.random()<dt*(W[c]-70)/30*.004){wrFail(h,c);break}
  if(G.chip>0){if(h.onGround){G.chip=0;radio('pilot','pilot.wr_chip_ok')}else{G.chip-=dt;G.chipP=(G.chipP||0)-dt;if(G.chipP<=0){G.chipP=5;G.prompt={k:'ui.wr_chip',v:{count:Math.ceil(G.chip)},age:0}}
    if(G.chip<=0){h.engHP=0;h.eng=false;radio('pilot','pilot.wr_seized');wrAdd(g,'box',10)}}}
  if(G.vib>0){G.vib-=dt;rumble(.18,.1);if(!h.onGround){h.w[0]+=rnd(-.4,.4)*dt*8;h.w[2]+=rnd(-.4,.4)*dt*8}}}
function wrCost(g,c){const w=wrOf(g)[c];const n=Math.ceil(w/20);return{parts:n,cr:n*120}}
function wrFix(g,c){const W=wrOf(g),q=wrCost(g,c);if(!q.parts)return'none';if(partsN()>=q.parts){storeTake('parts',q.parts)}else{if(!canPay(q.cr*2))return'cr';money(-q.cr*2)}
  if(!canPay(q.cr))return'cr';money(-q.cr);W[c]=0;logE('log.wr_fixed',{part:t('wr.'+c),veh:vehLabel(g)});saveCareer();return'ok'}
function wearDay(){const n=staffN('mechanic');if(!n)return;for(const g of CAR.gar)if(g.wr)for(const c of WRC)g.wr[c]=Math.max(0,g.wr[c]-3*n)}
function wearHTML(){const g=activeVeh();if(!g||!VEH[g.v]||VEH[g.v].kind!=='heli')return'';const W=wrOf(g),atBase=!HL||!HL.alive||where()==='base';
  let h=`<h3>${th('wr.title',{veh:vehLabel(g)})}</h3><div class="item"><p class="small">${th('wr.note')}</p>`;
  for(const c of WRC){const q=wrCost(g,c);h+=`<p>${th('wr.'+c)} ${barH(W[c]/100,W[c]>70?'#ff7a6a':W[c]>40?'#ffd35a':'#9effb0')} ${Math.round(W[c])}%</p>`;
    if(q.parts)h+=B(th('wr.fix',{part:t('wr.'+c),count:q.parts,cr:nf(q.cr)}),()=>{const r=wrFix(g,c);if(r==='cr')toast(t('ui.need_cr',{cr:nf(q.cr*(partsN()>=q.parts?1:3))}));renderUI()},{k:'wro'+c,off:!atBase})}
  if(!atBase)h+=`<p class="small dim">${th('wr.at_base')}</p>`;return h+'</div>'}
{const gg=TAB.garage;TAB.garage=()=>gg()+wearHTML()}
