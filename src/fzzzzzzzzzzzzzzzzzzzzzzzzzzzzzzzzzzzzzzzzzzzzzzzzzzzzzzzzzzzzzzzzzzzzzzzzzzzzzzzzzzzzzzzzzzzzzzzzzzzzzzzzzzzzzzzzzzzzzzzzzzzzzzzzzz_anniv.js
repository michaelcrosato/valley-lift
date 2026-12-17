// Service anniversaries: every season a merc has served, the camp can mark it. A bonus pleases the greedy most, a toast pleases the old hands, and a forgotten anniversary stings.
const ANV_SEASON=60,ANV_WAIT=3,ANV_BONUS=10;
function anvLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function anvStart(m){if(m.anvS===undefined){const h=(m.hist||[]).find(e=>e&&e.k==='hist.hired');m.anvS=h?h.d:(CAR.day||0)}return m.anvS}
function anvYears(m){return Math.floor(((CAR.day||0)-anvStart(m))/ANV_SEASON)}
function anvDue(){return anvLive().filter(m=>m.anvDue&&(CAR.day||0)-m.anvDue.d<=ANV_WAIT)}
function anvDaily(){if(!CAR)return'';const d=CAR.day||0;let out='';
  for(const m of anvLive()){anvStart(m);const n=anvYears(m);
    if(m.anvDue&&d-m.anvDue.d>ANV_WAIT){m.mood=clamp((m.mood||0)-2,0,100);m.loy=clamp((m.loy||0)-1,0,100);m.anvDue=null;m.anvMiss=(m.anvMiss||0)+1;radio('m:'+mercName(m),'anv.forgot',{});out='forgot'}
    if(n>0&&n>(m.anvN||0)&&!m.anvDue){m.anvN=n;m.anvDue={d,n};radio('pilot','pilot.anv_due',{name:mercName(m),count:n});out=out||'due'}}return out}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.anvD===CAR.day)return;if(CAR.anvD!==undefined)anvDaily();CAR.anvD=CAR.day}}
function anvMark(m,how){if(!m||!m.anvDue)return'none';
  if(how==='bonus'){if(!canPay(ANV_BONUS))return'cr';money(-ANV_BONUS);m.mood=clamp((m.mood||0)+(m.trait==='greedy'?4:3),0,100)}
  else if(how==='toast'){m.mood=clamp((m.mood||0)+(m.quirk==='veteran'||m.quirk==='storyteller'?3:1),0,100);for(const o of anvLive())if(o!==m)o.mood=clamp((o.mood||0)+1,0,100)}
  else return'none';
  m.loy=clamp((m.loy||0)+1,0,100);m.anvDue=null;m.anvKept=(m.anvKept||0)+1;radio('m:'+mercName(m),'anv.thanks_'+how,{});saveCareer&&saveCareer();return how}
function anvHTML(){if(!CAR)return'';const D=anvDue();if(!D.length)return'';
  return'<div class="stat">'+th('anv.title')+D.map(m=>'<br>'+th('anv.line',{name:mercName(m),count:m.anvDue.n})+' '+B(th('anv.bonus',{cost:t('ui.cr',{cr:nf(ANV_BONUS)})}),()=>{const r=anvMark(m,'bonus');if(r==='cr')toast(t('ui.need_cr',{cr:nf(ANV_BONUS)}),'bad');renderUI()},{k:'anvb'+m.id})+' '+B(th('anv.toast'),()=>{anvMark(m,'toast');renderUI()},{k:'anvt'+m.id})).join('')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+anvHTML()}
// Round 535: the longest-serving merc is the camp elder, and the whole camp joins in when the elder's day is marked. Forget someone twice and they grumble to the new faces until you make it up to them.
const ANV_GRUMBLE=10;
function anvElder(){let best=null,by=2;for(const m of anvLive()){const y=anvYears(m);if(y>by||(y===by&&(!best||anvStart(m)<anvStart(best)))){best=m;by=y}}return best}
function anvSour(m){return!!m&&(m.anvMiss||0)>=2}
{const om=anvMark;anvMark=function(m,how){const el=anvElder()===m,sour=anvSour(m);const r=om(m,how);if(r!==how)return r;
  if(el){for(const o of anvLive())o.mood=clamp((o.mood||0)+1,0,100);m.loy=clamp((m.loy||0)+1,0,100);CAR.anvElderN=(CAR.anvElderN||0)+1}
  if(sour){m.mood=clamp((m.mood||0)+2,0,100);m.anvMiss=0;radio('m:'+mercName(m),'anv.made_up',{})}return r}}
function anvGrumble(){if(!CAR||(CAR.day||0)%ANV_GRUMBLE)return'';const L=anvLive(),S=L.filter(anvSour);if(!S.length)return'';
  const fresh=L.filter(m=>!anvSour(m)).sort((a,b)=>anvStart(b)-anvStart(a))[0];
  for(const m of S)m.mood=clamp((m.mood||0)-1,0,100);if(fresh)fresh.mood=clamp((fresh.mood||0)-1,0,100);radio('m:'+mercName(S[0]),'anv.grumble',{});return'grumble'}
{const od=anvDaily;anvDaily=function(){const r=od();const g=anvGrumble();return r||g}}
{const oh=anvHTML;anvHTML=function(){let s=oh();const el=CAR&&anvElder();const S=anvLive().filter(anvSour);
  if(!el&&!S.length)return s;let x='<div class="stat">';if(el)x+=th('anv.elder',{name:mercName(el),count:anvYears(el)});if(S.length)x+=(el?'<br>':'')+th('anv.sour',{names:S.map(mercName).join(', ')});return s+x+'</div>'}}
