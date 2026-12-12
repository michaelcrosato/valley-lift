// ---------------------------------------------------------------- base jobs: crew at the base can work a post, and the workshop can rework gear
// trade: do your own trade (medic, mechanic, engineer...). The rest make goods, cheer people up, watch the radio or guard the gate.
const POSTS=['trade','kitchen','garden','still','workshop','radio','guard','drill'];
const POSTREQ={workshop:['shop',1],radio:['hq',2],still:['bunk',1]};
const postOK=p=>{const r=POSTREQ[p];return!r||bldLv(r[0])>=r[1]};
const postOf=m=>m.post&&POSTS.includes(m.post)?m.post:'trade';
const atPost=p=>CAR?CAR.crew.filter(m=>m.assign==='base'&&m.st==='ok'&&!m.away&&postOf(m)===p):[];
function cyclePost(m){let i=POSTS.indexOf(postOf(m));for(let k=0;k<POSTS.length;k++){i=(i+1)%POSTS.length;if(postOK(POSTS[i]))break}m.post=POSTS[i];saveCareer()}
const storeAdd=(g,n)=>{if(n<=0)return;const S=CAR.store=CAR.store||{};S[g]=(S[g]||0)+n};
const storeTake=(g,n)=>{const S=CAR.store=CAR.store||{};if((S[g]||0)<n)return false;S[g]-=n;if(!S[g])delete S[g];return true};
// once a day: each post does its work
function roomsDay(){if(!CAR)return;const made=[];const lvl=m=>1+Math.min(4,(m.lvl-1)*.25);
  for(const m of atPost('kitchen')){moodAll(m.quirk==='cook'?3:2,CAR.crew.filter(o=>o.assign==='base'||o.assign==='idle'))}
  {let n=0;for(const m of atPost('garden'))n+=Math.round(4*lvl(m));if(n){storeAdd('food',n);made.push([n,'food'])}}
  {let n=0;for(const m of atPost('still'))n+=Math.round(3*lvl(m));if(n){storeAdd('spirits',n);made.push([n,'spirits']);if(Math.random()<.5)addRep('auth',-1,true)}}
  {let n=0;for(const m of atPost('workshop')){const k=Math.round(2*lvl(m));for(let i=0;i<k;i++){if(storeTake('ore',2)||storeTake('timber',3))n++;else break}}if(n){storeAdd('parts',n);made.push([n,'parts'])}}
  for(const m of atPost('drill'))mercXP(m,35);
  const ears=atPost('radio');if(ears.length){const P=(CAR.seenP=CAR.seenP||{});const tw=SITES.filter(s=>s.type==='town'&&s.own!=='you');
    for(let i=0;i<ears.length*2;i++){const s=pick(tw);const o={day:CAR.day,p:{}};for(const g of GOOD_ORDER)if(tradeOK(s,g))o.p[g]=sellPrice(s,g);P[s.id]=o}
    if(G&&G.offers){const o=makeOffer(pick(JOBS));if(o){o.reward=Math.round(o.reward*1.15);G.offers.unshift(o);if(G.offers.length>boardSize()+2)G.offers.pop()}}}
  if(made.length)logE('log.rooms',{list:made.map(([n,g])=>n+' '+goodName(g)).join(', ')})}
// guards at the gate shoot at raiders who come close
function roomsGuard(dt,live){const g=atPost('guard');if(!g.length)return;const b=SITE.base;for(const e of live){if(dist2(e,b)<650&&Math.random()<dt*g.length*.8){e.hp-=rnd(6,14);e.fl=.1}}}
// the workshop: rework, push up or strip gear. Needs the shop built and you on the ground at the base.
const canRework=()=>bldLv('shop')>=1&&canRefit()&&(!HL||!HL.alive||state==='title'||landedAtBase());
const partsN=()=>(CAR.store&&CAR.store.parts)||0;
const rerollCost=it=>({cr:Math.round(itemValue(it)*.25/10)*10,parts:2});
const pushCost=it=>({cr:Math.round(itemValue(it)*.4/10)*10,parts:3});
const pushCap=()=>CAR.pilot.lvl+5+bldLv('shop')*2;
function reworkItem(it){const c=rerollCost(it);if(!canPay(c.cr)||!storeTake('parts',c.parts))return false;money(-c.cr);const slot=IB[it.b].slot;const n=it.a.length;
  const pool=Object.keys(AFX).filter(k=>AFX[k].for.split(' ').includes(slot));it.a=[];for(let i=0;i<n&&pool.length;i++){const k=pool.splice(Math.random()*pool.length|0,1)[0];it.a.push([k,rollAfx(k,it.l)])}
  refreshStats();saveCareer();SFX.ok&&SFX.ok();return true}
function pushItem(it){const c=pushCost(it);if(it.l>=pushCap()||!canPay(c.cr)||!storeTake('parts',c.parts))return false;money(-c.cr);const old=it.l;it.l=Math.min(pushCap(),it.l+2);
  for(const a of it.a)a[1]=Math.round(a[1]*(1+(it.l-old)*.04)*1000)/1000;refreshStats();saveCareer();SFX.ok&&SFX.ok();return true}
function stripItem(it){if(isEquipped(it.u))return 0;const n=2+it.r*2;delete CAR.items[it.u];storeAdd('parts',n);saveCareer();return n}
function reworkBtns(it,force){if(!canRework()||!(force||UI.ws))return'';const rc=rerollCost(it),pc=pushCost(it),eq=isEquipped(it.u);
  return B(th('m.rework',{cr:nf(rc.cr),n:rc.parts}),()=>{if(!reworkItem(it))toast(t('ui.need_parts'),'bad');renderUI()},{off:!it.a.length||partsN()<rc.parts||!canPay(rc.cr),k:'rw'+it.u})+
    B(th('m.push',{cr:nf(pc.cr),n:pc.parts}),()=>{if(!pushItem(it))toast(t('ui.need_parts'),'bad');renderUI()},{off:it.l>=pushCap()||partsN()<pc.parts||!canPay(pc.cr),k:'pu'+it.u})+
    (eq?'':B(th('m.strip',{n:2+it.r*2}),()=>{const n=stripItem(it);if(n)toast(t('ui.stripped',{count:n}),'');renderUI()},{k:'st'+it.u}))}
