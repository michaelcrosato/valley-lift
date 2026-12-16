// ---------------------------------------------------------------- keepsakes: searching the fallen, a merc sometimes pockets one small thing and keeps it
// each keepsake lifts them a little every day, more when it fits who they are: a coin for a gambler, a charm for the pious, a photo for the homesick
const KS_P=.15,KS_KINDS=['coin','photo','charm','knife','watch','badge'],KS_FIT={coin:'gambler',photo:'homesick',charm:'pious',knife:'hothead',watch:'veteran',badge:'loner'};
function ksFind(e,roll){if(!e||!e.m||e.m.ks)return null;if((roll===undefined?Math.random():roll)>=KS_P*(e.m.quirk==='veteran'?.5:1))return null;
  const k=KS_KINDS[Math.random()*KS_KINDS.length|0];e.m.ks=k;e.m.ksD=CAR.day||0;CAR.ksN=(CAR.ksN||0)+1;radio('m:'+mercName(e.m),'crew.ks_find',{item:t('ks.'+k)});return k}
function ksDaily(crew){let n=0;for(const m of crew||[]){if(!m||!m.ks||m.dead||m.st==='dead')continue;const fit=KS_FIT[m.ks]===m.quirk;
  if(m.ks==='watch')m.fat=clamp((m.fat||0)-(fit?3:2),0,100);else if(m.ks==='badge')m.loy=clamp((m.loy===undefined?40:m.loy)+(fit?2:1),0,100);
  else m.mood=clamp((m.mood||0)+(fit?3:1),0,100);n++}return n}
{const pt=ptTake;ptTake=function(e,b){const r=pt(e,b);if(r&&e&&e.m)ksFind(e);return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.ksDay===CAR.day)return;if(CAR.ksDay!==undefined)ksDaily(CAR.crew);CAR.ksDay=CAR.day}}
function ksHTML(){const c=(CAR&&CAR.crew||[]).filter(m=>m&&m.ks&&!m.dead&&m.st!=='dead');if(!c.length)return'';
  return'<div class="stat">'+th('ks.tab_h')+'</div>'+c.map(m=>'<div class="stat">'+th('ks.row',{name:mercName(m),item:t('ks.'+m.ks)})+(KS_FIT[m.ks]===m.quirk?' '+chip(th('ks.fits'),'#c9a227'):'')+'</div>').join('')}
{const cr=TAB.crew;TAB.crew=()=>cr()+ksHTML()}
// passed on: when a merc dies, the friend closest to them takes what they carried and keeps it in their name; a keepsake from a friend means more each day
function ksPass(m){if(!m||!m.ks||!CAR)return null;const live=(CAR.crew||[]).filter(o=>o&&o!==m&&o.st!=='dead'&&!o.dead&&!o.ks);if(!live.length)return null;
  const r=o=>(o.rel&&o.rel[m.id])||0;const f=live.reduce((b,o)=>!b||r(o)>r(b)?o:b,null);if(r(f)<=0)return null;
  f.ks=m.ks;f.ksFrom=mercName(m);m.ks=null;CAR.ksP=(CAR.ksP||0)+1;radio('m:'+mercName(f),'crew.ks_pass',{name:f.ksFrom,item:t('ks.'+f.ks)});return f}
{const md=mercDies;mercDies=function(m,why){const r=md(m,why);try{ksPass(m)}catch(e){}return r}}
{const kd=ksDaily;ksDaily=function(crew){const n=kd(crew);for(const m of crew||[])if(m&&m.ks&&m.ksFrom&&m.st!=='dead'&&!m.dead)m.mood=clamp((m.mood||0)+1,0,100);return n}}
{const kh=ksHTML;ksHTML=function(){const h=kh();if(!h)return h;let s=h;for(const m of (CAR.crew||[]))if(m&&m.ks&&m.ksFrom){const row=th('ks.row',{name:mercName(m),item:t('ks.'+m.ks)});s=s.split(row).join(row+' '+chip(th('ks.from',{name:m.ksFrom}),'#9a8fc0'))}return s}}
// trading at the market: landed at a town, a merc carrying something that doesn't speak to them can swap it for something that does, for a small fee; a keepsake from a friend is never traded
const KS_SWAP=15;
function ksWant(m){if(!m||!m.quirk)return null;for(const k in KS_FIT)if(KS_FIT[k]===m.quirk)return k;return null}
function ksTrade(h){if(!h||!CAR||!landedOK(h))return 0;const s=towns().find(s=>dist2(s,h)<320);if(!s)return 0;const D=CAR.ksTD=CAR.ksTD||{};if(D[s.id]===CAR.day)return 0;D[s.id]=CAR.day;let n=0;
  for(const m of h.mercs||[]){const w=ksWant(m);if(!m||!m.ks||m.ksFrom||!w||m.ks===w||CAR.cr<KS_SWAP)continue;money(-KS_SWAP);const was=m.ks;m.ks=w;n++;CAR.ksT=(CAR.ksT||0)+1;
    radio('m:'+mercName(m),'crew.ks_trade',{was:t('ks.'+was),item:t('ks.'+w),place:siteName(s.id)})}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(G&&CAR&&state==='play'&&HL&&HL.onGround)ksTrade(HL)}}
