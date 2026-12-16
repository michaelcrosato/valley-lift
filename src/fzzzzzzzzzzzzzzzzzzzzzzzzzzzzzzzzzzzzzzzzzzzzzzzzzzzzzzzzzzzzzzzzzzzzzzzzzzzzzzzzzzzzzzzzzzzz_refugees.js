// ---------------------------------------------------------------- refugees: people with nothing left wait at the market of a town under siege, and sometimes elsewhere
// they can barely pay, and a family of five fills the cabin, but flying them out earns the relief workers' trust and the crew's respect
const FY_ELSE=.1,FY_PAY=.25,FY_REP=4;
function fyNeed(s,roll){const S=typeof sbOf==='function'&&sbOf();if(S&&S.site===s.id)return true;return(roll===undefined?Math.random():roll)<FY_ELSE}
function fyFare(s){const f=makeFare(s);if(!f)return null;f.k='refugee';f.n=3+(Math.random()*4|0);f.pay=Math.max(50,Math.round(f.pay*FY_PAY/10)*10);f.wf=null;f.t+=200;return f}
{const fb=fareBoard;fareBoard=function(s){const b=fb(s);if(b&&!b.fy){b.fy=1;if(fyNeed(s)){const f=fyFare(s);if(f)b.list.push(f)}}return b}}
{const fd=fareDone;fareDone=function(f,s){fd(f,s);if(f.k!=='refugee')return;if(FAC.relief)addRep('relief',FY_REP,true);deed('mercy',2);moodAll(1);CAR.fyN=(CAR.fyN||0)+f.n;radio('pilot','pilot.fy_done',{place:siteName(s.id)})}}
// one of them asks for work: they have nothing to go back to, so they come cheap and wait on the hiring list
const FY_JOIN=.25;
function fyRecruit(f,roll){if(f.k!=='refugee')return null;if((roll===undefined?Math.random():roll)>=FY_JOIN)return null;const m=genMerc();m.fee=0;m.wage=Math.max(5,Math.round(m.wage*.7/5)*5);m.lvl=Math.max(1,m.lvl-1);m.hist=m.hist||[];m.hist.push({d:CAR.day,k:'hist.fy_fled'});m.fy=1;(CAR.cands=CAR.cands||[]).unshift(m);radio('pilot','pilot.fy_join',{name:mercName(m)});return m}
{const fd=fareDone;fareDone=function(f,s){fd(f,s);fyRecruit(f)}}
// where they end up: a town you hold grows more loyal but more crowded, anyone else's town thinks better of you
function fySettle(f,s){if(f.k!=='refugee'||!s)return;CAR.fyAt=CAR.fyAt||{};CAR.fyAt[s.id]=(CAR.fyAt[s.id]||0)+f.n;
  const T=s.own==='you'&&typeof tw==='function'?tw(s):null;if(T){T.loy=Math.min(100,T.loy+2);T.unrest=Math.min(100,T.unrest+(f.n>=5?3:1))}else if(s.own&&FAC[s.own])addRep(s.own,1,true)}
{const fd=fareDone;fareDone=function(f,s){fd(f,s);fySettle(f,s)}}
function fyHTML(){if(!CAR||!CAR.fyAt)return'';const ids=Object.keys(CAR.fyAt);if(!ids.length)return'';
  return'<div class="stat">'+th('fy.tab_h',{count:CAR.fyN||0})+'</div><div class="stat">'+ids.map(id=>chip(th('fy.tab_at',{place:siteName(id),count:CAR.fyAt[id]}),'#c98a5a')).join(' ')+'</div>'}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+fyHTML()}
// people leaving a besieged town know exactly where the guns are: taking them aboard marks every siege camp on the map
function fyCampMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.fyc);const J=sbOf();if(!J||!J.fyTip||J.sold)return;J.camps.forEach(c=>G.marks.push({x:c.x,z:c.z,k:'mark.fy_camp',fyc:1}))}
function fyTip(f){if(!f||f.k!=='refugee')return false;const J=sbOf();if(!J||J.site!==f.from||J.fyTip)return false;J.fyTip=1;fyCampMarks();radio('pilot','pilot.fy_tip',{count:J.camps.length});return true}
{const tf=takeFare;takeFare=function(s,id){const f=fareBoard(s).list.find(x=>x.id===id);const r=tf(s,id);if(r===''&&f)fyTip(f);return r}}
{const sm=sbMarks;sbMarks=function(){sm();fyCampMarks()}}
{const sc=sbClean;sbClean=function(){sc();if(G)G.marks=(G.marks||[]).filter(k=>!k.fyc)}}
// the besiegers want the town to starve, and every mouth you fly out is one less reason for it to open its gates
const FY_ANGER=2;
function fyAnger(f){if(!f||f.k!=='refugee'||!f.sbF||!FAC[f.sbF])return false;addRep(f.sbF,-FY_ANGER,true);CAR.fyMad=(CAR.fyMad||0)+1;if(CAR.fyMad===1||CAR.fyMad%3===0)radio('ops','ops.fy_anger',{fac:facName(f.sbF)});return true}
{const ff=fyFare;fyFare=function(s){const f=ff(s);const J=sbOf();if(f&&J&&J.site===s.id)f.sbF=J.f;return f}}
{const fd=fareDone;fareDone=function(f,s){fd(f,s);fyAnger(f)}}
// the people you flew out remember: land where they settled and, once a week, someone comes down to the pad with what they can spare
function fyGiftAt(s){if(!s||!CAR.fyAt||!CAR.fyAt[s.id])return 0;const D=CAR.fyG=CAR.fyG||{};if(D[s.id]!==undefined&&CAR.day-D[s.id]<7)return 0;D[s.id]=CAR.day;
  const n=CAR.fyAt[s.id];CAR.fyGN=(CAR.fyGN||0)+1;if(CAR.fyGN%2){const cr=Math.round((20+Math.min(n,20)*5)/10)*10;money(cr);radio('pilot','pilot.fy_gift_cash',{place:siteName(s.id),cr:nf(cr)});return cr}
  moodAll(2);radio('pilot','pilot.fy_gift_meal',{place:siteName(s.id)});return 1}
function fyGift(h){if(!h||!CAR||!landedOK(h))return 0;const s=towns().find(s=>dist2(s,h)<320);return s?fyGiftAt(s):0}
{const ur=updRout;updRout=function(dt){ur(dt);if(G&&CAR&&state==='play'&&HL&&HL.onGround)fyGift(HL)}}
// how the crew aboard takes it: the soft-hearted are moved, the loner hates the crush, and a cook hands round whatever's in the galley
const FY_KIND={pious:2,homesick:2,romantic:2,loner:-1};
function fyCrew(f,h){if(!f||f.k!=='refugee'||!h)return 0;const ms=(h.mercs||[]).filter(m=>m&&m.st!=='dead');let n=0,cook=null;
  for(const m of ms){const d=FY_KIND[m.quirk]||0;if(d){m.mood=clamp((m.mood||0)+d,0,100);n++}if(m.quirk==='cook')cook=m}
  if(cook){ms.forEach(m=>m.mood=clamp((m.mood||0)+1,0,100));radio('m:'+mercName(cook),'crew.fy_cook',{});n++}return n}
{const fd=fareDone;fareDone=function(f,s){fd(f,s);fyCrew(f,HL)}}
