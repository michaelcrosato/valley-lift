// Diaries: a cheap notebook and a pencil stub. Writing it down helps. Having a joker find it does not.
const DIA_COST=2,DIA_EVERY=5,DIA_SNOOP=.3,DIA_LOCK=3;
function diaBuyLock(){if(!CAR)return'none';if(CAR.diaLock)return'have';if((CAR.cr||0)<DIA_LOCK)return'cash';CAR.cr-=DIA_LOCK;CAR.diaLock=true;radio('pilot','pilot.dia_lock',{});saveCareer&&saveCareer();return''}
function diaLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function diaHas(m){return!!m&&m.dia!==undefined&&m.dia!==false}
function diaGive(id){if(!CAR)return'none';const m=diaLive().find(x=>x.id===id);if(!m)return'none';if(diaHas(m))return'have';if((CAR.cr||0)<DIA_COST)return'cash';
  CAR.cr-=DIA_COST;m.dia=CAR.day||0;radio('m:'+mercName(m),'crew.dia_start',{});saveCareer&&saveCareer();return''}
function diaDaily(roll){if(!CAR)return null;const d=CAR.day||0,L=diaLive(),W=L.filter(diaHas);if(!W.length)return null;let wrote=0,snoop=null;
  if(d%DIA_EVERY===0)for(const m of W){m.mood=clamp((m.mood||0)+(m.quirk==='homesick'?2:1),0,100);wrote++}
  if(d%11===0){const j=L.find(m=>m.quirk==='joker'&&!diaHas(m)),v=W.find(m=>m!==j);if(j&&v&&CAR.diaLock&&(roll===undefined?Math.random():roll)<DIA_SNOOP){j.mood=clamp((j.mood||0)-1,0,100);snoop='locked';radio('m:'+mercName(j),'crew.dia_locked',{})}
    else if(j&&v&&(roll===undefined?Math.random():roll)<DIA_SNOOP){
    v.mood=clamp((v.mood||0)-3,0,100);j.mood=clamp((j.mood||0)+1,0,100);snoop=v.id;radio('m:'+mercName(j),'crew.dia_snoop',{name:mercName(v)})}}
  return{wrote,snoop}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.diaD===CAR.day)return;if(CAR.diaD!==undefined)diaDaily();CAR.diaD=CAR.day}}
function diaHTML(){if(!CAR)return'';const L=diaLive();if(!L.length)return'';const W=L.filter(diaHas),N=L.filter(m=>!diaHas(m));
  let h='<div class="stat">'+th('dia.title')+' ';if(W.length)h+=W.map(m=>chip(mercName(m),'#a9c')).join(' ')+' ';
  h+=N.slice(0,4).map(m=>B(th('dia.give',{name:mercName(m),cost:t('ui.cr',{cr:nf(DIA_COST)})}),()=>{const e=diaGive(m.id);if(e==='cash')toast(t('dia.err_cash'),'bad');renderUI()},{k:'dia'+m.id})).join(' ');if(W.length&&!CAR.diaLock)h+=' '+B(th('dia.lock',{cost:t('ui.cr',{cr:nf(DIA_LOCK)})}),()=>{const e=diaBuyLock();if(e==='cash')toast(t('dia.err_cash'),'bad');renderUI()},{k:'dial'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+diaHTML()}
{const md=mercDies;mercDies=function(m,why){md(m,why);if(!CAR||!diaHas(m))return;CAR.diaLeft={id:m.id,name:mercName(m),day:CAR.day||0,partner:m.partner||null}}}
const DIA_KEEP=14;
function diaOpen(){return!!(CAR&&CAR.diaLeft&&(CAR.day||0)-CAR.diaLeft.day<DIA_KEEP)}
function diaRead(){if(!diaOpen())return'none';const D=CAR.diaLeft,L=diaLive();for(const m of L)m.mood=clamp((m.mood||0)+2+(D.partner&&m.id===D.partner?1:0),0,100);
  const r=L.find(m=>m.quirk==='storyteller')||L[0];if(r)radio('m:'+mercName(r),'crew.dia_read',{name:D.name});delete CAR.diaLeft;saveCareer&&saveCareer();return''}
function diaBury(){if(!diaOpen())return'none';for(const m of diaLive())if(m.quirk==='pious')m.mood=clamp((m.mood||0)+1,0,100);radio('pilot','pilot.dia_bury',{name:CAR.diaLeft.name});delete CAR.diaLeft;saveCareer&&saveCareer();return''}
function diaLeftHTML(){if(!diaOpen())return'';return'<div class="stat">'+th('dia.left',{name:CAR.diaLeft.name})+' '+B(th('dia.read'),()=>{diaRead();renderUI()},{k:'diar'})+' '+B(th('dia.bury'),()=>{diaBury();renderUI()},{k:'diab'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+diaLeftHTML()}
