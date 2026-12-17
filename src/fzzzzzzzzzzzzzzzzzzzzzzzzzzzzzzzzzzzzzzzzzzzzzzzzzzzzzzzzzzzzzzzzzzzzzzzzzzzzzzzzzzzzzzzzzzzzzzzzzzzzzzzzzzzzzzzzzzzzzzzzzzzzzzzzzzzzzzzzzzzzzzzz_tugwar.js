// Round 561: tug of war, old hands against new hires. Outside winter, every couple of weeks the crew split by how long they've served and haul on a rope over the mud. Tough crew pull hardest. When the new hires win, the old hands start treating them as their own.
function towLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function towSince(m){const h=(m.hist||[]).find(x=>x.k==='hist.hired');return h?h.d:0}
function towPull(m){return m.trait==='tough'?3:(m.quirk==='hothead'?2:1)}
function towReady(){return!!CAR&&seasonOf()!=='winter'&&towLive().length>=4&&(CAR.towLast===undefined||(CAR.day||0)-CAR.towLast>=15)}
function towTeams(){const L=towLive().slice().sort((a,b)=>towSince(a)-towSince(b)||String(a.id).localeCompare(String(b.id)));let judge=null;if(L.length%2)judge=L.pop();const h=L.length/2;return{old:L.slice(0,h),neu:L.slice(h),judge}}
function towGo(roll){if(!towReady())return'none';CAR.towLast=CAR.day||0;const T=towTeams();const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  const so=T.old.reduce((s,m)=>s+towPull(m),0),sn=T.neu.reduce((s,m)=>s+towPull(m),0);const neuWins=(roll==null?Math.random():roll)<sn/(so+sn);
  const W=neuWins?T.neu:T.old;for(const m of towLive())up(m,1);for(const m of W)up(m,2);if(T.judge)up(T.judge,1);
  if(neuWins){for(const m of T.neu){up(m,1);m.loy=(m.loy||0)+1}for(const m of T.old)if(m.quirk==='veteran')up(m,1);radio('pilot','pilot.tow_new',{});return'new'}
  radio('pilot','pilot.tow_old',{});return'old'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.towD===CAR.day)return;if(CAR.towD!==undefined&&towReady())towGo();CAR.towD=CAR.day}}
function towHTML(){if(!CAR||towLive().length<4)return'';const r=CAR.towLast===undefined?'':' '+th('tow.last',{days:nf(Math.max(0,(CAR.day||0)-CAR.towLast))});return'<div class="stat">'+th('tow.title')+r+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+towHTML()}
// Round 562: the pilot can anchor one side at the back of the rope, which adds real weight to the pull. Anchoring the new hires shows faith in them, and if they win with you, they remember it. The old rope sometimes snaps, dropping everyone in the mud, and nobody can stop laughing.
function towAnchor(side){if(!CAR||!towReady())return false;CAR.towSide=side==='old'?'old':'new';return true}
{const og=towGo;towGo=function(roll,snap){if(!towReady())return'none';const L=towLive();const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};const side=CAR.towSide;delete CAR.towSide;
  if((snap==null?Math.random():snap)<.1){CAR.towLast=CAR.day||0;for(const m of L)up(m,2);radio('pilot','pilot.tow_snap',{});return'snap'}
  if(!side)return og(roll);const T=towTeams();const so=T.old.reduce((s,m)=>s+towPull(m),0)+(side==='old'?2:0),sn=T.neu.reduce((s,m)=>s+towPull(m),0)+(side==='new'?2:0);
  const x=roll==null?Math.random():roll;/* map the weighted odds onto the base odds so the base picks the same winner */
  const bo=T.neu.reduce((s,m)=>s+towPull(m),0)/(so-(side==='old'?2:0)+T.neu.reduce((s,m)=>s+towPull(m),0));const neuWins=x<sn/(so+sn);
  const r=og(neuWins?Math.min(bo,.999)*0.5:Math.min(.999,bo+(1-bo)*.5));
  if(side==='new'&&r==='new')for(const m of T.neu)m.loy=(m.loy||0)+1;if(side==='old'&&r==='old')for(const m of T.old)up(m,1);return r}}
{const oh=towHTML;towHTML=function(){let s=oh();if(!towReady()||CAR.towSide)return s;
  return s+'<div class="stat">'+th('tow.anchor')+' '+B(th('tow.a_old'),()=>{towAnchor('old');renderUI()},{k:'towao'})+' '+B(th('tow.a_new'),()=>{towAnchor('new');renderUI()},{k:'towan'})+'</div>'}}
