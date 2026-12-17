// ---------------------------------------------------------------- the towns and camps you hold: taxes, rules, guards, unrest and what the people ask of you
const TAXES=['low','fair','harsh'],LAWS=['none','curfew','market','conscript','militia'];
function tw(s){CAR.tw=CAR.tw||{};let T=CAR.tw[s.id];if(!T&&s.own==='you')T=CAR.tw[s.id]={tax:'fair',law:'none',gar:0,unrest:50,loy:25,day:CAR.day};return T}
const heldTowns=()=>CAR?ownSites('you').filter(s=>s.type!=='base'):[];
// how much a place pays you today, by tax, rules and mood
function twK(s){const T=tw(s);if(!T)return 1;let k={low:.5,fair:1,harsh:1.8}[T.tax];if(T.law==='market')k*=1.3;if(T.law==='curfew')k*=.8;if(T.unrest>=60)k*=.5;if(T.loy>=70)k*=1.2;return k}
const twCost=s=>{const T=tw(s);return T?T.gar*150:0};
// taking or losing a place
function twOwner(s,f){CAR.tw=CAR.tw||{};if(f==='you')tw(s);else delete CAR.tw[s.id]}
// once a day: moods move, guards cost money, uprisings brew, people ask for things
function townsDay(){if(!CAR)return;for(const s of heldTowns()){const T=tw(s);
    let du={low:-3,fair:0,harsh:5}[T.tax]+{none:0,curfew:-3,market:1,conscript:3,militia:-1}[T.law]-T.gar*2+(T.unrest>40?.5:-.5);
    if(T.loy>=60)du-=1;T.unrest=clamp(T.unrest+du,0,100);
    T.loy=clamp(T.loy+(T.tax==='low'?2:T.tax==='harsh'?-3:.5)+(T.unrest<30?1:T.unrest>70?-2:0),0,100);
    if(T.gar){const c=twCost(s);if(canPay(c))money(-c);else{T.gar--;logE('log.tw_gar_left',{site:siteName(s.id)})}}
    if(T.tax==='harsh'&&Math.random()<.3)deed('ruth',1);if(T.tax==='low'&&Math.random()<.25)deed('mercy',1);if(T.law==='market'&&Math.random()<.2)deed('greed',1);
    if(T.law==='conscript'&&(CAR.day-T.day)%5===4&&CAR.cands){const m=genMerc();m.fee=0;m.lvl=Math.max(1,m.lvl-1);m.hist.push({d:CAR.day,k:'hist.conscript',v:{site:siteName(s.id)}});CAR.cands.push(m);logE('log.tw_conscript',{site:siteName(s.id),name:mercName(m)})}
    if(T.unrest>=85&&!(CAR.dec||[]).some(d=>d.k==='twrise'&&d.data.s===s.id)){addDecision('twrise',{site:siteName(s.id)},{s:s.id},['crush','give','leave']);radio('ops','ops.tw_rise',{site:siteName(s.id)});continue}
    if(Math.random()<.14){const k=pick(['well','feast','doctor','school']);const cost={well:1500,feast:0,doctor:1000,school:2200}[k];
      addDecision('twreq',{site:siteName(s.id),what:t('twr.'+k),cost:k==='feast'?t('twr.food',{n:10}):t('ui.cr',{cr:nf(cost)})},{s:s.id,k,cost},['yes','no'])}}}
EVR.twrise=(o,d)=>{const s=SITE[d.s],T=s&&tw(s);if(!T||s.own!=='you')return;
  if(o==='crush'){T.unrest=30;T.loy=clamp(T.loy-25,0,100);deed('ruth',3);addRep('relief',-8);moodAll(-3);logE('log.tw_crushed',{site:siteName(s.id)})}
  else if(o==='give'){T.tax='low';T.law='none';T.unrest=40;T.loy=clamp(T.loy+10,0,100);deed('mercy',1);logE('log.tw_gave',{site:siteName(s.id)})}
  else{const to=s.own0&&s.own0!=='you'?s.own0:'relief';setOwner(s,to);addRep(to,6);logE('log.tw_left',{site:siteName(s.id),fac:facName(to)})}};
