// Round 651: storm nights in the barracks. When a storm is blowing over the valley the crew are stuck indoors. The homesick and the loners find it hard: alone they feel worse, but if they have a close friend the two of them sit it out together and grow closer. Hotheads hate being cooped up. A storyteller spins storm tales that cheer up everyone else. Storm lanterns for the barracks keep the nervous ones from feeling the dark so badly.
function stmLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function stmUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function stmBuy(){if(!CAR||CAR.stmL)return false;if(!canPay(1)){toast(t('stm.broke'),'bad');return false}CAR.cr-=1;CAR.stmL=1;return true}
function stmDay(storm){if(!CAR)return'none';if(storm===undefined)storm=typeof wevOn==='function'&&wevOn('storm');if(!storm)return'none';const ok=stmLive();if(ok.length<2)return'none';const res={huddle:[],alone:[]};
  for(const m of ok){if(m.quirk!=='homesick'&&m.quirk!=='loner')continue;let f=null,fv=39;for(const o of ok)if(o!==m&&(m.rel[o.id]||0)>fv){fv=m.rel[o.id];f=o}
    if(f){stmUp(m,1);stmUp(f,1);m.rel[f.id]=clamp((m.rel[f.id]||0)+2,-100,100);f.rel[m.id]=clamp((f.rel[m.id]||0)+2,-100,100);res.huddle.push([m,f])}
    else{res.alone.push(m);if(!CAR.stmL)stmUp(m,-1)}}
  for(const m of ok)if(m.quirk==='hothead')stmUp(m,-1);
  const tl=ok.find(m=>m.quirk==='storyteller');if(tl){for(const m of ok)if(m!==tl)stmUp(m,1);res.tale=tl}
  CAR.stmN=(CAR.stmN||0)+1;return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.stmD===CAR.day)return;if(CAR.stmD!==undefined)stmDay();CAR.stmD=CAR.day}}
function stmHTML(){if(!CAR)return'';if(!CAR.stmN&&!(typeof wevOn==='function'&&wevOn('storm')))return'';let h='<div class="stat">'+th('stm.count',{count:CAR.stmN||0});
  if(!CAR.stmL)h+=' '+B(th('stm.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{stmBuy();renderUI()},{k:'stmB'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+stmHTML()}
