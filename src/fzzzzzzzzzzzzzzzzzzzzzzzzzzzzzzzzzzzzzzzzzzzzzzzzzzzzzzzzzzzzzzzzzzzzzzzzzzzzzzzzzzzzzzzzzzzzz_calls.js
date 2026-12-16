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
