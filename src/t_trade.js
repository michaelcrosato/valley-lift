// ---------------------------------------------------------------- trade: goods, prices that move with the war, a hold, contraband and selling out
// Prices: base value x what the town's owner needs x war shortage x a daily wobble x how much you've flooded or emptied that market.
const GOODS={food:{p:40,w:25},meds:{p:120,w:10},fuel:{p:60,w:40},parts:{p:140,w:30},ore:{p:55,w:60},timber:{p:35,w:45},arms:{p:180,w:30,ill:1},spirits:{p:90,w:20,ill:1}};
const GOOD_ORDER=['food','meds','fuel','parts','ore','timber','arms','spirits'];
// above 1: they pay more (they need it). Below 1: they make it. 0: they won't touch it.
const FNEED={auth:{fuel:.62,food:1.25,parts:.85,arms:0,spirits:0,timber:1.1},
  front:{arms:1.5,meds:1.4,food:1.15,timber:.68,fuel:1.25,parts:1.1},
  corv:{ore:.55,food:1.3,spirits:1.35,parts:.8,timber:1.15,meds:1.1},
  relief:{meds:1.55,food:1.45,arms:0,spirits:0,ore:.9,fuel:1.1},
  salt:{spirits:.6,arms:.72,ore:1.25,parts:1.2,meds:1.15,fuel:.9}};
const goodName=g=>t('good.'+g);
function needOf(f,g){if(f==='you'||!FNEED[f])return 1;const n=FNEED[f][g];return n===undefined?1:n}
const tradeOK=(s,g)=>needOf(s.own,g)>0;
function warShort(f,g){const p=CAR&&CAR.plan;if(!p||(p.att!==f&&p.def!==f))return 1;return g==='arms'?1.45:g==='meds'?1.35:g==='fuel'?1.2:g==='food'?1.1:1}
function wobble(s,g){const k=GOOD_ORDER.indexOf(g)+1;return(hash2((CAR.day*131+k*17)|0,(s.x+s.z*3)|0)-.5)*.3}
const trMap=s=>((CAR.tr=CAR.tr||{})[s.id]=CAR.tr[s.id]||{});
const glut=(s,g)=>trMap(s)[g]||0;
function midPrice(s,g){return GOODS[g].p*needOf(s.own,g)*warShort(s.own,g)*wevPriceK(s,g)*(1+wobble(s,g))*(1-glut(s,g))}
function standK(s){if(s.own==='you')return .94;return{hostile:1.3,wary:1.12,neutral:1,friendly:.95,allied:.9}[standing(s.own)]||1}
const buyPrice=(s,g)=>Math.max(2,Math.round(midPrice(s,g)*1.1*standK(s)*nmBuyK()));
const sellPrice=(s,g)=>Math.max(1,Math.round(midPrice(s,g)*.9/standK(s)*(1+pstat('pay')*.5)*callK('trader')));
// stock refills each day: plenty of what a town makes, a little of the rest
function stock(s){CAR.stk=CAR.stk||{};let k=CAR.stk[s.id];if(!k||k.day!==CAR.day){k={day:CAR.day,q:{}};for(const g of GOOD_ORDER){if(!tradeOK(s,g))continue;const n=needOf(s.own,g);
  k.q[g]=Math.round((n<.9?26:n>1.2?3:8)*(.7+hash2(CAR.day*7+GOOD_ORDER.indexOf(g),s.x|0)*.6))}CAR.stk[s.id]=k}return k.q}
