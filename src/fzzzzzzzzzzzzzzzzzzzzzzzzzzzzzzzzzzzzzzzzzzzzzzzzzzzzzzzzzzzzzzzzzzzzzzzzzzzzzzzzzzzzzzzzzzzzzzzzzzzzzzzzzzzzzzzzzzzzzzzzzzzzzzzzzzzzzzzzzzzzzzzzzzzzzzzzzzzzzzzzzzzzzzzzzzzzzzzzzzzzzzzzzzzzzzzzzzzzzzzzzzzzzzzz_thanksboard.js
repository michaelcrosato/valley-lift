// Round 631: a thank-you board. Once you hang a cork board in the mess, the crew pin notes for each other. Every other day someone who has a good friend in the crew writes that friend a note: the friend's day gets better and they grow closer. A pious or romantic writer enjoys writing it too. A joker's note is a tease, and a hothead doesn't take teasing well. Loners never write. Every 30 days, anyone the board has passed over feels a little forgotten, unless they're a loner.
function tybLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function tybBuy(){if(!CAR||CAR.tyb)return false;if(!canPay(1)){toast(t('tyb.broke'),'bad');return false}CAR.cr-=1;CAR.tyb=1;CAR.tybSince=CAR.day||0;return true}
function tybFriend(w,ok){return ok.filter(m=>m!==w&&(w.rel[m.id]||0)>=30).sort((x,y)=>(w.rel[y.id]||0)-(w.rel[x.id]||0))[0]}
function tybDay(rolls){if(!CAR||!CAR.tyb)return'none';const d=CAR.day||0;let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const ok=tybLive();let res='quiet';
  if(d%2===0){const ws=ok.filter(m=>m.quirk!=='loner'&&tybFriend(m,ok));if(ws.length){const w=ws[Math.min(ws.length-1,Math.floor(R()*ws.length))];const f=tybFriend(w,ok);
      f.tybL=d;CAR.tybN=(CAR.tybN||0)+1;
      if(w.quirk==='joker'&&R()<.5){res={w,f,kind:'tease'};if(f.quirk==='hothead')f.mood=clamp((f.mood||0)-1,0,100);else f.mood=clamp((f.mood||0)+1,0,100)}
      else{res={w,f,kind:'note'};f.mood=clamp((f.mood||0)+1,0,100);f.rel[w.id]=clamp((f.rel[w.id]||0)+2,-100,100);if(w.quirk==='pious'||w.quirk==='romantic')w.mood=clamp((w.mood||0)+1,0,100)}}}
  if(d%30===0&&d-(CAR.tybSince||0)>=30){const left=ok.filter(m=>m.quirk!=='loner'&&(m.tybL===undefined||d-m.tybL>30));for(const m of left)m.mood=clamp((m.mood||0)-1,0,100);
    if(left.length){radio('m:'+mercName(left[0]),'tyb.forgot',{});if(res==='quiet')res={forgot:left.length};else res.forgot=left.length}}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tybD===CAR.day)return;if(CAR.tybD!==undefined)tybDay();CAR.tybD=CAR.day}}
function tybHTML(){if(!CAR)return'';if(!CAR.tyb)return'<div class="stat">'+th('tyb.pitch')+' '+B(th('tyb.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{tybBuy();renderUI()},{k:'tybB'})+'</div>';
  return'<div class="stat">'+th('tyb.count',{count:CAR.tybN||0})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+tybHTML()}
