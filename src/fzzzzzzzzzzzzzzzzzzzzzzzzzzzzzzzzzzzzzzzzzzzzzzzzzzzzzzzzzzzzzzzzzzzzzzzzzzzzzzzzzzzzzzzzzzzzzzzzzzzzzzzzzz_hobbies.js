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
  const ok=CAR.hbyKit===undefined||CAR.day-CAR.hbyKit>=HBY_KIT_D;if(ok)h+=' '+B(th('hby.kit',{cost:nf(HBY_KIT)+' '+t('ui.cr')}),()=>{const e=hbyKit();if(e)toast(t('hby.err_cash'),'bad');renderUI()},{k:'hbyk'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+hbyHTML()}
