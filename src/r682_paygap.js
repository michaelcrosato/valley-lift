// Round 682: the pay gap. Crew talk about money. Once a week anyone who learns that a crewmate of the same rank or lower is paid at least a third more than they are feels hard done by and resents the better-paid one a little. The greedy take it hardest; the cheap-to-hire never think about it. You can raise someone's wage to match, which settles it for good.
function pgpUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function pgpPeer(m,L){if(m.trait==='cheap')return null;return L.filter(o=>o!==m&&(o.lvl||1)<=(m.lvl||1)&&(o.wage||0)>=(m.wage||0)*1.3).sort((a,b)=>(b.wage||0)-(a.wage||0))[0]||null}
function pgpDay(){if(!CAR)return'none';const d=CAR.day||0;if(d%7!==6)return'none';const L=bnkAll();const res=[];
  for(const m of L){const p=pgpPeer(m,L);if(!p)continue;pgpUp(m,m.trait==='greedy'?-2:-1);m.rel[p.id]=clamp((m.rel[p.id]||0)-1,-100,100);res.push({m,p})}
  return res}
function pgpMatch(m){if(!CAR||!m)return false;const p=pgpPeer(m,bnkAll());if(!p)return false;m.wage=p.wage;pgpUp(m,3);m.hist=m.hist||[];m.hist.push({d:CAR.day||0,k:'hist.pgp_match',v:{}});radio('m:'+mercName(m),'pgp.thanks',{});return true}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.pgpD===CAR.day)return;if(CAR.pgpD!==undefined)pgpDay();CAR.pgpD=CAR.day}}
function pgpHTML(){if(!CAR)return'';const L=bnkAll();const U=L.map(m=>[m,pgpPeer(m,L)]).filter(x=>x[1]);if(!U.length)return'';
  return'<div class="stat">'+th('pgp.warn',{count:U.length})+' '+U.slice(0,3).map(([m,p])=>B(th('pgp.match',{name:mercName(m),wage:nf(p.wage)}),()=>{pgpMatch(m);renderUI()},{k:'pgp'+m.id})).join(' ')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+pgpHTML()}
