// ---------------------------------------------------------------- colds: crews live on top of each other, so when one person catches a cold it goes round. A few miserable days each, a little off their aim, then they shake it off and are clear of it for a while
const CL_APART=.25,CL_P=.03,CL_DAYS=4,CL_SPREAD=.15,CL_IMM=20,CL_SOUP=5;
function clLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function clSick(m){return!!(m&&m.clSick>0)}
function clCatch(m){if(!m||clSick(m)||(m.clImm!==undefined&&CAR.day<m.clImm))return false;m.clSick=CL_DAYS;return true}
function clDaily(r1,r2){if(!CAR)return null;const live=clLive();if(!live.length)return null;const R=i=>r2===undefined?Math.random():r2[i%r2.length];
  const sick=live.filter(clSick),caught=[];const cook=live.some(m=>m.quirk==='cook'&&!clSick(m));const p=CL_SPREAD*(cook?.5:1)*(CAR.clApart?CL_APART:1);
  if(sick.length){live.forEach((m,i)=>{if(clSick(m))return;if(R(i)<1-Math.pow(1-p,sick.length+(sick.some(x=>x.partner&&x.partner===m.id)?1:0))&&clCatch(m))caught.push(m)})}
  else if((r1===undefined?Math.random():r1)<CL_P){const m=live[(R(0)*live.length)|0];if(clCatch(m))caught.push(m)}
  for(const m of sick){m.mood=clamp((m.mood||0)-1,0,100);m.clSick--;if(m.clSick<=0){delete m.clSick;m.clImm=CAR.day+CL_IMM}}
  if(caught.length)radio('m:'+mercName(caught[0]),'crew.cl_caught',{});return{sick,caught}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.clD===CAR.day)return;if(CAR.clD!==undefined)clDaily();CAR.clD=CAR.day}}
{const la=lifeAcc;lifeAcc=function(m){return la(m)*(clSick(m)?.97:1)}}
// hot soup: a few credits for the sick ones. They get better a day sooner and feel looked after
function clSoup(){if(!CAR)return'none';const S=clLive().filter(m=>clSick(m)&&!m.clSoup);if(!S.length)return'none';if((CAR.cr||0)<CL_SOUP)return'cash';CAR.cr-=CL_SOUP;
  for(const m of S){m.clSoup=true;m.clSick=Math.max(1,m.clSick-1);m.mood=clamp((m.mood||0)+2,0,100)}radio('m:'+mercName(S[0]),'crew.cl_soup',{});saveCareer&&saveCareer();return''}
{const cd=clDaily;clDaily=function(a,b){const r=cd(a,b);if(CAR)for(const m of clLive())if(!clSick(m))delete m.clSoup;return r}}
function clHTML(){if(!CAR)return'';const S=clLive().filter(clSick);if(!S.length)return'';let h='<div class="stat">'+th('cl.title')+' '+S.map(m=>chip(t('cl.sick',{name:mercName(m),count:m.clSick}),'#bb8')).join(' ');
  if(S.some(m=>!m.clSoup))h+=' '+B(th('cl.soup',{cost:t('ui.cr',{cr:nf(CL_SOUP)})}),()=>{const e=clSoup();if(e)toast(t(e==='cash'?'cl.err_cash':'cl.err_none'),'bad');renderUI()},{k:'cls'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+clHTML()}
// who it hits hardest: the tough ones often shrug it off, older bodies take a day longer, and a hothead with a cold is miserable company for themselves
{const cc=clCatch;clCatch=function(m,roll){if(m&&m.trait==='tough'&&!clSick(m)&&(roll===undefined?Math.random():roll)<.5)return false;const r=cc(m);if(r&&(m.age||0)>=50)m.clSick++;return r}}
{const cd=clDaily;clDaily=function(a,b){const H=CAR?clLive().filter(m=>clSick(m)&&m.quirk==='hothead'):[];const r=cd(a,b);for(const m of H)m.mood=clamp((m.mood||0)-1,0,100);return r}}
// sleeping apart: the pilot can move the sick ones out to cots in the hangar. The cold mostly stops spreading, but the hangar is cold and lonely
function clApart(on){if(!CAR)return'none';on=!!on;if(on&&!clLive().some(clSick))return'none';if(!!CAR.clApart===on)return'same';CAR.clApart=on;radio('pilot',on?'pilot.cl_apart':'pilot.cl_together',{});saveCareer&&saveCareer();return''}
{const cd=clDaily;clDaily=function(a,b){const A=CAR&&CAR.clApart?clLive().filter(clSick):[];const r=cd(a,b);for(const m of A)m.mood=clamp((m.mood||0)-1,0,100);
  if(CAR&&CAR.clApart&&!clLive().some(clSick))CAR.clApart=false;return r}}
{const ch=clHTML;clHTML=function(){const h=ch();if(!h)return h;return h+'<div class="stat">'+B(th(CAR.clApart?'cl.together':'cl.apart'),()=>{clApart(!CAR.clApart);renderUI()},{k:'cla'})+'</div>'}}
// nursing: a sick merc with a partner aboard gets looked after and feels better for it, but the one doing the nursing is twice as likely to catch it
{const cd=clDaily;clDaily=function(a,b){const N=CAR?clLive().filter(m=>clSick(m)&&m.partner&&clLive().some(o=>o.id===m.partner&&!clSick(o))):[];const r=cd(a,b);
  for(const m of N)m.mood=clamp((m.mood||0)+1,0,100);if(N.length)radio('m:'+mercName(N[0]),'crew.cl_nursed',{});return r}}
