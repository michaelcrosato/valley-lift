// Round 723: old scores. Some hires carry a quarrel with one faction from before they met you: the faction burned their village, jailed a friend, cheated them of pay, or took their land. Flying for that faction sours them, flying for its enemies cheers them, and watching it lose a town lifts them right up. You can sit down and talk it through with them; a pious soul may let it go, a hothead almost never.
const TOS_CH=.3,TOS_WHY=['burn','jail','pay','land'],TOS_GAP=10;
function tosLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function tosGive(m,r,f,why){if(!m||m.tosF!==undefined)return m&&m.tosF||null;if((r===undefined?Math.random():r)>=TOS_CH){m.tosF=null;return null}
  const F=FACS.filter(g=>FAC[g]);m.tosF=f&&F.includes(f)?f:pick(F);m.tosW=why||pick(TOS_WHY);return m.tosF}
function tosMood(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function tosJob(client){let sour=0,glad=0;for(const m of tosLive()){if(!m.tosF||m.away)continue;
    if(m.tosF===client){tosMood(m,-8);if(!sour++)radio('m:'+mercName(m),'tos.sour',{fac:facName(client)})}
    else if(client&&FACS.includes(client)&&rel(client,m.tosF)<=-.4){tosMood(m,4);glad++}}return{sour,glad}}
function tosLost(f){let n=0;for(const m of tosLive()){if(m.tosF!==f)continue;tosMood(m,12);if(!n++)radio('m:'+mercName(m),'tos.glad',{fac:facName(f)})}return n}
function tosTalk(id,r){const m=crewById(id);if(!m||!m.tosF)return-1;const d=CAR.day||0;if(m.tosT!==undefined&&d-m.tosT<TOS_GAP)return-1;m.tosT=d;
  const ch=m.quirk==='pious'?.5:m.quirk==='hothead'?.05:.2;if((r===undefined?Math.random():r)<ch){const f=m.tosF;m.tosF=null;tosMood(m,6);radio('m:'+mercName(m),'tos.free',{fac:facName(f)});return 1}
  tosMood(m,-3);return 0}
{const g0=genMerc;genMerc=function(){const m=g0.apply(this,arguments);if(m&&CAR)tosGive(m);return m}}
{const c0=complete;complete=function(m){const was=m&&m.stage;const r=c0.apply(this,arguments);if(m&&was!=='done'&&m.stage==='done')tosJob(m.client);return r}}
{const so0=setOwner;setOwner=function(s,f,why){const id=s&&s.id||s,was=SITE[id]&&SITE[id].own;const r=so0.apply(this,arguments);const now=SITE[id]&&SITE[id].own;if(was&&now!==was&&FACS.includes(was))tosLost(was);return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tosD===CAR.day)return;if(CAR.tosD===undefined)for(const m of CAR.crew||[])tosGive(m);CAR.tosD=CAR.day}}
function tosHTML(){const L=tosLive().filter(m=>m.tosF);if(!L.length)return'';const d=CAR.day||0;let h='<h3>'+th('tos.title')+'</h3>';
  for(const m of L){const ok=m.tosT===undefined||d-m.tosT>=TOS_GAP;h+='<div class="item"><p>'+th('tos.line',{name:mercName(m),fac:facName(m.tosF),why:th('tos.w_'+m.tosW)})+'</p><div class="row">'+
    B(th('tos.talk'),()=>{tosTalk(m.id);renderUI()},{k:'tos'+m.id,off:!ok})+'</div></div>'}return h}
{const cr=TAB.crew;TAB.crew=()=>cr()+tosHTML()}
