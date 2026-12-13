// ---------------------------------------------------------------- thrown jobs: a client's enemy calls on a quiet channel and pays you to let the job fail; take the money, turn it down, or take it and deliver anyway
const thrOf=()=>CAR&&CAR.thr||null;
function thrMaybe(m){if(!m||!FAC[m.client]||CAR.day<3||thrOf()||Math.random()>.22)return null;const en=FACS.filter(f=>f!==m.client&&rel(f,m.client)<-.2&&!hostileTo(f));if(!en.length)return null;const b=pick(en);
  CAR.thr={mid:m.id,a:m.client,b,cr:Math.round(Math.max(400,(m.reward||600)*1.6)/50)*50,st:'offer'};radio('fac:'+b,'fac.thr_offer',{who:facName(m.client),cr:nf(CAR.thr.cr)});saveCareer();return CAR.thr}
function thrAnswer(yes){const T=thrOf();if(!T||T.st!=='offer')return'no';if(yes){T.st='on';radio('fac:'+T.b,'fac.thr_deal')}else{T.st='no';deed('honor',1);addRep(T.a,2,true);radio('fac:'+T.a,'fac.thr_told',{who:facName(T.b)});logE('log.thr_told',{a:facName(T.a),b:facName(T.b)})}saveCareer();return'ok'}
function thrSettle(m,how){const T=thrOf();if(!T||!m||T.mid!==m.id)return;CAR.thr=null;if(T.st!=='on')return saveCareer();
  if(how==='done'){addRep(T.b,-6,true);radio('fac:'+T.b,'fac.thr_cross');logE('log.thr_cross',{b:facName(T.b)});deed('honor',1);return saveCareer()}
  money(T.cr);addRep(T.b,4,true);deed('greed',1);deed('honor',-2);CAR.thrN=(CAR.thrN||0)+1;const caught=Math.random()<(.25+.1*Math.min(4,CAR.thrN-1));
  if(caught){addRep(T.a,-12,true);radio('fac:'+T.a,'fac.thr_caught');logE('log.thr_caught',{a:facName(T.a),b:facName(T.b),cr:nf(T.cr)})}else logE('log.thr_paid',{b:facName(T.b),cr:nf(T.cr)});saveCareer()}
{const f=accept;accept=function(id){const r=f.apply(this,arguments);if(r!==false&&G&&G.mission&&G.mission.id===id)thrMaybe(G.mission);return r}}
{const f=complete;complete=function(m){const was=m&&m.stage;const r=f.apply(this,arguments);if(was!=='done')thrSettle(m,'done');return r}}
{const f=fail;fail=function(m,why){const was=m&&m.stage;const r=f.apply(this,arguments);if(was!=='done')thrSettle(m,'fail');return r}}
{const f=abandon;abandon=function(){const m=G&&G.mission;const r=f.apply(this,arguments);if(m)thrSettle(m,'fail');return r}}
function thrDay(){const T=thrOf();if(T&&(!G||!G.mission||G.mission.id!==T.mid))CAR.thr=null}
function thrHTML(){const T=thrOf();if(!T)return'';let s=`<div class="item"><b>${th('thr.title')}</b>`;
  if(T.st==='offer')s+=`<p>${th('thr.offer',{b:facName(T.b),a:facName(T.a),cr:nf(T.cr)})}</p><p class="small">${th('thr.risk')}</p>`+B(th('thr.yes',{cr:nf(T.cr)}),()=>{thrAnswer(true);renderUI()},{k:'thra'})+B(th('thr.no',{a:facName(T.a)}),()=>{thrAnswer(false);renderUI()},{k:'thrn'});
  else if(T.st==='on')s+=`<p>${th('thr.on',{b:facName(T.b),cr:nf(T.cr)})}</p>`;else s+=`<p class="small">${th('thr.refused',{b:facName(T.b)})}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>thrHTML()+pj()}
