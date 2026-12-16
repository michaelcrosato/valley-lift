// ---------------------------------------------------------------- refugees: people with nothing left wait at the market of a town under siege, and sometimes elsewhere
// they can barely pay, and a family of five fills the cabin, but flying them out earns the relief workers' trust and the crew's respect
const FY_ELSE=.1,FY_PAY=.25,FY_REP=4;
function fyNeed(s,roll){const S=typeof sbOf==='function'&&sbOf();if(S&&S.site===s.id)return true;return(roll===undefined?Math.random():roll)<FY_ELSE}
function fyFare(s){const f=makeFare(s);if(!f)return null;f.k='refugee';f.n=3+(Math.random()*4|0);f.pay=Math.max(50,Math.round(f.pay*FY_PAY/10)*10);f.wf=null;f.t+=200;return f}
{const fb=fareBoard;fareBoard=function(s){const b=fb(s);if(b&&!b.fy){b.fy=1;if(fyNeed(s)){const f=fyFare(s);if(f)b.list.push(f)}}return b}}
{const fd=fareDone;fareDone=function(f,s){fd(f,s);if(f.k!=='refugee')return;if(FAC.relief)addRep('relief',FY_REP,true);deed('mercy',2);moodAll(1);CAR.fyN=(CAR.fyN||0)+f.n;radio('pilot','pilot.fy_done',{place:siteName(s.id)})}}
