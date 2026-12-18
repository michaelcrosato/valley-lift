// Round 650: the lucky pilot. The crew keep count of how many jobs you've pulled off in a row. Every fifth success on the trot they decide you must be lucky and feel good about flying with you, a pious crewmate most of all. Lose a job after a run like that and the spell breaks: the crew are shaken, though a veteran has seen it all before. A failure without a streak behind it just resets the count.
function fthLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function fthUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function fthWin(){if(!CAR)return'none';CAR.fthS=(CAR.fthS||0)+1;if(CAR.fthS%5!==0)return'none';for(const m of fthLive())fthUp(m,m.quirk==='pious'?2:1);if(CAR.fthS===5)radio('ops','fth.lucky',{count:CAR.fthS});return'lucky'}
function fthLoss(){if(!CAR)return'none';const s=CAR.fthS||0;CAR.fthS=0;if(s<5)return'none';for(const m of fthLive())if(m.quirk!=='veteran')fthUp(m,-2);radio('ops','fth.broken',{count:s});return'shaken'}
{const c=complete;complete=function(m){const was=m&&m.stage;const r=c.apply(this,arguments);if(m&&was!=='done'&&CAR)fthWin();return r}}
{const f=fail;fail=function(m,why){const was=m&&m.stage;const r=f.apply(this,arguments);if(m&&was!=='done'&&CAR)fthLoss();return r}}
function fthHTML(){if(!CAR)return'';const s=CAR.fthS||0;if(s<2)return'';return'<div class="stat">'+th(s>=5?'fth.run.lucky':'fth.run',{count:s})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+fthHTML()}
