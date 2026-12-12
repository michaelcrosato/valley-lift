// ---------------------------------------------------------------- raise your own banner: stop being hired help and become a power in the valley
const BANNERS=['grey_kite','iron_lantern','red_hollow','free_sky','last_rotor','open_hand'];
const canBanner=()=>CAR&&!CAR.banner&&heldTowns().length>=3;
function raiseBanner(){if(!canBanner())return false;const N=ensureName();CAR.banner={n:pick(BANNERS),day:CAR.day};CAR.pacts=CAR.pacts||{};
  for(const f of DIPLO_F()){const st=standing(f);if(st==='allied'||st==='friendly'){addRep(f,4);ldrMem(f,'mem.banner_ok')}else{addRep(f,-10);ldrMem(f,'mem.banner_bad');ldrOp(f,-10)}}
  deed('dare',3);radio('ops','ops.banner',{name:bannerName()});logE('log.banner',{name:bannerName()});G.banner={t:t('ui.banner_up'),s:bannerName(),age:0,dur:6};saveCareer();return true}
const bannerName=()=>CAR&&CAR.banner?t('bn.'+CAR.banner.n):'';
const hasPact=f=>!!(CAR&&CAR.pacts&&CAR.pacts[f]>=CAR.day);
const bannerIncK=()=>CAR&&CAR.banner?1.25:1;
// a pact: they leave your places alone and you leave theirs
function offerPact(f){if(!CAR.banner||hasPact(f))return'';const op=CAR.ldr&&CAR.ldr[f]?CAR.ldr[f].op:0;
  if(!okWith(f)||op<10){ldrOp(f,-3);radio('ldr:'+f,'ldr.pact_no');return'no'}
  CAR.pacts[f]=CAR.day+12;addRep(f,4);deed('honor',1);ldrMem(f,'mem.pact');radio('ldr:'+f,'ldr.pact_yes');logE('log.pact',{fac:facName(f)});saveCareer();return'yes'}
// tribute: weaker neighbours pay if they're afraid of you, and fight if they aren't
function demandTribute(f){if(!CAR.banner)return'';CAR.trib=CAR.trib||{};if(CAR.trib[f]>CAR.day)return'wait';CAR.trib[f]=CAR.day+5;
  const F=CAR.fac[f],mine=heldTowns().length,theirs=ownSites(f).length,fear=(mine>=theirs?.25:0)+(F.str<40?.3:0)+(nmIs('wolf','pirate')?.25:0)+(nmIs('ace','knight')?.1:0);
  if(Math.random()<fear){const cr=Math.round((800+mine*400)/50)*50;money(cr);addRep(f,-6);ldrOp(f,-8);deed('ruth',1);deed('greed',1);radio('ldr:'+f,'ldr.tribute_paid',{cr:nf(cr)});logE('log.tribute',{fac:facName(f),cr:nf(cr)});return'paid'}
  addRep(f,-20);ldrOp(f,-20);delete CAR.pacts[f];radio('ldr:'+f,'ldr.tribute_war');logE('log.tribute_war',{fac:facName(f)});G.later.push({t:20,fn:()=>{const s=pick(heldTowns());if(s)outpostAttack(s,f)}});return'war'}
function bannerDay(){if(!CAR||!CAR.banner)return;if(heldTowns().length===0){logE('log.banner_fell',{name:bannerName()});radio('ops','ops.banner_fell');CAR.banner=null;CAR.pacts={};return}
  for(const f in CAR.pacts||{})if(CAR.pacts[f]<CAR.day)delete CAR.pacts[f]}
function bannerHTML(){if(!CAR.banner){const n=heldTowns().length;return`<div class="item"><b>${th('bn.head_none')}</b><p class="small dim">${th('bn.need',{count:n})}</p><div class="row">${B(th('bn.raise'),()=>openScreen('confirm',{q:t('bn.raise_q'),yes:()=>{raiseBanner();closeScreen()}}),{k:'banner',cls:'primary',off:!canBanner()})}</div></div>`}
  return`<div class="item"><div class="tags"><b class="big">${esc(bannerName())}</b>${chip(th('bn.flies',{count:heldTowns().length}),'#f2f5ef')}${chip(th('bn.income'),'#9effb0')}</div><p class="small dim">${th('bn.note')}</p><div class="grid2">`+
    DIPLO_F().map(f=>{const p=hasPact(f);return`<div class="tags"><b>${esc(facName(f))}</b>${p?chip(th('bn.pact_until',{day:CAR.pacts[f]}),'#9effb0'):''}</div><div class="row">${p?'':B(th('bn.pact'),()=>{const r=offerPact(f);toast(t('bn.r.'+(r||'no')),r==='yes'?'good':'bad');renderUI()},{k:'bp'+f})}${B(th('bn.tribute'),()=>{const r=demandTribute(f);toast(t('bn.r.'+(r||'no')),r==='paid'?'good':'bad');renderUI()},{k:'bt'+f,off:p})}</div>`}).join('')+'</div></div>'}
