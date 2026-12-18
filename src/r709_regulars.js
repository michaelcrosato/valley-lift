// Round 709: regulars. Traders remember who keeps coming back. Every credit you buy or sell at a town counts toward your name there: a known face, then a regular, then a valued partner, and each step shaves a little off what you pay and adds a little to what you're paid. Stay away for weeks and they slowly forget you. When a town changes hands, the new people only half know you.
const TMR_STEPS=[2500,8000,20000],TMR_K=.02,TMR_IDLE=20;
function tmrVol(sid){return CAR&&CAR.tmr?CAR.tmr[sid]||0:0}
function tmrTier(sid){const v=tmrVol(sid);let n=0;for(const s of TMR_STEPS)if(v>=s)n++;return n}
function tmrAdd(sid,cr){if(!CAR||!sid||!(cr>0))return 0;CAR.tmr=CAR.tmr||{};CAR.tmrT=CAR.tmrT||{};const t0=tmrTier(sid);CAR.tmr[sid]=tmrVol(sid)+cr;CAR.tmrT[sid]=CAR.day||0;
  const t1=tmrTier(sid);if(t1>t0)radio('ops','tmr.up',{place:siteName(sid),tier:t('tmr.t'+t1)});return t1}
function tmrDay(){if(!CAR||!CAR.tmr)return 0;const d=CAR.day||0;let n=0;for(const sid in CAR.tmr){if(d-((CAR.tmrT||{})[sid]||0)<TMR_IDLE)continue;const t0=tmrTier(sid);CAR.tmr[sid]=Math.floor(CAR.tmr[sid]*.97);
    if(CAR.tmr[sid]<50)delete CAR.tmr[sid];if(tmrTier(sid)<t0){radio('ops','tmr.down',{place:siteName(sid)});n++}}return n}
{const sk0=standK;standK=function(s){const k=sk0.apply(this,arguments);return s&&s.id?k*(1-TMR_K*tmrTier(s.id)):k}}
{const bg0=buyGood;buyGood=function(s){const c0=CAR?CAR.cr:0;const r=bg0.apply(this,arguments);if(s&&r>0)tmrAdd(s.id,c0-CAR.cr);return r}}
{const sg0=sellGood;sellGood=function(s){const got=sg0.apply(this,arguments);if(s&&got>0)tmrAdd(s.id,got);return got}}
{const so0=setOwner;setOwner=function(s,f){const was=s&&s.own;const r=so0.apply(this,arguments);if(s&&CAR&&CAR.tmr&&CAR.tmr[s.id]&&was!==s.own)CAR.tmr[s.id]=Math.floor(CAR.tmr[s.id]/2);return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tmrD===CAR.day)return;if(CAR.tmrD!==undefined)tmrDay();CAR.tmrD=CAR.day}}
function tmrHTML(sid){if(!CAR||!sid||!SITE[sid])return'';const n=tmrTier(sid),next=TMR_STEPS[n];
  return'<p class="small">'+th('tmr.here',{place:siteName(sid),tier:t('tmr.t'+n),pct:n*2})+(next?' '+th('tmr.next',{cr:nf(Math.ceil(next-tmrVol(sid)))}):'')+'</p>'}
{const mk0=TAB.market;TAB.market=()=>{const h=mk0();return G&&G.market&&G.market.site?h+tmrHTML(G.market.site):h}}
