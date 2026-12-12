// ---------------------------------------------------------------- the valley's quarrels: broker peace, start wars, or sell guns to both sides
function syncDrel(){if(CAR&&DREL!==CAR.drel)DREL=CAR.drel=CAR.drel||{}}
function drelAdd(a,b,n){syncDrel();const k=relKey(a,b);DREL[k]=clamp((DREL[k]||0)+n,-1.2,1.2)}
const DIPLO_F=()=>FACS.filter(f=>f!=='relief');
function quarrels(){const out=[];const F=DIPLO_F();for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++)out.push({a:F[i],b:F[j],r:rel(F[i],F[j])});return out.sort((x,y)=>x.r-y.r)}
const okWith=f=>!['hostile','wary'].includes(standing(f));
// how likely talks are to work: both sides need to trust you, and a good name helps
function talkChance(a,b){let c=.35+(rep(a)+rep(b))/400;if(nmIs('oath','knight','angel','guardian'))c+=.15;if(nmIs('wolf','pirate'))c-=.15;if(CAR.ldr&&CAR.ldr[a]&&CAR.ldr[b])c+=(CAR.ldr[a].op+CAR.ldr[b].op)/600;return clamp(c,.08,.92)}
// start an errand: fly to the other side's town and land there before time runs out
function startDiplo(k,a,b){if(CAR.dip)return'busy';const s=pick(ownSites(b).filter(s=>s.type!=='base'))||pick(ownSites(a).filter(s=>s.type!=='base'));if(!s)return'nosite';
  CAR.dip={k,a,b,s:s.id,t:900};G.marks=(G.marks||[]).filter(m=>!m.dip).concat([{x:s.x,z:s.z,k:'mark.'+k,dip:1}]);radio('ops','ops.dip.'+k,{a:facName(a),b:facName(b),site:siteName(s.id)});saveCareer();return''}
function updDiplo(dt){syncDrel();const d=CAR&&CAR.dip;if(!d||!G)return;d.t-=dt;const s=SITE[d.s];
  if(d.t<=0){CAR.dip=null;G.marks=(G.marks||[]).filter(m=>!m.dip);radio('ops','ops.dip_late');if(d.k==='talk'){addRep(d.a,-2,true);addRep(d.b,-2,true)}return}
  const h=HL;if(!h||!h.alive||!landedOK(h)||!s||Math.hypot(h.x-s.x,h.z-s.z)>s.ro)return;
  CAR.dip=null;G.marks=(G.marks||[]).filter(m=>!m.dip);
  if(d.k==='talk'){if(Math.random()<talkChance(d.a,d.b)){drelAdd(d.a,d.b,.7);addRep(d.a,6);addRep(d.b,6);money(Math.round((900+CAR.pilot.lvl*150)/50)*50);deed('honor',2);deed('mercy',1);
      if(CAR.plan&&[CAR.plan.att,CAR.plan.def].includes(d.a)&&[CAR.plan.att,CAR.plan.def].includes(d.b)){CAR.plan=null;G.offers=G.offers.filter(o=>!o.war)}
      ldrMem(d.a,'mem.peace',{fac:facName(d.b)});ldrMem(d.b,'mem.peace',{fac:facName(d.a)});radio('ops','ops.dip_peace',{a:facName(d.a),b:facName(d.b)});logE('log.dip_peace',{a:facName(d.a),b:facName(d.b)})}
    else{addRep(d.a,-3,true);addRep(d.b,-3,true);radio('ops','ops.dip_failed',{a:facName(d.a),b:facName(d.b)});logE('log.dip_failed',{a:facName(d.a),b:facName(d.b)})}}
  else if(d.k==='plant'){drelAdd(d.a,d.b,-.6);deed('ruth',2);money(Math.round((600+CAR.pilot.lvl*100)/50)*50);
    if(Math.random()<.3){addRep(d.a,-15);addRep(d.b,-15);ldrMem(d.a,'mem.framed');ldrMem(d.b,'mem.framed');radio('ops','ops.dip_caught',{a:facName(d.a),b:facName(d.b)});logE('log.dip_caught')}
    else{radio('ops','ops.dip_planted',{a:facName(d.a),b:facName(d.b)});logE('log.dip_planted',{a:facName(d.a),b:facName(d.b)})}}}
// selling guns: one side gets stronger, the other side hears about it
function armsDeal(a,b){const F=CAR.fac;if((CAR.armsDay||{})[a]===CAR.day)return'today';CAR.armsDay=CAR.armsDay||{};CAR.armsDay[a]=CAR.day;
  const cr=Math.round((1200+CAR.pilot.lvl*200)*(1+bldLv('armory')*.25)/50)*50;money(cr);F[a].str=clamp(F[a].str+8,5,95);addRep(a,3);addRep(b,-6);deed('greed',2);
  if(rel(a,b)>-.6)drelAdd(a,b,-.1);logE('log.dip_arms',{a:facName(a),b:facName(b),cr:nf(cr)});saveCareer();return''}
// peace and grudges both fade a little each day
function diploDay(){syncDrel();for(const k in DREL){DREL[k]*=.97;if(Math.abs(DREL[k])<.02)delete DREL[k]}}
function diploHTML(){const q=quarrels(),bad=q.filter(x=>x.r<=-.3).slice(0,3),calm=q.filter(x=>x.r>-.3).slice(-2),d=CAR.dip;
  const row=(x,war)=>{const A=facName(x.a),Bn=facName(x.b),c=x.r<=-.3?'#ff7a6a':x.r<.2?'#ffd35a':'#9effb0';
    return`<div class="item"><p><b>${th(war?'dip.at_war':'dip.at_peace',{a:A,b:Bn})}</b></p><div class="stat"><span>${th('dip.rel')}</span>${barH((x.r+1)/2,c)}</div><div class="row">`+
      (war?B(th('dip.talk',{pct:Math.round(talkChance(x.a,x.b)*100)}),()=>{const r=startDiplo('talk',x.a,x.b);if(r)toast(t('ui.dip.'+r),'bad');renderUI()},{k:'dt'+x.a+x.b,off:!!d||!okWith(x.a)||!okWith(x.b)})+
        B(th('dip.arm',{fac:A}),()=>{if(armsDeal(x.a,x.b))toast(t('ui.dip_today'),'bad');renderUI()},{k:'da'+x.a+x.b})+B(th('dip.arm',{fac:Bn}),()=>{if(armsDeal(x.b,x.a))toast(t('ui.dip_today'),'bad');renderUI()},{k:'da'+x.b+x.a})
      :B(th('dip.plant'),()=>{const r=startDiplo('plant',x.a,x.b);if(r)toast(t('ui.dip.'+r),'bad');renderUI()},{k:'dp'+x.a+x.b,off:!!d}))+`</div></div>`};
  return`<h3>${th('dip.head')}</h3>${d?`<p class="small"><b>${th('dip.errand.'+d.k,{a:facName(d.a),b:facName(d.b),site:siteName(d.s)})}</b></p>`:`<p class="small dim">${th('dip.note')}</p>`}<div class="grid2">${bad.map(x=>row(x,1)).join('')}${calm.map(x=>row(x,0)).join('')}</div>`}
