// Round 612: tabletop game night. Once a week a game master (a storyteller first, then a sharp crew member, then a joker) runs a story game around the table with dice and a rulebook. Every crew member except a loner joins in, and a long campaign builds up week after week. A hothead player sometimes storms off over a bad roll. When a campaign reaches its end after eight sessions, everyone who played celebrates, and the game master starts a new one.
function ttgLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function ttgBuy(){if(!CAR||CAR.ttg)return false;if(!canPay(2)){toast(t('ttg.broke'),'bad');return false}CAR.cr-=2;CAR.ttg={s:0,done:0,n:0};return true}
function ttgGM(){const ok=ttgLive().filter(m=>m.st==='ok');return ok.find(m=>m.quirk==='storyteller')||ok.find(m=>m.trait==='sharp')||ok.find(m=>m.quirk==='joker')||null}
function ttgDay(rolls){const T=CAR&&CAR.ttg;if(!T)return'none';const d=CAR.day||0;if(T.last!==undefined&&d-T.last<7)return'none';const gm=ttgGM();if(!gm)return'none';
  const pl=ttgLive().filter(m=>m!==gm&&m.st==='ok'&&m.quirk!=='loner');if(pl.length<2)return'none';T.last=d;let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const stay=[];let off=null;for(const p of pl){if(p.quirk==='hothead'&&!off&&R()<.15){off=p;p.mood=clamp((p.mood||0)-2,0,100);continue}p.mood=clamp((p.mood||0)+2,0,100);stay.push(p)}
  gm.mood=clamp((gm.mood||0)+1,0,100);bond([gm,...stay],2);T.s++;T.n++;
  if(T.s>=8){T.s=0;T.done++;for(const m of [gm,...stay]){m.mood=clamp((m.mood||0)+5,0,100);m.hist&&m.hist.push({d,k:'hist.ttg_campaign'})}radio('m:'+mercName(gm),'ttg.finale',{});return'finale'}
  if(off){radio('m:'+mercName(off),'ttg.stormed',{});return'stormed'}return'played'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.ttgD===CAR.day)return;if(CAR.ttgD!==undefined)ttgDay();CAR.ttgD=CAR.day}}
function ttgHTML(){if(!CAR||ttgLive().length<3)return'';const T=CAR.ttg;
  if(!T)return'<div class="stat">'+th('ttg.title')+' '+B(th('ttg.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{ttgBuy();renderUI()},{k:'ttgbuy'})+'</div>';
  const gm=ttgGM();return'<div class="stat">'+th('ttg.prog',{count:T.s})+' '+th('ttg.done',{count:T.done})+' '+(gm?th('ttg.gm',{name:mercName(gm)}):th('ttg.nogm'))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+ttgHTML()}