// the hold travels with the vehicle you drive; the base keeps a storeroom
const holdOf=()=>(CAR.hold=CAR.hold||{});
const holdN=()=>CAR?Object.values(holdOf()).reduce((a,n)=>a+n,0):0;
const holdKg=()=>CAR?Object.entries(holdOf()).reduce((a,[g,n])=>a+n*GOODS[g].w,0):0;
const contraband=()=>CAR?Object.entries(holdOf()).some(([g,n])=>n>0&&GOODS[g].ill):false;
function holdCap(h){h=h||HL;if(!h||!VEH[h.v])return 0;const V=VEH[h.v];return Math.max(0,(V.crates||0)*8+((V.seats||0)>>1)*2-(h.crates||0)*8)}
function addHold(g,n){const H=holdOf();H[g]=(H[g]||0)+n;if(H[g]<=0)delete H[g]}
function holdFit(){let over=holdN()-holdCap();if(over<=0)return;const S=CAR.store=CAR.store||{};
  for(const g of GOOD_ORDER){const n=Math.min(over,holdOf()[g]||0);if(!n)continue;addHold(g,-n);S[g]=(S[g]||0)+n;over-=n;if(over<=0)break}toast(t('ui.hold_to_store'),'')}
function storeLoad(){const S=CAR.store=CAR.store||{};let room=holdCap()-holdN();for(const g of GOOD_ORDER){const n=Math.min(room,S[g]||0);if(!n)continue;S[g]-=n;if(!S[g])delete S[g];addHold(g,n);room-=n}saveCareer()}
function storeUnload(){const S=CAR.store=CAR.store||{};for(const[g,n]of Object.entries(holdOf())){S[g]=(S[g]||0)+n}CAR.hold={};saveCareer()}
const storeN=()=>CAR&&CAR.store?Object.values(CAR.store).reduce((a,n)=>a+n,0):0;
const landedAtBase=()=>HL&&landedOK(HL)&&dist2(SITE.base,HL)<(HL.kind==='plane'?340:220);
// what you've seen: each town's selling prices the last time you landed there
function notePrices(s){const P=(CAR.seenP=CAR.seenP||{});const o={day:CAR.day,p:{}};for(const g of GOOD_ORDER)if(tradeOK(s,g))o.p[g]=sellPrice(s,g);P[s.id]=o}
function bestSeen(s,g){let best=null;for(const[id,o]of Object.entries(CAR.seenP||{})){if(id===s.id||!o.p[g])continue;if(!best||o.p[g]>best.p)best={id,p:o.p[g],day:o.day}}return best}
// buying and selling
function buyGood(s,g,n){const q=stock(s);n=Math.min(n,q[g]||0,holdCap()-holdN());if(n<=0)return 0;let spent=0;
  for(let i=0;i<n;i++){const p=buyPrice(s,g);if(!canPay(spent+p)){n=i;break}spent+=p;trMap(s)[g]=clamp(glut(s,g)-.03,-.6,.6)}
  if(!n)return 0;CAR.cr-=spent;q[g]-=n;addHold(g,n);toast(t('ui.bought_goods',{count:n,good:goodName(g),cr:nf(spent)}),'');SFX.ok&&SFX.ok();saveCareer();return n}
function sellGood(s,g,n){n=Math.min(n,holdOf()[g]||0);if(n<=0)return 0;let got=0;for(let i=0;i<n;i++){got+=sellPrice(s,g);trMap(s)[g]=clamp(glut(s,g)+.035,-.6,.6)}
  addHold(g,-n);stock(s)[g]=(stock(s)[g]||0)+n;money(got);CAR.st.traded=(CAR.st.traded||0)+got;
  // what you sell changes the war: guns make the buyer stronger, medicine and food make them steadier and grateful
  const f=s.own;if(f&&f!=='you'&&FAC[f]){const need=needOf(f,g);if(need>=1.2)addRep(f,n*.35*(need-1),true);
    if(g==='arms')CAR.fac[f].str=clamp(CAR.fac[f].str+n*.18,5,95);else if(g==='meds'||g==='food')CAR.fac[f].str=clamp(CAR.fac[f].str+n*.05,5,95)}
  if(got>=1500)logE('log.traded',{count:n,good:goodName(g),place:siteName(s.id),cr:nf(got)});saveCareer();return n}
