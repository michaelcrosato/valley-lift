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
