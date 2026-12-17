// Whittling: in quiet hours someone is always working a bit of pine with a pocketknife. Patient hands finish a carving every week or so. Give it to someone who needs cheering, sell it in the village, or set it on the shelf by the door.
const WHL_WORK=8,WHL_SELL=3,WHL_SHELF=8;
function whlLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function whlHands(m){return m.quirk==='loner'||m.quirk==='veteran'||m.quirk==='pious'?2:(m.quirk==='hothead'?0:1)}
function whlCarver(){let b=null;for(const m of whlLive())if(whlHands(m)>0&&(!b||whlHands(m)>whlHands(b)||(whlHands(m)===whlHands(b)&&(m.whlN||0)>(b.whlN||0))))b=m;return b}
function whlDaily(roll){if(!CAR)return'';const c=whlCarver();if(!c)return'';const H=whlLive().filter(m=>m.quirk==='hothead');
  if(H.length&&(roll===undefined?Math.random():roll)<.1){const h=H[0];h.mood=clamp((h.mood||0)-1,0,100);radio('m:'+mercName(h),'whl.cut',{});return'cut'}
  CAR.whlP=(CAR.whlP||0)+whlHands(c);if(CAR.whlP<WHL_WORK)return'';CAR.whlP=0;c.whlN=(c.whlN||0)+1;CAR.whlReady={id:c.id};c.mood=clamp((c.mood||0)+1,0,100);radio('m:'+mercName(c),'whl.done',{});return'done'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.whlD===CAR.day)return;if(CAR.whlD!==undefined)whlDaily();CAR.whlD=CAR.day}}
function whlLow(){let lo=null;for(const m of whlLive())if(!lo||(m.mood||0)<(lo.mood||0))lo=m;return lo}
function whlUse(how){const r=CAR&&CAR.whlReady;if(!r)return'none';const c=whlLive().find(m=>m.id===r.id);
  if(how==='give'){const t0=whlLow();if(!t0)return'none';t0.mood=clamp((t0.mood||0)+3,0,100);if(c&&c!==t0)c.mood=clamp((c.mood||0)+1,0,100);delete CAR.whlReady;return'given'}
  if(how==='sell'){money(WHL_SELL);delete CAR.whlReady;return'sold'}
  if(how==='shelf'){if((CAR.whlShelf||0)>=WHL_SHELF)return'full';CAR.whlShelf=(CAR.whlShelf||0)+1;delete CAR.whlReady;for(const m of whlLive())m.mood=clamp((m.mood||0)+1,0,100);return'shelved'}return'none'}
function whlHTML(){if(!CAR)return'';const r=CAR.whlReady;let s='';const c=r&&whlLive().find(m=>m.id===r.id);const lo=whlLow();
  if(r){s+='<div class="stat">'+th('whl.ready',{name:c?mercName(c):'?'})+' '+(lo?B(th('whl.give',{name:mercName(lo)}),()=>{whlUse('give');renderUI()},{k:'whlg'})+' ':'')+B(th('whl.sell',{cr:t('ui.cr',{cr:nf(WHL_SELL)})}),()=>{whlUse('sell');renderUI()},{k:'whls'})+' '+B(th('whl.shelf'),()=>{whlUse('shelf');renderUI()},{k:'whlk'})+'</div>'}
  if(CAR.whlShelf)s+='<div class="stat">'+th('whl.count',{count:CAR.whlShelf})+'</div>';return s}
{const cr=TAB.crew;TAB.crew=()=>cr()+whlHTML()}
// Round 549: when someone is lost, the next carving is their likeness, and it goes straight onto the shelf. And the carver takes on an apprentice, who after a few carvings has patient hands of their own.
const WHL_APP=3;
{const md=mercDies;mercDies=function(m,why){const was=m&&m.st!=='dead';const r=md(m,why);if(was&&CAR){CAR.whlMem=CAR.whlMem||[];CAR.whlMem.push(mercName(m))}return r}}
{const oh=whlHands;whlHands=function(m){return oh(m)+((m.whlSkill||0)>0&&oh(m)>0&&oh(m)<2?1:0)}}
function whlApprentice(c){let b=null;for(const m of whlLive())if(m!==c&&whlHands(m)===1&&(!b||(m.mood||0)>(b.mood||0)))b=m;return b}
{const od=whlDaily;whlDaily=function(roll){const c=whlCarver();const r=od(roll);if(r!=='done'||!c)return r;
  const ap=whlApprentice(c);if(ap){ap.whlApp=(ap.whlApp||0)+1;if(ap.whlApp>=WHL_APP&&!ap.whlSkill){ap.whlSkill=1;ap.mood=clamp((ap.mood||0)+2,0,100);radio('m:'+mercName(ap),'whl.learned',{})}}
  const Q=CAR.whlMem||[];if(Q.length){const nm=Q.shift();delete CAR.whlReady;CAR.whlShelf=(CAR.whlShelf||0)+1;CAR.whlMemDone=(CAR.whlMemDone||[]).concat([nm]);for(const m of whlLive())m.mood=clamp((m.mood||0)+2,0,100);radio('m:'+mercName(c),'whl.memorial',{name:nm});return'memorial'}return r}}
{const oh=whlHTML;whlHTML=function(){const s=oh();const M=CAR&&CAR.whlMemDone||[];if(!M.length)return s;return s+'<div class="stat">'+th('whl.mems',{names:M.slice(-5).join(', ')})+'</div>'}}
