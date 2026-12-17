// ---------------------------------------------------------------- the sergeant: you name one of the crew to run the squad on the ground. The one you pick is proud of it; anyone with more experience who was passed over takes it personally
const NC_PROUD=6,NC_PASSED=3,NC_HOT=5,NC_GAP=3;
const ncOf=()=>CAR&&CAR.ncId?(CAR.crew||[]).find(m=>m&&m.id===CAR.ncId&&m.st!=='dead')||null:null;
function ncSet(id){if(!CAR)return'none';const m=(CAR.crew||[]).find(x=>x&&x.id===id&&x.st!=='dead');if(!m)return'none';if(CAR.ncId===id)return'same';
  if(CAR.ncD!==undefined&&(CAR.day||0)-CAR.ncD<NC_GAP&&ncOf())return'soon';
  CAR.ncId=id;CAR.ncD=CAR.day||0;m.mood=clamp((m.mood||0)+NC_PROUD,0,100);m.hist=m.hist||[];m.hist.push({d:CAR.day,k:'hist.nc_made'});let n=0;
  for(const o of CAR.crew){if(!o||o===m||o.st==='dead'||(o.lvl||1)<=(m.lvl||1))continue;o.mood=clamp((o.mood||0)-(o.quirk==='hothead'?NC_HOT:NC_PASSED),0,100);n++}
  radio('m:'+mercName(m),n?'crew.nc_made_passed':'crew.nc_made',{name:mercName(m),count:n});saveCareer&&saveCareer();return''}
