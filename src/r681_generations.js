// Round 681: the generation gap. The crew spans young hires in their twenties and old hands past forty-five. Every ninth day an old veteran or storyteller holds forth about how things were done in their day: a young crewmate who likes them enjoys it, a young hothead or joker rolls their eyes, and a homesick youngster is reminded of family. Young jokers tease the old hands, which stings unless they're close. And when an old hand and a youngster become real friends, they look out for each other from then on.
const GGP_OLD=45,GGP_YOUNG=28;
function ggpUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function ggpRel(a,b,n){a.rel[b.id]=clamp((a.rel[b.id]||0)+n,-100,100)}
function ggpOld(m){return(m.age||30)>=GGP_OLD}function ggpYoung(m){return(m.age||30)<=GGP_YOUNG}
function ggpDay(){if(!CAR)return'none';const d=CAR.day||0;if(d%9!==4)return'none';const L=bnkAll().filter(m=>m.st==='ok');const O=L.filter(ggpOld),Y=L.filter(ggpYoung);if(!O.length||!Y.length)return'none';
  const res={story:0,tease:0,bond:0};
  for(const o of O){if(o.quirk!=='veteran'&&o.quirk!=='storyteller')continue;res.story++;
    for(const y of Y){if(y.quirk==='homesick'||(y.rel[o.id]||0)>=30)ggpUp(y,1);else if(y.quirk==='hothead'||y.quirk==='joker')ggpUp(y,-1)}}
  for(const y of Y){if(y.quirk!=='joker')continue;const o=O.find(x=>x.quirk!=='joker');if(!o)continue;res.tease++;if((o.rel[y.id]||0)>=40)continue;ggpUp(o,-1);ggpRel(o,y,-1)}
  for(const o of O)for(const y of Y){if((o.rel[y.id]||0)<40||(y.rel[o.id]||0)<40)continue;o.ggpB=o.ggpB||{};if(o.ggpB[y.id])continue;o.ggpB[y.id]=d;
    ggpUp(o,2);ggpUp(y,2);for(const [a,b] of [[o,y],[y,o]]){a.hist=a.hist||[];a.hist.push({d,k:'hist.ggp_bond',v:{name:mercName(b)}})}res.bond++;radio('m:'+mercName(o),'ggp.bond',{name:mercName(y)})}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.ggpD===CAR.day)return;if(CAR.ggpD!==undefined)ggpDay();CAR.ggpD=CAR.day}}
function ggpHTML(){if(!CAR)return'';const L=bnkAll();const o=L.filter(ggpOld).length,y=L.filter(ggpYoung).length;if(!o||!y)return'';return'<div class="stat">'+th('ggp.mix',{old:o,young:y})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+ggpHTML()}
