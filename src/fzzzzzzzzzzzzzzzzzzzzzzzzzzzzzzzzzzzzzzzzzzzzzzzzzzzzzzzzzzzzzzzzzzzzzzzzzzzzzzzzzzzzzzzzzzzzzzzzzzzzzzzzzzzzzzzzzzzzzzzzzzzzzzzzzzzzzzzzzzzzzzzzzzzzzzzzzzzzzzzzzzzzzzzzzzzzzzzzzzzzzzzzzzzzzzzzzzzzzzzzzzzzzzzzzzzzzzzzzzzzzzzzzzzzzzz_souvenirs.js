// Round 654: souvenirs. Crew who come back from a job sometimes bring a keepsake from the site: a spent flare casing, a painted stone, a small town pennant. Romantics and storytellers pick things up most often, and finding one cheers them a little. With a display shelf in the mess the collection becomes something to show off, and every tenth souvenir on the shelf the whole crew stop to admire it.
function svnLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function svnUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function svnBuy(){if(!CAR||CAR.svnS)return false;if(!canPay(1)){toast(t('svn.broke'),'bad');return false}CAR.cr-=1;CAR.svnS=1;return true}
function svnDay(rolls){if(!CAR)return'none';const ok=svnLive();let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const res={found:[]};
  for(const m of ok){const j=m.jobs||0;if(m.svnJ===undefined){m.svnJ=j;continue}if(j<=m.svnJ)continue;m.svnJ=j;
    if(R()<((m.quirk==='romantic'||m.quirk==='storyteller')?.5:.3)){svnUp(m,1);CAR.svn=(CAR.svn||0)+1;res.found.push(m);
      if(CAR.svnS&&CAR.svn%10===0){for(const o of ok)svnUp(o,1);radio('ops','svn.shelf',{count:CAR.svn});res.admire=true}}}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.svnD===CAR.day)return;if(CAR.svnD!==undefined)svnDay();CAR.svnD=CAR.day}}
function svnHTML(){if(!CAR)return'';const n=CAR.svn||0;if(!n)return'';let h='<div class="stat">'+th(CAR.svnS?'svn.shelf.n':'svn.pile',{count:n});
  if(!CAR.svnS)h+=' '+B(th('svn.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{svnBuy();renderUI()},{k:'svnB'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+svnHTML()}
