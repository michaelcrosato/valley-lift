// ---------------------------------------------------------------- paint and names: make each machine yours, or fly a faction's colours
const PAINTS={stock:[1,1,1],olive:[.78,.9,.68],desert:[1.08,.96,.74],night:[.5,.53,.58],arctic:[1.2,1.2,1.22],rust:[1.08,.76,.6],bone:[1.12,1.06,.94]};
const PAINT_ORDER=['stock','olive','desert','night','arctic','rust','bone'];
const VN_A=12,VN_N=14;
const paintCost=k=>k==='stock'?0:k.startsWith('fac:')?600:400;
const paintOK=k=>!k.startsWith('fac:')||rep(k.slice(4))>=20;
function paintRGB(k){if(!k||k==='stock')return null;if(k.startsWith('fac:')){const c=FAC[k.slice(4)];return c?c.rgb.map(v=>lerp(v,1,.45)):null}return PAINTS[k]||null}
function vehTint(h,base){const p=paintRGB(h.g&&h.g.paint);if(!p)return base;const b=base||W1;return[b[0]*p[0],b[1]*p[1],b[2]*p[2]]}
const vehLabel=g=>g&&g.nm?t('vname.fmt',{a:t('vname.a.'+g.nm[0]),n:t('vname.n.'+g.nm[1])}):vehName(g.v);
const paintName=k=>k.startsWith('fac:')?t('paint.fac',{fac:facName(k.slice(4))}):t('paint.'+k);
function paintVeh(g,k){if(!g||g.paint===k&&k!=='stock')return'same';if(!paintOK(k))return'rep';const c=paintCost(k);if(!canPay(c))return'cr';
  money(-c);g.paint=k==='stock'?'':k;if(k.startsWith('fac:'))radio('ops','ops.paint_fac',{fac:facName(k.slice(4))});saveCareer();return''}
function nameChoices(){return Array.from({length:4},()=>[Math.random()*VN_A|0,Math.random()*VN_N|0])}
function nameVeh(g,nm){g.nm=nm;logE('log.vnamed',{v:vehName(g.v),name:vehLabel(g)});saveCareer()}
function paintDay(){if(!CAR)return;const g=CAR.gar.find(x=>x.u===CAR.act);if(!g||!g.paint||!g.paint.startsWith('fac:'))return;const f=g.paint.slice(4);
  addRep(f,1,true);for(const e of enemiesOf(f))addRep(e,-1,true)}
function paintBtns(g,atBase){return B(th('paint.btn'),()=>openScreen('paint',{u:g.u}),{off:!atBase,k:'paint'+g.u})+B(th(g.nm?'vname.rename':'vname.btn'),()=>{UI.sel.vn=nameChoices();openScreen('vname',{u:g.u})},{k:'vnm'+g.u})}
function paintChip(g){return g.paint?chip(esc(paintName(g.paint)),g.paint.startsWith('fac:')?FAC[g.paint.slice(4)].col:'#d9ddd2'):''}
SCR.paint=s=>{const g=CAR.gar.find(x=>x.u===s.u);if(!g)return'';const all=PAINT_ORDER.concat(FACS.map(f=>'fac:'+f));
  const sw=k=>{const c=paintRGB(k)||[1,1,1],css=`rgb(${c.map(v=>Math.min(255,Math.round(v*170))).join(',')})`;
    return`<div class="item"><div class="tags"><span style="display:inline-block;width:1.4em;height:1.4em;border-radius:50%;background:${css};vertical-align:middle"></span> <b>${esc(paintName(k))}</b>${(g.paint||'stock')===k?chip(th('m.active'),'#ffd35a'):''}</div>
      ${k.startsWith('fac:')?`<p class="small dim">${th(paintOK(k)?'paint.fac_note':'paint.fac_need')}</p>`:''}${B(th(paintCost(k)?'paint.for':'paint.strip',{cr:nf(paintCost(k))}),()=>{const r=paintVeh(g,k);if(r==='cr')toast(t('ui.need_cr',{cr:nf(paintCost(k))}),'bad');renderUI()},{off:!paintOK(k)||!canPay(paintCost(k))||(g.paint||'stock')===k,k:'pt'+k.replace(':','')})}</div>`};
  return`<div class="sheet" data-swipe="y"><div class="bar-top"><h2>${th('paint.title',{v:esc(vehLabel(g))})}</h2>${B('✕',back,{cls:'x',k:'x'})}</div><div class="scroll"><div class="grid2">${all.map(sw).join('')}</div></div></div>`};
SCR.vname=s=>{const g=CAR.gar.find(x=>x.u===s.u);if(!g)return'';const L=UI.sel.vn||(UI.sel.vn=nameChoices());
  return`<div class="sheet" data-swipe="y"><div class="bar-top"><h2>${th('vname.title',{v:esc(vehName(g.v))})}</h2>${B('✕',back,{cls:'x',k:'x'})}</div><div class="scroll"><p class="small dim">${th('vname.note')}</p><div class="grid2">`+
    L.map((nm,i)=>B(esc(t('vname.fmt',{a:t('vname.a.'+nm[0]),n:t('vname.n.'+nm[1])})),()=>{nameVeh(g,nm);closeScreen();renderUI()},{cls:'primary',k:'vn'+i})).join('')+
    `</div><div class="row">${B(th('vname.more'),()=>{UI.sel.vn=nameChoices();renderUI()},{k:'vnr'})}${g.nm?B(th('vname.clear'),()=>{g.nm=null;saveCareer();closeScreen();renderUI()},{k:'vnc'}):''}</div></div></div>`};