function tradeDay(){if(!CAR)return;for(const id in CAR.tr||{})for(const g in CAR.tr[id])CAR.tr[id][g]*=.55;
  for(const f in CAR.grudge||{})if(CAR.grudge[f]<=CAR.day){delete CAR.grudge[f];radio('fac:'+f,'fac.grudge_over')}}
// contract cargo you were trusted with: deliver it, keep it, or sell it to whoever pays most
const contractGood=m=>m.good||(m.type==='smuggle'?(m.client==='front'?'arms':'spirits'):m.client==='relief'?'meds':m.client==='corv'?'parts':'food');
function sellOutValue(m,s){const g=contractGood(m),units=HL.crates*8,enemy=rel(m.client,s.own)<-.2;return{g,units,enemy,cr:Math.round(Math.max(sellPrice(s,g)*units,m.reward*1.4)*(enemy?1.35:1)/10)*10}}
function sellOut(s){const m=G.mission;if(!m||!HL.crates)return;const v=sellOutValue(m,s);money(v.cr);deed('greed',2);deed('ruth',1);addRep(m.client,v.enemy?-32:-22);if(v.enemy&&s.own!=='you')addRep(s.own,5);
  if(v.g==='arms'&&FAC[s.own])CAR.fac[s.own].str=clamp(CAR.fac[s.own].str+v.units*.18,5,95);
  HL.crates=0;for(const e of m.items||[])e.gone=true;m.stage='done';G.mission=null;(CAR.grudge=CAR.grudge||{})[m.client]=CAR.day+3;CAR.st.betray=(CAR.st.betray||0)+1;
  radio('fac:'+m.client,'fac.betrayed',{place:siteName(s.id)});G.later.push({t:6,fn:()=>radio('ops','ops.sold_out',{fac:facName(m.client)})});
  ldrMem(m.client,'mem.sold',{fac:facName(s.own==='you'?m.client:s.own)});ldrOp(m.client,-15);if(v.enemy&&FAC[s.own]&&s.own!=='you')ldrMem(s.own,'mem.bought',{fac:facName(m.client)});
  G.later.push({t:25,fn:()=>postBounty(m.client,v.cr*.8,'betray')});
  logE('log.sold_out',{fac:facName(m.client),place:siteName(s.id),cr:nf(v.cr)});saveCareer()}
// walking off with a job's cargo turns it into goods in your hold
function keepCargo(m){if(!HL||!HL.crates)return false;const g=contractGood(m),units=HL.crates*8;HL.crates=0;deed('greed',1);addHold(g,Math.min(units,holdCap()-holdN()));
  addRep(m.client,-14);(CAR.grudge=CAR.grudge||{})[m.client]=CAR.day+2;radio('ops','ops.kept_cargo',{fac:facName(m.client),good:goodName(g)});logE('log.kept_cargo',{fac:facName(m.client),good:goodName(g)});
  ldrMem(m.client,'mem.kept',{good:goodName(g)});if(['proud','vengeful'].includes(ldr(m.client).per))G.later.push({t:25,fn:()=>postBounty(m.client,1500+CAR.pilot.lvl*300,'betray')});return true}
// the Authority watches its airspace: contraband near its towns and outposts gets noticed
function updTrade(dt){if(!CAR||!HL||!HL.alive||state!=='play')return;G.inspT=Math.max(0,(G.inspT||0)-dt);if(G.inspT>0||!contraband())return;
  const s=SITES.find(s=>s.own==='auth'&&dist2(s,HL)<650);if(!s)return;G.inspT=150;if(Math.random()<.55-Math.min(.35,(HL.agl<40?.25:0)+pstat('rep'))){
    const fine=Math.round(holdKg()*1.2/10)*10;addRep('auth',-7);radio('fac:auth','fac.contraband',{place:siteName(s.id),cr:nf(fine)});
    if(canPay(fine)&&standing('auth')!=='hostile'){money(-fine);logE('log.fined',{cr:nf(fine)})}}
  else radio('pilot','pilot.slipped_by')}
