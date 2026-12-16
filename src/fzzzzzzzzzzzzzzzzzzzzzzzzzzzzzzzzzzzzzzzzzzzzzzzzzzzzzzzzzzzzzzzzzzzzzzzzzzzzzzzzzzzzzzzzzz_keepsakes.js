// ---------------------------------------------------------------- keepsakes: searching the fallen, a merc sometimes pockets one small thing and keeps it
// each keepsake lifts them a little every day, more when it fits who they are: a coin for a gambler, a charm for the pious, a photo for the homesick
const KS_P=.15,KS_KINDS=['coin','photo','charm','knife','watch','badge'],KS_FIT={coin:'gambler',photo:'homesick',charm:'pious',knife:'hothead',watch:'veteran',badge:'loner'};
function ksFind(e,roll){if(!e||!e.m||e.m.ks)return null;if((roll===undefined?Math.random():roll)>=KS_P*(e.m.quirk==='veteran'?.5:1))return null;
  const k=KS_KINDS[Math.random()*KS_KINDS.length|0];e.m.ks=k;e.m.ksD=CAR.day||0;CAR.ksN=(CAR.ksN||0)+1;radio('m:'+mercName(e.m),'crew.ks_find',{item:t('ks.'+k)});return k}
function ksDaily(crew){let n=0;for(const m of crew||[]){if(!m||!m.ks||m.dead)continue;const fit=KS_FIT[m.ks]===m.quirk;
  if(m.ks==='watch')m.fat=clamp((m.fat||0)-(fit?3:2),0,100);else if(m.ks==='badge')m.loy=clamp((m.loy===undefined?40:m.loy)+(fit?2:1),0,100);
  else m.mood=clamp((m.mood||0)+(fit?3:1),0,100);n++}return n}
{const pt=ptTake;ptTake=function(e,b){const r=pt(e,b);if(r&&e&&e.m)ksFind(e);return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.ksDay===CAR.day)return;if(CAR.ksDay!==undefined)ksDaily(CAR.crew);CAR.ksDay=CAR.day}}
function ksHTML(){const c=(CAR&&CAR.crew||[]).filter(m=>m&&m.ks&&!m.dead);if(!c.length)return'';
  return'<div class="stat">'+th('ks.tab_h')+'</div>'+c.map(m=>'<div class="stat">'+th('ks.row',{name:mercName(m),item:t('ks.'+m.ks)})+(KS_FIT[m.ks]===m.quirk?' '+chip(th('ks.fits'),'#c9a227'):'')+'</div>').join('')}
{const cr=TAB.crew;TAB.crew=()=>cr()+ksHTML()}
