// ---------------------------------------------------------------- the eclipse: once in a long while the moon crosses the sun over the valley. The sky goes dark at midday, and a party of astronomers will pay handsomely to be carried up above the haze, right under the narrow path of totality, for the half minute that it lasts. Be in the right place, high enough, at the right moment
const EC_W=.03,EC_R=.02,EC_AGL=400,EC_D=600;
const ecOf=()=>CAR&&CAR.ec||null;
function ecDark(t){const S=CAR&&CAR.ecSky;if(!S||CAR.day!==S.day)return 0;return clamp(1-(Math.abs(t-S.c)-EC_W)/EC_R,0,1)}
{const ds=dnSun;dnSun=function(t){const d=ds(t),k=ecDark(t);if(k<=0)return d;const y=d[1]*(1-k)-.08*k,s=Math.hypot(d[0],d[2])||1,r=Math.sqrt(Math.max(0,1-y*y));return[d[0]/s*r,y,d[2]/s*r]}}
function ecMake(){const B=SITE.base,tw=towns();if(!tw.length)return null;let p=null;for(let i=0;i<12&&!p;i++){const q=landSpot(B.x,B.z,rnd(1500,4000));if(q&&terrH(q.x,q.z)>WATER+5)p=q}if(!p)return null;
  const T=pick(tw),n=Math.round(rnd(2,3));return{x:p.x,z:p.z,town:T.id,n,per:Math.round((260+CAR.pilot.lvl*20)/10)*10,day:CAR.day+2,c:+rnd(.44,.56).toFixed(3),st:'offer',got:0,due:CAR.day+1}}
function ecTake(){const o=CAR.ecOff;if(!o||ecOf())return'no';o.st='board';CAR.ec=o;CAR.ecOff=null;radio('ops','ops.ec_go',{town:siteName(o.town),count:o.n});ecMarks();saveCareer();return'ok'}
function ecMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ec2);const J=ecOf(),S=CAR&&CAR.ecSky;if(J&&J.st!=='home'||(!J&&S&&S.day>=CAR.day))G.marks.push({x:(J||S).x,z:(J||S).z,k:'mark.ec_path',ec2:1})}
function ecBoard(h){const J=ecOf();if(!J||J.st!=='board')return 0;if(freeSeats(h)<J.n)return 0;J.st='up';radio('pilot','pilot.ec_board',{count:J.n});saveCareer();return J.n}
function ecPay(){const J=ecOf();if(!J||J.st!=='home')return 0;const f=J.got/(2*EC_W*DAYLEN),k=f>=.7?1:f>=.3?.5:.1,pay=Math.round(J.per*J.n*k);CAR.ec=null;money(pay);addXP(f>=.7?40:10);if(f>=.7)deed('dare');
  CAR.ecN=(CAR.ecN||0)+1;radio('ops',f>=.7?'ops.ec_paid':f>=.3?'ops.ec_part':'ops.ec_missed',{cr:nf(pay)});logE('log.ec_done',{cr:nf(pay)});ecMarks();saveCareer();return pay}
function ecAction(h){const J=ecOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h)||!atTown(h,J.town))return null;
  if(J.st==='board'&&freeSeats(h)>=J.n)return{k:'act.ec_board',v:{count:J.n},fn:()=>ecBoard(h)};if(J.st==='home')return{k:'act.ec_home',v:{count:J.n},fn:()=>ecPay()};return null}
function ecIn(J,h){return h&&h.kind==='heli'&&h.alive&&!h.onGround&&h.y-terrH(h.x,h.z)>EC_AGL&&Math.hypot(J.x-h.x,J.z-h.z)<EC_D}
function updEclipse(dt){if(!G||state!=='play'||!CAR)return;const S=CAR.ecSky;if(S&&S.day>=CAR.day&&!G.marks.some(k=>k.ec2))ecMarks();const J=ecOf();if(!J)return;const tod=todOf(),h=HL;
  if(CAR.day>J.day||(CAR.day===J.day&&tod>J.c+EC_W+.005)){if(J.st==='up'){J.st='home';radio('pilot','pilot.ec_over');ecMarks();saveCareer()}else if(J.st==='board'){CAR.ec=null;radio('ops','ops.ec_lost');ecMarks();saveCareer()}return}
  if(J.st!=='up'||CAR.day!==J.day)return;const a=J.c-EC_W,b=J.c+EC_W;
  if(tod<a){const s=Math.round((a-tod)*DAYLEN);if(s<=90)G.prompt={k:ecIn(J,h)?'ui.ec_soon':'ui.ec_pos',v:{s,n:EC_AGL},age:0};return}
  if(ecIn(J,h)){J.got+=dt;G.prompt={k:'ui.ec_rec',v:{n:Math.min(100,Math.round(J.got/(2*EC_W*DAYLEN)*100))},age:0}}else G.prompt={k:'ui.ec_pos',v:{s:0,n:EC_AGL},age:0}}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.ec;return fs(h)-(J&&(J.st==='up'||J.st==='home')?J.n:0)}}
function ecDay(){const S=CAR.ecSky;if(S&&CAR.day>S.day){CAR.ecSky=null;ecMarks()}if(S&&CAR.day===S.day&&!ecOf())radio('ops','ops.ec_today');
  if(CAR.ecOff&&CAR.day>CAR.ecOff.due)CAR.ecOff=null;if(!CAR.ecSky&&!ecOf()&&CAR.day>8&&CAR.day>=(CAR.ecNext||0)&&Math.random()<.025){const o=ecMake();if(o){CAR.ecOff=o;CAR.ecSky={day:o.day,c:o.c,x:o.x,z:o.z};CAR.ecNext=CAR.day+30;radio('ops','ops.ec_news');ecMarks()}}}
function ecHTML(){const J=ecOf(),o=CAR.ecOff,S=CAR.ecSky;if(!J&&!o&&!S)return'';let s=`<div class="item"><b>${th('ec.title')}</b>`+(CAR.ecN?` ${chip(th('ec.n',{count:CAR.ecN}),'#b8f0a0')}`:'');
  const when=S?(S.day<=CAR.day?th('ec.when_today',{time:clockAt(S.c)}):th('ec.when',{count:S.day-CAR.day,time:clockAt(S.c)})):'',how=`<p class="small">${th('ec.how',{n:EC_AGL})}</p>`;
  if(J){s+=`<p>${th('ec.'+J.st,{town:siteName(J.town),count:J.n})}</p>`+(J.st!=='home'?`<p class="small">${when}</p>`:'')+how}
  else if(o)s+=`<p>${th('ec.offer',{town:siteName(o.town),count:o.n,cr:nf(o.per)})}</p><p class="small">${when}</p>`+how+B(th('ec.take'),()=>{ecTake();renderUI()},{k:'ectk',cls:'primary'});
  else s+=`<p>${when}</p>`;return s+'</div>'}
function clockAt(t){const m=Math.floor(t*1440),hh=Math.floor(m/60)%24,mm=m%60;return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+ecHTML()}
