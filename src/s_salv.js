// ---------------------------------------------------------------- wrecks worth stripping, and the knocks your own body takes
const SALV_K={truck:{p:4,it:.15},tech:{p:5,it:.25},aa:{p:6,it:.3},sam:{p:8,it:.4},rh:{p:12,it:.8},own:{p:6,it:0}};
// something big burned out: leave a wreck to pick over
function salvAdd(e,k){if(!G||!SALV_K[k])return;G.salv=G.salv||[];if(G.salv.length>24)G.salv.shift();G.salv.push({id:uid(),x:e.x,z:e.z,k,v:e.v||null,age:0})}
const salvNear=h=>(G.salv||[]).find(s=>!s.done&&Math.hypot(s.x-h.x,s.z-h.z)<32);
function salvAction(h){if(!landedOK(h)||h.salvT)return null;const s=salvNear(h);if(!s)return null;
  return{k:'act.salvage',v:{what:t('salv.'+s.k)},fn:()=>{h.salvT={s,t:0};radio('ops','ops.salv_start')}}}
// stripping takes time on the ground; engineers and quick hands make it faster
function updSalv(dt){if(!G)return;for(const s of G.salv||[])s.age+=dt;if(G.salv)G.salv=G.salv.filter(s=>!s.done&&s.age<900);
  const h=HL;if(!h||!h.salvT)return;const j=h.salvT;if(!h.alive||!landedOK(h)||Math.hypot(j.s.x-h.x,j.s.z-h.z)>40){h.salvT=null;G.prompt={k:'ui.salv_stopped',age:0};return}
  const eng=(h.mercs||[]).filter(m=>m.role==='engineer'||m.role==='mechanic').length;j.t+=dt*(1+eng*.5+pstat('hands'));const need=8;
  G.prompt={k:'ui.salvaging',v:{pct:Math.min(99,Math.round(j.t/need*100))},age:0};if(j.t<need)return;
  h.salvT=null;j.s.done=1;const K=SALV_K[j.s.k];let parts=K.p+(Math.random()*4|0);CAR.store=CAR.store||{};
  if(j.s.k==='rh'&&bldLv('shop')>=2&&partsN()+parts>=15&&!CAR.rebuilt){CAR.store.parts=(CAR.store.parts||0)+parts-15;CAR.rebuilt=1;addVehicle('shrike',true);radio('ops','ops.salv_rebuilt',{co:rvCo()});logE('log.salv_rebuilt');deed('dare',1);return}
  CAR.store.parts=(CAR.store.parts||0)+parts;let it=null;if(Math.random()<K.it+pstat('loot')){it=rollItem(CAR.pilot.lvl,{boost:j.s.k==='rh'?.6:.1});if(!gainItem(it))it=null}
  radio('ops',it?'ops.salv_item':'ops.salv_done',{n:parts,count:parts,item:it?itemName(it):''});logE('log.salv',{what:t('salv.'+j.s.k),n:parts})}
// the pilot's own injuries: a crash can leave a mark, time and a doctor take it away, and some never quite heal
const INJ={arm:{dmg:-.12},ribs:{hull:-.1},hand:{hands:-.15},eye:{loot:-.1}};
function injK(k){const P=CAR&&CAR.pilot;if(!P)return 0;let n=0;for(const i of P.inj||[])n+=(INJ[i]&&INJ[i][k])||0;for(const i of P.scars||[])n+=((INJ[i]&&INJ[i][k])||0)*.4;return n}
function pstat(k){return pstat0(k)+injK(k)}
function pilotHurt(){const P=CAR.pilot;P.inj=P.inj||[];if(Math.random()>.55)return;const left=Object.keys(INJ).filter(i=>!P.inj.includes(i));if(!left.length)return;
  const i=pick(left);P.inj.push(i);logE('log.inj',{inj:t('injn.'+i)});G.later.push({t:4,fn:()=>radio('ops','ops.inj',{inj:t('injn.'+i)})});refreshStats&&refreshStats()}
function healOne(i,why){const P=CAR.pilot;P.inj=(P.inj||[]).filter(x=>x!==i);if(why==='time'&&Math.random()<.15){P.scars=P.scars||[];if(!P.scars.includes(i)){P.scars.push(i);logE('log.inj_scar',{inj:t('injn.'+i)});return}}
  logE('log.inj_healed',{inj:t('injn.'+i)});refreshStats&&refreshStats()}
function injuryDay(){const P=CAR&&CAR.pilot;if(!P||!P.inj||!P.inj.length)return;const ch=.12+bldLv('med')*.1;for(const i of P.inj.slice())if(Math.random()<ch)healOne(i,'time')}
const docCost=()=>Math.round((600+CAR.pilot.lvl*120)/50)*50;
function injHTML(){const P=CAR.pilot;const inj=P.inj||[],sc=P.scars||[];if(!inj.length&&!sc.length)return'';
  return`<div class="item"><b>${th('inj.head')}</b><div class="tags">${inj.map(i=>chip(th('inj.'+i),'#ff7a6a')).join('')}${sc.map(i=>chip(th('inj.old',{inj:t('injn.'+i)}),'#ffb347')).join('')}</div>
<p class="small dim">${inj.map(i=>th('injd.'+i)).join(' ')}</p>${inj.length?`<div class="row">${B(th('inj.doc',{cr:nf(docCost())}),()=>{if(!canPay(docCost())){toast(t('ui.need_cr',{cr:nf(docCost())}),'bad');return}money(-docCost());healOne(inj[0],'doc');renderUI()},{k:'doc'})}</div>`:''}</div>`}