function ncHTML(){if(!CAR)return'';const c=(CAR.crew||[]).filter(m=>m&&m.st!=='dead');if(!c.length)return'';const s=ncOf();
  const soon=s&&CAR.ncD!==undefined&&(CAR.day||0)-CAR.ncD<NC_GAP;
  return'<h3>'+th('nc.title')+'</h3><p class="small dim">'+th(s?'nc.now':'nc.none',{name:s?mercName(s):''})+'</p><div class="stat">'+c.filter(m=>m!==s).map(m=>B(th('nc.make',{name:mercName(m)}),()=>{const r=ncSet(m.id);if(r==='soon')toast(t('nc.soon'),'bad');renderUI()},{k:'nc'+m.id,off:soon})).join(' ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+ncHTML()}
// on the ground: anyone within shouting distance of a standing sergeant shoots steadier; a veteran sergeant steadies them more
const NC_R=45,NC_K=1.06,NC_VET_K=1.1;
function ncStep(out){const s=ncOf();for(const m of CAR&&CAR.crew||[])if(m&&!out.some(e=>e.m===m))m.ncNear=0;const se=s&&out.find(e=>e.m===s&&!e.down&&e.st!=='board');let n=0;
  for(const e of out){const on=!!(se&&e!==se&&!e.down&&Math.hypot(e.x-se.x,e.z-se.z)<NC_R);e.m.ncNear=on?(s.quirk==='veteran'?NC_VET_K:NC_K):0;if(on)n++}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!G||!CAR||state!=='play')return;G.ncT=(G.ncT||0)-dt;if(G.ncT<=0){G.ncT=1;ncStep(fdOut())}}}
{const la=lifeAcc;lifeAcc=function(m){return la(m)*(m&&m.ncNear?m.ncNear:1)}}
// every day with stripes: the sergeant grows into the job and more loyal; the squad takes on their temper. A joker or a storyteller keeps spirits up, a hothead rubs everyone the wrong way, a loner barely talks to them
const NC_TONE={joker:1,storyteller:1,cook:1,hothead:-1,loner:-1};
function ncDaily(){const s=ncOf();if(!s)return 0;s.loy=clamp((s.loy||0)+1,0,100);s.ncDays=(s.ncDays||0)+1;const d=NC_TONE[s.quirk]||0;if(!d)return 0;let n=0;
  for(const m of CAR.crew)if(m&&m!==s&&m.st!=='dead'){m.mood=clamp((m.mood||0)+d,0,100);n++}return d*n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.ncDay===CAR.day)return;if(CAR.ncDay!==undefined)ncDaily();CAR.ncDay=CAR.day}}
{const nh=ncHTML;ncHTML=function(){const s=ncOf();let h=nh();if(s&&s.ncDays){const d=NC_TONE[s.quirk]||0;h=h.replace('</p>',' '+th('nc.days',{count:s.ncDays})+(d?' '+th(d>0?'nc.tone_up':'nc.tone_down'):'')+'</p>')}return h}}
// losing the sergeant: the squad takes it hard, and the most experienced one left steps up on their own until you name someone
const NC_LOSS=4;
function ncLost(m){if(!CAR||!m||CAR.ncId!==m.id)return null;CAR.ncId=null;CAR.ncD=undefined;moodAll(-NC_LOSS);
  const left=(CAR.crew||[]).filter(o=>o&&o!==m&&o.st!=='dead');if(!left.length)return null;const n=left.reduce((a,b)=>(b.lvl||1)>(a.lvl||1)?b:a);
  CAR.ncId=n.id;CAR.ncD=undefined;n.hist=n.hist||[];n.hist.push({d:CAR.day,k:'hist.nc_step'});radio('m:'+mercName(n),'crew.nc_step',{name:mercName(m)});return n}
{const md=mercDies;mercDies=function(m,why){const was=CAR&&m&&CAR.ncId===m.id;const r=md(m,why);if(was)ncLost(m);return r}}
// knocking heads together: a sergeant who has had the stripes a few days steps into a crew feud before you have to. They won't be friends, but it stops
const NC_SETTLE=.25,NC_SETTLE_DAYS=3;
function ncSettle(F,roll){const s=ncOf();if(!F||!s||(s.ncDays||0)<NC_SETTLE_DAYS||F.a===s.id||F.b===s.id)return false;const a=crewById(F.a),b=crewById(F.b);if(!a||!b)return false;
  const ch=NC_SETTLE+(s.quirk==='veteran'?.15:0)-(s.quirk==='hothead'?.15:0);if((roll===undefined?Math.random():roll)>=ch)return false;
  a.rel[b.id]=b.rel[a.id]=-10;feudEnd(F,'nc',{a:mercName(a),b:mercName(b),name:mercName(s)});s.loy=clamp((s.loy||0)+2,0,100);CAR.ncS=(CAR.ncS||0)+1;radio('m:'+mercName(s),'crew.nc_settle',{a:mercName(a),b:mercName(b)});return true}
{const fd=feudDay;feudDay=function(){fd();for(const F of feuds().slice())ncSettle(F)}}
// every week the squad takes its lead from the sergeant: a loyal one makes everyone a little more loyal, a sergeant who's had enough of you spreads it
const NC_WEEK=7,NC_LOY_HI=60,NC_LOY_LO=30;
function ncWeek(){const s=ncOf();if(!s||!s.ncDays||s.ncDays%NC_WEEK)return 0;const l=s.loy||0;const d=l>=NC_LOY_HI?2:l<NC_LOY_LO?-1:0;if(!d)return 0;
  for(const m of CAR.crew)if(m&&m!==s&&m.st!=='dead')m.loy=clamp((m.loy||0)+d,0,100);radio('m:'+mercName(s),d>0?'crew.nc_week_up':'crew.nc_week_down',{});return d}
{const nd=ncDaily;ncDaily=function(){const r=nd();ncWeek();return r}}
// the sergeant drills the greenest hand each day, a little more the wider the gap; a loner won't bother
const NC_DRILL_MAX=20;
function ncDrill(){const s=ncOf();if(!s||s.quirk==='loner')return null;const g=(CAR.crew||[]).filter(m=>m&&m!==s&&m.st!=='dead'&&(m.lvl||1)<(s.lvl||1));if(!g.length)return null;
  g.sort((a,b)=>(a.lvl||1)-(b.lvl||1)||(a.xp||0)-(b.xp||0));const m=g[0];const n=Math.min(NC_DRILL_MAX,6+2*((s.lvl||1)-(m.lvl||1)));mercXP(m,n);CAR.ncDrill=m.id;return{m,n}}
{const nd=ncDaily;ncDaily=function(){const r=nd();ncDrill();return r}}
{const nh=ncHTML;ncHTML=function(){let h=nh();const s=ncOf(),m=CAR&&CAR.ncDrill&&crewById(CAR.ncDrill);if(s&&m&&m.st!=='dead'&&s.quirk!=='loner')h=h.replace('</p>',' '+th('nc.drill',{name:mercName(m)})+'</p>');return h}}
// standing a sergeant down, or replacing one, stings: they lose face in front of the crew
const NC_DROP=6,NC_DROP_HOT=10,NC_DROP_LOY=3;
function ncDemote(m){if(!m)return;m.mood=clamp((m.mood||0)-(m.quirk==='hothead'?NC_DROP_HOT:NC_DROP),0,100);m.loy=clamp((m.loy||0)-NC_DROP_LOY,0,100);
  m.hist=m.hist||[];m.hist.push({d:CAR.day,k:'hist.nc_dropped'});radio('m:'+mercName(m),'crew.nc_dropped',{})}
{const ns=ncSet;ncSet=function(id){const old=ncOf();const r=ns(id);if(r===''&&old&&old.id!==id)ncDemote(old);return r}}
function ncDrop(){const s=ncOf();if(!s)return'none';if(CAR.ncD!==undefined&&(CAR.day||0)-CAR.ncD<NC_GAP)return'soon';CAR.ncId=null;CAR.ncD=CAR.day||0;ncDemote(s);saveCareer&&saveCareer();return''}
{const nh=ncHTML;ncHTML=function(){const h=nh();const s=ncOf();if(!s)return h;const soon=CAR.ncD!==undefined&&(CAR.day||0)-CAR.ncD<NC_GAP;
  return h+'<div class="stat">'+B(th('nc.drop',{name:mercName(s)}),()=>{if(ncDrop()==='soon')toast(t('nc.soon'),'bad');renderUI()},{k:'ncdrop',off:soon})+'</div>'}}
