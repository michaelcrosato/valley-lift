// ---------------------------------------------------------------- altitude records: the valley paper sponsors a try at the highest flight anyone has made here. A sealed barograph goes aboard at the base and records the top of the climb. The air thins and the rotor bites less the higher you go, so strip the weight. Up past 3200 metres the pilot needs oxygen or starts to black out, and a blackout on the trace halves the prize
const HGT_O2=150,HGT_HYP=3200;
const hgtOf=()=>CAR&&CAR.hgt||null;
const hgtRec=()=>CAR&&CAR.hgtRec||1500;
function hgtMake(){return{per:Math.round((700+CAR.pilot.lvl*30)/50)*50,due:CAR.day+4}}
function hgtTake(){const o=CAR.hgtOff;if(!o||hgtOf())return'no';CAR.hgt=Object.assign(o,{st:'wait',max:0,hyp:0,o2:0,faint:0});CAR.hgtOff=null;radio('ops','ops.hgt_go',{n:Math.round(hgtRec())});saveCareer();return'ok'}
function hgtO2(){const J=hgtOf();if(!J||J.o2||J.st!=='wait')return'no';if(!canPay(HGT_O2))return'cr';money(-HGT_O2);J.o2=1;saveCareer();return'ok'}
function hgtEnd(why){const J=hgtOf();if(!J)return 0;CAR.hgt=null;const old=hgtRec();let pay=0;
  if(why==='land'&&J.max>old+100){pay=Math.round((J.per+(J.max-old)*2)*(J.faint?.5:1)/10)*10;money(pay);CAR.hgtRec=Math.round(J.max);deed('dare',2);addXP(40);CAR.hgtN=(CAR.hgtN||0)+1;
    radio('ops','ops.hgt_rec',{n:Math.round(J.max),cr:nf(pay)});logE('log.hgt_rec',{n:Math.round(J.max),cr:nf(pay)})}
  else radio('ops',why==='land'?'ops.hgt_short':'ops.hgt_void',{n:Math.round(J.max),rec:Math.round(old)});saveCareer();return pay}
function hgtAction(h){const J=hgtOf();if(!J||!G||!landedOK(h)||where()!=='base')return null;
  if(J.st==='wait')return{k:'act.hgt_seal',fn:()=>{J.st='fly';J.max=h.y;J.hyp=0;J.faint=0;radio('pilot',J.o2?'pilot.hgt_o2':'pilot.hgt_seal',{n:Math.round(hgtRec()+100)});saveCareer()}};
  if(J.st==='fly'&&J.max>h.y+50)return{k:'act.hgt_land',fn:()=>hgtEnd('land')};return null}
function updHgt(dt){const J=hgtOf();if(!J||!G||state!=='play'||J.st!=='fly')return;const h=HL;if(!h)return;if(!h.alive){hgtEnd('void');return}
  J.max=Math.max(J.max,h.y);if(h.onGround)return;
  if(h.y>HGT_HYP&&!J.o2){J.hyp+=dt;if(J.hyp>25){J.hyp=0;J.faint=1;h.vy-=8;G.flash=.8;radio('pilot','pilot.hgt_faint')}else G.prompt={k:'ui.hgt_hyp',v:{n:Math.round(h.y)},age:0};return}
  J.hyp=Math.max(0,J.hyp-dt);if(h.y>hgtRec()-300)G.prompt={k:'ui.hgt_alt',v:{n:Math.round(h.y),rec:Math.round(hgtRec()+100)},age:0}}
function hgtDay(){const J=hgtOf();if(J){if(CAR.day>J.due&&J.st==='wait'){CAR.hgt=null;radio('ops','ops.hgt_late')}return}if(CAR.hgtOff&&CAR.day>CAR.hgtOff.due)CAR.hgtOff=null;
  if(!CAR.hgtOff&&CAR.day>5&&Math.random()<.08)CAR.hgtOff=hgtMake()}
function hgtHTML(){const J=hgtOf(),o=CAR.hgtOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('hgt.title')}</b> ${chip(th('hgt.rec',{n:Math.round(hgtRec())}),'#cfe0ff')}`;
  if(J){s+=`<p>${th(J.st==='fly'?'hgt.flying':'hgt.wait',{n:Math.round(J.max)})}</p><p class="small">${th('hgt.how')}</p>`;if(J.st==='wait'&&!J.o2)s+=B(th('hgt.o2',{cr:nf(HGT_O2)}),()=>{const r=hgtO2();if(r==='cr')toast(t('ui.need_cr',{cr:nf(HGT_O2)}),'bad');renderUI()},{k:'hgto',off:!canPay(HGT_O2)});else if(J.o2)s+=`<p class="small">${th('hgt.has_o2')}</p>`}
  else s+=`<p>${th('hgt.offer',{cr:nf(o.per),n:Math.round(hgtRec()+100)})}</p><p class="small">${th('hgt.how')}</p>`+B(th('hgt.take'),()=>{hgtTake();renderUI()},{k:'hgtt',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+hgtHTML()}
