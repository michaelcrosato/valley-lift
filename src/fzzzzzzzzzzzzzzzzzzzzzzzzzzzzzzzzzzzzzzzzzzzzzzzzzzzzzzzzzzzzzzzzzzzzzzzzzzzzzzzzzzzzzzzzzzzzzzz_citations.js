// ---------------------------------------------------------------- citations: once a week you can single out one of the crew for doing well. It means a lot to them; the hotheads who didn't get it notice
const CT_GAP=7,CT_MOOD=8,CT_LOY=4,CT_JEALOUS=2;
const ctSoon=()=>CAR&&CAR.ctD!==undefined&&(CAR.day||0)-CAR.ctD<CT_GAP;
function ctGive(id){if(!CAR)return'none';const m=(CAR.crew||[]).find(x=>x&&x.id===id&&x.st!=='dead');if(!m)return'none';if(ctSoon())return'soon';
  CAR.ctD=CAR.day||0;m.ctN=(m.ctN||0)+1;m.mood=clamp((m.mood||0)+CT_MOOD,0,100);m.loy=clamp((m.loy||0)+CT_LOY,0,100);m.hist=m.hist||[];m.hist.push({d:CAR.day,k:'hist.ct_given'});
  let n=0;for(const o of CAR.crew){if(!o||o===m||o.st==='dead'||o.quirk!=='hothead')continue;o.mood=clamp((o.mood||0)-CT_JEALOUS,0,100);n++}
  radio('m:'+mercName(m),'crew.ct_given',{});saveCareer&&saveCareer();return''}
function ctHTML(){if(!CAR)return'';const c=(CAR.crew||[]).filter(m=>m&&m.st!=='dead');if(!c.length)return'';const soon=ctSoon();
  const left=soon?CT_GAP-((CAR.day||0)-CAR.ctD):0;
  return'<h3>'+th('ct.title')+'</h3><p class="small dim">'+(soon?th('ct.wait',{count:left}):th('ct.ready'))+'</p><div class="stat">'+
    c.map(m=>B(th('ct.give',{name:mercName(m)})+(m.ctN?' ('+m.ctN+')':''),()=>{if(ctGive(m.id)==='soon')toast(t('ct.soon'),'bad');renderUI()},{k:'ct'+m.id,off:soon})).join(' ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+ctHTML()}
// a fresh citation puts a little extra into someone's aim for a few days
const CT_PROUD_DAYS=3,CT_PROUD=1.05;
const ctProud=m=>!!(m&&m.ctUntil!==undefined&&CAR&&(CAR.day||0)<m.ctUntil);
{const g=ctGive;ctGive=function(id){const r=g(id);if(r==='')for(const m of CAR.crew||[])if(m&&m.id===id)m.ctUntil=(CAR.day||0)+CT_PROUD_DAYS;return r}}
{const la=lifeAcc;lifeAcc=function(m){const v=la(m);return ctProud(m)?v*CT_PROUD:v}}
{const ch=ctHTML;ctHTML=function(){let h=ch();const p=(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead'&&ctProud(m));if(p.length)h=h.replace('</p>',' '+p.map(m=>chip(th('ct.proud',{name:mercName(m)}),'#e0c060')).join(' ')+'</p>');return h}}
// losing someone the outfit singled out hits harder, and the record keeps their citations
const CT_GRIEF_MAX=3;
{const md=mercDies;mercDies=function(m,why){md(m,why);if(!m||!m.ctN||!CAR)return;const live=(CAR.crew||[]).filter(o=>o&&o!==m&&o.st!=='dead');
  moodAll(-Math.min(CT_GRIEF_MAX,m.ctN),live);const d=CAR.dead&&CAR.dead[CAR.dead.length-1];if(d&&d.n1===m.n1&&d.n2===m.n2)d.ct=m.ctN;
  if(live.length)radio('m:'+mercName(live[0]),'crew.ct_lost',{name:mercName(m),count:m.ctN})}}
// cite the same person three times running and the rest of the crew start calling them your favourite
const CT_FAV_RUN=3,CT_FAV=2;
function ctFav(id){CAR.ctLast=(CAR.ctLast||[]).concat(id).slice(-CT_FAV_RUN);if(CAR.ctLast.length<CT_FAV_RUN||CAR.ctLast.some(x=>x!==id))return 0;
  const m=(CAR.crew||[]).find(x=>x&&x.id===id);let n=0;for(const o of CAR.crew||[]){if(!o||o.id===id||o.st==='dead')continue;o.mood=clamp((o.mood||0)-CT_FAV,0,100);n++}
  if(n){const o=(CAR.crew||[]).find(x=>x&&x.id!==id&&x.st!=='dead');radio('m:'+mercName(o),'crew.ct_fav',{name:m?mercName(m):''})}return n}
{const g=ctGive;ctGive=function(id){const r=g(id);if(r==='')ctFav(id);return r}}
