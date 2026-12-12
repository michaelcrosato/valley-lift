// ---------------------------------------------------------------- visitors at the gate: the valley's strays turn up at your camp and ask for things
const VISIT_W={v_healer:1,v_family:1.2,v_conman:1,v_reporter:.9,v_musician:1,v_widow:.7,v_kid:.8,v_parts:1};
{const le=lifeEvents;lifeEvents=function(list,crew){le(list,crew);for(const k in VISIT_W)list.push([k,k==='v_widow'?(CAR.st.kills>40?VISIT_W[k]:0):VISIT_W[k]])}}
{const rl=runLife;runLife=function(k){return rl(k)||runVisit(k)}}
function runVisit(k){if(!VISIT_W[k])return false;const lvl=CAR.pilot.lvl;
  if(k==='v_healer')addDecision(k,{},{},['yes','no']);
  else if(k==='v_family')addDecision(k,{count:2+(Math.random()*4|0)},{},['yes','no']);
  else if(k==='v_conman'){const cr=400+lvl*60;addDecision(k,{cr:nf(cr)},{cr},['yes','no'])}
  else if(k==='v_reporter')addDecision(k,{},{},['brag','truth','no']);
  else if(k==='v_musician')addDecision(k,{cr:nf(200)},{cr:200},['yes','no']);
  else if(k==='v_widow'){const cr=1000;addDecision(k,{cr:nf(cr)},{cr},['pay','no'])}
  else if(k==='v_kid')addDecision(k,{},{},['teach','no']);
  else if(k==='v_parts'){const cr=500+lvl*40,f=pick(FACS.filter(f=>FAC[f]&&f!=='relief'));addDecision(k,{cr:nf(cr),fac:facName(f)},{cr,f},['buy','turn','no'])}
  return true}
EVR.v_healer=o=>{if(o!=='yes')return;storeTake('food',2);for(const m of CAR.crew)if(m.st==='hurt')m.hp=Math.min(99,m.hp+30);moodAll(6);addRep('relief',2,true);deed('mercy',1)};
EVR.v_family=(o,d,D)=>{if(o!=='yes'){addRep('relief',-2,true);deed('ruth',1);return}storeTake('food',Math.min(6,D.v.count+2));addRep('relief',5,true);deed('mercy',1);moodAll(2)};
EVR.v_conman=(o,d)=>{if(o!=='yes')return;if(!canPay(d.cr)){toast(t('ui.need_cr',{cr:nf(d.cr)}),'bad');return}money(-d.cr);
  if(Math.random()<.45){const s=pick(SITES.filter(x=>x.type!=='base'));const R=s&&makeRum(s,'cache');if(R){addRum(R);radio('ops','ops.v_conman_real');return}}logE('log.v_conned',{cr:nf(d.cr)});radio('ops','ops.v_conman_fake')};
EVR.v_reporter=o=>{if(o==='no')return;const P=paperOf();if(!P)return;P.next=[].concat(P.next||[],[{k:o==='brag'?'paper.h.puff':'paper.h.honest',v:{}}]);deed(o==='brag'?'dare':'honor',1)};
EVR.v_musician=(o,d)=>{if(o!=='yes')return;if(!canPay(d.cr)){toast(t('ui.need_cr',{cr:nf(d.cr)}),'bad');return}money(-d.cr);moodAll(10);bond(CAR.crew.filter(m=>m.st!=='dead'),4)};
EVR.v_widow=(o,d)=>{if(o==='pay'){if(!canPay(d.cr)){toast(t('ui.need_cr',{cr:nf(d.cr)}),'bad');return}money(-d.cr);deed('mercy',2);addRep('relief',3,true)}else{deed('ruth',1);moodAll(-3)}};
EVR.v_kid=o=>{if(o!=='teach')return;addXP(40);moodAll(5);deed('mercy',1);logE('log.v_kid')};
EVR.v_parts=(o,d)=>{if(o==='buy'){if(!canPay(d.cr)){toast(t('ui.need_cr',{cr:nf(d.cr)}),'bad');return}money(-d.cr);storeAdd('parts',8);deed('greed',1)}
  else if(o==='turn'){addRep(d.f,4,true);ldrOp(d.f,2);deed('honor',1)}};
