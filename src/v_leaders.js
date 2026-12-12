// ---------------------------------------------------------------- faction leaders: one person at the top of each side, who remembers you
const LPER={proud:{neg:1.5,pos:.8},greedy:{neg:.9,pos:1,cash:.6},loyal:{neg:1.2,pos:1.35},cold:{neg:.7,pos:.7},vengeful:{neg:1.9,pos:.9}};
const LPER_K=Object.keys(LPER);
function newLeader(f,gen){return{n1:pick(NAMES1),n2:pick(NAMES2),per:pick(LPER_K),op:0,band:0,mem:[],gen:gen||1,met:0}}
function ensureLeaders(){if(!CAR)return;CAR.ldr=CAR.ldr||{};for(const f of FACS)if(!CAR.ldr[f])CAR.ldr[f]=newLeader(f);CAR.bty=CAR.bty||{}}
const ldr=f=>{ensureLeaders();return CAR.ldr[f]};
const ldrName=f=>{const L=ldr(f);return tn(L.n1)+' '+tn(L.n2)};
function ldrMem(f,k,v){if(!FAC[f]||f==='you')return;const L=ldr(f);L.mem.push({d:CAR.day,k,v:v||{}});if(L.mem.length>8)L.mem.shift()}
// opinion moves with what you do to them; the leader's nature colours how much
function ldrOp(f,n){if(!FAC[f]||f==='you'||!CAR)return;const L=ldr(f),p=LPER[L.per];L.op=clamp(L.op+n*(n<0?p.neg:p.pos),-100,100);
  const band=L.op<=-40?-1:L.op>=75?2:L.op>=40?1:0;if(band!==L.band){const up=band>L.band;L.band=band;
    if(band===-1)radio('ldr:'+f,'ldr.hate.'+L.per);else if(band===2)radio('ldr:'+f,'ldr.trust');else if(band===1&&up)radio('ldr:'+f,'ldr.respect.'+L.per)}}
function leaderRep(f,n){if(f&&f!=='you'&&FAC[f])ldrOp(f,n*.9)}
// ---------------------------------------------------------------- bounties
function postBounty(f,amt,why){if(!FAC[f]||f==='relief'||f==='you')return;ensureLeaders();const b=CAR.bty[f];
  if(b){b.amt=Math.round((b.amt+amt*.6)/50)*50;b.days=Math.max(b.days,6);return}
  CAR.bty[f]={amt:Math.max(1000,Math.round(amt/50)*50),days:7,teams:0,killed:0};radio('ldr:'+f,'ldr.bounty.'+(why||'gen'),{cr:nf(CAR.bty[f].amt)});
  logE('log.bounty',{fac:facName(f),cr:nf(CAR.bty[f].amt)});if(G)G.bhT=Math.min(G.bhT||120,90)}
function clearBounty(f,why){const b=CAR.bty&&CAR.bty[f];if(!b)return;delete CAR.bty[f];if(G)for(const e of G.ents)if(e.bh===f&&e.hp>0){e.bh=0;e.keep=0;e.path=[{x:e.x,z:e.z},{x:e.x+rnd(-900,900),z:e.z+rnd(-900,900)}];e.pi=1;e.arrived=false;e.spd=12}
  logE('log.bounty_off',{fac:facName(f)});if(why)radio('ldr:'+f,'ldr.bounty_off.'+why)}
const bountyN=()=>CAR&&CAR.bty?Object.keys(CAR.bty).length:0;
function payBounty(f){const b=CAR.bty&&CAR.bty[f];if(!b)return;const k=LPER[ldr(f).per].cash?.8:1,cr=Math.round(b.amt*k/50)*50;if(!canPay(cr)){toast(t('ui.need_cr',{cr:nf(cr)}),'bad');return}
  money(-cr);ldrMem(f,'mem.bounty_paid',{cr:nf(cr)});ldrOp(f,12);deed('honor',1);clearBounty(f,'paid');saveCareer()}