// cards by the fire: when a gambler shares a story with someone carrying a keepsake, they talk them into a bet over it. The winner keeps it, and the loser takes it badly
const KS_BET_LOSS=4;
function ksBet(a,b,roll){if(!a||!b)return null;const g=a.quirk==='gambler'?a:b.quirk==='gambler'?b:null;if(!g)return null;const o=g===a?b:a;
  if(!o.ks||o.ksFrom||g.ks)return null;const win=(roll===undefined?Math.random():roll)<.5;CAR.ksB=(CAR.ksB||0)+1;
  if(win){g.ks=o.ks;o.ks=null;o.mood=clamp((o.mood||0)-KS_BET_LOSS,0,100);radio('m:'+mercName(g),'crew.ks_bet_win',{name:mercName(o),item:t('ks.'+g.ks)});return g}
  g.mood=clamp((g.mood||0)-1,0,100);radio('m:'+mercName(o),'crew.ks_bet_keep',{name:mercName(g)});return o}
{const cs=cfStory;cfStory=function(out){const r=cs(out);if(r&&r.length===2)ksBet(r[0],r[1]);return r}}
// a lucky charm: a hit that would have dropped a merc carrying a charm sometimes doesn't, and the charm breaks instead. The pious believe in it more, and they're right more often
const KS_LUCK=.3,KS_LUCK_FIT=.5;
function ksLuck(e,n,roll){const m=e&&e.m;if(!m||m.ks!=='charm'||e.down||!(e.hp>0)||n<e.hp)return n;
  if((roll===undefined?Math.random():roll)>=(m.quirk==='pious'?KS_LUCK_FIT:KS_LUCK))return n;m.ks=null;m.ksFrom=null;CAR.ksL=(CAR.ksL||0)+1;
  radio('m:'+mercName(m),'crew.ks_luck');return Math.max(0,e.hp-1)}
{const mh=mercHit;mercHit=function(e,n){return mh(e,ksLuck(e,n))}}
// handy things: a good knife makes short work of a search, and a watch lets the one on sentry wake the next at the right time so the watch costs them nothing
const KS_KNIFE=2;
function ksPace(e){return e&&e.m&&e.m.ks==='knife'&&e.ptB?KS_KNIFE:1}
{const ps=ptStep;ptStep=function(e,dt){return ps(e,dt*ksPace(e))}}
{const cr=cfRest;cfRest=function(out){const f=G&&G.cf;const r=cr(out);const w=f&&f.w&&(out||[]).find(e=>e.m&&e.m.id===f.w);
  if(w&&w.m.ks==='watch'){w.m.fat=clamp((w.m.fat||0)-1,0,100);CAR.ksW=(CAR.ksW||0)+1}return r}}
// a unit badge remembers where it came from: when soldiers of that faction are wavering, a merc nearby wearing one of their own badges tips them into giving up
const KS_BADGE_R=60,KS_BADGE_P=.35;
{const pt=ptTake;ptTake=function(e,b){const had=e&&e.m&&e.m.ks;const r=pt(e,b);if(e&&e.m&&!had&&e.m.ks==='badge'&&b&&b.fac)e.m.ksFac=b.fac;return r}}
function ksBadge(e,roll){if(!e||e.surr||!e.fac||e.k!=='inf'||!G)return false;const w=fdOut().find(o=>o.m&&o.m.ks==='badge'&&o.m.ksFac===e.fac&&!o.down&&Math.hypot(o.x-e.x,o.z-e.z)<KS_BADGE_R);
  if(!w||(roll===undefined?Math.random():roll)>=KS_BADGE_P)return false;ksMs(e);if(!e.surr)return false;CAR.ksBg=(CAR.ksBg||0)+1;radio('m:'+mercName(w.m),'crew.ks_badge',{fac:facName(e.fac)});return true}
let ksMs=maybeSurrender;
{const ms=maybeSurrender;ksMs=ms;maybeSurrender=function(e){ms(e);ksBadge(e)}}
{const kh=ksHTML;ksHTML=function(){let s=kh();if(!s)return s;for(const m of (CAR.crew||[]))if(m&&m.ks==='badge'&&m.ksFac&&FAC[m.ksFac]){const row=th('ks.row',{name:mercName(m),item:t('ks.badge')});s=s.split(row).join(row+' '+chip(facName(m.ksFac),'#8a9aa8'))}return s}}
// writing home: landed at a town, a merc carrying a photo who misses home or is low posts a letter. It costs a little and lifts them a lot, every few days at most
const KS_LETTER=5,KS_LET_MOOD=6,KS_LET_DAYS=3,KS_LOW=40;
function ksLetter(h){if(!h||!CAR||!landedOK(h))return 0;const s=towns().find(s=>dist2(s,h)<320);if(!s)return 0;let n=0;
  for(const m of h.mercs||[]){if(!m||m.ks!=='photo'||!(m.quirk==='homesick'||(m.mood||0)<KS_LOW))continue;if(m.ksLet!==undefined&&(CAR.day||0)-m.ksLet<KS_LET_DAYS)continue;if(CAR.cr<KS_LETTER)continue;
    money(-KS_LETTER);m.ksLet=CAR.day||0;m.mood=clamp((m.mood||0)+KS_LET_MOOD,0,100);n++;CAR.ksLt=(CAR.ksLt||0)+1;radio('m:'+mercName(m),'crew.ks_letter',{place:siteName(s.id)})}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(G&&CAR&&state==='play'&&HL&&HL.onGround)ksLetter(HL)}}
