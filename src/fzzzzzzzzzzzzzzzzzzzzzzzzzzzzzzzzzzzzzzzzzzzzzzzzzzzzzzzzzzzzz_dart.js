// ---------------------------------------------------------------- the dart pod: every pull of the trigger throws a fan of small rockets. Poor against armour, cruel against a crowd in the open
const DART_SPREAD=.07;
function dartFan(s,n){const out=[];for(let i=1;i<n;i++){const d=[s.d[0]+rnd(-DART_SPREAD,DART_SPREAD),s.d[1]+rnd(-DART_SPREAD,DART_SPREAD)*.6,s.d[2]+rnd(-DART_SPREAD,DART_SPREAD)],l=Math.hypot(d[0],d[1],d[2])||1;out.push(Object.assign({},s,{d:[d[0]/l,d[1]/l,d[2]/l],tgt:null,guided:false,t:0}))}return out}
{const fr=fireRocket;fireRocket=function(h){const n0=G?G.shots.length:0;const r=fr.apply(this,arguments);const W=h&&h.S&&h.S.pod;if(W&&W.fan>1&&G.shots.length===n0+1){const s=G.shots[n0];if(s&&s.k==='r')for(const q of dartFan(s,(W.fan|0)+(h.S.fx&&h.S.fx.swarm?3:0)))G.shots.push(q)}return r}}
// the Iron Collar cowling: the engine and tail rotor all but shrug off hits
{const vs=vstats;vstats=function(g){const S=vs(g);if(S.fx&&S.fx.iron)S.sys=.8;return S}}
