// Round 565: camp nicknames. The crew already name people for what they do in the field; now they name them for camp life too. The arm-wrestling champ, the kite flier, the harmonica player, and the one who keeps jumping at ghost stories. Most wear the name proudly. A name like that last one stings, and the pilot can ask the crew to drop it, which the jokers think is no fun at all.
NK_RULES.push(['crate',m=>(m.arwW||0)>=3],['kite',m=>(m.kteWins||0)>=3],['bard',m=>!!CAR&&CAR.hrmId===m.id&&(CAR.hrmSkill||0)>=5],['jumpy',m=>(m.ghsScared||0)>=2&&m.nkNo!=='jumpy']);
const NCK_CAMP={crate:1,kite:1,bard:1,jumpy:-1};
{const nc=nkCheck;nkCheck=function(m){const r=nc(m);if(r&&NCK_CAMP[r]!==undefined)nckReact(m,r);return r}}
function nckReact(m,k){const up=(x,n)=>{x.mood=clamp((x.mood||0)+n,0,100)};if(NCK_CAMP[k]>0){up(m,m.quirk==='joker'?3:2);return'proud'}
  up(m,m.quirk==='joker'?1:(m.quirk==='hothead'?-2:-1));return'stung'}
function nckDrop(m){if(!m||m.nk!=='jumpy')return false;m.nk=null;m.nkNo='jumpy';m.loy=(m.loy||0)+1;m.mood=clamp((m.mood||0)+1,0,100);
  for(const x of(CAR.crew||[]))if(x!==m&&x.st!=='dead'&&x.quirk==='joker')x.mood=clamp((x.mood||0)-1,0,100);radio('m:'+mercName(m),'nck.dropped',{});return true}
function nckHTML(){if(!CAR)return'';const j=(CAR.crew||[]).filter(m=>m.st!=='dead'&&m.nk==='jumpy');if(!j.length)return'';
  return j.map(m=>'<div class="stat">'+th('nck.jumpy_is',{name:mercName(m)})+' '+B(th('nck.drop'),()=>{nckDrop(m);renderUI()},{k:'nckdrop'})+'</div>').join('')}
{const cr=TAB.crew;TAB.crew=()=>cr()+nckHTML()}
