// ---------------------------------------------------------------- the nest egg: everyone puts a little of their pay aside. Once an older hand has enough, they start thinking about getting out, and you decide how that goes
const NX_SAVE=.2,NX_AGE=35,NX_GOAL_DAYS=30,NX_GLAD=2;
function nxGoal(m){if(!m.nxGoal)m.nxGoal=Math.round((m.wage||100)*NX_GOAL_DAYS*(1+Math.random()*.5));return m.nxGoal}
function nxDaily(){if(!CAR)return null;for(const m of CAR.crew||[]){if(!m||m.st==='dead')continue;m.nxSave=(m.nxSave||0)+Math.round((m.wage||0)*NX_SAVE);nxGoal(m)}
  if(CAR.nxAsk&&(CAR.crew||[]).some(m=>m&&m.id===CAR.nxAsk&&m.st!=='dead'))return null;CAR.nxAsk=null;
  const m=(CAR.crew||[]).find(m=>m&&m.st!=='dead'&&!m.nxAsked&&(m.age||0)>=NX_AGE&&m.nxSave>=nxGoal(m));if(!m)return null;
  m.nxAsked=1;CAR.nxAsk=m.id;radio('m:'+mercName(m),'crew.nx_ask',{});return m}
function nxLetGo(){const m=CAR&&(CAR.crew||[]).find(x=>x&&x.id===CAR.nxAsk);if(!m)return'none';CAR.nxAsk=null;m.hist=m.hist||[];m.hist.push({d:CAR.day,k:'hist.nx_retired'});
  CAR.nxGone=(CAR.nxGone||[]).concat({n1:m.n1,n2:m.n2,d:CAR.day});radio('m:'+mercName(m),'crew.nx_bye',{});dismiss(m.id);moodAll(NX_GLAD);return''}
function nxHTML(){if(!CAR)return'';const m=(CAR.crew||[]).find(x=>x&&x.id===CAR.nxAsk&&x.st!=='dead');let h='';
  if(m)h+='<h3>'+th('nx.title')+'</h3><p class="small">'+th('nx.ask',{name:mercName(m)})+'</p><div class="stat">'+B(th('nx.let_go'),()=>{nxLetGo();renderUI()},{k:'nxgo'})+'</div>';
  const g=CAR.nxGone||[];if(g.length)h+='<p class="small dim">'+th('nx.gone',{count:g.length})+'</p>';return h}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.nxDay===CAR.day)return;if(CAR.nxDay!==undefined)nxDaily();CAR.nxDay=CAR.day}}
{const cr=TAB.crew;TAB.crew=()=>cr()+nxHTML()}
// or ask them to stay: a loyal hand will, for a while, though it costs them; one who isn't loyal goes anyway, and the crew sees how you handled it
const NX_STAY_LOY=50,NX_STAY_MOOD=3,NX_STAY_GOAL=1.5,NX_SOUR=3;
function nxStay(){const m=CAR&&(CAR.crew||[]).find(x=>x&&x.id===CAR.nxAsk&&x.st!=='dead');if(!m)return'none';CAR.nxAsk=null;
  if((m.loy||0)>=NX_STAY_LOY){m.mood=clamp((m.mood||0)-NX_STAY_MOOD,0,100);m.nxGoal=Math.round(nxGoal(m)*NX_STAY_GOAL);m.nxAsked=0;m.hist=m.hist||[];m.hist.push({d:CAR.day,k:'hist.nx_stayed'});radio('m:'+mercName(m),'crew.nx_stay',{});return'stayed'}
  m.hist=m.hist||[];m.hist.push({d:CAR.day,k:'hist.nx_retired'});CAR.nxGone=(CAR.nxGone||[]).concat({n1:m.n1,n2:m.n2,d:CAR.day});radio('m:'+mercName(m),'crew.nx_go_anyway',{});dismiss(m.id);moodAll(-NX_SOUR);return'left'}
{const nh=nxHTML;nxHTML=function(){const h=nh();const m=CAR&&(CAR.crew||[]).find(x=>x&&x.id===CAR.nxAsk&&x.st!=='dead');if(!m)return h;
  return h+'<div class="stat">'+B(th('nx.stay'),()=>{const r=nxStay();if(r==='left')toast(t('nx.left_anyway',{name:mercName(m)}),'bad');renderUI()},{k:'nxstay'})+'</div>'}}
