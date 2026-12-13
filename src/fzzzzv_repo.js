// ---------------------------------------------------------------- repossessions: a lender wants a rancher's generator taken back over a missed debt. Fly out, knock, and look the family in the eye. Then decide: haul the machine back and get paid, pay the debt off yourself, or tell the lender it was already gone and hope they never check
const rpOf=()=>CAR&&CAR.rp||null;
function rpMake(){const tw=towns();if(!tw.length)return null;const T=pick(tw);let p=null;for(let i=0;i<10&&!p;i++){const q=landSpot(T.x,T.z,rnd(450,900));if(q&&!SITES.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<300))p=q}if(!p)return null;
  const f=pick(FACS.filter(x=>x!=='relief'&&FAC[x]&&!hostileTo(x)));if(!f)return null;const per=Math.round((260+CAR.pilot.lvl*20)/10)*10;
  return{town:T.id,x:p.x,z:p.z,f,per,debt:Math.round(per*2.2/50)*50,st:'go',met:0,due:CAR.day+1}}
function rpTake(){const o=CAR.rpOff;if(!o||rpOf())return'no';o.due=CAR.day+3;CAR.rp=o;CAR.rpOff=null;if(G)G.rpSp=0;radio('ops','ops.rp_go',{fac:facName(o.f),town:siteName(o.town)});rpMarks();saveCareer();return'ok'}
function rpMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.rp2);const J=rpOf();if(J&&J.st==='go')G.marks.push({x:J.x,z:J.z,k:'mark.rp',rp2:1})}
function rpSpawn(){if(!G)return;G.rpSp=1;G.ents=G.ents.filter(e=>e.k!=='rpranch');const J=rpOf();if(J)G.ents.push({k:'rpranch',x:J.x,z:J.z,y:terrH(J.x,J.z),gen:J.st==='go'})}
function rpClose(){CAR.rp=null;CAR.rpN=(CAR.rpN||0)+1;rpMarks();rpSpawn();saveCareer()}
function rpSeize(h){const J=rpOf();if(!J||J.st!=='go'||!J.met)return'no';if(h&&freeSeats(h)<2)return'seats';J.st='carry';radio('pilot','pilot.rp_seized');rpMarks();rpSpawn();saveCareer();return'ok'}
function rpHand(){const J=rpOf();if(!J||J.st!=='carry')return 0;money(J.per);addRep(J.f,2,true);addRep('relief',-1,true);radio('ops','ops.rp_paid',{fac:facName(J.f),cr:nf(J.per)});logE('log.rp_seized',{cr:nf(J.per)});rpClose();return J.per}
function rpPayDebt(){const J=rpOf();if(!J||J.st!=='go'||!J.met)return'no';if(!canPay(J.debt))return'cr';money(-J.debt);deed('mercy');addRep('relief',2,true);addRep(J.f,1,true);radio('ops','ops.rp_debt',{cr:nf(J.debt),fac:facName(J.f)});logE('log.rp_debt',{cr:nf(J.debt)});rpClose();return'ok'}
function rpLie(){const J=rpOf();if(!J||J.st!=='go'||!J.met)return'no';const caught=Math.random()<.4;if(caught){addRep(J.f,-3,true);radio('ops','ops.rp_caught',{fac:facName(J.f)})}else{addRep('relief',1,true);money(80);radio('ops','ops.rp_lied')}
  logE('log.rp_lied');rpClose();return caught?'caught':'ok'}
function rpAction(h){const J=rpOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(J.st==='go'&&!J.met&&Math.hypot(J.x-h.x,J.z-h.z)<90)return{k:'act.rp_knock',v:{},fn:()=>{J.met=1;radio('pilot','pilot.rp_knock',{cr:nf(J.debt)});saveCareer();renderUI();return 1}};
  if(J.st==='carry'&&where()==='base')return{k:'act.rp_hand',v:{},fn:()=>rpHand()};return null}
function updRepo(dt){const J=rpOf();if(!J||!G||state!=='play')return;if(J.st==='go'&&!G.marks.some(k=>k.rp2))rpMarks();if(!G.rpSp)rpSpawn();
  if(J.met&&J.st==='go'){const h=HL;if(h&&Math.hypot(J.x-h.x,J.z-h.z)<90&&h.onGround)G.prompt={k:'ui.rp_choose',age:0}}}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.rp;return fs(h)-(J&&J.st==='carry'?2:0)}}
function rpDay(){const J=rpOf();if(J){if(CAR.day>=J.due){addRep(J.f,-1,true);radio('ops','ops.rp_late',{fac:facName(J.f)});CAR.rp=null;rpMarks();rpSpawn();saveCareer()}return}
  if(CAR.rpOff&&CAR.day>CAR.rpOff.due)CAR.rpOff=null;if(!CAR.rpOff&&CAR.day>4&&Math.random()<.05)CAR.rpOff=rpMake()}
function rpHTML(){const J=rpOf(),o=CAR.rpOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('rp.title')}</b>`+(CAR.rpN?` ${chip(th('rp.n',{count:CAR.rpN}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('rp.offer',{fac:facName(o.f),town:siteName(o.town),cr:nf(o.per)})}</p>`+B(th('rp.take'),()=>{rpTake();renderUI()},{k:'rptk',cls:'primary'})+'</div>';
  if(J.st==='carry')return s+`<p>${th('rp.carry')}</p></div>`;if(!J.met)return s+`<p>${th('rp.go',{town:siteName(J.town)})}</p></div>`;
  s+=`<p>${th('rp.met',{cr:nf(J.debt)})}</p>`+B(th('rp.seize'),()=>{if(rpSeize(HL)==='seats')toast(t('rp.seats'));renderUI()},{k:'rpsz'})+B(th('rp.pay',{cr:nf(J.debt)}),()=>{if(rpPayDebt()==='cr')toast(t('ui.need_cr',{cr:nf(J.debt)}));renderUI()},{k:'rppay'})+B(th('rp.lie'),()=>{rpLie();renderUI()},{k:'rplie'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+rpHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='rpranch')return d2(e,s);drawMesh(MESH.house,model(e.x,e.y,e.z,.4,0,0,10,5,8),[.6,.52,.42]);if(e.gen){drawMesh(MESH.crate,model(e.x+9,e.y,e.z+4,0,0,0,2.4,1.6,1.6),[.55,.5,.2]);drawMesh(MESH.drum,model(e.x+12,e.y,e.z+4,0,0,0,1,1,1),[.3,.3,.3])}
  for(let i=0;i<5;i++)drawMesh(MESH.pole,model(e.x-10+i*5,e.y,e.z-12,0,0,0,.15,.25,.15),[.5,.42,.3])}}
