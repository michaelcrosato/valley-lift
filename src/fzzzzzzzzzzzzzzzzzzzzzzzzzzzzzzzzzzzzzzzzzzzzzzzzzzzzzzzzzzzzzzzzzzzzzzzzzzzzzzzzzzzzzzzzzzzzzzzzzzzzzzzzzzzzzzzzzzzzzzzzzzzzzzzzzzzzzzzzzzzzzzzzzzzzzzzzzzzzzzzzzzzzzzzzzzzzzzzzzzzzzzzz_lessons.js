// Round 607: language lessons at the blackboard. A storyteller, a homesick or a sharp crew member teaches the language they grew up with, one lesson every three days. The pupil who is furthest along goes first, a sharp pupil learns twice as fast, and a hothead sometimes walks out. When a pupil can finally hold a conversation, both of them are delighted, a homesick teacher most of all.
function lsnLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function lsnBuy(){if(!CAR||CAR.lsn)return false;if(!canPay(2)){toast(t('lsn.broke'),'bad');return false}CAR.cr-=2;CAR.lsn={n:0,spoke:0};return true}
function lsnTeacher(){const ok=lsnLive().filter(m=>m.st==='ok');return ok.find(m=>m.quirk==='storyteller')||ok.find(m=>m.quirk==='homesick')||ok.find(m=>m.trait==='sharp')||null}
function lsnPupil(tc){const id=tc.id;const c=lsnLive().filter(m=>m!==tc&&m.st==='ok'&&!(m.lsnDone||[]).includes(id));
  return c.sort((a,b)=>(((b.lsnP||{})[id]||0)-((a.lsnP||{})[id]||0))||((b.rel[id]||0)-(a.rel[id]||0)))[0]||null}
function lsnDay(roll){const L=CAR&&CAR.lsn;if(!L)return'none';if(L.last!==undefined&&(CAR.day||0)-L.last<3)return'none';const tc=lsnTeacher();if(!tc)return'none';const p=lsnPupil(tc);if(!p)return'none';
  L.last=CAR.day||0;const r=roll==null?Math.random():roll;
  if(p.quirk==='hothead'&&r<.2){p.mood=clamp((p.mood||0)-1,0,100);radio('m:'+mercName(p),'lsn.quit',{});return'quit'}
  const P=p.lsnP=p.lsnP||{};P[tc.id]=(P[tc.id]||0)+(p.trait==='sharp'?2:1);bond([tc,p],2);L.n++;
  if(P[tc.id]>=6){delete P[tc.id];(p.lsnDone=p.lsnDone||[]).push(tc.id);L.spoke++;p.mood=clamp((p.mood||0)+3,0,100);tc.mood=clamp((tc.mood||0)+3+(tc.quirk==='homesick'?2:0),0,100);
    p.hist&&p.hist.push({d:CAR.day,k:'hist.lsn_learned'});radio('m:'+mercName(p),'lsn.spoke',{name:mercName(tc)});return'spoke'}
  return'lesson'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.lsnD===CAR.day)return;if(CAR.lsnD!==undefined)lsnDay();CAR.lsnD=CAR.day}}
function lsnHTML(){if(!CAR||lsnLive().length<2)return'';const L=CAR.lsn;
  if(!L)return'<div class="stat">'+th('lsn.title')+' '+B(th('lsn.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{lsnBuy();renderUI()},{k:'lsnbuy'})+'</div>';
  const tc=lsnTeacher();return'<div class="stat">'+th('lsn.have',{count:L.n})+' '+th('lsn.spoken',{count:L.spoke})+' '+(tc?th('lsn.teacher',{name:mercName(tc)}):th('lsn.noteacher'))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+lsnHTML()}