// the retired settle somewhere in the valley, and a week or two later they send word: a bit of money, someone they think you should hire, or just news
const NX_WORD_MIN=5,NX_WORD_SPAN=10;
{const lg=nxLetGo;nxLetGo=function(){const id=CAR&&CAR.nxAsk;const r=lg();if(r===''){const g=CAR.nxGone[CAR.nxGone.length-1];const s=pick(towns());if(g){g.at=s&&s.id;g.word=(CAR.day||0)+NX_WORD_MIN+(Math.random()*NX_WORD_SPAN|0)}}return r}}
function nxWord(g,roll){if(!g||g.said)return null;g.said=1;const r=roll===undefined?Math.random():roll;const name=g.n1+' '+g.n2;const place=g.at?siteName(g.at):'';
  if(r<.35){const cr=40+(Math.random()*80|0);money(cr);radio('ops','ops.nx_gift',{name,place,cr:nf(cr)});return'gift'}
  if(r<.65&&CAR.cands){const m=genMerc();CAR.cands.unshift(m);radio('ops','ops.nx_refer',{name,who:mercName(m)});return'refer'}
  moodAll(1);radio('ops','ops.nx_news',{name,place});return'news'}
{const nd=nxDaily;nxDaily=function(){const r=nd();for(const g of CAR.nxGone||[])if(!g.said&&g.word!==undefined&&(CAR.day||0)>=g.word)nxWord(g);return r}}
// land where one of your retired hands settled and they come out to say hello; the crew like seeing them doing well. Once a week each
const NX_VISIT_GAP=7,NX_VISIT_MOOD=2;
function nxVisitAt(s){if(!CAR||!s)return null;const g=(CAR.nxGone||[]).find(g=>g.at===s.id&&(g.seen===undefined||(CAR.day||0)-g.seen>=NX_VISIT_GAP));if(!g)return null;
  g.seen=CAR.day||0;moodAll(NX_VISIT_MOOD);const o=(CAR.crew||[]).find(m=>m&&m.st!=='dead');radio(o?'m:'+mercName(o):'pilot','crew.nx_visit',{name:g.n1+' '+g.n2});return g}
{const ur=updRout;updRout=function(dt){ur(dt);if(!G||!CAR||state!=='play'||!HL||!HL.onGround||!(CAR.nxGone||[]).length)return;G.nxT=(G.nxT||0)-dt;if(G.nxT>0)return;G.nxT=1;
  if(!landedOK(HL))return;const s=towns().find(s=>dist2(s,HL)<320);if(s)nxVisitAt(s)}}
// a retired hand will come back once, if you really need them: it costs a proper fee, and they come back on their own terms
const NX_BACK_FEE=4;
{const lg=nxLetGo;nxLetGo=function(){const m=CAR&&(CAR.crew||[]).find(x=>x&&x.id===CAR.nxAsk);const keep=m&&{lvl:m.lvl,role:m.role,trait:m.trait,quirk:m.quirk,age:m.age,wage:m.wage};
  const r=lg();if(r===''&&keep){const g=CAR.nxGone[CAR.nxGone.length-1];if(g)Object.assign(g,keep)}return r}}
const nxFee=g=>Math.round((g.wage||150)*NX_BACK_FEE/10)*10;
function nxBack(i){const g=CAR&&(CAR.nxGone||[])[i];if(!g||g.back||g.lvl===undefined)return'none';if(CAR.crew.length>=crewCap())return'full';const fee=nxFee(g);if(!canPay(fee))return'cr';
  money(-fee);const m=genMerc();Object.assign(m,{n1:g.n1,n2:g.n2,lvl:g.lvl,role:g.role,trait:g.trait,quirk:g.quirk,age:(g.age||40)+1,wage:Math.round((g.wage||m.wage)*1.2/5)*5,mood:60,loy:60,nxAsked:1,nxSave:0,nxGoal:0});
  m.hist.push({d:CAR.day,k:'hist.nx_back'});g.back=1;CAR.crew.push(m);radio('m:'+mercName(m),'crew.nx_back',{});saveCareer&&saveCareer();return''}
{const nh=nxHTML;nxHTML=function(){const h=nh();const g=(CAR&&CAR.nxGone||[]);const can=g.map((x,i)=>[x,i]).filter(([x])=>!x.back&&x.lvl!==undefined);if(!can.length)return h;
  return h+'<div class="stat">'+can.map(([x,i])=>B(th('nx.back',{name:x.n1+' '+x.n2,cr:nf(nxFee(x))}),()=>{const r=nxBack(i);if(r)toast(t(r==='full'?'nx.full':r==='cr'?'nx.poor':'nx.title'),'bad');renderUI()},{k:'nxb'+i})).join(' ')+'</div>'}}
