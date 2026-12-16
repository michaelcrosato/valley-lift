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
