// Nose art: every so often two crew each pitch a picture for the helicopter's nose. Pick one; the painter walks taller every time the machine comes home from a paying job.
const NSE_EVERY=40,NSE_WAIT=5,NSE_KEYS=['joker','romantic','homesick','storyteller','pious','veteran','hothead','gambler','cook','loner'];
function nseLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function nseKey(m){return'nse.art_'+(NSE_KEYS.includes(m.quirk)?m.quirk:'any')}
function nseDaily(){if(!CAR)return'';const d=CAR.day||0,L=nseLive();
  if(CAR.nseOffer){if(d-CAR.nseOffer.day>=NSE_WAIT){for(const m of L)if(CAR.nseOffer.ids.includes(m.id))m.mood=clamp((m.mood||0)-1,0,100);delete CAR.nseOffer;CAR.nseLast=d;return'lapsed'}return''}
  if(L.length<2)return'';if(CAR.nseLast===undefined){CAR.nseLast=d;return''}if(d-CAR.nseLast<NSE_EVERY)return'';
  const P=L.filter(m=>!CAR.nose||m.id!==CAR.nose.id).sort((a,b)=>(b.mood||0)-(a.mood||0)||String(a.id).localeCompare(String(b.id))).slice(0,2);if(P.length<2)return'';
  CAR.nseOffer={day:d,ids:P.map(m=>m.id)};radio('pilot','pilot.nse_offer',{});return'offer'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.nseD===CAR.day)return;if(CAR.nseD!==undefined)nseDaily();CAR.nseD=CAR.day}}
function nsePick(id){if(!CAR||!CAR.nseOffer||!CAR.nseOffer.ids.includes(id))return'none';const L=nseLive(),w=L.find(m=>m.id===id);if(!w)return'none';
  for(const m of L)if(m!==w&&CAR.nseOffer.ids.includes(m.id))m.mood=clamp((m.mood||0)-(m.quirk==='hothead'?2:1),0,100);
  w.mood=clamp((w.mood||0)+3,0,100);w.loy=clamp((w.loy||0)+1,0,100);CAR.nose={id:w.id,art:nseKey(w),nm:mercName(w)};CAR.nseJobs=0;delete CAR.nseOffer;CAR.nseLast=CAR.day||0;
  radio('m:'+mercName(w),'crew.nse_paint',{art:t(CAR.nose.art)});saveCareer&&saveCareer();return''}
function nseJob(){if(!CAR||!CAR.nose)return'';const w=nseLive().find(m=>m.id===CAR.nose.id);CAR.nseJobs=(CAR.nseJobs||0)+1;if(!w)return'';w.mood=clamp((w.mood||0)+1,0,100);return'proud'}
{const oc=complete;complete=function(m){const was=m&&m.stage;const r=oc(m);if(was!=='done'&&m&&m.stage==='done')nseJob();return r}}
function nseHTML(){if(!CAR)return'';let h='';if(CAR.nose)h+='<div class="stat">'+th('nse.now',{art:t(CAR.nose.art),name:CAR.nose.nm})+'</div>';
  if(CAR.nseOffer){const P=nseLive().filter(m=>CAR.nseOffer.ids.includes(m.id));if(P.length)h+='<div class="stat">'+th('nse.title')+' '+P.map((m,i)=>B(th('nse.pick',{name:mercName(m),art:t(nseKey(m))}),()=>{nsePick(m.id);renderUI()},{k:'nse'+i})).join(' ')+'</div>'}return h}
{const cr=TAB.crew;TAB.crew=()=>cr()+nseHTML()}
// Round 526: paint fades in sun and rotor wash, and a touch-up keeps it bright. If the painter dies, the nose becomes theirs for good, and after a hard job the lowest spirit aboard looks up at it.
const NSE_FADE=60,NSE_TOUCH=2;
{const op=nsePick;nsePick=function(id){const r=op(id);if(r===''&&CAR.nose)CAR.nose.day=CAR.day||0;return r}}
function nseFaded(){return!!(CAR&&CAR.nose&&!CAR.nose.mem&&(CAR.day||0)-(CAR.nose.day||0)>=NSE_FADE)}
function nseTouch(){if(!CAR||!CAR.nose)return'none';if(!nseFaded())return'fresh';if((CAR.cr||0)<NSE_TOUCH)return'cash';CAR.cr-=NSE_TOUCH;CAR.nose.day=CAR.day||0;const w=nseLive().find(m=>m.id===CAR.nose.id);if(w)w.mood=clamp((w.mood||0)+1,0,100);saveCareer&&saveCareer();return''}
{const md=mercDies;mercDies=function(m,why){const r=md(m,why);if(CAR&&CAR.nose&&m&&m.id===CAR.nose.id){CAR.nose.mem=true;radio('pilot','pilot.nse_mem',{name:CAR.nose.nm})}return r}}
{const oj=nseJob;nseJob=function(){if(!CAR||!CAR.nose)return'';if(nseFaded()){CAR.nseJobs=(CAR.nseJobs||0)+1;return'faded'}if(CAR.nose.mem){CAR.nseJobs=(CAR.nseJobs||0)+1;const L=nseLive();if(!L.length)return'';const m=L.slice().sort((a,b)=>(a.mood||0)-(b.mood||0))[0];m.mood=clamp((m.mood||0)+1,0,100);return'memorial'}return oj()}}
function nseTouchHTML(){if(!nseFaded())return'';return'<div class="stat">'+th('nse.faded')+' '+B(th('nse.touch',{cost:t('ui.cr',{cr:nf(NSE_TOUCH)})}),()=>{const e=nseTouch();if(e==='cash')toast(t('nse.err_cash'),'bad');renderUI()},{k:'nset'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+nseTouchHTML()}
