// ---------------------------------------------------------------- the nest egg: everyone puts a little of their pay aside. Once an older hand has enough, they start thinking about getting out, and you decide how that goes
const NX_SAVE=.2,NX_AGE=35,NX_GOAL_DAYS=30,NX_GLAD=2;
function nxGoal(m){if(!m.nxGoal)m.nxGoal=Math.round((m.wage||100)*NX_GOAL_DAYS*(1+Math.random()*.5));return m.nxGoal}
function nxDaily(){if(!CAR)return null;for(const m of CAR.crew||[]){if(!m||m.st==='dead')continue;m.nxSave=(m.nxSave||0)+Math.round((m.wage||0)*NX_SAVE);nxGoal(m)}
  if(CAR.nxAsk&&(CAR.crew||[]).some(m=>m&&m.id===CAR.nxAsk&&m.st!=='dead'))return null;CAR.nxAsk=null;
  const m=(CAR.crew||[]).find(m=>m&&m.st!=='dead'&&!m.nxAsked&&(m.age||0)>=NX_AGE&&m.nxSave>=nxGoal(m));if(!m)return null;
  m.nxAsked=1;CAR.nxAsk=m.id;radio('m:'+mercName(m),'crew.nx_ask',{});return m}
function nxLetGo(){const m=CAR&&(CAR.crew||[]).find(x=>x&&x.id===CAR.nxAsk);if(!m)return'none';CAR.nxAsk=null;m.hist=m.hist||[];m.hist.push({d:CAR.day,k:'hist.nx_retired'});
  CAR.nxGone=(CAR.nxGone||[]).concat({n1:m.n1,n2:m.n2,d:CAR.day});radio('m:'+mercName(m),'crew.nx_bye',{});dismiss(m.id);moodAll(NX_GLAD);return''}
function nxHTML(){if(!CAR)return'';const m=(CAR.crew||[]).find(x=>x&&x.id===CAR.nxAsk&&x.st!=='dead');let h='';
  if(m)h+='<h3>'+th('nx.title')+'</h3><p class="small">'+th('nx.ask',{name:mercName(m)})+'</p><div class="stat">'+B(th('nx.let_go'),()=>{nxLetGo();renderUI()},{k:'nxgo'})+'</div>';
  const g=CAR.nxGone||[];if(g.length)h+='<p class="small dim">'+th('nx.gone',{count:g.length})+'</p>';return h}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.nxDay===CAR.day)return;if(CAR.nxDay!==undefined)nxDaily();CAR.nxDay=CAR.day}}
{const cr=TAB.crew;TAB.crew=()=>cr()+nxHTML()}
