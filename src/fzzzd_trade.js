// ---------------------------------------------------------------- trades: do enough of one kind of work and the valley knows you for it; a known trade pays 10% more, and clients ask for you first
const TRADES=[
  {id:'drover',need:40,n:()=>CAR.hdN||0,end:'hdEnd'},{id:'jumper',need:20,n:()=>CAR.jmpN||0,end:'jmpEnd'},{id:'logger',need:25,n:()=>CAR.logN||0,end:'logEnd'},
  {id:'duster',need:5,n:()=>CAR.sprN||0,end:'sprEnd'},{id:'lineman',need:4,n:()=>CAR.lnN||0,end:'lnEnd'},{id:'wolfer',need:3,n:()=>CAR.wolfN||0,end:'wolfEnd'},
  {id:'rail',need:4,n:()=>CAR.rail?(CAR.rail.fixN||0)+(CAR.rail.guardN||0):0,end:null},{id:'rain',need:2,n:()=>CAR.seedN||0,end:null}];
const hasTrade=id=>!!(CAR&&CAR.trd&&CAR.trd[id]);
function tradeCheck(){if(!CAR)return;CAR.trd=CAR.trd||{};for(const T of TRADES){if(CAR.trd[T.id]||T.n()<T.need)continue;CAR.trd[T.id]=CAR.day;addXP(100);radio('ops','ops.trade_new',{what:t('trd.'+T.id)});logE('log.trade_new',{what:t('trd.'+T.id)})}}
const TRADE_WRAP={hdEnd:f=>hdEnd=f,jmpEnd:f=>jmpEnd=f,logEnd:f=>logEnd=f,sprEnd:f=>sprEnd=f,lnEnd:f=>lnEnd=f,wolfEnd:f=>wolfEnd=f};
const TRADE_GET={hdEnd:()=>hdEnd,jmpEnd:()=>jmpEnd,logEnd:()=>logEnd,sprEnd:()=>sprEnd,lnEnd:()=>lnEnd,wolfEnd:()=>wolfEnd};
for(const T of TRADES){if(!T.end)continue;const f=TRADE_GET[T.end]();TRADE_WRAP[T.end](function(){const had=hasTrade(T.id),c0=CAR?CAR.cr:0;const r=f.apply(this,arguments);if(!CAR)return r;
  const d=CAR.cr-c0;if(had&&d>0){const b=Math.round(d*.1);money(b);G.trdBonus=b}tradeCheck();return r})}
{const s=railGuardWin;railGuardWin=function(){const had=hasTrade('rail'),c0=CAR.cr;const r=s.apply(this,arguments);const d=CAR.cr-c0;if(had&&d>0)money(Math.round(d*.1));tradeCheck();return r}}
{const sd=seedDay;seedDay=function(){const had=hasTrade('rain'),c0=CAR.cr;const r=sd.apply(this,arguments);const d=CAR.cr-c0;if(had&&d>0)money(Math.round(d*.1));tradeCheck();return r}}
// a known trade makes those offers come more often
{const f=hdChance;hdChance=()=>f()*(hasTrade('drover')?1.5:1)}{const f=sprChance;sprChance=()=>f()*(hasTrade('duster')?1.5:1)}{const f=jmpChance;jmpChance=()=>f()*(hasTrade('jumper')?1.4:1)}
function tradeHTML(){if(!CAR)return'';const rows=TRADES.map(T=>{const n=T.n(),has=hasTrade(T.id);return{T,n,has}}).filter(x=>x.has||x.n>0);if(!rows.length)return'';
  let s=`<div class="item"><b>${th('trd.title')}</b><p class="small">${th('trd.what')}</p>`;
  for(const x of rows)s+=`<p>${x.has?chip(th('trd.known'),'#b7f0b7'):chip(`${Math.min(x.n,x.T.need)}/${x.T.need}`,'#cfd8e0')} <b>${th('trd.'+x.T.id)}</b> <span class="small">${th('trd.how_'+x.T.id)}</span></p>`;return s+'</div>'}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+tradeHTML()}
