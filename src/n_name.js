// ---------------------------------------------------------------- the name you make: what the valley says about you, earned by what you do
const NM_AX=['mercy','ruth','greed','honor','dare'];
function ensureName(){if(!CAR)return null;if(!CAR.nm)CAR.nm={mercy:0,ruth:0,greed:0,honor:0,dare:0,title:'none',k0:CAR.st?CAR.st.kills:0,seen:{}};return CAR.nm}
// what title the deeds add up to; two strong sides together make a mixed name
function nmTitle(N){const v=NM_AX.map(a=>[a,N[a]]).sort((a,b)=>b[1]-a[1]);if(v[0][1]<8)return'none';
  const hi=a=>N[a]>=8&&N[a]>=v[0][1]*.6;
  if(hi('ruth')&&hi('greed'))return'pirate';if(hi('mercy')&&hi('dare'))return'guardian';if(hi('honor')&&hi('dare'))return'knight';if(hi('greed')&&hi('honor'))return'trader';
  return{mercy:'angel',ruth:'wolf',greed:'broker',honor:'oath',dare:'ace'}[v[0][0]]}
const nmIs=(...ts)=>{const N=CAR&&CAR.nm;return!!N&&ts.includes(N.title)};
// a deed: count it, let the crew react, and see whether the valley has a new name for you
function deed(a,n){const N=ensureName();if(!N)return;N[a]=Math.max(0,N[a]+n);
  if(n>0)for(const m of CAR.crew){if(m.st==='dead')continue;
    if(a==='ruth'&&m.quirk==='pious')m.mood=clamp(m.mood-4,0,100);
    if(a==='mercy'&&m.quirk==='pious')m.mood=clamp(m.mood+3,0,100);
    if(a==='dare'&&m.quirk==='hothead')m.mood=clamp(m.mood+3,0,100);
    if(a==='greed'&&(m.quirk==='gambler'||m.trait==='greedy'))m.mood=clamp(m.mood+2,0,100);
    if(a==='ruth'&&m.trait==='loyal')m.loy=clamp((m.loy||40)-2,0,100)}
  const nt=nmTitle(N);if(nt!==N.title){const old=N.title;N.title=nt;if(nt!=='none'){radio('ops','nm.new.'+nt,{name:CAR.pilot.name});logE('log.nm_new',{title:t('nmt.'+nt)});G&&(G.banner={t:t('ui.nm_banner'),s:t('nmt.'+nt),age:0,dur:5})}
    else if(old!=='none')logE('log.nm_lost')}}
// what the name does for you
const nmPayK=()=>nmIs('oath','knight')?1.1:nmIs('pirate','wolf')?.92:1;
const nmBuyK=()=>nmIs('broker','pirate','trader')?.9:1;
const nmSurr=()=>nmIs('wolf','pirate')?.14:nmIs('angel','guardian')?.08:0;
// who turns up at the hiring table depends on your name, and some won't sign
function nmCand(m){const N=CAR&&CAR.nm;if(!N)return m;
  if(nmIs('ace','knight','guardian')&&Math.random()<.4)m.lvl++;
  if(nmIs('wolf','pirate')&&Math.random()<.35)m.quirk='hothead';
  if(nmIs('angel','guardian')&&Math.random()<.35)m.quirk=pick(['pious','cook']);
  if(nmIs('broker','trader')&&Math.random()<.3)m.trait='greedy';
  return m}
function nmRefuse(m){return(m.quirk==='pious'&&nmIs('wolf','pirate'))||(m.trait==='loyal'&&nmIs('pirate'))}
// every few days someone comes to the gate because of who you are
function nameDay(){const N=ensureName();if(!N)return;const k=CAR.st.kills-N.k0;if(k>=20){deed('dare',k/20|0);N.k0+=(k/20|0)*20}
  if(N.title==='none'||Math.random()>.22)return;const lv=CAR.pilot.lvl;
  const T=N.title,town=pick(SITES.filter(s=>s.type==='town'&&s.own!=='you'));if(!town)return;
  if(T==='wolf'||T==='pirate')addDecision('nmtribute',{site:siteName(town.id),cr:nf(Math.round((800+lv*250)/50)*50)},{s:town.id,cr:Math.round((800+lv*250)/50)*50},['take','refuse']);
  else if(T==='angel'||T==='guardian')addDecision('nmgift',{site:siteName(town.id)},{s:town.id},['thank','share']);
  else if(T==='ace'||T==='knight')addDecision('nmduel',{site:siteName(town.id)},{s:town.id},['hire','send']);
  else if(T==='broker'||T==='trader')addDecision('nmsmug',{site:siteName(town.id),cr:nf(Math.round((1200+lv*300)/50)*50)},{s:town.id,cr:Math.round((1200+lv*300)/50)*50},['yes','no']);
  else if(T==='oath')addDecision('nmadvance',{fac:facName(town.own),cr:nf(Math.round((1500+lv*300)/50)*50)},{f:town.own,cr:Math.round((1500+lv*300)/50)*50},['yes','no'])}
