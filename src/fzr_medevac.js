// ---------------------------------------------------------------- air ambulance: fly the hurt to a clinic before they fade; a medic aboard and a smooth hand keep them alive
const MEDK={bleed:{r:.45,day:40},fever:{r:.14,day:15},burns:{r:.28,day:25},crush:{r:.32,day:30}};
const medOf=()=>CAR&&CAR.med||null;
function medHosp(){const out=[];for(const s of SITES){if(s.type==='base'){if(bldLv('med')>0)out.push(s);continue}if(s.type!=='town')continue;if(FAC[s.own]&&hostileTo(s.own))continue;if(s.own==='relief'||worksDone(s.id,'clinic'))out.push(s)}return out}
function medMake(){const s=pick(SITES.filter(x=>x.type!=='base'));if(!s)return null;const p=landSpot(s.x+rnd(-1,1)*260,s.z+rnd(-1,1)*260,40);if(!p)return null;
  const k=pick(Object.keys(MEDK)),hot=!!(FAC[s.own]&&hostileTo(s.own));return{site:s.id,f:FAC[s.own]?s.own:null,k,x:p.x,z:p.z,cond:rnd(70,95),hot,pay:Math.round((1500+CAR.pilot.lvl*150)*(hot?1.5:1)/50)*50,due:CAR.day+1}}
function medTake(){const o=CAR.medOff;if(!o||medOf())return'no';CAR.med=o;CAR.medOff=null;o.aboard=false;radio('ops','ops.med_go',{place:siteName(o.site),what:t('med.k.'+o.k)});
  if(o.hot&&G)for(let i=0;i<3;i++){const a=rnd(0,TAU),e=infantry(o.x+Math.cos(a)*rnd(60,120),o.z+Math.sin(a)*rnd(60,120),'e',null);e.fac=CAR.med.f;e.hunt=1;e.grp='med';G.ents.push(e)}medMarks();saveCareer();return'ok'}
function medMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.med);const M=medOf();if(!M)return;if(!M.aboard){G.marks.push({x:M.x,z:M.z,k:'mark.med_pick',med:1});return}
  const h=HL;let best=null,bd=1e18;for(const s of medHosp()){const d=h?dist2(s,h):0;if(d<bd){bd=d;best=s}}if(best)G.marks.push({x:best.x,z:best.z,k:'mark.med_drop',med:1})}
function medBoard(h){const M=medOf();if(!M||M.aboard)return'no';if(freeSeats(h)<1)return'seats';M.aboard=true;G.medV=null;radio('pilot','pilot.med_aboard',{what:t('med.k.'+M.k)});medMarks();saveCareer();return'ok'}
function medEnd(why){const M=medOf();if(!M)return;CAR.med=null;if(G)G.ents=G.ents.filter(e=>e.grp!=='med');
  if(why==='died'){if(M.f)addRep(M.f,-3,true);moodAll(-2);logE('log.med_died',{place:siteName(M.site)});radio('pilot','pilot.med_died')}
  else if(why==='saved'){const pay=Math.round(M.pay*(.5+M.cond/200)/10)*10;money(pay);if(M.f)addRep(M.f,M.hot?6:4,true);deed('mercy',1);addXP(50);CAR.medSaved=(CAR.medSaved||0)+1;logE('log.med_saved',{cr:nf(pay)});radio('pilot','pilot.med_saved',{cr:nf(pay)})}
  medMarks();saveCareer()}
function medHospHere(h){if(!landedOK(h))return null;for(const s of medHosp()){if(s.type==='base'?where()==='base':dist2(s,h)<320*320)return s}return null}
function medAction(h){const M=medOf();if(!M||!G)return null;if(!M.aboard){if(!landedOK(h)||Math.hypot(M.x-h.x,M.z-h.z)>45)return null;return{k:'act.med_board',fn:()=>{if(medBoard(h)==='seats')G.prompt={k:'ui.med_seats',age:0}}}}
  if(!medHospHere(h))return null;return{k:'act.med_drop',fn:()=>medEnd('saved')}}
function updMed(dt){const M=medOf();if(!M||!G)return;if(!G.marks||!G.marks.some(k=>k.med))medMarks();const h=HL;if(!M.aboard||!h||!h.alive)return;
  const medic=h.mercs&&h.mercs.some(m=>m.role==='medic'&&m.st==='ok');let r=MEDK[M.k].r*(medic?.4:1);
  if(G.medV&&dt>0){const ax=(h.vx-G.medV[0])/dt,ay=(h.vy-G.medV[1])/dt,az=(h.vz-G.medV[2])/dt,a=Math.hypot(ax,ay,az);if(a>7&&a<200){r+=(a-7)*.04;G.medRough=(G.medRough||0)+dt}}G.medV=[h.vx,h.vy,h.vz];
  M.cond-=r*dt;if(medic&&M.cond<35&&(holdOf().meds||0)>0&&!(G.medUse>0)){holdOf().meds--;if(!holdOf().meds)delete holdOf().meds;M.cond+=25;G.medUse=20;radio('pilot','pilot.med_meds')}G.medUse=(G.medUse||0)-dt;
  G.medP=(G.medP||0)-dt;if(G.medP<=0){G.medP=3;G.prompt={k:G.medRough>1?'ui.med_rough':'ui.med_cond',v:{n:Math.max(0,Math.round(M.cond))},age:0};G.medRough=0}
  if(M.cond<=0)medEnd('died')}
function medDay(){const M=medOf();if(M){if(!M.aboard){M.cond-=MEDK[M.k].day;if(M.cond<=0){medEnd('died');return}}return}
  if(CAR.medOff&&CAR.day>CAR.medOff.due)CAR.medOff=null;if(!CAR.medOff&&CAR.day>1&&Math.random()<.4)CAR.medOff=medMake()}
{const cr=crash;crash=function(h,why){const M=medOf();const was=h&&h.alive;const r=cr.apply(this,arguments);if(was&&M&&M.aboard&&h===HL)medEnd('died');return r}}
function medHTML(){const M=medOf(),o=CAR.medOff;if(!M&&!o&&!CAR.medSaved)return'';let h=`<div class="item"><b>${th('med.title')}</b>`;if(CAR.medSaved)h+=` ${chip(th('med.saved',{count:CAR.medSaved}),'#9effb0')}`;
  if(M){h+=`<p>${th(M.aboard?'med.aboard':'med.waiting',{place:siteName(M.site),what:t('med.k.'+M.k)})}</p>${barH(Math.max(0,M.cond)/100,M.cond<35?'#ff7a6a':'#9effb0')}<p class="small">${th('med.how')}</p>`;
    if(!medHosp().length)h+=`<p class="small">${th('med.nohosp')}</p>`}
  else if(o){h+=`<p>${th(o.hot?'med.offer_hot':'med.offer',{place:siteName(o.site),what:t('med.k.'+o.k),cr:nf(o.pay)})}</p>`+B(th('med.take'),()=>{medTake();renderUI()},{k:'medt',cls:'primary'})}
  return h+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+medHTML()}