const bountyCost=f=>{const b=CAR.bty&&CAR.bty[f];return b?Math.round(b.amt*(LPER[ldr(f).per].cash?.8:1)/50)*50:0};
function landSpot(x,z,d){for(let i=0;i<14;i++){const a=rnd(0,TAU),px=clamp(x+Math.cos(a)*d,-MAPR*.9,MAPR*.9),pz=clamp(z+Math.sin(a)*d,-MAPR*.9,MAPR*.9);if(terrH(px,pz)>WATER+2)return{x:px,z:pz}}return null}
function spawnHunters(f){const b=CAR.bty[f];if(!b||!HL)return;const p=landSpot(HL.x,HL.z,rnd(1300,1800));if(!p)return;
  const big=b.amt>6000||b.teams>=2;const grp=spawnConvoy(f,[p,{x:HL.x,z:HL.z}],{n:big?4:3,armed:big?3:2,spd:17,flags:{bh:f,keep:1}});
  for(const e of grp){e.hp*=1.25;e.bhg=grp[0].grp}b.teams++;G.bhGrp=grp[0].grp;G.bhF=f;
  radio('ops','ops.hunters_coming',{fac:facName(f),count:grp.length})}
function updLeaders(dt){if(!CAR||!G)return;ensureLeaders();if(!HL||!HL.alive||state!=='play')return;
  const live=G.ents.filter(e=>e.bh&&e.hp>0);
  // hunters keep closing on you, wherever you go
  G.bhRe=(G.bhRe||0)-dt;if(G.bhRe<=0){G.bhRe=12;for(const e of live){const d=Math.hypot(e.x-HL.x,e.z-HL.z);if(e.arrived||d>250){e.path=[{x:e.x,z:e.z},{x:HL.x+rnd(-60,60),z:HL.z+rnd(-60,60)}];e.pi=1;e.arrived=false;e.spd=d>2500?26:17}}}
  if(G.bhGrp&&!live.some(e=>e.bhg===G.bhGrp)){const f=G.bhF,b=CAR.bty[f];G.bhGrp=null;if(b){b.killed++;money(250+b.amt*.08);ldrMem(f,'mem.hunters');ldrOp(f,-4);
      if(b.killed>=3){radio('ldr:'+f,'ldr.bounty_off.beaten');clearBounty(f);CAR.st.hunters=(CAR.st.hunters||0)+1}else radio('ops','ops.hunters_down',{fac:facName(f)})}}
  if(!bountyN()||live.length)return;G.bhT=(G.bhT===undefined?200:G.bhT)-dt;if(G.bhT<=0){G.bhT=rnd(260,420);const f=pick(Object.keys(CAR.bty));spawnHunters(f)}}
// ---------------------------------------------------------------- once a day, leaders think about you
function leadersDay(){ensureLeaders();for(const f of FACS){const L=CAR.ldr[f];L.op*=.95;
    const b=CAR.bty[f];if(b&&--b.days<=0)clearBounty(f,'expired')}
  for(const f of FACS){const L=CAR.ldr[f];
    if(L.op<=-55&&!CAR.bty[f]&&f!=='relief'&&Math.random()<.4)postBounty(f,1500+CAR.pilot.lvl*500,'grudge');
    else if(L.op<=-30&&Math.random()<.3){const cr=Math.round((900+CAR.pilot.lvl*300)*(L.per==='proud'?2:L.per==='greedy'?.8:1)/50)*50;addDecision('amends',{name:ldrName(f),fac:facName(f),cr:nf(cr)},{f,cr},['yes','no']);break}
    else if(L.op>=60&&Math.random()<.3){addDecision('favor',{name:ldrName(f),fac:facName(f)},{f},['job','gift','no']);break}}
  // a leader who trusts you may ask you to get rid of a rival leader
  const fans=FACS.filter(f=>f!=='relief'&&CAR.ldr[f].op>=30);if(fans.length&&Math.random()<.22){const c=pick(fans),foes=FACS.filter(o=>o!==c&&o!=='relief'&&rel(c,o)<-.2&&ownSites(o).length);
    if(foes.length){const v=pick(foes);addDecision('contract',{name:ldrName(c),fac:facName(c),tgt:ldrName(v),tfac:facName(v)},{c,v},['yes','no'])}}}