// when someone dies, what they saved goes to their partner in the crew if they had one, which may bring that partner's own retirement closer
function nxLegacy(m){if(!m||!(m.nxSave>0)||!CAR)return null;const p=m.partner&&(CAR.crew||[]).find(o=>o&&o.id===m.partner&&o.st!=='dead');const n=m.nxSave;m.nxSave=0;
  if(p){p.nxSave=(p.nxSave||0)+n;p.hist=p.hist||[];p.hist.push({d:CAR.day,k:'hist.nx_left'});radio('m:'+mercName(p),'crew.nx_left',{name:mercName(m)});return p}
  logE('log.nx_home',{name:mercName(m),cr:nf(n)});return null}
{const md=mercDies;mercDies=function(m,why){md(m,why);nxLegacy(m)}}
// when money is tight the crew can lend the outfit some of what they've put by. You pay it back with a little extra once you're flush; leave it too long and they start to fret
const NX_LEND=.3,NX_LEND_LOY=40,NX_LEND_MIN=50,NX_LEND_INT=1.1,NX_FLUSH=200,NX_FRET=14;
const nxLenders=()=>(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead'&&(m.loy||0)>=NX_LEND_LOY&&(m.nxSave||0)>0);
const nxLendable=()=>nxLenders().reduce((a,m)=>a+Math.floor(m.nxSave*NX_LEND),0);
function nxBorrow(){if(!CAR)return'none';if(CAR.nxDebt>0)return'owed';const amt=nxLendable();if(amt<NX_LEND_MIN)return'none';
  for(const m of nxLenders()){const s=Math.floor(m.nxSave*NX_LEND);m.nxSave-=s;m.nxLent=(m.nxLent||0)+s}
  CAR.nxDebt=Math.round(amt*NX_LEND_INT);CAR.nxDebtD=CAR.day||0;money(amt);radio('ops','ops.nx_borrow',{cr:nf(amt),back:nf(CAR.nxDebt)});saveCareer&&saveCareer();return''}
function nxRepay(){if(!CAR||!(CAR.nxDebt>0))return'none';if((CAR.cr||0)<CAR.nxDebt+NX_FLUSH)return'cr';money(-CAR.nxDebt);
  for(const m of CAR.crew||[])if(m&&m.nxLent){if(m.st!=='dead'){m.nxSave=(m.nxSave||0)+Math.round(m.nxLent*NX_LEND_INT);m.mood=clamp((m.mood||0)+2,0,100)}m.nxLent=0}
  CAR.nxDebt=0;radio('ops','ops.nx_repaid',{});return''}
{const nd=nxDaily;nxDaily=function(){const r=nd();if(CAR.nxDebt>0){if(nxRepay()==='cr'&&(CAR.day||0)-CAR.nxDebtD>=NX_FRET)for(const m of CAR.crew||[])if(m&&m.nxLent&&m.st!=='dead')m.mood=clamp((m.mood||0)-1,0,100)}return r}}
{const nh=nxHTML;nxHTML=function(){const h=nh();if(!CAR)return h;if(CAR.nxDebt>0)return h+'<p class="small dim">'+th('nx.owed',{cr:nf(CAR.nxDebt)})+'</p>';const a=nxLendable();if(a<NX_LEND_MIN)return h;
  return h+'<div class="stat">'+B(th('nx.borrow',{cr:nf(a)}),()=>{nxBorrow();renderUI()},{k:'nxborrow'})+'</div>'}}
// the crew screen shows how close each older hand is to having enough put by, so a retirement never comes out of nowhere
const NX_SHOW_AT=.5;
function nxRows(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead'&&(m.age||0)>=NX_AGE&&m.nxGoal&&(m.nxSave||0)>=m.nxGoal*NX_SHOW_AT&&CAR.nxAsk!==m.id)
  .map(m=>({m,p:Math.min(100,Math.round(100*(m.nxSave||0)/m.nxGoal))})).sort((a,b)=>b.p-a.p)}
{const nh=nxHTML;nxHTML=function(){const h=nh();const r=nxRows();if(!r.length)return h;
  return h+'<p class="small dim">'+th('nx.savings_h')+' '+r.map(x=>chip(th('nx.savings',{name:mercName(x.m),pct:x.p}),x.p>=90?'#e0a040':'#8aa')).join(" ")+'</p>'}}
// anyone leaving or killed while the outfit still owes them from a crew loan is paid their share first; the dead's share joins what they leave behind
function nxSettle(m){if(!m||!m.nxLent||!CAR)return 0;const owed=Math.round(m.nxLent*NX_LEND_INT);m.nxLent=0;CAR.nxDebt=Math.max(0,(CAR.nxDebt||0)-owed);money(-owed);m.nxSave=(m.nxSave||0)+owed;return owed}
{const ds=dismiss;dismiss=function(id){const m=CAR&&(CAR.crew||[]).find(x=>x&&x.id===id);if(m)nxSettle(m);return ds(id)}}
{const md=mercDies;mercDies=function(m,why){nxSettle(m);return md(m,why)}}
// gamblers play cards for savings most nights. Money moves around the crew; lucky ones win a bit more often, and a bad run makes the loser sulk
const NX_CARD_P=.5,NX_STAKE=30;
function nxCards(roll,roll2){if(!CAR)return null;const live=(CAR.crew||[]).filter(m=>m&&m.st!=='dead');const g=live.find(m=>m.quirk==='gambler'&&(m.nxSave||0)>0);if(!g)return null;
  if((roll===undefined?Math.random():roll)>NX_CARD_P)return null;const o=live.filter(m=>m!==g&&(m.nxSave||0)>0);if(!o.length)return null;const p=o[(Math.random()*o.length)|0];
  const st=Math.min(NX_STAKE,g.nxSave,p.nxSave);const gw=(roll2===undefined?Math.random():roll2)<.5+(g.trait==='lucky'?.1:0)-(p.trait==='lucky'?.1:0);const w=gw?g:p,l=gw?p:g;
  w.nxSave+=st;l.nxSave-=st;l.nxLoss=(l.nxLoss||0)+1;w.nxLoss=0;if(l.nxLoss>=3){l.mood=clamp((l.mood||0)-2,0,100);l.nxLoss=0;radio('m:'+mercName(l),'crew.nx_cards',{name:mercName(w)})}
  return{w,l,st}}
{const nd=nxDaily;nxDaily=function(){const r=nd();nxCards();return r}}
// you can ban the card games. The gamblers hate it and the pious are pleased; lift the ban and it all swings back
function nxBan(on){if(!CAR)return'none';on=!!on;if(!!CAR.nxNoCards===on)return'same';CAR.nxNoCards=on;
  for(const m of CAR.crew||[]){if(!m||m.st==='dead')continue;const d=m.quirk==='gambler'?(on?-4:3):m.quirk==='pious'?(on?2:-1):0;if(d)m.mood=clamp((m.mood||0)+d,0,100)}
  radio('pilot',on?'pilot.nx_ban':'pilot.nx_unban',{});saveCareer&&saveCareer();return''}
{const c=nxCards;nxCards=function(a,b){if(CAR&&CAR.nxNoCards)return null;return c(a,b)}}
{const nh=nxHTML;nxHTML=function(){const h=nh();if(!CAR||!(CAR.crew||[]).some(m=>m&&m.st!=='dead'&&m.quirk==='gambler'))return h;
  return h+'<div class="stat">'+B(th(CAR.nxNoCards?'nx.allow_cards':'nx.ban_cards'),()=>{nxBan(!CAR.nxNoCards);renderUI()},{k:'nxban'})+'</div>'}}
// a ban doesn't stop a real gambler for long: now and then they play anyway, and sometimes word gets back to you
const NX_SECRET_P=.15,NX_CAUGHT_P=.4;
function nxSecret(roll,caught){if(!CAR||!CAR.nxNoCards)return null;const g=(CAR.crew||[]).find(m=>m&&m.st!=='dead'&&m.quirk==='gambler'&&(m.nxSave||0)>0);if(!g)return null;
  if((roll===undefined?Math.random():roll)>NX_SECRET_P)return null;CAR.nxNoCards=false;const r=nxCards(0,undefined);CAR.nxNoCards=true;if(!r)return null;
  if((caught===undefined?Math.random():caught)<NX_CAUGHT_P){g.loy=clamp((g.loy||0)-2,0,100);radio('ops','ops.nx_caught',{name:mercName(g)});r.caught=1}return r}
{const nd=nxDaily;nxDaily=function(){const r=nd();nxSecret();return r}}
// a winner on a run of three hands spends part of the pot on a round for everyone
const NX_ROUND=15;
function nxRound(r){if(!r||!r.w||!r.l)return false;const w=r.w;r.l.nxWin=0;w.nxWin=(w.nxWin||0)+1;if(w.nxWin<3)return false;w.nxWin=0;if((w.nxSave||0)<NX_ROUND)return false;
  w.nxSave-=NX_ROUND;for(const m of CAR.crew||[])if(m&&m!==w&&m.st!=='dead')m.mood=clamp((m.mood||0)+1,0,100);radio('m:'+mercName(w),'crew.nx_round',{});return true}
{const c=nxCards;nxCards=function(a,b){const r=c(a,b);if(r)nxRound(r);return r}}
// lose your last coin at cards and you sulk for days, unless the pilot quietly puts something back in your pocket
const NX_BROKE_D=5,NX_GIFT=25;
function nxBrokeChk(r){if(!r||!r.l||!CAR)return false;const l=r.l;if((l.nxSave||0)>0)return false;l.nxBroke=CAR.day+NX_BROKE_D;radio('m:'+mercName(l),'crew.nx_broke',{name:mercName(r.w)});return true}
{const c=nxCards;nxCards=function(a,b){const r=c(a,b);if(r)nxBrokeChk(r);return r}}
function nxBrokeDay(){if(!CAR)return 0;let n=0;for(const m of CAR.crew||[]){if(!m||m.st==='dead'||!m.nxBroke)continue;if(CAR.day>=m.nxBroke){delete m.nxBroke;continue}m.mood=clamp((m.mood||0)-1,0,100);n++}return n}
{const nd=nxDaily;nxDaily=function(){const r=nd();nxBrokeDay();return r}}
function nxGift(id){if(!CAR)return'none';const m=(CAR.crew||[]).find(x=>x&&x.id===id&&x.st!=='dead'&&x.nxBroke);if(!m)return'none';if((CAR.cr||0)<NX_GIFT)return'cash';
  CAR.cr-=NX_GIFT;m.nxSave=(m.nxSave||0)+NX_GIFT;delete m.nxBroke;m.mood=clamp((m.mood||0)+3,0,100);m.loy=clamp((m.loy||0)+1,0,100);radio('m:'+mercName(m),'crew.nx_gift',{});saveCareer&&saveCareer();return''}
{const nh=nxHTML;nxHTML=function(){const h=nh();if(!CAR)return h;const b=(CAR.crew||[]).filter(m=>m&&m.st!=='dead'&&m.nxBroke);if(!b.length)return h;
  return h+b.map(m=>'<div class="stat">'+chip(t('nx.broke',{name:mercName(m)}),'#c96')+' '+B(th('nx.gift',{cr:t('ui.cr',{cr:nf(NX_GIFT)})}),()=>{const e=nxGift(m.id);if(e)toast(t(e==='cash'?'nx.gift_poor':'nx.gift_none'),'bad');renderUI()},{k:'nxgift'+m.id})+'</div>').join('')}}
