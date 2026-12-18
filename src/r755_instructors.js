// Round 755: instructors. A faction that trusts you may ask to borrow one of your experienced crew to train its own people for eight days. When your crewmate comes back the faction pays for the time, it is a little stronger for the lessons, and it thinks better of you. Its enemies notice and like you a little less. Your crewmate learns something from teaching too, and most of them enjoy it, though a hothead finds it a trial. If the faction turns against you while your crewmate is with them, they send your crewmate home without pay.
const TJN_REP=20,TJN_LVL=3,TJN_P=.08,TJN_GAP=15,TJN_OPEN=4,TJN_DAYS=8,TJN_RATE=90,TJN_STR=4,TJN_THX=4,TJN_FOE=-2,TJN_XP=6,TJN_JOY=3,TJN_SOUR=-10,TJN_SHOW=4;
function tjnBy(id){return(CAR&&CAR.crew||[]).find(m=>String(m.id)===String(id))||null}
function tjnFit(m){return!!(m&&m.st==='ok'&&!m.away&&(m.lvl||1)>=TJN_LVL)}
function tjnPool(){return(CAR&&CAR.crew||[]).filter(tjnFit).sort((a,b)=>(b.lvl||1)-(a.lvl||1))}
function tjnPay(m){return TJN_RATE*Math.max(1,m&&m.lvl||1)*TJN_DAYS}
function tjnLikes(f){const F=CAR&&CAR.fac&&CAR.fac[f];return!!(F&&FAC[f]&&F.rep>=TJN_REP)}
function tjnOf(){return CAR&&CAR.tjn||null}
function tjnOut(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.away==='tjn')}
function tjnAsk(f){if(!CAR||!tjnLikes(f)||tjnOf()||!tjnPool().length||tjnOut().some(m=>m.tjnF===f))return null;
  const L=CAR.tjnL&&CAR.tjnL[f];if(L!==undefined&&(CAR.day||0)-L<TJN_GAP)return null;
  const r={f,until:(CAR.day||0)+TJN_OPEN};CAR.tjn=r;CAR.tjnL=CAR.tjnL||{};CAR.tjnL[f]=CAR.day||0;radio('ops','tjn.ask',{fac:facName(f),days:TJN_DAYS});return r}
function tjnSend(mid){const r=tjnOf(),m=tjnBy(mid);if(!r||!tjnFit(m)||!tjnLikes(r.f))return false;delete CAR.tjn;m.away='tjn';m.tjnF=r.f;m.tjnB=(CAR.day||0)+TJN_DAYS;
  if(HL&&HL.mercs)HL.mercs=HL.mercs.filter(x=>x!==m);radio('ops','tjn.sent',{name:mercName(m),fac:facName(r.f),days:TJN_DAYS});return true}
function tjnDecline(){if(!tjnOf())return false;delete CAR.tjn;return true}
function tjnBack(m){const f=m.tjnF,ok=tjnLikes(f);m.away=0;delete m.tjnB;delete m.tjnF;m.hist=m.hist||[];
  if(!ok){m.mood=clamp((m.mood||0)+TJN_SOUR,0,100);radio('ops','tjn.unpaid',{name:mercName(m)});return 0}
  const pay=tjnPay(m),F=CAR.fac[f];money(pay);F.str=clamp((F.str||0)+TJN_STR,5,95);addRep(f,TJN_THX);
  for(const g of FACS)if(g!==f&&CAR.fac[g]&&rel(g,f)<=-.4)CAR.fac[g].rep=clamp(CAR.fac[g].rep+TJN_FOE,-100,100);
  if(typeof mercXP==='function')mercXP(m,TJN_XP);m.mood=clamp((m.mood||0)+(m.quirk==='hothead'?-TJN_JOY:TJN_JOY),0,100);m.hist.push({d:CAR.day||0,k:'hist.tjn'});
  radio('ops','tjn.back',{name:mercName(m),fac:facName(f),cr:nf(pay)});return pay}
function tjnDay(roll){if(!CAR)return 0;const d=CAR.day||0;let n=0;const r=tjnOf();
  if(r&&(d>r.until||!tjnLikes(r.f)||!tjnPool().length))delete CAR.tjn;
  for(const m of CAR.crew||[])if(m&&m.away==='tjn'&&d>=(m.tjnB||0)){tjnBack(m);n++}
  if(!tjnOf()&&tjnPool().length){const fs=FACS.filter(f=>tjnLikes(f)&&!tjnOut().some(m=>m.tjnF===f));if(fs.length&&(roll===undefined?Math.random():roll)<TJN_P)tjnAsk(pick(fs))}
  return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tjnD===CAR.day)return;if(CAR.tjnD!==undefined)tjnDay();CAR.tjnD=CAR.day}}
function tjnHTML(){if(!CAR)return'';const r=tjnOf(),out=tjnOut().filter(m=>FAC[m.tjnF]);if(!r&&!out.length)return'';const d=CAR.day||0;
  let h='<h3>'+th('tjn.title')+'</h3><div class="item"><p class="small">'+th('tjn.line',{lvl:TJN_LVL,days:TJN_DAYS})+'</p>';
  for(const m of out)h+='<p class="small">'+th('tjn.away',{name:mercName(m),fac:facName(m.tjnF),days:Math.max(0,(m.tjnB||0)-d)})+'</p>';
  if(r&&FAC[r.f]){h+='<p>'+th('tjn.row',{fac:facName(r.f),days:Math.max(0,r.until-d)})+'</p>';
    for(const m of tjnPool().slice(0,TJN_SHOW))h+=B(th('tjn.send',{name:mercName(m),cr:nf(tjnPay(m))}),()=>{tjnSend(m.id);renderUI()},{k:'tjns_'+m.id});
    h+=B(th('tjn.no'),()=>{tjnDecline();renderUI()},{k:'tjnn'})}
  return h+'</div>'}
{const fa0=TAB.factions;TAB.factions=()=>fa0()+tjnHTML()}
