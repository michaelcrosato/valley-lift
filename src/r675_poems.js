// Round 675: camp poets. Every tenth day a romantic or storyteller with a quiet moment writes a poem about the crewmate they're fondest of. The subject is touched by it, though a hothead pretends not to be. Sometimes a joker gets hold of it and reads it out in a silly voice, which stings. After five poems you can have them bound into a little book, which makes the poet's year and lifts the whole camp.
const PEM_POETS=['romantic','storyteller'];
function pemUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function pemDay(rolls){if(!CAR)return'none';const d=CAR.day||0;if(d%10!==5)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const L=bnkAll().filter(m=>m.st==='ok');const res=[];
  for(const p of L){if(!PEM_POETS.includes(p.quirk))continue;const sub=L.filter(o=>o!==p&&(p.rel[o.id]||0)>=30).sort((x,y)=>(p.rel[y.id]||0)-(p.rel[x.id]||0))[0];if(!sub)continue;
    p.pemN=(p.pemN||0)+1;const joker=L.find(o=>o!==p&&o!==sub&&o.quirk==='joker');
    if(joker&&R()<.3){pemUp(p,-2);p.rel[joker.id]=clamp((p.rel[joker.id]||0)-2,-100,100);res.push({p,sub,kind:'mocked',joker});radio('m:'+mercName(p),'pem.mock',{name:mercName(joker)});continue}
    pemUp(sub,sub.quirk==='hothead'?1:3);sub.rel[p.id]=clamp((sub.rel[p.id]||0)+2,-100,100);res.push({p,sub,kind:'read'});radio('m:'+mercName(sub),'pem.touched',{name:mercName(p)})}
  return res.length?res:'none'}
function pemPoet(){return bnkAll().filter(m=>(m.pemN||0)>=5&&!m.pemB).sort((a,b)=>b.pemN-a.pemN)[0]||null}
function pemBind(){const p=pemPoet();if(!p)return false;if(!canPay(2)){toast(t('pem.broke'),'bad');return false}CAR.cr-=2;p.pemB=true;pemUp(p,5);for(const m of bnkAll())if(m!==p)pemUp(m,1);
  p.hist=p.hist||[];p.hist.push({d:CAR.day||0,k:'hist.pem_book',v:{}});radio('m:'+mercName(p),'pem.book',{});return true}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.pemD===CAR.day)return;if(CAR.pemD!==undefined)pemDay();CAR.pemD=CAR.day}}
function pemHTML(){if(!CAR)return'';const p=pemPoet();if(!p)return'';return'<div class="stat">'+th('pem.ready',{name:mercName(p),count:p.pemN})+' '+B(th('pem.bind')+' '+t('ui.cr',{cr:nf(2)}),()=>{pemBind();renderUI()},{k:'pemB'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+pemHTML()}