// after ten days running the squad, the sergeant asks to be paid for it. Pay, and they're proud; refuse, and they remember
const NC_ASK_DAYS=10,NC_RAISE=.15;
const ncCr=n=>t('ui.cr',{cr:nf(n)});
const ncRaise=m=>Math.max(5,Math.round((m.wage||0)*NC_RAISE/5)*5);
function ncAsk(){const s=ncOf();if(!s||s.ncAsked||(s.ncDays||0)<NC_ASK_DAYS)return false;s.ncAsked=1;CAR.ncAsk=s.id;radio('m:'+mercName(s),'crew.nc_ask',{amount:ncCr(ncRaise(s))});return true}
function ncAnswer(yes){const s=ncOf();if(!s||CAR.ncAsk!==s.id)return'none';CAR.ncAsk=null;
  if(yes){s.wage=(s.wage||0)+ncRaise(s);s.mood=clamp((s.mood||0)+5,0,100);s.loy=clamp((s.loy||0)+3,0,100);radio('m:'+mercName(s),'crew.nc_paid',{})}
  else{s.mood=clamp((s.mood||0)-(s.trait==='greedy'?12:8),0,100);s.loy=clamp((s.loy||0)-5,0,100);s.ncSore=1;radio('m:'+mercName(s),'crew.nc_refused',{})}
  saveCareer&&saveCareer();return''}
{const nd=ncDaily;ncDaily=function(){const r=nd();ncAsk();return r}}
{const nh=ncHTML;ncHTML=function(){const h=nh();const s=ncOf();if(!s||CAR.ncAsk!==s.id)return h;
  return h+'<p class="small">'+th('nc.ask',{name:mercName(s),amount:ncCr(ncRaise(s))})+'</p><div class="stat">'+B(th('nc.pay_yes'),()=>{ncAnswer(true);renderUI()},{k:'ncyes',cls:'primary'})+' '+B(th('nc.pay_no'),()=>{ncAnswer(false);renderUI()},{k:'ncno'})+'</div>'}}
// a sergeant you refused does the job, but only just: half the steadying in the field until you make it right
function ncMend(){const s=ncOf();if(!s||!s.ncSore)return'none';s.ncSore=0;s.wage=(s.wage||0)+ncRaise(s);s.mood=clamp((s.mood||0)+2,0,100);radio('m:'+mercName(s),'crew.nc_mended',{});saveCareer&&saveCareer();return''}
{const st=ncStep;ncStep=function(out){const r=st(out);const s=ncOf();if(s&&s.ncSore)for(const m of CAR.crew||[])if(m&&m.ncNear>1)m.ncNear=1+(m.ncNear-1)/2;return r}}
{const nh=ncHTML;ncHTML=function(){const h=nh();const s=ncOf();if(!s||!s.ncSore)return h;
  return h+'<p class="small dim">'+th('nc.sore',{name:mercName(s)})+'</p><div class="stat">'+B(th('nc.mend',{amount:ncCr(ncRaise(s))}),()=>{ncMend();renderUI()},{k:'ncmend'})+'</div>'}}
