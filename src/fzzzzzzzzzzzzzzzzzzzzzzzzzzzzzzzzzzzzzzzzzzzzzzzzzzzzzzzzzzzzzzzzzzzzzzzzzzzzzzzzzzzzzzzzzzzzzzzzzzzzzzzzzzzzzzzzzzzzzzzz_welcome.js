// Welcomes: every new hire gets something on their first nights. A proper dinner, a dunk in the water trough, or nothing at all, and nothing at all is remembered.
const INI_DINNER=6,INI_WAIT=5;
function iniLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function iniScan(){if(!CAR)return[];const L=iniLive(),d=CAR.day||0;if(!CAR.iniOn){for(const m of L)m.ini=true;CAR.iniOn=true;return[]}
  for(const m of L)if(m.ini===undefined)m.ini=d;return L.filter(m=>m.ini!==true)}
function iniDaily(){if(!CAR)return 0;const d=CAR.day||0;let n=0;for(const m of iniScan())if(d-m.ini>=INI_WAIT){m.ini=true;m.mood=clamp((m.mood||0)-2,0,100);n++;radio('m:'+mercName(m),'crew.ini_ignored',{})}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.iniD===CAR.day)return;if(CAR.iniD!==undefined)iniDaily();else iniScan();CAR.iniD=CAR.day}}
function iniWelcome(id,how){if(!CAR)return'none';const m=iniScan().find(x=>x.id===id);if(!m)return'none';const L=iniLive();
  if(how==='dinner'){if((CAR.cr||0)<INI_DINNER)return'cash';CAR.cr-=INI_DINNER;for(const x of L)x.mood=clamp((x.mood||0)+(x===m?3:1),0,100);radio('m:'+mercName(m),'crew.ini_dinner',{})}
  else if(how==='dunk'){for(const x of L)if(x.quirk==='joker')x.mood=clamp((x.mood||0)+2,0,100);m.mood=clamp((m.mood||0)-1,0,100);m.loy=clamp((m.loy||0)+1,0,100);radio('m:'+mercName(m),'crew.ini_dunk',{})}
  else return'none';m.ini=true;saveCareer&&saveCareer();return''}
function iniHTML(){if(!CAR)return'';const P=iniScan();if(!P.length)return'';return P.slice(0,3).map(m=>'<div class="stat">'+th('ini.title',{name:mercName(m)})+' '+
  B(th('ini.dinner',{cost:nf(INI_DINNER)+' '+t('ui.cr')}),()=>{const e=iniWelcome(m.id,'dinner');if(e==='cash')toast(t('ini.err_cash'),'bad');renderUI()},{k:'inid'+m.id})+' '+
  B(th('ini.dunk'),()=>{iniWelcome(m.id,'dunk');renderUI()},{k:'iniu'+m.id})+'</div>').join('')}
{const cr=TAB.crew;TAB.crew=()=>cr()+iniHTML()}
