// ---------------------------------------------------------------- the rescue hoist: people stuck where no helicopter can land; hover steady over them and winch them up one at a time
const HOIST={k:'hoist',cr:2600},HST_T=8;
const hstOf=()=>CAR&&CAR.hst||null;
function hstSlope(x,z){const e=6;return Math.hypot(terrH(x+e,z,true)-terrH(x-e,z,true),terrH(x,z+e,true)-terrH(x,z-e,true))/(2*e)}
function hstMake(){let p=null;for(let i=0;i<80&&!p;i++){const x=rnd(-MAPR*.8,MAPR*.8),z=rnd(-MAPR*.8,MAPR*.8);if(SITES.some(s=>Math.hypot(s.x-x,s.z-z)<(s.ro||200)+300))continue;const y=terrH(x,z);if(y<=WATER+2)continue;if(hstSlope(x,z)>.32)p={x,z,y}}if(!p)return null;
  const k=p.y>110?'peak':'ledge',n=1+(Math.random()*3|0);return{x:p.x,z:p.z,k,n,up:0,t:0,pay:Math.round((500+n*350+CAR.pilot.lvl*60)/50)*50,due:CAR.day+2}}
function hstMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.hst);const H=hstOf();if(H&&H.up<H.n)G.marks.push({x:H.x,z:H.z,k:'mark.hst',hst:1})}
function hstTake(){const o=CAR.hstOff;if(!o||hstOf())return'no';CAR.hst=o;CAR.hstOff=null;radio('ops','ops.hst_go',{count:o.n,what:t('hst.k_'+o.k)});hstMarks();saveCareer();return'ok'}
function hstEnd(why){const H=hstOf();if(!H)return;CAR.hst=null;hstMarks();
  if(why==='done'){const pay=Math.round(H.pay*H.up/H.n/10)*10;money(pay);deed('mercy',1);addXP(40+H.up*15);CAR.hstN=(CAR.hstN||0)+H.up;radio('pilot','pilot.hst_paid',{cr:nf(pay)});logE('log.hst_done',{count:H.up,cr:nf(pay)})}
  else{logE('log.hst_lost',{count:H.n-H.up})}saveCareer()}
function updHoist(dt){const H=hstOf();if(!H||!G||!CAR)return;if(!G.marks||!G.marks.some(k=>k.hst))hstMarks();if(H.up>=H.n)return;const h=HL;if(!h||!h.alive||h.kind!=='heli'||h.onGround)return;
  const d=Math.hypot(H.x-h.x,H.z-h.z),agl=h.y-terrH(H.x,H.z),v=Math.hypot(h.vx,h.vy,h.vz);if(d>40||agl>60)return;
  if(!(h.g&&h.g.hoist)){G.prompt={k:'ui.hst_need',age:0};return}
  if(freeSeats(h)-H.up<=0){G.prompt={k:'ui.hst_full',age:0};return}
  if(d<8&&agl>5&&agl<32&&v<3){const medic=(h.mercs||[]).some(m=>m.role==='medic'&&m.st==='ok');H.t+=dt*(medic?1.3:1);G.prompt={k:'ui.hst_hold',v:{n:Math.min(99,Math.round(H.t/HST_T*100)),count:H.up+1},age:0};
    if(H.t>=HST_T){H.t=0;H.up++;SFX.ok&&SFX.ok();radio('pilot',H.up>=H.n?'pilot.hst_last':'pilot.hst_one',{count:H.up});if(H.up>=H.n)hstMarks();saveCareer()}}
  else{H.t=Math.max(0,H.t-dt*2);if(d<20)G.prompt={k:v>=3?'ui.hst_steady':'ui.hst_over',age:0}}}
function hstAction(h){const H=hstOf();if(!H||!H.up||!G||!landedOK(h))return null;const s=SITES.find(x=>x.type==='town'&&atTown(h,x.id)&&!(FAC[x.own]&&hostileTo(x.own)));if(!s)return null;
  return{k:'act.hst_hand',v:{count:H.up},fn:()=>hstEnd('done')}}
function hstDay(){const H=hstOf();if(H){if(CAR.day>H.due){if(H.up)hstEnd('done');else hstEnd('lost')}return}if(CAR.hstOff&&CAR.day>CAR.hstOff.due)CAR.hstOff=null;if(!CAR.hstOff&&CAR.day>1&&Math.random()<.25)CAR.hstOff=hstMake()}
function hstHTML(){const H=hstOf(),o=CAR.hstOff;if(!H&&!o)return'';const g=activeVeh(),has=!!(g&&g.hoist);let s=`<div class="item"><b>${th('hst.title')}</b>`+(CAR.hstN?` ${chip(th('hst.saved',{count:CAR.hstN}),'#b7f0b7')}`:'');
  if(H)s+=`<p>${th('hst.on',{count:H.n,what:th('hst.k_'+H.k),up:H.up,cr:nf(H.pay)})}</p><p class="small">${th('hst.how')}</p>`;
  else{s+=`<p>${th('hst.offer',{count:o.n,what:th('hst.k_'+o.k),cr:nf(o.pay)})}</p>`;if(!has)s+=`<p class="warn small">${th('hst.need')}</p>`;s+=B(th('hst.take'),()=>{hstTake();renderUI()},{k:'hstt',cls:'primary'})}return s+'</div>'}
function hoistGarHTML(){const g=activeVeh();if(!g||!VEH[g.v]||VEH[g.v].kind!=='heli')return'';let s=`<div class="item"><b>${th('hst.gear')}</b>`;
  s+=g.hoist?`<p class="small">${th('hst.has')}</p>`:`<p class="small">${th('hst.what')}</p>`+B(th('hst.buy',{cr:nf(HOIST.cr)}),()=>{if(!canPay(HOIST.cr))return toast(t('sky.cash'));money(-HOIST.cr);g.hoist=1;logE('log.hst_buy');saveCareer();renderUI()},{k:HOIST.k,off:!canPay(HOIST.cr)});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+hstHTML()}
{const gg=TAB.garage;TAB.garage=()=>gg()+hoistGarHTML()}
