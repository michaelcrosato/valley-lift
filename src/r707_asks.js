// Round 707: favours run both ways. A faction that likes you will sometimes ask something of you: the loan of a crewmate for two days, a couple of crates of parts from your stores, or a contribution to their funds. Say yes and they owe you a favour and think a little better of you. Say no and they remember that too. Leave the request hanging three days and it lapses, and they take it as a no said rudely. A lent crewmate comes back with experience and a story.
const TFR_GAP=5,TFR_CH=.3,TFR_WAIT=3,TFR_DAYS=2,TFR_CASH=200,TFR_PARTS=2;
function tfrAskers(){return FACS.filter(f=>CAR.fac[f]&&['friendly','allied'].includes(standing(f)))}
function tfrCan(R,m){if(!R)return false;if(R.kind==='cash')return canPay(TFR_CASH);if(R.kind==='goods')return partsN()>=TFR_PARTS;return!!m&&teamFree().includes(m)}
function tfrRoll(r,f,kind){if(!CAR||CAR.tfr)return null;const d=CAR.day||0;if(d-(CAR.tfrLast===undefined?-99:CAR.tfrLast)<TFR_GAP)return null;
  if((r===undefined?Math.random():r)>=TFR_CH)return null;const A=tfrAskers();f=f||pick(A);if(!f||!A.includes(f))return null;
  CAR.tfr={id:(CAR.tfrN=(CAR.tfrN||0)+1),f,kind:kind||pick(['lend','goods','cash']),d};CAR.tfrLast=d;radio('ldr:'+f,'tfr.ask_'+CAR.tfr.kind,{fac:facName(f),cr:nf(TFR_CASH),n:TFR_PARTS});return CAR.tfr}
function tfrYes(m){const R=CAR&&CAR.tfr;if(!R||!tfrCan(R,m))return false;
  if(R.kind==='cash')money(-TFR_CASH);else if(R.kind==='goods')CAR.store.parts-=TFR_PARTS;
  else{m.away='tfr';m.tfr=(CAR.day||0)+TFR_DAYS;m.tfrF=R.f;if(HL&&HL.mercs)HL.mercs=HL.mercs.filter(x=>x!==m)}
  CAR.tfr=null;addRep(R.f,2);tfaGain(R.f,'asked');radio('ldr:'+R.f,'tfr.thanks',{fac:facName(R.f)});return R.kind}
function tfrNo(){const R=CAR&&CAR.tfr;if(!R)return false;CAR.tfr=null;addRep(R.f,-3);radio('ldr:'+R.f,'tfr.refused',{fac:facName(R.f)});return true}
function tfrBack(m){const f=m.tfrF;m.away=0;delete m.tfr;delete m.tfrF;mercXP(m,60);m.mood=clamp((m.mood||0)+2,0,100);m.hist=m.hist||[];m.hist.push({d:CAR.day||0,k:'hist.tfr_lent',v:{fac:facName(f)}});radio('m:'+mercName(m),'tfr.back',{fac:facName(f)})}
function tfrDay(r){if(!CAR)return 0;const d=CAR.day||0;let n=0;for(const m of CAR.crew)if(m.tfr!==undefined&&m.st!=='dead'&&d>=m.tfr){tfrBack(m);n++}
  if(CAR.tfr&&d-CAR.tfr.d>=TFR_WAIT){const f=CAR.tfr.f;CAR.tfr=null;addRep(f,-2);radio('ldr:'+f,'tfr.lapsed',{fac:facName(f)});n++}else if(!CAR.tfr&&tfrRoll(r))n++;return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tfrD===CAR.day)return;if(CAR.tfrD!==undefined)tfrDay();CAR.tfrD=CAR.day}}
function tfrHTML(){if(!CAR)return'';const R=CAR.tfr,away=CAR.crew.filter(m=>m.tfr!==undefined&&m.st!=='dead');if(!R&&!away.length)return'';let h='<h3>'+th('tfr.title')+'</h3>';
  for(const m of away)h+='<p class="small">'+th('tfr.away',{name:mercName(m),fac:facName(m.tfrF)})+'</p>';
  if(R){h+='<div class="item"><p>'+th('tfr.line_'+R.kind,{fac:facName(R.f),cr:nf(TFR_CASH),n:TFR_PARTS,days:Math.max(0,TFR_WAIT-((CAR.day||0)-R.d))})+'</p><div class="row">';
    if(R.kind==='lend'){const F=teamFree().slice(0,4);for(const m of F)h+=B(th('tfr.send',{name:mercName(m)}),()=>{tfrYes(m);renderUI()},{k:'tfry'+m.id});if(!F.length)h+=B(th('tfr.none'),()=>{},{k:'tfry',off:true})}
    else h+=B(th('tfr.yes'),()=>{tfrYes();renderUI()},{k:'tfry',off:!tfrCan(R)});
    h+=B(th('tfr.no'),()=>{tfrNo();renderUI()},{k:'tfrn'})+'</div></div>'}return h}
{const fx0=TAB.factions;TAB.factions=()=>tfrHTML()+fx0()}
