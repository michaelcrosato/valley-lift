// ---------------------------------------------------------------- the mail run: a standing contract to fly the post round the valley's towns, every few days, in order
const mailOf=()=>CAR&&CAR.mail||null;
const mailOK=s=>s&&s.type==='town'&&!(FAC[s.own]&&hostileTo(s.own));
function mailRoute(){const T=SITES.filter(mailOK);if(T.length<3)return null;const out=[];let p=SITE.base;const left=T.slice();
  while(out.length<Math.min(4,T.length)){left.sort((a,b)=>dist2(a,p)-dist2(b,p));const n=left.splice(Math.random()<.7?0:Math.min(1,left.length-1),1)[0];out.push(n.id);p=n}return out}
function mailMake(){const r=mailRoute();if(!r)return null;const s=SITE[r[0]];const f=FAC[s.own]?s.own:pick(FACS);return{fac:f,route:r,per:Math.round((260+CAR.pilot.lvl*30)/10)*10,every:3,due:CAR.day+2}}
function mailTake(){const o=CAR.mailOff;if(!o||mailOf())return'no';CAR.mail=Object.assign(o,{runs:0,strikes:0,next:CAR.day+1,run:null});CAR.mailOff=null;radio('ops','ops.mail_go',{fac:facName(o.fac),count:o.route.length});logE('log.mail_take',{fac:facName(o.fac)});saveCareer();return'ok'}
function mailQuit(why){const M=mailOf();if(!M)return;CAR.mail=null;if(why==='strikes'){addRep(M.fac,-6,true);radio('ops','ops.mail_fired',{fac:facName(M.fac)});logE('log.mail_fired',{fac:facName(M.fac)})}else{addRep(M.fac,-2,true);logE('log.mail_quit',{fac:facName(M.fac)})}mailMarks();saveCareer()}
function mailMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.mail);const M=mailOf();if(!M||!M.run)return;const id=M.route[M.run.i];const s=SITE[id];if(s)G.marks.push({x:s.x,z:s.z,k:'mark.mail',mail:1,n:M.run.i+1})}
const mailFr=M=>M.runs>=5?1.25:1;
function mailStop(h){const M=mailOf();if(!M||!M.run)return;const id=M.route[M.run.i];const s=SITE[id];const pay=Math.round(M.per*mailFr(M)/10)*10;money(pay);M.run.paid+=pay;if(FAC[s.own])addRep(s.own,1,true);
  M.run.i++;SFX.ok&&SFX.ok();if(Math.random()<.22&&!CAR.dec?.some(d=>d.k==='parcel'))addDecision('parcel',{place:siteName(id)},{site:id},['deliver','open']);
  if(M.run.i>=M.route.length){const bonus=Math.round(M.per*M.route.length*.5*mailFr(M)/10)*10;money(bonus);M.runs++;M.run=null;M.next=CAR.day+M.every;addXP(40);addRep(M.fac,M.runs===5?6:2,true);
    radio('pilot','pilot.mail_done',{cr:nf(pay*0+bonus)});logE('log.mail_done',{n:M.runs,cr:nf(bonus)});if(M.runs===5){deed('honor',1);radio('ops','ops.mail_franchise',{fac:facName(M.fac)})}}
  else radio('pilot','pilot.mail_stop',{place:siteName(M.route[M.run.i])});mailMarks();saveCareer()}
function mailAction(h){const M=mailOf();if(!M||!M.run||!G)return null;const id=M.route[M.run.i];if(!SITE[id]||!atTown(h,id))return null;return{k:'act.mail_drop',v:{n:M.run.i+1,count:M.route.length},fn:()=>mailStop(h)}}
function mailDay(){const M=mailOf();if(!M){if(CAR.mailOff&&CAR.day>CAR.mailOff.due)CAR.mailOff=null;if(!CAR.mailOff&&CAR.day>2&&Math.random()<.25)CAR.mailOff=mailMake();return}
  M.route=M.route.filter(id=>mailOK(SITE[id]));if(M.route.length<2){mailQuit('route');return}
  if(M.run&&CAR.day>M.run.day){M.strikes++;M.run=null;M.next=CAR.day+M.every-1;radio('ops','ops.mail_late',{count:M.strikes});logE('log.mail_late',{count:M.strikes});if(M.strikes>=3){mailQuit('strikes');return}}
  if(!M.run&&CAR.day>=M.next){M.run={i:0,day:CAR.day,paid:0};radio('ops','ops.mail_ready',{place:siteName(M.route[0])})}mailMarks()}
function updMail(dt){const M=mailOf();if(!M||!G)return;if(M.run&&(!G.marks||!G.marks.some(k=>k.mail)))mailMarks()}
EVR.parcel=(o,d)=>{if(o!=='open'){deed('honor',1);return}const s=SITE[d.site];const r=Math.random();
  if(r<.35){const cr=Math.round(rnd(300,1100)/10)*10;money(cr);deed('greed',2);logE('log.parcel_cash',{cr:nf(cr)})}
  else if(r<.65){const H=holdOf();const g=pick(['arms','spirits']);H[g]=(H[g]||0)+2;deed('greed',1);logE('log.parcel_goods',{good:goodName(g)})}
  else{logE('log.parcel_letters');deed('greed',1)}
  if(Math.random()<.3){const M=mailOf();if(M){M.strikes++;addRep(M.fac,-5,true);radio('ops','ops.parcel_caught',{fac:facName(M.fac)});if(M.strikes>=3)mailQuit('strikes')}}};
function mailHTML(){const M=mailOf(),o=CAR.mailOff;if(!M&&!o)return'';let h=`<div class="item"><b>${th('mail.title')}</b>`;
  if(M){h+=` ${chip(th('mail.runs',{count:M.runs}),'#9effb0')}`+(M.strikes?` ${chip(th('mail.strikes',{count:M.strikes}),'#ff7a6a')}`:'')+(M.runs>=5?` ${chip(th('mail.franchise'),'#ffd27a')}`:'');
    h+=`<p class="small">${th('mail.route',{fac:facName(M.fac),list:M.route.map(id=>siteName(id)).join(' → ')})}</p>`;
    h+=M.run?`<p>${th('mail.now',{n:M.run.i+1,count:M.route.length,place:siteName(M.route[M.run.i])})}</p>`:`<p class="small">${th('mail.next',{count:Math.max(0,M.next-CAR.day)})}</p>`;
    h+=B(th('mail.quit'),()=>{mailQuit('quit');renderUI()},{k:'mailq'})}
  else h+=`<p>${th('mail.offer',{fac:facName(o.fac),count:o.route.length,cr:nf(o.per),n:o.every})}</p>`+B(th('mail.take'),()=>{mailTake();renderUI()},{k:'mailt',cls:'primary'});
  return h+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+mailHTML()}
