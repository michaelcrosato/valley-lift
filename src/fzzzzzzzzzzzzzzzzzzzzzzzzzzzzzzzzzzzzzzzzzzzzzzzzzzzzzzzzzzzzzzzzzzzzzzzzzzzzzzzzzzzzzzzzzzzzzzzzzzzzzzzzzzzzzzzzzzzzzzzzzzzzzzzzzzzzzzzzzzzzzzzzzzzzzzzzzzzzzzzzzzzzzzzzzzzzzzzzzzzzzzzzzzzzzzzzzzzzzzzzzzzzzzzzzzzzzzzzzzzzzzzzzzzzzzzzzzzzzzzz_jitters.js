// Round 663: first-job jitters. A new hire who hasn't flown a job yet gets more nervous every other day they wait. A veteran on the crew who doesn't dislike them talks them down instead, and they warm to the veteran for it. Hotheads and gamblers are too eager to be nervous. Once they finally get a job done they're over the moon and their friends are glad for them. You can take a nervous hire up for a practice flight to settle them.
function jtrLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function jtrUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function jtrInit(){if(!CAR||CAR.jtrOn)return;for(const m of CAR.crew||[])m.jtrOK=true;CAR.jtrOn=true}
function jtrNew(){return jtrLive().filter(m=>!m.jtrOK)}
function jtrPractice(){if(!CAR)return false;const m=jtrNew().filter(x=>!(x.jobs>0)).sort((a,b)=>(a.mood||0)-(b.mood||0))[0];if(!m)return false;if(!canPay(1)){toast(t('jtr.broke'),'bad');return false}CAR.cr-=1;jtrUp(m,2);return m}
function jtrDay(){if(!CAR)return'none';if(!CAR.jtrOn){jtrInit();return'none'}if((CAR.day||0)%2!==0)return'none';const L=jtrLive();const res=[];
  for(const m of jtrNew()){
    if((m.jobs||0)>0){m.jtrOK=true;jtrUp(m,3);for(const o of L)if(o!==m&&(o.rel[m.id]||0)>=20)jtrUp(o,1);(m.hist=m.hist||[]).push({d:CAR.day||0,k:'hist.jtr_first'});radio('m:'+mercName(m),'jtr.done',{});res.push({m,kind:'done'});continue}
    if(m.quirk==='hothead'||m.quirk==='gambler'){res.push({m,kind:'eager'});continue}
    const vet=L.find(o=>o!==m&&o.quirk==='veteran'&&(o.rel[m.id]||0)>=0);
    if(vet){m.rel[vet.id]=clamp((m.rel[vet.id]||0)+1,-100,100);res.push({m,kind:'calmed',vet})}else{jtrUp(m,-1);res.push({m,kind:'nervous'})}}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.jtrD===CAR.day)return;if(CAR.jtrD!==undefined)jtrDay();else jtrInit();CAR.jtrD=CAR.day}}
function jtrHTML(){if(!CAR)return'';const w=jtrNew().filter(m=>!(m.jobs>0)&&m.quirk!=='hothead'&&m.quirk!=='gambler');if(!w.length)return'';
  return'<div class="stat">'+th('jtr.wait',{count:w.length,name:mercName(w[0])})+' '+B(th('jtr.fly')+' '+t('ui.cr',{cr:nf(1)}),()=>{jtrPractice();renderUI()},{k:'jtrP'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+jtrHTML()}
