// ---------------------------------------------------------------- rumours: buy talk in towns, hunt for what's buried out in the hills
const RUM_W={cache:30,stash:20,wreck:15,lost:12,relic:6,trap:17};
const rumCost=()=>Math.round((200+CAR.pilot.lvl*60)/callK('seeker')/10)*10;
function rumKind(){let s=0;for(const k in RUM_W)s+=RUM_W[k];let x=Math.random()*s;for(const k in RUM_W){x-=RUM_W[k];if(x<=0)return k}return'cache'}
function makeRum(s,kind){const p=landSpot(s.x,s.z,rnd(1200,3200));if(!p)return null;const r=rnd(220,340)/callK('seeker'),a=rnd(0,TAU),off=rnd(0,r*.7);
  const say=kind==='trap'?pick(['cache','stash','wreck','lost','relic']):kind;
  return{id:uid(),kind,say,x:p.x,z:p.z,cx:p.x+Math.cos(a)*off,cz:p.z+Math.sin(a)*off,r,from:s.id,day:CAR.day,left:10}}
function addRum(R){CAR.rum=CAR.rum||[];CAR.rum.push(R);rumMarks();saveCareer()}
function buyRumour(s){CAR.rum=CAR.rum||[];CAR.rumBuy=CAR.rumBuy||{};
  if(CAR.rum.length>=3)return'full';if(CAR.rumBuy[s.id]===CAR.day)return'limit';const c=rumCost();if(!canPay(c))return'cr';
  const R=makeRum(s,rumKind());if(!R)return'none';money(-c);CAR.rumBuy[s.id]=CAR.day;addRum(R);return''}
function rumMarks(){if(!G)return;G.marks=(G.marks||[]).filter(m=>!m.rum).concat((CAR.rum||[]).map(R=>({x:R.cx,z:R.cz,k:'mark.rumour',rum:R.id})))}
function rumNear(h){return(CAR.rum||[]).find(R=>Math.hypot(R.x-h.x,R.z-h.z)<45)}
function rumAction(h){if(!CAR||!landedOK(h)||G.dig)return null;const R=rumNear(h);if(!R)return null;
  return{k:'act.dig',fn:()=>{G.dig={id:R.id,t:6-Math.min(3,CAR.crew.filter(m=>m.st==='ok'&&!m.away&&m.assign==='squad').length)}}}}
function updRumour(dt){if(!CAR||!HL)return;const h=HL;if(!G.marks||!G.marks.some(m=>m.rum)&&(CAR.rum||[]).length)rumMarks();
  if(G.dig){const R=(CAR.rum||[]).find(x=>x.id===G.dig.id);if(!R){G.dig=null;return}
    if(!landedOK(h)){G.dig=null;G.prompt={k:'ui.rum.stop',age:0};return}
    G.dig.t-=dt;G.prompt={k:'ui.rum.dig',v:{s:Math.max(0,Math.ceil(G.dig.t))},age:0};if(G.dig.t<=0){G.dig=null;rumFind(R)}return}
  G.rumT=(G.rumT||0)-dt;if(G.rumT>0)return;G.rumT=1;
  for(const R of CAR.rum||[]){if(Math.hypot(R.cx-h.x,R.cz-h.z)>R.r+60||h.agl>220)continue;const d=Math.hypot(R.x-h.x,R.z-h.z);
    if(!G.prompt||/^ui\.rum\./.test(G.prompt.k||''))G.prompt={k:d<70?'ui.rum.hot':d<190?'ui.rum.warm':'ui.rum.cold',age:2};break}}
function rumFind(R){CAR.rum=CAR.rum.filter(x=>x!==R);rumMarks();const h=HL,lvl=CAR.pilot.lvl;CAR.st.digs=(CAR.st.digs||0)+1;deed('dare',1);
  if(R.kind==='cache'){const cr=Math.round(rnd(700,1600)*(1+lvl*.15)/10)*10;money(cr);dropLoot(h.x+4,h.z+3,{boost:.6});logE('log.rum_cache',{cr:nf(cr)})}
  else if(R.kind==='stash'){const n=6+(Math.random()*7|0);storeAdd('parts',n);logE('log.rum_stash',{count:n})}
  else if(R.kind==='wreck'){storeAdd('parts',4+(Math.random()*5|0));dropLoot(h.x+4,h.z+3,{r:3});logE('log.rum_wreck')}
  else if(R.kind==='relic'){dropLoot(h.x+4,h.z+3,{r:4});money(Math.round(rnd(1500,3000)/10)*10);logE('log.rum_relic')}
  else if(R.kind==='lost'){const m=genMerc();m.fee=0;m.mood=80;m.loy=60;m.hist.push({d:CAR.day,k:'hist.rum_found'});CAR.cands.unshift(m);logE('log.rum_lost',{name:mercName(m)})}
  else{const f=FACS.slice().sort((a,b)=>rep(a)-rep(b))[0];spawnHot({x:h.x,z:h.z},f==='relief'?'salt':f);radio('ops','ops.rum_trap');logE('log.rum_trap')}
  saveCareer()}
function rumourDay(){if(!CAR)return;CAR.rum=(CAR.rum||[]).filter(R=>{R.left--;if(R.left<=0){logE('log.rum_gone');return false}return true});
  const held=typeof heldTowns==='function'?heldTowns():[];if(held.length&&CAR.rum.length<3&&Math.random()<.25){const s=pick(held);const R=makeRum(s,rumKind()==='trap'?'cache':rumKind());if(R){addRum(R);radio('ops','ops.rum_free',{place:siteName(s.id)})}}
  rumMarks()}
function dropRum(id){CAR.rum=(CAR.rum||[]).filter(R=>R.id!==id);rumMarks();saveCareer();renderUI()}
function rumHTML(){const L=CAR.rum||[];if(!L.length)return'';const h=HL;
  return`<h3>${th('rum.head',{count:L.length})}</h3><div class="grid2">`+L.map(R=>`<div class="item"><p>“${th('rum.say.'+R.say)}”</p><p class="small dim">${th('rum.from',{place:siteName(R.from)})} · ${th('rum.where',{m:nf(Math.round(R.r/10)*10)})}</p>
    <div class="tags">${h?chip(th('ui.m',{n:nf(Math.hypot(R.cx-h.x,R.cz-h.z))})):''}${chip(th('rum.left',{count:R.left}),R.left<3?'#ff7a6a':'#ffd35a')}</div>${B(th('rum.drop'),()=>dropRum(R.id),{k:'rumx'+R.id})}</div>`).join('')+'</div>'}
function rumBuyHTML(s){const c=rumCost(),done=CAR.rumBuy&&CAR.rumBuy[s.id]===CAR.day,full=(CAR.rum||[]).length>=3;
  return`<h3>${th('rum.title')}</h3><p class="small dim">${th(done?'rum.limit':full?'rum.full':'rum.note')}</p>`+B(th('rum.buy',{cr:nf(c)}),()=>{const r=buyRumour(s);if(r==='')toast(t('rum.bought'),'good');else if(r==='cr')toast(t('ui.need_cr',{cr:nf(c)}),'bad');renderUI()},{cls:'primary',k:'rumbuy',off:done||full||!canPay(c)})}
{const mk=TAB.market;TAB.market=()=>{const h=mk();if(!G.market||!h)return h;return h+rumBuyHTML(SITE[G.market.site])}}
