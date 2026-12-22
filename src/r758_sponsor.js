// Round 758: sponsors. A trading house tied to a faction that likes you may offer to sponsor the outfit: its colours on your helicopter, and a daily payment for thirty days. In the towns its faction holds, people know the colours and trade a little more kindly; in towns held by that faction's enemies, they trade a little less kindly. If you fall out with the house's faction, the house drops you. You can also end the deal yourself by paying back five days' money. When the term runs out, the house may come back with another offer later.
const TSN_REP=30,TSN_KEEP=10,TSN_P=.06,TSN_GAP=20,TSN_OPEN=4,TSN_DAYS=30,TSN_BASE=60,TSN_PER=15,TSN_QUIT=5,TSN_FRIEND=.98,TSN_FOE=1.03;
function tsnOf(){return CAR&&CAR.tsn||null}
function tsnOn(){const r=tsnOf();return!!(r&&r.on)}
function tsnRate(){return TSN_BASE+TSN_PER*Math.max(1,CAR&&CAR.pilot&&CAR.pilot.lvl||1)}
function tsnRepOf(f){const F=CAR&&CAR.fac&&CAR.fac[f];return F&&FAC[f]?F.rep:-100}
function tsnOffer(f,name){if(!CAR||tsnOf()||tsnRepOf(f)<TSN_REP)return null;if(CAR.tsnL!==undefined&&(CAR.day||0)-CAR.tsnL<TSN_GAP)return null;
  const r={f,name:name||pick(NAMES2),rate:tsnRate(),until:(CAR.day||0)+TSN_OPEN};CAR.tsn=r;CAR.tsnL=CAR.day||0;radio('ops','tsn.offer',{house:r.name,fac:facName(f),cr:nf(r.rate),days:TSN_DAYS});return r}
function tsnAccept(){const r=tsnOf();if(!r||r.on||tsnRepOf(r.f)<TSN_KEEP)return false;r.on=true;r.start=CAR.day||0;r.until=r.start+TSN_DAYS;r.paid=0;radio('ops','tsn.signed',{house:r.name});return true}
function tsnDecline(){const r=tsnOf();if(!r||r.on)return false;delete CAR.tsn;return true}
function tsnQuitCost(){const r=tsnOf();return r&&r.on?r.rate*TSN_QUIT:0}
function tsnQuit(){const r=tsnOf();if(!r||!r.on||!canPay(tsnQuitCost()))return false;money(-tsnQuitCost());delete CAR.tsn;CAR.tsnL=CAR.day||0;radio('ops','tsn.quit',{house:r.name});return true}
function tsnEnd(why){const r=tsnOf();if(!r)return false;delete CAR.tsn;CAR.tsnL=CAR.day||0;radio('ops','tsn.'+why,{house:r.name,fac:FAC[r.f]?facName(r.f):''});return true}
function tsnDay(roll){if(!CAR)return 0;const d=CAR.day||0,r=tsnOf();
  if(r&&!r.on){if(d>r.until||tsnRepOf(r.f)<TSN_KEEP)delete CAR.tsn;return 0}
  if(r&&r.on){if(tsnRepOf(r.f)<TSN_KEEP){tsnEnd('dropped');return 0}money(r.rate);r.paid+=r.rate;if(d>=r.until)tsnEnd('done');return r.rate}
  const fs=FACS.filter(f=>tsnRepOf(f)>=TSN_REP);if(fs.length&&(roll===undefined?Math.random():roll)<TSN_P)tsnOffer(pick(fs));return 0}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tsnD===CAR.day)return;if(CAR.tsnD!==undefined)tsnDay();CAR.tsnD=CAR.day}}
function tsnK(s){if(!tsnOn()||!s||!s.own||s.own==='you')return 1;const f=tsnOf().f;if(s.own===f)return TSN_FRIEND;if(FAC[s.own]&&rel(s.own,f)<=-.4)return TSN_FOE;return 1}
{const sk0=standK;standK=function(s){return sk0.apply(this,arguments)*tsnK(s)}}
function tsnHTML(){const r=tsnOf();if(!r||!FAC[r.f])return'';const d=CAR.day||0;
  let h='<h3>'+th('tsn.title')+'</h3><div class="item"><p class="small">'+th('tsn.line',{days:TSN_DAYS,n:TSN_QUIT})+'</p>';
  if(!r.on)return h+'<p>'+th('tsn.row',{house:r.name,fac:facName(r.f),cr:nf(r.rate),days:Math.max(0,r.until-d)})+'</p>'+
    B(th('tsn.accept'),()=>{tsnAccept();renderUI()},{k:'tsna'})+B(th('tsn.decline'),()=>{tsnDecline();renderUI()},{k:'tsnd'})+'</div>';
  return h+'<p>'+th('tsn.active',{house:r.name,fac:facName(r.f),cr:nf(r.rate),days:Math.max(0,r.until-d),paid:nf(r.paid||0)})+'</p>'+
    B(th('tsn.quit_b',{cr:nf(tsnQuitCost())}),()=>{tsnQuit();renderUI()},{k:'tsnq',off:!canPay(tsnQuitCost())})+'</div>'}
{const fa0=TAB.factions;TAB.factions=()=>fa0()+tsnHTML()}
