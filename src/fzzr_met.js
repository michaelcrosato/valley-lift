// ---------------------------------------------------------------- weather stations: the met office pays you to put automatic stations on three peaks; keep them running and every morning brings tomorrow's wind and weather
const MET_MAX=3,MET_ALT=110,MET_PAY=500,MET_DAY=30;
const metOf=()=>CAR&&CAR.met||null;
const metUp=()=>{const M=metOf();return M?M.st.filter(s=>s.hp>=40).length:0};
const metOn=()=>metUp()>=2;
function metMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.met);const M=metOf();if(M)for(const s of M.st)G.marks.push({x:s.x,z:s.z,k:s.hp<40?'mark.met_fix':'mark.met',met:1})}
function metStart(){if(metOf())return'no';CAR.met={st:[],kit:0};radio('ops','ops.met_go');saveCareer();return'ok'}
function metAction(h){const M=metOf();if(!M||!G||!landedOK(h))return null;
  if(landedAtBase()&&M.kit+M.st.length<MET_MAX){const n=Math.min(MET_MAX-M.st.length-M.kit,Math.max(0,freeSeats(h)));if(n>0)return{k:'act.met_load',v:{count:n},fn:()=>{M.kit+=n;radio('pilot','pilot.met_load',{count:n});saveCareer()}}}
  for(const s of M.st)if(Math.hypot(s.x-h.x,s.z-h.z)<30&&s.hp<100)return{k:'act.met_fix',v:{cr:nf(100)},fn:()=>{if(!canPay(100))return toast(t('sky.cash'));money(-100);s.hp=100;radio('pilot','pilot.met_fixed');metMarks();saveCareer()}};
  if(M.kit>0){const y=terrH(h.x,h.z);if(y>=MET_ALT&&!M.st.some(s=>Math.hypot(s.x-h.x,s.z-h.z)<600))return{k:'act.met_set',fn:()=>{M.kit--;M.st.push({x:h.x,z:h.z,hp:100,day:CAR.day});money(MET_PAY);addXP(30);SFX.ok&&SFX.ok();radio('pilot','pilot.met_set',{n:M.st.length});metPrime();logE('log.met_set',{n:M.st.length});metMarks();saveCareer()}}}
  return null}
function metDay(){const M=metOf();if(!M)return;const storm=wevOn('storm');let pay=0;for(const s of M.st){if(storm)s.hp=Math.max(0,s.hp-rnd(10,25));else s.hp=Math.max(0,s.hp-rnd(0,4));if(s.hp>=40)pay+=MET_DAY;else if(!s.warned){s.warned=1;radio('ops','ops.met_down')}if(s.hp>=40)s.warned=0}
  if(pay){money(pay);logE('log.met_pay',{cr:nf(pay)})}
  if(metOn()){metPrime();const W=CAR.wndNext,E=CAR.wevFc;const kmh=W?Math.round(W.s*1.944):0;radio('ops',E&&E.k==='storm'?'ops.met_fc_storm':'ops.met_fc',{n:kmh})}metMarks()}
const metWd=windDay,metWr=wevRoll;
function metPrime(){if(!metOn())return;if(!CAR.wndNext){const cur=CAR.wnd||windOf();metWd(true);CAR.wndNext=CAR.wnd;CAR.wnd=cur}if(!CAR.wevFc)CAR.wevFc={k:metWr()}}
{const wd=metWd;windDay=function(q){if(!q&&CAR&&CAR.wndNext){CAR.wnd=CAR.wndNext;CAR.wndNext=null;if(CAR.wnd.s>10)radio('ops','ops.wind_strong',{n:Math.round(CAR.wnd.s*1.944)})}else wd(q);
  if(!q&&CAR&&metOn()){const cur=CAR.wnd;wd(true);CAR.wndNext=CAR.wnd;CAR.wnd=cur}}}
{const wr=metWr;wevRoll=function(){let k;if(CAR&&CAR.wevFc){k=CAR.wevFc.k;CAR.wevFc=null}else k=wr();if(CAR&&metOn())CAR.wevFc={k:wr()};return k}}
function updMet(dt){const M=metOf();if(!M||!G)return;if(!G.marks||!G.marks.some(k=>k.met))metMarks()}
function metHTML(){const M=metOf();let s=`<div class="item"><b>${th('met.title')}</b>`;
  if(!M){if(CAR.day<3)return'';return s+`<p>${th('met.offer',{cr:nf(MET_PAY),day:nf(MET_DAY)})}</p>`+B(th('met.take'),()=>{metStart();metMarks();renderUI()},{k:'mett',cls:'primary'})+'</div>'}
  s+=` ${chip(th('met.up',{n:metUp(),of:MET_MAX}),metOn()?'#b7f0b7':'#ffd27a')}`;
  s+=`<p>${th('met.on',{n:M.st.length,of:MET_MAX,count:M.kit})}</p>`;for(const [i,st] of M.st.entries())s+=`<p class="small">${th(st.hp<40?'met.st_down':'met.st_ok',{n:i+1,hp:Math.round(st.hp)})}</p>`;
  if(metOn()){const W=CAR.wndNext,E=CAR.wevFc;s+=`<p>${th(E&&E.k==='storm'?'met.fc_storm':'met.fc',{n:W?Math.round(W.s*1.944):0})}</p>`}else s+=`<p class="small">${th('met.fc_none')}</p>`;
  return s+`<p class="small">${th('met.how',{n:MET_ALT})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+metHTML()}
