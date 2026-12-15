// ---------------------------------------------------------------- the field guide: a tab in the hub that lists every machine, every piece of gear, the legendary pieces, the crew jobs and the pilot skills, with what each one does and what it takes to get
const GD_SECS=['veh','gear','leg','crew','skill'];
function gdVeh(){let s='';for(const v of VEH_ORDER){const d=VEH[v];if(!d)continue;const own=CAR?CAR.gar.filter(g=>g.v===v).length:0;
  const req=d.req?th('gd.req',{bld:t('bld.'+d.req[0]),lv:d.req[1]}):'';
  s+=`<div class="item"><div class="tags"><b class="big">${th('veh.'+v)}</b>${chip(th('gd.k_'+d.kind))}${own?chip(th('gd.owned',{n:nf(own)}),'#9effb0'):''}</div>
  <p>${th('vehd.'+v)}</p><p class="dim small">${th('gd.vstat',{seats:nf(d.seats),crates:nf(d.crates),hull:nf(d.hull)})}</p>
  <p class="dim small">${th('gd.slots',{list:d.slots.map(x=>t('slot.'+x)).join(', ')})}</p>
  <div class="tags">${d.price?crTxt(d.price):chip(th('gd.free'))}${req?chip(req):''}</div></div>`}return s}
function gdGear(){let s='',last='';const order=IB_ORDER.slice().sort((a,b)=>IB[a].slot<IB[b].slot?-1:IB[a].slot>IB[b].slot?1:0);
  for(const b of order){const d=IB[b];if(d.slot!==last){last=d.slot;s+=`<h3>${th('slot.'+d.slot)}</h3>`}const it={u:'gd',b,r:0,l:1,a:[]};
    const kinds=d.k.split(' ').map(k=>t('gd.k_'+k)).join(', ');
    s+=`<div class="item"><div class="tags"><b class="big">${th('ib.'+b)}</b>${crTxt(d.cost||0)}</div><ul>${statLines(it).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
    <p class="dim small">${th('gd.fits',{list:kinds})}${d.v?' · '+th('veh.'+d.v):''}</p></div>`}return s}
function gdLeg(){let s=`<p>${th('gd.leg_intro')}</p>`;for(const k in LEG){const L=LEG[k];s+=`<div class="item"><div class="tags"><b class="big">${th('leg.'+k)}</b>${chip(th('ib.'+L.b))}</div><p>${th('legfx.'+L.fx)}</p></div>`}return s}
function gdCrew(){let s='';for(const r of ROLES)s+=`<div class="item"><b class="big">${th('role.'+r)}</b><p>${th('roled.'+r)}</p></div>`;return s}
function gdSkill(){let s='';for(const k of PERK_ORDER){const P=PERKS[k];s+=`<div class="item"><b class="big">${th('perk.'+k)}</b><p>${th('perkd.'+k,{v:nf(Math.round(P.v*100))})}</p></div>`}return s}
TAB.guide=()=>{const sec=GD_SECS.includes(UI.gd)?UI.gd:'veh';let h=`<h3>${th('gd.title')}</h3><p class="dim">${th('gd.intro')}</p><div class="row">`;
  for(const k of GD_SECS)h+=B(th('gd.s_'+k),()=>{UI.gd=k;renderUI()},{cls:k===sec?'primary':'',k:'gd'+k});h+='</div>';
  return h+(sec==='veh'?gdVeh():sec==='gear'?gdGear():sec==='leg'?gdLeg():sec==='crew'?gdCrew():gdSkill())};
{const ht=hubTabs;hubTabs=function(){const ts=ht();ts.push('guide');return ts}}
