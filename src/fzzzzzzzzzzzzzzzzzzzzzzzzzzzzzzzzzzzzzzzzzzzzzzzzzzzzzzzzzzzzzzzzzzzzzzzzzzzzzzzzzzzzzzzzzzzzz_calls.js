// ---------------------------------------------------------------- close calls: every time a merc goes down in the field and gets back up, the crew remembers where it happened, and the tally becomes part of who they are
const SX_MAX=12;
function sxNear(x,z){let b=null,bd=1e18;for(const s of SITES){const d=(s.x-x)**2+(s.z-z)**2;if(d<bd){bd=d;b=s}}return b}
function sxMark(m,x,z){if(!m||!CAR)return null;m.sxN=(m.sxN||0)+1;const s=sxNear(x,z);m.sxL=m.sxL||[];m.sxL.push({d:CAR.day,p:s?s.id:null});if(m.sxL.length>SX_MAX)m.sxL.shift();CAR.sxN=(CAR.sxN||0)+1;return m.sxL[m.sxL.length-1]}
{const mh=mercHit;mercHit=function(e,n){const was=e&&!e.down&&e.hp>0;mh(e,n);if(was&&e.down&&e.m)sxMark(e.m,e.x,e.z)}}
function sxHTML(){const c=(CAR&&CAR.crew||[]).filter(m=>m&&m.sxN&&m.st!=='dead');if(!c.length)return'';
  return'<div class="stat">'+th('sx.tab_h')+'</div>'+c.map(m=>{const l=m.sxL&&m.sxL[m.sxL.length-1];return'<div class="stat">'+th('sx.row',{name:mercName(m),count:m.sxN})+(l&&l.p?' '+chip(th('sx.last',{place:siteName(l.p)}),'#b5654a'):'')+'</div>'}).join('')}
{const cr=TAB.crew;TAB.crew=()=>cr()+sxHTML()}
// round the fire, the one with the most close calls tells about the worst of them; the listener hangs on every word, the teller laughs it off
const SX_TELL=2;
function sxTell(a,b){if(!a||!b)return null;const te=(a.sxN||0)>=(b.sxN||0)?a:b,l=te===a?b:a;if((te.sxN||0)<SX_TELL||!te.sxL||!te.sxL.length)return null;
  const p=te.sxL[te.sxL.length-1].p;te.mood=clamp((te.mood||0)+2,0,100);l.mood=clamp((l.mood||0)+2,0,100);if(te.rel&&l.rel)bond([te,l],3);
  CAR.sxT=(CAR.sxT||0)+1;radio('m:'+mercName(te),'crew.sx_tell',{place:p?siteName(p):t('sx.nowhere'),count:te.sxN});return te}
{const cs=cfStory;cfStory=function(out){const r=cs(out);if(r&&r.length===2)sxTell(r[0],r[1]);return r}}
// going back: land near a place where someone aboard went down and they feel it; most go quiet, a veteran or a hothead wants a word with whoever's still there
const SX_BACK_R=600;
function sxBackAt(s,ms){if(!s||!CAR)return 0;let n=0;for(const m of ms||[]){if(!m||m.st==='dead'||!m.sxL||!m.sxL.some(l=>l.p===s.id))continue;m.sxB=m.sxB||{};if(m.sxB[s.id]===CAR.day)continue;m.sxB[s.id]=CAR.day;
  const hard=m.quirk==='veteran'||m.quirk==='hothead';m.mood=clamp((m.mood||0)+(hard?1:-2),0,100);radio('m:'+mercName(m),hard?'crew.sx_back_hard':'crew.sx_back',{place:siteName(s.id)});n++}return n}
