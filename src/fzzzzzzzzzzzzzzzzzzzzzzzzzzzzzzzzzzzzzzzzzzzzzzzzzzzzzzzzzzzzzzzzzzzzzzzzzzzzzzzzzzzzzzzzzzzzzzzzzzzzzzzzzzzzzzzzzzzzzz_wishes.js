// Small wishes: now and then someone asks for one thing from the market. It's never much. It always matters.
const WSH_EVERY=20,WSH_COST=5,WSH_WAIT=7,WSH_ITEMS=['cook','gambler','romantic','homesick','pious','joker','loner','storyteller','veteran','hothead'];
function wshLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function wshItem(m){return'wsh.item_'+(WSH_ITEMS.includes(m.quirk)?m.quirk:'any')}
function wshDaily(pick){if(!CAR)return null;const d=CAR.day||0,W=CAR.wsh;
  if(W){const m=wshLive().find(x=>x.id===W.id);if(!m){delete CAR.wsh;return null}if(d-W.day>=WSH_WAIT){m.mood=clamp((m.mood||0)-2,0,100);delete CAR.wsh;CAR.wshLast=d;return'forgot'}return null}
  if(CAR.wshLast!==undefined&&d-CAR.wshLast<WSH_EVERY)return null;if(CAR.wshLast===undefined){CAR.wshLast=d;return null}
  const L=wshLive();if(!L.length)return null;const m=L[Math.floor((pick===undefined?Math.random():pick)*L.length)%L.length];
  CAR.wsh={id:m.id,day:d};radio('m:'+mercName(m),'crew.wsh_ask',{thing:t(wshItem(m))});return m.id}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.wshD===CAR.day)return;if(CAR.wshD!==undefined)wshDaily();CAR.wshD=CAR.day}}
function wshAnswer(yes){if(!CAR||!CAR.wsh)return'none';const m=wshLive().find(x=>x.id===CAR.wsh.id);if(!m){delete CAR.wsh;return'none'}
  if(yes){const pt=m.partner?wshLive().find(x=>x.id===m.partner):null,cost=wshCost();if((CAR.cr||0)<cost)return'cash';CAR.cr-=cost;m.mood=clamp((m.mood||0)+4,0,100);m.loy=clamp((m.loy||0)+1,0,100);
    if(pt)pt.mood=clamp((pt.mood||0)+1,0,100);if(m.trait==='greedy')for(const x of wshLive())if(x!==m&&x!==pt)x.mood=clamp((x.mood||0)-1,0,100);
    m.wshGot=(m.wshGot||0)+1;if(m.wshGot===3)m.loy=clamp((m.loy||0)+2,0,100);radio('m:'+mercName(m),pt?'crew.wsh_split':'crew.wsh_thanks',{})}
  else m.mood=clamp((m.mood||0)-1,0,100);delete CAR.wsh;CAR.wshLast=CAR.day||0;saveCareer&&saveCareer();return''}
function wshCost(){if(!CAR||!CAR.wsh)return WSH_COST;const m=wshLive().find(x=>x.id===CAR.wsh.id);return m&&m.partner&&wshLive().some(x=>x.id===m.partner)?Math.ceil(WSH_COST/2):WSH_COST}
function wshHTML(){if(!CAR||!CAR.wsh)return'';const m=wshLive().find(x=>x.id===CAR.wsh.id);if(!m)return'';
  return'<div class="stat">'+th('wsh.title',{name:mercName(m),thing:t(wshItem(m))})+' '+B(th('wsh.yes',{cost:t('ui.cr',{cr:nf(wshCost())})}),()=>{const e=wshAnswer(true);if(e==='cash')toast(t('wsh.err_cash'),'bad');renderUI()},{k:'wshy'})+' '+B(th('wsh.no'),()=>{wshAnswer(false);renderUI()},{k:'wshn'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+wshHTML()}