// requests: they all come out of the same pockets, yours
EVR.twreq=(o,d)=>{const s=SITE[d.s],T=s&&tw(s);if(!T||s.own!=='you')return;
  if(o!=='yes'){T.unrest=clamp(T.unrest+6,0,100);T.loy=clamp(T.loy-4,0,100);return}
  if(d.k==='feast'){const f=(CAR.store&&CAR.store.food)||0;if(f<10){toast(t('ui.tw_need_food',{n:10}),'bad');T.unrest=clamp(T.unrest+4,0,100);return}CAR.store.food-=10}
  else{if(!canPay(d.cost)){toast(t('ui.need_cr',{cr:nf(d.cost)}),'bad');return}money(-d.cost)}
  const fx={well:[-20,15],feast:[-15,8],doctor:[-12,12],school:[-10,25]}[d.k];T.unrest=clamp(T.unrest+fx[0],0,100);T.loy=clamp(T.loy+fx[1],0,100);deed('mercy',1);
  if(d.k==='school')deed('honor',1);logE('log.tw_req.'+d.k,{site:siteName(s.id)})};
// guards and a militia stand with you when someone attacks the place
function twDefend(s){const T=tw(s);if(!T)return;const n=T.gar*2+(T.law==='militia'?2:0)+(T.loy>=70?2:0);
  for(let i=0;i<n;i++){const a=rnd(0,TAU),e=infantry(s.x+Math.cos(a)*rnd(10,40),s.z+Math.sin(a)*rnd(10,40),'f');e.fac='you';e.grp='tw'+s.id;e.st='out';G.ents.push(e)}
  if(n)radio('ops','ops.tw_defend',{site:siteName(s.id),count:n})}
function twSet(s,what){const T=tw(s);if(!T)return;
  if(what==='law'){T.law=LAWS[(LAWS.indexOf(T.law)+1)%LAWS.length];T.day=CAR.day}
  else if(what==='gar+'){if(T.gar<3)T.gar++}else if(what==='gar-'){if(T.gar>0)T.gar--}
  else if(TAXES.includes(what))T.tax=what;saveCareer()}
function townsHTML(){const list=heldTowns();if(!list.length)return'';
  return`<h3>${th('tw.head',{count:list.length})}</h3><div class="grid2">`+list.map(s=>{const T=tw(s),uc=T.unrest>=60?'#ff6a5a':T.unrest>=35?'#ffd35a':'#9effb0';
    const pay=Math.round((s.type==='camp'?450:700)*twK(s));
    return`<div class="item"><div class="tags"><b class="big">${esc(siteName(s.id))}</b>${chip(th('tw.pays',{cr:nf(pay)}),'#9effb0')}${T.gar?chip(th('tw.cost',{cr:nf(twCost(s))}),'#ffb347'):''}</div>
<div class="stat"><span>${th('tw.unrest')}</span>${barH(T.unrest/100,uc)}</div><div class="stat"><span>${th('tw.loyalty')}</span>${barH(T.loy/100,T.loy>=70?'#9effb0':'#8cf')}</div>
<p class="small dim">${th('twl.'+T.law)}</p>
<div class="row">${TAXES.map(x=>B(th('twt.'+x),()=>{twSet(s,x);renderUI()},{cls:T.tax===x?'on':'',k:'twt'+s.id+x})).join('')}</div>
<div class="row">${B(th('tw.law',{law:t('twn.'+T.law)}),()=>{twSet(s,'law');renderUI()},{k:'twl'+s.id})}${B(th('tw.guards',{n:T.gar}),()=>{twSet(s,'gar+');renderUI()},{k:'twg'+s.id,off:T.gar>=3})}${T.gar?B(th('tw.fewer'),()=>{twSet(s,'gar-');renderUI()},{k:'twf'+s.id}):''}</div></div>`}).join('')+'</div>'}
