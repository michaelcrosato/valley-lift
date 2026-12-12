// ---------------------------------------------------------------- heat and cold: hot afternoons thin the air and cost you lift, cold mornings give it back, and heatwaves and cold snaps change the valley
const HEATUP={k:'heatc',cr:1600},SEAST={spring:13,summer:27,autumn:11,winter:-5};
function heatDay(quiet){if(!CAR)return;const s=seasonOf(),prev=CAR.tmp||{d:0,w:0};let w=0;
  if(prev.w&&Math.random()<.6&&((prev.w>0&&s==='summer')||(prev.w<0&&s==='winter')))w=prev.w;else if(s==='summer'&&Math.random()<.22)w=1;else if(s==='winter'&&Math.random()<.2)w=-1;
  CAR.tmp={d:+(prev.d*.5+rnd(-3.5,3.5)).toFixed(1),w};CAR.st=CAR.st||{};
  if(quiet)return;if(w&&w!==prev.w){radio('ops',w>0?'ops.heat_wave':'ops.cold_snap');logE(w>0?'log.heat_wave':'log.cold_snap');if(w>0)CAR.st.heatw=(CAR.st.heatw||0)+1;else CAR.st.coldw=(CAR.st.coldw||0)+1}
  else if(!w&&prev.w)radio('ops','ops.heat_end');if(w)moodAll(-1)}
const tmpOf=()=>{if(!CAR)return{d:0,w:0};if(!CAR.tmp)heatDay(true);return CAR.tmp};
function tempAt(y){const T=tmpOf(),tod=typeof todOf==='function'?todOf():.5;return SEAST[seasonOf()]+T.d+T.w*9+7*Math.sin((tod-.33)*TAU)-(y||0)*.02-(wevOn('storm')?5:0)}
const liftK=T=>clamp((T-15)*.005,-.05,.16);
function updHeat(dt){const h=HL;if(!G||!CAR||state!=='play'||!h||!h.alive||h.kind!=='heli')return;const T=tempAt(h.y),k=liftK(T);G.tmpC=T;G.liftK=k;
  if(h.onGround||h.eng===false){G.engHot=Math.max(0,(G.engHot||0)-dt);return}
  h.vy-=(h.thrust||1)*GRAV*k*dt;const g=h.g;
  if(T>28&&(h.thrust||0)>1.15&&g){const x=(T-28)*.012*(g.cooler?.35:1);if(typeof wrAdd==='function')wrAdd(g,'eng',x*dt);G.engHot=(G.engHot||0)+dt;
    if(G.engHot>6&&!G.engHotW){G.engHotW=1;radio('pilot','pilot.eng_hot')}}else{G.engHot=Math.max(0,(G.engHot||0)-dt*.5);if(!G.engHot)G.engHotW=0}}
// a heatwave dries the valley out and makes medicine dear; a cold snap burns fuel and food
{const f=seasonFireK;seasonFireK=function(){const w=CAR&&CAR.tmp?CAR.tmp.w:0;return f()*(w>0?1.6:1)}}
const HEATP={1:{meds:1.2,food:1.15},'-1':{fuel:1.25,food:1.1}};
{const f=midPrice;midPrice=function(s,g){const w=CAR&&CAR.tmp?CAR.tmp.w:0,P=HEATP[w];return f(s,g)*((P&&P[g])||1)}}
// the air temperature on the HUD under the windsock, and a warning when the engine runs hot
{const dh=drawHUD;drawHUD=function(dt){const r=dh.apply(this,arguments);try{const h=HL;if(state!=='play'||!h||!h.alive||h.kind!=='heli'||!CAR||G.tmpC==null)return r;
  const cw=CW,ch=CHh,yy=PORT?ch*.42:ch*.5,bx=cw/2+(PORT?92:110)*U,by=yy+(PORT?150:120)*U,rr=16*U,T=Math.round(G.tmpC);
  txt(t('hud.temp',{n:T}),bx,by+rr+26*U,10,T>30||T<-10?HY:HGD,'center');if(G.engHot>3)txt(t('hud.eng_hot'),bx,by+rr+40*U,11,HY,'center');G.tHud=1}catch(e){G.tHudErr=String(e)}return r}}
function heatHTML(){const T=tmpOf(),h=HL,y=h&&h.alive?h.y:SITE.base?terrH(SITE.base.x,SITE.base.z):0,C=Math.round(tempAt(y)),k=liftK(tempAt(y)),pc=Math.round(-k*100);
  let s=`<div class="item"><b>${th('heat.title')}</b> ${chip(th('hud.temp',{n:C}),C>30?'#ffd27a':C<-5?'#9fd8ff':'#cfe8cf')} ${T.w>0?chip(th('heat.wave'),'#ffd27a'):T.w<0?chip(th('heat.snap'),'#9fd8ff'):''}`;
  s+=`<p class="small">${th(pc<0?'heat.lift_down':pc>0?'heat.lift_up':'heat.lift_even',{n:Math.abs(pc)})}</p>`;if(T.w>0)s+=`<p class="small">${th('heat.wave_what')}</p>`;if(T.w<0)s+=`<p class="small">${th('heat.snap_what')}</p>`;
  const st=CAR.st||{};if(st.heatw||st.coldw)s+=`<p class="small">${th('heat.seen',{a:st.heatw||0,b:st.coldw||0})}</p>`;return s+'</div>'}
function heatGarHTML(){const g=activeVeh();if(!g||!VEH[g.v]||VEH[g.v].kind!=='heli')return'';const u=HEATUP;let s=`<div class="item"><b>${th('heat.cool_title')}</b>`;
  s+=g.cooler?`<p class="small">${th('heat.has_cool')}</p>`:`<p class="small">${th('heat.what_cool')}</p>`+B(th('heat.buy_cool',{cr:nf(u.cr)}),()=>{if(!canPay(u.cr))return toast(t('sky.cash'));money(-u.cr);g.cooler=1;logE('log.heat_cool');saveCareer();renderUI()},{k:u.k,off:!canPay(u.cr)});return s+'</div>'}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+heatHTML()}
{const gg=TAB.garage;TAB.garage=()=>gg()+heatGarHTML()}
