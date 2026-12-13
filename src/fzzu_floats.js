// ---------------------------------------------------------------- floats: inflatable pontoons on the skids let you set down on any lake; fish from the cabin door, wait out trouble on the water, reach shores no road goes to
const FLOATS={k:'floats',cr:1800};
function floatOK(h){return !!(h&&h.kind==='heli'&&h.g&&h.g.floats)}
const onWater=h=>!!(h&&h.onGround&&terrH(h.x,h.z)<WATER&&floatOK(h));
function updFloats(dt){const h=HL;if(!G||!CAR||state!=='play'||!h||!h.alive||!floatOK(h))return;
  if(!h.onGround){const k=1-dt*.012;h.vx*=k;h.vz*=k;return}
  if(!onWater(h))return;if(!G.wetSaid){G.wetSaid=1;radio('pilot','pilot.flt_down');CAR.fltN=(CAR.fltN||0)+1}
  G.fltT=(G.fltT||0)-dt;if(G.fltT<=0){G.fltT=.3;const a=rnd(0,TAU);emit(h.x+Math.cos(a)*5,WATER+.2,h.z+Math.sin(a)*5,Math.cos(a)*.8,.1,Math.sin(a)*.8,1.4,1,4,.8,.88,.92,.35,2,0)}
  if(G.wetT==null)G.wetT=0;G.wetT+=dt}
function fltAction(h){if(!G||!landedOK(h)||!onWater(h))return null;
  if(CAR.fishDay!==CAR.day)return{k:'act.flt_fish',fn:()=>{CAR.fishDay=CAR.day;const n=1+(Math.random()*3|0)+((h.mercs||[]).length>1?1:0);const room=Math.max(0,holdCap()-holdN()),got=Math.min(n,room);if(got)addHold('food',got);
    for(const m of (h.mercs||[]))if(m.st==='ok')m.mood=clamp(m.mood+5,0,100);addXP(5);radio('pilot',got?'pilot.flt_fish':'pilot.flt_fish_full',{count:got});logE('log.flt_fish',{count:got});saveCareer()}};return null}
{const f=updService;updService=function(dt){if(HL&&HL.onGround&&G&&G.wetT!=null&&!onWater(HL)){G.wetT=null;G.wetSaid=0}return f.apply(this,arguments)}}
function fltGarHTML(){const g=activeVeh();if(!g||!VEH[g.v]||VEH[g.v].kind!=='heli')return'';let s=`<div class="item"><b>${th('flt.gear')}</b>`;
  s+=g.floats?`<p class="small">${th('flt.has')}</p>`+B(th('flt.off'),()=>{g.floats=0;saveCareer();renderUI()},{k:'floatsoff'}):`<p class="small">${th('flt.what')}</p>`+B(th('flt.buy',{cr:nf(FLOATS.cr)}),()=>{if(!canPay(FLOATS.cr))return toast(t('sky.cash'));money(-FLOATS.cr);g.floats=1;logE('log.flt_buy');saveCareer();renderUI()},{k:FLOATS.k,off:!canPay(FLOATS.cr)});return s+'</div>'}
{const gg=TAB.garage;TAB.garage=()=>gg()+fltGarHTML()}
