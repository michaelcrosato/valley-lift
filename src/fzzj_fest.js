// ---------------------------------------------------------------- festivals: a town throws a party once in a while; sell it what it drinks, buzz the square for the crowd, and give the crew a night off
const FEST_K={spring:'plant',summer:'fair',autumn:'harvest',winter:'lights'};
const festOf=()=>CAR&&CAR.fest||null;
const festLive=()=>{const F=festOf();return !!(F&&CAR.day>=F.day-3&&CAR.day<=F.day)};
const festToday=()=>{const F=festOf();return !!(F&&CAR.day===F.day)};
function festMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.fest);const F=festOf();if(!F||!festLive())return;const s=SITE[F.site];if(s)G.marks.push({x:s.x,z:s.z,k:'mark.fest',fest:1})}
function festDay(){const F=festOf();if(F&&CAR.day>F.day){CAR.fest=null;CAR.festN=(CAR.festN||0)+1;festMarks()}
  if(!festOf()&&CAR.day>2&&Math.random()<.15){const s=pick(SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))));if(s){CAR.fest={site:s.id,day:CAR.day+3,k:FEST_K[seasonOf()]||'fair',party:false,pass:false};radio('ops','ops.fest_soon',{place:siteName(s.id),what:t('fest.k_'+CAR.fest.k)});logE('log.fest_soon',{place:siteName(s.id)})}}
  else if(festToday())radio('ops','ops.fest_today',{place:siteName(festOf().site)});festMarks()}
{const f=midPrice;midPrice=function(s,g){const F=festOf();let k=f(s,g);if(F&&s&&s.id===F.site&&festLive())k*=g==='spirits'?1.8:g==='food'?1.5:1;return k}}
function festAction(h){const F=festOf();if(!F||!G||!festToday()||F.party||!landedOK(h)||!atTown(h,F.site))return null;const n=CAR.crew.filter(m=>m.st!=='dead').length;const cr=30*n;
  return{k:'act.fest_party',v:{cr:nf(cr)},fn:()=>{if(!canPay(cr)){G.prompt={k:'ui.fest_cash',age:0};return}money(-cr);F.party=true;moodAll(10);const s=SITE[F.site],r=Math.random();
    if(r<.15){if(FAC[s.own])addRep(s.own,-3,true);moodAll(-3);radio('pilot','pilot.fest_brawl');logE('log.fest_brawl',{place:siteName(s.id)})}
    else if(r<.3){const m=pick(CAR.crew.filter(x=>x.st!=='dead'));if(m){m.mood=clamp(m.mood+8,0,100);radio('pilot','pilot.fest_love',{name:mercName(m)});logE('log.fest_love',{name:mercName(m),place:siteName(s.id)})}}
    else{radio('pilot','pilot.fest_party');logE('log.fest_party',{place:siteName(s.id)})}saveCareer()}}}
function updFest(dt){const F=festOf();if(!F||!G||!CAR)return;if(festLive()&&(!G.marks||!G.marks.some(k=>k.fest)))festMarks();if(!festToday()||F.pass)return;const h=HL;if(!h||!h.alive||h.onGround)return;
  const s=SITE[F.site];if(!s||Math.hypot(s.x-h.x,s.z-h.z)>(s.ro||200)*.6)return;const agl=h.y-terrH(h.x,h.z),v=Math.hypot(h.vx,h.vz);if(agl>60||v<30)return;
  F.pass=true;const cr=Math.round((300+CAR.pilot.lvl*40)/50)*50;money(cr);deed('dare',1);if(FAC[s.own])addRep(s.own,3,true);if(s.own==='you'&&typeof tw==='function'){const W=tw(s);if(W)W.loy=clamp(W.loy+4,0,100)}
  radio('pilot','pilot.fest_pass',{cr:nf(cr)});logE('log.fest_pass',{place:siteName(s.id)});addXP(30);saveCareer()}
function festHTML(){const F=festOf();if(!F)return'';const s=SITE[F.site];if(!s)return'';const d=F.day-CAR.day;
  let h=`<div class="item"><b>${th('fest.title',{what:th('fest.k_'+F.k),place:siteName(F.site)})}</b> ${chip(d>0?th('fest.in',{count:d}):th('fest.today'),'#ffcf8a')}`;
  h+=`<p class="small">${th('fest.how')}</p>`;if(F.pass)h+=`<p class="small">${th('fest.passed')}</p>`;if(F.party)h+=`<p class="small">${th('fest.partied')}</p>`;return h+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+festHTML()}
