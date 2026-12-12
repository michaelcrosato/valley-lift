// ---------------------------------------------------------------- taken: one of your people is snatched, and you choose what they're worth
const hostOf=()=>CAR&&CAR.taken||null;
{const le=lifeEvents;lifeEvents=function(list,crew){le(list,crew);if(!hostOf()&&CAR.crew.filter(m=>m.st==='ok'&&!m.away).length>=2)list.push(['kidnap',.7])}}
{const rl=runLife;runLife=function(k){if(k!=='kidnap')return rl(k);startKidnap();return true}}
function startKidnap(f){if(hostOf())return null;const home=CAR.crew.filter(m=>m.st==='ok'&&!m.away);const m=pick(home);if(!m)return null;
  f=f||pick(FACS.filter(x=>FAC[x]&&x!=='relief'&&standing(x)!=='allied'))||pick(FACS.filter(x=>x!=='relief'));const b=SITE.base;const p=b&&landSpot(b.x,b.z,rnd(1500,2800));if(!p)return null;
  const H={m:m.id,f,x:p.x,z:p.z,day:CAR.day,due:CAR.day+4,cr:Math.round((1500+m.lvl*500)/50)*50};CAR.taken=H;m.away='kid';if(HL)HL.mercs=HL.mercs.filter(x=>x!==m);
  m.hist.push({d:CAR.day,k:'hist.kidnapped',v:{fac:facName(f)}});hostMarks();radio('fac:'+f,'fac.kidnap',{name:mercName(m),cr:nf(H.cr),count:H.due-CAR.day});logE('log.kidnap',{name:mercName(m),fac:facName(f)});return H}
function hostMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.host);const H=hostOf();if(H)G.marks.push({x:H.x,z:H.z,k:'mark.host',host:1})}
function hostEnd(back,how){const H=hostOf();if(!H)return;const m=crewById(H.m);CAR.taken=null;if(G){G.marks=(G.marks||[]).filter(k=>!k.host);G.ents=G.ents.filter(e=>e.grp!=='host'||e.hp>0);G.hostSp=0}
  if(!m)return;if(back){m.away=0;m.hist.push({d:CAR.day,k:'hist.'+how});logE('log.host_'+how,{name:mercName(m)})}}
function payHost(){const H=hostOf();if(!H)return'';if(!canPay(H.cr))return'cr';money(-H.cr);addRep(H.f,2,true);const m=crewById(H.m);if(m)m.mood=clamp(m.mood+8,0,100);hostEnd(true,'ransomed');saveCareer();return'ok'}
function hostDay(){const H=hostOf();if(!H||CAR.day<=H.due)return;const m=crewById(H.m);
  if(!m){CAR.taken=null;return}if(Math.random()<.5){CAR.taken=null;m.away=0;ldrMem(H.f,'mem.executed',{name:mercName(m)});mercDies(m,'hist.executed');moodAll(-10);if(G)G.marks=(G.marks||[]).filter(k=>!k.host)}
  else{m.st='hurt';m.hp=25;m.hurtT=0;m.mood=clamp(m.mood-25,0,100);hostEnd(true,'dumped');radio('ops','ops.host_dumped',{name:mercName(m)})}}
function updHostage(dt){const H=hostOf();if(!H||!G||state!=='play')return;const h=HL;if(!h||!h.alive)return;
  if(G.hostMk!==G.ents){G.hostMk=G.ents;hostMarks()}
  if(!G.hostSp&&Math.hypot(H.x-h.x,H.z-h.z)<900){G.hostSp=1;for(let i=0;i<6;i++){const a=rnd(0,TAU),d=rnd(15,60);let x=H.x+Math.cos(a)*d,z=H.z+Math.sin(a)*d;if(terrH(x,z)<WATER+1){x=H.x+i*3;z=H.z}
      const e=infantry(x,z,'e',null);e.fac=H.f;e.hunt=1;e.btyG=1;e.grp='host';G.ents.push(e)}radio('ops','ops.host_near')}}
function hostAction(h){const H=hostOf();if(!H||!landedOK(h)||Math.hypot(H.x-h.x,H.z-h.z)>50)return null;const m=crewById(H.m);if(!m)return null;
  if(G.ents.some(e=>e.grp==='host'&&e.hp>0&&Math.hypot(e.x-H.x,e.z-H.z)<220))return{k:'act.host_guarded',wait:1,fn:()=>{}};
  return{k:'act.host_free',v:{name:mercName(m)},fn:()=>{const free=h.S.seats-paxN(h)-h.crates*CRATE_SEATS;if(free>=1)h.mercs.push(m);m.mood=clamp(m.mood+20,0,100);bond(CAR.crew.filter(x=>x.st!=='dead'),5);deed('dare',1);
    addRep(H.f,-4,true);ldrMem(H.f,'mem.rescued',{name:mercName(m)});radio('m:'+mercName(m),'merc.host_thanks');hostEnd(true,'rescued');saveCareer()}}}
function hostHTML(){const H=hostOf();if(!H)return'';const m=crewById(H.m);if(!m)return'';const left=H.due-CAR.day;
  return`<h3>${th('host.title')}</h3><div class="item"><b>${th('host.who',{name:mercName(m),fac:facName(H.f)})}</b><p>${th('host.text',{cr:nf(H.cr)})}</p>
    <div class="tags">${chip(th('host.left',{count:Math.max(0,left)}),left<2?'#ff7a6a':'#ffd35a')}${chip(th('host.marked'))}</div>`+
    B(th('host.pay',{cr:nf(H.cr)}),()=>{const r=payHost();toast(t(r==='ok'?'host.t_paid':'ui.need_cr',{cr:nf(H.cr),name:mercName(m)}),r==='ok'?'good':'bad');renderUI()},{cls:'primary',k:'hpay',off:!canPay(H.cr)})+'</div>'}
