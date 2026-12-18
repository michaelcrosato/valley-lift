// Round 697: spoils. Ground teams that win a fight sometimes come home with something extra: a crate of radios, a cashbox, a stack of good boots. You decide what happens to it. Bank it for the outfit and the team grumbles, the greedy ones most. Split it and everyone is content. Let the team keep it and they love you for it. Leave it waiting five days and they quietly divide it among themselves.
const TSP_TYPES=['strike','hunt','convoy','extract','smuggle','escort'],TSP_CH=.4,TSP_DAYS=5;
function tspRoll(T,r){if(!CAR||!T||!TSP_TYPES.includes(T.type))return null;if((r===undefined?Math.random():r)>=TSP_CH)return null;
  const v=Math.max(50,Math.round((T.reward||0)*(.1+.15*Math.random())/50)*50);CAR.tsp=CAR.tsp||[];if(CAR.tsp.length>=4)CAR.tsp.shift();
  const S={id:(CAR.tspN=(CAR.tspN||0)+1),crew:T.crew.slice(),v,d:CAR.day||0,job:tTitle(T)};CAR.tsp.push(S);const L=crewById(T.crew[0]);
  radio(L?'m:'+mercName(L):'ops','tsp.found',{job:S.job,cr:nf(v)});return S}
function tspMood(S,base,greedy){for(const id of S.crew){const m=crewById(id);if(!m||m.st==='dead')continue;m.mood=clamp((m.mood||0)+(m.trait==='greedy'?greedy:base),0,100)}}
function tspDo(id,how){if(!CAR||!CAR.tsp)return false;const S=CAR.tsp.find(x=>x.id===id);if(!S)return false;CAR.tsp=CAR.tsp.filter(x=>x!==S);
  if(how==='bank'){money(S.v);tspMood(S,-1,-3)}else if(how==='share'){money(Math.round(S.v/2));tspMood(S,1,1)}
  else{tspMood(S,3,5);for(const mid of S.crew){const m=crewById(mid);if(m&&m.st!=='dead'){m.hist=m.hist||[];m.hist.push({d:CAR.day||0,k:'hist.tsp_kept',v:{job:S.job}})}}}return how}
function tspDay(){if(!CAR||!CAR.tsp||!CAR.tsp.length)return 0;let n=0;for(const S of CAR.tsp.slice())if((CAR.day||0)-S.d>=TSP_DAYS){CAR.tsp=CAR.tsp.filter(x=>x!==S);tspMood(S,1,1);n++;radio('ops','tsp.gone',{job:S.job})}return n}
{const tb0=teamBack;teamBack=function(T){const ms=T.crew.map(crewById).filter(Boolean),h0={};for(const m of ms)h0[m.id]=(m.hist||[]).length;const res=tb0.apply(this,arguments);
  let ok=false;for(const m of ms)for(const e of (m.hist||[]).slice(h0[m.id]))if(e.k==='hist.team_ok')ok=true;if(ok)tspRoll(T);return res}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tspD===CAR.day)return;if(CAR.tspD!==undefined)tspDay();CAR.tspD=CAR.day}}
function tspHTML(){if(!CAR||!CAR.tsp||!CAR.tsp.length)return'';return'<h3>'+th('tsp.title')+'</h3>'+CAR.tsp.map(S=>{const names=S.crew.map(crewById).filter(Boolean).map(mercName).join(', ');
  return'<div class="item"><p>'+th('tsp.line',{job:S.job,cr:nf(S.v),names})+'</p><div class="row">'+B(th('tsp.bank',{cr:nf(S.v)}),()=>{tspDo(S.id,'bank');renderUI()},{k:'tspb'+S.id})+
    B(th('tsp.share',{cr:nf(Math.round(S.v/2))}),()=>{tspDo(S.id,'share');renderUI()},{k:'tsps'+S.id})+B(th('tsp.keep'),()=>{tspDo(S.id,'keep');renderUI()},{k:'tspk'+S.id})+'</div></div>'}).join('')}
{const cr=TAB.crew;TAB.crew=()=>cr()+tspHTML()}
