// ---------------------------------------------------------------- weddings at camp: partners who want to make it official, and what comes after
const wedHome=m=>m&&m.st==='ok'&&!m.away;
function wedPairs(){const out=[];for(const a of CAR.crew){const b=a.partner&&crewById(a.partner);if(b&&a.id<b.id)out.push([a,b])}return out}
function wedAsk(a,b){addDecision('wedding',{a:mercName(a),b:mercName(b),cr:nf(1500),cr2:nf(300)},{a:a.id,b:b.id},['big','small','no'])}
EVR.wedding=(o,d)=>{const a=crewById(d.a),b=crewById(d.b);if(!a||!b)return;
  if(o==='no'){for(const m of[a,b]){m.mood=clamp(m.mood-20,0,100);m.loy=clamp((m.loy||40)-15,0,100)}a.wedNo=CAR.day;
    if(Math.random()<.3){dismiss(a.id);dismiss(b.id);logE('log.wed_eloped',{a:mercName(a),b:mercName(b)})}return}
  const big=o==='big';money(-Math.min(CAR.cr,big?1500:300));if(big){storeTake('food',Math.min(4,(CAR.store||{}).food||0));moodAll(15);deed('honor',1);if(CAR.folk&&CAR.folk.pop)CAR.folk.mood=clamp(CAR.folk.mood+10,0,100)}else moodAll(5);
  a.wed=b.id;b.wed=a.id;a.wedD=b.wedD=CAR.day;for(const m of[a,b]){m.mood=clamp(m.mood+15,0,100);m.loy=clamp((m.loy||40)+15,0,100)}
  a.hist.push({d:CAR.day,k:'hist.wed',v:{name:mercName(b)}});b.hist.push({d:CAR.day,k:'hist.wed',v:{name:mercName(a)}});logE(big?'log.wed_big':'log.wed_small',{a:mercName(a),b:mercName(b)})};
EVR.baby=(o,d)=>{const a=crewById(d.a),b=crewById(d.b);if(!a||!b)return;a.kids=(a.kids||0)+1;b.kids=(b.kids||0)+1;
  if(o==='stay'){const m=pick([a,b]);m.st='leave';m.leaveUntil=CAR.day+15;m.hist.push({d:CAR.day,k:'hist.baby_leave'})}
  else if(o==='folk'){const F=typeof folkOf==='function'?folkOf():null;if(F){F.pop++;F.fam=(F.fam||0)+1}}
  else money(-Math.min(CAR.cr,800));moodAll(4,[a,b]);logE('log.baby',{a:mercName(a),b:mercName(b)})};
function wedDay(){if(!CAR)return;for(const[a,b]of wedPairs()){
    if(!a.wed){if(wedHome(a)&&wedHome(b)&&!(CAR.day-(a.wedNo||-99)<20)&&Math.random()<.12)wedAsk(a,b);continue}
    const n=CAR.day-(a.wedD||CAR.day);if(n>0&&n%60===0){moodAll(3,[a,b]);logE('log.wed_anniv',{a:mercName(a),b:mercName(b)})}
    if(n>=40&&wedHome(a)&&wedHome(b)&&!(CAR.day-(a.babyD||-99)<120)&&Math.random()<.06){a.babyD=b.babyD=CAR.day;addDecision('baby',{a:mercName(a),b:mercName(b),cr:nf(800)},{a:a.id,b:b.id},['stay','folk','away'])}}}