function sxBack(h){if(!h||!CAR||!landedOK(h))return 0;const s=sxNear(h.x,h.z);if(!s||(s.x-h.x)**2+(s.z-h.z)**2>SX_BACK_R*SX_BACK_R)return 0;return sxBackAt(s,h.mercs)}
{const ur=updRout;updRout=function(dt){ur(dt);if(G&&CAR&&state==='play'&&HL&&HL.onGround)sxBack(HL)}}
// hard to kill: after three close calls a merc knows how to lie still, keep pressure on and wait. Their bleed-out clock runs a quarter slower, and the crew says so out loud the day they earn it
const SX_HARD=3,SX_GRIT=.25;
const sxHard=m=>!!m&&(m.sxN||0)>=SX_HARD;
function sxGrit(e,dt){if(!e||!e.down||e.gone||!sxHard(e.m))return false;e.downT-=dt*SX_GRIT;return true}
{const um=updMerc;updMerc=function(e,dt){const r=um(e,dt);sxGrit(e,dt);return r}}
{const sm=sxMark;sxMark=function(m,x,z){const r=sm(m,x,z);if(m&&m.sxN===SX_HARD){const o=(CAR.crew||[]).find(c=>c&&c!==m&&c.st!=='dead');radio(o?'m:'+mercName(o):'ops','crew.sx_hard',{name:mercName(m)})}return r}}
{const sh=sxHTML;sxHTML=function(){const c=(CAR&&CAR.crew||[]).filter(m=>sxHard(m)&&m.st!=='dead');let s=sh();if(s&&c.length)s+='<div class="stat">'+c.map(m=>chip(th('sx.hard',{name:mercName(m)}),'#d9b26a')).join(' ')+'</div>';return s}}
// shaken: for two days after going down a merc's hands aren't steady and they shoot a little wide. Someone who's hard to kill has learned to shrug it off
const SX_SHK_DAYS=2,SX_SHK_K=.88;
const sxShaken=m=>!!m&&m.sxShk!==undefined&&CAR&&(CAR.day||0)<m.sxShk&&!sxHard(m);
{const sm=sxMark;sxMark=function(m,x,z){const r=sm(m,x,z);if(m&&CAR)m.sxShk=(CAR.day||0)+SX_SHK_DAYS;return r}}
{const la=lifeAcc;lifeAcc=function(m){return la(m)*(sxShaken(m)?SX_SHK_K:1)}}
{const sh=sxHTML;sxHTML=function(){const c=(CAR&&CAR.crew||[]).filter(m=>sxShaken(m)&&m.st!=='dead');let s=sh();if(s&&c.length)s+='<div class="stat">'+c.map(m=>chip(th('sx.shaken',{name:mercName(m)}),'#9a8fb5')).join(' ')+'</div>';return s}}
// a life owed: when someone gets back up, whoever stayed closest while they were down is the one who pulled them out, and both of them know it
const SX_OWE_R=25,SX_OWE_BOND=6;
function sxPulled(e){if(!G||!e||!e.m||e.down)return null;let b=null,bd=SX_OWE_R;for(const o of G.ents)if(o!==e&&o.k==='merc'&&o.m&&!o.down&&o.hp>0&&!o.gone){const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<bd){bd=d;b=o}}
  if(!b)return null;const m=e.m,r=b.m;m.sxOwe=r.id;if(m.rel&&r.rel)bond([m,r],SX_OWE_BOND);CAR.sxO=(CAR.sxO||0)+1;radio('m:'+mercName(m),'crew.sx_owe',{name:mercName(r)});return r}
{const um=updMerc;updMerc=function(e,dt){const was=!!(e&&e.down);const r=um(e,dt);if(was&&e&&!e.down&&!e.gone)sxPulled(e);return r}}
{const sh=sxHTML;sxHTML=function(){const c=(CAR&&CAR.crew||[]).filter(m=>m&&m.sxOwe&&m.st!=='dead');let s=sh();const nm=id=>{const o=(CAR.crew||[]).find(x=>x&&x.id===id);return o?mercName(o):null};
  const rows=c.map(m=>{const n=nm(m.sxOwe);return n?chip(th('sx.owes',{name:mercName(m),other:n}),'#7fa8c9'):''}).filter(Boolean);if(rows.length)s=(s||'<div class="stat">'+th('sx.tab_h')+'</div>')+'<div class="stat">'+rows.join(' ')+'</div>';return s}}
// even: when the one who owed a life is the one who stays with their rescuer while they're down, the debt is paid and the two of them are closer than ever
const SX_EVEN_BOND=10,SX_EVEN_MOOD=4;
{const sp=sxPulled;sxPulled=function(e){const m=e&&e.m;const r=sp(e);if(r&&m&&r.sxOwe===m.id){r.sxOwe=null;m.sxOwe=null;if(m.rel&&r.rel)bond([m,r],SX_EVEN_BOND);
  [m,r].forEach(x=>x.mood=clamp((x.mood||0)+SX_EVEN_MOOD,0,100));CAR.sxE=(CAR.sxE||0)+1;radio('m:'+mercName(r),'crew.sx_even',{name:mercName(m)})}return r}}
