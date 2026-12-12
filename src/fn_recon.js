// ---------------------------------------------------------------- recon for hire: photograph one faction's ground for another, or sell the warning to the people you watched
const RECON_NEED=8;
function reconOf(){if(!CAR)return null;return CAR.recon=CAR.recon||{offers:[],jobs:[],day:-1}}
function makeRecon(){const fs=FACS.filter(f=>FAC[f]&&f!=='relief'&&!hostileTo(f));for(let i=0;i<10;i++){const f=pick(fs);if(!f)return null;
    const ts=SITES.filter(s=>s.own&&s.own!==f&&s.own!=='you'&&FAC[s.own]&&rel(f,s.own)<-.2);const s=pick(ts);if(!s)continue;
    const b=SITE.base;const d=b?Math.hypot(s.x-b.x,s.z-b.z):2000;return{id:uid(),f,site:s.id,tf:s.own,cr:Math.round((900+d*.4)/50)*50,shot:0}}return null}
function reconDay(){const R=reconOf();if(!R)return;R.offers=[];for(let i=0;i<2;i++){const o=makeRecon();if(o)R.offers.push(o)}R.day=CAR.day;
  for(const j of R.jobs.slice()){j.age=(j.age||0)+1;if(j.age>6&&j.shot<RECON_NEED){R.jobs=R.jobs.filter(x=>x!==j);logE('log.recon_lapsed',{place:siteName(j.site)})}}}
function takeRecon(id){const R=reconOf();const o=R&&R.offers.find(x=>x.id===id);if(!o)return'';if(R.jobs.length>=2)return'full';R.offers=R.offers.filter(x=>x!==o);R.jobs.push(o);
  G.marks=(G.marks||[]).concat([{x:SITE[o.site].x,z:SITE[o.site].z,k:'mark.recon',recon:o.id}]);return'ok'}
function reconDone(j){G.marks=(G.marks||[]).filter(m=>m.recon!==j.id);reconOf().jobs=reconOf().jobs.filter(x=>x!==j)}
function updRecon(dt){const R=CAR&&CAR.recon;if(!R||!R.jobs.length)return;const h=HL;if(!h||!h.alive||state!=='play')return;
  if(G.rcnMk!==G.ents){G.rcnMk=G.ents;G.marks=(G.marks||[]).filter(m=>!m.recon);for(const j of R.jobs)if(j.shot<RECON_NEED&&SITE[j.site])G.marks.push({x:SITE[j.site].x,z:SITE[j.site].z,k:'mark.recon',recon:j.id})}
  for(const j of R.jobs){const s=SITE[j.site];if(!s)continue;
    if(j.shot<RECON_NEED&&Math.hypot(s.x-h.x,s.z-h.z)<400&&h.agl>120){const was=j.shot;j.shot=Math.min(RECON_NEED,j.shot+dt);
      if(!G.prompt||/^ui\.recon/.test(G.prompt.k||''))G.prompt={k:'ui.recon',v:{n:Math.floor(j.shot),of:RECON_NEED},age:1.5};
      if(Math.random()<dt*.15)G.prov[j.site]=Math.max(G.prov[j.site]||0,120);
      if(was<RECON_NEED&&j.shot>=RECON_NEED)radio('pilot','pilot.recon_done',{place:siteName(j.site)})}}
  if(!landedOK(h))return;const t0=SITES.find(x=>x.type==='town'&&Math.hypot(x.x-h.x,x.z-h.z)<x.ro+60);if(!t0)return;
  for(const j of R.jobs.slice())if(j.shot>=RECON_NEED&&t0.own===j.f){const cr=Math.round(j.cr*callK('soldier')/10)*10;money(cr);addRep(j.f,3,true);ldrOp(j.f,2);drelAdd(j.f,j.tf,-.04);
    logE('log.recon_paid',{place:siteName(j.site),fac:facName(j.f),cr:nf(cr)});radio('fac:'+j.f,'fac.recon_paid');reconDone(j)}}
// the double deal: tell the people you photographed, for a price
function reconTip(id){const R=reconOf();const j=R&&R.jobs.find(x=>x.id===id);if(!j||j.shot<RECON_NEED)return'';if(hostileTo(j.tf))return'host';const cr=Math.round(j.cr*.6/10)*10;money(cr);addRep(j.tf,4,true);
  deed('greed',1);deed('dare',1);if(Math.random()<.35){addRep(j.f,-8,true);ldrMem(j.f,'mem.recon_sold',{fac:facName(j.tf)});radio('ldr:'+j.f,'ldr.recon_sold')}
  logE('log.recon_tip',{fac:facName(j.tf),cr:nf(cr)});reconDone(j);return'ok'}
function reconHTML(){const R=reconOf();if(!R)return'';if(R.day<0)reconDay();let h=`<h3>${th('recon.title')}</h3><p class="small dim">${th('recon.note',{need:RECON_NEED})}</p><div class="grid2">`;
  for(const j of R.jobs){const done=j.shot>=RECON_NEED;h+=`<div class="item"><b>${th('recon.job',{place:siteName(j.site),fac:facName(j.tf)})}</b><p class="small dim">${th('recon.for',{fac:facName(j.f),cr:nf(j.cr)})}</p>
    <div class="tags">${chip(done?th('recon.ready'):th('recon.shots',{n:Math.floor(j.shot),of:RECON_NEED}),done?'#7dffa0':'#ffd35a')}</div>${done?`<p class="small">${th('recon.deliver',{fac:facName(j.f)})}</p>`+B(th('recon.tip',{fac:facName(j.tf),cr:nf(Math.round(j.cr*.6/10)*10)}),()=>{const r=reconTip(j.id);toast(t(r==='ok'?'recon.t_tip':'recon.t_host',{fac:facName(j.tf)}),r==='ok'?'good':'bad');renderUI()},{k:'rtip'+j.id,off:hostileTo(j.tf)}):''}</div>`}
  for(const o of R.offers)h+=`<div class="item"><b>${th('recon.job',{place:siteName(o.site),fac:facName(o.tf)})}</b><p class="small dim">${th('recon.for',{fac:facName(o.f),cr:nf(o.cr)})}</p>`+B(th('recon.take'),()=>{const r=takeRecon(o.id);toast(t(r==='ok'?'recon.t_take':'recon.t_full'),r==='ok'?'good':'bad');renderUI()},{k:'rcn'+o.id})+'</div>';
  if(!R.jobs.length&&!R.offers.length)h+=`<p class="small dim">${th('recon.none')}</p>`;return h+'</div>'}
