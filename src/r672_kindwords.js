// Round 672: kind words. Every fourth day, the warm-hearted crew (romantics, storytellers and cooks) who are in good spirits themselves say something kind to whoever they like who is having the worst time. It lifts them and they think better of the one who said it. A loner only half takes it in, a hothead brushes it off from someone they don't like, and the same person complimenting you again within a week sounds hollow.
const KWD_WARM=['romantic','storyteller','cook'];
function kwdUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function kwdDay(){if(!CAR)return'none';const d=CAR.day||0;if(d%4!==0)return'none';const L=bnkAll();const res=[];
  for(const g of L){if(!KWD_WARM.includes(g.quirk)||(g.mood||0)<=60)continue;
    const cands=L.filter(o=>o!==g&&(g.rel[o.id]||0)>=0).sort((x,y)=>(x.mood||0)-(y.mood||0));const o=cands[0];if(!o||(o.mood||0)>=60)continue;
    o.kwdL=o.kwdL||{};if(o.kwdL[g.id]!==undefined&&d-o.kwdL[g.id]<8){res.push({g,o,kind:'hollow'});continue}o.kwdL[g.id]=d;
    if(o.quirk==='hothead'&&(o.rel[g.id]||0)<0){res.push({g,o,kind:'brush'});continue}
    kwdUp(o,o.quirk==='loner'?1:2);o.rel[g.id]=clamp((o.rel[g.id]||0)+1,-100,100);CAR.kwdN=(CAR.kwdN||0)+1;res.push({g,o,kind:'kind'})}
  const k=res.find(r=>r.kind==='kind');if(k)radio('m:'+mercName(k.o),'kwd.thanks.'+(CAR.kwdN%3),{name:mercName(k.g)});
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.kwdD===CAR.day)return;if(CAR.kwdD!==undefined)kwdDay();CAR.kwdD=CAR.day}}
function kwdHTML(){if(!CAR||!CAR.kwdN)return'';return'<div class="stat">'+th('kwd.n',{count:CAR.kwdN})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+kwdHTML()}
