// Round 673: riddle nights. Once a week a storyteller on the crew poses a riddle at supper. Sharp crewmates always crack it, others sometimes do. Anyone who solves it is pleased with themselves, and the first to call out the answer earns the teller's respect. A hothead who can't get it stews. If nobody gets it, the teller is unbearably smug. Three wins make someone the camp's riddle champion. Buy a riddle book and you can pose them yourself when there's no storyteller.
function rdlUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function rdlBook(){if(!CAR||CAR.rdlB)return false;if(!canPay(1)){toast(t('rdl.broke'),'bad');return false}CAR.cr-=1;CAR.rdlB=true;return true}
function rdlDay(rolls){if(!CAR)return'none';const d=CAR.day||0;if(d%7!==6)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const L=bnkAll().filter(m=>m.st==='ok');const teller=L.find(m=>m.quirk==='storyteller')||null;if(!teller&&!CAR.rdlB)return'none';
  const res={teller,solved:[],first:null};
  for(const m of L){if(m===teller)continue;if(m.trait==='sharp'||R()<.35){rdlUp(m,2);res.solved.push(m)}else if(m.quirk==='hothead')rdlUp(m,-1)}
  if(!res.solved.length){if(teller)rdlUp(teller,2);radio(teller?'m:'+mercName(teller):'ops','rdl.none',{});return res}
  const f=res.solved[Math.floor(R()*res.solved.length)%res.solved.length];res.first=f;f.rdlW=(f.rdlW||0)+1;
  if(teller)f.rel[teller.id]=clamp((f.rel[teller.id]||0)+1,-100,100),teller.rel[f.id]=clamp((teller.rel[f.id]||0)+1,-100,100);
  if(f.rdlW===3){f.hist=f.hist||[];f.hist.push({d,k:'hist.rdl_champ',v:{}});CAR.rdlC=f.id}
  radio('m:'+mercName(f),f.rdlW===3?'rdl.champ':'rdl.got',{});return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.rdlD===CAR.day)return;if(CAR.rdlD!==undefined)rdlDay();CAR.rdlD=CAR.day}}
function rdlHTML(){if(!CAR)return'';const L=bnkAll();const teller=L.some(m=>m.quirk==='storyteller');const top=L.filter(m=>m.rdlW).sort((a,b)=>b.rdlW-a.rdlW)[0];
  let h='';if(top)h+=th('rdl.top',{name:mercName(top),count:top.rdlW})+' ';if(!teller&&!CAR.rdlB)h+=th('rdl.need')+' '+B(th('rdl.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{rdlBook();renderUI()},{k:'rdlB'});
  return h?'<div class="stat">'+h+'</div>':''}
{const cr=TAB.crew;TAB.crew=()=>cr()+rdlHTML()}
