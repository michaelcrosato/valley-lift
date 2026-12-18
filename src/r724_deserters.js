// Round 724: deserters. When a faction is losing its war, some of its soldiers walk away from it, and now and then one finds you. You can take them on: they come with no hiring fee and a lower wage, but while they fly with you their old faction may find out, and it holds that against you. You can fly them out of the valley for the little money they have, which they may be seen doing. Or you can hand them back for a reward, which the faction likes and your crew does not.
const TDS_CH=.04,TDS_OPEN=3,TDS_WATCH=30,TDS_SEEN=.2,TDS_OUT=120,TDS_OUTSEEN=.3,TDS_BOUNTY=100;
function tdsOf(){return CAR&&CAR.tds||null}
function tdsPickF(){const F=FACS.filter(f=>CAR.fac[f]&&towns().some(s=>s.own===f));if(!F.length)return null;F.sort((a,b)=>(CAR.fac[a].str||50)-(CAR.fac[b].str||50));return F[0]}
function tdsOffer(f,r){if(!CAR||CAR.tds)return null;if((r===undefined?Math.random():r)>=TDS_CH)return null;f=f||tdsPickF();if(!f||!FACS.includes(f))return null;
  const m=genMerc();m.fee=0;m.wage=Math.round(m.wage*.7/5)*5;m.tdsF=f;CAR.tds={f,made:CAR.day||0,m};radio('ops','tds.offer',{fac:facName(f),name:mercName(m)});return CAR.tds}
function tdsHire(){const O=tdsOf();if(!O)return'none';if(CAR.crew.length>=crewCap())return'full';const m=O.m;CAR.tds=null;m.tdsD=CAR.day||0;m.tdsW=CAR.day||0;
  m.hist.push({d:CAR.day||0,k:'hist.tds_joined',v:{fac:facName(O.f)}});CAR.crew.push(m);radio('m:'+mercName(m),'tds.hired',{fac:facName(O.f)});return''}
function tdsOut(r){const O=tdsOf();if(!O)return false;CAR.tds=null;money(TDS_OUT);let seen=false;if((r===undefined?Math.random():r)<TDS_OUTSEEN){addRep(O.f,-2);seen=true}
  radio('ops',seen?'tds.out_seen':'tds.out',{name:mercName(O.m),fac:facName(O.f),cr:TDS_OUT});return seen?2:1}
function tdsHand(){const O=tdsOf();if(!O)return false;CAR.tds=null;money(TDS_BOUNTY);addRep(O.f,4);for(const m of CAR.crew)if(m.st==='ok')m.mood=clamp((m.mood||0)-(m.quirk==='pious'?5:2),0,100);
  radio('ops','tds.hand',{name:mercName(O.m),fac:facName(O.f),cr:TDS_BOUNTY});return true}
function tdsRefuse(){if(!tdsOf())return false;CAR.tds=null;return true}
function tdsDay(r){if(!CAR)return 0;const d=CAR.day||0;let n=0;const O=tdsOf();if(O&&d-O.made>=TDS_OPEN)CAR.tds=null;
  for(const m of CAR.crew){if(!m.tdsF)continue;if(d-m.tdsD>=TDS_WATCH){delete m.tdsF;continue}if(m.st!=='ok'||d-m.tdsW<7)continue;m.tdsW=d;
    if((r===undefined?Math.random():r)<TDS_SEEN){addRep(m.tdsF,-5);radio('fac:'+m.tdsF,'tds.found',{fac:facName(m.tdsF),name:mercName(m)});n++}}
  if(!CAR.tds)tdsOffer(undefined,r);return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tdsD===CAR.day)return;if(CAR.tdsD!==undefined)tdsDay();CAR.tdsD=CAR.day}}
function tdsHTML(){if(!CAR)return'';const O=tdsOf(),L=CAR.crew.filter(m=>m.tdsF);if(!O&&!L.length)return'';const d=CAR.day||0;let h='<h3>'+th('tds.title')+'</h3>';
  if(O){const m=O.m;h+='<div class="item"><p>'+th('tds.card',{name:mercName(m),role:t('role.'+m.role),fac:facName(O.f),cr:nf(m.wage),days:Math.max(0,O.made+TDS_OPEN-d)})+'</p><div class="row">'+
    B(th('tds.b_hire'),()=>{tdsHire();renderUI()},{k:'tdsh',off:CAR.crew.length>=crewCap()})+B(th('tds.b_out',{cr:TDS_OUT}),()=>{tdsOut();renderUI()},{k:'tdso'})+
    B(th('tds.b_hand',{cr:TDS_BOUNTY}),()=>{tdsHand();renderUI()},{k:'tdsg'})+B(th('tds.b_no'),()=>{tdsRefuse();renderUI()},{k:'tdsn'})+'</div></div>'}
  for(const m of L)h+='<p class="small">'+th('tds.watch',{name:mercName(m),fac:facName(m.tdsF),days:Math.max(0,m.tdsD+TDS_WATCH-d)})+'</p>';return h}
{const cr=TAB.crew;TAB.crew=()=>cr()+tdsHTML()}
