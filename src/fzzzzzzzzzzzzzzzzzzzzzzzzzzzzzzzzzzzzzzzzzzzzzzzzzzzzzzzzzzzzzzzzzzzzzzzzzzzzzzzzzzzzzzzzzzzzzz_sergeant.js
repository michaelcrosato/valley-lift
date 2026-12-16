// ---------------------------------------------------------------- the sergeant: you name one of the crew to run the squad on the ground. The one you pick is proud of it; anyone with more experience who was passed over takes it personally
const NC_PROUD=6,NC_PASSED=3,NC_HOT=5,NC_GAP=3;
const ncOf=()=>CAR&&CAR.ncId?(CAR.crew||[]).find(m=>m&&m.id===CAR.ncId&&m.st!=='dead')||null:null;
function ncSet(id){if(!CAR)return'none';const m=(CAR.crew||[]).find(x=>x&&x.id===id&&x.st!=='dead');if(!m)return'none';if(CAR.ncId===id)return'same';
  if(CAR.ncD!==undefined&&(CAR.day||0)-CAR.ncD<NC_GAP&&ncOf())return'soon';
  CAR.ncId=id;CAR.ncD=CAR.day||0;m.mood=clamp((m.mood||0)+NC_PROUD,0,100);m.hist=m.hist||[];m.hist.push({d:CAR.day,k:'hist.nc_made'});let n=0;
  for(const o of CAR.crew){if(!o||o===m||o.st==='dead'||(o.lvl||1)<=(m.lvl||1))continue;o.mood=clamp((o.mood||0)-(o.quirk==='hothead'?NC_HOT:NC_PASSED),0,100);n++}
  radio('m:'+mercName(m),n?'crew.nc_made_passed':'crew.nc_made',{name:mercName(m),count:n});saveCareer&&saveCareer();return''}
function ncHTML(){if(!CAR)return'';const c=(CAR.crew||[]).filter(m=>m&&m.st!=='dead');if(!c.length)return'';const s=ncOf();
  const soon=s&&CAR.ncD!==undefined&&(CAR.day||0)-CAR.ncD<NC_GAP;
  return'<h3>'+th('nc.title')+'</h3><p class="small dim">'+th(s?'nc.now':'nc.none',{name:s?mercName(s):''})+'</p><div class="stat">'+c.filter(m=>m!==s).map(m=>B(th('nc.make',{name:mercName(m)}),()=>{const r=ncSet(m.id);if(r==='soon')toast(t('nc.soon'),'bad');renderUI()},{k:'nc'+m.id,off:soon})).join(' ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+ncHTML()}
