// ---------------------------------------------------------------- night goggles: in the dark your own gunner can't see much either; a set of goggles on the avionics rack lets you shoot at night as if it were day
const NV_SPREAD=.012;
function nvFit(g){if(!g||!g.eq||!CAR)return false;for(const k in g.eq){const it=CAR.items[g.eq[k]];if(it&&IB[it.b]&&IB[it.b].nv)return true}return false}
function nvPen(h){if(!h||!h.S||h.S.nv)return 0;return nightK()*NV_SPREAD}
{const vs=vstats;vstats=function(g){const S=vs(g);if(nvFit(g))S.nv=1;return S}}
{const fg=fireGun;fireGun=function(h){const W=h&&h.S&&h.S.gun,p=nvPen(h);if(!W||!p)return fg.apply(this,arguments);const s0=W.spread;W.spread=(s0||.004)+p;try{return fg.apply(this,arguments)}finally{W.spread=s0}}}
// the Night Owl goggles: after dark they push the map out and mark enemy foot soldiers
const owlOn=h=>!!(h&&h.S&&h.S.fx&&h.S.fx.owl&&nightK()>.4);
{const mr=miniRange;miniRange=function(h){return mr(h)+(owlOn(h)?1500:0)}}
{const mi=miniInf;miniInf=function(h){return mi(h)||owlOn(h)}}
