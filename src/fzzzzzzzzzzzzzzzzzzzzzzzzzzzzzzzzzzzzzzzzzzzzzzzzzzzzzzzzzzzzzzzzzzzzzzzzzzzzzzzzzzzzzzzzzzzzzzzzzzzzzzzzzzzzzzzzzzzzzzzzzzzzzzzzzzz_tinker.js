// The tinker's bench: set a handy merc to build a camp gadget from salvage. A kettle cheers the morning, a radio brings news from home, and a tripwire bell scares off thieves on unwatched nights.
const TKR_GADGETS={kettle:{cost:3,work:5},radio:{cost:5,work:7},bell:{cost:4,work:6}},TKR_EVERY=4;
function tkrLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function tkrHave(g){return!!(CAR&&CAR.tkrHave&&CAR.tkrHave[g])}
function tkrWho(){const p=CAR&&CAR.tkr;return p?tkrLive().find(m=>m.id===p.id)||null:null}
function tkrRate(m){return(m.trait==='sharp'?2:1)+(m.quirk==='veteran'?1:0)}
function tkrStart(g,m){if(!CAR||!TKR_GADGETS[g]||!m||m.st==='dead')return'none';if(tkrHave(g))return'have';if(CAR.tkr)return'busy';const c=TKR_GADGETS[g].cost;if(!canPay(c))return'cr';
  money(-c);CAR.tkr={g,id:m.id,p:0};m.mood=clamp((m.mood||0)+(m.quirk==='loner'?2:1),0,100);return''}
function tkrWork(){const p=CAR&&CAR.tkr;if(!p)return'';const m=tkrWho();if(!m){delete CAR.tkr;return'lost'}p.p+=tkrRate(m);
  if(p.p<TKR_GADGETS[p.g].work)return'work';CAR.tkrHave=CAR.tkrHave||{};CAR.tkrHave[p.g]=CAR.day||0;delete CAR.tkr;m.mood=clamp((m.mood||0)+2,0,100);m.loy=clamp((m.loy||0)+1,0,100);mercXP&&mercXP(m,8);
  radio('m:'+mercName(m),'tkr.done_'+p.g,{});return'done'}
function tkrPerks(){if(!CAR||(CAR.day||0)%TKR_EVERY)return'';let out='';
  if(tkrHave('kettle')){for(const m of tkrLive())m.mood=clamp((m.mood||0)+1,0,100);out='kettle'}
  if(tkrHave('radio')){for(const m of tkrLive())if(m.quirk==='homesick'||m.quirk==='storyteller')m.mood=clamp((m.mood||0)+1,0,100);out=out||'radio'}return out}
function tkrDaily(){const w=tkrWork();const p=tkrPerks();return w||p}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tkrD===CAR.day)return;if(CAR.tkrD!==undefined)tkrDaily();CAR.tkrD=CAR.day}}
{const on=nwtNight;nwtNight=function(roll,roll2){const before=CAR?(CAR.nwtLost||0):0;const r=on(roll,roll2);
  if(r==='theft'&&tkrHave('bell')){const n=(CAR.nwtLost||0)-before;CAR.cr=(CAR.cr||0)+n;CAR.nwtLost=before;CAR.tkrBell=(CAR.tkrBell||0)+1;radio('pilot','pilot.tkr_bell',{});return'bell'}return r}}
function tkrPick(){let best=null;for(const m of tkrLive())if(!best||tkrRate(m)>tkrRate(best))best=m;return best}
function tkrHTML(){if(!CAR||!tkrLive().length)return'';let s='<div class="stat">'+th('tkr.title');const p=CAR.tkr,w=tkrWho();
  if(p&&w)s+='<br>'+th('tkr.busy',{name:mercName(w),thing:th('tkr.g_'+p.g),pct:Math.round(100*p.p/TKR_GADGETS[p.g].work)});
  const have=Object.keys(TKR_GADGETS).filter(tkrHave);if(have.length)s+='<br>'+th('tkr.have',{list:have.map(g=>th('tkr.g_'+g)).join(', ')});
  if(!p){const m=tkrPick();for(const g of Object.keys(TKR_GADGETS))if(!tkrHave(g))s+=' '+B(th('tkr.build',{thing:th('tkr.g_'+g),cost:t('ui.cr',{cr:nf(TKR_GADGETS[g].cost)})}),()=>{const r=tkrStart(g,m);if(r==='cr')toast(t('ui.need_cr',{cr:nf(TKR_GADGETS[g].cost)}),'bad');renderUI()},{k:'tkr'+g})}
  return s+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+tkrHTML()}
