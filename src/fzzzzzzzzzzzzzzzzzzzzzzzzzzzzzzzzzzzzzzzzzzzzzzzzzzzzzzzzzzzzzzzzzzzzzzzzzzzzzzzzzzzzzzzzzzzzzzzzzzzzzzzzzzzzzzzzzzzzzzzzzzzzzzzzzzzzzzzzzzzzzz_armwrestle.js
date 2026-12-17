// Round 557: arm wrestling on an upturned crate. Every few days a challenger takes on the camp champion while the rest crowd round. Tough crew and hotheads are strong, every win builds confidence, and a hothead who loses takes it badly. The pilot can try the champion too.
function arwLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function arwStr(m){return(m.trait==='tough'?3:0)+(m.quirk==='hothead'?2:0)+(m.quirk==='veteran'?1:0)+Math.min(2,(m.arwW||0)*.2)}
function arwChamp(){const L=arwLive();let c=CAR&&CAR.arwChamp&&L.find(m=>m.id===CAR.arwChamp);if(!c){c=L.slice().sort((a,b)=>arwStr(b)-arwStr(a))[0]||null;if(c&&CAR)CAR.arwChamp=c.id}return c}
function arwBout(roll){const L=arwLive();if(L.length<2)return'none';const ch=arwChamp();const others=L.filter(m=>m!==ch);const cn=others[(CAR.arwI||0)%others.length];CAR.arwI=(CAR.arwI||0)+1;
  const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};const p=Math.max(.1,Math.min(.9,.5+(arwStr(cn)-arwStr(ch))*.1));const cWins=(roll==null?Math.random():roll)<p;
  const w=cWins?cn:ch,l=cWins?ch:cn;up(w,2);w.arwW=(w.arwW||0)+1;up(l,l.quirk==='hothead'?-3:-1);for(const m of L)if(m!==w&&m!==l)up(m,1);
  if(cWins){CAR.arwChamp=cn.id;radio('m:'+mercName(cn),'arw.new_champ',{});return'upset'}radio('m:'+mercName(ch),'arw.holds',{});return'holds'}
function arwPilot(roll){const ch=arwChamp();if(!ch||CAR.arwPD===CAR.day)return'none';CAR.arwPD=CAR.day;const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  if((roll==null?Math.random():roll)<.3){up(ch,-1);for(const m of arwLive())if(m!==ch)up(m,1);radio('pilot','pilot.arw_win',{name:mercName(ch)});return'won'}
  up(ch,2);ch.loy=(ch.loy||0)+1;radio('m:'+mercName(ch),'arw.beat_pilot',{});return'lost'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.arwD===CAR.day)return;if(CAR.arwD!==undefined&&CAR.day%4===0)arwBout();CAR.arwD=CAR.day}}
function arwHTML(){if(!CAR||arwLive().length<2)return'';const ch=arwChamp();if(!ch)return'';
  return'<div class="stat">'+th('arw.champ',{name:mercName(ch),count:ch.arwW||0})+(CAR.arwPD===CAR.day?'':' '+B(th('arw.try'),()=>{arwPilot();renderUI()},{k:'arwtry'}))+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+arwHTML()}
// Round 558: grudges and side bets. A hothead who loses wants a rematch and goes next. Winning the rematch means more than any other win, and losing it again stings. A gambler in the crowd always bets on the champion, so an upset costs them and a held title pays the camp kitty.
{const ob=arwBout;arwBout=function(roll){const L=arwLive();if(L.length<2)return'none';const ch0=arwChamp();
  const g=L.find(m=>m.arwGrudge&&m!==ch0);if(g){const others=L.filter(m=>m!==ch0);CAR.arwI=others.indexOf(g)}
  const others=L.filter(m=>m!==ch0);const cn=others[(CAR.arwI||0)%others.length];
  const gb=L.filter(m=>m.quirk==='gambler'&&m!==ch0&&m!==cn);const r=ob(roll);if(r==='none')return r;
  if(g){delete g.arwGrudge;g.mood=clamp((g.mood||0)+(r==='upset'?1:-1),0,100)}
  const lo=r==='upset'?ch0:cn;if(lo.quirk==='hothead'&&lo!==g)lo.arwGrudge=true;
  for(const m of gb){if(r==='holds'){CAR.cr=(CAR.cr||0)+2;m.mood=clamp((m.mood||0)+1,0,100)}else m.mood=clamp((m.mood||0)-2,0,100)}
  return g?(r==='upset'?'revenge':'again'):r}}
