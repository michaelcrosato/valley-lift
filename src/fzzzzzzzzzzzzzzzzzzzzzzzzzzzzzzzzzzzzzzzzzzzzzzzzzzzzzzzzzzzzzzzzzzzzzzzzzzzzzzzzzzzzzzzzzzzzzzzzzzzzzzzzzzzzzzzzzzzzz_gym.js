// Pull-up bar: a length of pipe bolted between two hangar posts. The keen ones queue for it; ten sessions in, they're fit.
const GYM_COST=8,GYM_EVERY=3,GYM_FIT=10;
function gymLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function gymKeen(m){return m.trait==='swift'||m.trait==='tough'||m.quirk==='veteran'}
function gymBuild(){if(!CAR)return'none';if(CAR.gym)return'have';if((CAR.cr||0)<GYM_COST)return'cash';CAR.cr-=GYM_COST;CAR.gym=true;radio('pilot','pilot.gym_build',{});saveCareer&&saveCareer();return''}
function gymDaily(){if(!CAR||!CAR.gym)return 0;if((CAR.day||0)%GYM_EVERY!==0)return 0;let n=0;
  for(const m of gymLive()){if(!gymKeen(m)||(typeof clSick==='function'&&clSick(m)))continue;m.mood=clamp((m.mood||0)+1,0,100);m.gymN=(m.gymN||0)+1;n++;
    if(m.gymN===GYM_FIT){m.fit=true;radio('m:'+mercName(m),'crew.gym_fit',{})}}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.gymD===CAR.day)return;if(CAR.gymD!==undefined)gymDaily();CAR.gymD=CAR.day}}
{const ko=kckOdds;kckOdds=function(live){const f=(live||[]).filter(m=>m&&m.fit).length;return clamp(ko(live)+.025*f,.1,.85)}}
function gymHTML(){if(!CAR||!gymLive().length)return'';let h='<div class="stat">'+th('gym.title')+' ';
  if(CAR.gym){const F=gymLive().filter(m=>m.fit);h+=chip(t('gym.fit',{count:F.length}),'#8b9')}
  else h+=B(th('gym.build',{cost:nf(GYM_COST)+' '+t('ui.cr')}),()=>{const e=gymBuild();if(e==='cash')toast(t('gym.err_cash'),'bad');renderUI()},{k:'gymb'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+gymHTML()}