EVR.nmtribute=(o,d)=>{const s=SITE[d.s];if(o==='take'){money(d.cr);deed('ruth',1);deed('greed',1);if(s)addRep(s.own,-6);addRep('relief',-3,true);logE('log.nm_tribute',{site:siteName(d.s),cr:nf(d.cr)})}
  else{deed('mercy',2);if(s)addRep(s.own,4)}};
EVR.nmgift=(o,d)=>{if(o==='thank'){CAR.store=CAR.store||{};CAR.store.food=(CAR.store.food||0)+8;moodAll(4);logE('log.nm_gift',{site:siteName(d.s)})}
  else{deed('mercy',1);addRep('relief',4);const s=SITE[d.s];if(s)addRep(s.own,3)}};
EVR.nmduel=(o,d)=>{if(o==='hire'){const m=nmCand(genMerc());m.lvl=Math.max(m.lvl,CAR.pilot.lvl+1);m.fee=0;m.wage=Math.round(m.wage*1.2/5)*5;if(CAR.crew.length<crewCap()){m.hist.push({d:CAR.day,k:'hist.sought_you'});CAR.crew.push(m);radio('m:'+mercName(m),'nm.joined',{name:CAR.pilot.name});logE('log.hired',{name:mercName(m)})}else toast(t('ui.crew_full'),'bad')}
  else{deed('dare',1);addXP(60)}};
EVR.nmsmug=(o,d)=>{if(o!=='yes')return;money(d.cr);deed('greed',2);if(Math.random()<.35){const f=pick(FACS);addRep(f,-10);radio('ops','ops.nm_smug_caught',{fac:facName(f)})}};
EVR.nmadvance=(o,d)=>{if(o!=='yes')return;money(d.cr);CAR.adv=(CAR.adv||[]).concat([{f:d.f,cr:d.cr,due:CAR.day+6}]);deed('honor',1);logE('log.nm_advance',{fac:facName(d.f),cr:nf(d.cr)})};
// an advance is a promise: work for them before the date or they take it badly
function advanceDay(){if(!CAR.adv)return;for(const a of CAR.adv.slice()){if(a.done)continue;if(CAR.day>a.due){CAR.adv=CAR.adv.filter(x=>x!==a);addRep(a.f,-15);deed('honor',-3);ldrMem(a.f,'mem.broke_word');logE('log.nm_advance_broken',{fac:facName(a.f)})}}}
function advanceJob(m){if(!CAR.adv)return;const a=CAR.adv.find(x=>x.f===m.client);if(a){CAR.adv=CAR.adv.filter(x=>x!==a);deed('honor',2);radio('fac:'+a.f,'nm.advance_kept',{fac:facName(a.f)})}}
function nameHTML(){const N=ensureName();const mx=Math.max(12,...NM_AX.map(a=>N[a]));
  return`<div class="item"><div class="tags"><b>${th('nm.head')}</b>${chip(th('nmt.'+N.title),N.title==='none'?'#9ab':'#ffd35a')}</div><p class="small dim">${th('nmd.'+N.title)}</p>`+
    NM_AX.map(a=>`<div class="stat"><span>${th('nma.'+a)}</span>${barH(N[a]/mx,'#8cf')}</div>`).join('')+(CAR.adv&&CAR.adv.length?`<p class="small">${CAR.adv.map(a=>th('nm.owe',{fac:facName(a.f),day:a.due})).join(' ')}</p>`:'')+'</div>'}
