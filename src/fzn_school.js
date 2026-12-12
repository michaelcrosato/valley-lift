// ---------------------------------------------------------------- flight school: take on a student, teach them to hover, fly a circuit and land on a spot
const schoolOf=()=>CAR&&CAR.school||null;
function schoolOffer(){if(schoolOf())return null;const m=genMerc();const f=Math.random()<.6?pick(FACS.filter(x=>FAC[x]&&!hostileTo(x))):null;const pay=Math.round((900+CAR.pilot.lvl*120)*(f?1.4:1)/50)*50;
  addDecision('student',{name:mercName(m),from:f?facName(f):t('school.town'),cr:nf(pay)},{m:{n1:m.n1,n2:m.n2,id:m.id},f,pay},['yes','no']);return m}
EVR.student=(o,d)=>{if(o!=='yes'||schoolOf())return;CAR.school={m:d.m,f:d.f,pay:d.pay,les:0,need:3,due:CAR.day+8};logE('log.school_start',{name:mercName(d.m)})};
const LES=['hover','circuit','spot'];
function lessonStart(){const S=schoolOf(),h=HL;if(!S||!h||!h.alive||h.kind!=='heli'||where()!=='base')return'no';const b=SITE.base,a=rnd(0,TAU),c=landSpot(b.x+Math.cos(a)*650,b.z+Math.sin(a)*650,30),sp=landSpot(b.x+Math.cos(a+2)*300,b.z+Math.sin(a+2)*300,20);
  G.lesson={st:0,t:0,cx:c?c.x:b.x+600,cz:c?c.z:b.z,sx:sp?sp.x:b.x+250,sz:sp?sp.z:b.z,leg:0};lessonMark();radio('pilot','pilot.les_hover',{name:mercName(S.m)});return'ok'}
function lessonMark(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.les);const L=G.lesson;if(!L)return;if(L.st===1)G.marks.push({x:L.leg?SITE.base.x:L.cx,z:L.leg?SITE.base.z:L.cz,k:'mark.les_turn',les:1});if(L.st===2)G.marks.push({x:L.sx,z:L.sz,k:'mark.les_spot',les:1})}
function lessonFail(why){const S=schoolOf();G.lesson=null;lessonMark();if(S)radio('pilot','pilot.les_fail_'+why,{name:mercName(S.m)})}
function updSchool(dt){const L=G&&G.lesson,S=schoolOf();if(!L)return;if(!S){G.lesson=null;return}const h=HL;if(!h||!h.alive)return lessonFail('crash');if(state!=='play')return;
  const agl=h.y-terrH(h.x,h.z),sp=Math.hypot(h.vx,h.vz);L.age=(L.age||0)+dt;if(L.age>420)return lessonFail('time');
  if(L.st===0){if(!h.onGround&&agl>6&&agl<22&&sp<3&&Math.abs(h.vy)<1.5){L.t+=dt;G.lesP=(G.lesP||0)-dt;if(G.lesP<=0){G.lesP=2;G.prompt={k:'ui.les_hover',v:{count:Math.max(1,Math.ceil(12-L.t))},age:0}}if(L.t>=12){L.st=1;L.t=0;lessonMark();radio('pilot','pilot.les_circuit')}}else L.t=Math.max(0,L.t-dt*2)}
  else if(L.st===1){if(agl>150){G.lesP=(G.lesP||0)-dt;if(G.lesP<=0){G.lesP=3;G.prompt={k:'ui.les_low',age:0}}}const tx=L.leg?SITE.base.x:L.cx,tz=L.leg?SITE.base.z:L.cz;if(Math.hypot(tx-h.x,tz-h.z)<90){if(L.leg){L.st=2;lessonMark();radio('pilot','pilot.les_spot')}else{L.leg=1;lessonMark()}}}
  else if(L.st===2){if(h.onGround&&h.landT>.5){const d=Math.hypot(L.sx-h.x,L.sz-h.z);if(d<12)return lessonDone();if(d<120)return lessonFail('spot')}}}
function lessonDone(){const S=schoolOf();G.lesson=null;lessonMark();S.les++;addXP(40);radio('pilot','pilot.les_done',{name:mercName(S.m),n:S.les,of:S.need});logE('log.les_done',{name:mercName(S.m),n:S.les});
  if(S.les>=S.need){CAR.school=null;money(S.pay);if(S.f)addRep(S.f,5,true);else deed('mercy',1);CAR.grads=(CAR.grads||0)+1;logE('log.school_grad',{name:mercName(S.m),cr:nf(S.pay)});radio('pilot','pilot.les_grad',{name:mercName(S.m)})}saveCareer()}
function schoolDay(){const S=schoolOf();if(!S){if(CAR.day>4&&CAR.day%6===3&&Math.random()<.55)schoolOffer();return}if(CAR.day>S.due){CAR.school=null;if(S.f)addRep(S.f,-3,true);logE('log.school_quit',{name:mercName(S.m)})}}
function schoolHTML(){const S=schoolOf();if(!S&&!CAR.grads)return'';let h=`<div class="item"><b>${th('school.title')}</b>`;if(CAR.grads)h+=` ${chip(th('school.grads',{count:CAR.grads}),'#9effb0')}`;
  if(S){h+=`<p>${th('school.on',{name:mercName(S.m),n:S.les,of:S.need,count:Math.max(0,S.due-CAR.day),cr:nf(S.pay)})}</p><p class="small">${th('school.how')}</p>`;
    h+=G&&G.lesson?`<p class="small">${th('school.lesson_on')}</p>`:B(th('school.start'),()=>{const r=lessonStart();if(r!=='ok')toast(t('school.need_base'));else closeAll()},{k:'lesgo',cls:'primary'})}
  return h+'</div>'}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+schoolHTML()}
