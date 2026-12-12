// ---------------------------------------------------------------- on retainer: a faction pays you to be theirs, comes calling, and will not share you with its enemies
const retOf=()=>CAR&&CAR.ret||null;
function retOffer(f){if(retOf())return null;f=f||pick(FACS.filter(x=>FAC[x]&&rep(x)>=15));if(!f)return null;const pay=Math.round((900+CAR.pilot.lvl*150)/50)*50;
  addDecision('retainer',{fac:facName(f),cr:nf(pay)},{f,pay},['yes','no']);return f}
EVR.retainer=(o,d)=>{if(o!=='yes'){ldrOp(d.f,-1);return}if(retOf())return;CAR.ret={f:d.f,pay:d.pay,until:CAR.day+15,next:CAR.day+5,call:null,miss:0};addRep(d.f,3,true);ldrMem(d.f,'mem.ret_signed');logE('log.ret_signed',{fac:facName(d.f)})};
function retEnd(why){const R=retOf();if(!R)return;CAR.ret=null;if(G)G.marks=(G.marks||[]).filter(k=>!k.ret);
  if(why==='breach'){addRep(R.f,-10,true);ldrMem(R.f,'mem.ret_betrayed');deed('greed',1)}else if(why==='quit'){addRep(R.f,-5,true)}else if(why==='miss'){addRep(R.f,-6,true)}else{addRep(R.f,3,true);deed('honor',1)}
  logE('log.ret_'+why,{fac:facName(R.f)});saveCareer()}
// taking a job against them breaks the deal
{const ac=accept;accept=function(id){const o=G&&G.offers.find(x=>x.id===id);const R=retOf();const r=ac(id);if(r!==false&&o&&R&&o.rep&&o.rep[R.f]<0)retEnd('breach');return r}}
function retDay(){const R=retOf();
  if(!R){if(CAR.day%8===0&&Math.random()<.6)retOffer();return}
  if(CAR.day>=R.next){R.next=CAR.day+5;money(R.pay);logE('log.ret_paid',{fac:facName(R.f),cr:nf(R.pay)})}
  if(R.call&&CAR.day>R.call.due){R.call=null;R.miss++;addRep(R.f,-4,true);logE('log.ret_missed',{fac:facName(R.f)});if(R.miss>=2)return retEnd('miss')}
  if(CAR.day>=R.until)return retEnd('done');
  if(!R.call&&Math.random()<.25){const s=pick(ownSites(R.f).filter(s=>s.type==='town'))||pick(ownSites(R.f));if(s){R.call={site:s.id,due:CAR.day+2};radio('fac:'+R.f,'fac.ret_call',{place:siteName(s.id)});retMarks()}}}
function retMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ret);const R=retOf();if(R&&R.call){const s=SITE[R.call.site];if(s)G.marks.push({x:s.x,z:s.z,k:'mark.ret',ret:1})}}
function updRet(dt){if(G&&G.retMk!==G.ents){G.retMk=G.ents;retMarks()}}
function retAction(h){const R=retOf();if(!R||!R.call||!landedOK(h))return null;const s=SITE[R.call.site];if(!s||Math.hypot(s.x-h.x,s.z-h.z)>160)return null;
  return{k:'act.ret_answer',v:{fac:facName(R.f)},fn:()=>{const b=Math.round(R.pay*.5/50)*50;money(b);addRep(R.f,2,true);R.call=null;retMarks();logE('log.ret_answered',{fac:facName(R.f),cr:nf(b)});saveCareer()}}}
function retHTML(){const R=retOf();if(!R)return'';let h=`<h3>${th('ret.title')}</h3><div class="item"><p>${th('ret.text',{fac:facName(R.f),cr:nf(R.pay),count:Math.max(0,R.until-CAR.day)})}</p>`;
  if(R.call)h+=`<p class="bad">${th('ret.call',{place:siteName(R.call.site),count:Math.max(0,R.call.due-CAR.day)})}</p>`;
  return h+B(th('ret.quit'),()=>{retEnd('quit');renderUI()},{k:'retquit'})+'</div>'}
{const fx=TAB.factions;TAB.factions=()=>retHTML()+fx()}