EVR.amends=(o,d)=>{if(o!=='yes')return;if(!canPay(d.cr)){toast(t('ui.need_cr',{cr:nf(d.cr)}),'bad');return}money(-d.cr);const L=ldr(d.f);L.op=Math.max(L.op,-5);L.band=0;ldrMem(d.f,'mem.amends',{cr:nf(d.cr)});radio('ldr:'+d.f,'ldr.amends.'+L.per)};
EVR.favor=(o,d)=>{if(o==='no'){ldrOp(d.f,-6);return}if(o==='gift'){const it=rollItem(CAR.pilot.lvl+2,{boost:1.5});if(gainItem(it))radio('ldr:'+d.f,'ldr.gift',{item:itemName(it)});ldrMem(d.f,'mem.gift');return}
  const jobs=FJOBS[d.f]||['supply'];let off=null;for(let i=0;i<6&&!off;i++)off=makeOffer(pick(jobs),{client:d.f});if(!off)return;off.reward=Math.round(off.reward*2/50)*50;off.loot=(off.loot||0)+1;off.urgent=1;off.fav=1;off.xp=Math.round(off.xp*1.5);
  G.offers.unshift(off);if(G.offers.length>boardSize()+2)G.offers.pop();radio('ldr:'+d.f,'ldr.favor_job')};
EVR.contract=(o,d)=>{if(o!=='yes'){ldrOp(d.c,-3);return}let off=null;for(let i=0;i<10;i++){const x=makeOffer('hunt',{client:d.c});if(x&&x.tgt===d.v){off=x;break}}
  if(!off){const s=pick(ownSites(d.v));if(!s)return;off=makeOffer('hunt',{client:d.c});if(!off)return;off.tgt=d.v;off.camp=s.id;off.dest.x=s.x;off.dest.z=s.z;off.v.tgt=facName(d.v);off.v.place=siteName(s.id)}
  off.who=ldr(d.v).n1+' '+ldr(d.v).n2;off.v.name=ldrName(d.v);off.ldr=d.v;off.ldrGen=ldr(d.v).gen;off.reward=Math.round(off.reward*2.6/50)*50;off.loot=2;off.xp*=2;off.rep[d.v]=-25;off.urgent=1;
  G.offers.unshift(off);if(G.offers.length>boardSize()+2)G.offers.pop();radio('ldr:'+d.c,'ldr.contract_go',{name:ldrName(d.v)})};
// a leader killed on a contract is replaced; the successor already knows who did it
function leaderKilled(m){const f=m.ldr;if(!f||ldr(f).gen!==m.ldrGen)return;const old=ldrName(f),L0=ldr(f);CAR.ldr[f]=newLeader(f,L0.gen+1);
  CAR.fac[f].str=clamp(CAR.fac[f].str-15,5,95);ldrMem(f,'mem.killed_pred',{name:old});ldrOp(f,-55);ldrMem(m.client,'mem.fav_kill',{name:old});ldrOp(m.client,30);
  radio('ops','ops.leader_dead',{name:old,fac:facName(f),new:ldrName(f)});logE('log.leader_dead',{name:old,fac:facName(f),new:ldrName(f)});
  CAR.st.leaders=(CAR.st.leaders||0)+1;if(ldr(f).per==='vengeful'||ldr(f).per==='proud')G.later.push({t:20,fn:()=>postBounty(f,4000+CAR.pilot.lvl*600,'blood')})}
// ---------------------------------------------------------------- menu
const LMEM_N=3;
function leaderHTML(f){const L=ldr(f),b=CAR.bty[f];const mem=L.mem.slice(-LMEM_N).reverse();
  return `<div class="ldr"><div class="tags"><span class="small">${th('m.leader')}</span><b>${esc(ldrName(f))}</b>${chip(th('lper.'+L.per),'#ddd','small')}${L.gen>1?chip(th('m.leader_gen',{n:L.gen}),'#aab','small'):''}</div>
  <div class="stat"><span>${th('m.opinion')}</span>${barH((L.op+100)/200,L.op<-30?'#ff6a5a':L.op>40?'#9effb0':'#cdd','mid')}</div>
  ${mem.length?mem.map(x=>`<p class="small">${th('m.mem_line',{d:x.d,text:t(x.k,x.v)})}</p>`).join(''):`<p class="small">${th('m.no_memory')}</p>`}
  ${b?`<div class="row"><span class="warn">${th('m.bounty_on',{cr:nf(b.amt),days:b.days})}</span>${B(th('m.bounty_pay',{cr:nf(bountyCost(f))}),()=>{payBounty(f);renderUI()},{k:'bo'+f,cls:'danger'})}</div>`:''}</div>`}
