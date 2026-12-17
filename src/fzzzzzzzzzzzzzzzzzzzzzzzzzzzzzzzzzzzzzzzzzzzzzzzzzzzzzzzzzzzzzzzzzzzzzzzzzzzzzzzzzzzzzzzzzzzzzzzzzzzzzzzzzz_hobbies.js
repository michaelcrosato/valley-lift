// ---------------------------------------------------------------- hobbies: everyone has something they do with their hands or head when the flying is over. It keeps them steady. Chess needs two players. Every month or so the pilot can buy supplies
const HBY_KINDS=['carve','sketch','chess','fish','run','knit'],HBY_FIT={veteran:'chess',loner:'fish',storyteller:'sketch',cook:'knit',hothead:'run',romantic:'sketch'},HBY_KIT=15,HBY_KIT_D=30;
function hbyLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function hbyOf(m){if(!m.hby)m.hby=(HBY_FIT[m.quirk]&&Math.random()<.6)?HBY_FIT[m.quirk]:HBY_KINDS[Math.random()*HBY_KINDS.length|0];return m.hby}
function hbyDaily(){if(!CAR||(CAR.day||0)%2)return 0;const live=hbyLive();let n=0;const chess=live.filter(m=>hbyOf(m)==='chess'&&!(typeof clSick==='function'&&clSick(m)));
  for(const m of live){if(typeof clSick==='function'&&clSick(m))continue;const k=hbyOf(m);if(k==='chess'&&chess.length<2)continue;m.mood=clamp((m.mood||0)+1,0,100);n++}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.hbyD===CAR.day)return;if(CAR.hbyD!==undefined)hbyDaily();CAR.hbyD=CAR.day}}
function hbyKit(){if(!CAR)return'none';if(!hbyLive().length)return'none';if(CAR.hbyKit!==undefined&&CAR.day-CAR.hbyKit<HBY_KIT_D)return'soon';if((CAR.cr||0)<HBY_KIT)return'cash';
  CAR.cr-=HBY_KIT;CAR.hbyKit=CAR.day;for(const m of hbyLive())m.mood=clamp((m.mood||0)+3,0,100);radio('pilot','pilot.hby_kit',{});saveCareer&&saveCareer();return''}
function hbyHTML(){if(!CAR)return'';const live=hbyLive();if(!live.length)return'';let h='<div class="stat">'+th('hby.title')+' '+live.map(m=>chip(t('hby.who',{name:mercName(m),what:t('hby.k.'+hbyOf(m))}),'#9b9')).join(' ');
  const ok=CAR.hbyKit===undefined||CAR.day-CAR.hbyKit>=HBY_KIT_D;if(ok)h+=' '+B(th('hby.kit',{cost:t('ui.cr',{cr:nf(HBY_KIT)})}),()=>{const e=hbyKit();if(e)toast(t('hby.err_cash'),'bad');renderUI()},{k:'hbyk'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+hbyHTML()}
// what comes of it: every ten days the carvers sell a few figures in town, a sketch goes on the wall, and the fish get cooked if there's a cook. Runners stay sharp, and knitters wrap the sick in something warm
const HBY_MAKE=10,HBY_CARVE=8;
function hbyMake(){if(!CAR)return null;const live=hbyLive().filter(m=>!(typeof clSick==='function'&&clSick(m)));const has=k=>live.filter(m=>hbyOf(m)===k);let cash=0,lift=0;
  cash=Math.min(2,has('carve').length)*HBY_CARVE;if(cash)money(cash,'hby');if(has('sketch').length)lift++;if(has('fish').length&&live.some(m=>m.quirk==='cook'))lift++;
  if(lift)for(const m of hbyLive())m.mood=clamp((m.mood||0)+lift,0,100);if(cash||lift)radio('ops','ops.hby_make',{});return{cash,lift}}
{const hd=hbyDaily;hbyDaily=function(){const n=hd();if(!CAR)return n;if((CAR.day||0)%HBY_MAKE===0)hbyMake();
  if(typeof clSick==='function'){const live=hbyLive();if(live.some(m=>hbyOf(m)==='knit'&&!clSick(m)))for(const m of live)if(clSick(m))m.mood=clamp((m.mood||0)+1,0,100)}return n}}
{const la=lifeAcc;lifeAcc=function(m){return la(m)*(m&&m.hby==='run'?1.02:1)}}
// teaching: a chess player with nobody to play can teach someone. The pupil gives up their old hobby, and both enjoy the lessons
function hbyTeach(fromId,toId){if(!CAR)return'none';const live=hbyLive(),a=live.find(m=>m.id===fromId),b=live.find(m=>m.id===toId);if(!a||!b||a===b)return'none';
  if(hbyOf(a)===hbyOf(b))return'same';if(b.hbyTaught)return'taught';b.hby=a.hby;b.hbyTaught=true;a.mood=clamp((a.mood||0)+2,0,100);b.mood=clamp((b.mood||0)+2,0,100);
  radio('m:'+mercName(a),'crew.hby_teach',{name:mercName(b),what:t('hby.k.'+a.hby)});saveCareer&&saveCareer();return''}
{const hh=hbyHTML;hbyHTML=function(){const h=hh();if(!CAR)return h;const live=hbyLive(),C=live.filter(m=>hbyOf(m)==='chess');if(C.length!==1)return h;
  const p=live.find(m=>m!==C[0]&&!m.hbyTaught);if(!p)return h;
  return h+'<div class="stat">'+B(th('hby.teach',{name:mercName(p),who:mercName(C[0])}),()=>{hbyTeach(C[0].id,p.id);renderUI()},{k:'hbyt'})+'</div>'}}
